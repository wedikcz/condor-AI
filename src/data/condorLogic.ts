import type {
  ArchitecturePlane,
  RoadmapHorizon,
  RoadmapMilestone,
  RoadmapTrack,
  SystemCapability,
} from './condorTypes';
import type {
  PrdRequirement,
  PrdUserStory,
  RequirementCategory,
  RequirementPriority,
} from './prdTypes';
import type {
  ArchitectureLayer,
  SystemService,
} from './systemArchTypes';
import type {
  DbTableSpec,
} from './databaseArchTypes';
import {
  COMPETITIVE_MATRIX,
  EXECUTIVE_SUMMARY,
  PRODUCT_PILLARS,
  ROADMAP_MILESTONES,
  STRATEGIC_MOATS,
  SYSTEM_CAPABILITIES,
  USER_PERSONAS,
} from './condorData';
import {
  ORCHESTRATION_NODES,
  PRD_DOCUMENT_META,
  PRD_GOALS,
  PRD_NON_GOALS,
  PRD_PROBLEM_STATEMENT,
  PRD_REQUIREMENTS,
  PRD_SUCCESS_METRICS,
  PRD_USER_STORIES,
  SELF_CORRECTION_STAGES,
  SELF_CORRECTION_TRACES,
  TOOL_EXECUTION_PIPELINE,
  TOOL_RISK_TIERS,
} from './prdData';
import {
  DEPLOYMENT_MODULES,
  FAILURE_RECOVERY_ITEMS,
  HIGH_AVAILABILITY_ITEMS,
  OBSERVABILITY_PILLARS,
  SECURITY_ZONES,
  SYSTEM_ARCH_OVERVIEW,
  SYSTEM_DATA_FLOWS,
  SYSTEM_SERVICES,
} from './systemArchData';
import {
  BACKUP_STRATEGY,
  DATABASE_ARCH_META,
  DB_TABLES,
  DISASTER_RECOVERY_PLAN,
  ER_RELATIONSHIPS,
  GENERATED_SQL_DDL,
  PARTITIONING_PLANS,
} from './databaseArchData';
import type {
  MemoryScope,
  MemoryScopeSpec,
} from './memoryArchTypes';
import {
  HYBRID_RETRIEVAL_SQL_SAMPLE,
  MEMORY_ENGINE_META,
  MEMORY_LIFECYCLE_PHASES,
  MEMORY_PRUNING_STRATEGIES,
  MEMORY_SCOPES,
  MEMORY_UPDATE_STRATEGIES,
  RANKING_PARAMETERS,
  RETRIEVAL_PIPELINE_STEPS,
} from './memoryArchData';
import {
  EXECUTION_ENGINE_META,
  FIRECRACKER_SANDBOX_SPECS,
  LANGGRAPH_NODES,
  WORKER_QUEUES,
} from './executionEngineData';
import type {
  ScenarioClaim,
  SourceReliabilityTierSpec,
} from './deepResearchTypes';
import {
  CONTRADICTION_PROTOCOLS,
  DEEP_RESEARCH_META,
  RESEARCH_COMPONENTS,
  RESEARCH_DATA_MODELS,
  RESEARCH_WORKFLOW_STAGES,
  SOURCE_RELIABILITY_TIERS,
  TRUST_SCORE_FACTORS,
  VERIFICATION_SCENARIOS,
} from './deepResearchData';
import type {
  FastApiEndpointSpec,
  HttpMethod,
  JsonSchemaFieldRule,
} from './manusEngineTypes';
import {
  EXECUTION_SUBSYSTEMS,
  FAILURE_RECOVERY_FLOWS,
  FASTAPI_ENDPOINTS,
  HUMAN_APPROVAL_POLICIES,
  LANGGRAPH_EDGES,
  LANGGRAPH_WORKFLOW_CODE,
  MANUS_DB_TABLES,
  MANUS_ENGINE_META,
  MANUS_FSM_STATES,
  TASK_LIFECYCLE_STAGES,
} from './manusEngineData';
import type {
  AiMiddlewareToolSpec,
  RedisTierQuota,
  SlidingWindowDecision,
  SlidingWindowEntry,
  SlidingWindowSimulationState,
} from './multiAgentTypes';
import {
  AI_MIDDLEWARE_TOOLS,
  FASTAPI_REDIS_MIDDLEWARE_CODE,
  MULTI_AGENT_EDGES,
  MULTI_AGENT_LANGGRAPH_CODE,
  MULTI_AGENT_META,
  MULTI_AGENT_SPECS,
  REDIS_SLIDING_WINDOW_LUA,
  TOKEN_PROTECTION_TIERS,
} from './multiAgentData';
import {
  AUTH_AND_AUTHZ_SPECS,
  BACKEND_ARCH_META,
  BACKEND_FOLDER_STRUCTURE,
  BACKEND_SERVICES,
  CELERY_JOBS,
  DEPLOYMENT_COMPONENTS,
  FASTAPI_OPENAPI_CODE,
  GRPC_ASYNC_SERVER_CODE,
  GRPC_MASTER_PROTO_CODE,
  GRPC_RPC_CONTRACTS,
  TESTING_STRATEGY_TIERS,
  WEBSOCKET_CHANNELS,
} from './backendArchData';
import type {
  FrontendComponentSpec,
  NextPageRouteSpec,
} from './frontendArchTypes';
import {
  FRONTEND_ARCH_META,
  FRONTEND_COMPONENTS,
  FRONTEND_FOLDER_STRUCTURE,
  LAYOUT_ARCHITECTURE,
  NEXTJS_APP_CONFIG_CODE,
  NEXT_PAGE_ROUTES,
  STATE_MANAGEMENT_LAYERS,
  STATE_STORE_CODE,
  UX_INTERFACE_SPECS,
} from './frontendArchData';
import type {
  AdaptiveGrpcSimulationState,
  RepoFileNode,
  RepoSection,
} from './platformArchTypes';
import {
  ADAPTIVE_GRPC_PROTO_CODE,
  ADAPTIVE_GRPC_PYTHON_CODE,
  CI_CD_STAGES,
  DISASTER_RECOVERY_TIERS,
  DOCKER_SERVICES,
  IMPLEMENTATION_PHASES,
  K8S_WORKLOADS,
  NODE_DEPENDENCIES_CODE,
  OBSERVABILITY_STACK,
  PLATFORM_ARCH_META,
  PYTHON_DEPENDENCIES_CODE,
  REPO_FILES_CATALOG,
  REPO_FOLDER_TREE,
  SECURITY_CONTROLS,
  TERRAFORM_MODULES,
} from './platformArchData';
import {
  AGENT_GATEWAY_PROTO_SPEC,
  GRPC_CONTRACTS_CATALOG,
  GATEWAY_CHANNELS_DATA,
  INITIAL_THREAT_LOGS,
} from './agentGatewayData';

export interface CapabilityFilterParams {
  plane: ArchitecturePlane | 'All';
  horizon: RoadmapHorizon | 'All';
  query: string;
}

export interface RoadmapFilterParams {
  horizon: RoadmapHorizon | 'All';
  track: RoadmapTrack | 'All';
}

export interface RoadmapSummaryStats {
  totalMilestones: number;
  mvpCount: number;
  enterpriseCount: number;
  futureCount: number;
  totalDeliverables: number;
}

export interface PrdRequirementFilterParams {
  category: RequirementCategory | 'All';
  priority: RequirementPriority | 'All';
  query: string;
}

export interface PrdSummaryStats {
  totalRequirements: number;
  p0Count: number;
  p1Count: number;
  p2Count: number;
  userStoriesCount: number;
}

export function filterCapabilities(
  capabilities: SystemCapability[],
  params: CapabilityFilterParams
): SystemCapability[] {
  const normalizedQuery = params.query.trim().toLowerCase();

  return capabilities.filter((cap) => {
    if (params.plane !== 'All' && cap.plane !== params.plane) {
      return false;
    }
    if (params.horizon !== 'All' && cap.horizon !== params.horizon) {
      return false;
    }
    if (normalizedQuery.length > 0) {
      const searchable = `${cap.code} ${cap.name} ${cap.summary} ${cap.technicalSpec} ${cap.plane}`.toLowerCase();
      return searchable.includes(normalizedQuery);
    }
    return true;
  });
}

export function filterRoadmapMilestones(
  milestones: RoadmapMilestone[],
  params: RoadmapFilterParams
): RoadmapMilestone[] {
  return milestones.filter((m) => {
    if (params.horizon !== 'All' && m.horizon !== params.horizon) {
      return false;
    }
    if (params.track !== 'All' && m.track !== params.track) {
      return false;
    }
    return true;
  });
}

export function computeRoadmapStats(milestones: RoadmapMilestone[]): RoadmapSummaryStats {
  let mvpCount = 0;
  let enterpriseCount = 0;
  let futureCount = 0;
  let totalDeliverables = 0;

  for (const m of milestones) {
    if (m.horizon === 'MVP') mvpCount += 1;
    if (m.horizon === 'Enterprise') enterpriseCount += 1;
    if (m.horizon === 'Future') futureCount += 1;
    totalDeliverables += m.deliverables.length;
  }

  return {
    totalMilestones: milestones.length,
    mvpCount,
    enterpriseCount,
    futureCount,
    totalDeliverables,
  };
}

export function filterPrdRequirements(
  requirements: PrdRequirement[],
  params: PrdRequirementFilterParams
): PrdRequirement[] {
  const normalizedQuery = params.query.trim().toLowerCase();

  return requirements.filter((req) => {
    if (params.category !== 'All' && req.category !== params.category) {
      return false;
    }
    if (params.priority !== 'All' && req.priority !== params.priority) {
      return false;
    }
    if (normalizedQuery.length > 0) {
      const searchable = `${req.id} ${req.title} ${req.subsystem} ${req.specification} ${req.category}`.toLowerCase();
      return searchable.includes(normalizedQuery);
    }
    return true;
  });
}

export function filterPrdUserStories(
  stories: PrdUserStory[],
  priority: RequirementPriority | 'All'
): PrdUserStory[] {
  if (priority === 'All') {
    return stories;
  }
  return stories.filter((story) => story.priority === priority);
}

export function computePrdStats(
  requirements: PrdRequirement[],
  stories: PrdUserStory[]
): PrdSummaryStats {
  let p0Count = 0;
  let p1Count = 0;
  let p2Count = 0;

  for (const req of requirements) {
    if (req.priority === 'P0') p0Count += 1;
    if (req.priority === 'P1') p1Count += 1;
    if (req.priority === 'P2') p2Count += 1;
  }

  return {
    totalRequirements: requirements.length,
    p0Count,
    p1Count,
    p2Count,
    userStoriesCount: stories.length,
  };
}

export function filterSystemServices(
  services: SystemService[],
  layer: ArchitectureLayer | 'All',
  query: string
): SystemService[] {
  const q = query.trim().toLowerCase();
  return services.filter((svc) => {
    if (layer !== 'All' && svc.layer !== layer) {
      return false;
    }
    if (q.length > 0) {
      const haystack = `${svc.code} ${svc.name} ${svc.techStack} ${svc.primaryResponsibility} ${svc.layer}`.toLowerCase();
      return haystack.includes(q);
    }
    return true;
  });
}

export function filterDbTables(
  tables: DbTableSpec[],
  category: DbTableSpec['category'] | 'All',
  query: string
): DbTableSpec[] {
  const q = query.trim().toLowerCase();
  return tables.filter((t) => {
    if (category !== 'All' && t.category !== category) {
      return false;
    }
    if (q.length > 0) {
      const haystack = `${t.tableName} ${t.description} ${t.category} ${t.columns.map((c) => c.name).join(' ')}`.toLowerCase();
      return haystack.includes(q);
    }
    return true;
  });
}

export function buildExecutiveMarkdownBrief(): string {
  const lines: string[] = [];

  lines.push(`# ${EXECUTIVE_SUMMARY.title} — CTO Architecture & Product Strategy`);
  lines.push('');
  lines.push('## 1. Executive Summary');
  lines.push(EXECUTIVE_SUMMARY.subtitle);
  lines.push('');
  lines.push(`**CTO Architectural Thesis:** ${EXECUTIVE_SUMMARY.ctoThesis}`);
  lines.push('');

  lines.push('## 2. Product Vision');
  lines.push(`**Mission:** ${EXECUTIVE_SUMMARY.mission}`);
  lines.push('');
  lines.push(`**Vision:** ${EXECUTIVE_SUMMARY.vision}`);
  lines.push('');
  lines.push('### Core Product Pillars');
  for (const pillar of PRODUCT_PILLARS) {
    lines.push(
      `- **${pillar.index}. ${pillar.name}** (${pillar.domainOrigin}): ${pillar.thesis} [Primitive: ${pillar.architecturalPrimitive} | Target: ${pillar.reliabilityTarget}]`
    );
  }
  lines.push('');
  lines.push('### Target User Personas');
  for (const persona of USER_PERSONAS) {
    lines.push(
      `- **${persona.role}** (${persona.segment}): ${persona.targetOutcome} — Trust Gate: ${persona.trustRequirement}`
    );
  }
  lines.push('');

  lines.push('## 3. Product Strategy & System Capabilities');
  for (const cap of SYSTEM_CAPABILITIES) {
    lines.push(
      `- **[${cap.code}] ${cap.name}** (${cap.plane} · ${cap.horizon}): ${cap.summary} | Spec: ${cap.technicalSpec} | SLA: ${cap.slaTarget}`
    );
  }
  lines.push('');

  lines.push('## 4. Product Roadmap (MVP -> Enterprise -> Future)');
  for (const milestone of ROADMAP_MILESTONES) {
    lines.push(`### ${milestone.id}: ${milestone.title} (${milestone.horizon} · ${milestone.window} · ${milestone.track})`);
    for (const deliv of milestone.deliverables) {
      lines.push(`- ${deliv}`);
    }
    lines.push(`- **Exit Gate:** ${milestone.exitGate}`);
    lines.push('');
  }

  lines.push('## 5. Competitive Positioning & Strategic Moats');
  for (const row of COMPETITIVE_MATRIX) {
    lines.push(`- **${row.dimension}:** Condor Nexus: ${row.condorNexus} | Frontier Chat: ${row.frontierChat} | Coding IDEs: ${row.codingIde}`);
  }
  lines.push('');
  for (const moat of STRATEGIC_MOATS) {
    lines.push(`- **${moat.index}. ${moat.title}:** ${moat.mechanism} (${moat.compoundingEffect})`);
  }

  return lines.join('\n');
}

export function buildSeriesAPrdMarkdown(): string {
  const lines: string[] = [];

  lines.push(`# Series A Product Requirements Document (${PRD_DOCUMENT_META.documentId})`);
  lines.push(`**Target Release:** ${PRD_DOCUMENT_META.targetRelease}`);
  lines.push('');
  lines.push('## 1. Problem Statement');
  lines.push(`**${PRD_PROBLEM_STATEMENT.headline}**`);
  lines.push(PRD_PROBLEM_STATEMENT.summary);
  for (const cause of PRD_PROBLEM_STATEMENT.rootCauses) {
    lines.push(`- **${cause.title}:** ${cause.detail}`);
  }
  lines.push('');

  lines.push('## 2. Goals & Non-Goals');
  for (const goal of PRD_GOALS) {
    lines.push(`- **${goal.id}:** ${goal.objective} | Target: ${goal.targetMetric} (${goal.timeframe})`);
  }
  lines.push('### Explicit Non-Goals');
  for (const ng of PRD_NON_GOALS) {
    lines.push(`- ${ng}`);
  }
  lines.push('');

  lines.push('## 3. User Stories');
  for (const story of PRD_USER_STORIES) {
    lines.push(`- **${story.id} (${story.persona} · ${story.priority}):** ${story.story}`);
    for (const ac of story.acceptanceCriteria) {
      lines.push(`  - AC: ${ac}`);
    }
  }
  lines.push('');

  const categories: RequirementCategory[] = [
    'Functional',
    'Non-Functional',
    'UX',
    'Security',
    'Scalability',
    'AI',
  ];
  let sectionIdx = 4;
  for (const cat of categories) {
    lines.push(`## ${sectionIdx}. ${cat} Requirements`);
    const items = PRD_REQUIREMENTS.filter((r) => r.category === cat);
    for (const req of items) {
      lines.push(
        `- **${req.id} [${req.priority}] ${req.title}** (${req.subsystem}): ${req.specification} | Verification: ${req.verificationMethod}`
      );
    }
    lines.push('');
    sectionIdx += 1;
  }

  lines.push('## 10. Success Metrics');
  for (const m of PRD_SUCCESS_METRICS) {
    lines.push(
      `- **${m.metric}** (${m.category}): Baseline: ${m.baseline} -> Series A Target: ${m.seriesATarget} [Source: ${m.telemetrySource}]`
    );
  }

  return lines.join('\n');
}

export function buildAgentArchitectureMarkdown(): string {
  const lines: string[] = [];

  lines.push('# Autonomous Agent System — Technical Architecture (CTO Specification)');
  lines.push('');
  lines.push('## 1. Multi-Agent Orchestration Topology');
  for (const node of ORCHESTRATION_NODES) {
    lines.push(
      `- **${node.code} ${node.name}** (${node.layer}): ${node.responsibility} | State: ${node.stateContract} | Failure Boundary: ${node.failureBoundary}`
    );
  }
  lines.push('');

  lines.push('## 2. Iterative Self-Correction Loops');
  for (const stage of SELF_CORRECTION_STAGES) {
    lines.push(
      `- **Stage ${stage.step} — ${stage.name}** (${stage.actor}): ${stage.mechanism} | Exit: ${stage.exitCondition}`
    );
  }
  lines.push('### Reference Self-Correction Traces');
  for (const trace of SELF_CORRECTION_TRACES) {
    lines.push(
      `- **${trace.title}** (${trace.iterationsUsed}): ${trace.triggerFailure} -> Oracle: ${trace.oracleSignal} -> Result: ${trace.convergenceResult}`
    );
  }
  lines.push('');

  lines.push('## 3. Secure API Tool Execution Plane');
  for (const step of TOOL_EXECUTION_PIPELINE) {
    lines.push(
      `- **Step ${step.step} — ${step.component}** (${step.latencyOverhead}): ${step.operation} | Control: ${step.securityControl}`
    );
  }
  lines.push('### Side-Effect Risk Classification Matrix');
  for (const tier of TOOL_RISK_TIERS) {
    lines.push(
      `- **${tier.tier} (${tier.classification}):** Examples: ${tier.examples} | Scope: ${tier.tokenScope} | Approval: ${tier.approvalPolicy}`
    );
  }

  return lines.join('\n');
}

export function buildSystemArchitectureMarkdown(): string {
  const lines: string[] = [];

  lines.push(`# ${SYSTEM_ARCH_OVERVIEW.title}`);
  lines.push('');
  lines.push('## 1. Technology Stack Summary');
  lines.push(`- **Frontend:** ${SYSTEM_ARCH_OVERVIEW.techStackSummary.frontend}`);
  lines.push(`- **Backend:** ${SYSTEM_ARCH_OVERVIEW.techStackSummary.backend}`);
  lines.push(`- **Database:** ${SYSTEM_ARCH_OVERVIEW.techStackSummary.database}`);
  lines.push(`- **AI Substrate:** ${SYSTEM_ARCH_OVERVIEW.techStackSummary.ai}`);
  lines.push(`- **Infrastructure:** ${SYSTEM_ARCH_OVERVIEW.techStackSummary.infrastructure}`);
  lines.push('');

  lines.push('## 2. Core Microservices List');
  for (const svc of SYSTEM_SERVICES) {
    lines.push(
      `- **${svc.code} — ${svc.name}** (${svc.layer} · ${svc.scaleType}): ${svc.primaryResponsibility} [Stack: ${svc.techStack} | SLA: ${svc.sla}]`
    );
  }
  lines.push('');

  lines.push('## 3. Data Flows');
  for (const flow of SYSTEM_DATA_FLOWS) {
    lines.push(`### ${flow.title} (${flow.initiator})`);
    lines.push(flow.description);
    for (const step of flow.steps) {
      lines.push(
        `  ${step.sequence}. **${step.from} -> ${step.to}** [${step.protocol}]: ${step.payload} (Security: ${step.securityCheck} | Target: ${step.latencyTarget})`
      );
    }
  }
  lines.push('');

  lines.push('## 4. Deployment Architecture (Terraform & Kubernetes)');
  for (const dep of DEPLOYMENT_MODULES) {
    lines.push(
      `- **${dep.moduleName}** (${dep.infraTool}): ${dep.targetResource} | Topology: ${dep.haTopology} | Scaling: ${dep.scalingPolicy}`
    );
  }
  lines.push('');

  lines.push('## 5. Security Zones & Network Isolation');
  for (const zone of SECURITY_ZONES) {
    lines.push(
      `- **${zone.name}** [Trust: ${zone.trustLevel}]: Ingress: ${zone.ingressPolicy} | Egress: ${zone.egressPolicy}`
    );
    lines.push(`  - Controls: ${zone.isolationControls.join('; ')}`);
  }
  lines.push('');

  lines.push('## 6. High Availability Design');
  for (const ha of HIGH_AVAILABILITY_ITEMS) {
    lines.push(
      `- **${ha.subsystem}:** RPO: ${ha.rpo} | RTO: ${ha.rto} | Strategy: ${ha.haStrategy} | Failover: ${ha.failoverMechanism}`
    );
  }
  lines.push('');

  lines.push('## 7. Failure Recovery Strategy');
  for (const fail of FAILURE_RECOVERY_ITEMS) {
    lines.push(
      `- **Scenario:** ${fail.failureScenario} (${fail.affectedLayer}) -> Trigger: ${fail.detectionSignal} -> Automated: ${fail.automatedRemediation} (Fallback: ${fail.fallbackState})`
    );
  }
  lines.push('');

  lines.push('## 8. Observability Strategy');
  for (const obs of OBSERVABILITY_PILLARS) {
    lines.push(
      `- **${obs.pillar}** (${obs.technology}): Retention: ${obs.retention} | Granularity: ${obs.samplingOrGranularity} | Alerts: ${obs.alertingThresholds}`
    );
  }

  return lines.join('\n');
}

export function buildDatabaseArchitectureMarkdown(): string {
  const lines: string[] = [];

  lines.push('# Condor Nexus AI — Production PostgreSQL Schema & Storage Architecture');
  lines.push(`**Engine:** ${DATABASE_ARCH_META.engine} | **Extensions:** ${DATABASE_ARCH_META.extensions.join(', ')}`);
  lines.push(`**Embedding Dimensions:** ${DATABASE_ARCH_META.embeddingDimensions} (Gemini text-embedding-004)`);
  lines.push('');

  lines.push('## 1. Table Catalog & Descriptions (19 Tables)');
  for (const tbl of DB_TABLES) {
    lines.push(`### Table: \`${tbl.tableName}\` (${tbl.category})`);
    lines.push(`${tbl.description} | Partition Strategy: ${tbl.partitionStrategy} | Estimated Growth: ${tbl.estimatedGrowth}`);
    lines.push('Columns:');
    for (const col of tbl.columns) {
      lines.push(
        `- \`${col.name}\` (${col.type}${col.isPrimaryKey ? ' PRIMARY KEY' : ''}${col.nullable ? '' : ' NOT NULL'}${col.defaultValue ? ` DEFAULT ${col.defaultValue}` : ''}): ${col.description}`
      );
    }
    lines.push('Indexes:');
    for (const idx of tbl.indexes) {
      lines.push(`- \`${idx.name}\` (${idx.type} on \`${idx.columns.join(', ')}\`): ${idx.rationale}`);
    }
    lines.push('');
  }

  lines.push('## 2. Entity-Relationship Model');
  for (const rel of ER_RELATIONSHIPS) {
    lines.push(
      `- \`${rel.sourceTable}\` -> \`${rel.targetTable}\` (${rel.cardinality} via \`${rel.foreignKey}\`, ON DELETE ${rel.onDelete}): ${rel.businessMeaning}`
    );
  }
  lines.push('');

  lines.push('## 3. Partitioning Strategy');
  for (const part of PARTITIONING_PLANS) {
    lines.push(
      `- **\`${part.tableName}\`:** Key: ${part.partitionKey} | Interval: ${part.interval} | Retention: ${part.retentionPeriod} | Archive: ${part.archivalTarget} | Maint: ${part.maintenanceJob}`
    );
  }
  lines.push('');

  lines.push('## 4. Backup Strategy');
  for (const bkp of BACKUP_STRATEGY) {
    lines.push(
      `- **${bkp.tier}** (${bkp.frequency}): ${bkp.mechanism} | Retention: ${bkp.retention} | Target: ${bkp.storageTarget} | Impact: ${bkp.rpoImpact}`
    );
  }
  lines.push('');

  lines.push('## 5. Disaster Recovery Plan (RTO < 15m, RPO < 1m)');
  for (const dr of DISASTER_RECOVERY_PLAN) {
    lines.push(`### ${dr.phase} (${dr.slaTarget})`);
    for (const act of dr.actions) {
      lines.push(`- ${act}`);
    }
    lines.push(`- **Verification:** ${dr.verificationCriteria}`);
  }
  lines.push('');

  lines.push('## 6. Complete Production PostgreSQL DDL');
  lines.push('```sql');
  lines.push(GENERATED_SQL_DDL);
  lines.push('```');

  return lines.join('\n');
}

export interface MemoryScoreParams {
  cosineSim: number;
  deltaHours: number;
  importance: number;
  accessCount: number;
  projectMatch: boolean;
  userMatch: boolean;
}

export function calculateMemoryScore(params: MemoryScoreParams): number {
  const { cosineSim, deltaHours, importance, accessCount, projectMatch, userMatch } = params;
  const wCosine = 0.40 * Math.max(0, Math.min(1, cosineSim));
  const wDecay = 0.25 * Math.exp(-0.005 * Math.max(0, deltaHours));
  const wImportance = 0.15 * (Math.max(1, Math.min(10, importance)) / 10.0);
  const wAccess = 0.10 * Math.min(1.0, Math.log2(1 + Math.max(0, accessCount)) / 6.0);
  const affinity = (projectMatch ? 0.6 : 0) + (userMatch ? 0.4 : 0);
  const wAffinity = 0.10 * affinity;
  return Number((wCosine + wDecay + wImportance + wAccess + wAffinity).toFixed(4));
}

export function filterMemoryScopes(
  scopes: MemoryScopeSpec[],
  selectedScope: MemoryScope | 'All',
  query: string
): MemoryScopeSpec[] {
  const q = query.trim().toLowerCase();
  return scopes.filter((s) => {
    if (selectedScope !== 'All' && s.scope !== selectedScope) {
      return false;
    }
    if (q.length > 0) {
      const haystack = `${s.scope} ${s.title} ${s.substrate} ${s.description} ${s.businessExample}`.toLowerCase();
      return haystack.includes(q);
    }
    return true;
  });
}

export function buildMemoryArchitectureMarkdown(): string {
  const lines: string[] = [];

  lines.push(`# ${MEMORY_ENGINE_META.architectureName}`);
  lines.push(`Version: ${MEMORY_ENGINE_META.engineVersion} | Embedding: ${MEMORY_ENGINE_META.embeddingModel} | Index: ${MEMORY_ENGINE_META.vectorIndex}`);
  lines.push('');

  lines.push('## 1. Multi-Scope Memory Architecture');
  for (const s of MEMORY_SCOPES) {
    lines.push(`### ${s.title}`);
    lines.push(`- **Substrate:** ${s.substrate}`);
    lines.push(`- **TTL & Retention:** ${s.ttlAndRetention}`);
    lines.push(`- **Schema Model:** \`${s.schemaModel}\``);
    lines.push(`- **Access Control:** ${s.privacyAndAcl}`);
    lines.push(`- **Description:** ${s.description}`);
    lines.push(`- **Production Example:** ${s.businessExample}`);
    lines.push('');
  }

  lines.push('## 2. Memory Lifecycle Phases');
  for (const p of MEMORY_LIFECYCLE_PHASES) {
    lines.push(`### Phase ${p.phaseNumber}: ${p.name} (${p.subsystem})`);
    lines.push(`- **Trigger:** ${p.triggerEvent}`);
    lines.push(`- **Operation:** ${p.operation}`);
    lines.push(`- **Latency & SLA:** Budget ${p.latencyBudget} | Target: ${p.slaTarget}`);
    lines.push('');
  }

  lines.push('## 3. Multi-Stage Hybrid Retrieval Pipeline');
  for (const r of RETRIEVAL_PIPELINE_STEPS) {
    lines.push(`### Step ${r.step}: ${r.stageName} (${r.technology} · ${r.latency})`);
    lines.push(`- **Query Action:** ${r.queryAction}`);
    lines.push(`- **Scoring Output:** ${r.scoringOutput}`);
    lines.push('');
  }

  lines.push('## 4. Memory Ranking Formula & Weights');
  lines.push('| Factor | Weight | Formula | Rationale |');
  lines.push('|---|---|---|---|');
  for (const r of RANKING_PARAMETERS) {
    lines.push(`| **${r.factor}** | ${r.weight * 100}% | \`${r.formula}\` | ${r.rationale} |`);
  }
  lines.push('');

  lines.push('## 5. Memory Update & Supersession Strategy');
  for (const u of MEMORY_UPDATE_STRATEGIES) {
    lines.push(`### ${u.scenario} (${u.writePattern})`);
    lines.push(`- **Locking:** ${u.lockingMechanism}`);
    lines.push(`- **Conflict Resolution:** ${u.conflictResolution}`);
    lines.push(`- **Consistency Model:** ${u.consistencyModel}`);
    lines.push('');
  }

  lines.push('## 6. Memory Pruning & Compaction Strategy');
  for (const pr of MEMORY_PRUNING_STRATEGIES) {
    lines.push(`### ${pr.tier}`);
    lines.push(`- **Condition:** ${pr.pruningCondition}`);
    lines.push(`- **Action:** ${pr.actionTaken}`);
    lines.push(`- **Schedule:** ${pr.schedule}`);
    lines.push(`- **Preservation:** ${pr.dataPreservation}`);
    lines.push('');
  }

  lines.push('## 7. Production Hybrid SQL Query');
  lines.push('```sql');
  lines.push(HYBRID_RETRIEVAL_SQL_SAMPLE);
  lines.push('```');

  return lines.join('\n');
}

export function buildExecutionEngineMarkdown(): string {
  const lines: string[] = [];

  lines.push(`# ${EXECUTION_ENGINE_META.title}`);
  lines.push(`Kernel: ${EXECUTION_ENGINE_META.orchestrationKernel} | Workers: ${EXECUTION_ENGINE_META.workerSubstrate} | Sandbox: ${EXECUTION_ENGINE_META.sandboxRuntime}`);
  lines.push('');

  lines.push('## 1. LangGraph StateGraph Node Specifications');
  for (const n of LANGGRAPH_NODES) {
    lines.push(`### Node: ${n.name} (\`${n.id}\`)`);
    lines.push(`- **Role:** ${n.role} | Model: \`${n.model}\``);
    lines.push(`- **Inputs:** \`${n.inputChannels.join(', ')}\` → **Outputs:** \`${n.outputChannels.join(', ')}\``);
    lines.push(`- **Fallback:** \`${n.errorFallbackEdge}\``);
    lines.push('Responsibilities:');
    for (const res of n.responsibilities) {
      lines.push(`  - ${res}`);
    }
    lines.push('');
  }

  lines.push('## 2. Distributed Worker Queues & Priority SLAs');
  for (const q of WORKER_QUEUES) {
    lines.push(`### Queue: \`${q.queueName}\` (${q.priority})`);
    lines.push(`- **Backend:** ${q.backend} | Prefetch: ${q.prefetchCount} | SLA: ${q.maxWaitSla}`);
    lines.push(`- **Concurrency:** ${q.concurrencyModel}`);
    lines.push(`- **Autoscaling:** ${q.autoscalingTrigger}`);
    lines.push('');
  }

  lines.push('## 3. Firecracker MicroVM & Sandbox Security');
  for (const s of FIRECRACKER_SANDBOX_SPECS) {
    lines.push(`### ${s.subsystem}`);
    lines.push(`- **Isolation:** ${s.isolationLayer} | Cold Boot: ${s.bootTime}`);
    lines.push(`- **Quota:** Memory: ${s.memoryLimit} | CPU: ${s.cpuQuota}`);
    lines.push(`- **Network:** ${s.networkPolicy}`);
    lines.push('Security Controls:');
    for (const sc of s.securityControls) {
      lines.push(`  - ${sc}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

export interface TrustScoreInput {
  authorityScore: number;
  primaryProvenance: boolean;
  ageDays: number;
  corroborations: number;
  contradictions: number;
  spamRisk: number;
}

export interface TrustScoreBreakdownResult {
  authorityContribution: number;
  provenanceContribution: number;
  freshnessContribution: number;
  corroborationContribution: number;
  contradictionPenalty: number;
  spamPenalty: number;
  trustScore: number;
  verdict: 'Verified Primary' | 'Trusted Corroborated' | 'Review Required' | 'Quarantined';
}

export function calculateSourceTrustScore(input: TrustScoreInput): TrustScoreBreakdownResult {
  const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
  const authorityContribution = Number((0.30 * clamp01(input.authorityScore)).toFixed(4));
  const provenanceContribution = Number((0.20 * (input.primaryProvenance ? 1.0 : 0.35)).toFixed(4));
  const freshnessContribution = Number((0.15 * Math.exp(-0.0025 * Math.max(0, input.ageDays))).toFixed(4));
  const corroborationContribution = Number(
    (0.35 * Math.min(1.0, Math.log2(1 + Math.max(0, input.corroborations)) / 2.5)).toFixed(4)
  );
  const contradictionPenalty = Number((0.35 * Math.min(1.0, Math.max(0, input.contradictions) * 0.45)).toFixed(4));
  const spamPenalty = Number((0.25 * clamp01(input.spamRisk)).toFixed(4));

  const raw =
    authorityContribution +
    provenanceContribution +
    freshnessContribution +
    corroborationContribution -
    contradictionPenalty -
    spamPenalty;

  const trustScore = Number(clamp01(raw).toFixed(4));

  let verdict: TrustScoreBreakdownResult['verdict'] = 'Quarantined';
  if (trustScore >= 0.78 && input.primaryProvenance && input.contradictions === 0) {
    verdict = 'Verified Primary';
  } else if (trustScore >= 0.62) {
    verdict = 'Trusted Corroborated';
  } else if (trustScore >= 0.35) {
    verdict = 'Review Required';
  }

  return {
    authorityContribution,
    provenanceContribution,
    freshnessContribution,
    corroborationContribution,
    contradictionPenalty,
    spamPenalty,
    trustScore,
    verdict,
  };
}

export interface VerificationAuditSummary {
  totalClaims: number;
  verifiedCount: number;
  contradictionResolvedCount: number;
  rejectedCount: number;
  avgNliConfidence: number;
  citationCoveragePercent: number;
}

export function analyzeClaimVerification(claims: ScenarioClaim[]): VerificationAuditSummary {
  if (claims.length === 0) {
    return {
      totalClaims: 0,
      verifiedCount: 0,
      contradictionResolvedCount: 0,
      rejectedCount: 0,
      avgNliConfidence: 0,
      citationCoveragePercent: 0,
    };
  }

  let verifiedCount = 0;
  let contradictionResolvedCount = 0;
  let rejectedCount = 0;
  let totalConfidence = 0;
  let evidenceCount = 0;
  let claimsWithCitation = 0;

  for (const claim of claims) {
    if (claim.verificationStatus === 'Verified') verifiedCount += 1;
    if (claim.verificationStatus === 'Contradiction Resolved') contradictionResolvedCount += 1;
    if (claim.verificationStatus === 'Rejected (Ungrounded)') rejectedCount += 1;
    if (claim.evidenceLinks.length > 0) claimsWithCitation += 1;
    for (const link of claim.evidenceLinks) {
      totalConfidence += link.nliConfidence;
      evidenceCount += 1;
    }
  }

  return {
    totalClaims: claims.length,
    verifiedCount,
    contradictionResolvedCount,
    rejectedCount,
    avgNliConfidence: evidenceCount > 0 ? Number((totalConfidence / evidenceCount).toFixed(4)) : 0,
    citationCoveragePercent: Math.round((claimsWithCitation / claims.length) * 100),
  };
}

export function filterReliabilityTiers(
  tiers: SourceReliabilityTierSpec[],
  query: string
): SourceReliabilityTierSpec[] {
  const q = query.trim().toLowerCase();
  if (!q) return tiers;
  return tiers.filter((t) => {
    const haystack = `${t.tier} ${t.allowedDomainsExample} ${t.crawlAndVerificationPolicy} ${t.quarantineTrigger}`.toLowerCase();
    return haystack.includes(q);
  });
}

export function buildDeepResearchMarkdown(): string {
  const lines: string[] = [];

  lines.push(`# ${DEEP_RESEARCH_META.title}`);
  lines.push(DEEP_RESEARCH_META.positioning);
  lines.push(`**Open-Source Stack:** ${DEEP_RESEARCH_META.coreStack}`);
  lines.push('');

  lines.push('## 1. Architecture: Five Core Layers');
  for (const comp of RESEARCH_COMPONENTS) {
    lines.push(`### ${comp.order} — ${comp.name} (${comp.latencyBudget})`);
    lines.push(`- **Stack:** ${comp.openSourceStack}`);
    lines.push(`- **Throughput:** ${comp.throughputTarget}`);
    lines.push(`- **Responsibility:** ${comp.primaryResponsibility}`);
    lines.push(`- **Contract:** ${comp.inputContract} -> ${comp.outputContract}`);
    for (const detail of comp.engineeringDetails) {
      lines.push(`  - ${detail}`);
    }
    lines.push(`- **Failure Fallback:** ${comp.failureFallback}`);
    lines.push('');
  }

  lines.push('## 2. End-to-End Verification Workflow (7 Stages)');
  for (const st of RESEARCH_WORKFLOW_STAGES) {
    lines.push(
      `- **Stage ${st.stage}: ${st.name}** (${st.layer} · ${st.p95Latency}): ${st.operation} | Gate: ${st.gateCondition}`
    );
  }
  lines.push('');

  lines.push('## 3. Production Data Models (Pydantic v2 & PostgreSQL DDL)');
  for (const model of RESEARCH_DATA_MODELS) {
    lines.push(`### ${model.name} (${model.layer})`);
    lines.push(`Storage: ${model.storageTarget} — ${model.purpose}`);
    lines.push('```python');
    lines.push(model.pydanticSchema);
    lines.push('```');
    lines.push('```sql');
    lines.push(model.sqlOrIndexDdl);
    lines.push('```');
    lines.push('');
  }

  lines.push('## 4. Mathematical Trust Scoring System');
  lines.push('| Symbol | Factor | Weight | Formula | Rationale |');
  lines.push('|---|---|---|---|---|');
  for (const tf of TRUST_SCORE_FACTORS) {
    lines.push(`| ${tf.symbol} | **${tf.factor}** | ${tf.weight} | \`${tf.formula}\` | ${tf.rationale} |`);
  }
  lines.push('');

  lines.push('## 5. Contradiction Detection & Resolution Protocols');
  for (const cp of CONTRADICTION_PROTOCOLS) {
    lines.push(`### ${cp.conflictType} (${cp.confidenceThreshold})`);
    lines.push(`- **Detection Signal:** ${cp.detectionSignal}`);
    lines.push(`- **Resolution Rule:** ${cp.resolutionRule}`);
    lines.push(`- **Reference Example:** ${cp.exampleResolution}`);
    lines.push('');
  }

  lines.push('## 6. Source Reliability & Reputation System');
  for (const tier of SOURCE_RELIABILITY_TIERS) {
    lines.push(`### ${tier.tier} (Prior Trust: ${tier.priorTrust})`);
    lines.push(`- **Examples:** ${tier.allowedDomainsExample}`);
    lines.push(`- **Verification Policy:** ${tier.crawlAndVerificationPolicy}`);
    lines.push(`- **Quarantine Trigger:** ${tier.quarantineTrigger}`);
    lines.push('');
  }

  lines.push('## 7. Verified Audit Reference Scenarios');
  for (const sc of VERIFICATION_SCENARIOS) {
    lines.push(`### Scenario: ${sc.title}`);
    lines.push(`Query: ${sc.query}`);
    lines.push(`Synthesized Answer: ${sc.synthesizedAnswer}`);
    lines.push('');
  }

  return lines.join('\n');
}

export interface CurlGenerationInput {
  baseUrl: string;
  method: HttpMethod;
  pathTemplate: string;
  pathParams: Record<string, string>;
  authToken: string;
  requestBody: string;
}

export function resolveEndpointUrl(
  baseUrl: string,
  pathTemplate: string,
  pathParams: Record<string, string>
): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const resolvedPath = pathTemplate.replace(/\{([^}]+)\}/g, (_, key: string) => {
    const val = pathParams[key]?.trim();
    return encodeURIComponent(val && val.length > 0 ? val : key);
  });
  return `${cleanBase}${resolvedPath}`;
}

export function generateCurlCommand(input: CurlGenerationInput): string {
  const url = resolveEndpointUrl(input.baseUrl, input.method === 'GET' ? input.pathTemplate : input.pathTemplate, input.pathParams);
  const lines: string[] = [`curl -X ${input.method} "${url}" \\`];
  const token = input.authToken.trim() || 'YOUR_CAPABILITY_TOKEN';
  lines.push(`  -H "Authorization: Bearer ${token}" \\`);
  lines.push(`  -H "Accept: application/json"`);

  if (input.method !== 'GET' && input.requestBody.trim().length > 0) {
    lines[lines.length - 1] += ' \\';
    lines.push(`  -H "Content-Type: application/json" \\`);
    const escapedBody = input.requestBody.trim().replace(/'/g, `'\\''`);
    lines.push(`  --data-raw '${escapedBody}'`);
  }

  return lines.join('\n');
}

export interface JsonFieldValidationResult {
  field: string;
  expectedType: JsonSchemaFieldRule['expectedType'];
  required: boolean;
  passed: boolean;
  actualType: string;
  message: string;
}

export interface JsonValidationReport {
  isValid: boolean;
  parseError: string | null;
  passedCount: number;
  totalRules: number;
  compliancePercent: number;
  fieldResults: JsonFieldValidationResult[];
}

function getJsonValueType(value: unknown): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

export function validateJsonAgainstRules(
  rawJson: string,
  rules: JsonSchemaFieldRule[]
): JsonValidationReport {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid JSON syntax';
    return {
      isValid: false,
      parseError: message,
      passedCount: 0,
      totalRules: rules.length,
      compliancePercent: 0,
      fieldResults: rules.map((r) => ({
        field: r.field,
        expectedType: r.expectedType,
        required: r.required,
        passed: false,
        actualType: 'unparsed',
        message: 'Skipped due to JSON syntax error',
      })),
    };
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return {
      isValid: false,
      parseError: 'Root JSON payload must be an object',
      passedCount: 0,
      totalRules: rules.length,
      compliancePercent: 0,
      fieldResults: [],
    };
  }

  const record = parsed as Record<string, unknown>;
  const fieldResults: JsonFieldValidationResult[] = rules.map((rule) => {
    const hasField = Object.prototype.hasOwnProperty.call(record, rule.field);
    const val = record[rule.field];
    const actualType = hasField ? getJsonValueType(val) : 'missing';

    if (!hasField) {
      return {
        field: rule.field,
        expectedType: rule.expectedType,
        required: rule.required,
        passed: !rule.required,
        actualType,
        message: rule.required ? 'Missing required field' : 'Optional field omitted',
      };
    }

    if (actualType !== rule.expectedType) {
      return {
        field: rule.field,
        expectedType: rule.expectedType,
        required: rule.required,
        passed: false,
        actualType,
        message: `Expected ${rule.expectedType}, got ${actualType}`,
      };
    }

    if (rule.enumValues && typeof val === 'string' && !rule.enumValues.includes(val)) {
      return {
        field: rule.field,
        expectedType: rule.expectedType,
        required: rule.required,
        passed: false,
        actualType,
        message: `Value "${val}" not in allowed enum [${rule.enumValues.join(', ')}]`,
      };
    }

    return {
      field: rule.field,
      expectedType: rule.expectedType,
      required: rule.required,
      passed: true,
      actualType,
      message: 'Validates schema constraint',
    };
  });

  const passedCount = fieldResults.filter((f) => f.passed).length;
  const totalRules = rules.length;
  const isValid = fieldResults.every((f) => f.passed);

  return {
    isValid,
    parseError: null,
    passedCount,
    totalRules,
    compliancePercent: totalRules > 0 ? Math.round((passedCount / totalRules) * 100) : 100,
    fieldResults,
  };
}

export interface SimulatedApiResponse {
  statusCode: number;
  statusText: string;
  latencyMs: number;
  resolvedUrl: string;
  responseHeaders: Record<string, string>;
  responseBodyJson: string;
  requestValidation: JsonValidationReport;
  responseValidation: JsonValidationReport;
}

export function executeFastApiPlayground(
  endpoint: FastApiEndpointSpec,
  baseUrl: string,
  pathParams: Record<string, string>,
  rawBody: string
): SimulatedApiResponse {
  const resolvedUrl = resolveEndpointUrl(baseUrl, endpoint.path, pathParams);
  const requestValidation = validateJsonAgainstRules(rawBody, endpoint.requestRules);

  if (!requestValidation.isValid) {
    const detailErrors = requestValidation.parseError
      ? [{ loc: ['body'], msg: requestValidation.parseError, type: 'json_invalid' }]
      : requestValidation.fieldResults
          .filter((f) => !f.passed)
          .map((f) => ({
            loc: ['body', f.field],
            msg: f.message,
            type: 'value_error.pydantic_contract',
          }));

    const errorPayload = {
      detail: detailErrors,
      error_code: 'FASTAPI_PYDANTIC_VALIDATION_ERROR',
    };
    const errorJson = JSON.stringify(errorPayload, null, 2);
    return {
      statusCode: 422,
      statusText: '422 Unprocessable Entity',
      latencyMs: 14,
      resolvedUrl,
      responseHeaders: {
        'content-type': 'application/json',
        'x-condor-trace-id': `tr_${endpoint.id}_422`,
        'x-fastapi-validation': 'failed',
      },
      responseBodyJson: errorJson,
      requestValidation,
      responseValidation: validateJsonAgainstRules(errorJson, endpoint.responseRules),
    };
  }

  let parsedReq: Record<string, unknown> = {};
  try {
    parsedReq = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    parsedReq = {};
  }

  const responseObj: Record<string, unknown> = { ...endpoint.sampleSuccessResponse };
  if (pathParams.plan_id) responseObj.plan_id = pathParams.plan_id;
  if (pathParams.task_id) responseObj.task_id = pathParams.task_id;
  if (pathParams.approval_id) responseObj.approval_id = pathParams.approval_id;

  if (endpoint.id === 'ep-human-approval' && typeof parsedReq.decision === 'string') {
    responseObj.decision = parsedReq.decision;
    responseObj.fsm_state = parsedReq.decision === 'APPROVED' ? 'EXECUTING' : 'RECOVERING';
    responseObj.capability_token_issued = parsedReq.decision === 'APPROVED';
  }

  const responseJson = JSON.stringify(responseObj, null, 2);
  const statusText =
    endpoint.sampleSuccessStatus === 201
      ? '201 Created'
      : endpoint.sampleSuccessStatus === 202
      ? '202 Accepted'
      : '200 OK';

  return {
    statusCode: endpoint.sampleSuccessStatus,
    statusText,
    latencyMs: endpoint.id === 'ep-execute-task' ? 168 : 42,
    resolvedUrl,
    responseHeaders: {
      'content-type': 'application/json',
      'x-condor-trace-id': `tr_${endpoint.id}_ok`,
      'x-langgraph-checkpointer': 'postgres-async-v2',
    },
    responseBodyJson: responseJson,
    requestValidation,
    responseValidation: validateJsonAgainstRules(responseJson, endpoint.responseRules),
  };
}

export function buildManusEngineMarkdown(): string {
  const lines: string[] = [];

  lines.push(`# ${MANUS_ENGINE_META.title}`);
  lines.push(MANUS_ENGINE_META.summary);
  lines.push(`**Runtime Stack:** ${MANUS_ENGINE_META.stack}`);
  lines.push('');

  lines.push('## 1. Finite State Machine (FSM)');
  for (const st of MANUS_FSM_STATES) {
    lines.push(
      `- **${st.id}** (${st.phaseLabel} · ${st.timeoutSla}): ${st.description} | Next: [${st.allowedNextStates.join(', ') || 'TERMINAL'}] | Checkpoint: ${st.checkpointPolicy}`
    );
  }
  lines.push('');

  lines.push('## 2. Execution Engine Subsystems');
  for (const sub of EXECUTION_SUBSYSTEMS) {
    lines.push(`### ${sub.code} — ${sub.name}`);
    lines.push(`- **Role:** ${sub.role}`);
    lines.push(`- **Stack:** ${sub.runtimeStack}`);
    lines.push(`- **Guardrails:** ${sub.guardrails.join(' ')}`);
    lines.push('');
  }

  lines.push('## 3. Six-Phase Task Lifecycle');
  for (const lc of TASK_LIFECYCLE_STAGES) {
    lines.push(
      `- **Stage ${lc.stage} (${lc.capability})** [${lc.actor}]: ${lc.mechanism} | Transition: \`${lc.stateTransition}\` | SLA: ${lc.slaTarget}`
    );
  }
  lines.push('');

  lines.push('## 4. Human Approval Layer (Zero-Trust HITL)');
  for (const ap of HUMAN_APPROVAL_POLICIES) {
    lines.push(
      `- **${ap.riskTier}:** Trigger: ${ap.triggerCondition} | Token: ${ap.capabilityTokenTtl} | LangGraph: ${ap.langGraphInterruptBehavior} | SLA: ${ap.escalationSla}`
    );
  }
  lines.push('');

  lines.push('## 5. LangGraph StateGraph Workflow');
  lines.push('```python');
  lines.push(LANGGRAPH_WORKFLOW_CODE);
  lines.push('```');
  for (const edge of LANGGRAPH_EDGES) {
    lines.push(`- \`${edge.fromNode}\` --[${edge.condition}]--> \`${edge.toNode}\`: ${edge.rationale}`);
  }
  lines.push('');

  lines.push('## 6. Failure Recovery Flow');
  for (const rec of FAILURE_RECOVERY_FLOWS) {
    lines.push(
      `- **${rec.failureCategory}** (Max retries: ${rec.maxRetries}): Signal: ${rec.detectionSignal} -> Strategy: ${rec.recoveryStrategy} -> Rewind: ${rec.checkpointRewindTarget} | Breaker: ${rec.circuitBreakerAction}`
    );
  }
  lines.push('');

  lines.push('## 7. Database Design (PostgreSQL Kernel Schema)');
  for (const tbl of MANUS_DB_TABLES) {
    lines.push(`### \`${tbl.tableName}\``);
    lines.push(`${tbl.purpose} (PK: ${tbl.primaryKey} | FK: ${tbl.foreignKeys})`);
    lines.push('```sql');
    lines.push(tbl.ddl);
    lines.push('```');
  }
  lines.push('');

  lines.push('## 8. FastAPI Contract & Endpoints');
  for (const ep of FASTAPI_ENDPOINTS) {
    lines.push(`- **\`${ep.method} ${ep.path}\`** (${ep.authScope}): ${ep.summary} [${ep.lifecycleStage}]`);
  }

  return lines.join('\n');
}

export interface SlidingWindowSlice<T> {
  items: T[];
  clampedStart: number;
  endIndex: number;
  canPrev: boolean;
  canNext: boolean;
  total: number;
}

export function sliceSlidingWindow<T>(
  allItems: T[],
  startIndex: number,
  windowSize: number
): SlidingWindowSlice<T> {
  const safeWindow = Math.max(1, windowSize);
  const maxStart = Math.max(0, allItems.length - safeWindow);
  const clampedStart = Math.max(0, Math.min(startIndex, maxStart));
  const items = allItems.slice(clampedStart, clampedStart + safeWindow);
  return {
    items,
    clampedStart,
    endIndex: clampedStart + items.length,
    canPrev: clampedStart > 0,
    canNext: clampedStart + safeWindow < allItems.length,
    total: allItems.length,
  };
}

export function createInitialSlidingWindowState(nowMs = 1_765_880_000_000): SlidingWindowSimulationState {
  return {
    nowMs,
    entries: [],
    lastResponse: null,
    totalAllowed: 0,
    totalBlocked: 0,
  };
}

export function pruneSlidingWindowEntries(
  entries: SlidingWindowEntry[],
  nowMs: number,
  windowSeconds: number
): SlidingWindowEntry[] {
  const cutoff = nowMs - Math.max(1, windowSeconds) * 1000;
  return entries.filter((entry) => entry.timestampMs > cutoff);
}

export function advanceSlidingWindowClock(
  state: SlidingWindowSimulationState,
  deltaMs: number,
  windowSeconds: number
): SlidingWindowSimulationState {
  const nextNowMs = state.nowMs + Math.max(0, deltaMs);
  const pruned = pruneSlidingWindowEntries(state.entries, nextNowMs, windowSeconds);
  return {
    ...state,
    nowMs: nextNowMs,
    entries: pruned,
  };
}

export function evaluateSlidingWindowRequest(
  state: SlidingWindowSimulationState,
  tool: AiMiddlewareToolSpec,
  tier: RedisTierQuota,
  keyHash = '9f4a21c8e7b10d34'
): { nextState: SlidingWindowSimulationState; decision: SlidingWindowDecision } {
  const windowMs = tier.windowSeconds * 1000;
  const cutoff = state.nowMs - windowMs;
  const activeEntries = pruneSlidingWindowEntries(state.entries, state.nowMs, tier.windowSeconds);
  const activeReqCount = activeEntries.length;
  const activeTokenCount = activeEntries.reduce((sum, item) => sum + item.tokens, 0);

  const wouldExceedReq = activeReqCount + 1 > tier.maxRequestsPerWindow;
  const wouldExceedTokens = activeTokenCount + tool.estimatedTokens > tier.maxTokensPerWindow;

  const reqKey = `rl:req:${keyHash}`;
  const tokKey = `rl:tok:${keyHash}`;
  const baseCommands = [
    `ZREMRANGEBYSCORE ${reqKey} 0 ${cutoff}`,
    `ZREMRANGEBYSCORE ${tokKey} 0 ${cutoff}`,
    `ZCARD ${reqKey} -> ${activeReqCount}`,
    `ZRANGE ${tokKey} 0 -1 -> ${activeTokenCount} tokens`,
  ];

  if (wouldExceedReq || wouldExceedTokens) {
    const oldestTs = activeEntries[0]?.timestampMs ?? state.nowMs;
    const retryMs = Math.max(1000, windowMs - (state.nowMs - oldestTs));
    const retryAfterSeconds = Math.ceil(retryMs / 1000);
    const reason = wouldExceedTokens
      ? `AI token ceiling exceeded (${activeTokenCount + tool.estimatedTokens} > ${tier.maxTokensPerWindow} tokens / ${tier.windowSeconds}s)`
      : `Request rate limit exceeded (${activeReqCount + 1} > ${tier.maxRequestsPerWindow} req / ${tier.windowSeconds}s)`;

    const headers: Record<string, string> = {
      'X-RateLimit-Limit-Requests': String(tier.maxRequestsPerWindow),
      'X-RateLimit-Remaining-Requests': String(Math.max(0, tier.maxRequestsPerWindow - activeReqCount)),
      'X-AI-Tokens-Limit': String(tier.maxTokensPerWindow),
      'X-AI-Tokens-Remaining': String(Math.max(0, tier.maxTokensPerWindow - activeTokenCount)),
      'X-RateLimit-Window-Seconds': String(tier.windowSeconds),
      'Retry-After': String(retryAfterSeconds),
    };

    const decision: SlidingWindowDecision = {
      allowed: false,
      statusCode: 429,
      reason,
      activeRequestCount: activeReqCount,
      activeTokenCount,
      remainingRequests: Math.max(0, tier.maxRequestsPerWindow - activeReqCount),
      remainingTokens: Math.max(0, tier.maxTokensPerWindow - activeTokenCount),
      retryAfterSeconds,
      redisCommands: [...baseCommands, `REJECT 429 (Retry-After: ${retryAfterSeconds}s)`],
      headers,
      responseBody: {
        error_code: 'AI_TOKEN_SLIDING_WINDOW_EXCEEDED',
        detail: reason,
        retry_after_seconds: retryAfterSeconds,
        active_window_requests: activeReqCount,
        active_window_tokens: activeTokenCount,
        max_window_tokens: tier.maxTokensPerWindow,
      },
    };

    return {
      nextState: {
        ...state,
        nowMs: state.nowMs + 250,
        entries: activeEntries,
        lastResponse: decision,
        totalBlocked: state.totalBlocked + 1,
      },
      decision,
    };
  }

  const requestId = `req_${state.nowMs}_${activeReqCount + 1}`;
  const newEntry: SlidingWindowEntry = {
    requestId,
    toolId: tool.id,
    toolName: tool.name,
    tokens: tool.estimatedTokens,
    timestampMs: state.nowMs,
  };
  const updatedEntries = [...activeEntries, newEntry];
  const nextReqCount = updatedEntries.length;
  const nextTokenCount = activeTokenCount + tool.estimatedTokens;
  const remainingRequests = Math.max(0, tier.maxRequestsPerWindow - nextReqCount);
  const remainingTokens = Math.max(0, tier.maxTokensPerWindow - nextTokenCount);

  const headers: Record<string, string> = {
    'X-RateLimit-Limit-Requests': String(tier.maxRequestsPerWindow),
    'X-RateLimit-Remaining-Requests': String(remainingRequests),
    'X-AI-Tokens-Limit': String(tier.maxTokensPerWindow),
    'X-AI-Tokens-Remaining': String(remainingTokens),
    'X-RateLimit-Window-Seconds': String(tier.windowSeconds),
  };

  const decision: SlidingWindowDecision = {
    allowed: true,
    statusCode: 200,
    reason: `Allowed tool "${tool.name}" (${tool.estimatedTokens} tokens reserved in Redis ZSET)`,
    activeRequestCount: nextReqCount,
    activeTokenCount: nextTokenCount,
    remainingRequests,
    remainingTokens,
    retryAfterSeconds: 0,
    redisCommands: [
      ...baseCommands,
      `ZADD ${reqKey} ${state.nowMs} ${requestId}`,
      `ZADD ${tokKey} ${state.nowMs} ${requestId}:${tool.estimatedTokens}`,
      `EXPIRE ${reqKey} ${tier.windowSeconds + 5}`,
    ],
    headers,
    responseBody: {
      status: 'allowed',
      endpoint: tool.endpoint,
      required_scope: tool.requiredScope,
      reserved_tokens: tool.estimatedTokens,
      remaining_window_tokens: remainingTokens,
      remaining_window_requests: remainingRequests,
      latency_ms: tool.latencyMs,
    },
  };

  return {
    nextState: {
      ...state,
      nowMs: state.nowMs + 1000,
      entries: updatedEntries,
      lastResponse: decision,
      totalAllowed: state.totalAllowed + 1,
    },
    decision,
  };
}

export function buildMultiAgentRedisMarkdown(): string {
  const lines: string[] = [];

  lines.push(`# ${MULTI_AGENT_META.title}`);
  lines.push(MULTI_AGENT_META.subtitle);
  lines.push(`**Stack:** ${MULTI_AGENT_META.stack}`);
  lines.push('');

  lines.push('## 1. Eight-Agent Architecture Specifications');
  for (const ag of MULTI_AGENT_SPECS) {
    lines.push(`### ${ag.order}. ${ag.name} (${ag.plane} · ${ag.primaryModel})`);
    lines.push(`- **Mission:** ${ag.mission}`);
    lines.push(`- **Responsibilities:** ${ag.responsibilities.join(' | ')}`);
    lines.push(`- **Inputs:** ${ag.inputs.join('; ')}`);
    lines.push(`- **Outputs:** ${ag.outputs.join('; ')}`);
    lines.push(`- **Tools:** \`${ag.tools.join('`, `')}\``);
    lines.push(`- **Memory:** ${ag.memory}`);
    lines.push(`- **KPIs:** ${ag.kpis.join(' | ')}`);
    lines.push(`- **Failure Modes:** ${ag.failureModes.join(' | ')}`);
    lines.push('');
  }

  lines.push('## 2. LangGraph Multi-Agent Orchestration');
  lines.push('```python');
  lines.push(MULTI_AGENT_LANGGRAPH_CODE);
  lines.push('```');
  for (const edge of MULTI_AGENT_EDGES) {
    lines.push(`- \`${edge.fromNode}\` --[${edge.condition}]--> \`${edge.toNode}\`: ${edge.handoffPayload}`);
  }
  lines.push('');

  lines.push('## 3. FastAPI Sliding-Window Redis Middleware for API Token Protection');
  for (const tier of TOKEN_PROTECTION_TIERS) {
    lines.push(
      `- **${tier.label}:** ${tier.maxRequestsPerWindow} req / ${tier.windowSeconds}s & ${tier.maxTokensPerWindow} AI tokens / ${tier.windowSeconds}s (${tier.burstAllowance})`
    );
  }
  lines.push('Protected AI Middleware Tools:');
  for (const tool of AI_MIDDLEWARE_TOOLS) {
    lines.push(`- \`${tool.endpoint}\` (${tool.requiredScope} · ${tool.estimatedTokens} tokens): ${tool.description}`);
  }
  lines.push('```lua');
  lines.push(REDIS_SLIDING_WINDOW_LUA);
  lines.push('```');
  lines.push('```python');
  lines.push(FASTAPI_REDIS_MIDDLEWARE_CODE);
  lines.push('```');

  return lines.join('\n');
}

export function buildBackendArchitectureMarkdown(): string {
  const lines: string[] = [];

  lines.push(`# ${BACKEND_ARCH_META.title}`);
  lines.push(BACKEND_ARCH_META.subtitle);
  lines.push(`**Stack:** ${BACKEND_ARCH_META.stack}`);
  lines.push('');

  lines.push('## 1. Folder Structure');
  for (const folder of BACKEND_FOLDER_STRUCTURE) {
    lines.push(
      `- **\`${folder.path}\`** (${folder.layer}): ${folder.purpose} [${folder.keyModules.join(', ')}]`
    );
  }
  lines.push('');

  lines.push('## 2. Application Services');
  for (const svc of BACKEND_SERVICES) {
    lines.push(`### ${svc.name} (\`${svc.modulePath}\`)`);
    lines.push(`- **Dependencies:** ${svc.dependencies.join(', ')} | **SLA:** ${svc.slaTarget}`);
    for (const r of svc.responsibilities) {
      lines.push(`  - ${r}`);
    }
    lines.push('');
  }

  lines.push('## 3. Fully-gRPC All-in-One Mastery');
  for (const rpc of GRPC_RPC_CONTRACTS) {
    lines.push(
      `- **\`${rpc.rpcName}\`** (${rpc.streamingPattern} · ${rpc.requestMessage} -> ${rpc.responseMessage} · Deadline ${rpc.deadlineMs}ms): ${rpc.useCase}`
    );
  }
  lines.push('```protobuf');
  lines.push(GRPC_MASTER_PROTO_CODE);
  lines.push('```');
  lines.push('```python');
  lines.push(GRPC_ASYNC_SERVER_CODE);
  lines.push('```');
  lines.push('');

  lines.push('## 4. Authentication & Authorization');
  for (const sec of AUTH_AND_AUTHZ_SPECS) {
    lines.push(
      `- **${sec.layer} — ${sec.mechanism}:** ${sec.implementation} (Enforced at: ${sec.enforcementPoint} | Failure: ${sec.failureBehavior})`
    );
  }
  lines.push('');

  lines.push('## 5. Background Jobs (Celery + Redis)');
  for (const job of CELERY_JOBS) {
    lines.push(
      `- **\`${job.taskName}\`** [${job.queue}]: ${job.purpose} | Retry: ${job.retryPolicy} | Idempotency: \`${job.idempotencyKey}\``
    );
  }
  lines.push('');

  lines.push('## 6. WebSockets & OpenAPI Design');
  for (const ws of WEBSOCKET_CHANNELS) {
    lines.push(
      `- **\`${ws.channel}\`** (${ws.direction} · Topic \`${ws.redisPubSubTopic}\`): ${ws.payloadContract} | Reconnect: ${ws.reconnectStrategy}`
    );
  }
  lines.push('```python');
  lines.push(FASTAPI_OPENAPI_CODE);
  lines.push('```');
  lines.push('');

  lines.push('## 7. Testing Strategy');
  for (const t of TESTING_STRATEGY_TIERS) {
    lines.push(`- **${t.tier}** (${t.tooling}): ${t.scope} | Gate: ${t.ciGate}`);
  }
  lines.push('');

  lines.push('## 8. Production Deployment');
  for (const dep of DEPLOYMENT_COMPONENTS) {
    lines.push(
      `- **${dep.component}** (${dep.runtime}): Scaling: ${dep.replicasAndScaling} | HA/Drain: ${dep.haAndDrain}`
    );
  }

  return lines.join('\n');
}

export function buildCompleteDossierMarkdown(): string {
  return [
    buildExecutiveMarkdownBrief(),
    '',
    '---',
    '',
    buildSeriesAPrdMarkdown(),
    '',
    '---',
    '',
    buildAgentArchitectureMarkdown(),
    '',
    '---',
    '',
    buildSystemArchitectureMarkdown(),
    '',
    '---',
    '',
    buildDatabaseArchitectureMarkdown(),
    '',
    '---',
    '',
    buildMemoryArchitectureMarkdown(),
    '',
    '---',
    '',
    buildExecutionEngineMarkdown(),
    '',
    '---',
    '',
    buildDeepResearchMarkdown(),
    '',
    '---',
    '',
    buildManusEngineMarkdown(),
    '',
    '---',
    '',
    buildMultiAgentRedisMarkdown(),
    '',
    '---',
    '',
    buildBackendArchitectureMarkdown(),
    '',
    '---',
    '',
    buildFrontendArchitectureMarkdown(),
    '',
    '---',
    '',
    buildPlatformArchitectureMarkdown(),
    '',
    '---',
    '',
    buildRepositoryBlueprintMarkdown(),
    '',
    '---',
    '',
    buildAgentGatewayMarkdown(),
  ].join('\n');
}

export function filterRepositoryFiles(
  files: RepoFileNode[],
  section: RepoSection | 'All',
  query: string
): RepoFileNode[] {
  const q = query.trim().toLowerCase();
  return files.filter((f) => {
    if (section !== 'All' && f.section !== section) {
      return false;
    }
    if (q.length > 0) {
      const haystack = `${f.path} ${f.section} ${f.languageOrType} ${f.purpose} ${f.criticalDependencies.join(' ')}`.toLowerCase();
      return haystack.includes(q);
    }
    return true;
  });
}

export function createInitialAdaptiveGrpcState(): AdaptiveGrpcSimulationState {
  return {
    concurrency: 18,
    p99LatencyMs: 42.5,
    circuitBreakerState: 'CLOSED',
    loadSheddingActive: false,
    rateLimitTokensRemaining: 180000,
    history: [
      {
        id: 'rpc_init_01',
        rpc: 'ExecuteAgentTaskStream',
        status: 'OK',
        latencyMs: 38.2,
        tokensUsed: 4200,
        interceptorActions: [
          'TraceContext Injected (w3c traceparent)',
          'mTLS Client Cert Validated (spiffe://condor.internal/ns/core/sa/api)',
          'Redis Sliding-Window Token Reservation (4,200 tok)',
          'Concurrency Guard Passed (18/250)',
        ],
        timestamp: '10:42:01',
      },
    ],
  };
}

export function simulateAdaptiveGrpcCall(
  state: AdaptiveGrpcSimulationState,
  rpcName: string,
  requestedTokens: number,
  simulatedLatencyMs = 65.0,
  forceError = false
): AdaptiveGrpcSimulationState {
  const now = new Date().toLocaleTimeString('en-US', { hour12: false });
  const id = `rpc_${Date.now()}`;
  const interceptorActions: string[] = [
    'TraceContext Injected (W3C traceparent)',
    'mTLS Client Attested',
  ];

  // 1. Check Circuit Breaker
  if (state.circuitBreakerState === 'OPEN') {
    interceptorActions.push('Circuit Breaker OPEN — Fast-fail fast without worker dispatch');
    interceptorActions.push('Route diverted to Fallback Replica');
    return {
      ...state,
      history: [
        {
          id,
          rpc: rpcName,
          status: 'CIRCUIT_OPEN',
          latencyMs: 2.1,
          tokensUsed: 0,
          interceptorActions,
          timestamp: now,
        },
        ...state.history.slice(0, 19),
      ],
    };
  }

  // 2. Dynamic Load Shedding: Concurrency > 200 or P99 > 700ms
  if (state.concurrency >= 200 || state.p99LatencyMs > 700.0) {
    interceptorActions.push(
      `Load Shedding Activated: Concurrency ${state.concurrency}/250, P99 ${state.p99LatencyMs.toFixed(1)}ms`
    );
    interceptorActions.push('RPC Aborted with StatusCode.RESOURCE_EXHAUSTED');
    return {
      ...state,
      loadSheddingActive: true,
      history: [
        {
          id,
          rpc: rpcName,
          status: 'RESOURCE_EXHAUSTED',
          latencyMs: 4.5,
          tokensUsed: 0,
          interceptorActions,
          timestamp: now,
        },
        ...state.history.slice(0, 19),
      ],
    };
  }

  // 3. Token Rate Limit Check
  if (requestedTokens > state.rateLimitTokensRemaining) {
    interceptorActions.push(
      `Redis Sliding Window Exceeded: Requested ${requestedTokens} > Available ${state.rateLimitTokensRemaining} tok`
    );
    interceptorActions.push('RPC Aborted with StatusCode.RESOURCE_EXHAUSTED (Rate Limit)');
    return {
      ...state,
      history: [
        {
          id,
          rpc: rpcName,
          status: 'RESOURCE_EXHAUSTED',
          latencyMs: 8.2,
          tokensUsed: 0,
          interceptorActions,
          timestamp: now,
        },
        ...state.history.slice(0, 19),
      ],
    };
  }

  // 4. Force Error / Failure Injection for Circuit Breaker Tripping
  if (forceError) {
    interceptorActions.push('Simulated Upstream Failure: Worker timeout 504');
    interceptorActions.push('Failure counter incremented -> Tripped Circuit to OPEN');
    return {
      ...state,
      circuitBreakerState: 'OPEN',
      p99LatencyMs: Math.min(1200, state.p99LatencyMs + 180),
      history: [
        {
          id,
          rpc: rpcName,
          status: 'DEADLINE_EXCEEDED',
          latencyMs: 850.0,
          tokensUsed: 0,
          interceptorActions,
          timestamp: now,
        },
        ...state.history.slice(0, 19),
      ],
    };
  }

  // 5. Successful Execution
  interceptorActions.push(`Redis Atomic Token Reserved (${requestedTokens.toLocaleString()} tok)`);
  interceptorActions.push(`gRPC Deadline Passed (${simulatedLatencyMs.toFixed(1)}ms / 5000ms deadline)`);
  interceptorActions.push('Status: StatusCode.OK streaming response');

  const nextTokens = Math.max(0, state.rateLimitTokensRemaining - requestedTokens);
  const nextLatency = Number(
    (state.p99LatencyMs * 0.85 + simulatedLatencyMs * 0.15).toFixed(1)
  );

  return {
    ...state,
    concurrency: Math.min(150, state.concurrency + 1),
    p99LatencyMs: nextLatency,
    loadSheddingActive: false,
    rateLimitTokensRemaining: nextTokens,
    circuitBreakerState: 'CLOSED',
    history: [
      {
        id,
        rpc: rpcName,
        status: 'OK',
        latencyMs: simulatedLatencyMs,
        tokensUsed: requestedTokens,
        interceptorActions,
        timestamp: now,
      },
      ...state.history.slice(0, 19),
    ],
  };
}

export function buildPlatformArchitectureMarkdown(): string {
  const lines: string[] = [];

  lines.push(`# ${PLATFORM_ARCH_META.title}`);
  lines.push(PLATFORM_ARCH_META.subtitle);
  lines.push(`**Stack:** ${PLATFORM_ARCH_META.stack}`);
  lines.push('');

  lines.push('## 1. Docker Multi-Stage & Container Hardening');
  for (const d of DOCKER_SERVICES) {
    lines.push(`### ${d.service}`);
    lines.push(`- **Base Image:** \`${d.baseImage}\` | **Runtime User:** \`${d.runtimeUser}\``);
    lines.push(`- **Stages:** ${d.multiStageStages.join(' -> ')}`);
    lines.push(`- **Caching:** ${d.cachingStrategy}`);
    lines.push('Security Controls:');
    for (const sc of d.securityControls) {
      lines.push(`  - ${sc}`);
    }
    lines.push('```dockerfile');
    lines.push(d.dockerfileSnippet);
    lines.push('```');
    lines.push('');
  }

  lines.push('## 2. Kubernetes Workloads & Network Isolation (Cilium eBPF)');
  for (const k of K8S_WORKLOADS) {
    lines.push(`### ${k.name} (\`${k.kind}\` in \`${k.namespace}\`)`);
    lines.push(`- **Scaling:** ${k.replicasOrScale}`);
    lines.push(`- **Limits:** CPU: ${k.resourceLimits.cpu} | Mem: ${k.resourceLimits.memory}`);
    lines.push(`- **HA / PDB:** ${k.haAndPdb}`);
    lines.push(`- **Network / Storage:** ${k.storageOrNetwork}`);
    lines.push('```yaml');
    lines.push(k.manifestSnippet);
    lines.push('```');
    lines.push('');
  }

  lines.push('## 3. Terraform Infrastructure as Code (Multi-Cloud)');
  for (const tf of TERRAFORM_MODULES) {
    lines.push(`### ${tf.moduleName} (${tf.cloudProvider})`);
    lines.push(`${tf.purpose}`);
    lines.push(`- **Managed Resources:** ${tf.managedResources.join(', ')}`);
    lines.push(`- **State Backend:** ${tf.stateBackend}`);
    lines.push('```hcl');
    lines.push(tf.tfCodeSnippet);
    lines.push('```');
    lines.push('');
  }

  lines.push('## 4. GitHub Actions CI/CD Pipeline & Supply Chain Security');
  for (const ci of CI_CD_STAGES) {
    lines.push(`### ${ci.stage}`);
    lines.push(`- **Runner:** \`${ci.runner}\` | **Tooling:** ${ci.tooling}`);
    lines.push(`- **Artifact:** ${ci.artifactProduced}`);
    lines.push('Enforced Gates:');
    for (const g of ci.enforcedGates) {
      lines.push(`  - ${g}`);
    }
    lines.push('');
  }

  lines.push('## 5. Observability Stack: Prometheus, Loki, OpenTelemetry & Grafana');
  for (const obs of OBSERVABILITY_STACK) {
    lines.push(`### ${obs.pillar} — ${obs.technology}`);
    lines.push(`- **Data Ingest:** ${obs.dataIngest}`);
    lines.push(`- **Query Language:** \`${obs.queryLanguage}\``);
    lines.push(`- **SLO & Alerting:** ${obs.alertingOrSLO}`);
    lines.push('```yaml');
    lines.push(obs.sampleConfig);
    lines.push('```');
    lines.push('');
  }

  lines.push('## 6. Disaster Recovery & Business Continuity (BCDR)');
  for (const dr of DISASTER_RECOVERY_TIERS) {
    lines.push(`### ${dr.component}`);
    lines.push(`- **RPO:** ${dr.rpo} | **RTO:** ${dr.rto}`);
    lines.push(`- **Mechanism:** ${dr.replicationMechanism}`);
    lines.push(`- **Cadence:** ${dr.backupCadence}`);
    lines.push(`- **Playbook:** ${dr.failoverPlaybook}`);
    lines.push('');
  }

  lines.push('## 7. Security Hardening & Zero-Trust Architecture');
  for (const sec of SECURITY_CONTROLS) {
    lines.push(`### ${sec.domain} (${sec.standardOrFramework})`);
    lines.push(`- **Control Measure:** ${sec.controlMeasure}`);
    lines.push(`- **Implementation:** ${sec.implementationTool}`);
    lines.push(`- **Audit Evidence:** ${sec.auditEvidence}`);
    lines.push('');
  }

  return lines.join('\n');
}

export function buildRepositoryBlueprintMarkdown(): string {
  const lines: string[] = [];

  lines.push('# Condor Nexus AI — Production Monorepo Repository Blueprint');
  lines.push('Complete enterprise-grade folder structure, file path catalog, 8-phase implementation roadmap, dependencies, build, deployment, and testing instructions.');
  lines.push('');

  lines.push('## 1. Complete Folder Tree');
  lines.push('```');
  lines.push(REPO_FOLDER_TREE);
  lines.push('```');
  lines.push('');

  lines.push('## 2. File Path & Purpose Catalog');
  for (const f of REPO_FILES_CATALOG) {
    lines.push(`- **\`${f.path}\`** (${f.section} · \`${f.languageOrType}\`): ${f.purpose} [Deps: ${f.criticalDependencies.join(', ')}]`);
  }
  lines.push('');

  lines.push('## 3. Full-Stacked Implementation Order (Phases 1–8)');
  for (const p of IMPLEMENTATION_PHASES) {
    lines.push(`### Phase ${p.phase}: ${p.name}`);
    lines.push(`**Focus:** ${p.focusArea}`);
    lines.push('Key Deliverables:');
    for (const d of p.keyDeliverables) {
      lines.push(`  - ${d}`);
    }
    lines.push(`**Exit Gate:** ${p.exitCriteria}`);
    lines.push('');
  }

  lines.push('## 4. Production Dependencies');
  lines.push('### Python (pyproject.toml)');
  lines.push('```toml');
  lines.push(PYTHON_DEPENDENCIES_CODE);
  lines.push('```');
  lines.push('');
  lines.push('### Node.js (package.json)');
  lines.push('```json');
  lines.push(NODE_DEPENDENCIES_CODE);
  lines.push('```');
  lines.push('');

  lines.push('## 5. Distributed All-in-One Adaptive Middleware (fully-gRPC)');
  lines.push('### Protobuf Schema (adaptive_middleware.proto)');
  lines.push('```protobuf');
  lines.push(ADAPTIVE_GRPC_PROTO_CODE);
  lines.push('```');
  lines.push('');
  lines.push('### Python Async Server Interceptor (adaptive_middleware.py)');
  lines.push('```python');
  lines.push(ADAPTIVE_GRPC_PYTHON_CODE);
  lines.push('```');
  lines.push('');

  lines.push('## 6. Build, Test & Deployment Instructions');
  lines.push('### Deterministic Local Build');
  lines.push('```bash');
  lines.push('# 1. Bootstrap Python & Node.js environments');
  lines.push('poetry install --all-extras');
  lines.push('pnpm install --frozen-lockfile');
  lines.push('');
  lines.push('# 2. Compile Protocol Buffer schemas');
  lines.push('bash scripts/generate-proto.sh');
  lines.push('');
  lines.push('# 3. Build multi-arch container images');
  lines.push('docker buildx bake -f infra/docker/docker-bake.hcl');
  lines.push('```');
  lines.push('');
  lines.push('### Free & Local Deployment Instructions');
  lines.push('```bash');
  lines.push('# Zero-cost local cluster with Kind and Docker Compose');
  lines.push('docker compose -f infra/docker/docker-compose.yml up -d');
  lines.push('kind create cluster --config infra/k8s/kind-config.yaml');
  lines.push('helm upgrade --install condor-nexus infra/k8s/helm/condor-nexus -n condor-core --create-namespace');
  lines.push('```');
  lines.push('');
  lines.push('### Comprehensive Testing Suite');
  lines.push('```bash');
  lines.push('# Run hermetic unit, integration, and contract test suites');
  lines.push('poetry run pytest tests/unit -v --cov=apps/api');
  lines.push('poetry run pytest tests/integration/test_grpc_streaming.py -v');
  lines.push('pnpm --filter @condor/web test');
  lines.push('locust -f tests/load/locustfile.py --headless -u 200 -r 20 -t 5m');
  lines.push('```');

  return lines.join('\n');
}

export function buildAgentGatewayMarkdown(): string {
  const lines: string[] = [];
  lines.push('# Section 16: Master Agent Gateway & Proxy Architecture');
  lines.push('');
  lines.push('## 16.1 Ingress & Egress gRPC Gateway Architecture');
  lines.push('The Condor Nexus Agent Gateway unifies capability-scoped Macaroon authorization, multiplexed SSE/gRPC streaming, HMAC-SHA256 verified webhooks, and active AIHack-Ops threat containment.');
  lines.push('');
  lines.push('### Core Service Contracts');
  for (const svc of GRPC_CONTRACTS_CATALOG) {
    lines.push(`- **${svc.serviceName}** (Port :${svc.port})`);
    for (const m of svc.methods) {
      lines.push(`  - \`${m.name}\` (${m.rpcType}): ${m.description} [SLA: ${m.latencySlaMs}ms]`);
    }
  }
  lines.push('');
  lines.push('### Active Proxy Channels');
  for (const chan of GATEWAY_CHANNELS_DATA) {
    lines.push(`- **${chan.channelId}** (${chan.protocol}): ${chan.targetAddress} — Status: ${chan.status}, Weight: ${chan.weight}%, p99: ${chan.latencyP99Ms}ms`);
  }
  lines.push('');
  lines.push('### AIHack-Ops Active Threat Defense');
  lines.push('Active heuristic and semantic tripwires detect and quarantine adversarial prompts, SSRF AWS/GCP metadata probes, recursive expansion attacks, and privilege escalation attempts.');
  lines.push('');
  lines.push('```proto');
  lines.push(AGENT_GATEWAY_PROTO_SPEC);
  lines.push('```');
  return lines.join('\n');
}

export function exportCompleteDossierJson(): string {
  const payload = {
    exportedAt: new Date().toISOString(),
    system: 'Condor Nexus AI Operating System',
    version: '2.4.0',
    classification: 'Enterprise Architecture Dossier & CTO PRD',
    sections: {
      executiveSummary: EXECUTIVE_SUMMARY,
      productPillars: PRODUCT_PILLARS,
      capabilities: SYSTEM_CAPABILITIES,
      roadmapMilestones: ROADMAP_MILESTONES,
      competitiveMatrix: COMPETITIVE_MATRIX,
      strategicMoats: STRATEGIC_MOATS,
      userPersonas: USER_PERSONAS,
      prd: {
        meta: PRD_DOCUMENT_META,
        problemStatement: PRD_PROBLEM_STATEMENT,
        goals: PRD_GOALS,
        nonGoals: PRD_NON_GOALS,
        userStories: PRD_USER_STORIES,
        requirements: PRD_REQUIREMENTS,
        successMetrics: PRD_SUCCESS_METRICS,
        toolRiskTiers: TOOL_RISK_TIERS,
        selfCorrectionStages: SELF_CORRECTION_STAGES,
        selfCorrectionTraces: SELF_CORRECTION_TRACES,
        orchestrationNodes: ORCHESTRATION_NODES,
        toolExecutionPipeline: TOOL_EXECUTION_PIPELINE,
      },
      systemArchitecture: {
        meta: SYSTEM_ARCH_OVERVIEW,
        services: SYSTEM_SERVICES,
        dataFlows: SYSTEM_DATA_FLOWS,
        deploymentModules: DEPLOYMENT_MODULES,
        securityZones: SECURITY_ZONES,
        highAvailability: HIGH_AVAILABILITY_ITEMS,
        failureRecovery: FAILURE_RECOVERY_ITEMS,
        observabilityPillars: OBSERVABILITY_PILLARS,
      },
      databaseArchitecture: {
        meta: DATABASE_ARCH_META,
        tables: DB_TABLES,
        relationships: ER_RELATIONSHIPS,
        partitioning: PARTITIONING_PLANS,
        backupStrategy: BACKUP_STRATEGY,
        disasterRecoveryPlan: DISASTER_RECOVERY_PLAN,
        ddlSample: GENERATED_SQL_DDL.slice(0, 500) + '... (truncated for JSON preview)',
      },
      memoryArchitecture: {
        meta: MEMORY_ENGINE_META,
        scopes: MEMORY_SCOPES,
        lifecycle: MEMORY_LIFECYCLE_PHASES,
        retrieval: RETRIEVAL_PIPELINE_STEPS,
        ranking: RANKING_PARAMETERS,
        updates: MEMORY_UPDATE_STRATEGIES,
        pruning: MEMORY_PRUNING_STRATEGIES,
      },
      executionEngine: {
        meta: EXECUTION_ENGINE_META,
        langgraphNodes: LANGGRAPH_NODES,
        workerQueues: WORKER_QUEUES,
        firecrackerSpecs: FIRECRACKER_SANDBOX_SPECS,
      },
      deepResearch: {
        meta: DEEP_RESEARCH_META,
        components: RESEARCH_COMPONENTS,
        stages: RESEARCH_WORKFLOW_STAGES,
        dataModels: RESEARCH_DATA_MODELS,
        trustFactors: TRUST_SCORE_FACTORS,
        contradictionProtocols: CONTRADICTION_PROTOCOLS,
        reliabilityTiers: SOURCE_RELIABILITY_TIERS,
        scenarios: VERIFICATION_SCENARIOS,
      },
      manusKernel: {
        meta: MANUS_ENGINE_META,
        fsmStates: MANUS_FSM_STATES,
        subsystems: EXECUTION_SUBSYSTEMS,
        lifecycleStages: TASK_LIFECYCLE_STAGES,
        approvalPolicies: HUMAN_APPROVAL_POLICIES,
        langgraphEdges: LANGGRAPH_EDGES,
        recoveryFlows: FAILURE_RECOVERY_FLOWS,
        tables: MANUS_DB_TABLES,
        endpoints: FASTAPI_ENDPOINTS,
      },
      multiAgent: {
        meta: MULTI_AGENT_META,
        agents: MULTI_AGENT_SPECS,
        edges: MULTI_AGENT_EDGES,
        redisTiers: TOKEN_PROTECTION_TIERS,
        aiTools: AI_MIDDLEWARE_TOOLS,
      },
      backendAndGrpc: {
        meta: BACKEND_ARCH_META,
        folderStructure: BACKEND_FOLDER_STRUCTURE,
        services: BACKEND_SERVICES,
        grpcContracts: GRPC_RPC_CONTRACTS,
        authAndAuthz: AUTH_AND_AUTHZ_SPECS,
        celeryJobs: CELERY_JOBS,
        webSockets: WEBSOCKET_CHANNELS,
        testingTiers: TESTING_STRATEGY_TIERS,
        deployment: DEPLOYMENT_COMPONENTS,
      },
      frontendAndUx: {
        meta: FRONTEND_ARCH_META,
        folders: FRONTEND_FOLDER_STRUCTURE,
        routes: NEXT_PAGE_ROUTES,
        layouts: LAYOUT_ARCHITECTURE,
        components: FRONTEND_COMPONENTS,
        stateLayers: STATE_MANAGEMENT_LAYERS,
        uxSurfaces: UX_INTERFACE_SPECS,
      },
      platformEngineering: {
        meta: PLATFORM_ARCH_META,
        dockerServices: DOCKER_SERVICES,
        k8sWorkloads: K8S_WORKLOADS,
        terraformModules: TERRAFORM_MODULES,
        ciCdStages: CI_CD_STAGES,
        observabilityStack: OBSERVABILITY_STACK,
        disasterRecovery: DISASTER_RECOVERY_TIERS,
        securityControls: SECURITY_CONTROLS,
      },
      repositoryBlueprint: {
        folderTree: REPO_FOLDER_TREE,
        filesCatalog: REPO_FILES_CATALOG,
        implementationPhases: IMPLEMENTATION_PHASES,
      },
      agentGateway: {
        contracts: GRPC_CONTRACTS_CATALOG,
        channels: GATEWAY_CHANNELS_DATA,
        threatLogs: INITIAL_THREAT_LOGS,
        protoSpec: AGENT_GATEWAY_PROTO_SPEC,
      },
    },
  };

  return JSON.stringify(payload, null, 2);
}

export function generateDossierPrintableHtml(): string {
  const fullMarkdown = buildCompleteDossierMarkdown();
  const escapedContent = fullMarkdown
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Condor Nexus AI — Executive Architecture Dossier & CTO PRD</title>
  <style>
    @page {
      size: A4;
      margin: 20mm 15mm 20mm 15mm;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #0f172a;
      line-height: 1.6;
      max-width: 900px;
      margin: 0 auto;
      padding: 30px 20px;
      background: #ffffff;
    }
    .header {
      border-bottom: 2px solid #0f172a;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    .header h1 {
      font-size: 28px;
      margin: 0 0 8px 0;
      letter-spacing: -0.02em;
    }
    .meta {
      font-size: 12px;
      color: #475569;
      font-family: monospace;
      margin-top: 6px;
    }
    .print-actions {
      margin-bottom: 25px;
      padding: 12px;
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .btn-print {
      background: #0f172a;
      color: #ffffff;
      border: none;
      padding: 8px 16px;
      font-size: 13px;
      font-weight: 600;
      border-radius: 4px;
      cursor: pointer;
    }
    pre {
      font-family: "JetBrains Mono", Consolas, Menlo, Monaco, monospace;
      font-size: 11px;
      line-height: 1.5;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 18px;
      white-space: pre-wrap;
      word-break: break-word;
    }
    @media print {
      .print-actions {
        display: none !important;
      }
      body {
        padding: 0;
        max-width: 100%;
      }
      pre {
        border: none;
        background: transparent;
        padding: 0;
        font-size: 9.5pt;
      }
    }
  </style>
</head>
<body>
  <div class="print-actions">
    <div>
      <strong>Condor Nexus AI — Executive PDF Export</strong>
      <div style="font-size: 11px; color: #64748b;">Click Print to generate or save as PDF via your browser's print dialog</div>
    </div>
    <button class="btn-print" onclick="window.print()">Print / Save as PDF</button>
  </div>

  <div class="header">
    <h1>Condor Nexus AI — Executive Architecture Dossier</h1>
    <div class="meta">
      Office of the Chief Technology Officer · Series A PRD &amp; Platform Architecture Blueprint · Version 2.4.0
    </div>
    <div class="meta">
      Generated: ${new Date().toUTCString()} · Format: PDF/Print Dossier
    </div>
  </div>

  <pre>${escapedContent}</pre>
</body>
</html>`;
}

export function filterFrontendRoutes(
  routes: NextPageRouteSpec[],
  renderMode: NextPageRouteSpec['renderMode'] | 'All',
  query: string
): NextPageRouteSpec[] {
  const q = query.trim().toLowerCase();
  return routes.filter((r) => {
    if (renderMode !== 'All' && r.renderMode !== renderMode) {
      return false;
    }
    if (q.length > 0) {
      const haystack = `${r.route} ${r.filePath} ${r.authGuard} ${r.primaryLayout} ${r.dataFetching}`.toLowerCase();
      return haystack.includes(q);
    }
    return true;
  });
}

export function filterFrontendComponents(
  components: FrontendComponentSpec[],
  layer: FrontendComponentSpec['layer'] | 'All',
  query: string
): FrontendComponentSpec[] {
  const q = query.trim().toLowerCase();
  return components.filter((c) => {
    if (layer !== 'All' && c.layer !== layer) {
      return false;
    }
    if (q.length > 0) {
      const haystack = `${c.name} ${c.layer} ${c.modulePath} ${c.shadcnDependencies.join(' ')} ${c.a11yAndStates}`.toLowerCase();
      return haystack.includes(q);
    }
    return true;
  });
}

export function buildFrontendArchitectureMarkdown(): string {
  const lines: string[] = [];

  lines.push(`# ${FRONTEND_ARCH_META.title}`);
  lines.push(FRONTEND_ARCH_META.subtitle);
  lines.push(`**Stack:** ${FRONTEND_ARCH_META.stack}`);
  lines.push('');

  lines.push('## 1. App Structure (Next.js 15 App Router)');
  for (const node of FRONTEND_FOLDER_STRUCTURE) {
    lines.push(`- **\`${node.path}\`** (${node.layer}): ${node.purpose} [${node.keyFiles.join(', ')}]`);
  }
  lines.push('');

  lines.push('## 2. Pages & Route Contracts');
  for (const r of NEXT_PAGE_ROUTES) {
    lines.push(
      `- **\`${r.route}\`** (\`${r.filePath}\` · ${r.renderMode}): Guard: ${r.authGuard} | Layout: ${r.primaryLayout} | Data: ${r.dataFetching}`
    );
  }
  lines.push('');

  lines.push('## 3. Layouts & Shell Hierarchy');
  for (const lay of LAYOUT_ARCHITECTURE) {
    lines.push(
      `- **${lay.name}** (\`${lay.filePath}\`): ${lay.slotStructure} | Responsive: ${lay.responsiveBehavior} | Sticky: ${lay.stickyBudget}`
    );
  }
  lines.push('```tsx');
  lines.push(NEXTJS_APP_CONFIG_CODE);
  lines.push('```');
  lines.push('');

  lines.push('## 4. Components & Shadcn/ui Inventory');
  for (const comp of FRONTEND_COMPONENTS) {
    lines.push(
      `- **${comp.name}** (${comp.layer} · \`${comp.modulePath}\`): Deps: [${comp.shadcnDependencies.join(', ') || 'React Hook'}] | A11y: ${comp.a11yAndStates}`
    );
  }
  lines.push('');

  lines.push('## 5. State Management (4-Layer Discipline)');
  for (const st of STATE_MANAGEMENT_LAYERS) {
    lines.push(`### ${st.layer} — ${st.library}`);
    lines.push(`- **Owned State:** ${st.ownedState.join('; ')}`);
    lines.push(`- **Sync:** ${st.persistenceAndSync}`);
    lines.push(`- **Avoided Anti-Pattern:** ${st.antiPatternsAvoided}`);
    lines.push('');
  }
  lines.push('```ts');
  lines.push(STATE_STORE_CODE);
  lines.push('```');
  lines.push('');

  lines.push('## 6. World-Class UX Interface Specifications');
  for (const ux of UX_INTERFACE_SPECS) {
    lines.push(`### ${ux.name} (\`${ux.route}\`)`);
    lines.push(`- **Persona:** ${ux.primaryPersona} | **North Star:** ${ux.northStarMetric}`);
    lines.push(`- **Topology:** ${ux.layoutTopology}`);
    lines.push(`- **Shadcn Primitives:** ${ux.shadcnPrimitives.join(', ')}`);
    lines.push(
      `- **States:** Empty: ${ux.interactionStates.empty} | Loading: ${ux.interactionStates.loading} | Active: ${ux.interactionStates.activeOrStreaming} | Error: ${ux.interactionStates.errorAndRecovery}`
    );
    lines.push(
      `- **Shortcuts:** ${ux.keyboardShortcuts.map((k) => `${k.keys}: ${k.action}`).join(' · ')}`
    );
    lines.push('');
  }

  return lines.join('\n');
}

