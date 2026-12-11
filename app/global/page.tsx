import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import { PageNavigation } from "@/components/page-navigation";
import { GLOBAL_CATEGORIES, GLOBAL_DIRECTORY_SOURCES, queryGlobalServers } from "@/lib/data/global-servers";
import { pageNumber, queryValue, type QueryParams } from "@/lib/pagination";
import { siteUrl } from "@/lib/env";

const title = "Global MCP Directory";
const description = "Browse MCP server records by source, category, transport and verification status.";

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: "/global", types: { "text/markdown": "/llms.mdx/docs/global/content.md" } },
};

async function GlobalResults({ searchParams }: { searchParams: Promise<QueryParams> }) {
  const params = await searchParams;
  const q = queryValue(params, "q");
  const directory = queryValue(params, "directory");
  const category = queryValue(params, "category");
  const transport = queryValue(params, "transport");
  const verified = queryValue(params, "verified");
  const result = queryGlobalServers({ q, directory, category, transport, verified, page: pageNumber(params), limit: 36 });
  return (
    <div className="space-y-5">
      <form className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3" action="/global" method="get">
        <label className="grid min-w-0 gap-1">Search global servers<input name="q" type="search" defaultValue={q} className="min-w-0 rounded border p-2" maxLength={120} /></label>
        <label className="grid min-w-0 gap-1">Source directory<select className="rounded border p-2" name="directory" defaultValue={directory}><option value="">All sources</option>{GLOBAL_DIRECTORY_SOURCES.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <label className="grid min-w-0 gap-1">Category<select className="rounded border p-2" name="category" defaultValue={category}><option value="">All categories</option>{GLOBAL_CATEGORIES.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}</select></label>
        <label className="grid min-w-0 gap-1">Transport<select className="rounded border p-2" name="transport" defaultValue={transport}><option value="">All transports</option><option value="streamable-http">Streamable HTTP</option><option value="stdio">STDIO</option><option value="sse">SSE</option></select></label>
        <label className="grid min-w-0 gap-1">Verification<select className="rounded border p-2" name="verified" defaultValue={verified}><option value="">Any status</option><option value="verified">Verified</option><option value="unverified">Unverified</option></select></label>
        <button type="submit" className="btn btn-brand self-end">Search</button>
      </form>
      <p>{result.total.toLocaleString()} matching records.</p>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {result.items.map((entry) => (
          <article key={entry.slug} className="card min-w-0 space-y-2 p-4">
            <h2 className="text-lg font-semibold"><Link prefetch={false} className="link-underline" href={`/global/${entry.slug}`}>{entry.name}</Link></h2>
            <p className="text-sm">{entry.verified ? entry.tagline : "Unverified catalog entry. Check the repository and package references before use."}</p>
            <p className="mono text-xs">{entry.verified ? "Source checks recorded" : "Unverified"} · {entry.transport}</p>
          </article>
        ))}
      </div>
      {result.totalPages > 1 && <PageNavigation path="/global" params={params} page={result.page} pages={result.totalPages} />}
    </div>
  );
}

export default function Page({ searchParams }: { searchParams: Promise<QueryParams> }) {
  const schema = { "@context": "https://schema.org", "@type": "DataCatalog", name: title, description, url: new URL("/global", siteUrl()).href };
  return (
    <div className="shell space-y-6 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <header className="space-y-3">
        <h1 className="h1">{title}</h1>
        <p className="lede">{description} Repository and package availability checks are recorded with their last check date.</p>
        <CopyMarkdownButton markdownUrl="/llms.mdx/docs/global/content.md" />
      </header>
      <Suspense fallback={<p role="status">Loading the directory…</p>}><GlobalResults searchParams={searchParams} /></Suspense>
    </div>
  );
}
