import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import { PageNavigation } from "@/components/page-navigation";
import { guides, guideTracks } from "@/lib/data/guides";
import { pageNumber, queryValue, type QueryParams } from "@/lib/pagination";
import { siteUrl } from "@/lib/env";

const title = "MCP Server Guides";
const description = "Find Model Context Protocol guides for client setup, server development, hosting, governance and troubleshooting.";

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: "/guides", types: { "text/markdown": "/llms.mdx/docs/guides/content.md" } },
};

async function GuideResults({ searchParams }: { searchParams: Promise<QueryParams> }) {
  const params = await searchParams;
  const q = queryValue(params, "q");
  const search = q.trim().toLowerCase();
  const track = queryValue(params, "track");
  const geo = queryValue(params, "geo");
  const matches = guides.filter((guide) => {
    return (!track || guide.track === track) && (!geo || (guide.geoRegion ?? "India") === geo)
      && (!search || [guide.title, guide.summary, guide.targetKeyword, guide.aeoDirectAnswer, guide.bucket].join(" ").toLowerCase().includes(search));
  });
  const limit = 36;
  const pages = Math.max(1, Math.ceil(matches.length / limit));
  const page = Math.min(pageNumber(params), pages);
  return (
    <div className="space-y-5">
      <form className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4" action="/guides" method="get">
        <label className="grid min-w-0 gap-1">Search guides<input name="q" type="search" maxLength={120} defaultValue={q} className="min-w-0 rounded border p-2" /></label>
        <label className="grid min-w-0 gap-1">Track<select name="track" defaultValue={track} className="rounded border p-2"><option value="">All tracks</option>{guideTracks.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}</select></label>
        <label className="grid min-w-0 gap-1">Region<select name="geo" defaultValue={geo} className="rounded border p-2"><option value="">All regions</option><option value="India">India</option><option value="Global">Global</option></select></label>
        <button type="submit" className="btn btn-brand self-end">Search</button>
      </form>
      <p>{matches.length.toLocaleString()} matching guides.</p>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {matches.slice((page - 1) * limit, page * limit).map((guide) => (
          <article key={guide.track + ":" + guide.slug} className="card min-w-0 space-y-2 p-4">
            <h2 className="text-base font-semibold"><Link prefetch={false} className="link-underline" href={`/guides/${guide.track}/${guide.slug}`}>{guide.title}</Link></h2>
            <p className="text-sm">{guide.summary}</p>
          </article>
        ))}
      </div>
      {pages > 1 && <PageNavigation path="/guides" params={params} page={page} pages={pages} />}
    </div>
  );
}

export default function Page({ searchParams }: { searchParams: Promise<QueryParams> }) {
  const schema = { "@context": "https://schema.org", "@type": "CollectionPage", name: title, description, url: new URL("/guides", siteUrl()).href, numberOfItems: guides.length };
  return (
    <div className="shell space-y-6 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <header className="space-y-3">
        <h1 className="h1">{title}</h1>
        <p className="lede">{description}</p>
        <CopyMarkdownButton markdownUrl="/llms.mdx/docs/guides/content.md" />
      </header>
      <Suspense fallback={<p role="status">Loading guides…</p>}><GuideResults searchParams={searchParams} /></Suspense>
    </div>
  );
}
