import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ServerCard } from "@/components/server-card";
import { Pill } from "@/components/ui/pill";
import { categories, evidenceFor } from "@/lib/data/servers";
import { listServers } from "@/lib/queries";

export function generateStaticParams() {
  return categories.map((category) => ({ category: category.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const match = categories.find((c) => c.slug === category);
  return {
    title: match ? `${match.name} MCP servers` : "Category",
    description: match?.description,
    alternates: { canonical: `/servers/category/${category}` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const match = categories.find((c) => c.slug === category);
  if (!match) notFound();
  const servers = await listServers({ category });

  return (
    <div className="shell py-12">
      <nav aria-label="Breadcrumb" className="mono flex items-center gap-1.5 text-[11px]" style={{ color: "var(--muted)" }}>
        <Link href="/servers" className="link-underline">
          directory
        </Link>
        <span>/</span>
        <span>{category}</span>
      </nav>

      <header className="mt-4 max-w-[70ch]">
        <p className="eyebrow">Category</p>
        <h1 className="h2 mt-2">{match.name}</h1>
        <p className="lede mt-3">{match.description}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Pill>{servers.length} servers</Pill>
          <Pill>{servers.reduce((a, s) => a + s.tools.length, 0)} tools</Pill>
          <Pill>{servers.filter((s) => s.verified).length} verified</Pill>
        </div>
        <div className="mt-3"><CopyMarkdownButton markdownUrl={`/llms.mdx/docs/category-${category}/content.md`} /></div>
      </header>

      <h2 className="mt-8 text-lg font-semibold">Servers in {match.name}</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {servers.map((server) => (
          <ServerCard key={server.id} server={server} evidenceCount={evidenceFor(server.id).length} />
        ))}
      </div>

      {servers.length === 0 ? (
        <p className="card mt-6 p-8 text-center text-[13px]" style={{ color: "var(--muted)" }}>
          No servers in this category yet. Submit one through the console and it will appear after review.
        </p>
      ) : null}

      <nav className="mt-12 flex flex-wrap gap-1.5" aria-label="Other categories">
        {categories
          .filter((c) => c.slug !== category)
          .map((c) => (
            <Link key={c.slug} href={`/servers/category/${c.slug}`} className="pill">
              {c.name}
            </Link>
          ))}
      </nav>
    </div>
  );
}
