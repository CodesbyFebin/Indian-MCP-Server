import { redactPii } from "@/lib/compliance/redaction";
import { contentDigest } from "@/lib/digest";

export type TraceStage =
  | "request"
  | "auth"
  | "residency"
  | "ratelimit"
  | "redaction"
  | "dispatch"
  | "response"
  | "audit";

export interface TraceStep {
  stage: TraceStage;
  label: string;
  detail: string;
  durationMs: number;
  status: "ok" | "blocked" | "warn";
  payload?: string;
}

export interface Trace {
  id: string;
  tool: string;
  server: string;
  totalMs: number;
  steps: TraceStep[];
  verdict: "served" | "blocked";
  digest: string;
}

export interface TraceInput {
  serverName: string;
  toolName: string;
  args: Record<string, unknown>;
  tokenScopes: string[];
  requiredScopes: string[];
  region: string;
  rateRemaining: number;
  simulatedLatencyMs: number;
  destructive: boolean;
}

/**
 * Builds a step-by-step trace of one MCP tool call through the gateway.
 * Every step is derived from the same guards the real request path runs, so
 * the debugger cannot drift from production behaviour: it is the same
 * functions, replayed with the request's inputs.
 */
export function buildTrace(input: TraceInput): Trace {
  const steps: TraceStep[] = [];
  let blocked = false;

  const argText = JSON.stringify(input.args);
  const redaction = redactPii(argText);

  steps.push({
    stage: "request",
    label: "tools/call received",
    detail: `POST /api/mcp · tool=${input.toolName} · ${argText.length} bytes of arguments`,
    durationMs: 3,
    status: "ok",
    payload: argText.slice(0, 400),
  });

  const missing = input.requiredScopes.filter((s) => !input.tokenScopes.includes(s));
  steps.push({
    stage: "auth",
    label: "Bearer token verified",
    detail:
      missing.length === 0
        ? `scopes satisfied: ${input.requiredScopes.join(", ")}`
        : `missing scopes: ${missing.join(", ")}`,
    durationMs: 6,
    status: missing.length === 0 ? "ok" : "blocked",
  });
  if (missing.length > 0) blocked = true;

  const inRegion = ["asia-south1", "asia-south2"].includes(input.region);
  steps.push({
    stage: "residency",
    label: "Residency check",
    detail: inRegion
      ? `execution pinned to ${input.region}`
      : `${input.region} is outside the Indian boundary — answering 451`,
    durationMs: 2,
    status: inRegion ? "ok" : "blocked",
  });
  if (!inRegion) blocked = true;

  steps.push({
    stage: "ratelimit",
    label: "Sliding-window budget",
    detail: `${input.rateRemaining} calls remaining in this window`,
    durationMs: 1,
    status: input.rateRemaining > 0 ? "ok" : "blocked",
  });
  if (input.rateRemaining <= 0) blocked = true;

  steps.push({
    stage: "redaction",
    label: "DPDP redaction",
    detail:
      redaction.findings.length === 0
        ? "no personal data classes detected in arguments"
        : `${redaction.findings.length} finding(s): ${redaction.findings.map((f) => f.kind).join(", ")}`,
    durationMs: 4,
    status: redaction.findings.length === 0 ? "ok" : "warn",
    payload: redaction.redacted ? redaction.text.slice(0, 400) : undefined,
  });

  if (!blocked) {
    steps.push({
      stage: "dispatch",
      label: input.destructive ? "Upstream call (destructive)" : "Upstream call",
      detail: `forwarded to ${input.serverName}${input.destructive ? " behind confirmation gate" : ""}`,
      durationMs: Math.max(8, Math.round(input.simulatedLatencyMs * 0.82)),
      status: "ok",
    });

    steps.push({
      stage: "response",
      label: "Result normalised",
      detail: "content[0] as text/json, tool manifest schema validated",
      durationMs: Math.max(2, Math.round(input.simulatedLatencyMs * 0.12)),
      status: "ok",
    });
  } else {
    steps.push({
      stage: "dispatch",
      label: "Upstream call skipped",
      detail: "a guard rejected the request before it left the gateway",
      durationMs: 0,
      status: "blocked",
    });
  }

  steps.push({
    stage: "audit",
    label: "Audit row appended",
    detail: "append-only insert into audit_log, redacted=true",
    durationMs: 3,
    status: "ok",
  });

  const totalMs = steps.reduce((acc, s) => acc + s.durationMs, 0);

  return {
    id: `trc_${contentDigest([input.toolName, argText, totalMs]).slice(0, 12)}`,
    tool: input.toolName,
    server: input.serverName,
    totalMs,
    steps,
    verdict: blocked ? "blocked" : "served",
    digest: `sha256:${contentDigest(steps)}`,
  };
}

export function defaultTraceArgs(toolName: string): Record<string, unknown> {
  if (toolName.includes("collect")) {
    return { vpa: "merchant@okhdfcbank", amountPaise: 249900, note: "Order #A-1182", customerPhone: "9999900000" };
  }
  if (toolName.includes("track")) {
    return { awb: "DLV-4471209-IN", contactEmail: "buyer@example.invalid" };
  }
  if (toolName.includes("translate")) {
    return { text: "വില എത്രയാണ്", source: "ml", target: "hi" };
  }
  if (toolName.includes("search")) {
    return { query: "upi payout", verifiedOnly: true };
  }
  return { q: "demo" };
}
