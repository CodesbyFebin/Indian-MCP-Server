import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@/components/code-block";
import { Pill } from "@/components/ui/pill";

export const metadata: Metadata = {
  title: "RBI cyber security framework — returns, incidents and residency",
  description:
    "How an MCP server inside a regulated payment path maps to the RBI Cyber Security Framework: incident reporting, CERT-In's six-hour rule, and data localisation.",
  alternates: { canonical: "/compliance/rbi-cyber" },
};

const clauses = [
  {
    k: "Incident reporting",
    v: "A cyber incident in a regulated payment system is reported to RBI within the window the framework sets, in parallel with the CERT-In six-hour report. The two are separate filings with separate formats.",
    hours: "24h",
  },
  {
    k: "CERT-In direction 3(ii)",
    v: "Specified cyber incidents — unauthorised access, data breach, ransomware — are reported within six hours of noticing. The clock starts at detection, and a later root-cause analysis is an addendum, not a substitute.",
    hours: "6h",
  },
  {
    k: "Data localisation",
    v: "Payment system data must be stored only in India. For an MCP server this means the tool result and any cache or audit row derived from it stays in asia-south1 or asia-south2.",
    hours: "always",
  },
  {
    k: "Audit trail",
    v: "A minimum one-year log retention for payment transactions. Audit rows here are append-only with UPDATE and DELETE revoked at the database level.",
    hours: "12mo",
  },
  {
    k: "Vulnerability assessment",
    v: "Periodic VA and penetration testing, with a closure report for findings. The directory's evidence ledger records the last verification date for each server so an auditor can see staleness.",
    hours: "periodic",
  },
];

export default function RbiCyberPage() {
  return (
    <div className="shell py-12">
      <header className="max-w-[74ch]">
        <p className="eyebrow">Compliance</p>
        <h1 className="h2 mt-2">When your MCP server sits inside a payment path</h1>
        <p className="lede mt-3">
          A tool that reads a settlement report or initiates a refund is inside the perimeter, whatever
          its transport. This page maps the controls that exist here onto the RBI framework and the
          CERT-In directions.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Pill tone="brand">CERT-In 6h</Pill>
          <Pill>localisation</Pill>
          <Pill>append-only audit</Pill>
          <Pill>VA closure records</Pill>
        </div>
      <div className="mt-3"><CopyMarkdownButton markdownUrl="/llms.mdx/docs/rbi-cyber/content.md" /></div>
      </header>

      <section className="mt-10 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {clauses.map((clause) => (
          <article key={clause.k} className="card flex flex-col p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold">{clause.k}</h2>
              <Pill tone="accent">{clause.hours}</Pill>
            </div>
            <p className="mt-1.5 text-[13px] leading-relaxed" style={{ color: "var(--muted)" }}>
              {clause.v}
            </p>
          </article>
        ))}
      </section>

      <div className="prose-body mt-12 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <h2>Three clocks, one incident</h2>
          <p>
            The most common compliance failure is not missing a deadline — it is filing the wrong
            report to the wrong authority on time. An incident that leaks customer data in a payment
            flow triggers three obligations simultaneously:
          </p>
          <table className="table">
            <thead>
              <tr>
                <th>Authority</th>
                <th>Deadline</th>
                <th>Trigger</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>CERT-In</td>
                <td className="mono">6 hours</td>
                <td>Any specified cyber incident</td>
              </tr>
              <tr>
                <td>RBI</td>
                <td className="mono">24 hours</td>
                <td>Incident affecting a regulated payment system</td>
              </tr>
              <tr>
                <td>Data Protection Board</td>
                <td className="mono">72 hours</td>
                <td>Personal data breach likely to cause harm</td>
              </tr>
              <tr>
                <td>Data Principals</td>
                <td className="mono">72 hours</td>
                <td>Same breach, plain-language notice</td>
              </tr>
            </tbody>
          </table>

          <h2>Localisation, enforced rather than declared</h2>
          <p>
            Declaring a region in a manifest proves nothing. The gate here compares the deployment
            region against the permitted set on every request that can touch stored personal data, and
            refuses outside it.
          </p>
          <CodeBlock
            code={`// lib/compliance/geo.ts
const ALLOWED_REGIONS = ["asia-south1", "asia-south2"] as const;

if (!ALLOWED_REGIONS.includes(deploymentRegion)) {
  return { allowed: false, status: 451, reason: "outside the Indian residency boundary" };
}`}
            label="residency gate"
          />

          <h2>The audit trail an auditor will ask for</h2>
          <p>
            Four fields make an audit row defensible: who called, which tool, what the outcome was, and
            a request id that ties it to the tool result the user saw. The arguments and results are
            redacted first — an audit row is not exempt from the DPDP Act just because it is a log.
          </p>
          <CodeBlock
            code={`REVOKE UPDATE, DELETE ON audit_log FROM app_role;

select tool_name, status, count(*)
from audit_log
where tenant_id = $1 and created_at > now() - interval '30 days'
group by 1, 2;`}
            label="append-only audit"
          />

          <h2>What you still have to do</h2>
          <ul>
            <li>Register the incident contact with CERT-In and keep it current.</li>
            <li>Run the VA and file the closure report — this deployment records dates, it does not test for you.</li>
            <li>Confirm your upstream providers store payment data only in India. A compliant gateway in front of a non-compliant upstream is not compliant.</li>
            <li>Keep the board-approved cyber crisis management plan current, including the MCP tool surface, which is often missing from it.</li>
          </ul>
        </div>

        <aside className="grid gap-4 self-start">
          <div className="card p-5">
            <p className="eyebrow">Report an incident</p>
            <p className="mt-2 text-[13px]" style={{ color: "var(--muted)" }}>
              The console drafts a CERT-In-format report with the mandatory fields and computes the
              deadline from detection time. It refuses to file an incomplete report.
            </p>
            <Link href="/governance#breach" className="btn btn-ghost mt-3 w-full">
              Breach console
            </Link>
          </div>

          <div className="card p-5">
            <p className="eyebrow">Payment servers in the index</p>
            <ul className="mt-2 grid gap-2 text-[13px]">
              <li>
                <Link href="/servers/io.npci-upi-sandbox-mcp" className="link-underline">
                  UPI sandbox (NPCI)
                </Link>
              </li>
              <li>
                <Link href="/servers/io.razorpay-payments-mcp" className="link-underline">
                  Razorpay payments
                </Link>
              </li>
              <li>
                <Link href="/servers/io.zerodha-kite-mcp" className="link-underline">
                  Kite trading (under review)
                </Link>
              </li>
            </ul>
          </div>

          <div className="card p-5">
            <p className="eyebrow">Related</p>
            <ul className="mt-2 grid gap-2 text-[13px]">
              <li>
                <Link href="/compliance/dpdp" className="link-underline">
                  DPDP position
                </Link>
              </li>
              <li>
                <Link href="/guides/security/destructive-tools" className="link-underline">
                  Gating destructive tools
                </Link>
              </li>
              <li>
                <Link href="/guides/operations/observability" className="link-underline">
                  Observability for tool calls
                </Link>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
