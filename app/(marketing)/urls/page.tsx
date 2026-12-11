import type { Metadata } from "next";
import Link from "next/link";
import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import { categories } from "@/lib/data/servers";
import { HUB_DOCS, DOCS_DISCOVERY } from "@/lib/docs-hub";
import { markdownUrl } from "@/lib/seo/crawling";

export const metadata: Metadata = {
  title: "Public URL Index",
  description: "Browse public MCPServer.in documentation, trust pages, catalogs, and crawler endpoints.",
  alternates: { canonical: "/urls", types: { "text/markdown": markdownUrl("urls") } },
};

export default function UrlsInventoryPage() {
  const groups = [
    {
      label: "MCP directories by category",
      links: [
        { name: "India MCP Server Directory", href: "/servers" },
        { name: "Global MCP Server Directory", href: "/global" },
        ...categories.map((category) => ({ name: category.name, href: `/servers/category/${category.slug}` })),
      ],
    },
    { label: "Guides and public policies", links: HUB_DOCS.map((doc) => ({ name: doc.title, href: doc.path })) },
    { label: "Machine-readable discovery", links: DOCS_DISCOVERY },
  ];
  return (
    <div className="shell space-y-7 py-12">
      <header className="space-y-3">
        <h1 className="h1">Public URL index</h1>
        <p className="lede">Browse the public pages and endpoints in this release.</p>
        <CopyMarkdownButton markdownUrl={markdownUrl("urls")} />
      </header>
      {groups.map(({ label, links }) => (
        <section key={label} className="card space-y-3 p-5">
          <h2 className="text-lg font-semibold">{label}</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {links.map(({ name, href }) => <li key={href}><Link className="link-underline break-words" prefetch={false} href={href}>{name}</Link></li>)}
          </ul>
        </section>
      ))}
    </div>
  );
}
