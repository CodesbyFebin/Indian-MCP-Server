import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowRight, Braces, Plug, Terminal } from "lucide-react";
import { StdioWorkspace } from "@/components/stdio/workspace";
import { WORKSPACE_DESCRIPTION, WORKSPACE_PATH, WORKSPACE_TITLE } from "@/lib/stdio/content";
import { getProjectStatics } from "@/lib/statics";
import { formatNumber } from "@/lib/utils";

export const metadata: Metadata = {
  title: "STDIO Workspace · Build local MCP servers, plugins & connectors",
  description: WORKSPACE_DESCRIPTION,
  alternates: {
    canonical: WORKSPACE_PATH,
    types: { "text/markdown": "/llms.mdx/docs/stdio-workspace/content.md" },
  },
  openGraph: {
    type: "website",
    title: "STDIO Workspace · Build local MCP servers, plugins & connectors",
    description: WORKSPACE_DESCRIPTION,
    url: WORKSPACE_PATH,
    images: [{ url: "/og/default.png", width: 1200, height: 630, alt: "MCPServer.in developer workspace" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og/default.png"],
    title: "STDIO Workspace · Build local MCP servers, plugins & connectors",
    description: WORKSPACE_DESCRIPTION,
  },
};

const steps = [
  {
    icon: Braces,
    title: "Design a custom MCP tool",
    text: "Define required string inputs and use them in a text template. Run a live preview against example arguments before exporting.",
  },
  {
    icon: Plug,
    title: "Add an HTTPS connector",
    text: "Turn any HTTPS JSON API into a read-only MCP tool. Add an environment variable name if the API requires a bearer token.",
  },
  {
    icon: Terminal,
    title: "Export & run locally",
    text: "Download the Node.js 22 project ZIP, install dependencies, and load the generated config in Claude Desktop, Cursor, or VS Code.",
  },
];

export default function StdioWorkspacePage() {
  const statics = getProjectStatics();

  return (
    <div className="shell pb-10">
      <header className="mx-auto max-w-4xl py-12 text-center sm:py-16">
        <div className="section-marker mx-auto justify-center">
          <span>STDIO Workspace · Local MCP Forge · MCP {statics.mcpSpec}</span>
        </div>
        <h1 className="display mt-4">{WORKSPACE_TITLE}</h1>
        <p className="lede mx-auto mt-4 max-w-[54ch]">{WORKSPACE_DESCRIPTION}</p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <span className="pill pill-brand">{statics.stdioStarterKindsCount} tool &amp; connector kinds</span>
          <span className="pill">{formatNumber(statics.totalIndiaServers)} India servers indexed</span>
          <span className="pill">{statics.clientIntegrationsCount} supported MCP clients</span>
          <span className="pill">Node.js 22 + Claude / VS Code export</span>
        </div>

        <a className="btn-elite mt-7" href="#workspace">
          Open workspace <ArrowDown size={16} aria-hidden />
        </a>
        <div className="mt-3"><CopyMarkdownButton markdownUrl="/llms.mdx/docs/stdio-workspace/content.md" /></div>
      </header>

      <StdioWorkspace />

      <section aria-labelledby="guide" className="pt-14">
        <div className="section-marker mb-3">
          <span>Workflow</span>
        </div>
        <h2 className="h2" id="guide">
          Build, connect, run
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }) => (
            <article className="card card-hover notch-corner p-6" key={title}>
              <Icon size={22} style={{ color: "var(--accent)" }} aria-hidden="true" />
              <h3 className="mt-3 font-heading text-lg font-semibold uppercase tracking-wide">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#c0c0c0]">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="faq" className="mt-14 max-w-3xl space-y-4">
        <div className="section-marker mb-2">
          <span>FAQ</span>
        </div>
        <h2 className="h2" id="faq">
          Workspace FAQ
        </h2>
        <details className="card p-4">
          <summary className="cursor-pointer font-semibold">
            How do I share a tool across projects?
          </summary>
          <p className="mt-2 text-sm leading-relaxed text-[#c0c0c0]">
            Save the tool and export it as a plugin. Install the plugin JSON in another workspace to
            add its tools. The workspace checks for duplicate tool names before applying an import.
          </p>
        </details>
        <details className="card p-4">
          <summary className="cursor-pointer font-semibold">
            Where does my MCP server run?
          </summary>
          <p className="mt-2 text-sm leading-relaxed text-[#c0c0c0]">
            Your MCP client launches the exported Node.js process on your machine and exchanges
            JSON-RPC over standard input and output. The browser previews templates and shows
            connector requests before export.
          </p>
        </details>
        <details className="card p-4">
          <summary className="cursor-pointer font-semibold">
            Can I add custom JavaScript?
          </summary>
          <p className="mt-2 text-sm leading-relaxed text-[#c0c0c0]">
            Edit the exported server.mjs file locally to add handlers or integrate an SDK. The
            browser workspace edits the declarative project JSON. Keep a copy of the generated
            project to preserve hand-edited runtime code.
          </p>
        </details>
        <p className="flex flex-wrap gap-5 pt-2 text-sm">
          <Link href="/protocol" className="link-underline inline-flex items-center gap-1">
            MCP protocol <ArrowRight size={15} />
          </Link>
          <Link href="/servers" className="link-underline inline-flex items-center gap-1">
            Browse {formatNumber(statics.totalIndiaServers)} India servers <ArrowRight size={15} />
          </Link>
          <a href="/llms.mdx/docs/stdio-workspace/content.md" className="link-underline">
            Workspace docs in Markdown
          </a>
        </p>
      </section>
    </div>
  );
}
