import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ShieldAlert, ShieldCheck } from "lucide-react";
import { SignInCard } from "@/components/console/sign-in-card";
import { Pill, StatusPill } from "@/components/ui/pill";
import { getSession } from "@/lib/auth/session";
import { getRepository } from "@/lib/db/repository";
import { summariseAudit } from "@/lib/audit";
import { directoryStats, servers } from "@/lib/data/servers";
import { formatDateTime, formatNumber } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Console overview",
  robots: { index: false, follow: false },
};

async function Overview() {
  const session = await getSession();
  if (!session) return <SignInCard next="/dashboard" />;

  const repo = getRepository();
  const [audit, deployments, tenant] = await Promise.all([
    repo.listAudit(session.tenantId, 50),
    repo.listDeployments(session.tenantId),
    repo.getTenant(session.tenantId),
  ]);

  const stats = summariseAudit(audit);
  const denied = audit.filter((a) => a.status === "denied");
  const destructive = servers.flatMap((s) => s.tools).filter((t) => t.destructive);

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Overview</p>
          <h1 className="mt-1 text-[24px] font-semibold tracking-tight">
            Good evening, {session.name.split(" ")[0]}
          </h1>
          <p className="mt-1 text-[13px]" style={{ color: "var(--muted)" }}>
            {tenant?.plan === "team" ? "Team plan" : "Free plan"} · {deployments.length} deployments ·{" "}
            {stats.total} calls in the last window
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/deploy" className="btn btn-brand text-[13px]">
            Deploy a server
          </Link>
          <Link href="/playground" className="btn btn-ghost text-[13px]">
            Open playground
          </Link>
        </div>
      </header>

      <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { k: "tool calls", v: formatNumber(stats.total), s: `${stats.ok} ok` },
          { k: "denied by scope", v: String(stats.denied), s: "403 challenge served" },
          { k: "p50 / p95", v: `${stats.p50}ms`, s: `p95 ${stats.p95}ms` },
          { k: "destructive tools", v: String(destructive.length), s: "across the directory" },
        ].map((item) => (
          <div key={item.k} className="card p-4">
            <p className="mono text-[11px]" style={{ color: "var(--muted)" }}>
              {item.k}
            </p>
            <p className="mt-1 text-[22px] font-semibold tracking-tight">{item.v}</p>
            <p className="text-[11.5px]" style={{ color: "var(--muted)" }}>
              {item.s}
            </p>
          </div>
        ))}
      </section>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between p-4 pb-2">
            <h2 className="text-[14px] font-semibold">Recent tool calls</h2>
            <Link href="/audit" className="link-underline text-[12px]">
              Full log →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Tool</th>
                  <th>Status</th>
                  <th>Latency</th>
                  <th>When</th>
                </tr>
              </thead>
              <tbody>
                {audit.slice(0, 8).map((row) => (
                  <tr key={row.id}>
                    <td className="mono text-[12px]">{row.toolName}</td>
                    <td>
                      <StatusPill status={row.status} />
                    </td>
                    <td className="mono text-[12px]">{row.latencyMs}ms</td>
                    <td className="text-[12px]" style={{ color: "var(--muted)" }}>
                      {formatDateTime(row.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="grid gap-4">
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold">Deployments</h2>
              <Pill>{deployments.length}</Pill>
            </div>
            <ul className="mt-3 grid gap-2">
              {deployments.map((deployment) => (
                <li key={deployment.id} className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px]">{deployment.name}</p>
                    <p className="mono truncate text-[10.5px]" style={{ color: "var(--muted)" }}>
                      {deployment.image}
                    </p>
                  </div>
                  <StatusPill status={deployment.status} />
                </li>
              ))}
            </ul>
            <Link href="/deploy" className="btn btn-ghost mt-3 w-full text-[12.5px]">
              Manage deployments
            </Link>
          </div>

          <div className="card p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck size={14} style={{ color: "var(--ok)" }} />
              <h2 className="text-[14px] font-semibold">Compliance posture</h2>
            </div>
            <ul className="mt-2 grid gap-1.5 text-[12.5px]" style={{ color: "var(--muted)" }}>
              <li className="flex items-center justify-between">
                <span>Residency</span>
                <span className="mono" style={{ color: "var(--ok)" }}>
                  asia-south1 pinned
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span>Redaction</span>
                <span className="mono" style={{ color: "var(--ok)" }}>
                  7 classes
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span>Denied calls</span>
                <span className="mono">{denied.length}</span>
              </li>
              <li className="flex items-center justify-between">
                <span>DPO contact</span>
                <span className="mono">{tenant?.dpdpContact ?? "—"}</span>
              </li>
            </ul>
            <Link href="/governance" className="btn btn-ghost mt-3 w-full text-[12.5px]">
              Governance tools
            </Link>
          </div>
        </section>
      </div>

      <section className="mt-6 grid gap-3 md:grid-cols-3">
        {[
          {
            title: "Denied calls are the interesting ones",
            body: `${stats.denied} calls were refused by a scope guard. Open the audit log and filter by status to see which agent asked for a tool it should not have.`,
            href: "/audit?status=denied",
            cta: "Inspect denials",
            Icon: ShieldAlert,
          },
          {
            title: "Directory coverage",
            body: `${directoryStats.verifiedServers} of ${directoryStats.totalServers} servers are verified, with ${directoryStats.totalEvidence} evidence rows across ${directoryStats.categories} categories.`,
            href: "/servers?verified=1",
            cta: "Browse verified",
            Icon: ShieldCheck,
          },
          {
            title: "Last call",
            body: audit[0]
              ? `${audit[0].toolName} at ${formatDateTime(audit[0].createdAt)} · ${audit[0].latencyMs}ms · request ${audit[0].requestId}`
              : "No calls recorded yet.",
            href: "/playground",
            cta: "Make a call",
            Icon: ArrowUpRight,
          },
        ].map((card) => (
          <article key={card.title} className="card p-4">
            <card.Icon size={16} style={{ color: "var(--brand)" }} strokeWidth={1.8} />
            <h3 className="mt-2 text-[13.5px] font-medium">{card.title}</h3>
            <p className="mt-1 text-[12.5px] leading-relaxed" style={{ color: "var(--muted)" }}>
              {card.body}
            </p>
            <Link href={card.href} className="link-underline mt-2 inline-block text-[12px]">
              {card.cta} →
            </Link>
          </article>
        ))}
      </section>
    </>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="card h-64 animate-pulse" style={{ background: "var(--surface-2)" }} />}>
      <Overview />
    </Suspense>
  );
}
