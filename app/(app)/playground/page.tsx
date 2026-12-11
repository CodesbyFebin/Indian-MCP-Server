import { Suspense } from "react";
import type { Metadata } from "next";
import { SignInCard } from "@/components/console/sign-in-card";
import { Playground, type PlaygroundTool } from "@/components/console/playground";
import { Pill } from "@/components/ui/pill";
import { getSession } from "@/lib/auth/session";
import { mintMcpToken } from "@/lib/auth/tokens";
import { cachedNow } from "@/lib/auth/session";
import { contentDigest } from "@/lib/digest";

export const metadata: Metadata = {
  title: "Playground",
  robots: { index: false, follow: false },
};

const tools: PlaygroundTool[] = [
  {
    name: "search_mcp_servers",
    description: "Search the directory by query, category and verification status.",
    scopes: ["mcp:read"],
    destructive: false,
    p50LatencyMs: 96,
  },
  {
    name: "get_server_evidence",
    description: "Return the append-only evidence rows for one server slug.",
    scopes: ["mcp:read"],
    destructive: false,
    p50LatencyMs: 84,
  },
  {
    name: "list_categories",
    description: "List the directory's categories with server counts.",
    scopes: ["mcp:read"],
    destructive: false,
    p50LatencyMs: 42,
  },
  {
    name: "redact_text",
    description: "Run the DPDP redaction pass over a string and list the findings.",
    scopes: ["mcp:read"],
    destructive: false,
    p50LatencyMs: 12,
  },
  {
    name: "check_residency",
    description: "Check whether a region is inside the Indian residency boundary.",
    scopes: ["mcp:read"],
    destructive: false,
    p50LatencyMs: 8,
  },
  {
    name: "get_dpdp_compliance_report",
    description: "Tenant DPDP posture. Requires the compliance:read scope.",
    scopes: ["compliance:read"],
    destructive: false,
    p50LatencyMs: 118,
  },
];

async function PlaygroundContent() {
  const session = await getSession();
  if (!session) return <SignInCard next="/playground" />;

  // A short-lived token for this page only: read scope, 15 minutes.
  const nowMs = await cachedNow();
  const { token } = mintMcpToken({
    subject: session.email,
    tenantId: session.tenantId,
    scopes: ["mcp:read"],
    clientId: "https://mcpserver.in/console#playground",
    ttlSeconds: 900,
    nowMs,
    jti: contentDigest({ sub: session.email, tenant: session.tenantId, nowMs }).slice(0, 32),
  });

  return (
    <>
      <header>
        <p className="eyebrow">Playground</p>
        <h1 className="mt-1 text-[24px] font-semibold tracking-tight">Call the endpoint for real</h1>
        <p className="mt-1 max-w-[68ch] text-[13px]" style={{ color: "var(--muted)" }}>
          Requests go to this deployment&apos;s <span className="mono">/api/mcp</span> with a 15-minute
          read-only token. Every call is rate limited, redacted and written to the audit log, so it
          shows up on the audit page too.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Pill tone="brand">stateless</Pill>
          <Pill>scope: mcp:read</Pill>
          <Pill>ttl 15m</Pill>
        </div>
      </header>

      <div className="mt-6">
        <Playground tools={tools} token={token} />
      </div>

      <section className="card mt-6 p-5">
        <h2 className="text-[14px] font-semibold">Why the trace matters</h2>
        <p className="mt-1.5 max-w-[76ch] text-[12.5px] leading-relaxed" style={{ color: "var(--muted)" }}>
          A 403 with no explanation is the most common support ticket on any tool platform. The trace
          shows the exact guard that refused the call and what it saw — which scope was missing, which
          region was requested, which PII class matched. It is built from the same functions the request
          path runs, so it cannot drift from production behaviour.
        </p>
      </section>
    </>
  );
}

export default function PlaygroundPage() {
  return (
    <Suspense fallback={<div className="card h-64 animate-pulse" style={{ background: "var(--surface-2)" }} />}>
      <PlaygroundContent />
    </Suspense>
  );
}
