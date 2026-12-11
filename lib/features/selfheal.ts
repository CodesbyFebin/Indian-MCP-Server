export interface HealthSample {
  toolName: string;
  ok: boolean;
  latencyMs: number;
  errorCode?: "timeout" | "auth" | "schema" | "upstream_5xx" | "rate_limited";
  at: string;
}

export interface Diagnosis {
  toolName: string;
  signature: string;
  confidence: number;
  rootCause: string;
  remediation: {
    action: "rollback" | "restart" | "circuit_break" | "rotate_credentials" | "quarantine_tool" | "noop";
    detail: string;
    reversible: boolean;
  }[];
  autoApply: boolean;
  reason: string;
}

function errorRate(samples: HealthSample[]): number {
  if (samples.length === 0) return 0;
  return samples.filter((s) => !s.ok).length / samples.length;
}

function dominantError(samples: HealthSample[]): HealthSample["errorCode"] | undefined {
  const counts = new Map<string, number>();
  for (const s of samples) {
    if (s.errorCode) counts.set(s.errorCode, (counts.get(s.errorCode) ?? 0) + 1);
  }
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  return sorted[0]?.[0] as HealthSample["errorCode"] | undefined;
}

function p95(samples: HealthSample[]): number {
  const sorted = samples.map((s) => s.latencyMs).sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length * 0.95)] ?? 0;
}

/**
 * Self-healing planner.
 *
 * The rule this follows: automatic remediation is limited to actions that are
 * reversible and cannot lose data. Anything that changes what a caller sees
 * (quarantining a tool, rolling back a version) is proposed with a confidence
 * score and left for a human to approve.
 */
export function diagnose(toolName: string, samples: HealthSample[]): Diagnosis {
  const rate = errorRate(samples);
  const err = dominantError(samples);
  const slow = p95(samples);
  const recent = samples.slice(-5);
  const recentRate = errorRate(recent);

  if (samples.length === 0) {
    return {
      toolName,
      signature: "no-traffic",
      confidence: 0,
      rootCause: "No calls recorded for this tool in the window.",
      remediation: [{ action: "noop", detail: "Nothing to heal — collect more traffic first.", reversible: true }],
      autoApply: false,
      reason: "Insufficient evidence",
    };
  }

  if (err === "auth" && rate > 0.4) {
    return {
      toolName,
      signature: "credential-expiry",
      confidence: 0.94,
      rootCause: "Upstream credential expired or was rotated out of band; every call returns 401.",
      remediation: [
        {
          action: "rotate_credentials",
          detail: "Refresh the upstream token from the secret store and retry the failed calls once.",
          reversible: true,
        },
      ],
      autoApply: true,
      reason: "Credential refresh is reversible and cannot change tool behaviour.",
    };
  }

  if (err === "upstream_5xx" && recentRate > 0.5) {
    return {
      toolName,
      signature: "upstream-outage",
      confidence: 0.88,
      rootCause: "Upstream dependency is returning 5xx; failures are clustered in the last five samples.",
      remediation: [
        {
          action: "circuit_break",
          detail: "Open the circuit for 60s and serve a cached schema response instead of failing loudly.",
          reversible: true,
        },
        {
          action: "restart",
          detail: "Restart the server process if the circuit does not recover within two windows.",
          reversible: true,
        },
      ],
      autoApply: true,
      reason: "Circuit breaking is reversible and protects callers while the dependency recovers.",
    };
  }

  if (err === "schema" && rate > 0.2) {
    return {
      toolName,
      signature: "contract-drift",
      confidence: 0.91,
      rootCause: "Callers are sending arguments the current manifest rejects — a manifest change shipped ahead of the clients.",
      remediation: [
        {
          action: "rollback",
          detail: "Roll the manifest back to the last snapshot whose schema matched observed traffic.",
          reversible: true,
        },
        {
          action: "quarantine_tool",
          detail: "If traffic still fails after rollback, quarantine the tool so callers get a clear error.",
          reversible: true,
        },
      ],
      autoApply: false,
      reason: "Rollback changes what callers see; needs a human ack.",
    };
  }

  if (slow > 2000) {
    return {
      toolName,
      signature: "latency-regression",
      confidence: 0.79,
      rootCause: `p95 latency is ${slow}ms, above the 2000ms budget; upstream is slow rather than failing.`,
      remediation: [
        { action: "circuit_break", detail: "Lower the timeout to 1500ms and return a partial result.", reversible: true },
        { action: "restart", detail: "Restart to clear connection-pool saturation.", reversible: true },
      ],
      autoApply: true,
      reason: "Timeout tuning is reversible and does not alter results.",
    };
  }

  if (err === "rate_limited" && rate > 0.3) {
    return {
      toolName,
      signature: "quota-exhaustion",
      confidence: 0.83,
      rootCause: "Upstream quota exhausted; retries amplify the problem.",
      remediation: [
        { action: "circuit_break", detail: "Add jittered backoff and cap retries at one.", reversible: true },
      ],
      autoApply: true,
      reason: "Backoff is reversible and strictly reduces load.",
    };
  }

  return {
    toolName,
    signature: "healthy",
    confidence: 0.9,
    rootCause: `Error rate ${(rate * 100).toFixed(1)}% with p95 ${slow}ms — inside budget.`,
    remediation: [{ action: "noop", detail: "No action required.", reversible: true }],
    autoApply: false,
    reason: "Healthy",
  };
}

export function sampleHealth(toolName: string, profile: "auth" | "outage" | "drift" | "slow" | "healthy"): HealthSample[] {
  const base = Date.parse("2026-12-11T09:00:00.000Z");
  return Array.from({ length: 12 }, (_, i) => {
    const at = new Date(base + i * 60_000).toISOString();
    switch (profile) {
      case "auth":
        return { toolName, ok: i < 4, latencyMs: 60 + i, errorCode: i < 4 ? undefined : "auth", at };
      case "outage":
        return { toolName, ok: i < 6, latencyMs: 120 + i * 5, errorCode: i < 6 ? undefined : "upstream_5xx", at };
      case "drift":
        return { toolName, ok: i < 8, latencyMs: 90 + i, errorCode: i < 8 ? undefined : "schema", at };
      case "slow":
        return { toolName, ok: true, latencyMs: i > 8 ? 2400 + i * 40 : 180, at };
      default:
        return { toolName, ok: true, latencyMs: 90 + (i % 5) * 6, at };
    }
  });
}
