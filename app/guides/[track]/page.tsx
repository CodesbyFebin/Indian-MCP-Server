import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pill } from "@/components/ui/pill";
import { guideTracks, guidesByTrack } from "@/lib/data/guides";
import { formatDate } from "@/lib/utils";

export function generateStaticParams() {
  return guideTracks.map((track) => ({ track: track.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ track: string }>;
}): Promise<Metadata> {
  const { track } = await params;
  const meta = guideTracks.find((t) => t.slug === track);
  return {
    title: meta ? `${meta.name} guides` : "Guides",
    description: meta?.description,
    alternates: { canonical: `/guides/${track}` },
  };
}

export default async function GuideTrackPage({ params }: { params: Promise<{ track: string }> }) {
  const { track } = await params;
  const meta = guideTracks.find((t) => t.slug === track);
  if (!meta) notFound();
  const items = guidesByTrack(track);

  return (
    <div className="shell py-12">
      <nav aria-label="Breadcrumb" className="mono flex items-center gap-1.5 text-[11px]" style={{ color: "var(--muted)" }}>
        <Link href="/guides" className="link-underline">
          guides
        </Link>
        <span>/</span>
        <span>{track}</span>
      </nav>

      <header className="mt-4 max-w-[70ch]">
        <p className="eyebrow">{track}</p>
        <h1 className="h2 mt-2">{meta.name}</h1>
        <p className="lede mt-3">{meta.description}</p>
        <div className="mt-4">
          <Pill>{items.length} guides</Pill>
        </div>
        <div className="mt-3"><CopyMarkdownButton markdownUrl={`/llms.mdx/docs/guide-${track}/content.md`} /></div>
      </header>

      <div className="mt-8 grid gap-3 md:grid-cols-2">
        {items.map((guide) => (
          <Link
            key={guide.slug}
            href={`/guides/${guide.track}/${guide.slug}`}
            className="card card-hover flex flex-col gap-2 p-5"
          >
            <h2 className="text-[15px] font-medium">{guide.title}</h2>
            <p className="text-[13px] leading-relaxed" style={{ color: "var(--muted)" }}>
              {guide.summary}
            </p>
            <p className="mono mt-auto pt-2 text-[11px]" style={{ color: "var(--muted)" }}>
              {guide.minutes} min · updated {formatDate(guide.updatedAt)}
            </p>
          </Link>
        ))}
      </div>

      <nav className="mt-12 flex flex-wrap gap-1.5" aria-label="Other tracks">
        {guideTracks
          .filter((t) => t.slug !== track)
          .map((t) => (
            <Link key={t.slug} href={`/guides/${t.slug}`} className="pill">
              {t.name}
            </Link>
          ))}
      </nav>
    </div>
  );
}
