import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@/components/code-block";
import { Pill } from "@/components/ui/pill";
import { directoryStats } from "@/lib/data/servers";

export const metadata: Metadata = {
  title: "Methodology — how a claim becomes an evidence row",
  description:
    "The five checks a server passes before it is listed, how proof hashes are computed, and what verification does and does not claim.",
  alternates: { canonical: "/methodology" },
};

const proofCode = `sha256(
  normalize(claim) + "\\u0000" + source_url + "\\u0000" + verifier
)

// normalize: trim, collapse whitespace, lowercase
// stored as: sha256:<64 hex chars>`;

const checks = [
  {
    n: "01",
    title: "Manifest check",
    body: "The published server.json is read and compared with the package that actually ships. A tool that exists in the docs but not in the manifest is not counted.",
    source: "registry_query",
  },
  {
    n: "02",
    title: "Package publication",
    body: "The version is confirmed on npm or PyPI, including provenance where the registry publishes it. A git tag alone is not a release.",
    source: "package_listing",
  },
  {
    n: "03",
    title: "Spec conformance",
    body: "The transport, the tool annotations and the error shape are checked against the protocol profile the server declares. A server that claims streamable HTTP and speaks SSE fails here.",
    source: "spec_clause",
  },
  {
    n: "04",
    title: "Repo-level check",
    body: "One claim is traced into the source: a scope guard, a sandbox flag, a row cap, a consent check. This is the row that catches a description drifting from the code.",
    source: "repo_commit",
  },
  {
    n: "05",
    title: "Live call",
    body: "For a hosted server, one read-only call is made and its latency and response shape recorded. For a stdio-only server this step is skipped and marked as skipped, not passed.",
    source: "registry_query",
  },
];

export default function MethodologyPage() {
  return (
    <div className="shell py-12">
      <header className="max-w-[72ch]">
        <p className="eyebrow">Methodology</p>
        <h1 className="h2 mt-2">Five checks, then a hash</h1>
        <p className="lede mt-3">
          A directory is only as good as its weakest listing, so the bar here is deliberately narrow:
          every claim on a server page has to be a fact someone else can re-derive from a URL.{" "}
          {directoryStats.totalEvidence} rows back the {directoryStats.totalServers} listings in this
          index.
        </p>
      <div className="mt-3"><CopyMarkdownButton markdownUrl="/llms.mdx/docs/methodology/content.md" /></div>
      </header>

      <section className="mt-10">
        <div className="grid gap-3 md:grid-cols-2">
          {checks.map((check) => (
            <article key={check.n} className="card p-5">
              <div className="flex items-center justify-between">
                <span className="mono text-[11px]" style={{ color: "var(--brand)" }}>
                  {check.n}
                </span>
                <Pill tone="accent">{check.source}</Pill>
              </div>
              <h2 className="mt-2 text-[15px] font-semibold">{check.title}</h2>
              <p className="mt-1.5 text-[13px] leading-relaxed" style={{ color: "var(--muted)" }}>
                {check.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      <div className="prose-body mt-12 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 id="evidence">The proof hash</h2>
          <p>
            Each row hashes the canonicalised claim, the source URL and the verifier. It is not a
            signature over the source document — it is a commitment to the tuple, which is what makes
            an in-place edit detectable. If the claim text changes, the hash changes, and the ledger
            shows two rows where there should be one.
          </p>
          <CodeBlock code={proofCode} label="lib/evidence.ts" />

          <h2>Why append-only, enforced in the database</h2>
          <p>
            Application-level discipline fails under pressure — someone runs a migration, someone
            “fixes a typo”. The ledger is protected by a grant instead:
          </p>
          <CodeBlock
            code={`REVOKE UPDATE, DELETE ON evidence FROM app_role;
REVOKE UPDATE, DELETE ON audit_log FROM app_role;`}
            label="migrations/0002_append_only.sql"
          />
          <p>
            A correction is a new row that supersedes the old one. The reader sees the newest first and
            the history stays intact, which is the only version of this that survives an audit.

          </p>

          <h2>What verification does not claim</h2>
          <ul>
            <li>
              <strong>Not a security audit.</strong> Verified means the listed facts check out, not
              that the server is free of vulnerabilities.
            </li>
            <li>
              <strong>Not an endorsement.</strong> A verified server can still have a destructive tool
              with no confirmation gate; the listing says so explicitly.
            </li>
            <li>
              <strong>Not a compliance certificate.</strong> The DPDP fields describe the server&apos;s
              declared posture. Your obligations as a Data Fiduciary remain yours.
            </li>
            <li>
              <strong>Not permanent.</strong> Evidence has a verification date. A row from eight months
              ago is older than the current release.
            </li>
          </ul>

          <h2>Corrections and disputes</h2>
          <p>
            A maintainer can dispute a row. The dispute is itself appended, with the reason, and the
            listing shows the dispute until a reviewer resolves it by adding a superseding row. Nothing
            is deleted, so a reader can see that a claim was contested and how it was settled.
          </p>
        </div>

        <aside className="grid gap-4 self-start">
          <div className="card p-5">
            <p className="eyebrow">Ledger in numbers</p>
            <dl className="mt-3 grid gap-2 text-[13px]">
              {[
                ["servers listed", String(directoryStats.totalServers)],
                ["verified", String(directoryStats.verifiedServers)],
                ["evidence rows", String(directoryStats.totalEvidence)],
                ["tools indexed", String(directoryStats.totalTools)],
                ["categories", String(directoryStats.categories)],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between">
                  <dt style={{ color: "var(--muted)" }}>{k}</dt>
                  <dd className="mono">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="card p-5">
            <p className="eyebrow">See it on a real listing</p>
            <p className="mt-2 text-[13px]" style={{ color: "var(--muted)" }}>
              The UPI sandbox listing has four rows, including one that traces the sandbox flag into a
              test file.
            </p>
            <Link href="/servers/io.npci-upi-sandbox-mcp/evidence" className="btn btn-ghost mt-3 w-full">
              Open that ledger
            </Link>
          </div>

          <div className="card p-5">
            <p className="eyebrow">Related</p>
            <ul className="mt-2 grid gap-2 text-[13px]">
              <li>
                <Link href="/compliance/dpdp" className="link-underline">
                  DPDP position and redaction policy
                </Link>
              </li>
              <li>
                <Link href="/guides/security/redaction" className="link-underline">
                  Redaction in practice
                </Link>
              </li>
              <li>
                <Link href="/faq" className="link-underline">
                  Frequently asked questions
                </Link>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
