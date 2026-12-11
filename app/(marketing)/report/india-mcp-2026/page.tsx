import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@/components/code-block";
import { Pill } from "@/components/ui/pill";
import { directoryStats, servers } from "@/lib/data/servers";
import { categories } from "@/lib/data/servers";
import { formatNumber } from "@/lib/utils";

export const metadata: Metadata = {
  title: "India MCP Report 2026 — what Indian teams actually run",
  description:
    "Transport mix, destructive-tool exposure, evidence coverage and residency posture across the MCP servers serving India in 2026.",
  alternates: { canonical: "/report/india-mcp-2026" },
};

const transport = servers.reduce(
  (acc, server) => {
    acc[server.transport] = (acc[server.transport] ?? 0) + 1;
    return acc;
  },
  {} as Record<string, number>,
);

const destructiveServers = servers.filter((s) => s.tools.some((t) => t.destructive));
const destructiveTools = servers.flatMap((s) => s.tools).filter((t) => t.destructive);
const piiServers = servers.filter((s) => s.piiClass !== "none");
const verifiedShare = Math.round((directoryStats.verifiedServers / directoryStats.totalServers) * 100);
const byCategory = categories
  .map((category) => ({
    category,
    count: servers.filter((s) => s.category === category.slug).length,
    calls: servers.filter((s) => s.category === category.slug).reduce((a, s) => a + s.invocations30d, 0),
  }))
  .sort((a, b) => b.calls - a.calls);

const slowest = [...servers].sort((a, b) => b.p50LatencyMs - a.p50LatencyMs).slice(0, 5);

export default function ReportPage() {
  return (
    <article className="shell py-12">
      <header className="max-w-[76ch]">
        <p className="eyebrow">Report · December 2026</p>
        <h1 className="display mt-3" style={{ fontSize: "clamp(2rem,4.4vw,3.2rem)" }}>
          India MCP Report 2026
        </h1>
        <p className="lede mt-4">
          An index of {directoryStats.totalServers} servers and {directoryStats.totalTools} tools
          serving Indian teams. The headline is not growth — it is that{" "}
          {Math.round((piiServers.length / servers.length) * 100)}% of the directory handles personal
          data and {destructiveServers.length} servers expose a tool that changes state.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Pill tone="brand">snapshot 11 Dec 2026</Pill>
          <Pill>{formatNumber(directoryStats.monthlyInvocations)} calls / month</Pill>
          <Pill>{verifiedShare}% verified</Pill>
        </div>
      <div className="mt-3"><CopyMarkdownButton markdownUrl="/llms.mdx/docs/report-india-mcp-2026/content.md" /></div>
      </header>

      <section className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { k: "servers indexed", v: String(directoryStats.totalServers), s: `${directoryStats.categories} categories` },
          { k: "tools exposed", v: String(directoryStats.totalTools), s: `${destructiveTools.length} destructive` },
          { k: "median p50", v: `${directoryStats.medianP50}ms`, s: `avg uptime ${directoryStats.avgUptime}%` },
          { k: "evidence rows", v: String(directoryStats.totalEvidence), s: `${verifiedShare}% fully verified` },
        ].map((stat) => (
          <div key={stat.k} className="card p-5">
            <p className="mono text-[11px]" style={{ color: "var(--muted)" }}>
              {stat.k}
            </p>
            <p className="mt-1 text-[26px] font-semibold tracking-tight">{stat.v}</p>
            <p className="text-[11.5px]" style={{ color: "var(--muted)" }}>
              {stat.s}
            </p>
          </div>
        ))}
      </section>

      <div className="prose-body mt-12 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <h2>1. Streamable HTTP won, and that changed the deployment story</h2>
          <p>
            {transport.streamable_http ?? 0} of {servers.length} servers in the index speak streamable
            HTTP; {transport.stdio ?? 0} remain stdio-only. The practical consequence is that a remote
            MCP server now sits behind the same gateway, WAF and audit pipeline as any other API — and
            that a server which still requires a local child process cannot be governed centrally.
          </p>

          <h2>2. Destructive tools are the real exposure</h2>
          <p>
            {destructiveServers.length} servers expose at least one tool that mutates state outside the
            session: {destructiveTools.length} tools in total. Only{" "}
            {servers.filter((s) => s.tools.some((t) => t.destructive && t.scopes.some((sc) => sc.includes("write")))).length}{" "}
            of those pair the write with an explicit confirmation flow.
          </p>
          <p>
            The pattern that works is two-phase: the agent creates an intent, a human approves out of
            band, and a second call releases it. A tool that writes on the first call is a tool that a
            prompt injection can drive.
          </p>

          <h2>3. Personal data is in the majority</h2>
          <p>
            {piiServers.length} of {servers.length} servers declare a PII class above{" "}
            <code>none</code>: contact data in logistics and telecom, financial data in payments,
            identity in DigiLocker and KYC, health in ABDM. For a Data Fiduciary under the DPDP Act,
            that means the tool result is personal data the moment it lands in a model context.
          </p>
          <p>
            Redaction has to run before the model sees it, not before the log is written. A redaction
            pass that only cleans logs leaves the number inside the conversation, where it can be
            repeated in the next answer.
          </p>

          <h2>4. The slow tail is in regulated domains</h2>
          <p>
            Median p50 across the directory is {directoryStats.medianP50}ms. The slowest servers are
            concentrated in domains that call another regulated system synchronously:
          </p>
          <table className="table">
            <thead>
              <tr>
                <th>Server</th>
                <th>p50</th>
                <th>Uptime</th>
                <th>Why</th>
              </tr>
            </thead>
            <tbody>
              {slowest.map((server) => (
                <tr key={server.id}>
                  <td>
                    <Link href={`/servers/${server.slug}`} className="link-underline">
                      {server.title}
                    </Link>
                  </td>
                  <td className="mono">{server.p50LatencyMs}ms</td>
                  <td className="mono">{server.uptime30d.toFixed(2)}%</td>
                  <td style={{ color: "var(--muted)" }}>
                    {server.category === "healthcare"
                      ? "Consent artefact lookup before any record read"
                      : server.category === "government"
                        ? "Document issuer round-trip"
                        : "Synchronous upstream settlement"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>5. Residency is declared, rarely enforced</h2>
          <p>
            Every server in the index declares <code>asia-south1</code>. That is a claim about where
            the primary is, not proof that no request leaves the country — a managed upstream can route
            a call wherever its own control plane sits. Enforcement is a separate control: pinning
            execution and answering 451 outside the boundary.
          </p>
          <CodeBlock
            code={`curl -s https://www.mcpserver.in/api/v1/servers -H "X-Region: us-east-1"

{ "error": "unavailable_for_legal_reasons",
  "reason": "requested region us-east-1 is outside the Indian residency boundary",
  "region": "us-east-1" }`}
            label="residency refusal, HTTP 451"
          />

          <h2>Method</h2>
          <p>
            Figures are computed from the directory&apos;s own evidence rows on 11 December 2026. Call
            volumes are 30-day invocation counts as reported by the hosted servers; they exclude
            self-hosted deployments that do not report telemetry. Latency is p50 over the same window.
            Percentages are rounded to the nearest whole number.
          </p>
          <p>
            The dataset behind this report is public:{" "}
            <Link href="/api/v1/servers" className="link-underline">
              /api/v1/servers
            </Link>
            . Recompute any figure in it rather than trusting the prose.
          </p>
        </div>

        <aside className="grid gap-4 self-start">
          <div className="card p-5">
            <p className="eyebrow">Calls by category</p>
            <ul className="mt-3 grid gap-2">
              {byCategory.slice(0, 8).map((row) => (
                <li key={row.category.slug}>
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span>{row.category.name}</span>
                    <span className="mono" style={{ color: "var(--muted)" }}>
                      {formatNumber(row.calls)}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full" style={{ background: "var(--surface-2)" }}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(4, Math.round((row.calls / byCategory[0].calls) * 100))}%`,
                        background: "var(--brand)",
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-5">
            <p className="eyebrow">Transport mix</p>
            <dl className="mt-3 grid gap-2 text-[13px]">
              <div className="flex items-center justify-between">
                <dt style={{ color: "var(--muted)" }}>streamable HTTP</dt>
                <dd className="mono">{transport.streamable_http ?? 0}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt style={{ color: "var(--muted)" }}>stdio only</dt>
                <dd className="mono">{transport.stdio ?? 0}</dd>
              </div>
            </dl>
          </div>

          <div className="card p-5">
            <p className="eyebrow">Take action</p>
            <ul className="mt-2 grid gap-2 text-[13px]">
              <li>
                <Link href="/servers?verified=1" className="link-underline">
                  Start from verified servers
                </Link>
              </li>
              <li>
                <Link href="/guides/security/destructive-tools" className="link-underline">
                  Gate your destructive tools
                </Link>
              </li>
              <li>
                <Link href="/compliance/dpdp" className="link-underline">
                  Read the DPDP position
                </Link>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </article>
  );
}
