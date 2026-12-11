import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@/components/code-block";
import { RedactionDemo } from "@/components/redaction-demo";
import { Pill } from "@/components/ui/pill";
import { redactionPolicy } from "@/lib/compliance/redaction";

export const metadata: Metadata = {
  title: "DPDP Act position — redaction, retention and breach notice",
  description:
    "How this directory meets the Digital Personal Data Protection Act 2023: edge redaction with checksum validation, purpose limitation, retention windows and the 72-hour breach notice.",
  alternates: { canonical: "/compliance/dpdp" },
};

const obligations = [
  {
    k: "Notice & purpose",
    v: "A server that touches personal data declares a PII class in its manifest. The class drives retention and redaction; it is published on the listing, not buried in a policy.",
    ref: "DPDP Act s.5",
  },
  {
    k: "Data minimisation",
    v: "Tool results are bounded (row caps, checkpoint caps) and personal data is masked before the result reaches a model. A tool that returns an Aadhaar number is rejected at review.",
    ref: "s.6(1)",
  },
  {
    k: "Retention",
    v: "Audit rows keep redacted values only. Evidence rows are permanent by design because they contain no personal data. Tenant retention is declared per server.",
    ref: "s.8(7)",
  },
  {
    k: "Breach notification",
    v: "A breach likely to cause harm is notified to the Data Protection Board and to affected Data Principals. The pipeline computes both deadlines from detection time.",
    ref: "s.8(6), Rules 2025",
  },
  {
    k: "Grievance redressal",
    v: "A named DPO contact is published per tenant. On Enterprise it is a contractual named individual, not a shared inbox.",
    ref: "s.13",
  },
  {
    k: "Cross-border",
    v: "Execution is pinned to asia-south1/asia-south2. Requests that would resolve outside the boundary are refused with HTTP 451 rather than served from a foreign replica.",
    ref: "s.16",
  },
];

export default function DpdpPage() {
  return (
    <div className="shell py-12">
      <header className="max-w-[74ch]">
        <p className="eyebrow">Compliance</p>
        <h1 className="h2 mt-2">DPDP: what this deployment actually does</h1>
        <p className="lede mt-3">
          Compliance claims are cheap. This page describes the controls that exist in code, links to
          the implementation, and is honest about the parts that depend on you as a Data Fiduciary.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Pill tone="brand">DPDP Act 2023</Pill>
          <Pill>Rules 2025</Pill>
          <Pill>{redactionPolicy.classes.length} PII classes</Pill>
          <Pill>72h Board notice</Pill>
        </div>
      <div className="mt-3"><CopyMarkdownButton markdownUrl="/llms.mdx/docs/dpdp/content.md" /></div>
      </header>

      <section className="mt-10 grid gap-3 md:grid-cols-2">
        {obligations.map((item) => (
          <article key={item.k} className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold">{item.k}</h2>
              <Pill>{item.ref}</Pill>
            </div>
            <p className="mt-1.5 text-[13px] leading-relaxed" style={{ color: "var(--muted)" }}>
              {item.v}
            </p>
          </article>
        ))}
      </section>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div className="prose-body">
          <h2 id="redaction">Redaction, running in your browser</h2>
          <p>
            The redaction pass below is the same module the gateway runs — not a reimplementation for
            the marketing page. Edit the input and watch the findings change.
          </p>
          <div className="my-4 not-prose">
            <RedactionDemo />
          </div>

          <h2>Why checksums matter</h2>
          <p>
            A pattern-only redactor destroys legitimate data. Aadhaar numbers carry a Verhoeff check
            digit and card numbers carry a Luhn digit, so both can be validated before masking. That
            is the difference between a redaction layer a team keeps enabled and one that gets switched
            off after it mangles an order id.
          </p>
          <CodeBlock
            code={`import { redactPii } from "@/lib/compliance/redaction";

const { text, findings } = redactPii(toolResult);
// text:     masked, safe for model context and logs
// findings: [{ kind: "aadhaar", masked: "XXXX XXXX 0116" }]`}
            label="server-side use"
          />

          <h2>The breach clock</h2>
          <p>
            Two clocks run in parallel and they are not the same clock. CERT-In requires a cyber
            incident report within six hours of detection. Under DPDP, a breach likely to cause harm
            must reach the Board and affected Data Principals — the pipeline treats 72 hours as the
            working deadline and starts it at detection, not at the moment someone opens a ticket.
          </p>
          <p>
            <Link href="/compliance/rbi-cyber" className="link-underline">
              The RBI cyber framework page
            </Link>{" "}
            covers the third clock for regulated payment systems.
          </p>

          <h2>What is out of scope</h2>
          <ul>
            <li>
              <strong>Your consent artefacts.</strong> If your tool reads ABDM records, the consent
              purpose code and expiry are yours to obtain and to honour.
            </li>
            <li>
              <strong>Your DPIA.</strong> We publish the controls; the assessment of risk for your
              processing is your responsibility as the Data Fiduciary.
            </li>
            <li>
              <strong>Sub-processors you add.</strong> A server you host here may call a third party.
              That transfer is your processing decision, and it is why the residency gate exists.
            </li>
          </ul>
        </div>

        <aside className="grid gap-4 self-start">
          <div className="card p-5">
            <p className="eyebrow">Policy, as code</p>
            <dl className="mt-3 grid gap-2 text-[12.5px]">
              <div className="flex items-center justify-between gap-3">
                <dt style={{ color: "var(--muted)" }}>policy</dt>
                <dd className="mono text-right">{redactionPolicy.name}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt style={{ color: "var(--muted)" }}>version</dt>
                <dd className="mono">{redactionPolicy.version}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt style={{ color: "var(--muted)" }}>runs</dt>
                <dd className="text-right">{redactionPolicy.position}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt style={{ color: "var(--muted)" }}>checksums</dt>
                <dd className="text-right">{redactionPolicy.checksum}</dd>
              </div>
            </dl>
            <ul className="mt-3 flex flex-wrap gap-1">
              {redactionPolicy.classes.map((c) => (
                <li key={c} className="pill">
                  {c}
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-5">
            <p className="eyebrow">Breach pipeline</p>
            <p className="mt-2 text-[13px]" style={{ color: "var(--muted)" }}>
              Triage, obligations and the principal notice draft are generated in the console from the
              incident&apos;s facts — not written from memory at 2am.
            </p>
            <Link href="/governance#breach" className="btn btn-ghost mt-3 w-full">
              Open the breach console
            </Link>
          </div>

          <div className="card p-5">
            <p className="eyebrow">Related</p>
            <ul className="mt-2 grid gap-2 text-[13px]">
              <li>
                <Link href="/guides/security/redaction" className="link-underline">
                  Redaction in practice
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
          </div>
        </aside>
      </div>
    </div>
  );
}
