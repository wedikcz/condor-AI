import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  MessageSquarePlus,
  Send,
  Square,
  Trash2,
} from 'lucide-react';
import type {
  ChatCitation,
  ChatConversation,
  ChatConversationSummary,
  ChatMessage,
} from '../server/chatTypes';

type ResilienceMode = 'auto' | 'error_fallback' | 'error_strict';

const PRESET_PROMPTS = [
  'How does FastAPI SSE propagate AbortSignal cancellation to Gemini?',
  'Compare gRPC bidirectional streaming vs WebSockets with Redis Pub/Sub',
  'Explain PostgreSQL RLS tenant isolation and Celery retry idempotency',
];

export function ChatVerticalSlicePanel() {
  const [conversations, setConversations] = useState<ChatConversationSummary[]>([]);
  const [activeConv, setActiveConv] = useState<ChatConversation | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingConv, setLoadingConv] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  const [promptInput, setPromptInput] = useState('');
  const [resilienceMode, setResilienceMode] = useState<ResilienceMode>('auto');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [streamingModel, setStreamingModel] = useState('gemini-3.5-flash-lite');
  const [streamingCitations, setStreamingCitations] = useState<ChatCitation[]>([]);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [expandedCitationKey, setExpandedCitationKey] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchConversationById = useCallback(async (id: string) => {
    setLoadingConv(true);
    setStreamError(null);
    try {
      const res = await fetch(`/api/chat/conversations/${encodeURIComponent(id)}`);
      if (!res.ok) {
        throw new Error(`Failed to load conversation (${res.status})`);
      }
      const data = (await res.json()) as { conversation: ChatConversation };
      setActiveConv(data.conversation);
    } catch (err) {
      setListError(err instanceof Error ? err.message : 'Failed to load conversation');
    } finally {
      setLoadingConv(false);
    }
  }, []);

  const refreshConversations = useCallback(
    async (selectId?: string) => {
      try {
        const res = await fetch('/api/chat/conversations');
        if (!res.ok) {
          throw new Error(`Failed to fetch conversations (${res.status})`);
        }
        const data = (await res.json()) as { conversations: ChatConversationSummary[] };
        setConversations(data.conversations);
        setListError(null);

        const targetId = selectId ?? data.conversations[0]?.id;
        if (targetId) {
          await fetchConversationById(targetId);
        } else {
          setActiveConv(null);
        }
      } catch (err) {
        setListError(err instanceof Error ? err.message : 'Failed to reach chat backend');
      } finally {
        setLoadingList(false);
      }
    },
    [fetchConversationById]
  );

  useEffect(() => {
    void refreshConversations();
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [refreshConversations]);

  const handleCreateConversation = async () => {
    if (isStreaming) return;
    setListError(null);
    try {
      const res = await fetch('/api/chat/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'New Architecture Thread' }),
      });
      if (!res.ok) throw new Error('Unable to create conversation');
      const data = (await res.json()) as { conversation: ChatConversation };
      setActiveConv(data.conversation);
      setStreamingText('');
      setFallbackNotice(null);
      setStreamError(null);
      await refreshConversations(data.conversation.id);
    } catch (err) {
      setListError(err instanceof Error ? err.message : 'Failed to create conversation');
    }
  };

  const handleDeleteConversation = async (id: string, title: string) => {
    if (isStreaming) return;
    try {
      const res = await fetch(`/api/chat/conversations/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error(`Failed to delete "${title}"`);
      const nextRemaining = conversations.filter((c) => c.id !== id);
      setConversations(nextRemaining);
      if (activeConv?.id === id) {
        if (nextRemaining[0]) {
          await fetchConversationById(nextRemaining[0].id);
        } else {
          setActiveConv(null);
        }
      }
    } catch (err) {
      setListError(err instanceof Error ? err.message : 'Failed to delete conversation');
    }
  };

  const handleStopStream = () => {
    abortControllerRef.current?.abort();
  };

  const handleSendMessage = async (overridePrompt?: string) => {
    const cleanPrompt = (overridePrompt ?? promptInput).trim();
    if (!cleanPrompt || isStreaming) return;

    setStreamError(null);
    setFallbackNotice(null);
    setStreamingText('');
    setStreamingCitations([]);
    setStreamingModel('gemini-3.5-flash-lite');
    setIsStreaming(true);

    if (!overridePrompt) {
      setPromptInput('');
    }

    let targetConvId = activeConv?.id;
    if (!targetConvId) {
      try {
        const createRes = await fetch('/api/chat/conversations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: cleanPrompt.slice(0, 64) }),
        });
        if (!createRes.ok) throw new Error('Could not initialize conversation');
        const created = (await createRes.json()) as { conversation: ChatConversation };
        targetConvId = created.conversation.id;
        setActiveConv(created.conversation);
      } catch (err) {
        setStreamError(err instanceof Error ? err.message : 'Conversation creation failed');
        setIsStreaming(false);
        return;
      }
    }

    const optimisticUserMsg: ChatMessage = {
      id: `tmp_u_${Date.now()}`,
      role: 'user',
      content: cleanPrompt,
      createdAt: new Date().toISOString(),
      status: 'completed',
    };

    setActiveConv((prev) =>
      prev
        ? { ...prev, messages: [...prev.messages, optimisticUserMsg] }
        : {
            id: targetConvId!,
            title: cleanPrompt.slice(0, 64),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            messages: [optimisticUserMsg],
          }
    );

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const allowFallback = resilienceMode !== 'error_strict';
    const simulatePrimaryError =
      resilienceMode === 'error_fallback' || resilienceMode === 'error_strict';

    try {
      const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: targetConvId,
          message: cleanPrompt,
          allowFallback,
          simulatePrimaryError,
        }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        const errPayload = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(errPayload.error || `Stream HTTP ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const blocks = buffer.split('\n\n');
        buffer = blocks.pop() ?? '';

        for (const block of blocks) {
          if (!block.trim()) continue;
          let eventType = 'message';
          let dataRaw = '{}';
          for (const line of block.split('\n')) {
            if (line.startsWith('event:')) {
              eventType = line.slice(6).trim();
            } else if (line.startsWith('data:')) {
              dataRaw = line.slice(5).trim();
            }
          }
          const payload = JSON.parse(dataRaw) as Record<string, unknown>;

          if (eventType === 'meta') {
            if (typeof payload.model === 'string') setStreamingModel(payload.model);
            if (Array.isArray(payload.citations)) {
              setStreamingCitations(payload.citations as ChatCitation[]);
            }
          } else if (eventType === 'fallback') {
            setStreamingModel(String(payload.fallbackModel ?? 'gemini-3.5-flash-lite'));
            setFallbackNotice(
              `Primary model (${String(payload.primaryModel)}) failed: ${String(
                payload.reason
              )} — switched to ${String(payload.fallbackModel)}.`
            );
          } else if (eventType === 'delta') {
            if (typeof payload.text === 'string') {
              setStreamingText((prev) => prev + payload.text);
            }
            if (typeof payload.model === 'string') {
              setStreamingModel(payload.model);
            }
          } else if (eventType === 'error') {
            setStreamError(String(payload.message ?? 'Provider stream failed'));
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setStreamError(err instanceof Error ? err.message : 'Streaming connection failed');
      }
    } finally {
      const wasAborted = controller.signal.aborted;
      abortControllerRef.current = null;
      setIsStreaming(false);
      setStreamingText('');
      if (targetConvId) {
        if (wasAborted) {
          await new Promise((resolve) => setTimeout(resolve, 150));
        }
        await refreshConversations(targetConvId);
      }
    }
  };

  return (
    <section
      aria-label="Persistent Streaming Chat Vertical Slice"
      className="bg-white border border-slate-200 rounded-lg overflow-hidden"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Persistent Conversations Sidebar */}
        <aside className="lg:col-span-4 min-w-0 border-b lg:border-b-0 lg:border-r border-slate-200 bg-[#fbfbfc] p-4 sm:p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Persistent Conversations</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Disk-persisted on Express backend
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleCreateConversation()}
              disabled={isStreaming}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-45 rounded-md cursor-pointer whitespace-nowrap shrink-0"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>New Thread</span>
            </button>
          </div>

          {listError && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 rounded text-xs text-rose-800">
              {listError}
            </div>
          )}

          {loadingList ? (
            <div className="space-y-2" aria-busy="true">
              <div className="h-14 rounded-md bg-slate-200/70" />
              <div className="h-14 rounded-md bg-slate-200/70" />
            </div>
          ) : conversations.length === 0 ? (
            <div className="p-4 border border-slate-200 bg-white rounded-md text-xs text-slate-600 space-y-2">
              <p>No saved threads yet. Send a message or create a new thread to persist turns.</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-72 lg:max-h-[460px] overflow-y-auto pr-1">
              {conversations.map((conv) => {
                const isSelected = activeConv?.id === conv.id;
                return (
                  <div
                    key={conv.id}
                    className={`flex items-start justify-between gap-2 p-3 rounded-md border transition-colors ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-900 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => void fetchConversationById(conv.id)}
                      disabled={isStreaming}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <div className="text-xs font-semibold truncate">{conv.title}</div>
                      <div
                        className={`text-[11px] font-mono tabular-nums mt-0.5 ${
                          isSelected ? 'text-blue-300' : 'text-slate-500'
                        }`}
                      >
                        {conv.messageCount} messages · {conv.id}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteConversation(conv.id, conv.title)}
                      disabled={isStreaming}
                      aria-label={`Delete '${conv.title}'`}
                      className={`p-1 rounded cursor-pointer shrink-0 ${
                        isSelected
                          ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                          : 'text-slate-400 hover:text-rose-700 hover:bg-rose-50'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </aside>

        {/* Live SSE Streaming Chat & Citations Viewport */}
        <div className="lg:col-span-8 min-w-0 p-4 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-semibold text-slate-900 truncate">
                  {activeConv ? activeConv.title : 'Live Backend Chat Vertical Slice'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  SSE streaming via Gemini Interactions API · AbortSignal cancel · Error fallback · Grounded citations
                </p>
              </div>

              <div
                className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md border border-slate-200 shrink-0"
                role="group"
                aria-label="Provider resilience mode"
              >
                {[
                  { id: 'auto' as const, label: 'Auto + Fallback' },
                  { id: 'error_fallback' as const, label: 'Test Error → Fallback' },
                  { id: 'error_strict' as const, label: 'Test Error Only' },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    disabled={isStreaming}
                    onClick={() => setResilienceMode(mode.id)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                      resilienceMode === mode.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            {fallbackNotice && (
              <div
                role="status"
                className="p-3 bg-amber-50 border border-amber-200 rounded-md text-xs text-amber-900 flex items-start gap-2"
              >
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{fallbackNotice}</span>
              </div>
            )}

            {streamError && (
              <div
                role="alert"
                className="p-3 bg-rose-50 border border-rose-200 rounded-md text-xs text-rose-900 flex items-start gap-2"
              >
                <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{streamError}</span>
              </div>
            )}

            {/* Message History */}
            <div className="space-y-4 min-h-[260px] max-h-[420px] overflow-y-auto pr-1">
              {loadingConv ? (
                <div className="p-4 text-xs text-slate-500">Loading persisted turns...</div>
              ) : !activeConv || activeConv.messages.length === 0 ? (
                <div className="p-5 bg-[#fbfbfc] border border-slate-200 rounded-md space-y-3">
                  <div className="text-sm font-semibold text-slate-900">
                    Test the end-to-end streaming vertical slice
                  </div>
                  <p className="text-xs text-slate-600">
                    Ask a backend architecture question below or select a preset prompt. Conversations persist across page reloads, stream tokens in real time, support mid-stream cancellation via Stop, surface explicit fallback/error events, and attach grounded citations.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {PRESET_PROMPTS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => void handleSendMessage(preset)}
                        className="px-3 py-1.5 text-xs text-blue-700 bg-white border border-slate-200 hover:border-blue-400 rounded-md text-left cursor-pointer"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                activeConv.messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  return (
                    <article
                      key={msg.id}
                      className={`p-4 rounded-md border space-y-2.5 ${
                        isUser
                          ? 'bg-slate-900 text-white border-slate-900 ml-0 sm:ml-10'
                          : 'bg-[#fbfbfc] text-slate-900 border-slate-200 mr-0 sm:mr-6'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                        <span className={isUser ? 'text-blue-300' : 'text-blue-700 font-semibold'}>
                          {isUser ? 'User' : `Assistant · ${msg.model ?? 'gemini-3.5-flash-lite'}`}
                        </span>
                        <span className={isUser ? 'text-slate-300' : 'text-slate-500'}>
                          {msg.status === 'aborted'
                            ? 'Stopped (AbortSignal)'
                            : msg.status === 'error'
                            ? 'Provider Error'
                            : msg.fallbackUsed
                            ? 'Completed via Fallback'
                            : 'Completed'}
                        </span>
                      </div>

                      {msg.primaryError && msg.fallbackUsed && (
                        <div className="p-2 bg-amber-50 border border-amber-200 rounded text-[11px] text-amber-900">
                          Fallback trigger: {msg.primaryError}
                        </div>
                      )}

                      {msg.status === 'error' && msg.errorDetail ? (
                        <div className="p-2.5 bg-rose-50 border border-rose-200 rounded text-xs text-rose-900">
                          {msg.errorDetail}
                        </div>
                      ) : (
                        <div className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words">
                          {msg.content}
                        </div>
                      )}

                      {msg.citations && msg.citations.length > 0 && (
                        <div className="pt-2 border-t border-slate-200 space-y-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                              <BookOpen className="w-3 h-3" aria-hidden="true" />
                              <span>Grounded Sources:</span>
                            </span>
                            {msg.citations.map((cit) => {
                              const key = `${msg.id}:${cit.id}`;
                              const isOpen = expandedCitationKey === key;
                              return (
                                <button
                                  key={cit.id}
                                  type="button"
                                  onClick={() =>
                                    setExpandedCitationKey(isOpen ? null : key)
                                  }
                                  className={`px-2 py-0.5 text-[11px] font-mono rounded border cursor-pointer ${
                                    isOpen
                                      ? 'bg-blue-700 text-white border-blue-700'
                                      : 'bg-white text-blue-700 border-slate-200 hover:border-blue-400'
                                  }`}
                                >
                                  [{cit.id}] {cit.title}
                                </button>
                              );
                            })}
                          </div>

                          {msg.citations.map((cit) => {
                            const key = `${msg.id}:${cit.id}`;
                            if (expandedCitationKey !== key) return null;
                            return (
                              <div
                                key={key}
                                className="p-3 bg-white border border-slate-200 rounded text-xs space-y-1"
                              >
                                <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-slate-500">
                                  <span>{cit.section}</span>
                                  <span className="tabular-nums">
                                    Relevance {Math.round(cit.score * 100)}%
                                  </span>
                                </div>
                                <div className="text-slate-800">{cit.excerpt}</div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </article>
                  );
                })
              )}

              {/* Active Streaming Bubble */}
              {isStreaming && (
                <article
                  aria-live="polite"
                  className="p-4 rounded-md border border-blue-200 bg-blue-50/40 space-y-2 mr-0 sm:mr-6"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-blue-700">
                    <span>Assistant · {streamingModel}</span>
                    <span>Streaming SSE...</span>
                  </div>
                  <div className="text-xs sm:text-sm text-slate-900 leading-relaxed whitespace-pre-wrap break-words">
                    {streamingText || 'Waiting for first token delta...'}
                  </div>
                  {streamingCitations.length > 0 && (
                    <div className="text-[11px] font-mono text-slate-600 pt-1">
                      Attached citations: {streamingCitations.map((c) => `[${c.id}]`).join(' ')}
                    </div>
                  )}
                </article>
              )}
            </div>
          </div>

          {/* Composer & AbortSignal Controls */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSendMessage();
            }}
            className="pt-4 border-t border-slate-200 space-y-2"
          >
            <label htmlFor="chat-vertical-slice-input" className="sr-only">
              Ask backend architect
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="chat-vertical-slice-input"
                type="text"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder="Ask about FastAPI SSE, gRPC streaming, PostgreSQL RLS, or Celery..."
                disabled={isStreaming}
                className="flex-1 min-w-0 px-3.5 py-2.5 text-sm bg-[#fbfbfc] border border-slate-300 rounded-md focus:outline-none focus:border-blue-700 disabled:opacity-60"
              />
              <div className="flex items-center gap-2 shrink-0">
                {isStreaming ? (
                  <button
                    type="button"
                    onClick={handleStopStream}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-white bg-rose-700 hover:bg-rose-800 rounded-md cursor-pointer whitespace-nowrap"
                  >
                    <Square className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Stop</span>
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!promptInput.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-45 rounded-md cursor-pointer whitespace-nowrap"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Send</span>
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
