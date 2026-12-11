import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CodeBlock } from "@/components/code-block";
import { Pill } from "@/components/ui/pill";
import { guideTracks, guides, guidesByTrack } from "@/lib/data/guides";
import { formatDate } from "@/lib/utils";

export function generateStaticParams() {
  return guides.slice(0, 120).map((guide) => ({ track: guide.track, slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ track: string; slug: string }>;
}): Promise<Metadata> {
  const { track, slug } = await params;
  const guide = guides.find((g) => g.track === track && g.slug === slug);
  if (!guide) return { title: "Guide not found" };
  return {
    title: guide.title,
    description: guide.summary,
    alternates: { canonical: `/guides/${track}/${slug}` },
    openGraph: { title: guide.title, description: guide.summary, type: "article" },
  };
}

export default async function GuidePage({
  params,
}: {
  params: Promise<{ track: string; slug: string }>;
}) {
  const { track, slug } = await params;
  const guide = guides.find((g) => g.track === track && g.slug === slug);
  const trackMeta = guideTracks.find((t) => t.slug === track);
  if (!guide || !trackMeta) notFound();

  const siblings = guidesByTrack(track).filter((g) => g.slug !== slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: guide.title,
    description: guide.summary,
    dateModified: guide.updatedAt,
    timeRequired: `PT${guide.minutes}M`,
    articleSection: trackMeta.name,
    publisher: { "@type": "Organization", name: "mcpserver.in" },
    keywords: guide.targetKeyword,
  };

  return (
    <div className="shell py-10">
      <nav aria-label="Breadcrumb" className="mono flex flex-wrap items-center gap-1.5 text-[11px]" style={{ color: "var(--muted)" }}>
        <Link href="/guides" className="link-underline">
          guides
        </Link>
        <span>/</span>
        <Link href={`/guides/${track}`} className="link-underline">
          {trackMeta.name.toLowerCase()}
        </Link>
        <span>/</span>
        <span>{slug}</span>
      </nav>

      <div className="mt-4 grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <article>
          <header>
            <div className="flex flex-wrap items-center gap-2">
              <Pill tone="brand">{trackMeta.name}</Pill>
              <Pill>{guide.minutes} min read</Pill>
              <Pill>updated {formatDate(guide.updatedAt)}</Pill>
            </div>
            <h1 className="h2 mt-3">{guide.title}</h1>
      <div className="mt-2"><CopyMarkdownButton markdownUrl={`/llms.mdx/docs/guide-${guide.track}--${guide.slug}/content.md`} /></div>
            <p className="lede mt-3">{guide.summary}</p>
          </header>

          <div className="prose-body mt-8">
            {guide.sections.map((section) => (
              <section key={section.heading}>
                <h2 id={section.heading.toLowerCase().replace(/[^a-z0-9]+/g, "-")}>{section.heading}</h2>
                {section.body.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
                {section.code ? <CodeBlock code={section.code} className="my-4" /> : null}
              </section>
            ))}
          </div>

          <footer className="card mt-10 p-5">
            <p className="eyebrow">Next</p>
            <ul className="mt-2 grid gap-2 text-[13px]">
              {siblings.slice(0, 3).map((sibling) => (
                <li key={sibling.slug}>
                  <Link href={`/guides/${sibling.track}/${sibling.slug}`} className="link-underline">
                    {sibling.title}
                  </Link>
                </li>
              ))}
            </ul>
          </footer>
        </article>

        <aside className="grid gap-4 self-start lg:sticky lg:top-20">
          <div className="card p-4">
            <p className="eyebrow">On this page</p>
            <ol className="mt-2 grid gap-1.5 text-[12.5px]">
              {guide.sections.map((section) => (
                <li key={section.heading}>
                  <a
                    href={`#${section.heading.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                    style={{ color: "var(--muted)" }}
                  >
                    {section.heading}
                  </a>
                </li>
              ))}
            </ol>
          </div>

          <div className="card p-4">
            <p className="eyebrow">Track</p>
            <p className="mt-1 text-[12.5px]" style={{ color: "var(--muted)" }}>
              {trackMeta.description}
            </p>
            <Link href={`/guides/${track}`} className="link-underline mt-2 inline-block text-[12.5px]">
              All {trackMeta.name.toLowerCase()} guides →
            </Link>
          </div>

          <div className="card p-4">
            <p className="eyebrow">Endpoint</p>
            <p className="mono mt-1 text-[11.5px]" style={{ color: "var(--muted)" }}>
              https://www.mcpserver.in/api/mcp
            </p>
            <Link href="/playground" className="btn btn-ghost mt-3 w-full text-[12.5px]">
              Test it in the playground
            </Link>
          </div>
        </aside>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
