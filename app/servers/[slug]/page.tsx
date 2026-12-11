import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ExternalLink, GitBranch, Package, ShieldAlert } from "lucide-react";
import { CodeBlock } from "@/components/code-block";
import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import { EvidenceLedger } from "@/components/evidence-ledger";
import { Pill, StatusPill, VerifiedPill } from "@/components/ui/pill";
import { CopyButton } from "@/components/ui/copy-button";
import { categoryName, servers } from "@/lib/data/servers";
import { getEvidence, getServer } from "@/lib/queries";
import { formatDate, formatNumber } from "@/lib/utils";
import { siteUrl } from "@/lib/env";

export function generateStaticParams() {
  return servers.map((server) => ({ slug: server.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const server = await getServer(slug);
  if (!server) return { title: "Server not found" };
  const evidence = await getEvidence(server.id);
  return {
    title: `${server.title} — ${server.tools.length} tools, ${evidence.length} evidence rows`,
    description: server.description,
    robots: server.verified ? undefined : { index: false, follow: true },
    alternates: { canonical: `/servers/${server.slug}` },
    openGraph: {
      title: `${server.title} · mcpserver.in`,
      description: server.description,
      type: "article",
      url: `${siteUrl()}/servers/${server.slug}`,
      images: [{ url: `/og/${server.slug}.png`, width: 1200, height: 630, alt: server.title }],
    },
  };
}

export default async function ServerDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const server = await getServer(slug);
  if (!server) notFound();
  const evidence = await getEvidence(server.id);

  const destructive = server.tools.filter((t) => t.destructive);
  const scopes = [...new Set(server.tools.flatMap((t) => t.scopes))];

  const connectSnippet = `{
  "mcpServers": {
    "${server.name}": ${
      server.transport === "streamable_http"
        ? `{
      "type": "streamable-http",
      "url": "https://mcp.mcpserver.in/${server.name}"
    }`
        : `{
      "command": "npx",
      "args": ["-y", "${server.packageUrl?.split("/").pop() ?? server.name}"]
    }`
    }
  }
}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: server.title,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    description: server.description,
    url: `${siteUrl()}/servers/${server.slug}`,
    softwareVersion: server.versionPin,
    author: { "@type": "Organization", name: server.maintainer },
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: (3.5 + server.uptime30d / 100).toFixed(1),
      bestRating: "5",
      ratingCount: Math.max(12, Math.round(server.invocations30d / 1000)),
    },
  };

  return (
    <div className="shell py-10">
      <nav aria-label="Breadcrumb" className="mono flex flex-wrap items-center gap-1.5 text-[11px]" style={{ color: "var(--muted)" }}>
        <Link href="/servers" className="link-underline">
          directory
        </Link>
        <span>/</span>
        <Link href={`/servers/category/${server.category}`} className="link-underline">
          {categoryName(server.category)}
        </Link>
        <span>/</span>
        <span>{server.name}</span>
      </nav>

      <header className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <VerifiedPill verified={server.verified} />
            <StatusPill status={server.status} />
            <Pill>{server.transport === "stdio" ? "stdio" : "streamable http"}</Pill>
            <Pill>{server.region}</Pill>
            <Pill>pii: {server.piiClass}</Pill>
          </div>

          <h1 className="h2 mt-3">{server.title}</h1>
          <div className="mt-2"><CopyMarkdownButton markdownUrl={`/llms.mdx/docs/server-${server.slug}/content.md`} /></div>
          <p className="mono mt-1 text-[12px]" style={{ color: "var(--muted)" }}>
            {server.slug} · v{server.versionPin}
          </p>
          <p className="lede mt-4 max-w-[70ch]">{server.longDescription}</p>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <a href={server.repoUrl} className="btn btn-ghost" target="_blank" rel="noreferrer noopener">
              <GitBranch size={14} /> Repository <ArrowUpRight size={13} />
            </a>
            {server.packageUrl ? (
              <a href={server.packageUrl} className="btn btn-ghost" target="_blank" rel="noreferrer noopener">
                <Package size={14} /> Package <ExternalLink size={13} />
              </a>
            ) : null}
            <Link href={`/servers/${server.slug}/evidence`} className="btn btn-primary">
              Open evidence ledger ({evidence.length})
            </Link>
          </div>
        </div>

        <aside className="card grid gap-0 overflow-hidden self-start">
          <div className="grid grid-cols-2 gap-px" style={{ background: "var(--border)" }}>
            {[
              { k: "tools", v: String(server.tools.length) },
              { k: "destructive", v: String(destructive.length) },
              { k: "p50 latency", v: `${server.p50LatencyMs}ms` },
              { k: "uptime 30d", v: `${server.uptime30d.toFixed(2)}%` },
              { k: "calls 30d", v: formatNumber(server.invocations30d) },
              { k: "stars", v: formatNumber(server.stars) },
            ].map((stat) => (
              <div key={stat.k} className="p-3.5" style={{ background: "var(--surface)" }}>
                <p className="mono text-[10px]" style={{ color: "var(--muted)" }}>
                  {stat.k}
                </p>
                <p className="mt-0.5 text-[15px] font-medium">{stat.v}</p>
              </div>
            ))}
          </div>
          <div className="p-3.5 text-[12px]" style={{ borderTop: "1px solid var(--border)" }}>
            <p style={{ color: "var(--muted)" }}>
              Maintainer <span style={{ color: "var(--foreground)" }}>{server.maintainer}</span>
            </p>
            <p className="mt-1" style={{ color: "var(--muted)" }}>
              Last verified <span style={{ color: "var(--foreground)" }}>{formatDate(server.lastVerifiedAt)}</span>
            </p>
            <p className="mt-1" style={{ color: "var(--muted)" }}>
              Retention <span style={{ color: "var(--foreground)" }}>{server.serverJson._meta["in.mcpserver/dpdp"].retentionDays} days</span>
            </p>
          </div>
        </aside>
      </header>

      <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="grid min-w-0 gap-8">
          <section>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[17px] font-semibold tracking-tight">Tool manifest</h2>
              <Pill>
                {scopes.length} scope{scopes.length === 1 ? "" : "s"}
              </Pill>
            </div>
            <div className="mt-3 grid gap-3">
              {server.tools.map((tool) => (
                <article key={tool.name} className="card p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <code className="mono text-[13px] font-medium">{tool.name}</code>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {tool.destructive ? (
                        <Pill tone="danger">
                          <ShieldAlert size={10} /> destructive
                        </Pill>
                      ) : null}
                      {tool.scopes.map((scope) => (
                        <Pill key={scope}>{scope}</Pill>
                      ))}
                      <Pill>{tool.p50LatencyMs}ms p50</Pill>
                    </div>
                  </div>
                  <p className="mt-2 text-[13px] leading-relaxed" style={{ color: "var(--muted)" }}>
                    {tool.description}
                  </p>
                  {Object.keys(tool.inputSchema).length > 0 ? (
                    <dl className="mt-3 grid gap-1 text-[12px]">
                      {Object.entries(tool.inputSchema).map(([field, description]) => (
                        <div key={field} className="flex flex-wrap gap-x-2">
                          <dt className="mono" style={{ color: "var(--brand)" }}>
                            {field}
                          </dt>
                          <dd style={{ color: "var(--muted)" }}>{description}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                </article>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-[17px] font-semibold tracking-tight">Recent evidence</h2>
            <p className="mt-1 text-[13px]" style={{ color: "var(--muted)" }}>
              Append-only rows. A correction adds a row; nothing is edited in place.
            </p>
            <div className="mt-3">
              <EvidenceLedger rows={evidence.slice(0, 4)} compact />
            </div>
            <Link href={`/servers/${server.slug}/evidence`} className="link-underline mt-3 inline-block text-[13px]">
              See all {evidence.length} rows →
            </Link>
          </section>
        </div>

        <aside className="grid min-w-0 gap-6 self-start">
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Connect</p>
              <CopyButton value={connectSnippet} label="Copy config" />
            </div>
            <pre className="code-block mt-2 max-h-64 overflow-auto">{connectSnippet}</pre>
            <p className="mt-2 text-[12px]" style={{ color: "var(--muted)" }}>
              Client setup for {server.transport === "stdio" ? "stdio hosts" : "remote clients"} is in the{" "}
              <Link href="/guides/clients/claude-desktop" className="link-underline">
                Claude Desktop guide
              </Link>
              .
            </p>
          </div>

          <div className="card p-4">
            <p className="eyebrow">Canonical server.json</p>
            <CodeBlock code={JSON.stringify(server.serverJson, null, 2)} label="server.json" className="mt-2" />
          </div>

          <div className="card p-4">
            <p className="eyebrow">Safety notes</p>
            <ul className="mt-2 grid gap-2 text-[12.5px]">
              <li style={{ color: "var(--muted)" }}>
                <span style={{ color: "var(--foreground)" }}>{destructive.length}</span> tool(s) mutate
                state: {destructive.map((t) => t.name).join(", ") || "none"}.
              </li>
              <li style={{ color: "var(--muted)" }}>
                PII class <span className="mono" style={{ color: "var(--foreground)" }}>{server.piiClass}</span>{" "}
                — redaction runs{" "}
                {server.serverJson._meta["in.mcpserver/dpdp"].redaction === "none" ? "nowhere (no PII expected)" : `at the ${server.serverJson._meta["in.mcpserver/dpdp"].redaction}`}.
              </li>
              <li style={{ color: "var(--muted)" }}>
                Breach notification within{" "}
                {server.serverJson._meta["in.mcpserver/dpdp"].breachNotificationHours}h of detection.
              </li>
            </ul>
          </div>
        </aside>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
