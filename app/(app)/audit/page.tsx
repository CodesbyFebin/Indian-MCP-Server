import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SignInCard } from "@/components/console/sign-in-card";
import { EvidenceForm } from "@/components/console/evidence-form";
import { Pill, StatusPill } from "@/components/ui/pill";
import { getSession } from "@/lib/auth/session";
import { getRepository } from "@/lib/db/repository";
import { summariseAudit } from "@/lib/audit";
import { servers } from "@/lib/data/servers";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Audit log",
  robots: { index: false, follow: false },
};

interface SearchParams {
  status?: string;
}

const statuses = ["ok", "denied", "error"] as const;

async function AuditContent({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const session = await getSession();
  if (!session) return <SignInCard next="/audit" />;

  const sp = await searchParams;
  const repo = getRepository();
  const all = await repo.listAudit(session.tenantId, 100);
  const filtered = sp.status ? all.filter((row) => row.status === sp.status) : all;
  const stats = summariseAudit(all);

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Audit log</p>
          <h1 className="mt-1 text-[24px] font-semibold tracking-tight">Every call, redacted, append-only</h1>
          <p className="mt-1 max-w-[68ch] text-[13px]" style={{ color: "var(--muted)" }}>
            Arguments and results are redacted before the row is written. The application role has no
            UPDATE or DELETE grant on this table.
          </p>
        </div>
        <div className="flex gap-1.5">
          {statuses.map((status) => (
            <Link
              key={status}
              href={status === sp.status ? "/audit" : `/audit?status=${status}`}
              className="pill"
              style={
                sp.status === status
                  ? { background: "var(--foreground)", color: "var(--background)", borderColor: "var(--foreground)" }
                  : undefined
              }
            >
              {status}
            </Link>
          ))}
          {sp.status ? (
            <Link href="/audit" className="pill">
              clear
            </Link>
          ) : null}
        </div>
      </header>

      <section className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { k: "rows", v: String(stats.total) },
          { k: "denied", v: String(stats.denied) },
          { k: "errors", v: String(stats.error) },
          { k: "p95", v: `${stats.p95}ms` },
        ].map((item) => (
          <div key={item.k} className="card p-4">
            <p className="mono text-[11px]" style={{ color: "var(--muted)" }}>
              {item.k}
            </p>
            <p className="mt-0.5 text-[20px] font-semibold tracking-tight">{item.v}</p>
          </div>
        ))}
      </section>

      <section className="card mt-4 overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              <th>Request</th>
              <th>Actor</th>
              <th>Tool</th>
              <th>Status</th>
              <th>Latency</th>
              <th>Redacted</th>
              <th>When</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr key={row.id}>
                <td className="mono text-[11px]">{row.requestId}</td>
                <td className="mono text-[11.5px]" style={{ color: "var(--muted)" }}>
                  {row.userId}
                </td>
                <td className="mono text-[11.5px]">{row.toolName}</td>
                <td>
                  <StatusPill status={row.status} />
                </td>
                <td className="mono text-[11.5px]">{row.latencyMs}ms</td>
                <td>
                  <Pill tone={row.redacted ? "ok" : "danger"}>{row.redacted ? "yes" : "no"}</Pill>
                </td>
                <td className="text-[11px]" style={{ color: "var(--muted)" }}>
                  {formatDateTime(row.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 ? (
          <p className="p-6 text-center text-[13px]" style={{ color: "var(--muted)" }}>
            No rows with that status.
          </p>
        ) : null}
      </section>

      <section className="card mt-6 p-5">
        <h2 className="text-[14px] font-semibold">Append an evidence row</h2>
        <p className="mt-1 max-w-[74ch] text-[12.5px]" style={{ color: "var(--muted)" }}>
          The same append-only discipline as the public ledger, exercised from the console. The row is
          hashed on write; there is no edit path.
        </p>
        <div className="mt-3">
          <EvidenceForm
            servers={servers.slice(0, 8).map((server) => ({
              id: server.id,
              title: server.title,
              slug: server.slug,
            }))}
          />
        </div>
      </section>
    </>
  );
}

export default function AuditPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return (
    <Suspense fallback={<div className="card h-64 animate-pulse" style={{ background: "var(--surface-2)" }} />}>
      <AuditContent searchParams={searchParams} />
    </Suspense>
  );
}
