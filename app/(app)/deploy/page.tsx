import { Suspense } from "react";
import type { Metadata } from "next";
import { SignInCard } from "@/components/console/sign-in-card";
import { DeployForm } from "@/components/console/deploy-form";
import { CodeBlock } from "@/components/code-block";
import { Pill, StatusPill } from "@/components/ui/pill";
import { getSession } from "@/lib/auth/session";
import { getRepository } from "@/lib/db/repository";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Deploy a server",
  robots: { index: false, follow: false },
};

const stages = [
  { k: "01", t: "Manifest read", d: "The image's server.json is parsed and the tool list extracted." },
  { k: "02", t: "Policy check", d: "PII class, destructive flags and transport are checked against the plan's rules." },
  { k: "03", t: "Evidence seed", d: "Registry and package rows are written to the ledger for the new version." },
  { k: "04", t: "Gateway attach", d: "Token verification, residency pin, rate limit and redaction are wired in front." },
  { k: "05", t: "Health probe", d: "One tools/list is issued from inside the region before traffic is accepted." },
];

async function DeployContent() {
  const session = await getSession();
  if (!session) return <SignInCard next="/deploy" />;

  const repo = getRepository();
  const deployments = await repo.listDeployments(session.tenantId);

  return (
    <>
      <header>
        <p className="eyebrow">Deploy</p>
        <h1 className="mt-1 text-[24px] font-semibold tracking-tight">Host a server in asia-south1</h1>
        <p className="mt-1 max-w-[68ch] text-[13px]" style={{ color: "var(--muted)" }}>
          A deploy attaches the gateway in front of your container: bearer verification, a residency
          pin, a sliding-window rate limit and the DPDP redaction pass. You cannot deploy without them.
        </p>
      </header>

      <section className="card mt-6 p-5">
        <DeployForm />
      </section>

      <section className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-semibold">Deployments</h2>
          <Pill>{deployments.length} total</Pill>
        </div>
        <div className="card mt-3 overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Status</th>
                <th>Region</th>
                <th>Image</th>
                <th>Endpoint</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {deployments.map((deployment) => (
                <tr key={deployment.id}>
                  <td className="text-[13px]">{deployment.name}</td>
                  <td>
                    <StatusPill status={deployment.status} />
                  </td>
                  <td className="mono text-[11.5px]">{deployment.region}</td>
                  <td className="mono text-[11.5px]" style={{ color: "var(--muted)" }}>
                    {deployment.image}
                  </td>
                  <td className="mono text-[11.5px]">{deployment.endpoint}</td>
                  <td className="text-[11.5px]" style={{ color: "var(--muted)" }}>
                    {formatDateTime(deployment.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="card p-5">
          <h2 className="text-[14px] font-semibold">What a deploy runs</h2>
          <ol className="mt-3 grid gap-2.5">
            {stages.map((stage) => (
              <li key={stage.k} className="flex gap-3">
                <span className="mono text-[11px]" style={{ color: "var(--brand)" }}>
                  {stage.k}
                </span>
                <div>
                  <p className="text-[12.5px] font-medium">{stage.t}</p>
                  <p className="text-[12px]" style={{ color: "var(--muted)" }}>
                    {stage.d}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="card p-5">
          <h2 className="text-[14px] font-semibold">Point a client at it</h2>
          <CodeBlock
            code={`{
  "mcpServers": {
    "my-server": {
      "type": "streamable-http",
      "url": "https://mcp.mcpserver.in/my-server",
      "headers": { "Authorization": "Bearer $MCPS_TOKEN" }
    }
  }
}`}
            className="mt-2"
          />
          <p className="mt-2 text-[12px]" style={{ color: "var(--muted)" }}>
            Mint the token on the{" "}
            <a href="/credentials" className="link-underline">
              credentials page
            </a>
            . A deploy does not create a token automatically — a token is a scope decision, not a
            side effect.
          </p>
        </div>
      </section>
    </>
  );
}

export default function DeployPage() {
  return (
    <Suspense fallback={<div className="card h-64 animate-pulse" style={{ background: "var(--surface-2)" }} />}>
      <DeployContent />
    </Suspense>
  );
}
