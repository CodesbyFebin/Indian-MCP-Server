import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import type { Metadata } from "next";
import Link from "next/link";
import { siteUrl } from "@/lib/env";

export const metadata: Metadata = {
  title: "MCP server — What is an MCP server? | MCPserver.in",
  description:
    "An MCP server is software that exposes tools, resources, or prompts through the Model Context Protocol so an AI client can interact with external systems over stdio or Streamable HTTP.",
  alternates: { canonical: "/learn/mcp-server" },
};

export default function LearnMcpServerPage() {
  const base = siteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: "What is an MCP server?",
    url: `${base}/learn/mcp-server`,
    description: "Model Context Protocol server architecture: tools, resources, prompts, stdio vs remote Streamable HTTP, discovery, and verification.",
  };

  return (
    <div className="shell py-12 space-y-8 max-w-[78ch]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="space-y-2">
        <p className="eyebrow">Learn MCP · Indexed Canonical Node</p>
        <h1 className="h2">What is an MCP server?</h1>
        <p className="lede">
          An MCP server is software that exposes tools, resources, or prompts through the Model Context Protocol so an AI client can interact with an external system over stdio or Streamable HTTP.
        </p>
        <CopyMarkdownButton markdownUrl="/llms.mdx/docs/learn-mcp-server/content.md" />
      </header>
      <section className="card p-6 space-y-4 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
        <h2 className="text-base font-semibold" style={{ color: "var(--foreground)" }}>Local vs Remote Servers</h2>
        <p>A local server runs on the same machine as the client over stdio. A remote server runs on another host over Streamable HTTP and enforces OAuth 2.1 PKCE (RFC 9728).</p>
        <h2 className="text-base font-semibold" style={{ color: "var(--foreground)" }}>How to Choose &amp; Verify a Server</h2>
        <p>Verify that the server has a resolvable public repository, a published package, and explicit tool schemas before granting credentials.</p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/servers" className="btn btn-brand text-xs">Browse India Directory</Link>
          <Link href="/global" className="btn btn-ghost text-xs">Browse Global Directory</Link>
          <Link href="/docs" className="btn btn-ghost text-xs">Open Docs Hub</Link>
        </div>
      </section>
    </div>
  );
}
