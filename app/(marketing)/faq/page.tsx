import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import type { Metadata } from "next";
import Link from "next/link";
import { faq } from "@/lib/data/content";
import { Pill } from "@/components/ui/pill";

export const metadata: Metadata = {
  title: "FAQ — the directory, the protocol and Indian compliance",
  description:
    "Answers on how servers are verified, which MCP spec version is served, what happens with tokens and scopes, and how DPDP and CERT-In obligations are handled.",
  alternates: { canonical: "/faq" },
};

const groups = [
  { key: "directory", label: "The directory" },
  { key: "protocol", label: "Protocol & endpoint" },
  { key: "india", label: "India & compliance" },
  { key: "hosting", label: "Hosting & pricing" },
] as const;

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((entry) => ({
      "@type": "Question",
      name: entry.question,
      acceptedAnswer: { "@type": "Answer", text: entry.answer },
    })),
  };

  return (
    <div className="shell py-12">
      <header className="max-w-[70ch]">
        <p className="eyebrow">FAQ</p>
        <h1 className="h2 mt-2">Questions that come up before a first call</h1>
        <p className="lede mt-3">
          If an answer here is thin, the longer version is in the guides or in a server&apos;s evidence
          ledger.
        </p>
      <div className="mt-3"><CopyMarkdownButton markdownUrl="/llms.mdx/docs/faq/content.md" /></div>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div className="grid gap-8">
          {groups.map((group) => (
            <section key={group.key} id={group.key} className="scroll-mt-24">
              <h2 className="text-[17px] font-semibold tracking-tight">{group.label}</h2>
              <div className="mt-3 grid gap-2">
                {faq
                  .filter((entry) => entry.group === group.key)
                  .map((entry) => (
                    <details key={entry.question} className="card group p-4">
                      <summary className="flex cursor-pointer items-start justify-between gap-3 text-[14px] font-medium">
                        {entry.question}
                        <span
                          className="mono mt-0.5 shrink-0 text-[11px] transition-transform group-open:rotate-45"
                          style={{ color: "var(--muted)" }}
                          aria-hidden
                        >
                          +
                        </span>
                      </summary>
                      <p className="mt-2 text-[13px] leading-relaxed" style={{ color: "var(--muted)" }}>
                        {entry.answer}
                      </p>
                    </details>
                  ))}
              </div>
            </section>
          ))}
        </div>

        <aside className="grid gap-4 self-start">
          <div className="card p-5">
            <p className="eyebrow">Still stuck</p>
            <p className="mt-2 text-[13px]" style={{ color: "var(--muted)" }}>
              The troubleshooting guides cover the four failures that account for almost every
              integration issue.
            </p>
            <Link href="/guides/troubleshooting/401-errors" className="btn btn-ghost mt-3 w-full">
              Troubleshooting guides
            </Link>
          </div>
          <div className="card p-5">
            <p className="eyebrow">Compliance detail</p>
            <ul className="mt-2 grid gap-2 text-[13px]">
              <li>
                <Link href="/compliance/dpdp" className="link-underline">
                  DPDP Act position
                </Link>
              </li>
              <li>
                <Link href="/compliance/rbi-cyber" className="link-underline">
                  RBI cyber framework
                </Link>
              </li>
              <li>
                <Link href="/methodology" className="link-underline">
                  Verification methodology
                </Link>
              </li>
            </ul>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Pill>72h Board notice</Pill>
              <Pill>6h CERT-In</Pill>
            </div>
          </div>
        </aside>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
