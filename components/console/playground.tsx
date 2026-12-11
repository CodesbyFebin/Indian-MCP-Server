"use client";

import { useMemo, useState } from "react";
import { Play, Terminal } from "lucide-react";
import { buildTrace, defaultTraceArgs, type Trace } from "@/lib/features/trace";
import { Pill } from "@/components/ui/pill";

export interface PlaygroundTool {
  name: string;
  description: string;
  scopes: string[];
  destructive: boolean;
  p50LatencyMs: number;
}

interface ResultState {
  status: number;
  ms: number;
  body: string;
  error?: string;
}

const stageTone: Record<string, string> = {
  ok: "var(--ok)",
  warn: "var(--brand)",
  blocked: "var(--danger)",
};

export function Playground({
  tools,
  token,
  endpoint = "/api/mcp",
}: {
  tools: PlaygroundTool[];
  token: string;
  endpoint?: string;
}) {
  const [toolName, setToolName] = useState(tools[0]?.name ?? "search_mcp_servers");
  const activeTool = tools.find((t) => t.name === toolName) ?? tools[0];
  const [args, setArgs] = useState(() => JSON.stringify(defaultTraceArgs(tools[0]?.name ?? "search"), null, 2));
  const [result, setResult] = useState<ResultState | null>(null);
  const [running, setRunning] = useState(false);
  const [trace, setTrace] = useState<Trace | null>(null);

  function pickTool(name: string) {
    setToolName(name);
    setArgs(JSON.stringify(defaultTraceArgs(name), null, 2));
    setResult(null);
    setTrace(null);
  }

  async function send() {
    setRunning(true);
    setResult(null);
    const started = performance.now();
    let parsedArgs: Record<string, unknown> = {};
    try {
      parsedArgs = JSON.parse(args) as Record<string, unknown>;
    } catch {
      setResult({ status: 0, ms: 0, body: "", error: "Arguments are not valid JSON." });
      setRunning(false);
      return;
    }

    const plannedTrace = buildTrace({
      serverName: "mcpserver.in",
      toolName,
      args: parsedArgs,
      tokenScopes: activeTool?.scopes.includes("compliance:read") ? ["mcp:read"] : ["mcp:read"],
      requiredScopes: activeTool?.scopes.includes("compliance:read") ? ["compliance:read"] : ["mcp:read"],
      region: "asia-south1",
      rateRemaining: 87,
      simulatedLatencyMs: activeTool?.p50LatencyMs ?? 90,
      destructive: activeTool?.destructive ?? false,
    });

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json, text/event-stream",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "tools/call",
          params: { name: toolName, arguments: parsedArgs },
        }),
      });
      const text = await response.text();
      const ms = Math.round(performance.now() - started);
      setResult({ status: response.status, ms, body: pretty(text) });
      setTrace(plannedTrace);
    } catch (error) {
      setResult({
        status: 0,
        ms: Math.round(performance.now() - started),
        body: "",
        error: error instanceof Error ? error.message : "Request failed",
      });
    } finally {
      setRunning(false);
    }
  }

  const toolList = useMemo(() => tools.map((t) => t.name), [tools]);

  return (
    <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
      <section className="card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="eyebrow">Request</p>
          <Pill>POST {endpoint}</Pill>
        </div>

        <label className="mt-3 grid gap-1.5">
          <span className="text-[12px] font-medium">Tool</span>
          <select
            value={toolName}
            onChange={(event) => pickTool(event.target.value)}
            className="mono h-9 rounded-lg px-2.5 text-[12px] outline-none"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            {toolList.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <p className="mt-1.5 text-[11.5px]" style={{ color: "var(--muted)" }}>
          {activeTool?.description}
        </p>

        <label className="mt-3 grid gap-1.5">
          <span className="text-[12px] font-medium">Arguments (JSON)</span>
          <textarea
            value={args}
            onChange={(event) => setArgs(event.target.value)}
            rows={9}
            spellCheck={false}
            className="mono w-full resize-y rounded-lg p-2.5 text-[12px] outline-none"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          />
        </label>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" onClick={send} className="btn btn-brand text-[12.5px]" disabled={running}>
            <Play size={13} />
            {running ? "Sending…" : "Send request"}
          </button>
          <span className="mono text-[11px]" style={{ color: "var(--muted)" }}>
            bearer · {(activeTool?.scopes ?? []).join(", ")}
          </span>
        </div>

        <div
          className="mono mt-3 overflow-x-auto rounded-md p-2.5 text-[10.5px]"
          style={{ background: "var(--surface-2)", color: "var(--muted)" }}
        >
          Authorization: Bearer {token.slice(0, 18)}…{token.slice(-6)}
        </div>
      </section>

      <section className="grid gap-4">
        <div className="card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="eyebrow">Response</p>
            {result ? (
              <div className="flex items-center gap-1.5">
                <Pill tone={result.status === 200 ? "ok" : "danger"}>HTTP {result.status || "—"}</Pill>
                <Pill>{result.ms}ms</Pill>
              </div>
            ) : null}
          </div>
          {result?.error ? (
            <p className="mt-2 text-[12.5px]" style={{ color: "var(--danger)" }}>
              {result.error}
            </p>
          ) : null}
          <pre
            className="mono mt-2 max-h-72 overflow-auto whitespace-pre-wrap rounded-lg p-3 text-[11px]"
            style={{ background: "var(--code-bg)", color: "var(--code-fg)", border: "1px solid var(--border)" }}
          >
            {result?.body || "// send a request to see the JSON-RPC envelope"}
          </pre>
        </div>

        <div className="card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="eyebrow">Trace</p>
            {trace ? (
              <Pill tone={trace.verdict === "served" ? "ok" : "danger"}>{trace.verdict}</Pill>
            ) : (
              <Pill>awaiting call</Pill>
            )}
          </div>

          {trace ? (
            <ol className="mt-3 grid gap-2">
              {trace.steps.map((step, index) => (
                <li key={`${step.stage}-${index}`} className="flex gap-2.5">
                  <span
                    className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ background: stageTone[step.status] }}
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-[12.5px] font-medium">{step.label}</span>
                      <span className="mono text-[10.5px]" style={{ color: "var(--muted)" }}>
                        {step.durationMs}ms
                      </span>
                    </div>
                    <p className="text-[11.5px] leading-relaxed" style={{ color: "var(--muted)" }}>
                      {step.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-2 text-[12px]" style={{ color: "var(--muted)" }}>
              The trace replays the same guards the gateway runs: token verification, residency,
              rate budget, redaction, dispatch and the audit append.
            </p>
          )}

          {trace ? (
            <p className="mono mt-3 text-[10.5px]" style={{ color: "var(--muted)" }}>
              total {trace.totalMs}ms · digest {trace.digest.slice(0, 18)}
            </p>
          ) : null}
        </div>

        {result?.status === 403 ? (
          <div className="card p-4" style={{ borderColor: "var(--brand)" }}>
            <div className="flex items-center gap-2">
              <Terminal size={14} style={{ color: "var(--brand)" }} />
              <p className="text-[12.5px] font-medium">403 is the scope guard working</p>
            </div>
            <p className="mt-1 text-[12px]" style={{ color: "var(--muted)" }}>
              This token lacks <span className="mono">compliance:read</span>. Mint a token with that
              scope on the credentials page — the denial is also written to the audit log.
            </p>
          </div>
        ) : null}
      </section>
    </div>
  );
}

function pretty(text: string): string {
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
}
