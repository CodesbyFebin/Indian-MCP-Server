import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Terminal, Zap } from "lucide-react";
import { CodeBlock } from "@/components/code-block";
import { ServerCard } from "@/components/server-card";
import { EcosystemBuckets } from "@/components/ecosystem-buckets";
import { LandingAuthorityGuide } from "@/components/landing-authority-guide";
import { HeroReelShell } from "@/components/hero-reel";
import { ForgesGrid, type ForgeItem } from "@/components/forges-grid";
import { getFeaturedServers } from "@/lib/queries";
import { getProjectStatics } from "@/lib/statics";
import { formatNumber } from "@/lib/utils";
import { siteUrl } from "@/lib/env";

export const metadata: Metadata = {
  title: "India-Region MCP Directory, STDIO Workspace, Evidence Ledger & Control Plane",
  description:
    "Browse verified Model Context Protocol servers for UPI, ABDM, Agmarknet, DigiLocker and developer tooling, build custom local MCPs in STDIO Workspace, and inspect append-only SHA-256 evidence rows in asia-south1.",
  alternates: { canonical: "/" },
};

const clientConfig = `{
  "mcpServers": {
    "mcpserver-in": {
      "type": "streamable-http",
      "url": "https://www.mcpserver.in/api/mcp",
      "headers": { "Authorization": "Bearer $MCPS_TOKEN" }
    }
  }
}`;

const toolCall = `curl -s https://www.mcpserver.in/api/mcp \\
  -H "Authorization: Bearer $MCPS_TOKEN" \\
  -H "Content-Type: application/json" \\
  -H "Accept: application/json, text/event-stream" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call",
       "params":{"name":"search_mcp_servers",
                 "arguments":{"query":"upi payout","verifiedOnly":true}}}'`;

export default async function HomePage() {
  const statics = getProjectStatics();
  const featured = await getFeaturedServers(6);
  const base = siteUrl();

  const forges: ForgeItem[] = [
    {
      num: "01",
      filter: "directory",
      kicker: "01 / DIRECTORY",
      tag: formatNumber(statics.totalIndiaServers),
      title: "DIRECTORY FORGE",
      description: `${formatNumber(statics.totalIndiaServers)} India-region MCP servers across ${statics.categoriesCount} categories and ${statics.keywordBucketsCount} intent buckets. Inspect tools, SHA-256 evidence strings, latency, and pricing.`,
      meta: [
        { label: "India Servers", value: `${formatNumber(statics.totalIndiaServers)} INDEXED` },
        { label: "Verified", value: `${formatNumber(statics.verifiedIndiaServers)} (${statics.verificationRatePct}%)` },
        { label: "Tools", value: `${formatNumber(statics.totalTools)} TOOLS` },
        { label: "Status", value: "LIVE" },
      ],
      href: "/servers",
      cta: "Open directory",
      gradient: "linear-gradient(135deg,#2a1200 0%,#0a0a0a 55%,#1a1a1a 100%)",
    },
    {
      num: "02",
      filter: "developer",
      kicker: "02 / STDIO WORKSPACE",
      tag: "LOCAL BUILDER",
      title: "STDIO WORKSPACE",
      description:
        "Build custom local MCP servers, HTTPS JSON API connectors, and reusable plugins in the browser. Preview tool arguments live and export ready-to-run Node.js 22 + Claude Desktop / VS Code configs.",
      meta: [
        { label: "Tool Kinds", value: `${statics.stdioStarterKindsCount} STARTER KINDS` },
        { label: "Export", value: "NODE.JS 22 + ZIP" },
        { label: "Clients", value: "CLAUDE · VS CODE" },
        { label: "Transport", value: "STDIO JSON-RPC" },
      ],
      href: "/stdio-workspace",
      cta: "Launch STDIO Workspace",
      gradient: "linear-gradient(135deg,#331400 0%,#0d0d0d 58%,#1c1c1c 100%)",
    },
    {
      num: "03",
      filter: "compliance",
      kicker: "03 / EVIDENCE LEDGER",
      tag: `${formatNumber(statics.totalEvidenceRows)} PROOFS`,
      title: "EVIDENCE LEDGER",
      description:
        "Every capability claim — tool existence, OAuth scope, sandbox flag — carries a source URL and an append-only SHA-256 proof hash. Corrections supersede rather than overwrite.",
      meta: [
        { label: "Proof Rows", value: `${formatNumber(statics.totalEvidenceRows)} SHA-256` },
        { label: "Spec", value: `MCP ${statics.mcpSpec}` },
        { label: "Immutability", value: "APPEND-ONLY" },
        { label: "Audit", value: "LIVE" },
      ],
      href: "/methodology#evidence",
      cta: "Inspect methodology",
      gradient: "linear-gradient(135deg,#1a1000 0%,#0a0a0a 60%,#141414 100%)",
    },
    {
      num: "04",
      filter: "compliance",
      kicker: "04 / COMPLIANCE LABS",
      tag: "DPDP + RBI",
      title: "DPDP & RBI LAB",
      description:
        "Verhoeff-checked Aadhaar, PAN, UPI VPAs, Luhn-checked cards, and phone numbers are redacted at the edge before reaching any model or audit row. Includes RBI cyber pre-flight checks.",
      meta: [
        { label: "Statute", value: "DPDP ACT 2023" },
        { label: "Residency", value: statics.region.toUpperCase() },
        { label: "Controls", value: `${statics.enterpriseControlsCount} GUARDRAILS` },
        { label: "Mode", value: "EDGE REDACT" },
      ],
      href: "/compliance/dpdp",
      cta: "Run the DPDP Lab",
      gradient: "linear-gradient(135deg,#240d00 0%,#090909 55%,#191919 100%)",
    },
    {
      num: "05",
      filter: "directory",
      kicker: "05 / GLOBAL FEDERATION",
      tag: statics.globalIndexedDisplay,
      title: "GLOBAL REGISTRY",
      description: `Federated catalog spanning ${statics.globalRegistriesCount} international MCP registries and ${statics.globalCategoriesCount} global categories, normalized alongside India-region residency flags.`,
      meta: [
        { label: "Global Scale", value: `${statics.globalIndexedDisplay} SERVERS` },
        { label: "Registries", value: `${statics.globalRegistriesCount} SOURCES` },
        { label: "Guides", value: `${statics.guidesCount} SEO/AEO GUIDES` },
        { label: "Sync", value: "DAILY" },
      ],
      href: "/global",
      cta: "Browse global index",
      gradient: "linear-gradient(135deg,#141414 0%,#050505 55%,#2a1200 100%)",
    },
    {
      num: "06",
      filter: "developer",
      kicker: "06 / CONTROL PLANE",
      tag: `${statics.medianP50Ms}MS P50`,
      title: "HOSTING CONSOLE",
      description:
        "Deploy Streamable HTTP servers in asia-south1 (Mumbai), mint scoped OAuth tokens, test JSON-RPC calls in the live Playground, and monitor 30-day uptime.",
      meta: [
        { label: "Median p50", value: `${statics.medianP50Ms} MS` },
        { label: "30d Uptime", value: `${statics.avgUptime30d}%` },
        { label: "30d Calls", value: formatNumber(statics.monthlyInvocations) },
        { label: "Region", value: statics.region.toUpperCase() },
      ],
      href: "/dashboard",
      cta: "Open console",
      gradient: "linear-gradient(135deg,#2b1100 0%,#080808 60%,#161616 100%)",
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "MCPServer.in India MCP Directory",
    description:
      "Verified directory of Model Context Protocol servers serving India with append-only SHA-256 evidence rows and DPDP edge redaction.",
    url: base,
    creator: { "@type": "Organization", name: "MCPServer.in" },
    variableMeasured: [
      "Total India MCP servers",
      "Verified MCP servers",
      "Indexed MCP tools",
      "Append-only SHA-256 evidence rows",
    ],
  };

  return (
    <div>
      {/* 01 — HERO */}
      <HeroReelShell liveLabel={`Registry · Live · ${statics.asOfDate}`}>
        <div className="max-w-[64rem]">
          <div className="section-marker mb-[22px]">
            <span>MCPServer.in — India-Region MCP Forge</span>
          </div>

          <h1 className="elite-h1">
            <span className="headline-line">FORGE YOUR AI STACK.</span>
            <span className="headline-line">
              <span className="text-stroke">SHIP EVIDENCE,</span>
            </span>
            <span className="headline-line">
              NOT <span style={{ color: "var(--accent)" }}>HYPE.</span>
            </span>
          </h1>
          <div className="mt-3"><CopyMarkdownButton markdownUrl="/llms.mdx/docs/home/content.md" /></div>

          <p className="hero-sub">
            India-region MCP directory, <strong>STDIO Workspace</strong> for building custom local
            MCPs and connectors, append-only SHA-256 evidence ledger, and DPDP Act 2023 edge
            redaction in <span className="mono text-[#f5f5f5]">{statics.region}</span>.{" "}
            <strong>{formatNumber(statics.totalIndiaServers)} India servers</strong>,{" "}
            {statics.globalIndexedDisplay} global servers, {statics.liveModulesCount} live modules.
          </p>

          <div className="hero-flag">
            <Zap size={15} aria-hidden />
            Live registry · {statics.region} · MCP {statics.mcpSpec} · {statics.asOfDate}
          </div>

          <div className="hero-ctas">
            <Link href="/servers" className="btn-elite pulse-btn">
              <span>Explore {formatNumber(statics.totalIndiaServers)} India servers</span>
              <ArrowRight size={16} aria-hidden />
            </Link>
            <Link href="/stdio-workspace" className="btn-elite-ghost">
              <Terminal size={15} aria-hidden />
              <span>Open STDIO Workspace</span>
              <ArrowRight size={15} aria-hidden />
            </Link>
            <Link href="/compliance/dpdp" className="btn-elite-ghost">
              <span>Run the DPDP Lab</span>
              <ArrowRight size={15} aria-hidden />
            </Link>
          </div>

          <div className="hero-stats">
            <div className="stat-chip">
              <b>{formatNumber(statics.totalIndiaServers)}</b>
              <span>India servers</span>
            </div>
            <div className="stat-chip">
              <b>{statics.globalIndexedDisplay}</b>
              <span>Global servers</span>
            </div>
            <div className="stat-chip">
              <b>{formatNumber(statics.totalTools)}</b>
              <span>Indexed tools</span>
            </div>
            <div className="stat-chip">
              <b>{formatNumber(statics.totalEvidenceRows)}</b>
              <span>SHA-256 proofs</span>
            </div>
          </div>
        </div>
      </HeroReelShell>

      {/* LIVE STAT BAND */}
      <section className="band" aria-label="Live registry numbers">
        <div className="band-inner">
          <div className="band-grid">
            <div className="band-cell">
              <div className="number-display">{formatNumber(statics.totalIndiaServers)}</div>
              <div className="band-label">
                India servers indexed ({formatNumber(statics.verifiedIndiaServers)} verified)
              </div>
            </div>
            <div className="band-cell">
              <div className="number-display accent">{statics.globalIndexedDisplay}</div>
              <div className="band-label">
                Global servers · {statics.globalRegistriesCount} registries
              </div>
            </div>
            <div className="band-cell">
              <div className="number-display">{formatNumber(statics.totalEvidenceRows)}</div>
              <div className="band-label">Append-only SHA-256 evidence rows</div>
            </div>
            <div className="band-cell">
              <div className="number-display accent">{statics.avgUptime30d}%</div>
              <div className="band-label">
                30d avg uptime · {statics.medianP50Ms}ms median p50
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 — SIX FORGES */}
      <section className="elite-sec" id="forges">
        <div className="sec-inner">
          <ForgesGrid items={forges} />
        </div>
      </section>

      {/* 03 — ALL PROJECT STATICS */}
      <section className="elite-sec bg-[#050505]" id="project-statics">
        <div className="sec-inner">
          <div className="sec-head">
            <div className="col-l">
              <div className="section-marker mb-[18px]">
                <span>03 — Project Statics &amp; Telemetry</span>
              </div>
              <h2 className="elite-h2">
                Live project
                <br />
                <span className="text-stroke">statics across</span>{" "}
                <span className="accent">every layer.</span>
              </h2>
            </div>
            <div className="col-r">
              <p className="sec-lede">
                Computed directly from the embedded registry, evidence ledger, global federation,
                STDIO Workspace, and SEO/AEO index as of{" "}
                <span className="mono text-[#f5f5f5]">{statics.asOfDate}</span>.
              </p>
            </div>
          </div>

          <div className="statics-grid">
            <div className="static-tile">
              <div className="static-val accent">{formatNumber(statics.totalIndiaServers)}</div>
              <div className="static-k">India Servers</div>
              <div className="static-sub">{statics.verificationRatePct}% verified</div>
            </div>
            <div className="static-tile">
              <div className="static-val">{formatNumber(statics.verifiedIndiaServers)}</div>
              <div className="static-k">Verified Servers</div>
              <div className="static-sub">2+ SHA-256 rows each</div>
            </div>
            <div className="static-tile">
              <div className="static-val">{formatNumber(statics.totalTools)}</div>
              <div className="static-k">MCP Tools</div>
              <div className="static-sub">{statics.categoriesCount} domain categories</div>
            </div>
            <div className="static-tile">
              <div className="static-val accent">{formatNumber(statics.totalEvidenceRows)}</div>
              <div className="static-k">Evidence Rows</div>
              <div className="static-sub">Append-only ledger</div>
            </div>
            <div className="static-tile">
              <div className="static-val">{formatNumber(statics.monthlyInvocations)}</div>
              <div className="static-k">30d Invocations</div>
              <div className="static-sub">{statics.medianP50Ms}ms median p50</div>
            </div>
            <div className="static-tile">
              <div className="static-val">{statics.avgUptime30d}%</div>
              <div className="static-k">30d Avg Uptime</div>
              <div className="static-sub">{statics.region} Mumbai</div>
            </div>
            <div className="static-tile">
              <div className="static-val">{statics.globalIndexedDisplay}</div>
              <div className="static-k">Global Servers</div>
              <div className="static-sub">{statics.globalRegistriesCount} federated registries</div>
            </div>
            <div className="static-tile">
              <div className="static-val">{statics.guidesCount}</div>
              <div className="static-k">Deep Guides</div>
              <div className="static-sub">{statics.guideTracksCount} learning tracks</div>
            </div>
            <div className="static-tile">
              <div className="static-val accent">{statics.stdioStarterKindsCount}</div>
              <div className="static-k">STDIO Builder Kinds</div>
              <div className="static-sub">Templates + HTTP + Plugins</div>
            </div>
            <div className="static-tile">
              <div className="static-val">{statics.clientIntegrationsCount}</div>
              <div className="static-k">MCP Clients</div>
              <div className="static-sub">{statics.sdkPatternsCount} SDK patterns</div>
            </div>
            <div className="static-tile">
              <div className="static-val">{statics.enterpriseControlsCount}</div>
              <div className="static-k">DPDP &amp; RBI Controls</div>
              <div className="static-sub">Edge PII redaction</div>
            </div>
            <div className="static-tile">
              <div className="static-val">{statics.staticPagesCount}</div>
              <div className="static-k">Platform Pages</div>
              <div className="static-sub">{statics.keywordBucketsCount} intent buckets</div>
            </div>
          </div>

          <div className="mt-10 card overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>India Servers</th>
                  <th>Verified</th>
                  <th>Indexed Tools</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {statics.categoryBreakdown.map((cat) => (
                  <tr key={cat.slug}>
                    <td className="font-semibold text-[#f5f5f5]">{cat.name}</td>
                    <td className="mono">{formatNumber(cat.serverCount)}</td>
                    <td className="mono text-[#4ade80]">{formatNumber(cat.verifiedCount)}</td>
                    <td className="mono">{formatNumber(cat.toolCount)}</td>
                    <td>
                      <Link
                        href={`/servers?category=${cat.slug}`}
                        className="mono text-[11px] uppercase tracking-[0.14em] text-[#FF7A33] hover:underline"
                      >
                        Browse →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 04 — FEATURED REGISTRY CARDS */}
      <section className="elite-sec" id="featured-servers">
        <div className="sec-inner">
          <div className="sec-head">
            <div className="col-l">
              <div className="section-marker mb-[18px]">
                <span>04 — Registry Cards</span>
              </div>
              <h2 className="elite-h2">
                Verified servers
                <br />
                <span className="text-stroke">from the</span>{" "}
                <span className="accent">India index.</span>
              </h2>
            </div>
            <div className="col-r">
              <p className="sec-lede">
                Each server below carries at least two independent SHA-256 evidence rows, DPDP
                residency tags, and live tool schemas.
              </p>
              <div className="mt-5">
                <Link href="/servers" className="btn btn-brand">
                  View all {formatNumber(statics.totalIndiaServers)} servers{" "}
                  <ArrowRight size={15} aria-hidden />
                </Link>
              </div>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((server) => (
              <ServerCard key={server.id} server={server} />
            ))}
          </div>
        </div>
      </section>

      {/* 05 — QUICKSTART & ECOSYSTEM */}
      <section className="elite-sec bg-[#050505]" id="quickstart">
        <div className="sec-inner">
          <div className="sec-head">
            <div className="col-l">
              <div className="section-marker mb-[18px]">
                <span>05 — Connect &amp; Forge</span>
              </div>
              <h2 className="elite-h2">
                Start the
                <br />
                <span className="accent">forge.</span>{" "}
                <span className="text-stroke">One config.</span>
              </h2>
            </div>
            <div className="col-r">
              <p className="sec-lede">
                Connect Claude Desktop, Cursor, or VS Code to the hosted Streamable HTTP endpoint, or
                build your own local server in{" "}
                <Link href="/stdio-workspace" className="link-underline text-[#FF7A33]">
                  STDIO Workspace
                </Link>
                .
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card p-5">
              <p className="eyebrow mb-3">1 · Client MCP Config (Streamable HTTP)</p>
              <CodeBlock code={clientConfig} label="mcpServers.json" />
            </div>
            <div className="card p-5">
              <p className="eyebrow mb-3">2 · Direct JSON-RPC Tool Call</p>
              <CodeBlock code={toolCall} label="curl" />
            </div>
          </div>

          <div className="mt-14">
            <EcosystemBuckets />
          </div>
        </div>
      </section>

      {/* 06 — AUTHORITY GUIDE (SEO / AEO / GEO) */}
      <section className="elite-sec">
        <div className="sec-inner">
          <LandingAuthorityGuide />
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </div>
  );
}
