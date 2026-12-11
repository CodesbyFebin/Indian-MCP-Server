"use client";

import { useActionState } from "react";
import { FilePlus2 } from "lucide-react";
import { appendEvidenceAction, type AppendEvidenceState } from "@/app/actions/deploy";

const initial: AppendEvidenceState = { ok: false, message: "" };

export function EvidenceForm({
  servers,
}: {
  servers: { id: string; title: string; slug: string }[];
}) {
  const [state, formAction, pending] = useActionState(appendEvidenceAction, initial);

  return (
    <form action={formAction} className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5">
          <span className="text-[12px] font-medium">Server</span>
          <select
            name="serverId"
            className="h-9 rounded-lg px-2.5 text-[12.5px] outline-none"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            {servers.map((server) => (
              <option key={server.id} value={server.id}>
                {server.title}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1.5">
          <span className="text-[12px] font-medium">Source type</span>
          <select
            name="sourceType"
            className="h-9 rounded-lg px-2.5 text-[12.5px] outline-none"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            <option value="repo_commit">repo commit</option>
            <option value="spec_clause">spec clause</option>
            <option value="package_listing">package listing</option>
            <option value="registry_query">registry query</option>
          </select>
        </label>
      </div>

      <label className="grid gap-1.5">
        <span className="text-[12px] font-medium">Claim</span>
        <input
          name="claim"
          placeholder="Tool create_collect_request returns a mandate reference in v2.3.1."
          className="h-9 rounded-lg px-2.5 text-[12.5px] outline-none"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        />
        <span className="text-[11px]" style={{ color: "var(--muted)" }}>
          One falsifiable sentence. “This server is good” is not a claim.
        </span>
      </label>

      <label className="grid gap-1.5">
        <span className="text-[12px] font-medium">Source URL</span>
        <input
          name="sourceUrl"
          placeholder="https://github.com/org/repo/blob/v1.0.0/src/file.ts#L12"
          className="mono h-9 rounded-lg px-2.5 text-[11.5px] outline-none"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        />
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-brand text-[12.5px]" disabled={pending}>
          <FilePlus2 size={13} />
          {pending ? "Appending…" : "Append row"}
        </button>
        <span className="mono text-[11px]" style={{ color: "var(--muted)" }}>
          no update path — a correction is a new row
        </span>
      </div>

      {state.message ? (
        <div
          className="rounded-lg p-2.5 text-[12px]"
          style={{
            background: state.ok ? "var(--ok-soft)" : "var(--danger-soft)",
            border: `1px solid ${state.ok ? "var(--ok)" : "var(--danger)"}`,
            color: state.ok ? "var(--ok)" : "var(--danger)",
          }}
          role="status"
        >
          <p>{state.message}</p>
          {state.proofHash ? (
            <p className="mono mt-1 break-all text-[10.5px]" style={{ color: "var(--foreground)" }}>
              {state.proofHash}
            </p>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}
