import { PageNavigation } from "@/components/page-navigation";
import { pageNumber, queryValue, type QueryParams } from "@/lib/pagination";
import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { DirectoryFilters } from "@/components/directory-filters";
import { ServerCard } from "@/components/server-card";
import { getCategories, getDirectoryStats, listServers } from "@/lib/queries";
import { evidenceRecords } from "@/lib/data/servers";
import type { ListServersOptions } from "@/lib/db/repository";
import type { ServerStatus, TransportKind } from "@/lib/types";

export const metadata: Metadata = {
  title: "India MCP server directory",
  description:
    "Filter the India-region MCP server directory by domain, transport and verification status. Open server profiles and inspect the available evidence.",
  alternates: { canonical: "/servers", types: { "text/markdown": "/llms.mdx/docs/servers/content.md" } },
};

function toOptions(sp: QueryParams): ListServersOptions {
  return {
    query: queryValue(sp, "q"),
    category: queryValue(sp, "category") || undefined,
    verifiedOnly: ["1", "true"].includes(queryValue(sp, "verified")),
    transport: (queryValue(sp, "transport") as TransportKind) || undefined,
    status: (queryValue(sp, "status") as ServerStatus) || undefined,
  };
}

const PAGE_SIZE = 36;
const evidenceCounts = new Map<string, number>();
for (const row of evidenceRecords) evidenceCounts.set(row.serverId, (evidenceCounts.get(row.serverId) ?? 0) + 1);

async function DirectoryResults({ searchParams }: { searchParams: Promise<QueryParams> }) {
  const sp = await searchParams;
  const options = toOptions(sp);
  const [servers, categories, stats] = await Promise.all([
    listServers(options),
    getCategories(),
    getDirectoryStats(),
  ]);

  const counts = Object.fromEntries(
    categories.map((c) => [c.slug, servers.filter((s) => s.category === c.slug).length]),
  );

  const pages = Math.max(1, Math.ceil(servers.length / PAGE_SIZE));
  const page = Math.min(pageNumber(sp), pages);
  const visibleServers = servers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <DirectoryFilters
        current={options}
        counts={counts}
        total={stats.totalServers}
        toolCount={stats.totalTools}
      />

      <h2 className="mt-6 text-lg font-semibold">Directory results</h2>
      <p className="mono mt-2 text-[11px]" style={{ color: "var(--muted)" }}>
        {servers.length} of {stats.totalServers} servers
        {options.query ? ` matching “${options.query}”` : ""}
        {options.verifiedOnly ? " · verified only" : ""}
      </p>

      {servers.length === 0 ? (
        <div className="card mt-4 p-10 text-center">
          <p className="text-[15px] font-medium">No server matches that filter set.</p>
          <p className="mt-2 text-[13px]" style={{ color: "var(--muted)" }}>
            Try a broader query or clear the category filter.
          </p>
          <Link href="/servers" className="btn btn-ghost mt-4">
            Clear filters
          </Link>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visibleServers.map((server) => (
            <ServerCard
              key={server.id}
              server={server}
              evidenceCount={evidenceCounts.get(server.id) ?? 0}
            />
          ))}
        </div>
      )}

      {pages > 1 && <div className="mt-5"><PageNavigation path="/servers" params={sp} page={page} pages={pages} /></div>}
      <section className="card mt-10 grid gap-4 p-6 md:grid-cols-3">
        <div>
          <p className="eyebrow">Directory contract</p>
          <p className="mt-2 text-[13px] leading-relaxed" style={{ color: "var(--muted)" }}>
            The directory includes unverified and example entries. Filter for verified listings and review their evidence before using an integration.
          </p>
        </div>
        <div>
          <p className="eyebrow">Machine-readable</p>
          <p className="mt-2 text-[13px] leading-relaxed" style={{ color: "var(--muted)" }}>
            The same rows are served at{" "}
            <Link href="/api/v1/servers" className="link-underline mono">
              /api/v1/servers
            </Link>{" "}
            and through the{" "}
            <Link href="/protocol" className="link-underline">
              MCP endpoint
            </Link>
            . Filters map one-to-one.
          </p>
        </div>
        <div>
          <p className="eyebrow">Verified subset</p>
          <p className="mt-2 text-[13px] leading-relaxed" style={{ color: "var(--muted)" }}>
            {stats.verifiedServers} of {stats.totalServers} servers have a complete evidence set: tool
            manifest, package publication and at least one repo-level check.
          </p>
        </div>
      </section>
    </>
  );
}

function DirectorySkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="card h-52 animate-pulse" style={{ background: "var(--surface-2)" }} />
      ))}
    </div>
  );
}

export default function ServersPage({ searchParams }: { searchParams: Promise<QueryParams> }) {
  return (
    <div className="shell py-12">
      <header className="mb-8 max-w-[70ch]">
        <p className="eyebrow">Directory</p>
        <h1 className="h2 mt-2">MCP servers, with the evidence attached</h1>
        <p className="lede mt-3">
          Filter by domain, transport or verification status. Each card shows the tool count,
          destructive-tool exposure, p50 latency and the evidence rows backing the listing.
        </p>
        <div className="mt-3"><CopyMarkdownButton markdownUrl="/llms.mdx/docs/servers/content.md" /></div>
      </header>

      <Suspense fallback={<DirectorySkeleton />}>
        <DirectoryResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
