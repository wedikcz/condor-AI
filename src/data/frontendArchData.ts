import type {
  FrontendComponentSpec,
  FrontendFolderNode,
  LayoutSpec,
  NextPageRouteSpec,
  StateLayerSpec,
  UxInterfaceSpec,
} from './frontendArchTypes';

export const FRONTEND_ARCH_META = {
  title: 'Next.js 15, React 19, TypeScript, Tailwind CSS & Shadcn/ui Frontend Architecture',
  subtitle:
    'Production multi-surface workspace specification covering App Router topology, nested layouts, Shadcn component hierarchy, four-tier state synchronization, and full UX specifications for Chat, Deep Research, Projects, Knowledge Vault, and Admin Console.',
  stack:
    'Next.js 15 (App Router & RSC) · React 19 · TypeScript 5.6 Strict · Tailwind CSS v4 · Shadcn/ui (Radix) · TanStack Query v5 · Zustand · nuqs',
};

export const FRONTEND_FOLDER_STRUCTURE: FrontendFolderNode[] = [
  {
    path: 'src/app/(auth)/',
    layer: 'App Router',
    purpose:
      'Public unauthenticated route group for SSO/OIDC sign-in, tenant workspace switcher, and OAuth callback exchange.',
    keyFiles: ['layout.tsx', 'login/page.tsx', 'sso/callback/page.tsx'],
  },
  {
    path: 'src/app/(workspace)/',
    layer: 'App Router',
    purpose:
      'Protected route group wrapped in the persistent 3-zone Workspace Shell (rail, breadcrumb header, adaptive canvas, inspector drawer).',
    keyFiles: [
      'layout.tsx',
      'chat/page.tsx',
      'chat/[threadId]/page.tsx',
      'research/[jobId]/page.tsx',
      'projects/[projectId]/page.tsx',
      'vault/page.tsx',
      'admin/page.tsx',
    ],
  },
  {
    path: 'src/app/api/bff/',
    layer: 'Transport & Auth',
    purpose:
      'Next.js Route Handlers acting as thin Backend-for-Frontend proxies injecting HTTP-only session tokens and forwarding SSE streams without exposing secrets.',
    keyFiles: ['chat/stream/route.ts', 'auth/session/route.ts', 'upload/presign/route.ts'],
  },
  {
    path: 'src/components/ui/',
    layer: 'Shadcn Primitives',
    purpose:
      'Customized Shadcn/ui + Radix accessible primitives styled with Tailwind v4 semantic tokens, zero-pill restraint, and WCAG AA focus rings.',
    keyFiles: [
      'button.tsx',
      'dialog.tsx',
      'command.tsx',
      'sheet.tsx',
      'table.tsx',
      'tabs.tsx',
      'popover.tsx',
      'scroll-area.tsx',
    ],
  },
  {
    path: 'src/components/shell/',
    layer: 'Layouts & Shell',
    purpose:
      'Global workspace chrome: collapsible navigation rail, Cmd+K command palette, breadcrumb bar, and resizable artifact/citation inspector.',
    keyFiles: ['WorkspaceShell.tsx', 'AppSidebar.tsx', 'TopBreadcrumbBar.tsx', 'CommandPalette.tsx'],
  },
  {
    path: 'src/features/',
    layer: 'Feature Modules',
    purpose:
      'Vertical domain modules encapsulating views, Zod schemas, TanStack Query hooks, and SSE/WebSocket stream parsers per product surface.',
    keyFiles: [
      'chat/components/*',
      'research/components/*',
      'projects/components/*',
      'vault/components/*',
      'admin/components/*',
    ],
  },
  {
    path: 'src/stores/',
    layer: 'State & Query',
    purpose:
      'Focused Zustand stores strictly for ephemeral UI layout, active AbortController handles, and buffered streaming token deltas.',
    keyFiles: ['useWorkspaceUiStore.ts', 'useStreamControllerStore.ts', 'useComposerDraftStore.ts'],
  },
  {
    path: 'src/lib/',
    layer: 'Transport & Auth',
    purpose:
      'Typed OpenAPI fetch client, SSE parser with backoff, RBAC capability helpers, tabular formatters, and Tailwind cn() utilities.',
    keyFiles: ['apiClient.ts', 'sseStream.ts', 'rbac.ts', 'queryClient.ts'],
  },
];

export const NEXT_PAGE_ROUTES: NextPageRouteSpec[] = [
  {
    route: '/chat',
    filePath: 'src/app/(workspace)/chat/page.tsx',
    renderMode: 'RSC + Streaming SSR',
    authGuard: 'Verified session + chat:read capability',
    primaryLayout: 'WorkspaceShell + ThreadListRail',
    dataFetching: 'RSC prefetches recent 25 threads -> dehydrates into TanStack Query',
    loadingAndErrorBoundary: 'loading.tsx thread skeleton + error.tsx retry boundary',
  },
  {
    route: '/chat/[threadId]',
    filePath: 'src/app/(workspace)/chat/[threadId]/page.tsx',
    renderMode: 'Client Island Shell',
    authGuard: 'Tenant RLS check on threadId + chat:stream',
    primaryLayout: 'WorkspaceShell + Split Artifact/Citation Drawer',
    dataFetching: 'Hydrated turn history + POST /api/bff/chat/stream SSE with AbortSignal',
    loadingAndErrorBoundary: 'Inline stream error alert + explicit fallback banner',
  },
  {
    route: '/research',
    filePath: 'src/app/(workspace)/research/page.tsx',
    renderMode: 'RSC + Streaming SSR',
    authGuard: 'Verified session + research:run',
    primaryLayout: 'WorkspaceShell + Verification Queue Table',
    dataFetching: 'TanStack Query cursor pagination + WebSocket job progress subscription',
    loadingAndErrorBoundary: 'Table skeleton rows (36px height parity) + filter empty state',
  },
  {
    route: '/research/[jobId]',
    filePath: 'src/app/(workspace)/research/[jobId]/page.tsx',
    renderMode: 'Client Island Shell',
    authGuard: 'Tenant RLS check on jobId + research:read',
    primaryLayout: 'WorkspaceShell + Dual-Pane Synthesis & Evidence Inspector',
    dataFetching: 'GET /research/jobs/:id + live WS /ws/jobs/:id telemetry stream',
    loadingAndErrorBoundary: 'Stage-by-stage recovery banner if NLI verifier times out',
  },
  {
    route: '/projects',
    filePath: 'src/app/(workspace)/projects/page.tsx',
    renderMode: 'RSC + Streaming SSR',
    authGuard: 'Verified session + project:read',
    primaryLayout: 'WorkspaceShell + Multi-Project Grid',
    dataFetching: 'RSC prefetches workspace projects + active DAG run counters',
    loadingAndErrorBoundary: 'Empty-state CTA ("Create First Project") when 0 projects exist',
  },
  {
    route: '/projects/[projectId]',
    filePath: 'src/app/(workspace)/projects/[projectId]/page.tsx',
    renderMode: 'Client Island Shell',
    authGuard: 'Project ACL membership + approval:sign for HITL gates',
    primaryLayout: 'WorkspaceShell + 4-Tab Project Workbench (Runs, Repos, Memory, Budget)',
    dataFetching: 'TanStack Query parallel queries + WebSocket live LangGraph node state',
    loadingAndErrorBoundary: 'Optimistic HITL approval rollback on 409 conflict',
  },
  {
    route: '/vault',
    filePath: 'src/app/(workspace)/vault/page.tsx',
    renderMode: 'RSC + Streaming SSR',
    authGuard: 'Verified session + vault:read (ABAC clearance enforced)',
    primaryLayout: 'WorkspaceShell + Faceted Search Canvas + Document Preview Sheet',
    dataFetching: 'URL-synced nuqs filters -> POST /vault/search (pgvector + BM25)',
    loadingAndErrorBoundary: 'Zero-match query guidance + presigned upload retry UI',
  },
  {
    route: '/admin',
    filePath: 'src/app/(workspace)/admin/page.tsx',
    renderMode: 'RSC Guarded',
    authGuard: 'Strict Org Admin / CISO role (HTTP 403 -> /chat redirect)',
    primaryLayout: 'WorkspaceShell + Admin Sub-Nav (RBAC, Quotas, Audit, SSO)',
    dataFetching: 'Server-validated policy queries + immutable audit stream export',
    loadingAndErrorBoundary: 'Explicit validation banner on CIDR/JWT/quota save failure',
  },
  {
    route: '/login',
    filePath: 'src/app/(auth)/login/page.tsx',
    renderMode: 'Static Edge',
    authGuard: 'Public (redirects authenticated users to /chat)',
    primaryLayout: 'Centered AuthCard (max-w-md, zero sidebar noise)',
    dataFetching: 'OIDC/SAML enterprise discovery by email domain',
    loadingAndErrorBoundary: 'Inline OAuth callback error alert with correlation ID',
  },
];

export const LAYOUT_ARCHITECTURE: LayoutSpec[] = [
  {
    id: 'root-layout',
    name: 'Root Application Layout',
    filePath: 'src/app/layout.tsx',
    slotStructure:
      'HTML root with Plus Jakarta Sans + JetBrains Mono font variables, QueryClientProvider, ThemeProvider (@custom-variant dark), and Toaster.',
    responsiveBehavior: 'Sets viewport-safe 100dvh baseline and prevents horizontal overflow globally.',
    keyboardAndA11y: 'Global skip-to-content link + prefers-reduced-motion media query enforcement.',
    stickyBudget: '0px sticky chrome at root level.',
  },
  {
    id: 'workspace-shell',
    name: 'Three-Zone Workspace Shell',
    filePath: 'src/app/(workspace)/layout.tsx',
    slotStructure:
      '[260px Collapsible Rail] — [56px Top Breadcrumb Bar (1–2 primary actions)] — [Adaptive Fluid Main Canvas + Optional 380px Right Inspector].',
    responsiveBehavior:
      'Desktop (>=1280px): persistent rail + optional split inspector; Tablet/Mobile (<1024px): slide-over Shadcn Sheet navigation & stacked inspector.',
    keyboardAndA11y:
      'Cmd+B toggles left rail; Cmd+K opens global CommandPalette; Cmd+. toggles right citation/artifact inspector.',
    stickyBudget: 'Mobile top bar fixed at 56px (<8% of 844px viewport height).',
  },
  {
    id: 'auth-layout',
    name: 'Focused Auth & Onboarding Layout',
    filePath: 'src/app/(auth)/layout.tsx',
    slotStructure:
      'Single centered structural surface (max-w-[440px]) on neutral canvas with wordmark, SSO form, and compliance footer.',
    responsiveBehavior: 'Full-width padding 16px on mobile; centered vertical stack on desktop.',
    keyboardAndA11y: 'Auto-focus email/domain field; clear aria-live error announcement.',
    stickyBudget: '0px sticky headers.',
  },
];

export const FRONTEND_COMPONENTS: FrontendComponentSpec[] = [
  {
    name: 'CommandPalette',
    layer: 'Composite Feature Component',
    modulePath: 'src/components/shell/CommandPalette.tsx',
    shadcnDependencies: ['Command', 'Dialog', 'Kbd'],
    propsContract: 'isOpen: boolean; onOpenChange: (open: boolean) => void; recentThreads: ThreadSummary[]',
    a11yAndStates: 'Cmd+K global trigger, fuzzy client filter, arrow-key navigation across routes/threads/vault docs.',
  },
  {
    name: 'StreamingTurnViewport',
    layer: 'Composite Feature Component',
    modulePath: 'src/features/chat/components/StreamingTurnViewport.tsx',
    shadcnDependencies: ['ScrollArea', 'Button', 'Alert', 'Collapsible'],
    propsContract: 'threadId: string; turns: ChatTurn[]; streamState: StreamStatus; onAbort: () => void',
    a11yAndStates: 'aria-live="polite" incremental markdown + code renderer, auto-scroll lock when user scrolls up, Stop button.',
  },
  {
    name: 'CitationPopoverCard',
    layer: 'Composite Feature Component',
    modulePath: 'src/features/chat/components/CitationPopoverCard.tsx',
    shadcnDependencies: ['Popover', 'Button', 'Separator'],
    propsContract: 'citation: GroundedCitation; onOpenInVault: (docId: string, page: number) => void',
    a11yAndStates: 'Keyboard Enter/Escape popover, displays NLI score, source section, and verbatim excerpt.',
  },
  {
    name: 'VerificationGraphPanel',
    layer: 'Composite Feature Component',
    modulePath: 'src/features/research/components/VerificationGraphPanel.tsx',
    shadcnDependencies: ['Tabs', 'Table', 'Progress', 'Sheet'],
    propsContract: 'claims: ClaimVerdict[]; trustScore: TrustBreakdown; onInspectContradiction: (id: string) => void',
    a11yAndStates: 'Tabular-nums score alignment, explicit color+text verdict labels (Verified / Contradicted / Quarantined).',
  },
  {
    name: 'HitlApprovalGateModal',
    layer: 'Composite Feature Component',
    modulePath: 'src/features/projects/components/HitlApprovalGateModal.tsx',
    shadcnDependencies: ['AlertDialog', 'Textarea', 'Button', 'Separator'],
    propsContract: 'approvalRequest: HitlGate; onDecision: (decision: "APPROVE" | "REJECT", reason: string) => Promise<void>',
    a11yAndStates: 'Displays exact risk tier, scoped capability TTL (60s), diff preview, and requires explicit reason on reject.',
  },
  {
    name: 'VaultSearchDataGrid',
    layer: 'Composite Feature Component',
    modulePath: 'src/features/vault/components/VaultSearchDataGrid.tsx',
    shadcnDependencies: ['Table', 'Input', 'Select', 'Checkbox', 'Sheet'],
    propsContract: 'documents: VaultDocument[]; selectedIds: string[]; onPreviewDoc: (docId: string) => void',
    a11yAndStates: 'Compact 40px rows, sticky header, keyboard row selection, ACL clearance indicator, bulk re-index action.',
  },
  {
    name: 'QuotaPolicyEditor',
    layer: 'Composite Feature Component',
    modulePath: 'src/features/admin/components/QuotaPolicyEditor.tsx',
    shadcnDependencies: ['Form', 'Input', 'Switch', 'Select', 'Button'],
    propsContract: 'policies: RateLimitPolicy[]; onSave: (draft: RateLimitPolicy) => Promise<void>',
    a11yAndStates: 'Zod client+server validation, unsaved-changes dirty state guard, inline RFC 9457 error display.',
  },
  {
    name: 'useSseChatStream',
    layer: 'Transport Hook',
    modulePath: 'src/features/chat/hooks/useSseChatStream.ts',
    shadcnDependencies: [],
    propsContract: '(threadId: string) => { sendMessage, abortStream, streamingText, fallbackNotice, error }',
    a11yAndStates: 'Manages AbortController lifecycle, parses meta/delta/fallback/error/done SSE events, invalidates TanStack cache.',
  },
  {
    name: 'Button / Dialog / Table / Tabs',
    layer: 'Shadcn UI Primitive',
    modulePath: 'src/components/ui/*',
    shadcnDependencies: ['@radix-ui/react-dialog', '@radix-ui/react-tabs', 'class-variance-authority'],
    propsContract: 'Standard Shadcn variant + size + asChild contracts with Tailwind v4 CSS tokens.',
    a11yAndStates: 'Focus-visible outlines, >=40px hit targets (44px mobile), zero static pill badges.',
  },
];

export const STATE_MANAGEMENT_LAYERS: StateLayerSpec[] = [
  {
    layer: '1. URL & Navigation State',
    library: 'nuqs + Next.js App Router SearchParams',
    ownedState: [
      'Active filter tabs, search query ?q=, date ranges',
      'Inspector drawer open target (?inspect=cit_02)',
      'Pagination cursor and sort column (?sort=trust_desc)',
    ],
    persistenceAndSync: 'Shareable deep-links across team members; back/forward browser history works natively.',
    antiPatternsAvoided: 'Never duplicate ?q= filters in Redux/Zustand where reloads lose user context.',
  },
  {
    layer: '2. Server & Cache State',
    library: 'TanStack Query v5 + RSC Hydration',
    ownedState: [
      'Conversation threads, turn history, research jobs',
      'Project DAG runs, Vault document index, Admin RBAC/audit logs',
      'Optimistic HITL approval & thread rename mutations',
    ],
    persistenceAndSync: 'Stale-while-revalidate (30s staleTime), deterministic queryKey factories, WebSocket invalidation events.',
    antiPatternsAvoided: 'Never fetch API data inside raw useEffect without cancellation or cache deduplication.',
  },
  {
    layer: '3. Streaming & Ephemeral UI State',
    library: 'Zustand (Sliced Stores)',
    ownedState: [
      'Active AbortController map per streaming thread',
      'Incremental token delta buffer flushed via requestAnimationFrame (60fps cap)',
      'Sidebar collapsed boolean, active inspector width, Cmd+K palette open state',
    ],
    persistenceAndSync: 'In-memory per tab; sidebar preference synced cleanly to localStorage.',
    antiPatternsAvoided: 'Never store server database entities in Zustand or re-render the whole message list on every single token.',
  },
  {
    layer: '4. Local Composer & Recovery Drafts',
    library: 'Debounced IndexedDB / localStorage',
    ownedState: [
      'Unsent multi-line prompts keyed by threadId',
      'Attached @mention context chips prior to Send',
    ],
    persistenceAndSync: '250ms debounce write, cleared strictly after server HTTP 200 stream acknowledgement.',
    antiPatternsAvoided: 'Never lose a long engineering prompt during accidental refresh or SSO re-auth.',
  },
];

export const NEXTJS_APP_CONFIG_CODE = `// src/app/(workspace)/layout.tsx — Next.js 15 App Router 3-Zone Shell
import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/auth';
import { WorkspaceShell } from '@/components/shell/WorkspaceShell';

export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();
  if (!session) redirect('/login');

  return (
    <WorkspaceShell
      user={{
        id: session.userId,
        name: session.displayName,
        role: session.orgRole,
        tenantId: session.tenantId,
      }}
    >
      {children}
    </WorkspaceShell>
  );
}`;

export const STATE_STORE_CODE = `// src/stores/useStreamControllerStore.ts — Zero-Jank Streaming + AbortSignal Store
import { create } from 'zustand';

interface ActiveStreamState {
  controller: AbortController | null;
  bufferedText: string;
  model: string;
  fallbackReason: string | null;
  startStream: (controller: AbortController, initialModel: string) => void;
  appendDelta: (chunk: string, model?: string) => void;
  markFallback: (fallbackModel: string, reason: string) => void;
  abortActiveStream: () => void;
  resetStream: () => void;
}

export const useStreamControllerStore = create<ActiveStreamState>((set, get) => ({
  controller: null,
  bufferedText: '',
  model: 'gemini-3.5-flash-lite',
  fallbackReason: null,
  startStream: (controller, initialModel) =>
    set({ controller, bufferedText: '', model: initialModel, fallbackReason: null }),
  appendDelta: (chunk, model) =>
    set((s) => ({
      bufferedText: s.bufferedText + chunk,
      model: model ?? s.model,
    })),
  markFallback: (fallbackModel, reason) =>
    set({ model: fallbackModel, fallbackReason: reason }),
  abortActiveStream: () => {
    get().controller?.abort();
    set({ controller: null });
  },
  resetStream: () => set({ controller: null, bufferedText: '', fallbackReason: null }),
}));`;

export const UX_INTERFACE_SPECS: UxInterfaceSpec[] = [
  {
    id: 'chat',
    name: 'Chat Interface',
    route: '/chat/[threadId]',
    primaryPersona: 'Staff Engineer / Executive Analyst',
    northStarMetric: 'TTFT < 350ms · Citation inspect in <= 1 click',
    layoutTopology:
      '260px Thread History Rail + Central Streaming Conversation Canvas (max-w-3xl centered) + Toggleable 380px Right Citation & Artifact Drawer.',
    shadcnPrimitives: ['ScrollArea', 'Popover', 'Button', 'Command (@mentions)', 'Alert', 'Collapsible'],
    interactionStates: {
      empty:
        'Clean workspace welcome with 3 role-tailored architectural prompts and @Vault document attach shortcut.',
      loading:
        'Immediate optimistic user turn + subtle inline status ("Waiting for first token delta...") reserving layout height.',
      activeOrStreaming:
        'Token-by-token SSE rendering with inline [C1] citation triggers, live model provenance line, and prominent crimson Stop (AbortSignal) button.',
      errorAndRecovery:
        'Amber fallback notice banner if switched to backup model; explicit rose Alert card with Retry button when strict failure occurs.',
    },
    keyboardShortcuts: [
      { keys: 'Cmd + Enter', action: 'Send message / submit prompt' },
      { keys: 'Esc', action: 'Abort active SSE stream (AbortSignal)' },
      { keys: '@', action: 'Attach Vault doc or Project context chip' },
      { keys: 'Cmd + .', action: 'Toggle right Citation & Code Artifact Drawer' },
    ],
    uxPrinciples: [
      'Never auto-scroll steal: pause auto-scroll the instant a user scrolls upward during streaming, showing a subtle "Jump to latest" button.',
      'Grounded citations remain clickable even inside partial or aborted turns.',
      'Code blocks expose one-click Copy and Open-in-Sandbox diff actions.',
    ],
    componentHierarchy: [
      'ChatWorkspacePage (RSC)',
      'ThreadSidebar (Filter + New Thread + Delete Confirm)',
      'StreamingTurnViewport (Virtualized History + Active Stream Bubble)',
      'CitationInspectorDrawer (Excerpt + Relevance % + Open in Vault)',
      'PromptComposer (@Mention Popover + Resilience Mode + Send/Stop)',
    ],
  },
  {
    id: 'research',
    name: 'Deep Research Interface',
    route: '/research/[jobId]',
    primaryPersona: 'Strategy / Principal Architect',
    northStarMetric: '100% Claim-to-Evidence traceability · Zero unverified claims',
    layoutTopology:
      'Top Stage Pipeline Stepper (7 stages) + Asymmetric Split Canvas: Left (60%) Structured Synthesis Report with Inline Claim Badges; Right (40%) Trust Matrix & Contradiction Verifier.',
    shadcnPrimitives: ['Tabs', 'Table', 'Progress', 'Sheet', 'Separator', 'Select'],
    interactionStates: {
      empty:
        'Research Query Intake card with Depth selector (Fast Audit / Exhaustive Multi-Source) and domain whitelist filter.',
      loading:
        'Live WebSocket 7-stage progress bar showing current worker stage (Retrieval -> Cross-Encoder Rerank -> NLI Entailment).',
      activeOrStreaming:
        'Interactive claim rows highlighting supporting vs. contradicting sources, mathematical Trust Score breakdown, and tier classification.',
      errorAndRecovery:
        'Quarantined source warning when spam/contradiction exceeds threshold, allowing manual domain exclusion & re-verify.',
    },
    keyboardShortcuts: [
      { keys: 'J / K', action: 'Step through claims in synthesis report' },
      { keys: 'V', action: 'Open NLI contradiction diff drawer for selected claim' },
      { keys: 'Cmd + E', action: 'Export signed Research Dossier (.md / PDF)' },
    ],
    uxPrinciples: [
      'Every factual claim pairs color + explicit text verdict ("Verified Primary", "Contradiction Resolved", "Quarantined").',
      'Hovering or selecting a claim scrolls the right Evidence pane directly to the exact quoted span.',
      'Numerical trust weights and NLI confidence scores align vertically via tabular-nums.',
    ],
    componentHierarchy: [
      'ResearchJobPage',
      'VerificationPipelineBar (7-Stage WS Stepper)',
      'SynthesisReportPane (Clickable Claim Spans)',
      'EvidenceTrustInspector (Trust Formula Breakdown + Contradiction Diff)',
    ],
  },
  {
    id: 'projects',
    name: 'Projects Interface',
    route: '/projects/[projectId]',
    primaryPersona: 'Principal Engineer / Engineering Manager',
    northStarMetric: 'HITL Approval turnaround < 2m · 100% Run Checkpointing',
    layoutTopology:
      'Project Header with FinOps Token Budget Bar + 4-Tab Workbench (Active Agent Runs, Repositories, Scoped Memory, HITL Approvals) + Live LangGraph State Drawer.',
    shadcnPrimitives: ['Tabs', 'AlertDialog', 'Table', 'Progress', 'Accordion', 'Button'],
    interactionStates: {
      empty:
        'Guided 3-step Project Setup: Connect Git Repo -> Attach Vault Collections -> Set Tool Risk Policy.',
      loading:
        'Skeleton DAG node strips + tabular metric placeholders matching final card geometry.',
      activeOrStreaming:
        'Live LangGraph DAG state timeline via WebSocket + pending Human-in-the-Loop approval banner with diff inspection.',
      errorAndRecovery:
        'Rewind-to-Checkpoint action on failed nodes; optimistic approval rollback if capability token expires.',
    },
    keyboardShortcuts: [
      { keys: 'A', action: 'Open pending HITL approval dialog' },
      { keys: 'R', action: 'Replay/rewind selected failed run from checkpoint' },
      { keys: '1–4', action: 'Switch between Runs, Repos, Memory, Budget tabs' },
    ],
    uxPrinciples: [
      'High-risk tool mutations (migrations, PR merges, infra applies) block clearly on an inline AlertDialog showing exact parameters and 60s token TTL.',
      'FinOps token burn meter warns proactively at 80% before Redis ceiling enforcement.',
      'Every run shows deterministic LangGraph checkpoint ID for audit replay.',
    ],
    componentHierarchy: [
      'ProjectWorkbenchPage',
      'ProjectBudgetSummaryStrip',
      'AgentRunsDagTable + CheckpointRewindDrawer',
      'HitlApprovalGateModal (Diff + Approve/Reject)',
    ],
  },
  {
    id: 'vault',
    name: 'Knowledge Vault Interface',
    route: '/vault',
    primaryPersona: 'CISO / Knowledge Architect / Legal Ops',
    northStarMetric: 'Sub-150ms Hybrid Search · Zero ACL leakage',
    layoutTopology:
      'Left 240px Facet Filter Rail (Source Type, Clearance Tier, Bi-Temporal Validity) + Center High-Density Document Table + Right Split Preview Sheet.',
    shadcnPrimitives: ['Table', 'Input', 'Checkbox', 'Sheet', 'Select', 'Button'],
    interactionStates: {
      empty:
        'Drag-and-drop Upload Zone (PDF, Markdown, Code Archive) explaining OCR, layout chunking, and pgvector indexing.',
      loading:
        'Ingest progress rows per file (Presigned Upload -> OCR Layout Parse -> pgvector Embed) without blocking search.',
      activeOrStreaming:
        'Instant hybrid vector+BM25 results showing pre-ranking ACL clearance, chunk count, and bi-temporal valid-from/to dates.',
      errorAndRecovery:
        'Per-document OCR/parse retry action and supersession history diff when a policy doc replaces an older version.',
    },
    keyboardShortcuts: [
      { keys: '/', action: 'Focus hybrid Vault search bar' },
      { keys: 'Space', action: 'Quick-preview highlighted document in right Sheet' },
      { keys: 'Cmd + U', action: 'Open presigned document upload dialog' },
    ],
    uxPrinciples: [
      'Pre-ranking PostgreSQL RLS clearance is shown cleanly as unboxed text ("Clearance: Confidential · Eng-Core") so users immediately trust access scope.',
      'Superseded documents stay inspectable under a "Historical Version" toggle rather than silently vanishing.',
      'Bulk selection enables re-embedding or quarantine without leaving the table.',
    ],
    componentHierarchy: [
      'KnowledgeVaultPage',
      'VaultFacetRail (Type, Clearance, Temporal Filter)',
      'VaultSearchDataGrid (40px dense rows + bulk actions)',
      'DocumentInspectorSheet (Extracted Chunks + Supersession Timeline)',
    ],
  },
  {
    id: 'admin',
    name: 'Admin Console Interface',
    route: '/admin',
    primaryPersona: 'Enterprise CISO / Platform Admin',
    northStarMetric: 'Zero unlogged policy mutations · P99 Policy sync < 1s',
    layoutTopology:
      'Admin Section Switcher (RBAC & SSO, Redis Rate & Token Quotas, Forensic Audit Ledger, VPC & Health) + High-Assurance Form/Table Workspace.',
    shadcnPrimitives: ['Table', 'Switch', 'Form', 'Input', 'Select', 'AlertDialog'],
    interactionStates: {
      empty:
        'Default organization security baseline checklist (OIDC verified, RLS active, WORM logging enabled).',
      loading:
        'Audit ledger row skeletons preserving column widths and tabular timestamp slots.',
      activeOrStreaming:
        'Live sliding-window Redis quota configuration, role-capability matrix toggles, and filterable forensic audit log export.',
      errorAndRecovery:
        'Destructive actions (Revoke API Key, Lower Org Token Cap, Lock Tenant) require AlertDialog typed confirmation.',
    },
    keyboardShortcuts: [
      { keys: 'Cmd + F', action: 'Filter forensic audit ledger by actor or trace ID' },
      { keys: 'Cmd + S', action: 'Validate & save quota policy changes' },
    ],
    uxPrinciples: [
      'No ambiguous color-only status indicators: every control pairs color with explicit text ("Enforced", "Revoked", "Degraded").',
      'Policy changes show a clear before/after diff confirmation before persisting to PostgreSQL + Redis.',
      'All audit timestamps and token counters strictly use tabular-nums monospace alignment.',
    ],
    componentHierarchy: [
      'AdminConsolePage (Strict Role Guard)',
      'RbacCapabilityMatrixTable',
      'QuotaPolicyEditor (Redis ZSET Limits)',
      'ForensicAuditLedgerTable (CSV/JSON Export)',
    ],
  },
];
