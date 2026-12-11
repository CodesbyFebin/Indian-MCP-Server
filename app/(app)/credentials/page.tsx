import { Suspense } from "react";
import type { Metadata } from "next";
import { SignInCard } from "@/components/console/sign-in-card";
import { TokenForm } from "@/components/console/token-form";
import { CodeBlock } from "@/components/code-block";
import { Pill } from "@/components/ui/pill";
import { getSession } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Credentials",
  robots: { index: false, follow: false },
};

const issued = [
  {
    label: "claude-desktop-local",
    scopes: ["mcp:read"],
    createdAt: "2026-11-28T10:12:00.000Z",
    lastUsed: "2026-12-11T08:52:00.000Z",
    state: "active" as const,
  },
  {
    label: "ci-evidence-check",
    scopes: ["mcp:read", "compliance:read"],
    createdAt: "2026-10-02T04:30:00.000Z",
    lastUsed: "2026-12-10T22:10:00.000Z",
    state: "active" as const,
  },
  {
    label: "old-laptop",
    scopes: ["mcp:read"],
    createdAt: "2026-06-14T12:00:00.000Z",
    lastUsed: "2026-09-01T06:00:00.000Z",
    state: "revoked" as const,
  },
];

async function CredentialsContent() {
  const session = await getSession();
  if (!session) return <SignInCard next="/credentials" />;

  return (
    <>
      <header>
        <p className="eyebrow">Credentials</p>
        <h1 className="mt-1 text-[24px] font-semibold tracking-tight">Tokens and scopes</h1>
        <p className="mt-1 max-w-[68ch] text-[13px]" style={{ color: "var(--muted)" }}>
          A token is a signed claims blob, verified without a database lookup. Scopes are per tool, so a
          read-only token can search the directory but cannot read tenant compliance data.
        </p>
      </header>

      <section className="card mt-6 p-5">
        <h2 className="text-[14px] font-semibold">Mint a token</h2>
        <div className="mt-3">
          <TokenForm />
        </div>
      </section>

      <section className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-semibold">Issued tokens</h2>
          <Pill>{issued.filter((t) => t.state === "active").length} active</Pill>
        </div>
        <div className="card mt-3 overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Label</th>
                <th>Scopes</th>
                <th>Created</th>
                <th>Last used</th>
                <th>State</th>
              </tr>
            </thead>
            <tbody>
              {issued.map((token) => (
                <tr key={token.label}>
                  <td className="mono text-[12px]">{token.label}</td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {token.scopes.map((scope) => (
                        <Pill key={scope}>{scope}</Pill>
                      ))}
                    </div>
                  </td>
                  <td className="text-[11.5px]" style={{ color: "var(--muted)" }}>
                    {formatDateTime(token.createdAt)}
                  </td>
                  <td className="text-[11.5px]" style={{ color: "var(--muted)" }}>
                    {formatDateTime(token.lastUsed)}
                  </td>
                  <td>
                    <Pill tone={token.state === "active" ? "ok" : "danger"}>{token.state}</Pill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="text-[14px] font-semibold">Call it</h2>
          <CodeBlock
            code={`curl -s https://www.mcpserver.in/api/mcp \\
  -H "Authorization: Bearer $MCPS_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'`}
            className="mt-2"
          />
        </div>
        <div className="card p-5">
          <h2 className="text-[14px] font-semibold">Revocation</h2>
          <p className="mt-1.5 text-[12.5px] leading-relaxed" style={{ color: "var(--muted)" }}>
            A signed token cannot be un-signed, so revocation is a deny-list entry checked before the
            signature. On a leak: revoke first, investigate second. A token that stays valid for another
            hour is an incident that is still happening.
          </p>
          <ul className="mt-2 grid gap-1.5 text-[12px]" style={{ color: "var(--muted)" }}>
            <li className="mono">POST /api/v1/tokens/{`{id}`}/revoke</li>
            <li className="mono">deny-list TTL = token lifetime</li>
            <li className="mono">every revocation writes an audit row</li>
          </ul>
        </div>
      </section>
    </>
  );
}

export default function CredentialsPage() {
  return (
    <Suspense fallback={<div className="card h-64 animate-pulse" style={{ background: "var(--surface-2)" }} />}>
      <CredentialsContent />
    </Suspense>
  );
}
