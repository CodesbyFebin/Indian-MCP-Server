import Link from "next/link";
import { ArrowUpRight, ShieldCheck, Wrench } from "lucide-react";
import { Pill, VerifiedPill } from "@/components/ui/pill";
import { categoryName } from "@/lib/data/servers";
import { formatNumber } from "@/lib/utils";
import type { ServerRecord } from "@/lib/types";

export function ServerCard({ server, evidenceCount }: { server: ServerRecord; evidenceCount?: number }) {
  const destructive = server.tools.filter((t) => t.destructive).length;
  return (
    <Link prefetch={false}
      href={`/servers/${server.slug}`}
      className="card card-hover group flex flex-col gap-3 p-5"
      aria-label={`${server.title} — ${server.tools.length} tools`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-[15px] font-semibold tracking-tight">{server.title}</h3>
          <p className="mono mt-0.5 truncate text-[11px]" style={{ color: "var(--muted)" }}>
            {server.slug}
          </p>
        </div>
        <ArrowUpRight
          size={15}
          className="mt-1 shrink-0 opacity-40 transition-opacity group-hover:opacity-100"
        />
      </div>

      <p className="line-clamp-3 text-[13px] leading-relaxed" style={{ color: "var(--muted)" }}>
        {server.description}
      </p>

      <div className="mt-auto flex flex-wrap items-center gap-1.5">
        <VerifiedPill verified={server.verified} />
        <Pill>{categoryName(server.category)}</Pill>
        <Pill>
          <Wrench size={10} /> {server.tools.length} tools
        </Pill>
        {evidenceCount !== undefined ? (
          <Pill>
            <ShieldCheck size={10} /> {evidenceCount} evidence
          </Pill>
        ) : null}
        {destructive > 0 ? <Pill tone="danger">{destructive} destructive</Pill> : null}
      </div>

      <dl
        className="grid grid-cols-3 gap-2 pt-3 text-[11px]"
        style={{ borderTop: "1px solid var(--border)", color: "var(--muted)" }}
      >
        <div>
          <dt className="mono">p50</dt>
          <dd className="text-[13px]" style={{ color: "var(--foreground)" }}>
            {server.p50LatencyMs}ms
          </dd>
        </div>
        <div>
          <dt className="mono">uptime 30d</dt>
          <dd className="text-[13px]" style={{ color: "var(--foreground)" }}>
            {server.uptime30d.toFixed(2)}%
          </dd>
        </div>
        <div>
          <dt className="mono">calls 30d</dt>
          <dd className="text-[13px]" style={{ color: "var(--foreground)" }}>
            {formatNumber(server.invocations30d)}
          </dd>
        </div>
      </dl>
    </Link>
  );
}
