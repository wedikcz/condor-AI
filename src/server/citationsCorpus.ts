import type { ChatCitation } from './chatTypes.ts';

interface CorpusDoc {
  id: string;
  title: string;
  section: string;
  keywords: string[];
  excerpt: string;
}

const ARCHITECTURE_CORPUS: CorpusDoc[] = [
  {
    id: 'C1',
    title: 'FastAPI & SSE Streaming Gateway',
    section: 'Backend · API & Transport',
    keywords: ['fastapi', 'sse', 'stream', 'http', 'api', 'openapi', 'pydantic', 'abort', 'cancel', 'backend', 'python'],
    excerpt:
      'FastAPI endpoints emit text/event-stream responses validated by Pydantic v2 schemas and cancel upstream LLM generators immediately on request.is_disconnected() or client AbortSignal.',
  },
  {
    id: 'C2',
    title: 'gRPC All-in-One Mastery (grpc.aio)',
    section: 'Backend · gRPC & Protobuf v3',
    keywords: ['grpc', 'proto', 'protobuf', 'http2', 'streaming', 'interceptor', 'mtls', 'health', 'bidirectional', 'unary'],
    excerpt:
      'AgentExecutionService exposes Unary, Server Streaming, Client Streaming, and Bidirectional Streaming RPCs over HTTP/2 mTLS with AuthServerInterceptor and grpc.health.v1 probes.',
  },
  {
    id: 'C3',
    title: 'PostgreSQL 16 + RLS + pgvector Persistence',
    section: 'Database · Multi-Tenant Storage',
    keywords: ['postgres', 'postgresql', 'sql', 'rls', 'pgvector', 'tenant', 'persistent', 'conversation', 'database', 'schema'],
    excerpt:
      'Every PostgreSQL UnitOfWork executes SET LOCAL app.current_tenant_id before queries so Row-Level Security isolates conversations, messages, and HNSW vector memories.',
  },
  {
    id: 'C4',
    title: 'Redis 7.2 & Celery 5.4 Distributed Workers',
    section: 'Workers · Queues, Pub/Sub & Rate Limiting',
    keywords: ['redis', 'celery', 'worker', 'queue', 'websocket', 'pubsub', 'rate', 'token', 'sliding', 'zset', 'job'],
    excerpt:
      'Celery partitions workloads across celery.critical, celery.llm, and celery.ingest with acks_late=True, while Redis powers sliding-window ZSET rate limiting and WebSocket Pub/Sub fan-out.',
  },
  {
    id: 'C5',
    title: 'Multi-Agent LangGraph StateGraph Orchestration',
    section: 'Agents · 8-Agent Cyclic Kernel',
    keywords: ['agent', 'langgraph', 'research', 'planner', 'memory', 'builder', 'reviewer', 'security', 'knowledge', 'devops'],
    excerpt:
      'LangGraph fans out START to Memory and Knowledge hydration in parallel, routes through Planner -> Builder -> Security HITL interrupt() -> Reviewer cyclic gates, and finishes at DevOps canary rollout.',
  },
  {
    id: 'C6',
    title: 'Resilient Provider Fallback & Zero-Trust Auth',
    section: 'Reliability & Security · JWT, RBAC & Circuit Breakers',
    keywords: ['auth', 'jwt', 'rbac', 'abac', 'security', 'error', 'fallback', 'circuit', 'retry', 'citation', 'deploy', 'kubernetes'],
    excerpt:
      'Authentication combines 15m Ed25519/RS256 JWTs with rotating Redis refresh tokens, while ProviderRouter handles primary upstream 429/5xx errors via explicit fallback with provenance.',
  },
];

export function retrieveGroundedCitations(query: string, limit = 3): ChatCitation[] {
  const normalized = query.toLowerCase();
  const tokens = normalized
    .split(/[^a-z0-9]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  const scored = ARCHITECTURE_CORPUS.map((doc) => {
    let matches = 0;
    for (const kw of doc.keywords) {
      if (normalized.includes(kw)) {
        matches += 2;
      } else if (tokens.some((tok) => kw.includes(tok) || tok.includes(kw))) {
        matches += 1;
      }
    }
    const rawScore = matches > 0 ? Math.min(0.99, 0.52 + matches * 0.08) : 0.45;
    return {
      id: doc.id,
      title: doc.title,
      section: doc.section,
      excerpt: doc.excerpt,
      score: Number(rawScore.toFixed(2)),
      matches,
    };
  });

  scored.sort((a, b) => b.matches - a.matches || b.score - a.score);

  return scored.slice(0, Math.max(1, limit)).map(({ id, title, section, excerpt, score }) => ({
    id,
    title,
    section,
    excerpt,
    score,
  }));
}
