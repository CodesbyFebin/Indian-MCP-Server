import { Suspense } from "react";
import type { Metadata } from "next";
import { SignInCard } from "@/components/console/sign-in-card";
import { GovernanceLab, type GovernanceServer } from "@/components/console/governance-lab";
import { Pill } from "@/components/ui/pill";
import { getSession } from "@/lib/auth/session";
import { servers } from "@/lib/data/servers";

export const metadata: Metadata = {
  title: "Governance",
  robots: { index: false, follow: false },
};

async function GovernanceContent() {
  const session = await getSession();
  if (!session) return <SignInCard next="/governance" />;

  const governanceServers: GovernanceServer[] = servers.map((server) => ({
    slug: server.slug,
    title: server.title,
    version: server.versionPin,
    tools: server.tools,
    serverJson: server.serverJson,
    createdAt: server.createdAt,
  }));

  return (
    <>
      <header>
        <p className="eyebrow">Governance</p>
        <h1 className="mt-1 text-[24px] font-semibold tracking-tight">Seven controls, all live</h1>
        <p className="mt-1 max-w-[72ch] text-[13px]" style={{ color: "var(--muted)" }}>
          Each panel runs the real module the platform uses — the diff engine, the snapshot store, the
          breach triage, the tokeniser. Change an input and the output is computed, not illustrated.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Pill tone="brand">append-only</Pill>
          <Pill>asia-south1</Pill>
          <Pill>DPDP Rules 2025</Pill>
          <Pill>CERT-In 6h</Pill>
        </div>
      </header>

      <div className="mt-6">
        <GovernanceLab servers={governanceServers} />
      </div>

      <section className="card mt-8 p-5">
        <h2 className="text-[14px] font-semibold">How these connect</h2>
        <div className="mt-2 grid gap-2 text-[12.5px]" style={{ color: "var(--muted)" }}>
          <p>
            <strong style={{ color: "var(--foreground)" }}>Shadow hunter</strong> finds endpoints that are
            not in the directory. Registering one creates a manifest, which the{" "}
            <strong style={{ color: "var(--foreground)" }}>change review</strong> gate diffs on every
            publish.
          </p>
          <p>
            <strong style={{ color: "var(--foreground)" }}>Time machine</strong> keeps the manifest
            history that a rollback needs, and{" "}
            <strong style={{ color: "var(--foreground)" }}>self-healing</strong> proposes that rollback
            when it sees contract drift.
          </p>
          <p>
            <strong style={{ color: "var(--foreground)" }}>KYC tokenisation</strong> is why a breach is
            survivable: the raw identifier was never stored, so an{" "}
            <strong style={{ color: "var(--foreground)" }}>IndiaAI</strong> applicant&apos;s identity
            data is a hash and a token, and the breach console has less to notify about.
          </p>
        </div>
      </section>
    </>
  );
}

export default function GovernancePage() {
  return (
    <Suspense fallback={<div className="card h-64 animate-pulse" style={{ background: "var(--surface-2)" }} />}>
      <GovernanceContent />
    </Suspense>
  );
}
