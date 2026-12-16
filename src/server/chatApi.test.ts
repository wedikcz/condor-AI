import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import express from 'express';
import { createChatRouter } from './chatRouter.ts';
import { JsonChatStore } from './chatStore.ts';
import type {
  ChatProviderAdapter,
  ProviderStreamChunk,
  ProviderStreamRequest,
} from './chatTypes.ts';

function parseSseFrames(raw: string): Array<{ event: string; data: Record<string, unknown> }> {
  const frames: Array<{ event: string; data: Record<string, unknown> }> = [];
  const blocks = raw.split('\n\n').filter((b) => b.trim().length > 0);
  for (const block of blocks) {
    let event = 'message';
    let dataRaw = '{}';
    for (const line of block.split('\n')) {
      if (line.startsWith('event:')) {
        event = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataRaw = line.slice(5).trim();
      }
    }
    frames.push({ event, data: JSON.parse(dataRaw) as Record<string, unknown> });
  }
  return frames;
}

class DeterministicTestProvider implements ChatProviderAdapter {
  readonly primaryModelName = 'gemini-4-hydrogen';
  readonly fallbackModelName = 'gemini-3.5-flash-lite';
  lastAborted = false;

  async *streamPrimary(
    request: ProviderStreamRequest,
    signal: AbortSignal
  ): AsyncIterable<ProviderStreamChunk> {
    if (request.simulatePrimaryError) {
      throw new Error('Primary upstream 503 overloaded');
    }

    const chunks = ['FastAPI ', 'streams SSE ', 'with gRPC ', 'citations [C1][C2].'];
    for (const ch of chunks) {
      if (signal.aborted) {
        this.lastAborted = true;
        return;
      }
      await new Promise((r) => setTimeout(r, request.prompt.includes('SLOW_STREAM') ? 60 : 5));
      if (signal.aborted) {
        this.lastAborted = true;
        return;
      }
      yield { text: ch, model: this.primaryModelName };
    }
  }

  async *streamFallback(
    request: ProviderStreamRequest,
    signal: AbortSignal
  ): AsyncIterable<ProviderStreamChunk> {
    if (request.simulateFallbackError) {
      throw new Error('Fallback upstream 429 quota exceeded');
    }
    const chunks = ['Fallback ', 'model recovered ', 'with grounded context [C1].'];
    for (const ch of chunks) {
      if (signal.aborted) return;
      await new Promise((r) => setTimeout(r, 5));
      yield { text: ch, model: this.fallbackModelName };
    }
  }
}

async function withTestServer(
  run: (baseUrl: string, tempDir: string, provider: DeterministicTestProvider) => Promise<void>
) {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'condor-chat-api-'));
  const store = new JsonChatStore(tempDir);
  const provider = new DeterministicTestProvider();
  const app = express();
  app.use('/api/chat', createChatRouter({ store, provider }));

  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  const addr = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    await run(baseUrl, tempDir, provider);
  } finally {
    server.closeAllConnections?.();
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await fs.rm(tempDir, { recursive: true, force: true });
  }
}

test('Chat vertical slice persists conversations across store reloads and streams grounded citations', async () => {
  await withTestServer(async (baseUrl, tempDir) => {
    const createRes = await fetch(`${baseUrl}/api/chat/conversations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'FastAPI gRPC Thread' }),
    });
    assert.equal(createRes.status, 201);
    const created = (await createRes.json()) as { conversation: { id: string } };
    const convId = created.conversation.id;

    const streamRes = await fetch(`${baseUrl}/api/chat/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        conversationId: convId,
        message: 'Explain FastAPI SSE streaming and gRPC',
        allowFallback: true,
      }),
    });
    assert.equal(streamRes.status, 200);
    assert.ok(streamRes.headers.get('content-type')?.includes('text/event-stream'));

    const rawSse = await streamRes.text();
    const frames = parseSseFrames(rawSse);
    const meta = frames.find((f) => f.event === 'meta');
    const deltas = frames.filter((f) => f.event === 'delta');
    const done = frames.find((f) => f.event === 'done');

    assert.ok(meta);
    assert.equal(deltas.length, 4);
    assert.ok(done);
    assert.equal(done.data.model, 'gemini-4-hydrogen');
    assert.equal(done.data.fallbackUsed, false);

    // Reload from HTTP GET endpoint
    const getRes = await fetch(`${baseUrl}/api/chat/conversations/${convId}`);
    assert.equal(getRes.status, 200);
    const fetched = (await getRes.json()) as {
      conversation: {
        messages: Array<{ role: string; content: string; status: string; citations?: unknown[] }>;
      };
    };
    assert.equal(fetched.conversation.messages.length, 2);
    assert.equal(fetched.conversation.messages[1]?.status, 'completed');
    assert.ok(fetched.conversation.messages[1]?.content.includes('FastAPI streams SSE'));
    assert.ok((fetched.conversation.messages[1]?.citations?.length ?? 0) >= 1);

    // Verify true disk persistence by creating a fresh JsonChatStore instance
    const freshStore = new JsonChatStore(tempDir);
    const reloaded = await freshStore.getConversation(convId);
    assert.equal(reloaded?.messages.length, 2);
  });
});

test('Chat vertical slice propagates client AbortSignal and persists aborted partial turn', async () => {
  await withTestServer(async (baseUrl, _tempDir, provider) => {
    const createRes = await fetch(`${baseUrl}/api/chat/conversations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Abort Test' }),
    });
    const created = (await createRes.json()) as { conversation: { id: string } };
    const convId = created.conversation.id;

    const controller = new AbortController();
    const streamRes = await fetch(`${baseUrl}/api/chat/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        conversationId: convId,
        message: 'SLOW_STREAM test abort propagation',
      }),
      signal: controller.signal,
    });

    const reader = streamRes.body!.getReader();
    const decoder = new TextDecoder();
    let seenDelta = false;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const text = decoder.decode(value);
        if (text.includes('event: delta') && !seenDelta) {
          seenDelta = true;
          controller.abort();
          break;
        }
      }
    } catch {
      // Expected AbortError when aborting reader
    }
    await reader.cancel().catch(() => undefined);
    await new Promise((r) => setTimeout(r, 120));

    assert.equal(seenDelta, true);
    assert.equal(provider.lastAborted, true);

    const getRes = await fetch(`${baseUrl}/api/chat/conversations/${convId}`);
    const fetched = (await getRes.json()) as {
      conversation: { messages: Array<{ status: string; role: string }> };
    };
    const assistant = fetched.conversation.messages.find((m) => m.role === 'assistant');
    assert.equal(assistant?.status, 'aborted');
  });
});

test('Chat vertical slice emits explicit error when fallback disabled and recovers via fallback when enabled', async () => {
  await withTestServer(async (baseUrl) => {
    // 1. Primary error with fallback disabled -> explicit error SSE event + status=error
    const errStreamRes = await fetch(`${baseUrl}/api/chat/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'PostgreSQL RLS test',
        allowFallback: false,
        simulatePrimaryError: true,
      }),
    });
    const errFrames = parseSseFrames(await errStreamRes.text());
    const errorEvent = errFrames.find((f) => f.event === 'error');
    assert.ok(errorEvent);
    assert.equal(errorEvent.data.code, 'PRIMARY_PROVIDER_ERROR');
    assert.equal(errorEvent.data.fallbackUsed, false);

    // 2. Primary error with fallback enabled -> fallback warning event + secondary model recovery + citations
    const fbStreamRes = await fetch(`${baseUrl}/api/chat/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Redis Celery worker fallback test',
        allowFallback: true,
        simulatePrimaryError: true,
      }),
    });
    const fbFrames = parseSseFrames(await fbStreamRes.text());
    const fallbackEvent = fbFrames.find((f) => f.event === 'fallback');
    const doneEvent = fbFrames.find((f) => f.event === 'done');

    assert.ok(fallbackEvent);
    assert.equal(fallbackEvent.data.fallbackModel, 'gemini-3.5-flash-lite');
    assert.ok(doneEvent);
    assert.equal(doneEvent.data.fallbackUsed, true);
    assert.equal(doneEvent.data.model, 'gemini-3.5-flash-lite');
    assert.ok(Array.isArray(doneEvent.data.citations));
  });
});
