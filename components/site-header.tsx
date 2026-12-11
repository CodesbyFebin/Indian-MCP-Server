import Link from "next/link";
import { getProjectStatics } from "@/lib/statics";
import { formatNumber } from "@/lib/utils";

const nav = [
  { href: "/", label: "Overview" },
  { href: "/servers", label: "India Directory" },
  { href: "/global", label: "Global (10,250+)" },
  { href: "/stdio-workspace", label: "STDIO Workspace" },
  { href: "/guides", label: "MCP Guides" },
  { href: "/compliance/dpdp", label: "DPDP Lab" },
  { href: "/compliance/rbi-cyber", label: "RBI Pre-Flight" },
  { href: "/methodology", label: "Evidence Ledger" },
  { href: "/playground", label: "Playground" },
  { href: "/docs", label: "Docs" },
  { href: "/seo", label: "Search & AI" },
  { href: "/ovse", label: "OVSE Verification" },
  { href: "/protocol", label: "Protocol" },
  { href: "/status", label: "Status" },
  { href: "/pricing", label: "Pricing" },
  { href: "/dashboard", label: "Console" },
];

export function SiteHeader() {
  const statics = getProjectStatics();

  return (
    <header
      className="sticky top-0 z-50 border-b border-[#1f1f1f] backdrop-blur-md"
      style={{ background: "rgba(5, 5, 5, 0.90)" }}
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-3 py-3">
          <Link prefetch={false} href="/" className="group flex items-center gap-2.5 text-left">
            <span
              className="grid h-[38px] w-[38px] place-items-center bg-[#FF5400] text-[22px] leading-none tracking-[0.04em] text-black transition-shadow duration-300 group-hover:shadow-[0_0_0_4px_rgba(255,84,0,0.18),0_0_28px_rgba(255,84,0,0.35)]"
              style={{ fontFamily: "var(--font-display), Impact, sans-serif" }}
              aria-hidden
            >
              M
            </span>
            <span className="flex flex-col leading-none">
              <span
                className="block text-[24px] leading-[0.9] tracking-[0.06em] text-[#f5f5f5]"
                style={{ fontFamily: "var(--font-display), Impact, sans-serif" }}
              >
                MCPSERVER.IN
              </span>
              <span className="mono mt-[3px] block text-[9px] uppercase tracking-[0.28em] text-[#8b8b8b]">
                India-region MCP forge
              </span>
            </span>
          </Link>

          <span className="badge-concept hidden md:inline-flex">
            <span className="live-dot" aria-hidden />
            Live API · {statics.region} · MCP {statics.mcpSpec} · {statics.asOfDate}
          </span>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <span className="pill hidden xl:inline-flex">
              {formatNumber(statics.totalIndiaServers)} India · {statics.globalIndexedDisplay} global
            </span>
            <Link prefetch={false}
              href="/global"
              className="btn btn-ghost hidden sm:inline-flex"
              style={{ padding: "8px 14px", fontSize: "11px" }}
            >
              Global ({statics.globalIndexedDisplay})
            </Link>
            <Link prefetch={false}
              href="/stdio-workspace"
              className="btn btn-ghost"
              style={{
                padding: "8px 14px",
                fontSize: "11px",
                borderColor: "rgba(255, 84, 0, 0.45)",
                color: "#FF7A33",
              }}
            >
              STDIO Workspace
            </Link>
            <Link prefetch={false}
              href="/servers"
              className="btn btn-brand"
              style={{ padding: "8px 16px", fontSize: "11px" }}
            >
              India ({formatNumber(statics.totalIndiaServers)})
            </Link>
          </div>
        </div>
      </div>

      <nav aria-label="Platform sections" className="border-t border-[#1f1f1f]">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
          <div className="flex gap-1 overflow-x-auto py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {nav.map((item) => (
              <Link prefetch={false}
                key={item.href}
                href={item.href}
                className="mono whitespace-nowrap border border-transparent px-3 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#c0c0c0] transition-colors hover:border-[#2a2a2a] hover:bg-[#141414] hover:text-[#f5f5f5]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </nav>
    </header>
  );
}
