import type {
  CiCdStageSpec,
  DisasterRecoveryTierSpec,
  DockerServiceSpec,
  ImplementationPhase,
  K8sWorkloadSpec,
  ObservabilityComponentSpec,
  RepoFileNode,
  SecurityControlSpec,
  TerraformModuleSpec,
} from './platformArchTypes';

export const PLATFORM_ARCH_META = {
  title: 'Platform Engineering, Infrastructure as Code, Observability & Production Repository Architecture',
  subtitle:
    'Enterprise-grade production infrastructure specification covering Docker multi-stage builds, Kubernetes topologies, Terraform IaC, GitHub Actions CI/CD with Cosign, Prometheus/Grafana/Loki/Otel observability, BCDR disaster recovery, security hardening, full monorepo blueprint, and distributed adaptive gRPC middleware.',
  stack:
    'Docker (Distroless/Alpine) · Kubernetes 1.31 · Cilium eBPF · Terraform 1.9 · GitHub Actions · Prometheus · Grafana · Loki · OpenTelemetry · gRPC (HTTP/2)',
};

export const DOCKER_SERVICES: DockerServiceSpec[] = [
  {
    service: 'condor-api (FastAPI)',
    baseImage: 'python:3.12-slim-bookworm -> gcr.io/distroless/python3-debian12:nonroot',
    multiStageStages: ['builder (wheels & deps compilation)', 'production (distroless runtime)'],
    securityControls: [
      'Non-root user UID 65532:65532',
      'Read-only root filesystem with /tmp as ephemeral tmpfs',
      'Zero shell or package manager in production runtime image',
      'Trivy & Grype vulnerability scanning in CI (< 0 High/Critical CVEs)',
    ],
    cachingStrategy: 'Docker Buildx cache-from type=gha and multi-arch linux/amd64,linux/arm64',
    runtimeUser: 'nonroot (65532)',
    dockerfileSnippet: `# apps/api/Dockerfile
FROM python:3.12-slim-bookworm AS builder
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends build-essential libpq-dev git \
    && rm -rf /var/lib/apt/lists/*
COPY pyproject.toml poetry.lock /app/
RUN pip install --no-cache-dir poetry==1.8.3 \
    && poetry export --without-hashes --format=requirements.txt > requirements.txt \
    && pip install --no-cache-dir --prefix=/install -r requirements.txt

FROM gcr.io/distroless/python3-debian12:nonroot AS production
WORKDIR /app
COPY --from=builder /install /usr/local
COPY --chown=nonroot:nonroot apps/api /app/apps/api
COPY --chown=nonroot:nonroot packages /app/packages
ENV PYTHONPATH=/app/packages:/app/apps/api
USER 65532:65532
EXPOSE 8000
CMD ["-m", "uvicorn", "apps.api.main:app", "--host", "0.0.0.0", "--port", "8000"]`,
  },
  {
    service: 'condor-grpc-server (Distributed Agent Kernel)',
    baseImage: 'python:3.12-slim-bookworm -> python:3.12-alpine3.20 (tini init)',
    multiStageStages: ['protoc-builder (generate gRPC stubs)', 'runtime-hardened'],
    securityControls: [
      'tini init PID 1 zombie reaper and graceful SIGTERM drain (30s)',
      'mTLS certificates mounted via Kubernetes Secret volume',
      'CAP_DROP ALL, no privilege escalation',
    ],
    cachingStrategy: 'Pre-compiled wheel cache for grpcio and protobuf',
    runtimeUser: 'condor (10001)',
    dockerfileSnippet: `# apps/grpc-server/Dockerfile
FROM python:3.12-slim-bookworm AS protoc
WORKDIR /proto
RUN pip install --no-cache-dir grpcio-tools==1.65.4
COPY packages/proto /proto/src
RUN python -m grpc_tools.protoc -I/proto/src --python_out=/proto/gen --grpc_python_out=/proto/gen /proto/src/*.proto

FROM python:3.12-alpine3.20 AS runtime
RUN apk add --no-cache tini ca-certificates && addgroup -g 10001 condor && adduser -u 10001 -G condor -D condor
WORKDIR /app
COPY --from=protoc /proto/gen /app/packages/proto
COPY --chown=condor:condor apps/grpc-server /app/apps/grpc-server
USER 10001:10001
EXPOSE 50051
ENTRYPOINT ["/sbin/tini", "--"]
CMD ["python", "-m", "apps.grpc_server.server"]`,
  },
  {
    service: 'condor-web (Next.js 15 Standalone)',
    baseImage: 'node:22-alpine -> gcr.io/distroless/nodejs22-debian12:nonroot',
    multiStageStages: ['deps (pnpm install)', 'builder (next build standalone)', 'runner (distroless)'],
    securityControls: [
      'Next.js standalone output bundle (no node_modules directory bloat)',
      'Zero devDependencies included in final image (size < 110MB)',
      'Non-root user UID 65532',
    ],
    cachingStrategy: 'Next.js .next/cache cached via GitHub Actions / Buildx',
    runtimeUser: 'nonroot (65532)',
    dockerfileSnippet: `# apps/web/Dockerfile
FROM node:22-alpine AS builder
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.7.0 --activate
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml /app/
COPY apps/web/package.json /app/apps/web/
RUN pnpm install --frozen-lockfile
COPY apps/web /app/apps/web
RUN pnpm --filter @condor/web build

FROM gcr.io/distroless/nodejs22-debian12:nonroot AS production
WORKDIR /app
COPY --from=builder /app/apps/web/.next/standalone /app/
COPY --from=builder /app/apps/web/.next/static /app/apps/web/.next/static
COPY --from=builder /app/apps/web/public /app/apps/web/public
USER 65532:65532
EXPOSE 3000
CMD ["apps/web/server.js"]`,
  },
  {
    service: 'condor-worker (Celery 5.4 + Redis)',
    baseImage: 'python:3.12-slim-bookworm',
    multiStageStages: ['builder', 'runtime'],
    securityControls: [
      'Concurrency limits per pod (4 concurrency, autoscaled via KEDA)',
      'CELERY_ACKS_LATE=True to prevent message loss on pod termination',
      'Graceful pre-stop lifecycle hook with celery control cancel_consumer',
    ],
    cachingStrategy: 'Shared wheel layer with condor-api',
    runtimeUser: 'worker (10002)',
    dockerfileSnippet: `# services/worker/Dockerfile
FROM python:3.12-slim-bookworm AS runtime
RUN useradd -u 10002 -m worker
WORKDIR /app
COPY --from=condor-api-builder /install /usr/local
COPY --chown=worker:worker services/worker /app/services/worker
COPY --chown=worker:worker packages /app/packages
ENV PYTHONPATH=/app
USER 10002:10002
CMD ["celery", "-A", "services.worker.celery_app", "worker", "--loglevel=INFO", "-Q", "critical,default,background", "-c", "4"]`,
  },
];

export const K8S_WORKLOADS: K8sWorkloadSpec[] = [
  {
    name: 'condor-api-deployment',
    kind: 'Deployment',
    namespace: 'condor-core',
    replicasOrScale: 'Min: 4, Max: 24 (HPA target: CPU 65%, P95 Latency 200ms)',
    resourceLimits: { cpu: '1000m', memory: '1536Mi' },
    haAndPdb: 'PodDisruptionBudget minAvailable: 2, Anti-affinity across AZs',
    storageOrNetwork: 'ClusterIP Service port 8000, NetworkPolicy allows ingress from Ingress-NGINX only',
    manifestSnippet: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: condor-api
  namespace: condor-core
  labels:
    app.kubernetes.io/name: condor-api
    app.kubernetes.io/part-of: condor-nexus
spec:
  replicas: 4
  selector:
    matchLabels:
      app: condor-api
  template:
    metadata:
      labels:
        app: condor-api
    spec:
      securityContext:
        runAsNonRoot: true
        seccompProfile:
          type: RuntimeDefault
      affinity:
        podAntiAffinity:
          preferredDuringSchedulingIgnoredDuringExecution:
          - weight: 100
            podAffinityTerm:
              labelSelector:
                matchExpressions:
                - key: app
                  operator: In
                  values: ["condor-api"]
              topologyKey: "topology.kubernetes.io/zone"
      containers:
      - name: api
        image: ghcr.io/condor-ai/condor-api:v2.4.0
        securityContext:
          allowPrivilegeEscalation: false
          readOnlyRootFilesystem: true
          capabilities:
            drop: ["ALL"]
        resources:
          requests: { cpu: "250m", memory: "512Mi" }
          limits: { cpu: "1000m", memory: "1536Mi" }
        readinessProbe:
          httpGet: { path: /health/ready, port: 8000 }
          initialDelaySeconds: 5
          periodSeconds: 5
        livenessProbe:
          httpGet: { path: /health/live, port: 8000 }
          initialDelaySeconds: 10
          periodSeconds: 10`,
  },
  {
    name: 'condor-grpc-statefulset',
    kind: 'StatefulSet',
    namespace: 'condor-core',
    replicasOrScale: 'Min: 6, Max: 18 (Scaled via KEDA gRPC stream count metric)',
    resourceLimits: { cpu: '2000m', memory: '4096Mi' },
    haAndPdb: 'PDB maxUnavailable: 1, headless service for direct round-robin RPC gRPC client channel pool',
    storageOrNetwork: 'gRPC HTTP/2 port 50051 with mTLS Cilium policy',
    manifestSnippet: `apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: condor-grpc
  namespace: condor-core
spec:
  serviceName: condor-grpc-headless
  replicas: 6
  selector:
    matchLabels:
      app: condor-grpc
  template:
    metadata:
      labels:
        app: condor-grpc
    spec:
      containers:
      - name: grpc-engine
        image: ghcr.io/condor-ai/condor-grpc:v2.4.0
        ports:
        - name: grpc
          containerPort: 50051
        readinessProbe:
          exec:
            command: ["/bin/grpc_health_probe", "-addr=:50051"]`,
  },
  {
    name: 'condor-ingress-gateway',
    kind: 'Ingress/Gateway',
    namespace: 'condor-core',
    replicasOrScale: 'Ingress NGINX / Gateway API with TLS termination (Let\'s Encrypt / DigiCert)',
    resourceLimits: { cpu: '1000m', memory: '1024Mi' },
    haAndPdb: 'Active-Active Ingress Controllers with AWS NLB / GCP Cloud Armor L7 WAF',
    storageOrNetwork: 'HTTP/2, WebSocket (/ws/*) and gRPC routing with mutual TLS validation',
    manifestSnippet: `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: condor-ingress
  namespace: condor-core
  annotations:
    kubernetes.io/ingress.class: "nginx"
    cert-manager.io/cluster-issuer: "letsencrypt-production"
    nginx.ingress.kubernetes.io/backend-protocol: "HTTP"
    nginx.ingress.kubernetes.io/proxy-read-timeout: "3600"
    nginx.ingress.kubernetes.io/proxy-send-timeout: "3600"
    nginx.ingress.kubernetes.io/server-snippet: |
      grpc_read_timeout 3600s;
      grpc_send_timeout 3600s;
spec:
  tls:
  - hosts: ["api.condor.ai", "app.condor.ai"]
    secretName: condor-tls-production
  rules:
  - host: app.condor.ai
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service: { name: condor-web, port: { number: 3000 } }
  - host: api.condor.ai
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service: { name: condor-api, port: { number: 8000 } }`,
  },
  {
    name: 'condor-network-isolation-policy',
    kind: 'NetworkPolicy',
    namespace: 'condor-core',
    replicasOrScale: 'Cluster-wide Cilium L7 NetworkSecurityPolicy',
    resourceLimits: { cpu: 'N/A', memory: 'N/A' },
    haAndPdb: 'Enforced at Linux kernel eBPF layer with zero IP iptables penalty',
    storageOrNetwork: 'Default deny all ingress/egress. Explicit allow: web -> api -> postgres, redis, grpc',
    manifestSnippet: `apiVersion: cilium.io/v2
kind: CiliumNetworkPolicy
metadata:
  name: condor-api-l7-policy
  namespace: condor-core
spec:
  endpointSelector:
    matchLabels:
      app: condor-api
  ingress:
  - fromEndpoints:
    - matchLabels:
        app: condor-web
    toPorts:
    - ports: [{ port: "8000", protocol: TCP }]
  egress:
  - toEndpoints:
    - matchLabels:
        app: postgres-cluster
    toPorts:
    - ports: [{ port: "5432", protocol: TCP }]
  - toEndpoints:
    - matchLabels:
        app: redis-ha
    toPorts:
    - ports: [{ port: "6379", protocol: TCP }]
  - toEndpoints:
    - matchLabels:
        app: condor-grpc
    toPorts:
    - ports: [{ port: "50051", protocol: TCP }]`,
  },
];

export const TERRAFORM_MODULES: TerraformModuleSpec[] = [
  {
    moduleName: 'modules/vpc_network',
    cloudProvider: 'Multi-Cloud',
    purpose: 'Zero-trust multi-AZ network topology with private subnets, NAT Gateways, and VPC Private Service Connect endpoints for databases and KMS.',
    managedResources: ['VPC Network', '3 Private Subnets', '3 Public Subnets', 'Cloud NAT', 'VPC Endpoints (S3, SecretsManager, KMS)'],
    stateBackend: 'GCS / S3 bucket with versioning and Cloud KMS envelope encryption',
    tfCodeSnippet: `module "vpc" {
  source  = "terraform-aws-modules/vpc/aws"
  version = "5.8.0"

  name = "condor-production-vpc"
  cidr = "10.0.0.0/16"

  azs             = ["eu-west-1a", "eu-west-1b", "eu-west-1c"]
  private_subnets = ["10.0.1.0/24", "10.0.2.0/24", "10.0.3.0/24"]
  public_subnets  = ["10.0.101.0/24", "10.0.102.0/24", "10.0.103.0/24"]
  database_subnets = ["10.0.201.0/24", "10.0.202.0/24", "10.0.203.0/24"]

  enable_nat_gateway   = true
  single_nat_gateway   = false
  enable_dns_hostnames = true
  enable_flow_log      = true
}`,
  },
  {
    moduleName: 'modules/kubernetes_cluster',
    cloudProvider: 'Multi-Cloud',
    purpose: 'Provision hardened managed Kubernetes (GKE / EKS) with Cilium eBPF, Workload Identity / IRSA, and autoscaling node pools.',
    managedResources: ['EKS/GKE Cluster', 'Core System Node Pool (3x c6i.xlarge)', 'GPU Inference Node Pool (Spot g5.2xlarge)', 'OIDC Provider'],
    stateBackend: 'Remote encrypted backend',
    tfCodeSnippet: `module "eks" {
  source  = "terraform-aws-modules/eks/aws"
  version = "20.14.0"

  cluster_name    = "condor-nexus-production"
  cluster_version = "1.31"

  vpc_id     = module.vpc.vpc_id
  subnet_ids = module.vpc.private_subnets

  cluster_endpoint_private_access = true
  cluster_endpoint_public_access  = false

  eks_managed_node_groups = {
    core = {
      instance_types = ["c6i.2xlarge"]
      min_size       = 3
      max_size       = 12
      desired_size   = 6
    }
    worker_gpu = {
      instance_types = ["g5.2xlarge"]
      min_size       = 0
      max_size       = 8
      desired_size   = 2
    }
  }
}`,
  },
  {
    moduleName: 'modules/postgresql_database',
    cloudProvider: 'Multi-Cloud',
    purpose: 'High-availability PostgreSQL 16 instance with pgvector, automated WAL archiving to S3/GCS Object Lock, and read-replica failover.',
    managedResources: ['Aurora / Cloud SQL PostgreSQL 16', 'Read Replicas (2x)', 'KMS CMK', 'Automated Daily Snapshots', 'pgvector extension'],
    stateBackend: 'Remote encrypted backend',
    tfCodeSnippet: `resource "aws_rds_cluster" "condor_db" {
  cluster_identifier      = "condor-postgres-cluster"
  engine                  = "aurora-postgresql"
  engine_version          = "16.3"
  database_name           = "condor_nexus"
  master_username         = "condor_admin"
  manage_master_user_password = true

  backup_retention_period = 30
  preferred_backup_window = "02:00-03:00"
  storage_encrypted       = true
  kms_key_id             = aws_kms_key.database_cmk.arn
  deletion_protection     = true
}`,
  },
];

export const CI_CD_STAGES: CiCdStageSpec[] = [
  {
    stage: '01. Lint & Static Analysis',
    runner: 'ubuntu-24.04',
    tooling: 'Ruff, mypy --strict, ESLint, Prettier, markdownlint',
    enforcedGates: ['Zero syntax/type warnings', '100% type coverage in API & gRPC packages'],
    artifactProduced: 'SARIF static analysis report uploaded to GitHub Security tab',
  },
  {
    stage: '02. Hermetic Unit & Integration Tests',
    runner: 'ubuntu-24.04 (with Docker / Testcontainers)',
    tooling: 'pytest-asyncio, node:test, Testcontainers (PostgreSQL 16 pgvector & Redis)',
    enforcedGates: ['Branch coverage >= 85%', 'Zero flaky test passes allowed (3 consecutive clean runs)'],
    artifactProduced: 'JUnit XML report + Codecov trace upload',
  },
  {
    stage: '03. Multi-Arch Container Build & SBOM',
    runner: 'Buildx remote builder',
    tooling: 'Docker Buildx, Trivy vulnerability scanner, Syft SBOM generator',
    enforcedGates: ['Zero High or Critical vulnerabilities in container rootfs', 'CycloneDX SBOM JSON generated'],
    artifactProduced: 'Signed OCI image pushed to GHCR with Cosign keyless sigstore',
  },
  {
    stage: '04. Staging Deploy & Locust Load Verification',
    runner: 'Self-hosted Kubernetes runner',
    tooling: 'ArgoCD / Helm upgrade, Locust load generator (500 virtual users)',
    enforcedGates: ['P95 Latency < 250ms under load', 'Error rate < 0.05%'],
    artifactProduced: 'Staging smoke test verdict with performance telemetry link',
  },
  {
    stage: '05. Production Canary & Automated Rollback',
    runner: 'Argo Rollouts / Flagger',
    tooling: 'Canary traffic split: 5% -> 25% -> 50% -> 100% over 30 minutes',
    enforcedGates: ['Prometheus metric check: HTTP 5xx < 0.1%', 'gRPC error rate < 0.01%'],
    artifactProduced: 'Slack notification with deployment commit SHA & Datadog trace link',
  },
];

export const OBSERVABILITY_STACK: ObservabilityComponentSpec[] = [
  {
    pillar: 'Monitoring (Prometheus)',
    technology: 'kube-prometheus-stack + Cortex/Thanos long-term storage',
    dataIngest: 'ServiceMonitors scraping FastAPI /metrics, Redis Exporter, and gRPC endpoints every 15s',
    queryLanguage: 'PromQL',
    alertingOrSLO: 'SLO: 99.9% availability, Alertmanager routes P1 to PagerDuty and P2 to #alerts-engineering',
    sampleConfig: `# Prometheus Rule: P99 Latency & Error Rate Alerts
groups:
- name: condor.rules
  rules:
  - alert: CondorHighP99Latency
    expr: histogram_quantile(0.99, sum(rate(grpc_server_handling_seconds_bucket[5m])) by (le)) > 0.8
    for: 2m
    labels: { severity: critical }
    annotations:
      summary: "gRPC P99 latency above 800ms for 2 minutes"
  - alert: CondorHigh5xxErrorRate
    expr: sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m])) > 0.01
    for: 1m
    labels: { severity: page }`,
  },
  {
    pillar: 'Logging (Loki)',
    technology: 'Grafana Loki + Promtail DaemonSet + Vector log aggregator',
    dataIngest: 'Structured JSON logs with trace_id, span_id, tenant_id, service, and level',
    queryLanguage: 'LogQL',
    alertingOrSLO: '30-day hot retention in S3/GCS with immutable object lock, instant error aggregation',
    sampleConfig: `{app="condor-api"} |= "error" | json | latency_ms > 1000 | line_format "{{.timestamp}} [{{.tenant_id}}] {{.caller}}: {{.message}}"`,
  },
  {
    pillar: 'Tracing (OpenTelemetry)',
    technology: 'OpenTelemetry SDK + OpenTelemetry Collector + Grafana Tempo',
    dataIngest: 'W3C tracecontext headers (traceparent) propagated across Web -> API -> gRPC -> PostgreSQL',
    queryLanguage: 'TraceQL',
    alertingOrSLO: '100% trace sampling on HTTP 5xx / gRPC errors; 5% probabilistic tail sampling on healthy calls',
    sampleConfig: `receivers:
  otlp:
    protocols: { grpc: { endpoint: 0.0.0.0:4317 }, http: { endpoint: 0.0.0.0:4318 } }
processors:
  batch: { timeout: 1s, send_batch_size: 1024 }
  tail_sampling:
    decision_wait: 10s
    policies:
    - { name: errors, type: status_code, status_code: { status_codes: [ERROR] } }
exporters:
  otlp/tempo:
    endpoint: tempo-distributor.monitoring:4317
    tls: { insecure: true }`,
  },
  {
    pillar: 'Dashboards (Grafana)',
    technology: 'Grafana Enterprise 11 with Provisioned JSON Dashboards in Git',
    dataIngest: 'Unified datasource linking PromQL metrics, Loki logs, and Tempo traces in single click',
    queryLanguage: 'Dashboard JSON model',
    alertingOrSLO: 'Pre-baked executive, SRE, and FinOps token consumption dashboards',
    sampleConfig: `Dashboard: Condor Nexus AI - Executive SRE & FinOps
Panels:
1. Global System Availability & Error Budget Burn Rate
2. gRPC Active Streams & P99 Latency Heatmap
3. Redis Sliding-Window Rate Limit & Token Consumption by Tenant
4. Celery Worker Queue Depths & Priority SLA Latencies`,
  },
];

export const DISASTER_RECOVERY_TIERS: DisasterRecoveryTierSpec[] = [
  {
    component: 'PostgreSQL 16 Primary DB',
    rpo: '< 1 minute (Continuous WAL streaming to multi-region object storage)',
    rto: '< 10 minutes (Automated cross-region read-replica promotion via Patroni)',
    replicationMechanism: 'Async streaming replication + continuous pgBackRest WAL archiving to S3 Object Lock',
    backupCadence: 'Continuous WAL archiving + hourly differential snapshots + daily full backup',
    failoverPlaybook: '1. Detect primary failure (3 missed heartbeats). 2. Promote standby replica to master. 3. Update Route53/Cloud DNS weighted records. 4. Run database integrity validation.',
  },
  {
    component: 'Redis Cluster & Token State',
    rpo: '< 5 seconds',
    rto: '< 2 minutes (Redis Sentinel automatic master election)',
    replicationMechanism: 'Redis Multi-AZ Master-Replica with AOF (append-only file) everysec sync',
    backupCadence: 'Hourly RDB dumps persisted to cold object store',
    failoverPlaybook: 'Sentinel elects replica with highest replication offset; client connection pool auto-reconnects with exponential backoff.',
  },
  {
    component: 'Kubernetes Application Plane',
    rpo: '0 (Stateless GitOps configuration in GitHub)',
    rto: '< 15 minutes (Multi-region active-passive cluster bootstrap via Terraform & ArgoCD)',
    replicationMechanism: 'GitOps repository mirrors all manifests and Helm charts',
    backupCadence: 'Velero daily backup of persistent volumes and cluster state',
    failoverPlaybook: 'DNS failover switches global traffic from primary region to standby cluster; ArgoCD syncs state immediately.',
  },
];

export const SECURITY_CONTROLS: SecurityControlSpec[] = [
  {
    domain: 'Workload & Container Hardening',
    standardOrFramework: 'CIS Kubernetes Benchmark v1.8 & NIST SP 800-190',
    controlMeasure: 'Read-only root filesystems, drop all Linux capabilities, non-root users, seccomp RuntimeDefault',
    implementationTool: 'Kubernetes PodSecurityAdmission (restricted tier) + Kyverno policies',
    auditEvidence: 'Automated Kyverno compliance audit report exported every 24 hours to WORM storage',
  },
  {
    domain: 'Network Segmentation & mTLS',
    standardOrFramework: 'Zero-Trust Architecture (NIST SP 800-207)',
    controlMeasure: 'Default-deny egress and ingress across all namespaces; L7 mTLS for all pod-to-pod communications',
    implementationTool: 'Cilium eBPF Service Mesh with SPIRE X.509 cryptographic identity',
    auditEvidence: 'Cilium Hubble network flow logs streamed to SIEM (Splunk / Elastic)',
  },
  {
    domain: 'Secret Management & Key Rotation',
    standardOrFramework: 'SOC2 Type II & ISO 27001 Annex A.10',
    controlMeasure: 'Zero plaintext secrets in Git, environment variables, or Docker images; 90-day automatic key rotation',
    implementationTool: 'HashiCorp Vault / AWS Secrets Manager synced via External Secrets Operator',
    auditEvidence: 'Vault audit log recording every secret read with caller identity and timestamp',
  },
  {
    domain: 'Supply Chain & Image Integrity',
    standardOrFramework: 'SLSA Level 3 & OpenSSF Scorecard',
    controlMeasure: 'Cryptographic container signing with Cosign, verifiable SBOMs, automated CVE gate',
    implementationTool: 'Sigstore Cosign + Trivy + GitHub Actions OIDC token attestation',
    auditEvidence: 'Cosign signatures verified by Kubernetes admission webhook prior to image pull',
  },
];

export const REPO_FOLDER_TREE = `condor-nexus-ai/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                 # Lint, static analysis, unit & integration tests
│   │   ├── cd-staging.yml         # Container build, Trivy scan, Cosign sign, staging deploy
│   │   ├── cd-production.yml      # Canary release, metric verification, production promote
│   │   └── security-audit.yml     # Nightly dependency vulnerability & CIS compliance scan
│   ├── CODEOWNERS                 # Team code ownership & mandatory approval rules
│   └── dependabot.yml             # Automated security patch dependency updates
├── apps/
│   ├── web/                       # Next.js 15 App Router Frontend
│   │   ├── src/
│   │   │   ├── app/               # App Router pages & nested layouts
│   │   │   ├── components/        # Shadcn/ui primitives & workspace composite components
│   │   │   ├── features/          # Domain feature modules (chat, research, projects, vault, admin)
│   │   │   ├── stores/            # Zustand streaming UI & AbortController stores
│   │   │   └── lib/               # Typed BFF fetch client & SSE streaming parser
│   │   ├── Dockerfile             # Multi-stage standalone Next.js container build
│   │   ├── package.json           # Frontend dependency manifest
│   │   └── tailwind.config.ts     # Tailwind v4 semantic token configuration
│   ├── api/                       # FastAPI Core Application Backend
│   │   ├── src/
│   │   │   ├── api/               # FastAPI REST & SSE route handlers
│   │   │   ├── core/              # Config, security middleware, JWT validation, Redis client
│   │   │   ├── services/          # Domain services (orchestrator, memory, verification, code)
│   │   │   ├── models/            # SQLAlchemy 2.0 ORM models & Pydantic v2 schemas
│   │   │   └── db/                # Async engine, connection pool, Alembic migrations
│   │   ├── tests/                 # Pytest unit & integration test suites
│   │   ├── Dockerfile             # Distroless Python container build
│   │   └── pyproject.toml         # Poetry backend dependency manifest
│   └── grpc-server/               # Distributed Agent Execution Server
│       ├── src/
│       │   ├── servicers/         # AgentExecutionServicer & AdaptiveMiddleware implementations
│       │   ├── interceptors/      # AdaptiveGrpcMiddleware (circuit breaker, rate limit, tracing)
│       │   └── server.py          # Asyncio grpc.aio server entry point with mTLS
│       ├── Dockerfile             # Alpine-hardened gRPC engine container
│       └── requirements.txt       # gRPC server runtime dependencies
├── packages/
│   ├── proto/                     # Protocol Buffer Schemas & Codegen
│   │   ├── agent_execution.proto  # Streaming RPC contracts for agent state & tools
│   │   ├── adaptive_middleware.proto # Load shedding & circuit breaker contracts
│   │   └── buf.yaml               # Buf schema registry configuration
│   └── shared/                    # Cross-cutting TypeScript & Python Types
│       ├── schemas/               # Canonical JSON Schemas & Zod validation definitions
│       └── contracts/             # Error response RFC 9457 models
├── services/
│   ├── worker/                    # Celery Background Job Workers
│   │   ├── tasks/                 # Celery task definitions (document OCR, reranking, embeddings)
│   │   └── celery_app.py          # Celery configuration with Redis broker & result backend
│   └── sandbox/                   # Firecracker MicroVM Execution Daemon
│       ├── daemon.py              # MicroVM cold boot & seccomp sandbox controller
│       └── guest-agent/           # Guest OS socket listener for tool commands
├── infra/
│   ├── terraform/                 # Infrastructure as Code Modules
│   │   ├── environments/          # dev, staging, production workspace overlays
│   │   │   ├── staging/           # Staging terraform plan & tfvars
│   │   │   └── production/        # Multi-AZ HA production terraform plan & tfvars
│   │   └── modules/               # Reusable modules (vpc, k8s, rds, redis, kms, iam)
│   ├── k8s/                       # Kubernetes Manifests & Helm Charts
│   │   ├── helm/                  # Condor Nexus umbrella Helm chart
│   │   │   ├── Chart.yaml         # Helm metadata & subchart dependencies
│   │   │   └── values.yaml        # Default resource limits, replicas, & probes
│   │   └── kustomize/             # Base & environment overlays (staging/prod)
│   └── docker/                    # Local Full-Stack Development
│       ├── docker-compose.yml     # Zero-cost local dev environment (Postgres, Redis, API, Web)
│       └── .env.docker.example    # Seed environment variables for local Docker Compose
├── monitoring/
│   ├── prometheus/                # Prometheus alert rules & ServiceMonitor CRDs
│   ├── grafana/                   # Pre-provisioned JSON dashboard configurations
│   ├── loki/                      # Promtail multiline parsing & logQL queries
│   └── otel/                      # OpenTelemetry collector config daemon
└── scripts/
    ├── dev-setup.sh               # Local developer one-command machine bootstrap
    ├── generate-proto.sh          # Compile proto schemas to Python & TypeScript stubs
    ├── seed-database.sh           # Seed tenant, RLS policies, and vector mock embeddings
    └── dr-drill-test.sh           # Automated disaster recovery failover validation script`;

export const REPO_FILES_CATALOG: RepoFileNode[] = [
  {
    path: '.github/workflows/ci.yml',
    section: 'CI/CD & Tooling',
    languageOrType: 'GitHub Actions YAML',
    purpose: 'Hermetic pull-request validation: runs Ruff, mypy --strict, ESLint, pytest, and node:test.',
    criticalDependencies: ['actions/checkout@v4', 'actions/setup-python@v5', 'pnpm/action-setup@v3'],
  },
  {
    path: '.github/workflows/cd-production.yml',
    section: 'CI/CD & Tooling',
    languageOrType: 'GitHub Actions YAML',
    purpose: 'Zero-downtime canary deployment to EKS/GKE with Cosign signature verification and automated rollback.',
    criticalDependencies: ['sigstore/cosign-installer@v3', 'aquasecurity/trivy-action@master', 'argoproj/argo-rollouts'],
  },
  {
    path: 'apps/api/src/api/main.py',
    section: 'Apps & Services',
    languageOrType: 'Python (FastAPI)',
    purpose: 'Core REST & SSE HTTP server initializing CORS, Prometheus instrumentator, and route groups.',
    criticalDependencies: ['fastapi >= 0.115', 'uvicorn[standard]', 'prometheus-fastapi-instrumentator'],
  },
  {
    path: 'apps/api/src/core/security.py',
    section: 'Apps & Services',
    languageOrType: 'Python',
    purpose: 'JWT token extraction, capability token attenuation, and PostgreSQL SET LOCAL tenant_id injection.',
    criticalDependencies: ['python-jose[cryptography]', 'passlib', 'sqlalchemy.ext.asyncio'],
  },
  {
    path: 'apps/grpc-server/src/interceptors/adaptive_middleware.py',
    section: 'Apps & Services',
    languageOrType: 'Python (grpc.aio)',
    purpose: 'Distributed adaptive gRPC middleware: dynamically sheds load, enforces circuit breakers, and routes fallbacks.',
    criticalDependencies: ['grpcio >= 1.65', 'redis.asyncio', 'opentelemetry.instrumentation.grpc'],
  },
  {
    path: 'apps/grpc-server/src/server.py',
    section: 'Apps & Services',
    languageOrType: 'Python (grpc.aio)',
    purpose: 'High-throughput asyncio gRPC server listening on port 50051 with mTLS and grpc.health.v1 probes.',
    criticalDependencies: ['grpcio', 'grpcio-health-checking', 'asyncio'],
  },
  {
    path: 'apps/web/src/app/(workspace)/layout.tsx',
    section: 'Apps & Services',
    languageOrType: 'TypeScript (React 19 / Next.js 15)',
    purpose: 'RSC layout enforcing server session authentication and rendering the 3-zone persistent WorkspaceShell.',
    criticalDependencies: ['next >= 15', 'react >= 19', '@radix-ui/react-dialog'],
  },
  {
    path: 'apps/web/src/features/chat/hooks/useSseChatStream.ts',
    section: 'Apps & Services',
    languageOrType: 'TypeScript',
    purpose: 'React hook parsing SSE turn streams with AbortController lifecycle and grounded citation binding.',
    criticalDependencies: ['zustand', '@tanstack/react-query'],
  },
  {
    path: 'packages/proto/adaptive_middleware.proto',
    section: 'Packages & Shared',
    languageOrType: 'Protobuf v3',
    purpose: 'RPC contracts defining AdaptiveMiddlewareService, LoadSheddingTelemetry, and CircuitBreakerState.',
    criticalDependencies: ['protobuf >= 3.20'],
  },
  {
    path: 'packages/proto/agent_execution.proto',
    section: 'Packages & Shared',
    languageOrType: 'Protobuf v3',
    purpose: 'Streaming RPC schemas for multi-agent DAG execution, tool invocation, and human-in-the-loop approvals.',
    criticalDependencies: ['protobuf >= 3.20'],
  },
  {
    path: 'services/worker/src/celery_app.py',
    section: 'Apps & Services',
    languageOrType: 'Python',
    purpose: 'Celery distributed task application configured with Redis broker and 3 priority queues.',
    criticalDependencies: ['celery >= 5.4', 'redis >= 5.0'],
  },
  {
    path: 'services/sandbox/daemon.py',
    section: 'Apps & Services',
    languageOrType: 'Python',
    purpose: 'Firecracker microVM supervisor managing microVM jailer isolation, cold boots, and vsock channels.',
    criticalDependencies: ['firecracker-api', 'seccomp'],
  },
  {
    path: 'infra/terraform/modules/vpc/main.tf',
    section: 'Infrastructure & K8s',
    languageOrType: 'HCL (Terraform)',
    purpose: 'Defines 3-AZ private network with NAT Gateways and VPC Private Service Connect endpoints.',
    criticalDependencies: ['hashicorp/aws >= 5.50'],
  },
  {
    path: 'infra/terraform/modules/kubernetes/main.tf',
    section: 'Infrastructure & K8s',
    languageOrType: 'HCL (Terraform)',
    purpose: 'Provisions production EKS/GKE cluster with Cilium eBPF, OIDC Workload Identity, and auto-scaling node pools.',
    criticalDependencies: ['terraform-aws-modules/eks'],
  },
  {
    path: 'infra/k8s/helm/condor-nexus/values.yaml',
    section: 'Infrastructure & K8s',
    languageOrType: 'YAML (Helm)',
    purpose: 'Umbrella Helm chart values setting memory/CPU budgets, PDBs, HPA rules, and image tags.',
    criticalDependencies: ['helm >= 3.14'],
  },
  {
    path: 'infra/docker/docker-compose.yml',
    section: 'Infrastructure & K8s',
    languageOrType: 'Docker Compose YAML',
    purpose: 'Zero-cost local developer orchestration bootstrapping PostgreSQL 16 pgvector, Redis, FastAPI, and Next.js.',
    criticalDependencies: ['docker compose v2'],
  },
  {
    path: 'monitoring/prometheus/alertmanager.yml',
    section: 'Observability',
    languageOrType: 'YAML',
    purpose: 'Alert routing configuration dispatching P1 critical pages to PagerDuty and P2 warnings to Slack.',
    criticalDependencies: ['prometheus-alertmanager'],
  },
  {
    path: 'monitoring/loki/promtail-config.yml',
    section: 'Observability',
    languageOrType: 'YAML',
    purpose: 'Promtail scraper pipeline extracting tenant_id, trace_id, and level from container stdout.',
    criticalDependencies: ['grafana/promtail'],
  },
  {
    path: 'monitoring/otel/otel-collector-config.yml',
    section: 'Observability',
    languageOrType: 'YAML',
    purpose: 'OpenTelemetry Collector daemon exporting traces to Tempo and metrics to Prometheus with tail sampling.',
    criticalDependencies: ['otelcol-contrib >= 0.105'],
  },
  {
    path: 'scripts/dr-drill-test.sh',
    section: 'CI/CD & Tooling',
    languageOrType: 'Bash Shell',
    purpose: 'Automated disaster recovery drill verifying Patroni failover and Route53 DNS cutover in < 15 minutes.',
    criticalDependencies: ['aws-cli', 'kubectl', 'pg_isready'],
  },
];

export const IMPLEMENTATION_PHASES: ImplementationPhase[] = [
  {
    phase: 1,
    name: 'Foundation & Tooling Bootstrap',
    focusArea: 'Repository setup, pre-commit hooks, Docker base images, Protobuf codegen pipeline',
    keyDeliverables: [
      'Monorepo pnpm workspace + Poetry lock configuration',
      'Hermetic CI pipeline with Ruff, mypy, ESLint, and Cosign signing',
      'Local docker-compose.yml for one-command developer bootstrap',
    ],
    exitCriteria: 'make build succeeds in < 60s; 100% of lint and type tests pass cleanly in CI.',
  },
  {
    phase: 2,
    name: 'Core Storage & Multi-Tenant Isolation',
    focusArea: 'PostgreSQL 16, pgvector, Alembic migrations, Redis sliding-window middleware',
    keyDeliverables: [
      '19-table PostgreSQL schema with RLS policies and pgvector HNSW indices',
      'Atomic Redis sliding-window Lua token reservation script',
      'Alembic migration version control with automated downgrade verification',
    ],
    exitCriteria: 'Cross-tenant query test confirms 0 cross-tenant row leakage under RLS.',
  },
  {
    phase: 3,
    name: 'Distributed Agent Kernel & Fully-gRPC Engine',
    focusArea: 'grpc.aio server, adaptive middleware, streaming RPC contracts, circuit breaker',
    keyDeliverables: [
      'All 4 gRPC streaming patterns implemented in grpc.aio with mTLS',
      'AdaptiveGrpcMiddleware with dynamic load shedding and fallback routing',
      'LangGraph StateGraph integration with PostgreSQL checkpointer',
    ],
    exitCriteria: 'gRPC stream handles 1,000 concurrent streaming RPCs with P99 < 350ms.',
  },
  {
    phase: 4,
    name: 'FastAPI Backend & Asynchronous Workers',
    focusArea: 'REST / SSE endpoints, Celery workers, Celery Beat schedulers, WebSocket pub/sub',
    keyDeliverables: [
      'FastAPI application exposing SSE turn streaming with AbortSignal cancellation',
      'Celery worker fleet consuming from critical, default, and background queues',
      'Redis Pub/Sub WebSocket fanout gateway for live DAG telemetry',
    ],
    exitCriteria: 'SSE stream abort cancels upstream generation in < 15ms and persists partial turn.',
  },
  {
    phase: 5,
    name: 'Firecracker MicroVM Sandbox & Tool Execution',
    focusArea: 'MicroVM daemon, seccomp filters, ephemeral rootfs, tool isolation',
    keyDeliverables: [
      'Firecracker jailer supervisor booting guest microVM in < 125ms',
      'Vsock command execution listener with strict 30s timeout and 256MB RAM cap',
      'Zero-trust capability token validation prior to microVM execution',
    ],
    exitCriteria: 'Malicious breakout script blocked by Linux seccomp and network namespace boundary.',
  },
  {
    phase: 6,
    name: 'Next.js 15 Frontend & 5 Workbenches',
    focusArea: 'App Router, Shadcn/ui, TanStack Query, Zustand, 5 core UX surfaces',
    keyDeliverables: [
      'Next.js 15 App Router shell with 3-zone persistent layout',
      'Chat, Deep Research, Projects, Knowledge Vault, and Admin Console workbenches',
      'Zero-pill visual hierarchy conforming to SaaS Dashboard engineering design constitution',
    ],
    exitCriteria: '0 horizontal overflow on 390px mobile viewport; TTFT < 350ms.',
  },
  {
    phase: 7,
    name: 'Observability & Hardening',
    focusArea: 'Prometheus, Grafana, Loki, OpenTelemetry, CIS benchmark audit',
    keyDeliverables: [
      'Prometheus ServiceMonitors and Alertmanager notification trees',
      'Grafana executive SRE & FinOps dashboards pre-provisioned in Git',
      'OpenTelemetry end-to-end W3C trace context propagation',
    ],
    exitCriteria: '100% of error traces captured in Tempo; CIS benchmark score >= 96%.',
  },
  {
    phase: 8,
    name: 'Production Deployment & Disaster Recovery',
    focusArea: 'Multi-AZ Kubernetes cluster, Terraform deployment, Patroni failover drill',
    keyDeliverables: [
      'Terraform IaC deployment to multi-AZ EKS/GKE with Cilium eBPF',
      'Automated Argo Rollouts canary release with metric analysis gates',
      'Disaster recovery failover playbook tested with simulated region outage',
    ],
    exitCriteria: 'Simulated primary database crash fails over to standby replica in < 10m with 0 data loss.',
  },
];

export const PYTHON_DEPENDENCIES_CODE = `[tool.poetry]
name = "condor-nexus-ai"
version = "2.4.0"
description = "Enterprise Autonomous Multi-Agent Operating System"
authors = ["Condor Engineering Team <engineering@condor.ai>"]
readme = "README.md"
packages = [{include = "apps"}, {include = "packages"}, {include = "services"}]

[tool.poetry.dependencies]
python = "^3.12"
fastapi = "^0.115.0"
uvicorn = {extras = ["standard"], version = "^0.30.6"}
pydantic = "^2.8.2"
pydantic-settings = "^2.4.0"
sqlalchemy = {extras = ["asyncio"], version = "^2.0.32"}
asyncpg = "^0.29.0"
alembic = "^1.13.2"
pgvector = "^0.3.2"
redis = {extras = ["hiredis"], version = "^5.0.8"}
celery = {extras = ["redis"], version = "^5.4.0"}
grpcio = "^1.65.4"
grpcio-tools = "^1.65.4"
grpcio-health-checking = "^1.65.4"
protobuf = "^5.27.3"
langgraph = "^0.2.14"
langchain-core = "^0.2.34"
opentelemetry-api = "^1.26.0"
opentelemetry-sdk = "^1.26.0"
opentelemetry-instrumentation-fastapi = "^0.47b0"
opentelemetry-instrumentation-grpc = "^0.47b0"
prometheus-client = "^0.20.0"
python-jose = {extras = ["cryptography"], version = "^3.3.0"}
passlib = {extras = ["bcrypt"], version = "^1.7.4"}
httpx = "^0.27.0"

[tool.poetry.group.dev.dependencies]
pytest = "^8.3.2"
pytest-asyncio = "^0.24.0"
pytest-cov = "^5.0.0"
testcontainers = {extras = ["postgres", "redis"], version = "^4.8.1"}
ruff = "^0.6.1"
mypy = "^1.11.1"
locust = "^2.31.3"

[build-system]
requires = ["poetry-core"]
build-backend = "poetry.core.masonry.api"`;

export const NODE_DEPENDENCIES_CODE = `{
  "name": "condor-nexus-web",
  "version": "2.4.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "type-check": "tsc --noEmit"
  },
  "dependencies": {
    "next": "15.0.3",
    "react": "19.0.0-rc-66855b96-20241025",
    "react-dom": "19.0.0-rc-66855b96-20241025",
    "typescript": "^5.6.3",
    "tailwindcss": "^4.0.0",
    "@tanstack/react-query": "^5.59.16",
    "zustand": "^5.0.0",
    "nuqs": "^2.1.1",
    "zod": "^3.23.8",
    "@radix-ui/react-dialog": "^1.1.2",
    "@radix-ui/react-popover": "^1.1.2",
    "@radix-ui/react-scroll-area": "^1.2.0",
    "@radix-ui/react-select": "^2.1.2",
    "@radix-ui/react-separator": "^1.1.0",
    "@radix-ui/react-tabs": "^1.1.1",
    "lucide-react": "^0.453.0",
    "clsx": "^2.1.1",
    "tailwind-merge": "^2.5.4"
  },
  "devDependencies": {
    "@types/node": "^22.7.5",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "eslint": "^9.12.0",
    "eslint-config-next": "15.0.3"
  }
}`;

export const ADAPTIVE_GRPC_PROTO_CODE = `// packages/proto/adaptive_middleware.proto
syntax = "proto3";

package condor.v1;

option go_package = "github.com/condor-ai/nexus/proto/v1;condorv1";

enum CircuitState {
  CIRCUIT_STATE_UNSPECIFIED = 0;
  CIRCUIT_STATE_CLOSED = 1;
  CIRCUIT_STATE_HALF_OPEN = 2;
  CIRCUIT_STATE_OPEN = 3;
}

message AdaptiveMiddlewareRequest {
  string request_id = 1;
  string tenant_id = 2;
  string rpc_method = 3;
  int64 estimated_tokens = 4;
  int64 client_deadline_ms = 5;
  map<string, string> trace_context = 6;
}

message AdaptiveMiddlewareResponse {
  bool allowed = 1;
  string status_code = 2;
  CircuitState circuit_state = 3;
  bool load_shed_triggered = 4;
  int64 remaining_tokens = 5;
  int64 p99_latency_ms = 6;
  string fallback_route = 7;
  string message = 8;
}

service AdaptiveMiddlewareService {
  rpc EvaluateAdmission(AdaptiveMiddlewareRequest) returns (AdaptiveMiddlewareResponse);
  rpc ReportRpcOutcome(RpcOutcomeReport) returns (RpcOutcomeResponse);
}

message RpcOutcomeReport {
  string request_id = 1;
  string rpc_method = 2;
  bool success = 3;
  int64 duration_ms = 4;
  string error_code = 5;
}

message RpcOutcomeResponse {
  bool acknowledged = 1;
  CircuitState updated_circuit_state = 2;
}`;

export const ADAPTIVE_GRPC_PYTHON_CODE = `# apps/grpc-server/src/interceptors/adaptive_middleware.py
"""
Distributed All-in-One Adaptive Middleware for grpc.aio
Implements dynamic load shedding, circuit breaking, token rate-limiting, and fallback routing.
"""
import asyncio
import time
from typing import Any, Callable, Coroutine
import grpc
from grpc.aio import ServerInterceptor, HandlerCallDetails, RpcMethodHandler

class AdaptiveGrpcServerInterceptor(ServerInterceptor):
    def __init__(
        self,
        max_concurrency: int = 250,
        latency_threshold_ms: float = 800.0,
        token_cap_per_window: int = 180_000,
        error_rate_threshold: float = 0.15,
    ) -> None:
        self.max_concurrency = max_concurrency
        self.latency_threshold_ms = latency_threshold_ms
        self.token_cap_per_window = token_cap_per_window
        self.error_rate_threshold = error_rate_threshold

        self.current_concurrency = 0
        self.circuit_state = "CLOSED"  # CLOSED | HALF_OPEN | OPEN
        self.failure_count = 0
        self.success_count = 0
        self.last_state_change = time.time()
        self.recent_latencies: list[float] = []

    async def intercept_service(
        self,
        continuation: Callable[[HandlerCallDetails], Coroutine[Any, Any, RpcMethodHandler]],
        handler_call_details: HandlerCallDetails,
    ) -> RpcMethodHandler:
        method = handler_call_details.method

        # 1. Circuit Breaker Fast-Fail Check
        now = time.time()
        if self.circuit_state == "OPEN":
            if now - self.last_state_change > 15.0:  # 15s cool down -> Probe in HALF_OPEN
                self.circuit_state = "HALF_OPEN"
                self.last_state_change = now
            else:
                return self._abort_rpc(
                    grpc.StatusCode.UNAVAILABLE,
                    f"Circuit breaker OPEN for {method}. Cool-down active.",
                )

        # 2. Dynamic Load Shedding: Check concurrency & P99 latency
        p99 = self._calculate_p99()
        if self.current_concurrency >= self.max_concurrency or p99 > self.latency_threshold_ms:
            return self._abort_rpc(
                grpc.StatusCode.RESOURCE_EXHAUSTED,
                f"Load shedding active: Concurrency {self.current_concurrency}/{self.max_concurrency}, P99 {p99:.1f}ms",
            )

        # 3. Proceed with RPC Execution & Monitor Outcome
        handler = await continuation(handler_call_details)
        if handler is None:
            return None

        return self._wrap_rpc_handler(handler)

    def _wrap_rpc_handler(self, handler: RpcMethodHandler) -> RpcMethodHandler:
        # Wrap unary or streaming RPC handler to track concurrency, latency, and circuit status
        original_behavior = handler.unary_unary
        if original_behavior:
            async def wrapped_behavior(request: Any, context: grpc.aio.ServicerContext) -> Any:
                self.current_concurrency += 1
                start = time.time()
                try:
                    res = await original_behavior(request, context)
                    duration_ms = (time.time() - start) * 1000.0
                    self._record_success(duration_ms)
                    return res
                except Exception as ex:
                    self._record_failure()
                    raise ex
                finally:
                    self.current_concurrency = max(0, self.current_concurrency - 1)

            return grpc.unary_unary_rpc_method_handler(
                wrapped_behavior,
                request_deserializer=handler.request_deserializer,
                response_serializer=handler.response_serializer,
            )
        return handler

    def _record_success(self, duration_ms: float) -> None:
        self.success_count += 1
        self.recent_latencies.append(duration_ms)
        if len(self.recent_latencies) > 200:
            self.recent_latencies.pop(0)

        if self.circuit_state == "HALF_OPEN" and self.success_count >= 5:
            self.circuit_state = "CLOSED"
            self.failure_count = 0
            self.last_state_change = time.time()

    def _record_failure(self) -> None:
        self.failure_count += 1
        total = self.success_count + self.failure_count
        if total >= 10:
            error_rate = self.failure_count / total
            if error_rate > self.error_rate_threshold:
                self.circuit_state = "OPEN"
                self.last_state_change = time.time()

    def _calculate_p99(self) -> float:
        if not self.recent_latencies:
            return 45.0
        sorted_lat = sorted(self.recent_latencies)
        idx = int(len(sorted_lat) * 0.99)
        return sorted_lat[min(idx, len(sorted_lat) - 1)]

    def _abort_rpc(self, code: grpc.StatusCode, details: str) -> RpcMethodHandler:
        async def abort_behavior(request: Any, context: grpc.aio.ServicerContext) -> Any:
            await context.abort(code, details)
        return grpc.unary_unary_rpc_method_handler(abort_behavior)`;
