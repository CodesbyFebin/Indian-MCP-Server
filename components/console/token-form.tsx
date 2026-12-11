"use client";

import { useState } from "react";
import { useActionState } from "react";
import { KeyRound } from "lucide-react";
import { mintToken, type TokenState } from "@/app/actions/tokens";
import { CopyButton } from "@/components/ui/copy-button";

const initial: TokenState = { ok: false, message: "" };

const scopes = [
  { value: "mcp:read", label: "mcp:read", detail: "search servers, read evidence, redact text" },
  { value: "compliance:read", label: "compliance:read", detail: "tenant DPDP report — audit workflows only" },
  { value: "deploy:write", label: "deploy:write", detail: "create and restart deployments" },
];

export function TokenForm() {
  const [state, formAction, pending] = useActionState(mintToken, initial);
  const [selected, setSelected] = useState<string[]>(["mcp:read"]);

  function toggle(value: string) {
    setSelected((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));
  }

  return (
    <form action={formAction} className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5">
          <span className="text-[12.5px] font-medium">Label</span>
          <input
            name="label"
            defaultValue="claude-desktop-local"
            className="h-10 rounded-lg px-3 text-[13px] outline-none"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-[12.5px] font-medium">Lifetime</span>
          <select
            name="ttlHours"
            defaultValue="24"
            className="h-10 rounded-lg px-3 text-[13px] outline-none"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            <option value="1">1 hour</option>
            <option value="24">24 hours</option>
            <option value="168">7 days</option>
            <option value="720">30 days</option>
          </select>
        </label>
      </div>

      <fieldset className="grid gap-2">
        <legend className="text-[12.5px] font-medium">Scopes</legend>
        {scopes.map((scope) => (
          <label
            key={scope.value}
            className="flex cursor-pointer items-start gap-2.5 rounded-lg p-2.5"
            style={{ border: "1px solid var(--border)", background: "var(--surface)" }}
          >
            <input
              type="checkbox"
              name="scopes"
              value={scope.value}
              checked={selected.includes(scope.value)}
              onChange={() => toggle(scope.value)}
              className="mt-0.5"
            />
            <span>
              <span className="mono text-[12px]">{scope.label}</span>
              <span className="block text-[11.5px]" style={{ color: "var(--muted)" }}>
                {scope.detail}
              </span>
            </span>
          </label>
        ))}
      </fieldset>

      <button type="submit" className="btn btn-brand w-fit" disabled={pending || selected.length === 0}>
        <KeyRound size={14} />
        {pending ? "Minting…" : "Mint token"}
      </button>

      {state.message ? (
        <div
          className="rounded-lg p-3 text-[12.5px]"
          style={{
            background: state.ok ? "var(--ok-soft)" : "var(--danger-soft)",
            border: `1px solid ${state.ok ? "var(--ok)" : "var(--danger)"}`,
            color: state.ok ? "var(--ok)" : "var(--danger)",
          }}
          role="status"
        >
          <p>{state.message}</p>
          {state.token ? (
            <div className="mt-2">
              <div className="flex items-center justify-between gap-2">
                <span className="mono text-[11px]" style={{ color: "var(--muted)" }}>
                  expires {state.expiresAt}
                </span>
                <CopyButton value={state.token} label="Copy token" />
              </div>
              <pre
                className="mono mt-1.5 overflow-x-auto rounded-md p-2.5 text-[11px]"
                style={{ background: "var(--code-bg)", color: "var(--code-fg)" }}
              >
                {state.token}
              </pre>
            </div>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}
