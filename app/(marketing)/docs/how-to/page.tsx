import type { Metadata } from "next";
import Link from "next/link";
import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import { siteUrl } from "@/lib/env";

export const metadata: Metadata = {
  title: "How-To Guides — MCP Client Setup, Auth, DPDP & Verification",
  description: "Step-by-step How-To recipes for connecting MCP servers, configuring RFC 9728 OAuth 2.1 PKCE, and verifying repositories + packages.",
  alternates: { canonical: "/docs/how-to", types: { "text/markdown": "/llms.mdx/docs/docs-how-to/content.md" } },
};

const HOWTOS = [
  {
    title: "How to connect a remote Streamable HTTP MCP server to Claude Desktop",
    steps: ["Mint a scoped bearer token in /credentials", "Add type: streamable-http in claude_desktop_config.json", "Verify tools/list returns verified schemas"],
    link: "/guides/clients/claude-desktop",
  },
  {
    title: "How to verify an MCP server repository and published package",
    steps: ["Confirm HTTP 200 on the public Git repository URL", "Confirm HTTP 200 on npm, PyPI, NuGet, or OCI registry", "Hash the canonical manifest with SHA-256 into the evidence ledger"],
    link: "/submit",
  },
  {
    title: "How to redact Aadhaar, PAN, and UPI VPAs at the asia-south1 edge",
    steps: ["Enable the DPDP PII Redaction middleware", "Run Verhoeff checksum validation on 12-digit Aadhaar candidates", "Mask matched tokens before model inference"],
    link: "/compliance/dpdp",
  },
  {
    title: "How to configure /llms.txt and /catalog/*.json for AI crawlers",
    steps: ["Allow GPTBot, ClaudeBot, PerplexityBot, and Google-Extended in robots.txt", "Expose concise Markdown links in /llms.txt", "Serve raw Markdown at /llms.mdx/docs/<slug>/content.md"],
    link: "/docs/crawlers-and-llms",
  },
];

export default function HowToPage() {
  const base = siteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "MCPServer.in How-To Guides",
    url: `${base}/docs/how-to`,
    step: HOWTOS.map((h, i) => ({ "@type": "HowToStep", position: i + 1, name: h.title, text: h.steps.join(" -> ") })),
  };

  return (
    <div className="shell py-12 space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="max-w-[74ch] space-y-2">
        <p className="eyebrow">Docs · How-To Guides</p>
        <h1 className="h2">How-To Guides (Step-by-Step MCP Recipes)</h1>
        <p className="lede">Concise, copy-pasteable procedures structured with Schema.org HowTo markup.</p>
        <CopyMarkdownButton markdownUrl="/llms.mdx/docs/docs-how-to/content.md" />
      </header>
      <div className="grid gap-5 md:grid-cols-2">
        {HOWTOS.map((h) => (
          <article key={h.title} className="card p-6 space-y-3">
            <h2 className="text-base font-semibold">{h.title}</h2>
            <ol className="list-decimal pl-5 space-y-1.5 text-sm" style={{ color: "var(--muted)" }}>
              {h.steps.map((s) => <li key={s}>{s}</li>)}
            </ol>
            <Link href={h.link} className="mono inline-block text-xs underline" style={{ color: "var(--brand-strong)" }}>Read full guide →</Link>
          </article>
        ))}
      </div>
    </div>
  );
}
