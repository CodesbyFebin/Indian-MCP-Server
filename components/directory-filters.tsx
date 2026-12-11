import Link from "next/link";
import { categories } from "@/lib/data/servers";
import type { ListServersOptions } from "@/lib/db/repository";

const transports = [
  { value: undefined, label: "Any transport" },
  { value: "streamable_http", label: "Streamable HTTP" },
  { value: "stdio", label: "stdio" },
] as const;

function buildHref(current: ListServersOptions, patch: Partial<ListServersOptions>): string {
  const next = { ...current, ...patch };
  const params = new URLSearchParams();
  if (next.category) params.set("category", next.category);
  if (next.query) params.set("q", next.query);
  if (next.verifiedOnly) params.set("verified", "1");
  if (next.transport) params.set("transport", next.transport);
  const qs = params.toString();
  return qs ? `/servers?${qs}` : "/servers";
}

export function DirectoryFilters({
  current,
  counts,
  total,
  toolCount,
}: {
  current: ListServersOptions;
  counts: Record<string, number>;
  total: number;
  toolCount: number;
}) {
  return (
    <div className="grid gap-4">
      <form action="/servers" method="get" className="flex flex-wrap items-center gap-2" role="search">
        {current.category ? <input type="hidden" name="category" value={current.category} /> : null}
        {current.verifiedOnly ? <input type="hidden" name="verified" value="1" /> : null}
        <label className="sr-only" htmlFor="q">
          Search servers
        </label>
        <input
          id="q"
          name="q"
          defaultValue={current.query ?? ""}
          placeholder={`Search ${total} servers, ${toolCount} tools — try “upi”, “mandi”, “fhir”`}
          className="h-10 flex-1 rounded-lg px-3 text-sm outline-none"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        />
        <button type="submit" className="btn btn-primary h-10">
          Search
        </button>
        {(current.query || current.category || current.verifiedOnly || current.transport) ? (
          <Link href="/servers" className="btn btn-ghost h-10">
            Reset
          </Link>
        ) : null}
      </form>

      <div className="flex flex-wrap items-center gap-1.5">
        <Link
          href={buildHref(current, { category: undefined })}
          className="pill"
          style={
            !current.category
              ? { background: "var(--foreground)", color: "var(--background)", borderColor: "var(--foreground)" }
              : undefined
          }
        >
          All · {total}
        </Link>
        {categories.map((category) => {
          const active = current.category === category.slug;
          return (
            <Link
              key={category.slug}
              href={buildHref(current, { category: category.slug })}
              className="pill"
              style={
                active
                  ? { background: "var(--foreground)", color: "var(--background)", borderColor: "var(--foreground)" }
                  : undefined
              }
            >
              {category.name} · {counts[category.slug] ?? 0}
            </Link>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Link
          href={buildHref(current, { verifiedOnly: !current.verifiedOnly })}
          className="pill"
          style={
            current.verifiedOnly
              ? { background: "var(--ok-soft)", color: "var(--ok)", borderColor: "var(--ok)" }
              : undefined
          }
          aria-pressed={current.verifiedOnly}
        >
          ✓ verified only
        </Link>
        {transports
          .filter((t) => t.value)
          .map((t) => (
            <Link
              key={t.value}
              href={buildHref(current, {
                transport: current.transport === t.value ? undefined : (t.value as ListServersOptions["transport"]),
              })}
              className="pill"
              style={
                current.transport === t.value
                  ? { background: "var(--surface-2)", borderColor: "var(--foreground)" }
                  : undefined
              }
              aria-pressed={current.transport === t.value}
            >
              {t.label}
            </Link>
          ))}
        <span className="mono ml-auto text-[11px]" style={{ color: "var(--muted)" }}>
          ISR · tag servers · 1h stale-while-revalidate
        </span>
      </div>
    </div>
  );
}
