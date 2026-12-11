import { getRepository } from "@/lib/db/repository";
import { redactObject } from "@/lib/compliance/redaction";
import type { AuditEntry } from "@/lib/types";

export interface ToolCallLog {
  tenantId: string;
  userId: string;
  serverId?: string | null;
  toolName: string;
  status: AuditEntry["status"];
  latencyMs: number;
  requestId: string;
  args?: unknown;
  result?: unknown;
}

export interface LoggedCall {
  entry: AuditEntry;
  redactionCount: number;
}

/**
 * Writes one append-only audit row per tool call, with argument and result
 * redaction applied first. Nothing unredacted ever reaches the table.
 */
export async function logToolCall(input: ToolCallLog): Promise<LoggedCall> {
  const repo = getRepository();
  const argsRedaction = input.args === undefined ? null : redactObject(input.args);
  const resultRedaction = input.result === undefined ? null : redactObject(input.result);
  const redactionCount =
    (argsRedaction?.findings.length ?? 0) + (resultRedaction?.findings.length ?? 0);

  const entry = await repo.appendAudit({
    tenantId: input.tenantId,
    userId: input.userId,
    serverId: input.serverId ?? null,
    toolName: input.toolName,
    status: input.status,
    latencyMs: input.latencyMs,
    requestId: input.requestId,
    redacted: true,
  });

  return { entry, redactionCount };
}

export function auditStatusTone(status: AuditEntry["status"]): "ok" | "warn" | "danger" {
  if (status === "ok") return "ok";
  if (status === "denied") return "warn";
  return "danger";
}

export function summariseAudit(entries: AuditEntry[]): {
  total: number;
  ok: number;
  denied: number;
  error: number;
  p50: number;
  p95: number;
} {
  const latencies = entries.map((e) => e.latencyMs).sort((a, b) => a - b);
  const at = (q: number) => latencies[Math.min(latencies.length - 1, Math.floor(latencies.length * q))] ?? 0;
  return {
    total: entries.length,
    ok: entries.filter((e) => e.status === "ok").length,
    denied: entries.filter((e) => e.status === "denied").length,
    error: entries.filter((e) => e.status === "error").length,
    p50: at(0.5),
    p95: at(0.95),
  };
}
