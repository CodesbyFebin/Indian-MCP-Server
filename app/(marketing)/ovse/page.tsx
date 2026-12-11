import type { Metadata } from "next";
import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import { VerificationPanel } from "@/components/ovse/verification-panel";
import { OVSE_DESCRIPTION, OVSE_MARKDOWN, OVSE_PATH, OVSE_TITLE } from "@/lib/ovse/page-content";

export const metadata: Metadata = {
  title: OVSE_TITLE,
  description: OVSE_DESCRIPTION,
  alternates: { canonical: OVSE_PATH, types: { "text/markdown": OVSE_MARKDOWN } },
  openGraph: { title: OVSE_TITLE, description: OVSE_DESCRIPTION, url: OVSE_PATH, images: [{ url: "/og/default.png", alt: "MCPServer.in directory and developer workspace" }] },
};

export default function OvsePage() {
  return (
    <div className="shell space-y-6 py-12">
      <header className="max-w-3xl space-y-3">
        <h1 className="h1">{OVSE_TITLE}</h1>
        <p className="lede">{OVSE_DESCRIPTION}</p>
        <p>The server verifies a detached Ed25519 signature with a demonstration key. It accepts only the sample selector and makes no identity determination.</p>
      </header>
      <VerificationPanel />
      <section className="max-w-3xl space-y-3">
        <h2 className="h2">Connect your MCP client</h2>
        <p>Use <code>/api/ovse/mcp</code> for Streamable HTTP or configure your client to launch <code>node services/ovse/stdio.mjs</code> for STDIO.</p>
        <CopyMarkdownButton markdownUrl={OVSE_MARKDOWN} />
      </section>
    </div>
  );
}
