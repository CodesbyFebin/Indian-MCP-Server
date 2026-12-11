import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  Activity,
  BookLock,
  FlaskConical,
  KeyRound,
  LayoutDashboard,
  Rocket,
  ScrollText,
  ShieldCheck,
} from "lucide-react";
import { getSession } from "@/lib/auth/session";
import { signOut } from "@/app/actions/session";

const nav = [
  { href: "/dashboard", label: "Overview", Icon: LayoutDashboard },
  { href: "/deploy", label: "Deploy", Icon: Rocket },
  { href: "/credentials", label: "Credentials", Icon: KeyRound },
  { href: "/audit", label: "Audit log", Icon: ScrollText },
  { href: "/playground", label: "Playground", Icon: FlaskConical },
  { href: "/governance", label: "Governance", Icon: ShieldCheck },
];

async function SessionBar() {
  const session = await getSession();
  if (!session) {
    return (
      <span className="mono text-[11px]" style={{ color: "var(--muted)" }}>
        not signed in
      </span>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <span className="mono text-[11px]" style={{ color: "var(--muted)" }}>
        {session.email}
      </span>
      <form action={signOut}>
        <button type="submit" className="pill" aria-label="Sign out">
          sign out
        </button>
      </form>
    </div>
  );
}

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function ConsoleLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell grid gap-8 py-8 lg:grid-cols-[208px_1fr]">
      <aside className="lg:sticky lg:top-20 lg:self-start">
        <div className="card p-3">
          <p className="eyebrow px-2 py-1">Console</p>
          <nav aria-label="Console" className="grid gap-0.5">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2 rounded-md px-2 py-1.5 text-[13px]"
                style={{ color: "var(--muted)" }}
              >
                <item.Icon size={14} strokeWidth={1.8} />
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="card mt-3 p-3">
          <p className="eyebrow px-2">Runtime</p>
          <ul className="mt-1.5 grid gap-1 px-2 text-[11.5px]" style={{ color: "var(--muted)" }}>
            <li className="mono">region asia-south1</li>
            <li className="mono">transport stateless</li>
            <li className="mono">spec 2026-07-28</li>
            <li className="mono">redaction edge</li>
          </ul>
        </div>

        <div className="card mt-3 p-3">
          <div className="flex items-center gap-2 px-2">
            <Activity size={13} style={{ color: "var(--ok)" }} />
            <span className="mono text-[11px]" style={{ color: "var(--muted)" }}>
              all systems normal
            </span>
          </div>
          <div className="mt-2 flex items-center gap-2 px-2">
            <BookLock size={13} style={{ color: "var(--brand)" }} />
            <Link href="/compliance/dpdp" className="text-[11.5px] link-underline">
              DPDP position
            </Link>
          </div>
        </div>
      </aside>

      <div>
        <div
          className="mb-6 flex flex-wrap items-center justify-between gap-3 pb-3"
          style={{ borderBottom: "1px solid var(--border)" }}
        >
          <p className="mono text-[11px]" style={{ color: "var(--muted)" }}>
            workspace console
          </p>
          <Suspense
            fallback={
              <span className="mono text-[11px]" style={{ color: "var(--muted)" }}>
                …
              </span>
            }
          >
            <SessionBar />
          </Suspense>
        </div>
        {children}
      </div>
    </div>
  );
}
