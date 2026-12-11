import type { Metadata } from "next";
import Link from "next/link";
import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import { siteUrl } from "@/lib/env";

export const metadata: Metadata = {
  title: "Tutorials — Build & Deploy Production MCP 2026-07-28 Servers",
  description: "End-to-end tutorials for building TypeScript (Next.js 16 mcp-handler) and Python FastMCP servers with asia-south1 hosting and OAuth 2.1 PKCE.",
  alternates: { canonical: "/docs/tutorials", types: { "text/markdown": "/llms.mdx/docs/docs-tutorials/content.md" } },
};

const TUTORIALS = [
  {
    title: "Tutorial 1: Build a Next.js 16 Streamable HTTP MCP Server with mcp-handler v2",
    duration: "25 min",
    level: "Intermediate",
    summary: "Create /api/mcp using mcp-handler@^2, define Zod-validated tools, and publish RFC 9728 OAuth metadata.",
    href: "/guides/build",
  },
  {
    title: "Tutorial 2: Build a Python FastMCP Server for UPI & GSTN Workflows",
    duration: "20 min",
    level: "Beginner",
    summary: "Author typed Python @mcp.tool() handlers, test with MCP Inspector, and deploy a non-root Docker image.",
    href: "/guides",
  },
  {
    title: "Tutorial 3: Sync Official MCP Registry & Verify Repo + Package Proofs",
    duration: "15 min",
    level: "Advanced",
    summary: "Paginate registry.modelcontextprotocol.io/v0.1/servers, probe GitHub + npm/PyPI, and emit SHA-256 evidence.",
    href: "/global",
  },
];

export default function TutorialsPage() {
  const base = siteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "MCPServer.in End-to-End Tutorials",
    url: `${base}/docs/tutorials`,
  };

  return (
    <div className="shell py-12 space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="max-w-[74ch] space-y-2">
        <p className="eyebrow">Docs · Tutorials</p>
        <h1 className="h2">End-to-End MCP Server Tutorials</h1>
        <p className="lede">Hands-on engineering labs from local stdio prototyping to production asia-south1 deployment.</p>
        <CopyMarkdownButton markdownUrl="/llms.mdx/docs/docs-tutorials/content.md" />
      </header>
      <div className="grid gap-5 md:grid-cols-3">
        {TUTORIALS.map((t) => (
          <Link key={t.title} href={t.href} className="card card-hover p-6 flex flex-col gap-3">
            <span className="mono text-xs" style={{ color: "var(--brand-strong)" }}>{t.level} · {t.duration}</span>
            <h2 className="text-base font-semibold">{t.title}</h2>
            <p className="text-sm leading-relaxed" style={{ color: "var(--muted)" }}>{t.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
