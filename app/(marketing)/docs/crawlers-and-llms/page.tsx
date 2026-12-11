import type { Metadata } from "next";
import Link from "next/link";
import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";

export const metadata: Metadata = {
  title: "Search Engine & LLM Crawler Indexing Architecture (SEO · AEO · GEO)",
  description: "How www.mcpserver.in serves Googlebot, Bingbot, GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, and Google-Extended.",
  alternates: { canonical: "/docs/crawlers-and-llms", types: { "text/markdown": "/llms.mdx/docs/docs-crawlers-and-llms/content.md" } },
};

export default function CrawlersAndLlmsPage() {
  const surfaces = [
    ["/robots.txt", "Explicitly allows Googlebot, Bingbot, GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, PerplexityBot, Google-Extended."],
    ["/sitemap.xml", "Dynamic XML sitemap indexing India Directory, Global Directory, Guides, Docs, and 24+ Trust/Company routes."],
    ["/llms.txt", "Concise LLM discovery index following the llmstxt.org standard."],
    ["/llms-full.txt", "Search the full Markdown corpus locally with rg."],
    ["/catalog/servers.json", "Structured JSON catalog of verified India MCP servers."],
    ["/catalog/global-servers.json", "Structured JSON catalog of Global MCP registry records."],
  ];

  return (
    <div className="shell py-12 space-y-8">
      <header className="max-w-[74ch] space-y-2">
        <p className="eyebrow">SEO · AEO · GEO Architecture</p>
        <h1 className="h2">Search Engine &amp; LLM Crawler Indexing</h1>
        <p className="lede">Find canonical URLs, crawler rules, and machine-readable documentation.</p>
        <CopyMarkdownButton markdownUrl="/llms.mdx/docs/docs-crawlers-and-llms/content.md" />
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        {surfaces.map(([path, desc]) => (
          <Link key={path} href={path} className="card card-hover p-5 space-y-1.5">
            <div className="mono text-sm font-semibold" style={{ color: "var(--brand-strong)" }}>{path}</div>
            <p className="text-sm" style={{ color: "var(--muted)" }}>{desc}</p>
          </Link>
        ))}
      </div>
      <section className="card space-y-3 p-5">
        <h2 className="text-lg font-semibold">Bittensor tools and chain source</h2>
        <p>Use the upstream Bittensor CLI and Python SDK to read the Bittensor tool catalog.</p>
        <pre className="overflow-x-auto"><code>btcli tools</code></pre>
        <pre className="overflow-x-auto"><code>{"import bittensor as bt\nbt.intents.list_tools()"}</code></pre>
        <p><a className="link-underline" href="https://preview.bittensor.com/docs/agents">Bittensor agent documentation</a> links to the upstream Rust source search and transaction schemas. MCPServer.in publishes its own MCP schemas and JavaScript and TypeScript source.</p>
      </section>
    </div>
  );
}
