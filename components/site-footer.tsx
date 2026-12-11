import Link from "next/link";
import { getBuildYear } from "@/lib/queries";
import { getProjectStatics } from "@/lib/statics";
import { formatNumber } from "@/lib/utils";

const columns = [
  {
    title: "Directory",
    links: [
      { href: "/servers", label: "All India servers" },
      { href: "/global", label: "Global directories (10,250+)" },
      { href: "/servers?category=payments", label: "Payments & UPI" },
      { href: "/servers?category=healthcare", label: "Healthcare & ABDM" },
      { href: "/servers?category=agriculture", label: "Agriculture & Mandi" },
    ],
  },
  {
    title: "STDIO & Build",
    links: [
      { href: "/stdio-workspace", label: "STDIO Workspace" },
      { href: "/ovse", label: "OVSE Signature Verification" },
      { href: "/playground", label: "MCP Playground" },
      { href: "/deploy", label: "Deploy a server" },
      { href: "/dashboard", label: "Hosting Console" },
      { href: "/api-docs", label: "API Reference" },
    ],
  },
  {
    title: "Trust & Compliance",
    links: [
      { href: "/servers?verified=1", label: "Verified servers" },
      { href: "/methodology#evidence", label: "Evidence ledger" },
      { href: "/compliance/dpdp", label: "DPDP Act Lab" },
      { href: "/compliance/rbi-cyber", label: "RBI cyber returns" },
      { href: "/report/india-mcp-2026", label: "India MCP Report 2026" },
    ],
  },
  {
    title: "Learn & Index",
    links: [
      { href: "/protocol", label: "MCP Protocol 2026-07-28" },
      { href: "/guides", label: "MCP Server Guides" },
      { href: "/docs", label: "Documentation" },
      { href: "/glossary", label: "Glossary" },
      { href: "/pricing", label: "Pricing & SLA" },
    ],
  },
];

export async function SiteFooter() {
  const year = await getBuildYear();
  const statics = getProjectStatics();

  return (
    <footer className="mt-24 border-t border-[#1f1f1f] bg-[#050505]">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.5fr_repeat(4,1fr)]">
        <div>
          <div className="flex items-center gap-2.5">
            <span
              className="grid h-8 w-8 place-items-center bg-[#FF5400] text-[18px] leading-none text-black"
              style={{ fontFamily: "var(--font-display), Impact, sans-serif" }}
              aria-hidden
            >
              M
            </span>
            <span
              className="text-[22px] leading-none tracking-[0.06em] text-[#f5f5f5]"
              style={{ fontFamily: "var(--font-display), Impact, sans-serif" }}
            >
              MCPSERVER.IN
            </span>
          </div>
          <p className="mt-3 max-w-[30ch] text-[13px] leading-relaxed text-[#8b8b8b]">
            India-region MCP directory, append-only SHA-256 evidence ledger, STDIO Workspace, and{" "}
            {statics.region} control plane.
          </p>
          <p className="mono mt-4 text-[11px] uppercase tracking-[0.14em] text-[#FF7A33]">
            {formatNumber(statics.totalIndiaServers)} India · {formatNumber(statics.totalTools)} tools ·{" "}
            {formatNumber(statics.totalEvidenceRows)} proofs
          </p>
          <p className="mono mt-1.5 text-[11px] text-[#6a6a6a]">
            MCP spec {statics.mcpSpec} · {statics.asOfDate}
          </p>
        </div>

        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="eyebrow text-[#FF5400]">{column.title}</h2>
            <ul className="mt-3 space-y-2">
              {column.links.map((link) => (
                <li key={link.href + link.label}>
                  <Link prefetch={false}
                    href={link.href}
                    className="text-[13px] text-[#8b8b8b] transition-colors hover:text-[#f5f5f5]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-[#1f1f1f]">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-2 px-4 py-6 text-[12px] text-[#8b8b8b] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {year} MCPServer.in · Built in Kochi, Kerala, India · {statics.region}</p>
          <p className="mono text-[11px]">
            <a href="/api/mcp" className="link-underline">
              /api/mcp
            </a>{" "}
            ·{" "}
            <a href="/api/v1/health" className="link-underline">
              /api/v1/health
            </a>{" "}
            ·{" "}
            <a href="/llms.txt" className="link-underline">
              llms.txt
            </a>{" "}
            ·{" "}
            <a href="/sitemap.xml" className="link-underline">
              sitemap.xml
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
