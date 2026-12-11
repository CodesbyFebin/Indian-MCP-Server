import type { Metadata } from "next";
import { sources } from "@/lib/public-source";
import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import { SourceSearch } from "@/components/source-search";

export const metadata: Metadata = {
  title: "MCP Source Search",
  description: "Search the included OVSE verification, Streamable HTTP and STDIO source.",
  alternates: { canonical: "/code", types: { "text/markdown": "/llms.mdx/docs/code/content.md" } },
};

export default function CodePage() {
  return (
    <div className="shell max-w-4xl space-y-6 py-12">
      <h1 className="h1">MCP Source Search</h1>
      <p className="lede">Read and search the source included in this release.</p>
      <CopyMarkdownButton markdownUrl="/llms.mdx/docs/code/content.md" />
      <section className="card space-y-4 p-6">
        <h2 className="text-xl font-semibold">Source files</h2>
        <ul className="space-y-2">
          {sources.map((source) => <li key={source.path}><a className="link-underline" href={source.url}>{source.title}</a></li>)}
        </ul>
        <a className="link-underline" href="/code/index.json">Source index JSON</a>
      </section>
      <SourceSearch />
    </div>
  );
}
