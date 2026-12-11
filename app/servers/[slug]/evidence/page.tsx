import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import { Suspense } from "react";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { EvidenceLedger } from "@/components/evidence-ledger";
import { Pill, VerifiedPill } from "@/components/ui/pill";
import { contentDigest } from "@/lib/digest";
import { getEvidence, getServer } from "@/lib/queries";
import { servers } from "@/lib/data/servers";

export function generateStaticParams() {
  return servers.map((server) => ({ slug: server.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const server = await getServer(slug);
  return {
    title: server ? `Evidence ledger — ${server.title}` : "Evidence ledger",
    description: server
      ? `Append-only evidence rows for ${server.title}, each with a source URL and sha256 proof hash.`
      : undefined,
    robots: server?.verified ? undefined : { index: false, follow: true },
    alternates: { canonical: `/servers/${slug}/evidence` },
  };
}

/**
 * The ledger is deliberately never cached: `await headers()` opts this route
 * out of the static cache so a reader always sees the latest appended rows.
 */
async function Ledger({ slug }: { slug: string }) {
  const requestHeaders = await headers();
  const region = requestHeaders.get("x-vercel-id")?.split("::")[0] ?? "asia-south1";

  const server = await getServer(slug);
  if (!server) notFound();
  const rows = await getEvidence(server.id);
  const chainDigest = contentDigest(rows.map((r) => r.proofHash));

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Pill>rows: {rows.length}</Pill>
        <Pill>append-only</Pill>
        <Pill>request {requestHeaders.get("x-request-id")?.slice(0, 8) ?? "live"}</Pill>
        <Pill>served from {region}</Pill>
        <Pill tone="brand">chain {chainDigest.slice(0, 12)}</Pill>
      </div>

      <div className="mt-6">
        <EvidenceLedger rows={rows} />
      </div>

      <section className="card mt-8 p-6">
        <h2 className="text-[15px] font-semibold">How to read a row</h2>
        <dl className="mt-3 grid gap-3 text-[13px] md:grid-cols-2">
          {[
            {
              k: "claim",
              v: "One falsifiable statement. “Tool X is registered in v2.3.1” — not “this server is good”.",
            },
            {
              k: "source",
              v: "A URL that a stranger can open. Registry metadata, a package page, a spec clause or a commit.",
            },
            {
              k: "proof hash",
              v: "sha256 over the canonicalised claim, source and verifier. If the source changes, the hash no longer matches and a new row is required.",
            },
            {
              k: "verifier",
              v: "Who checked it. Human auditors are named; automated checks run as ledger-bot@mcpserver.in.",
            },
          ].map((item) => (
            <div key={item.k}>
              <dt className="mono text-[11px]" style={{ color: "var(--brand)" }}>
                {item.k}
              </dt>
              <dd style={{ color: "var(--muted)" }}>{item.v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-[12.5px]" style={{ color: "var(--muted)" }}>
          Database-level enforcement:{" "}
          <code className="mono" style={{ color: "var(--foreground)" }}>
            REVOKE UPDATE, DELETE ON evidence FROM app_role;
          </code>{" "}
          — the application cannot rewrite history even if a bug tried to.
        </p>
      </section>
    </>
  );
}

export default async function EvidencePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const server = await getServer(slug);

  return (
    <div className="shell py-10">
      <nav aria-label="Breadcrumb" className="mono flex items-center gap-1.5 text-[11px]" style={{ color: "var(--muted)" }}>
        <Link href="/servers" className="link-underline">
          directory
        </Link>
        <span>/</span>
        <Link href={`/servers/${slug}`} className="link-underline">
          {server?.name ?? slug}
        </Link>
        <span>/</span>
        <span>evidence</span>
      </nav>

      <header className="mt-4">
        <div className="flex flex-wrap items-center gap-2">
          <VerifiedPill verified={server?.verified ?? false} />
          <Pill tone="brand">append-only ledger</Pill>
        </div>
        <h1 className="h2 mt-3">Evidence ledger</h1>
        <p className="lede mt-2 max-w-[70ch]">
          {server ? server.title : slug} — every capability claim with the source it was read from and
          the hash that pins it.
        </p>
        <div className="mt-3"><CopyMarkdownButton markdownUrl={`/llms.mdx/docs/evidence-${slug}/content.md`} /></div>
      </header>

      <Suspense
        fallback={
          <div className="mt-6 grid gap-2.5" aria-busy="true">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card h-24 animate-pulse" style={{ background: "var(--surface-2)" }} />
            ))}
          </div>
        }
      >
        <Ledger slug={slug} />
      </Suspense>
    </div>
  );
}
