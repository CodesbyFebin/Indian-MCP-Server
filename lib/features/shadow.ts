export interface DiscoveredEndpoint {
  endpoint: string;
  discoveredBy: "network_scan" | "dns_sweep" | "repo_grep" | "egress_log";
  region: string;
  authenticated: boolean;
  destructiveTools: number;
  registered: boolean;
  owner: string | null;
  lastSeenAt: string;
}

export interface ShadowFinding extends DiscoveredEndpoint {
  risk: "critical" | "high" | "medium" | "low";
  score: number;
  factors: string[];
  recommendation: string;
}

/**
 * Shadow MCP hunter.
 *
 * An unregistered MCP server on the corporate network is an unowned data path.
 * The score weights the two things that actually cause incidents: no
 * authentication, and destructive tools reachable without a gate. Residency
 * is scored separately because an offshore endpoint is a compliance finding,
 * not a security one.
 */
export function scoreEndpoint(endpoint: DiscoveredEndpoint): ShadowFinding {
  let score = 0;
  const factors: string[] = [];

  if (!endpoint.authenticated) {
    score += 45;
    factors.push("No authentication on the endpoint — anyone on the network can call it");
  }
  if (endpoint.destructiveTools > 0) {
    score += Math.min(30, endpoint.destructiveTools * 12);
    factors.push(`${endpoint.destructiveTools} destructive tool(s) reachable`);
  }
  if (!endpoint.registered) {
    score += 15;
    factors.push("Not present in the directory — no evidence ledger, no owner on record");
  }
  if (!["asia-south1", "asia-south2"].includes(endpoint.region)) {
    score += 20;
    factors.push(`Serving from ${endpoint.region}, outside the Indian residency boundary`);
  }
  if (!endpoint.owner) {
    score += 8;
    factors.push("No owning team recorded");
  }
  if (endpoint.discoveredBy === "egress_log") {
    score += 5;
    factors.push("Observed in outbound traffic — an agent is already calling it");
  }

  const risk = score >= 70 ? "critical" : score >= 45 ? "high" : score >= 25 ? "medium" : "low";

  const recommendation =
    risk === "critical"
      ? "Block at the network boundary today, then either register it with a token gate or retire it."
      : risk === "high"
        ? "Add authentication and a confirmation gate, then register it so the manifest is reviewable."
        : risk === "medium"
          ? "Register the endpoint and record an owner; no immediate block needed."
          : "Leave as is, but re-scan in 30 days.";

  return { ...endpoint, risk, score, factors, recommendation };
}

export const discoveredEndpoints: DiscoveredEndpoint[] = [
  {
    endpoint: "https://first.example.invalid/mcp",
    discoveredBy: "network_scan",
    region: "asia-south1",
    authenticated: false,
    destructiveTools: 3,
    registered: false,
    owner: null,
    lastSeenAt: "2026-12-11T08:52:00.000Z",
  },
  {
    endpoint: "https://warehouse.example.invalid/mcp",
    discoveredBy: "egress_log",
    region: "asia-south1",
    authenticated: true,
    destructiveTools: 0,
    registered: false,
    owner: "data-platform",
    lastSeenAt: "2026-12-11T09:14:00.000Z",
  },
  {
    endpoint: "https://vendor.example.invalid/v1",
    discoveredBy: "dns_sweep",
    region: "us-east-1",
    authenticated: true,
    destructiveTools: 1,
    registered: false,
    owner: "growth",
    lastSeenAt: "2026-12-10T22:31:00.000Z",
  },
  {
    endpoint: "https://second.example.invalid/sse",
    discoveredBy: "repo_grep",
    region: "asia-south1",
    authenticated: false,
    destructiveTools: 0,
    registered: true,
    owner: "integrations",
    lastSeenAt: "2026-12-08T12:00:00.000Z",
  },
  {
    endpoint: "https://mcp.mcpserver.in/upi-sandbox-edge",
    discoveredBy: "egress_log",
    region: "asia-south1",
    authenticated: true,
    destructiveTools: 1,
    registered: true,
    owner: "payments",
    lastSeenAt: "2026-12-11T09:20:00.000Z",
  },
];

export function scan(): ShadowFinding[] {
  return discoveredEndpoints
    .map(scoreEndpoint)
    .sort((a, b) => b.score - a.score);
}

export function shadowSummary(findings: ShadowFinding[]): {
  total: number;
  unregistered: number;
  unauthenticated: number;
  critical: number;
} {
  return {
    total: findings.length,
    unregistered: findings.filter((f) => !f.registered).length,
    unauthenticated: findings.filter((f) => !f.authenticated).length,
    critical: findings.filter((f) => f.risk === "critical").length,
  };
}
