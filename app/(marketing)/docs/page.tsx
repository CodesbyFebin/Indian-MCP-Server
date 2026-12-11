import type { Metadata } from "next";
import Link from "next/link";
import { guides } from "@/lib/data/guides";
import { siteUrl } from "@/lib/env";
import { DocsHubIndex } from "@/components/docs-hub-index";
import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import { DOCS_DISCOVERY, HUB_DOCS } from "@/lib/docs-hub";
import { WORKSPACE_DESCRIPTION, WORKSPACE_PATH, WORKSPACE_TITLE } from "@/lib/stdio/content";

export const metadata: Metadata = {
  title: "Docs Hub — MCP Server Guides, How-To Guides, Tutorials & Crawler Indexing",
  description:
    "Official MCPServer.in Documentation Hub: MCP Server Guides, step-by-step How-To Guides, end-to-end Tutorials, and Search Engine + LLM Crawler indexing specs.",
  alternates: { canonical: "/docs", types: { "text/markdown": "/llms.mdx/docs/docs/content.md" } },
};

export default function DocsHubPage() {
  const base = siteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    headline: "MCPServer.in Documentation Hub",
    description: "Guides, how-to recipes, tutorials, and SEO/AEO/GEO crawler architecture for Model Context Protocol servers.",
    url: `${base}/docs`,
    publisher: { "@type": "Organization", name: "MCPServer.in", url: base },
  };

  const cards = [
    {
      href: "/ovse",
      eyebrow: "Live MCP verification",
      title: "OVSE signature verification",
      desc: "Compare the signed and altered synthetic samples over a real MCP connection.",
    },
    {
      href: "/stdio-workspace",
      eyebrow: "Local MCP development",
      title: "STDIO Workspace",
      desc: "Author tools, install reusable plugins, connect to HTTPS APIs, and export a local Node.js MCP server.",
    },
    {
      href: "/guides",
      eyebrow: "Playbooks",
      title: "MCP Server Guides",
      desc: "Searchable SEO, AEO, and GEO implementation guides across India DPIs and Global MCP servers.",
    },
    {
      href: "/docs/how-to",
      eyebrow: "Step-by-Step Recipes",
      title: "How-To Guides",
      desc: "Task-focused HowTo guides for Claude Desktop, Cursor, OAuth 2.1 PKCE, DPDP PII redaction, and SHA-256 verification.",
    },
    {
      href: "/docs/tutorials",
      eyebrow: "End-to-End Labs",
      title: "Tutorials",
      desc: "Build and deploy production MCP 2026-07-28 servers in Next.js 16 (mcp-handler v2), Python FastMCP, and asia-south1.",
    },
    {
      href: "/docs/crawlers-and-llms",
      eyebrow: "SEO · AEO · GEO",
      title: "Search & LLM Crawler Indexing",
      desc: "Robots directives, dynamic sitemaps, /llms.txt, /llms-full.txt, /llms.mdx/*, and JSON-LD Schema.org implementation.",
    },
    {
      href: "/learn/mcp-server",
      eyebrow: "Indexed Reference",
      title: "What is an MCP Server?",
      desc: "Canonical protocol overview: tools, resources, prompts, stdio vs Streamable HTTP, and verification.",
    },
    {
      href: "/urls",
      eyebrow: "Site Index",
      title: "Indexed & Canonical URLs",
      desc: "Complete machine-readable and human-readable URL inventory for www.mcpserver.in.",
    },
  ];

  return (
    <div className="shell py-12 space-y-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="max-w-[76ch] space-y-3">
        <p className="eyebrow">Documentation Hub · MCP 2026-07-28</p>
        <h1 className="h2">MCPServer.in Docs, How-To Guides &amp; Tutorials</h1>
        <p className="lede">
          Find integration guides, policy pages, raw Markdown, and tested MCP tools.
        </p>
        <CopyMarkdownButton markdownUrl="/llms.mdx/docs/docs/content.md" />
      </header>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="card card-hover p-6 flex flex-col gap-2">
            <span className="eyebrow">{c.eyebrow}</span>
            <h2 className="text-lg font-semibold">{c.title}</h2>
            <p className="text-sm leading-relaxed" style={{ color: "var(--muted)" }}>{c.desc}</p>
            <span className="mono mt-auto pt-3 text-xs" style={{ color: "var(--brand-strong)" }}>Open {c.href} →</span>
          </Link>
        ))}
      </div>

      <section className="card space-y-3 p-6" aria-labelledby="discovery-heading">
        <h2 id="discovery-heading" className="text-base font-semibold">Machine-readable discovery</h2>
        <ul className="grid gap-3 md:grid-cols-2">
          {DOCS_DISCOVERY.map((item) => (
            <li key={item.href} className="text-sm">
              <a href={item.href} className="link-underline">{item.name}</a>
              <p>{item.description}</p>
            </li>
          ))}
        </ul>
      </section>
      <DocsHubIndex entries={[
        { title: WORKSPACE_TITLE, path: WORKSPACE_PATH, summary: WORKSPACE_DESCRIPTION, slug: "stdio-workspace", category: "Developer guides" },
        ...HUB_DOCS.map(({ title, summary, slug, path }) => ({
          title, summary, slug, path,
          category: path.startsWith("/docs") || path === "/ovse" || path === "/code" ? "Developer guides" : "Company and policies",
        })),
      ]} />
      <section className="card p-6 space-y-3">
        <h2 className="text-base font-semibold">Featured Guides ({guides.length.toLocaleString()} total)</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {guides.slice(0, 6).map((g) => (
            <Link key={g.slug} href={`/guides/${g.track}/${g.slug}`} className="rounded-lg p-3 transition-colors" style={{ border: "1px solid var(--border)" }}>
              <div className="text-sm font-medium">{g.title}</div>
              <div className="mono text-xs mt-1" style={{ color: "var(--muted)" }}>/guides/{g.track}/{g.slug}</div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
