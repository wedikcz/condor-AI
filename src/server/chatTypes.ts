export interface ChatCitation {
  id: string;
  title: string;
  section: string;
  excerpt: string;
  score: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  status: 'completed' | 'aborted' | 'error';
  model?: string;
  fallbackUsed?: boolean;
  primaryError?: string;
  errorDetail?: string;
  citations?: ChatCitation[];
}

export interface ChatConversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface ChatConversationSummary {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  lastPreview: string;
}

export interface ProviderStreamRequest {
  conversationId: string;
  prompt: string;
  history: ChatMessage[];
  citations: ChatCitation[];
  simulatePrimaryError?: boolean;
  simulateFallbackError?: boolean;
}

export interface ProviderStreamChunk {
  text: string;
  model: string;
}

export interface ChatProviderAdapter {
  primaryModelName: string;
  fallbackModelName: string;
  streamPrimary(
    request: ProviderStreamRequest,
    signal: AbortSignal
  ): AsyncIterable<ProviderStreamChunk>;
  streamFallback(
    request: ProviderStreamRequest,
    signal: AbortSignal
  ): AsyncIterable<ProviderStreamChunk>;
}
