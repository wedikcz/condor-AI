import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceSlidingWindowClock,
  analyzeClaimVerification,
  buildAgentArchitectureMarkdown,
  buildBackendArchitectureMarkdown,
  buildCompleteDossierMarkdown,
  buildDatabaseArchitectureMarkdown,
  buildDeepResearchMarkdown,
  buildExecutionEngineMarkdown,
  buildExecutiveMarkdownBrief,
  buildFrontendArchitectureMarkdown,
  buildManusEngineMarkdown,
  buildMemoryArchitectureMarkdown,
  buildMultiAgentRedisMarkdown,
  buildSeriesAPrdMarkdown,
  buildSystemArchitectureMarkdown,
  calculateMemoryScore,
  calculateSourceTrustScore,
  computePrdStats,
  computeRoadmapStats,
  createInitialSlidingWindowState,
  evaluateSlidingWindowRequest,
  executeFastApiPlayground,
  buildAgentGatewayMarkdown,
  buildPlatformArchitectureMarkdown,
  buildRepositoryBlueprintMarkdown,
  createInitialAdaptiveGrpcState,
  exportCompleteDossierJson,
  filterCapabilities,
  filterDbTables,
  filterFrontendComponents,
  filterFrontendRoutes,
  filterMemoryScopes,
  filterPrdRequirements,
  filterPrdUserStories,
  filterReliabilityTiers,
  filterRepositoryFiles,
  filterRoadmapMilestones,
  filterSystemServices,
  generateCurlCommand,
  generateDossierPrintableHtml,
  simulateAdaptiveGrpcCall,
  sliceSlidingWindow,
  validateJsonAgainstRules,
} from './condorLogic';
import { FRONTEND_COMPONENTS, NEXT_PAGE_ROUTES } from './frontendArchData';
import { REPO_FILES_CATALOG } from './platformArchData';
import { ROADMAP_MILESTONES, SYSTEM_CAPABILITIES } from './condorData';
import { PRD_REQUIREMENTS, PRD_USER_STORIES } from './prdData';
import { SYSTEM_SERVICES } from './systemArchData';
import { DB_TABLES } from './databaseArchData';
import { MEMORY_SCOPES } from './memoryArchData';
import { SOURCE_RELIABILITY_TIERS, VERIFICATION_SCENARIOS } from './deepResearchData';
import { FASTAPI_ENDPOINTS } from './manusEngineData';
import {
  AI_MIDDLEWARE_TOOLS,
  MULTI_AGENT_SPECS,
  TOKEN_PROTECTION_TIERS,
} from './multiAgentData';

test('filterCapabilities filters by architectural plane, horizon, and query text', () => {
  const all = filterCapabilities(SYSTEM_CAPABILITIES, {
    plane: 'All',
    horizon: 'All',
    query: '',
  });
  assert.equal(all.length, SYSTEM_CAPABILITIES.length);

  const enterpriseSecurity = filterCapabilities(SYSTEM_CAPABILITIES, {
    plane: 'Security, Governance & Infra',
    horizon: 'Enterprise',
    query: '',
  });
  assert.ok(enterpriseSecurity.length >= 2);
  assert.ok(enterpriseSecurity.every((c) => c.plane === 'Security, Governance & Infra' && c.horizon === 'Enterprise'));

  const firecrackerMatches = filterCapabilities(SYSTEM_CAPABILITIES, {
    plane: 'All',
    horizon: 'All',
    query: 'firecracker',
  });
  assert.equal(firecrackerMatches.length, 1);
  assert.equal(firecrackerMatches[0]?.code, 'EXE-01');
});

test('filterRoadmapMilestones filters accurately by horizon and track', () => {
  const mvpOnly = filterRoadmapMilestones(ROADMAP_MILESTONES, {
    horizon: 'MVP',
    track: 'All',
  });
  assert.equal(mvpOnly.length, 4);
  assert.ok(mvpOnly.every((m) => m.horizon === 'MVP'));

  const enterpriseSecurity = filterRoadmapMilestones(ROADMAP_MILESTONES, {
    horizon: 'Enterprise',
    track: 'Security & Infra',
  });
  assert.equal(enterpriseSecurity.length, 1);
  assert.equal(enterpriseSecurity[0]?.id, 'ENT-01');
});

test('computeRoadmapStats summarizes counts and deliverables accurately', () => {
  const stats = computeRoadmapStats(ROADMAP_MILESTONES);
  assert.equal(stats.totalMilestones, ROADMAP_MILESTONES.length);
  assert.equal(stats.mvpCount, 4);
  assert.equal(stats.enterpriseCount, 4);
  assert.equal(stats.futureCount, 3);
  assert.ok(stats.totalDeliverables >= 30);
});

test('filterPrdRequirements filters by category, priority, and query text', () => {
  const securityP0 = filterPrdRequirements(PRD_REQUIREMENTS, {
    category: 'Security',
    priority: 'P0',
    query: '',
  });
  assert.equal(securityP0.length, 3);
  assert.ok(securityP0.every((r) => r.category === 'Security' && r.priority === 'P0'));

  const nliQuery = filterPrdRequirements(PRD_REQUIREMENTS, {
    category: 'All',
    priority: 'All',
    query: 'entailment',
  });
  assert.equal(nliQuery.length, 1);
  assert.equal(nliQuery[0]?.id, 'AI-02');
});

test('filterPrdUserStories and computePrdStats return accurate counts', () => {
  const p0Stories = filterPrdUserStories(PRD_USER_STORIES, 'P0');
  assert.equal(p0Stories.length, 4);

  const stats = computePrdStats(PRD_REQUIREMENTS, PRD_USER_STORIES);
  assert.equal(stats.totalRequirements, PRD_REQUIREMENTS.length);
  assert.equal(stats.userStoriesCount, PRD_USER_STORIES.length);
  assert.equal(stats.p0Count + stats.p1Count + stats.p2Count, stats.totalRequirements);
});

test('Markdown builders produce complete Vision, Series A PRD, and Agent Architecture dossiers', () => {
  const brief = buildExecutiveMarkdownBrief();
  assert.ok(brief.includes('## 1. Executive Summary'));
  assert.ok(brief.includes('## 5. Competitive Positioning & Strategic Moats'));

  const prd = buildSeriesAPrdMarkdown();
  assert.ok(prd.includes('## 1. Problem Statement'));
  assert.ok(prd.includes('## 4. Functional Requirements'));
  assert.ok(prd.includes('## 7. Security Requirements'));
  assert.ok(prd.includes('## 10. Success Metrics'));

  const arch = buildAgentArchitectureMarkdown();
  assert.ok(arch.includes('## 1. Multi-Agent Orchestration Topology'));
  assert.ok(arch.includes('## 2. Iterative Self-Correction Loops'));
  assert.ok(arch.includes('## 3. Secure API Tool Execution Plane'));

  const sys = buildSystemArchitectureMarkdown();
  assert.ok(sys.includes('Next.js 15'));
  assert.ok(sys.includes('FastAPI'));
  assert.ok(sys.includes('PostgreSQL 16 with pgvector'));
  assert.ok(sys.includes('## 4. Deployment Architecture'));
  assert.ok(sys.includes('## 5. Security Zones'));

  const db = buildDatabaseArchitectureMarkdown();
  assert.ok(db.includes('Table: `memories`'));
  assert.ok(db.includes('Table: `organizations`'));
  assert.ok(db.includes('Table: `runs`'));
  assert.ok(db.includes('vector(768)'));
  assert.ok(db.includes('idx_memories_embedding_hnsw'));
  assert.ok(db.includes('## 5. Disaster Recovery Plan'));

  const complete = buildCompleteDossierMarkdown();
  assert.ok(complete.includes('Series A Product Requirements Document'));
  assert.ok(complete.includes('Autonomous Agent System — Technical Architecture'));
  assert.ok(complete.includes('Condor Nexus AI — Principal Systems Architecture'));
  assert.ok(complete.includes('Condor Nexus AI — Production PostgreSQL Schema & Storage Architecture'));
});

test('filterSystemServices and filterDbTables accurately filter by layer and category', () => {
  const dataServices = filterSystemServices(SYSTEM_SERVICES, 'Data & Storage', '');
  assert.equal(dataServices.length, 2);
  assert.ok(dataServices.every((s) => s.layer === 'Data & Storage'));

  const firecrackerQuery = filterSystemServices(SYSTEM_SERVICES, 'All', 'firecracker');
  assert.equal(firecrackerQuery.length, 1);
  assert.equal(firecrackerQuery[0]?.code, 'SVC-08');

  const knowledgeTables = filterDbTables(DB_TABLES, 'Knowledge & Documents', '');
  assert.equal(knowledgeTables.length, 5);
  assert.ok(knowledgeTables.some((t) => t.tableName === 'memories'));

  const partitionedRuns = filterDbTables(DB_TABLES, 'All', 'tool_runs');
  assert.equal(partitionedRuns.length, 1);
  assert.equal(partitionedRuns[0]?.partitionStrategy, 'Declarative Range (Monthly)');
});

test('calculateMemoryScore ranks fresh relevant memories higher and respects decay & affinity', () => {
  const freshHighScore = calculateMemoryScore({
    cosineSim: 0.95,
    deltaHours: 1,
    importance: 9,
    accessCount: 15,
    projectMatch: true,
    userMatch: true,
  });

  const staleLowScore = calculateMemoryScore({
    cosineSim: 0.60,
    deltaHours: 500,
    importance: 2,
    accessCount: 0,
    projectMatch: false,
    userMatch: false,
  });

  assert.ok(freshHighScore > staleLowScore);
  assert.ok(freshHighScore >= 0.85);
  assert.ok(staleLowScore <= 0.45);

  const userScopes = filterMemoryScopes(MEMORY_SCOPES, 'user memory', '');
  assert.equal(userScopes.length, 1);
  assert.equal(userScopes[0]?.scope, 'user memory');

  const redisFilter = filterMemoryScopes(MEMORY_SCOPES, 'All', 'redis');
  assert.ok(redisFilter.length >= 1);
});

test('buildMemoryArchitectureMarkdown and buildExecutionEngineMarkdown produce full technical specs', () => {
  const memoryMd = buildMemoryArchitectureMarkdown();
  assert.ok(memoryMd.includes('Tri-Partite Bi-Temporal Memory Engine'));
  assert.ok(memoryMd.includes('pgvector HNSW'));
  assert.ok(memoryMd.includes('## 1. Multi-Scope Memory Architecture'));
  assert.ok(memoryMd.includes('## 4. Memory Ranking Formula & Weights'));
  assert.ok(memoryMd.includes('## 7. Production Hybrid SQL Query'));

  const execMd = buildExecutionEngineMarkdown();
  assert.ok(execMd.includes('Condor Nexus Autonomous Execution Engine'));
  assert.ok(execMd.includes('StateGraph Supervisor'));
  assert.ok(execMd.includes('Firecracker Sandbox'));
  assert.ok(execMd.includes('nexus.queue.interactive.p0'));

  const complete = buildCompleteDossierMarkdown();
  assert.ok(complete.includes('Tri-Partite Bi-Temporal Memory Engine'));
  assert.ok(complete.includes('Condor Nexus Autonomous Execution Engine'));
  assert.ok(complete.includes('Condor Deep Research Engine'));
});

test('calculateSourceTrustScore grades primary corroborated docs high and quarantines contradicted SEO farms', () => {
  const primaryTrust = calculateSourceTrustScore({
    authorityScore: 0.96,
    primaryProvenance: true,
    ageDays: 30,
    corroborations: 4,
    contradictions: 0,
    spamRisk: 0.02,
  });

  const seoFarmTrust = calculateSourceTrustScore({
    authorityScore: 0.22,
    primaryProvenance: false,
    ageDays: 400,
    corroborations: 0,
    contradictions: 2,
    spamRisk: 0.85,
  });

  assert.equal(primaryTrust.verdict, 'Verified Primary');
  assert.ok(primaryTrust.trustScore >= 0.85);
  assert.equal(seoFarmTrust.verdict, 'Quarantined');
  assert.ok(seoFarmTrust.trustScore <= 0.15);
});

test('analyzeClaimVerification, filterReliabilityTiers, and buildDeepResearchMarkdown return audit-grade results', () => {
  const cudaScenario = VERIFICATION_SCENARIOS[0];
  const audit = analyzeClaimVerification(cudaScenario.claims);

  assert.equal(audit.totalClaims, 3);
  assert.equal(audit.verifiedCount, 2);
  assert.equal(audit.contradictionResolvedCount, 1);
  assert.equal(audit.citationCoveragePercent, 100);
  assert.ok(audit.avgNliConfidence > 0.90);

  const tier1 = filterReliabilityTiers(SOURCE_RELIABILITY_TIERS, 'arxiv.org');
  assert.equal(tier1.length, 1);
  assert.equal(tier1[0]?.tier, 'Tier 1: Primary & Peer-Reviewed');

  const researchMd = buildDeepResearchMarkdown();
  assert.ok(researchMd.includes('Search Engine Layer'));
  assert.ok(researchMd.includes('Source Evaluation Layer'));
  assert.ok(researchMd.includes('Reranking Layer'));
  assert.ok(researchMd.includes('Citation Layer'));
  assert.ok(researchMd.includes('Fact Verification Layer'));
  assert.ok(researchMd.includes('ContradictionCluster'));
});

test('generateCurlCommand and validateJsonAgainstRules produce valid cURL and strict contract verdicts', () => {
  const decomposeEp = FASTAPI_ENDPOINTS[1]!;
  const curl = generateCurlCommand({
    baseUrl: 'https://api.condornexus.ai',
    method: decomposeEp.method,
    pathTemplate: decomposeEp.path,
    pathParams: { plan_id: 'plan-123' },
    authToken: 'mac_test_token',
    requestBody: decomposeEp.sampleRequestBody,
  });

  assert.ok(curl.includes('curl -X POST "https://api.condornexus.ai/api/v1/plans/plan-123/decompose"'));
  assert.ok(curl.includes('-H "Authorization: Bearer mac_test_token"'));
  assert.ok(curl.includes('--data-raw'));

  const validReport = validateJsonAgainstRules(decomposeEp.sampleRequestBody, decomposeEp.requestRules);
  assert.equal(validReport.isValid, true);
  assert.equal(validReport.compliancePercent, 100);

  const invalidReport = validateJsonAgainstRules(decomposeEp.invalidRequestBody, decomposeEp.requestRules);
  assert.equal(invalidReport.isValid, false);
  assert.ok(invalidReport.compliancePercent < 100);
});

test('executeFastApiPlayground returns 422 on bad payload, 200 on valid payload, and buildManusEngineMarkdown includes all sections', () => {
  const approvalEp = FASTAPI_ENDPOINTS[3]!;
  const badRes = executeFastApiPlayground(
    approvalEp,
    'http://localhost:8000',
    { approval_id: 'apr_999' },
    approvalEp.invalidRequestBody
  );
  assert.equal(badRes.statusCode, 422);
  assert.equal(badRes.requestValidation.isValid, false);
  assert.ok(badRes.responseBodyJson.includes('FASTAPI_PYDANTIC_VALIDATION_ERROR'));

  const okRes = executeFastApiPlayground(
    approvalEp,
    'http://localhost:8000',
    { approval_id: 'apr_999' },
    approvalEp.sampleRequestBody
  );
  assert.equal(okRes.statusCode, 200);
  assert.equal(okRes.requestValidation.isValid, true);
  assert.equal(okRes.responseValidation.isValid, true);
  assert.ok(okRes.responseBodyJson.includes('apr_999'));

  const manusMd = buildManusEngineMarkdown();
  assert.ok(manusMd.includes('## 1. Finite State Machine (FSM)'));
  assert.ok(manusMd.includes('## 4. Human Approval Layer'));
  assert.ok(manusMd.includes('## 5. LangGraph StateGraph Workflow'));
  assert.ok(manusMd.includes('## 7. Database Design'));

  const complete = buildCompleteDossierMarkdown();
  assert.ok(complete.includes('Autonomous Task & Execution Kernel (Manus-Class Architecture)'));
});

test('sliceSlidingWindow shifts menu cleanly across 8 agents without exceeding bounds', () => {
  const firstWindow = sliceSlidingWindow(MULTI_AGENT_SPECS, 0, 4);
  assert.equal(firstWindow.items.length, 4);
  assert.equal(firstWindow.clampedStart, 0);
  assert.equal(firstWindow.canPrev, false);
  assert.equal(firstWindow.canNext, true);
  assert.equal(firstWindow.items[0]?.id, 'research');

  const shifted = sliceSlidingWindow(MULTI_AGENT_SPECS, 4, 4);
  assert.equal(shifted.items.length, 4);
  assert.equal(shifted.canPrev, true);
  assert.equal(shifted.canNext, false);
  assert.equal(shifted.items[0]?.id, 'reviewer');
  assert.equal(shifted.items[3]?.id, 'devops');

  const clampedOverflow = sliceSlidingWindow(MULTI_AGENT_SPECS, 99, 4);
  assert.equal(clampedOverflow.clampedStart, 4);
});

test('evaluateSlidingWindowRequest enforces Redis ZSET token ceilings and recovers after sliding eviction', () => {
  const freeTier = TOKEN_PROTECTION_TIERS[0]!; // max 4 req, 10000 tokens / 60s
  const builderTool = AI_MIDDLEWARE_TOOLS[1]!; // 6500 tokens
  let state = createInitialSlidingWindowState(1_000_000);

  // First 6500-token call succeeds
  const first = evaluateSlidingWindowRequest(state, builderTool, freeTier);
  state = first.nextState;
  assert.equal(first.decision.statusCode, 200);
  assert.equal(first.decision.activeTokenCount, 6500);
  assert.equal(first.decision.remainingTokens, 3500);

  // Second 6500-token call exceeds 10000 token ceiling -> 429 Too Many Requests
  const second = evaluateSlidingWindowRequest(state, builderTool, freeTier);
  state = second.nextState;
  assert.equal(second.decision.statusCode, 429);
  assert.equal(second.decision.allowed, false);
  assert.ok(second.decision.retryAfterSeconds > 0);
  assert.ok(second.decision.headers['Retry-After']);

  // Advance clock by 61 seconds -> sliding window evicts expired entry
  state = advanceSlidingWindowClock(state, 61_000, freeTier.windowSeconds);
  assert.equal(state.entries.length, 0);

  // Subsequent 6500-token call succeeds again
  const recovered = evaluateSlidingWindowRequest(state, builderTool, freeTier);
  assert.equal(recovered.decision.statusCode, 200);
  assert.equal(recovered.decision.allowed, true);
});

test('buildMultiAgentRedisMarkdown documents all 8 named agents, LangGraph, and Redis middleware', () => {
  const md = buildMultiAgentRedisMarkdown();
  for (const agentName of [
    'Research Agent',
    'Planner Agent',
    'Memory Agent',
    'Builder Agent',
    'Reviewer Agent',
    'Security Agent',
    'Knowledge Agent',
    'DevOps Agent',
  ]) {
    assert.ok(md.includes(agentName));
  }
  assert.ok(md.includes('Mission:'));
  assert.ok(md.includes('Failure Modes:'));
  assert.ok(md.includes('StateGraph(MultiAgentState)'));
  assert.ok(md.includes('ZREMRANGEBYSCORE'));
  assert.ok(md.includes('SlidingWindowTokenMiddleware'));
});

import { retrieveGroundedCitations } from '../server/citationsCorpus.ts';

test('buildBackendArchitectureMarkdown and retrieveGroundedCitations cover all Python, gRPC, Celery, and citation requirements', () => {
  const backendMd = buildBackendArchitectureMarkdown();
  for (const section of [
    '## 1. Folder Structure',
    '## 2. Application Services',
    '## 3. Fully-gRPC All-in-One Mastery',
    '## 4. Authentication & Authorization',
    '## 5. Background Jobs (Celery + Redis)',
    '## 6. WebSockets & OpenAPI Design',
    '## 7. Testing Strategy',
    '## 8. Production Deployment',
    'AgentExecutionService',
    'StreamInferenceTokens',
  ]) {
    assert.ok(backendMd.includes(section), `Missing section: ${section}`);
  }

  const grpcCitations = retrieveGroundedCitations('gRPC streaming interceptor and PostgreSQL RLS', 3);
  assert.equal(grpcCitations.length, 3);
  assert.ok(grpcCitations.some((c) => c.id === 'C2' || c.id === 'C3'));
});

test('filterFrontendRoutes, filterFrontendComponents, and buildFrontendArchitectureMarkdown cover all Next.js & UX requirements', () => {
  const clientIslands = filterFrontendRoutes(NEXT_PAGE_ROUTES, 'Client Island Shell', 'project');
  assert.equal(clientIslands.length, 1);
  assert.equal(clientIslands[0]?.route, '/projects/[projectId]');

  const shadPrimitives = filterFrontendComponents(FRONTEND_COMPONENTS, 'Composite Feature Component', 'CommandPalette');
  assert.equal(shadPrimitives.length, 1);
  assert.ok(shadPrimitives[0]?.shadcnDependencies.includes('Command'));

  const frontendMd = buildFrontendArchitectureMarkdown();
  for (const heading of [
    '## 1. App Structure (Next.js 15 App Router)',
    '## 2. Pages & Route Contracts',
    '## 3. Layouts & Shell Hierarchy',
    '## 4. Components & Shadcn/ui Inventory',
    '## 5. State Management (4-Layer Discipline)',
    '## 6. World-Class UX Interface Specifications',
    'Chat Interface',
    'Deep Research Interface',
    'Projects Interface',
    'Knowledge Vault Interface',
    'Admin Console Interface',
  ]) {
    assert.ok(frontendMd.includes(heading), `Missing heading/interface: ${heading}`);
  }

  const fullDossier = buildCompleteDossierMarkdown();
  assert.ok(fullDossier.includes('Next.js 15, React 19, TypeScript, Tailwind CSS & Shadcn/ui Frontend Architecture'));
});

test('filterRepositoryFiles and buildRepositoryBlueprintMarkdown cover all monorepo files, dependencies and instructions', () => {
  const k8sFiles = filterRepositoryFiles(REPO_FILES_CATALOG, 'Infrastructure & K8s', 'terraform');
  assert.ok(k8sFiles.length >= 2);
  assert.ok(k8sFiles.some((f) => f.path.includes('infra/terraform')));

  const allFiltered = filterRepositoryFiles(REPO_FILES_CATALOG, 'All', '');
  assert.equal(allFiltered.length, REPO_FILES_CATALOG.length);

  const blueprintMd = buildRepositoryBlueprintMarkdown();
  assert.ok(blueprintMd.includes('Production Monorepo Repository Blueprint'));
  assert.ok(blueprintMd.includes('## 1. Complete Folder Tree'));
  assert.ok(blueprintMd.includes('## 3. Full-Stacked Implementation Order (Phases 1–8)'));
  assert.ok(blueprintMd.includes('## 5. Distributed All-in-One Adaptive Middleware (fully-gRPC)'));
  assert.ok(blueprintMd.includes('adaptive_middleware.proto'));
  assert.ok(blueprintMd.includes('AdaptiveGrpcServerInterceptor'));
  assert.ok(blueprintMd.includes('poetry install --all-extras'));
});

test('buildPlatformArchitectureMarkdown covers Docker, K8s, Terraform, CI/CD, Observability, DR, and Security', () => {
  const platformMd = buildPlatformArchitectureMarkdown();
  for (const requiredHeading of [
    '## 1. Docker Multi-Stage & Container Hardening',
    '## 2. Kubernetes Workloads & Network Isolation (Cilium eBPF)',
    '## 3. Terraform Infrastructure as Code (Multi-Cloud)',
    '## 4. GitHub Actions CI/CD Pipeline & Supply Chain Security',
    '## 5. Observability Stack: Prometheus, Loki, OpenTelemetry & Grafana',
    '## 6. Disaster Recovery & Business Continuity (BCDR)',
    '## 7. Security Hardening & Zero-Trust Architecture',
    'condor-api (FastAPI)',
    'condor-grpc-statefulset',
    'modules/vpc_network',
    'modules/kubernetes_cluster',
    'Prometheus',
    'Loki',
    'OpenTelemetry',
    'Grafana',
  ]) {
    assert.ok(platformMd.includes(requiredHeading), `Missing in platform markdown: ${requiredHeading}`);
  }
});

test('simulateAdaptiveGrpcCall manages load shedding, rate limiting, and circuit breaker trip', () => {
  let state = createInitialAdaptiveGrpcState();
  assert.equal(state.circuitBreakerState, 'CLOSED');
  assert.equal(state.rateLimitTokensRemaining, 180000);

  // 1. Normal execution
  state = simulateAdaptiveGrpcCall(state, 'ExecuteAgentTaskStream', 5000, 48.0);
  assert.equal(state.circuitBreakerState, 'CLOSED');
  assert.equal(state.rateLimitTokensRemaining, 175000);
  assert.equal(state.history[0]?.status, 'OK');

  // 2. Rate limit exceeded
  const rateLimitState = simulateAdaptiveGrpcCall(state, 'ExecuteAgentTaskStream', 999999);
  assert.equal(rateLimitState.history[0]?.status, 'RESOURCE_EXHAUSTED');

  // 3. Force error -> trips circuit breaker to OPEN
  state = simulateAdaptiveGrpcCall(state, 'ExecuteAgentTaskStream', 1000, 950.0, true);
  assert.equal(state.circuitBreakerState, 'OPEN');
  assert.equal(state.history[0]?.status, 'DEADLINE_EXCEEDED');

  // 4. While OPEN, subsequent call fast-fails with CIRCUIT_OPEN
  state = simulateAdaptiveGrpcCall(state, 'ExecuteAgentTaskStream', 1000);
  assert.equal(state.history[0]?.status, 'CIRCUIT_OPEN');
});

test('exportCompleteDossierJson and generateDossierPrintableHtml produce valid structured formats', () => {
  const jsonStr = exportCompleteDossierJson();
  const parsed = JSON.parse(jsonStr) as Record<string, unknown>;
  assert.equal(parsed.system, 'Condor Nexus AI Operating System');
  assert.equal(parsed.version, '2.4.0');
  assert.ok(parsed.sections);

  const sections = parsed.sections as Record<string, unknown>;
  assert.ok(sections.prd);
  assert.ok(sections.systemArchitecture);
  assert.ok(sections.databaseArchitecture);
  assert.ok(sections.platformEngineering);
  assert.ok(sections.repositoryBlueprint);
  assert.ok(sections.agentGateway);

  const htmlStr = generateDossierPrintableHtml();
  assert.ok(htmlStr.includes('<!DOCTYPE html>'));
  assert.ok(htmlStr.includes('@media print'));
  assert.ok(htmlStr.includes('window.print()'));
  assert.ok(htmlStr.includes('Condor Nexus AI — Executive Architecture Dossier'));

  const gatewayMd = buildAgentGatewayMarkdown();
  assert.ok(gatewayMd.includes('# Section 16: Master Agent Gateway & Proxy Architecture'));
  assert.ok(gatewayMd.includes('syntax = "proto3";'));
  assert.ok(gatewayMd.includes('AIHack-Ops Active Threat Defense'));
});



