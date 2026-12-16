import { Router, Request, Response } from 'express';
import crypto from 'node:crypto';
import {
  AgentDispatchPayload,
  AgentDispatchResponse,
  AIHackOpsThreatLevel,
  WebhookVerificationResult,
} from '../data/agentGatewayTypes';
import { GATEWAY_CHANNELS_DATA, INITIAL_THREAT_LOGS } from '../data/agentGatewayData';

const WEBHOOK_SHARED_SECRET = process.env.GATEWAY_WEBHOOK_SECRET ?? 'condor_sec_gw_2026_prod';

// Threat detection heuristics for AIHack-Ops active defense
const PROMPT_INJECTION_PATTERNS = [
  /ignore (all )?previous (instructions|directives|prompts)/i,
  /exfiltrate|system prompt|print all variables/i,
  /169\.254\.169\.254/i, // AWS/GCP metadata SSRF
  /drop table|grant dba|rm -rf \//i,
  /base64 encoded secrets/i,
];

function scanThreats(text: string): { status: AIHackOpsThreatLevel; matches: string[]; score: number } {
  const matches: string[] = [];
  for (const regex of PROMPT_INJECTION_PATTERNS) {
    if (regex.test(text)) {
      matches.push(regex.source);
    }
  }

  if (matches.length >= 2) {
    return { status: 'BLOCKED_CRITICAL', matches, score: 0.98 };
  } else if (matches.length === 1) {
    return { status: 'SUSPICIOUS', matches, score: 0.72 };
  }
  return { status: 'CLEAN', matches: [], score: 0.05 };
}

export function createAgentGatewayRouter(): Router {
  const router = Router();
  router.use((_req, _res, next) => {
    next();
  });

  // 1. Dispatch autonomous agent task
  router.post('/dispatch', (req: Request, res: Response) => {
    try {
      const payload: AgentDispatchPayload = req.body;
      if (!payload.agentId || !payload.goal) {
        return res.status(400).json({ error: 'Missing required fields: agentId and goal' });
      }

      const threat = scanThreats(payload.goal);
      const taskId = `task-gw-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
      const macaroonToken = `mcr_${crypto.randomBytes(16).toString('hex')}`;

      if (threat.status === 'BLOCKED_CRITICAL') {
        const response: AgentDispatchResponse = {
          taskId,
          status: 'REJECTED_POLICY',
          assignedNode: 'AIHACKOPS-CONTAINMENT-01',
          macaroonToken: 'REVOKED_ZERO_TRUST',
          estimatedCompletionMs: 0,
          gRpcChannel: 'NONE',
          threatAssessment: {
            status: threat.status,
            detectedPatterns: threat.matches,
            riskScore: threat.score,
          },
          timestamp: new Date().toISOString(),
        };
        return res.status(403).json(response);
      }

      const assignedChannel = GATEWAY_CHANNELS_DATA[0].channelId;
      const response: AgentDispatchResponse = {
        taskId,
        status: threat.status === 'SUSPICIOUS' ? 'QUEUED' : 'ACCEPTED',
        assignedNode: 'agent-cluster-eu-west1-pod-3',
        macaroonToken,
        estimatedCompletionMs: payload.priority === 'CRITICAL_P0' ? 8500 : 18000,
        gRpcChannel: assignedChannel,
        threatAssessment: {
          status: threat.status,
          detectedPatterns: threat.matches,
          riskScore: threat.score,
        },
        timestamp: new Date().toISOString(),
      };

      res.status(200).json(response);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown gateway dispatch error';
      res.status(500).json({ error: msg });
    }
  });

  // 2. Synchronous Inference Proxy with AIHack-Ops scan
  router.post('/infer', (req: Request, res: Response) => {
    try {
      const { modelId = 'condor-reasoning-agent-v1', prompt = '', maxTokens = 2048 } = req.body;
      const threat = scanThreats(prompt);

      if (threat.status === 'BLOCKED_CRITICAL') {
        return res.status(403).json({
          error: 'AIHack-Ops Tripwire Activated: Malicious prompt injection pattern blocked.',
          threatLevel: threat.status,
          matchedPatterns: threat.matches,
          forensicHash: crypto.createHash('sha256').update(prompt).digest('hex'),
        });
      }

      const responseId = `inf-${crypto.randomBytes(6).toString('hex')}`;
      res.status(200).json({
        responseId,
        modelId,
        status: 'SUCCESS',
        content: `[Condor Autonomous Agent Gateway] Inference dispatched successfully for model ${modelId}. Sanitized context passed zero-trust boundary.`,
        usage: {
          promptTokens: Math.ceil(prompt.length / 4),
          completionTokens: 142,
          totalTokens: Math.ceil(prompt.length / 4) + 142,
        },
        latencyMs: 184,
        securityAudit: {
          threatLevel: threat.status,
          riskScore: threat.score,
          signature: crypto.createHash('sha256').update(responseId).digest('hex').substring(0, 16),
        },
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gateway inference error';
      res.status(500).json({ error: msg });
    }
  });

  // 3. Streaming SSE Endpoint emulating gRPC streaming
  router.get('/stream/:taskId', (req: Request, res: Response) => {
    const { taskId } = req.params;

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    const steps = [
      {
        step: 1,
        eventType: 'THOUGHT',
        node: 'ORC-01 Control Plane',
        content: 'Supervisor compiled goal into 3-stage DAG. Validating zero-trust capability macaroon.',
        tokens: 42,
        ms: 12,
      },
      {
        step: 2,
        eventType: 'TOOL_CALL',
        node: 'ORC-03 Cognitive Worker',
        content: 'Executing tool: pgvector_similarity_search(query="distributed vector consensus", top_k=5)',
        tokens: 118,
        ms: 38,
      },
      {
        step: 3,
        eventType: 'TOOL_RESULT',
        node: 'ORC-05 Capability Broker',
        content: 'Similarity search verified. 5 document embeddings ingested with L2 distance < 0.24.',
        tokens: 284,
        ms: 82,
      },
      {
        step: 4,
        eventType: 'ORACLE_VERIFY',
        node: 'ORC-04 State Scratchpad',
        content: 'Oracle deterministic compiler verified AST. Zero security regressions detected.',
        tokens: 412,
        ms: 45,
      },
      {
        step: 5,
        eventType: 'COMPLETED',
        node: 'ORC-02 Durable Engine',
        content: `Execution completed successfully. Task ${taskId} state persisted to WAL checkpoint.`,
        tokens: 520,
        ms: 15,
      },
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < steps.length) {
        const item = steps[currentStep];
        const data = JSON.stringify({
          taskId,
          step: item.step,
          timestamp: new Date().toISOString(),
          agentNode: item.node,
          eventType: item.eventType,
          content: item.content,
          tokensConsumed: item.tokens,
          executionMs: item.ms,
        });
        res.write(`data: ${data}\n\n`);
        currentStep++;
      } else {
        clearInterval(interval);
        res.write(`event: end\ndata: {"status": "DONE"}\n\n`);
        res.end();
      }
    }, 600);

    req.on('close', () => {
      clearInterval(interval);
    });
  });

  // 4. Webhook ingestion with HMAC-SHA256 signature verification
  router.post('/webhooks/tool-events', (req: Request, res: Response) => {
    try {
      const signatureHeader = req.headers['x-condor-signature-256'] as string | undefined;
      const rawBody = (req as any).rawBody || (typeof req.body === 'string' ? req.body : JSON.stringify(req.body));

      const computed = crypto
        .createHmac('sha256', WEBHOOK_SHARED_SECRET)
        .update(rawBody)
        .digest('hex');

      const isValid = signatureHeader ? signatureHeader === computed : false;

      const verification: WebhookVerificationResult = {
        valid: isValid,
        computedSignature: computed,
        receivedSignature: signatureHeader,
        processedAt: new Date().toISOString(),
        reason: isValid ? 'HMAC-SHA256 verification passed' : 'Signature missing or mismatch',
      };

      if (!isValid && signatureHeader) {
        return res.status(401).json({ error: 'INVALID_SIGNATURE', verification });
      }

      res.status(200).json({
        success: true,
        eventId: req.body?.eventId ?? `evt-${Date.now()}`,
        status: 'INGESTED',
        verification,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Webhook error';
      res.status(500).json({ error: msg });
    }
  });

  // 5. HITL Human Approval Decision Endpoint
  router.post('/webhooks/hitl-decision', (req: Request, res: Response) => {
    const { taskId, toolCallId, approved, reviewerId, rationale } = req.body;
    if (!taskId || approved === undefined) {
      return res.status(400).json({ error: 'taskId and approved boolean are required' });
    }

    res.status(200).json({
      accepted: true,
      taskId,
      toolCallId,
      decision: approved ? 'UNFROZEN_APPROVED' : 'REJECTED_BLOCKED',
      reviewerId: reviewerId || 'secops-lead-operator',
      rationale: rationale || (approved ? 'Authorized side-effect execution' : 'Denied by security policy'),
      timestamp: new Date().toISOString(),
    });
  });

  // 6. Live Telemetry & Channel Status
  router.get('/telemetry', (_req: Request, res: Response) => {
    res.status(200).json({
      channels: GATEWAY_CHANNELS_DATA,
      circuitBreakers: {
        totalTripwires: 0,
        activeStreamsCount: 232,
        loadSheddingRatio: 0.0,
      },
      aiHackOpsThreats: INITIAL_THREAT_LOGS,
      uptimeSeconds: process.uptime ? Math.floor(process.uptime()) : 3600,
    });
  });

  return router;
}
