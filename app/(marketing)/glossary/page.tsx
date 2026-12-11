import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import type { Metadata } from "next";
import { glossary } from "@/lib/data/content";
import { Pill } from "@/components/ui/pill";

export const metadata: Metadata = {
  title: "Glossary — MCP, DPDP and Indian payments terms",
  description:
    "Thirty-two definitions covering the Model Context Protocol, India's DPDP Act, UPI, ABDM, DLT and the operational vocabulary of running MCP servers.",
  alternates: { canonical: "/glossary" },
};

const groups = [
  { key: "protocol", label: "Protocol" },
  { key: "india", label: "India & regulation" },
  { key: "security", label: "Security & trust" },
  { key: "operations", label: "Operations" },
] as const;

export default function GlossaryPage() {
  return (
    <div className="shell py-12">
      <header className="max-w-[70ch]">
        <p className="eyebrow">Glossary</p>
        <h1 className="h2 mt-2">The words, without the marketing</h1>
        <p className="lede mt-3">
          MCP vocabulary collides with Indian regulatory vocabulary — a “Data Principal” is not a
          client, and a “session” does not exist here. These are the definitions this directory uses.
        </p>
      <div className="mt-3"><CopyMarkdownButton markdownUrl="/llms.mdx/docs/glossary/content.md" /></div>
      </header>

      <nav className="mt-6 flex flex-wrap gap-1.5" aria-label="Jump to section">
        {groups.map((group) => (
          <a key={group.key} href={`#${group.key}`} className="pill">
            {group.label}
          </a>
        ))}
      </nav>

      <div className="mt-10 grid gap-10">
        {groups.map((group) => {
          const terms = glossary.filter((term) => term.category === group.key);
          return (
            <section key={group.key} id={group.key} className="scroll-mt-24">
              <div className="flex items-center gap-3">
                <h2 className="text-[17px] font-semibold tracking-tight">{group.label}</h2>
                <Pill>{terms.length}</Pill>
              </div>
              <dl className="mt-4 grid gap-3 md:grid-cols-2">
                {terms.map((term) => (
                  <div key={term.term} className="card p-4">
                    <dt className="flex flex-wrap items-baseline gap-2">
                      <span className="text-[14px] font-medium">{term.term}</span>
                      {term.expansion ? (
                        <span className="mono text-[11px]" style={{ color: "var(--muted)" }}>
                          {term.expansion}
                        </span>
                      ) : null}
                    </dt>
                    <dd className="mt-1.5 text-[13px] leading-relaxed" style={{ color: "var(--muted)" }}>
                      {term.definition}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          );
        })}
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "DefinedTermSet",
            name: "mcpserver.in glossary",
            hasDefinedTerm: glossary.map((term) => ({
              "@type": "DefinedTerm",
              name: term.term,
              description: term.definition,
            })),
          }),
        }}
      />
    </div>
  );
}
