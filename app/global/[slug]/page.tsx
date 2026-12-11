import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getGlobalServerBySlug, globalServers } from "@/lib/data/global-servers";
import { siteUrl } from "@/lib/env";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return globalServers.slice(0, 200).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const server = getGlobalServerBySlug(slug);
  if (!server) {
    return { title: "Server Not Found — Global MCP Directory" };
  }
  return {
    title: `${server.name} — Global MCP Directory`,
    description: server.verified ? server.tagline : "Unverified global MCP catalog entry.",
    robots: server.verified ? undefined : { index: false, follow: true },
    alternates: { canonical: `/global/${server.slug}` },
  };
}

export default async function GlobalServerDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const server = getGlobalServerBySlug(slug);
  if (!server) notFound();

  const base = siteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: server.name,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Cross-platform",
    url: `${base}/global/${server.slug}`,
    codeRepository: server.repositoryUrl,
    description: server.verified ? server.tagline : "Unverified global MCP catalog entry.",
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="shell flex-1 py-10 space-y-8">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        <div className="flex flex-wrap items-center gap-2 text-xs" style={{ color: "var(--muted)" }}>
          <Link href="/global" className="underline">
            Global Directory
          </Link>
          <span>/</span>
          <span className="mono">{server.slug}</span>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="card p-6 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="mono rounded-full px-2.5 py-0.5 text-xs font-medium"
                  style={{ background: "var(--brand-soft)", color: "var(--brand-strong)" }}
                >
                  {server.sourceDirectory}
                </span>
                <span className="mono text-xs" style={{ color: "var(--muted)" }}>
                  {server.category} · {server.transport}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="mono rounded-full px-2.5 py-0.5 text-xs font-medium"
                  style={{
                    background: server.verified ? "var(--brand-soft)" : "var(--surface)",
                    color: server.verified ? "var(--brand-strong)" : "var(--muted)",
                    border: "1px solid var(--border)",
                  }}
                >
                  {server.verified ? "VERIFIED (HTTP 200 Repo + Published Package)" : `UNVERIFIED (${server.unverifiedReason ?? "pending_live_probe"})`}
                </span>
              </div>
              <h1 className="text-3xl font-semibold tracking-tight">{server.name}</h1>
              <CopyMarkdownButton markdownUrl={`/llms.mdx/docs/global-${server.slug}/content.md`} />
              <p className="text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                {server.tagline}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={server.repositoryUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-brand text-xs"
                >
                  Source Repository
                </a>
                <a
                  href={server.sourceDirectoryUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-ghost text-xs"
                >
                  Upstream Directory
                </a>
              </div>
            </div>

            {server.sha256Proof ? (
              <div className="card p-6 space-y-3">
                <h2 className="text-base font-semibold">Live Registry Evidence Proof</h2>
                <dl className="mono grid gap-2 text-xs">
                  <div><strong>Repository HTTP:</strong> {server.repoHttpStatus ?? "N/A"} ({server.repositoryUrl})</div>
                  <div><strong>Package Check ({server.packageRegistry}):</strong> HTTP {server.packageHttpStatus ?? "N/A"} ({server.packageCheckUrl || server.packageName})</div>
                  <div className="break-all"><strong>SHA-256 Proof:</strong> {server.sha256Proof}</div>
                  <div><strong>Checked At:</strong> {server.lastIndexedAt}</div>
                </dl>
              </div>
            ) : null}

            <div className="card p-6 space-y-3">
              <h2 className="text-base font-semibold">Connect to this server</h2>
              <p>See the source repository for the package’s installation instructions, connection details and authentication requirements.</p>
            </div>
          </div>

          <aside className="card p-6 space-y-4 h-fit">
            <h2 className="text-base font-semibold">Registry Record</h2>
            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <dt style={{ color: "var(--muted)" }}>Package</dt>
                <dd className="mono text-right">{server.packageName}</dd>
              </div>
              <div className="flex justify-between">
                <dt style={{ color: "var(--muted)" }}>Last Indexed</dt>
                <dd className="mono">{server.lastIndexedAt.slice(0, 10)}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </div>
  );
}
