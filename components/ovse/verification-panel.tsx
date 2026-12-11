"use client";

import { useState, type FormEvent } from "react";

const toolName = "verify_synthetic_ovse";
type Outcome = "signature_valid" | "signature_invalid";

export function VerificationPanel() {
  const [sample, setSample] = useState("signed");
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [status, setStatus] = useState("");
  const [running, setRunning] = useState(false);

  async function verifySample(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setOutcome(null);
    setRunning(true);
    setStatus("Connecting to the MCP service…");

    let close: (() => Promise<void>) | undefined;
    try {
      const { Client, StreamableHTTPClientTransport } = await import("@modelcontextprotocol/client");
      const client = new Client({ name: "mcpserver-in-ovse", version: "1.0.0" });
      close = () => client.close();
      await client.connect(new StreamableHTTPClientTransport(new URL("/api/ovse/mcp", location.origin), {
        requestInit: { credentials: "same-origin", redirect: "error" },
        fetch: (input, init) => fetch(input, {
          ...init,
          signal: init?.signal ? AbortSignal.any([init.signal, AbortSignal.timeout(10000)]) : AbortSignal.timeout(10000),
        }),
      }));
      const list = await client.listTools();
      if (!list.tools.some((tool) => tool.name === toolName)) throw new Error("Verification tool unavailable");
      const result = await client.callTool({ name: toolName, arguments: { sample } });
      const data = result.structuredContent;
      if (result.isError || !data || typeof data !== "object"
        || !("sample" in data) || data.sample !== sample
        || !("algorithm" in data) || data.algorithm !== "Ed25519"
        || !("signatureValid" in data) || typeof data.signatureValid !== "boolean") {
        throw new Error("Unexpected verification result");
      }
      setOutcome(data.signatureValid ? "signature_valid" : "signature_invalid");
      setStatus("Live MCP verification completed.");
    } catch {
      setStatus("No verification result received. Check the MCP endpoint and try again.");
    } finally {
      await close?.().catch(() => {});
      setRunning(false);
    }
  }

  function download() {
    if (!outcome) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify({ result: outcome }) + "\n"], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "ovse-demo-result.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <form className="card max-w-2xl space-y-4 p-6" onSubmit={verifySample}>
      <label className="block text-sm font-semibold" htmlFor="ovse-sample">Built-in sample</label>
      <select id="ovse-sample" className="max-w-full rounded border p-2" style={{ background: "var(--surface)" }} disabled={running}
        value={sample} onChange={(event) => { setSample(event.target.value); setOutcome(null); setStatus(""); }}>
        <option value="signed">Original signed sample</option>
        <option value="altered">Altered sample</option>
      </select>
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="btn btn-brand" disabled={running}>Verify over MCP</button>
        <button type="button" className="btn btn-ghost" disabled={!outcome || running} onClick={download}>Download result</button>
      </div>
      <p role="status">{status}</p>
      {outcome && <p className="font-semibold" aria-live="polite">
        {outcome === "signature_valid" ? "The synthetic signature is valid." : "The signature does not match the altered synthetic sample."}
      </p>}
    </form>
  );
}
