"use client";

import { useActionState } from "react";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { deployServer, type DeployState } from "@/app/actions/deploy";

const initial: DeployState = { ok: false, message: "" };

const fieldStyle = {
  background: "var(--surface)",
  border: "1px solid var(--border)",
} as const;

export function DeployForm() {
  const [state, formAction, pending] = useActionState(deployServer, initial);

  return (
    <form action={formAction} className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5">
          <span className="text-[12.5px] font-medium">Server name</span>
          <input
            name="name"
            defaultValue="upi-sandbox-edge"
            placeholder="lowercase-with-dashes"
            className="h-10 rounded-lg px-3 text-[13px] outline-none"
            style={fieldStyle}
            aria-describedby="name-hint"
          />
          <span id="name-hint" className="text-[11px]" style={{ color: "var(--muted)" }}>
            Becomes the endpoint path: /upi-sandbox-edge
          </span>
          {state.fieldErrors?.name ? (
            <span className="text-[11px]" style={{ color: "var(--danger)" }}>
              {state.fieldErrors.name}
            </span>
          ) : null}
        </label>

        <label className="grid gap-1.5">
          <span className="text-[12.5px] font-medium">Image</span>
          <input
            name="image"
            defaultValue="ghcr.io/npci/upi-sandbox-mcp:2.3.1"
            placeholder="registry/image:tag"
            className="mono h-10 rounded-lg px-3 text-[12.5px] outline-none"
            style={fieldStyle}
          />
          <span className="text-[11px]" style={{ color: "var(--muted)" }}>
            A tag is required — latest is refused so a deploy is reproducible.
          </span>
          {state.fieldErrors?.image ? (
            <span className="text-[11px]" style={{ color: "var(--danger)" }}>
              {state.fieldErrors.image}
            </span>
          ) : null}
        </label>

        <label className="grid gap-1.5">
          <span className="text-[12.5px] font-medium">Region</span>
          <select name="region" className="h-10 rounded-lg px-3 text-[13px] outline-none" style={fieldStyle}>
            <option value="asia-south1">asia-south1 · Mumbai</option>
            <option value="asia-south2">asia-south2 · Delhi</option>
          </select>
        </label>

        <label className="grid gap-1.5">
          <span className="text-[12.5px] font-medium">Transport</span>
          <select name="transport" className="h-10 rounded-lg px-3 text-[13px] outline-none" style={fieldStyle}>
            <option value="streamable_http">streamable HTTP (hosted)</option>
            <option value="stdio">stdio (local only)</option>
          </select>
          {state.fieldErrors?.transport ? (
            <span className="text-[11px]" style={{ color: "var(--danger)" }}>
              {state.fieldErrors.transport}
            </span>
          ) : null}
        </label>

        <label className="grid gap-1.5">
          <span className="text-[12.5px] font-medium">Destructive tools in the manifest</span>
          <input
            name="destructiveTools"
            type="number"
            min={0}
            max={50}
            defaultValue={1}
            className="h-10 rounded-lg px-3 text-[13px] outline-none"
            style={fieldStyle}
          />
          <span className="text-[11px]" style={{ color: "var(--muted)" }}>
            A stdio server with destructive tools is refused — no gateway, no confirmation gate.
          </span>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-brand" disabled={pending}>
          {pending ? <Loader2 size={14} className="animate-spin" /> : null}
          {pending ? "Queueing…" : "Queue deployment"}
        </button>
        <span className="mono text-[11px]" style={{ color: "var(--muted)" }}>
          token gate · audit log · edge redaction are attached automatically
        </span>
      </div>

      {state.message ? (
        <div
          className="flex items-start gap-2 rounded-lg p-3 text-[12.5px]"
          style={{
            background: state.ok ? "var(--ok-soft)" : "var(--danger-soft)",
            border: `1px solid ${state.ok ? "var(--ok)" : "var(--danger)"}`,
            color: state.ok ? "var(--ok)" : "var(--danger)",
          }}
          role="status"
        >
          {state.ok ? <CheckCircle2 size={14} className="mt-0.5 shrink-0" /> : <AlertCircle size={14} className="mt-0.5 shrink-0" />}
          <div>
            <p>{state.message}</p>
            {state.endpoint ? (
              <p className="mono mt-1 text-[11.5px]" style={{ color: "var(--foreground)" }}>
                {state.endpoint}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </form>
  );
}
