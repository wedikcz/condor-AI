import { GoogleGenAI } from '@google/genai';
import type {
  ChatProviderAdapter,
  ProviderStreamChunk,
  ProviderStreamRequest,
} from './chatTypes.ts';

function buildGroundedPromptInput(request: ProviderStreamRequest, compact = false) {
  const citationBlock = request.citations
    .map((c) => `[${c.id}] ${c.title} (${c.section}): ${c.excerpt}`)
    .join('\n');

  const historySlice = compact ? request.history.slice(-2) : request.history.slice(-8);
  const historyLines = historySlice
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
    .join('\n\n');

  const systemInstruction = [
    'You are Condor Nexus AI Backend Architect.',
    'Answer clearly and concisely using the grounded architectural context below.',
    'Cite supporting sources inline using [C1], [C2], [C3] where relevant.',
    '',
    'Grounded Sources:',
    citationBlock,
  ].join('\n');

  const promptText = historyLines
    ? `${historyLines}\n\nUser: ${request.prompt}`
    : request.prompt;

  return { systemInstruction, promptText };
}

export class GeminiInteractionsProvider implements ChatProviderAdapter {
  readonly primaryModelName = 'gemini-3.5-flash-lite';
  readonly fallbackModelName = 'gemini-3.5-flash-lite (resilient-fallback)';

  private getClient(): GoogleGenAI {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      throw new Error(
        'GEMINI_API_KEY is missing on the server. Configure it in Settings > Secrets.'
      );
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }

  private async *streamWithModel(
    model: string,
    reportedModelName: string,
    request: ProviderStreamRequest,
    signal: AbortSignal,
    compact = false
  ): AsyncIterable<ProviderStreamChunk> {
    if (signal.aborted) {
      throw new Error('Request aborted before provider stream started');
    }

    const ai = this.getClient();
    const { systemInstruction, promptText } = buildGroundedPromptInput(request, compact);

    const createPromise = ai.interactions.create({
      model,
      input: promptText,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'minimal' },
      stream: true,
      store: false,
    });
    // Prevent unhandled rejection if aborted before upstream resolves
    createPromise.catch(() => {});

    const stream = await new Promise<Awaited<typeof createPromise>>((resolve, reject) => {
      const onAbort = () => reject(new Error('Request aborted before upstream stream opened'));
      if (signal.aborted) {
        onAbort();
        return;
      }
      signal.addEventListener('abort', onAbort, { once: true });
      createPromise.then(
        (res) => {
          signal.removeEventListener('abort', onAbort);
          resolve(res);
        },
        (err) => {
          signal.removeEventListener('abort', onAbort);
          reject(err);
        }
      );
    });

    let emittedAnyText = false;
    for await (const event of stream) {
      if (signal.aborted) {
        return;
      }
      if (event.event_type === 'error') {
        const errDetail =
          (event as { error?: { message?: string } }).error?.message ??
          'Upstream Gemini stream emitted an error event';
        throw new Error(errDetail);
      }
      if (event.event_type === 'step.delta' && event.delta?.type === 'text') {
        if (event.delta.text) {
          emittedAnyText = true;
          yield { text: event.delta.text, model: reportedModelName };
        }
      }
    }

    if (!emittedAnyText && !signal.aborted) {
      throw new Error(`Provider ${reportedModelName} completed stream without output text`);
    }
  }

  async *streamPrimary(
    request: ProviderStreamRequest,
    signal: AbortSignal
  ): AsyncIterable<ProviderStreamChunk> {
    if (request.simulatePrimaryError) {
      throw new Error(
        `Simulated primary provider error (503 Service Unavailable from ${this.primaryModelName})`
      );
    }
    yield* this.streamWithModel(
      'gemini-3.5-flash-lite',
      this.primaryModelName,
      request,
      signal,
      false
    );
  }

  async *streamFallback(
    request: ProviderStreamRequest,
    signal: AbortSignal
  ): AsyncIterable<ProviderStreamChunk> {
    if (request.simulateFallbackError) {
      throw new Error(
        `Simulated fallback provider error (429 Quota Exhausted on ${this.fallbackModelName})`
      );
    }
    yield* this.streamWithModel(
      'gemini-3.5-flash-lite',
      this.fallbackModelName,
      request,
      signal,
      true
    );
  }
}
