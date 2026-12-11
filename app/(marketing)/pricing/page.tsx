import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import type { Metadata } from "next";
import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { Pill } from "@/components/ui/pill";

export const metadata: Metadata = {
  title: "Pricing — host an MCP server in asia-south1",
  description:
    "Per-server pricing for hosting MCP servers in India: Free for one hobby server, Team at ₹2,499/month, and Enterprise with residency attestation and a named DPO contact.",
  alternates: { canonical: "/pricing" },
};

const plans = [
  {
    name: "Free",
    price: "₹0",
    cadence: "forever",
    tagline: "One hobby server, one maintainer.",
    cta: "Start free",
    href: "/deploy",
    highlight: false,
    features: [
      "1 hosted MCP server",
      "5,000 tool calls / month",
      "Public evidence ledger",
      "Edge redaction (all classes)",
      "Community support",
    ],
    missing: ["Private evidence rows", "Change approval gate", "Residency attestation"],
  },
  {
    name: "Team",
    price: "₹2,499",
    cadence: "per month, per workspace",
    tagline: "Five servers, private evidence, approval gates.",
    cta: "Start Team trial",
    href: "/deploy",
    highlight: true,
    features: [
      "5 hosted MCP servers",
      "500,000 tool calls / month",
      "Private evidence rows",
      "Tool-level change approval",
      "Audit export (CSV, S3)",
      "Shadow MCP scanning",
      "Email support, 1 business day",
    ],
    missing: ["Named DPO contact", "Residency attestation letter"],
  },
  {
    name: "Enterprise",
    price: "Custom",
    cadence: "annual contract",
    tagline: "Residency attestation and a named DPO.",
    cta: "Talk to us",
    href: "/compliance/dpdp",
    highlight: false,
    features: [
      "Unlimited servers",
      "Committed call volume",
      "Residency attestation letter",
      "Named DPO contact + DPIA support",
      "Breach pipeline with joint runbook",
      "Time machine (24-month retention)",
      "Support SLA with named engineer",
    ],
    missing: [],
  },
];

const rows = [
  { label: "Hosted servers", free: "1", team: "5", ent: "Unlimited" },
  { label: "Tool calls / month", free: "5,000", team: "500,000", ent: "Committed" },
  { label: "Region", free: "asia-south1", team: "asia-south1", ent: "south1 + south2" },
  { label: "Evidence ledger", free: "Public", team: "Public + private", ent: "Public + private" },
  { label: "DPDP redaction", free: true, team: true, ent: true },
  { label: "Change approval gate", free: false, team: true, ent: true },
  { label: "MCP Time Machine", free: "30 days", team: "6 months", ent: "24 months" },
  { label: "Shadow MCP scanning", free: false, team: true, ent: true },
  { label: "Breach notification pipeline", free: "Manual", team: "Automated", ent: "Automated + runbook" },
  { label: "Residency attestation", free: false, team: false, ent: true },
  { label: "Support", free: "Community", team: "1 business day", ent: "Named engineer + SLA" },
];

export default function PricingPage() {
  return (
    <div className="shell py-12">
      <header className="max-w-[70ch]">
        <p className="eyebrow">Pricing</p>
        <h1 className="h2 mt-2">Priced per server, not per token</h1>
        <p className="lede mt-3">
          Call volume is unpredictable when an agent is in the loop, so the plans are sized by servers
          and include a generous call allowance. Every plan gets the redaction layer — charging for
          compliance would make the directory worse.
        </p>
      <div className="mt-3"><CopyMarkdownButton markdownUrl="/llms.mdx/docs/pricing/content.md" /></div>
      </header>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <article
            key={plan.name}
            className="card flex flex-col p-6"
            style={
              plan.highlight
                ? { borderColor: "var(--brand)", boxShadow: "0 0 0 1px var(--brand) inset" }
                : undefined
            }
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold">{plan.name}</h2>
              {plan.highlight ? <Pill tone="brand">most teams</Pill> : null}
            </div>
            <p className="mt-3 text-[30px] font-semibold tracking-tight">{plan.price}</p>
            <p className="mono text-[11px]" style={{ color: "var(--muted)" }}>
              {plan.cadence}
            </p>
            <p className="mt-3 text-[13px]" style={{ color: "var(--muted)" }}>
              {plan.tagline}
            </p>
            <Link
              href={plan.href}
              className={`btn mt-4 w-full ${plan.highlight ? "btn-brand" : "btn-ghost"}`}
            >
              {plan.cta}
            </Link>
            <ul className="mt-5 grid gap-1.5 text-[12.5px]">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <Check size={13} className="mt-0.5 shrink-0" style={{ color: "var(--ok)" }} />
                  <span>{feature}</span>
                </li>
              ))}
              {plan.missing.map((feature) => (
                <li key={feature} className="flex items-start gap-2" style={{ color: "var(--muted)" }}>
                  <Minus size={13} className="mt-0.5 shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <section className="mt-12">
        <h2 className="text-[17px] font-semibold tracking-tight">Plan comparison</h2>
        <div className="card mt-3 overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Capability</th>
                <th>Free</th>
                <th>Team</th>
                <th>Enterprise</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <td>{row.label}</td>
                  {[row.free, row.team, row.ent].map((value, index) => (
                    <td key={index} className="mono text-[12px]">
                      {value === true ? (
                        <Check size={13} style={{ color: "var(--ok)" }} aria-label="included" />
                      ) : value === false ? (
                        <Minus size={13} style={{ color: "var(--muted)" }} aria-label="not included" />
                      ) : (
                        value
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[12px]" style={{ color: "var(--muted)" }}>
          Prices are in Indian rupees, exclusive of GST. Call volumes above the allowance are billed at
          ₹0.40 per 1,000 calls on Team. Enterprise commitments are quoted against forecast volume.
        </p>
      </section>

      <section className="mt-12 grid gap-4 md:grid-cols-3">
        {[
          {
            q: "Why per server?",
            a: "Because the cost driver is the surface you operate — each server has its own manifest, evidence set and change history. Call volume is mostly a rate-limit question.",
          },
          {
            q: "Can I bring my own cloud?",
            a: "On Enterprise, yes: the same application deploys to your asia-south1 account and you keep the database. You still get the ledger and the control plane.",
          },
          {
            q: "What happens on the free plan if I exceed the allowance?",
            a: "Calls are throttled with a 429 and a RateLimit-Reset header. Nothing is deleted and nothing is billed silently.",
          },
        ].map((item) => (
          <div key={item.q} className="card p-5">
            <h3 className="text-[14px] font-medium">{item.q}</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed" style={{ color: "var(--muted)" }}>
              {item.a}
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}
