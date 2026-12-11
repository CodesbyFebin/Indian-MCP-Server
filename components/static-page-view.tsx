import Link from "next/link";
import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import { STATIC_PAGES, getStaticPageBySlug } from "@/lib/data/static-pages";
import { siteUrl } from "@/lib/env";

export function StaticPageView({ slug }: { slug: string }) {
  const page = getStaticPageBySlug(slug);
  if (!page) return null;
  const base = siteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": page.schemaType,
    name: page.title,
    description: page.description,
    url: `${base}/${page.slug}`,
    dateModified: page.updatedAt,
    publisher: { "@type": "Organization", name: "MCPServer.in", url: base },
  };

  return (
    <div className="shell py-12 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <header className="max-w-[74ch] space-y-2">
        <p className="eyebrow">{page.eyebrow}</p>
        <h1 className="h2">{page.title}</h1>
        <p className="lede">{page.description}</p>
        <p className="mono text-xs" style={{ color: "var(--muted)" }}>
          Last updated: {page.updatedAt} · Canonical: https://www.mcpserver.in/{page.slug}
        </p>
        <CopyMarkdownButton markdownUrl={`/llms.mdx/docs/${page.slug}/content.md`} />
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {page.sections.map((sec) => (
          <section key={sec.heading} className="card p-6 space-y-3">
            <h2 className="text-base font-semibold">{sec.heading}</h2>
            {sec.body.map((p) => (
              <p key={p} className="text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>

      <section className="card p-6 space-y-3">
        <h2 className="text-sm font-semibold">Trust, Legal &amp; Documentation Index</h2>
        <div className="flex flex-wrap gap-2">
          {STATIC_PAGES.map((p) => (
            <Link key={p.slug} href={`/${p.slug}`} className="pill text-xs">
              /{p.slug}
            </Link>
          ))}
          <Link href="/docs" className="pill pill-brand text-xs">/docs</Link>
          <Link href="/urls" className="pill pill-brand text-xs">/urls</Link>
        </div>
      </section>
    </div>
  );
}
