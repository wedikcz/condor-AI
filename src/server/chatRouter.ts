import crypto from 'node:crypto';
import express, { type Request, type Response, type Router } from 'express';
import { retrieveGroundedCitations } from './citationsCorpus.ts';
import type { JsonChatStore } from './chatStore.ts';
import type {
  ChatMessage,
  ChatProviderAdapter,
  ProviderStreamRequest,
} from './chatTypes.ts';

interface ChatRouterDeps {
  store: JsonChatStore;
  provider: ChatProviderAdapter;
}

const VALID_ID_RE = /^[a-zA-Z0-9_-]{3,64}$/;

function writeSseEvent(res: Response, eventName: string, payload: unknown): void {
  if (res.writableEnded || res.destroyed) return;
  res.write(`event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`);
}

export function createChatRouter({ store, provider }: ChatRouterDeps): Router {
  const router = express.Router();
  router.use(express.json({ limit: '256kb' }));

  router.get('/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      primaryModel: provider.primaryModelName,
      fallbackModel: provider.fallbackModelName,
      hasApiKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  router.get('/conversations', async (_req: Request, res: Response) => {
    try {
      const conversations = await store.listConversations();
      res.json({ conversations });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to list conversations';
      res.status(500).json({ error: message });
    }
  });

  router.post('/conversations', async (req: Request, res: Response) => {
    try {
      const title = typeof req.body?.title === 'string' ? req.body.title : undefined;
      const conversation = await store.createConversation(title);
      res.status(201).json({ conversation });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create conversation';
      res.status(500).json({ error: message });
    }
  });

  router.get('/conversations/:id', async (req: Request, res: Response) => {
    const id = req.params.id;
    if (!VALID_ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid conversation id format' });
      return;
    }
    try {
      const conversation = await store.getConversation(id);
      if (!conversation) {
        res.status(404).json({ error: 'Conversation not found' });
        return;
      }
      res.json({ conversation });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch conversation';
      res.status(500).json({ error: message });
    }
  });

  router.delete('/conversations/:id', async (req: Request, res: Response) => {
    const id = req.params.id;
    if (!VALID_ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid conversation id format' });
      return;
    }
    try {
      const deleted = await store.deleteConversation(id);
      if (!deleted) {
        res.status(404).json({ error: 'Conversation not found' });
        return;
      }
      res.json({ deleted: true, id });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete conversation';
      res.status(500).json({ error: message });
    }
  });

  router.post('/stream', async (req: Request, res: Response) => {
    const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    if (!rawMessage || rawMessage.length > 8000) {
      res.status(400).json({
        error: 'Message must be a non-empty string up to 8,000 characters',
      });
      return;
    }

    const rawConvId =
      typeof req.body?.conversationId === 'string' ? req.body.conversationId.trim() : '';
    if (rawConvId && !VALID_ID_RE.test(rawConvId)) {
      res.status(400).json({ error: 'Invalid conversationId format' });
      return;
    }

    const allowFallback = req.body?.allowFallback !== false;
    const simulatePrimaryError = req.body?.simulatePrimaryError === true;
    const simulateFallbackError = req.body?.simulateFallbackError === true;

    const conversationId = rawConvId || `conv_${crypto.randomUUID().slice(0, 8)}`;
    const existingConv = await store.getConversation(conversationId);
    const historySnapshot = existingConv ? [...existingConv.messages] : [];
    const citations = retrieveGroundedCitations(rawMessage, 3);

    const userMessage: ChatMessage = {
      id: `msg_${crypto.randomUUID().slice(0, 8)}`,
      role: 'user',
      content: rawMessage,
      createdAt: new Date().toISOString(),
      status: 'completed',
    };
    await store.appendMessage(conversationId, userMessage, rawMessage);

    const assistantMessageId = `msg_${crypto.randomUUID().slice(0, 8)}`;

    res.status(200);
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    const abortController = new AbortController();
    let streamFinished = false;

    const handleDisconnect = () => {
      if (!streamFinished) {
        abortController.abort();
      }
    };
    req.on('aborted', handleDisconnect);
    res.on('close', handleDisconnect);

    writeSseEvent(res, 'meta', {
      conversationId,
      userMessageId: userMessage.id,
      assistantMessageId,
      model: provider.primaryModelName,
      citations,
    });

    const providerReq: ProviderStreamRequest = {
      conversationId,
      prompt: rawMessage,
      history: historySnapshot,
      citations,
      simulatePrimaryError,
      simulateFallbackError,
    };

    let fullText = '';
    let activeModel = provider.primaryModelName;
    let fallbackUsed = false;
    let primaryError: string | undefined;

    try {
      try {
        for await (const chunk of provider.streamPrimary(providerReq, abortController.signal)) {
          if (abortController.signal.aborted) break;
          activeModel = chunk.model || provider.primaryModelName;
          fullText += chunk.text;
          writeSseEvent(res, 'delta', {
            text: chunk.text,
            model: activeModel,
            fallbackUsed: false,
          });
        }
      } catch (primaryErr) {
        if (abortController.signal.aborted) {
          // Aborted cleanly mid-flight
        } else {
          primaryError =
            primaryErr instanceof Error ? primaryErr.message : 'Primary provider error';

          if (!allowFallback) {
            const errMsg: ChatMessage = {
              id: assistantMessageId,
              role: 'assistant',
              content: fullText,
              createdAt: new Date().toISOString(),
              status: 'error',
              model: provider.primaryModelName,
              fallbackUsed: false,
              primaryError,
              errorDetail: primaryError,
              citations,
            };
            await store.appendMessage(conversationId, errMsg);
            writeSseEvent(res, 'error', {
              code: 'PRIMARY_PROVIDER_ERROR',
              message: primaryError,
              assistantMessageId,
              model: provider.primaryModelName,
              fallbackUsed: false,
              citations,
            });
            streamFinished = true;
            res.end();
            return;
          }

          fallbackUsed = true;
          activeModel = provider.fallbackModelName;
          writeSseEvent(res, 'fallback', {
            primaryModel: provider.primaryModelName,
            fallbackModel: provider.fallbackModelName,
            reason: primaryError,
          });

          try {
            for await (const chunk of provider.streamFallback(
              providerReq,
              abortController.signal
            )) {
              if (abortController.signal.aborted) break;
              activeModel = chunk.model || provider.fallbackModelName;
              fullText += chunk.text;
              writeSseEvent(res, 'delta', {
                text: chunk.text,
                model: activeModel,
                fallbackUsed: true,
              });
            }
          } catch (fallbackErr) {
            if (!abortController.signal.aborted) {
              const fbMsg =
                fallbackErr instanceof Error
                  ? fallbackErr.message
                  : 'Fallback provider failed';
              const combined = `Primary (${provider.primaryModelName}): ${primaryError} | Fallback (${provider.fallbackModelName}): ${fbMsg}`;
              const errMsg: ChatMessage = {
                id: assistantMessageId,
                role: 'assistant',
                content: fullText,
                createdAt: new Date().toISOString(),
                status: 'error',
                model: provider.fallbackModelName,
                fallbackUsed: true,
                primaryError,
                errorDetail: combined,
                citations,
              };
              await store.appendMessage(conversationId, errMsg);
              writeSseEvent(res, 'error', {
                code: 'PROVIDER_AND_FALLBACK_FAILED',
                message: combined,
                primaryError,
                assistantMessageId,
                fallbackUsed: true,
                citations,
              });
              streamFinished = true;
              res.end();
              return;
            }
          }
        }
      }

      if (abortController.signal.aborted) {
        const abortedMsg: ChatMessage = {
          id: assistantMessageId,
          role: 'assistant',
          content: fullText || '[Response stopped by user]',
          createdAt: new Date().toISOString(),
          status: 'aborted',
          model: activeModel,
          fallbackUsed,
          primaryError,
          citations,
        };
        await store.appendMessage(conversationId, abortedMsg);
        streamFinished = true;
        if (!res.writableEnded) {
          res.end();
        }
        return;
      }

      const completedMsg: ChatMessage = {
        id: assistantMessageId,
        role: 'assistant',
        content: fullText,
        createdAt: new Date().toISOString(),
        status: 'completed',
        model: activeModel,
        fallbackUsed,
        primaryError,
        citations,
      };
      await store.appendMessage(conversationId, completedMsg);
      writeSseEvent(res, 'done', {
        conversationId,
        assistantMessageId,
        model: activeModel,
        fallbackUsed,
        primaryError,
        citations,
        status: 'completed',
      });
      streamFinished = true;
      res.end();
    } finally {
      req.off('aborted', handleDisconnect);
      res.off('close', handleDisconnect);
    }
  });

  return router;
}
