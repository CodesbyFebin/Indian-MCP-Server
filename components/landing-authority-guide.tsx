import Link from "next/link";
import { LANDING_CHAPTERS, LANDING_FAQS, LANDING_MATRIX_ROWS } from "@/lib/data/landing-longform";

export function LandingAuthorityGuide() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: LANDING_FAQS.map(([q, a]) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  return (
    <article className="shell hairline py-14 space-y-12" aria-labelledby="authority-guide-heading">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <header className="max-w-[78ch] space-y-3">
        <p className="eyebrow">Complete Technical Reference · SEO · AEO · GEO</p>
        <h2 id="authority-guide-heading" className="h2">
          The Complete Guide to Production MCP Servers in India &amp; Globally (2026-07-28 Spec)
        </h2>
        <p className="lede">
          Everything engineering teams, security architects, and AI crawlers need to deploy, verify,
          and govern Model Context Protocol servers across asia-south1 and global registries.
        </p>
        <nav aria-label="Guide chapters" className="flex flex-wrap gap-2 pt-2">
          {LANDING_CHAPTERS.map((ch) => (
            <a key={ch.id} href={`#${ch.id}`} className="pill text-xs">
              {ch.eyebrow}
            </a>
          ))}
        </nav>
      </header>

      <div className="space-y-10">
        {LANDING_CHAPTERS.map((ch) => (
          <section key={ch.id} id={ch.id} className="card p-6 md:p-8 space-y-4">
            <p className="eyebrow">{ch.eyebrow}</p>
            <h3 className="text-xl md:text-2xl font-semibold tracking-tight">{ch.title}</h3>
            <div
              className="rounded-xl p-4 text-sm leading-relaxed"
              style={{
                background: "var(--brand-soft)",
                color: "var(--brand-strong)",
                border: "1px solid color-mix(in srgb, var(--brand-strong) 25%, transparent)",
              }}
            >
              <strong>Direct Answer (AEO):</strong> {ch.aeo}
            </div>
            <div className="space-y-3 text-sm md:text-[15px] leading-relaxed" style={{ color: "var(--muted)" }}>
              {ch.paragraphs.map((p) => (
                <p key={p.slice(0, 48)}>{p}</p>
              ))}
            </div>
            <ul className="list-disc pl-5 space-y-1.5 text-sm" style={{ color: "var(--foreground)" }}>
              {ch.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="card p-6 md:p-8 space-y-4">
        <h3 className="text-xl font-semibold">Sectoral DPI &amp; Global Integration Latency Matrix</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs md:text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                <th className="py-2 pr-4">Sector</th>
                <th className="py-2 pr-4">Protocols / Surfaces</th>
                <th className="py-2 pr-4">PII Class</th>
                <th className="py-2 pr-4">Required Guardrail</th>
                <th className="py-2 pr-4">p95 Budget</th>
                <th className="py-2">Region</th>
              </tr>
            </thead>
            <tbody>
              {LANDING_MATRIX_ROWS.map((r) => (
                <tr key={r[0]} style={{ borderBottom: "1px solid var(--border)" }}>
                  <td className="py-2.5 pr-4 font-medium">{r[0]}</td>
                  <td className="py-2.5 pr-4" style={{ color: "var(--muted)" }}>{r[1]}</td>
                  <td className="py-2.5 pr-4 mono">{r[2]}</td>
                  <td className="py-2.5 pr-4" style={{ color: "var(--muted)" }}>{r[3]}</td>
                  <td className="py-2.5 pr-4 mono">{r[4]}</td>
                  <td className="py-2.5 mono">{r[5]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card p-6 md:p-8 space-y-4" id="landing-faq">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-xl font-semibold">Frequently Asked Questions (25 Technical &amp; Compliance Q&amp;As)</h3>
          <Link href="/docs" className="pill pill-brand text-xs">Explore /docs Hub →</Link>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {LANDING_FAQS.map(([q, a]) => (
            <details key={q} className="rounded-xl p-4" style={{ border: "1px solid var(--border)" }}>
              <summary className="cursor-pointer text-sm font-semibold">{q}</summary>
              <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </article>
  );
}
