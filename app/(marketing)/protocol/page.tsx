import { CopyMarkdownButton } from "@/components/ui/copy-markdown-button";
import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@/components/code-block";
import { Pill } from "@/components/ui/pill";

export const metadata: Metadata = {
  title: "The protocol — MCP 2026-07-28, stateless, and what this endpoint does",
  description:
    "How the Model Context Protocol works in the 2026-07-28 profile: stateless transport, tools/list and tools/call, scopes, RFC 9728 discovery and the REST surface alongside it.",
  alternates: { canonical: "/protocol" },
};

const toolsList = `curl -s https://www.mcpserver.in/api/mcp \\
  -H "Authorization: Bearer $MCPS_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'`;

const toolsCall = `{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "get_server_evidence",
    "arguments": { "slug": "io.npci/upi-sandbox-mcp" }
  }
}`;

const challenge = `HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer resource_metadata="https://www.mcpserver.in/.well-known/oauth-protected-resource",
                         scope="mcp:read"`;

const discover = `GET /.well-known/oauth-protected-resource

{
  "resource": "https://www.mcpserver.in/api/mcp",
  "authorization_servers": ["https://auth.mcpserver.in"],
  "scopes_supported": ["mcp:read", "compliance:read", "deploy:write"],
  "bearer_methods_supported": ["header"]
}`;

const restList = `GET /api/v1/servers?category=payments&verified=1&limit=20

{
  "meta": { "count": 2, "total": 20, "region": "asia-south1", "spec": "2026-07-28" },
  "data": [
    { "slug": "io.npci/upi-sandbox-mcp", "verified": true,
      "tools": [{ "name": "create_collect_request", "scopes": ["upi:write"] }] }
  ]
}`;

export default function ProtocolPage() {
  return (
    <div className="shell py-12">
      <header className="max-w-[74ch]">
        <p className="eyebrow">Protocol</p>
        <h1 className="h2 mt-2">One stateless endpoint, two ways to read it</h1>
        <p className="lede mt-3">
          The Model Context Protocol is a JSON-RPC interface between an AI application and a tool
          provider. The 2026-07-28 profile removed sessions and the legacy SSE transport, which makes
          an MCP server behave like any other authenticated HTTP API — and that is what makes it
          deployable behind a normal gateway.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Pill tone="brand">spec 2026-07-28</Pill>
          <Pill>stateless</Pill>
          <Pill>streamable HTTP</Pill>
          <Pill>RFC 9728</Pill>
          <Pill>CIMD</Pill>
        </div>
      <div className="mt-3"><CopyMarkdownButton markdownUrl="/llms.mdx/docs/protocol/content.md" /></div>
      </header>

      <div className="prose-body mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div>
          <h2>How a call flows</h2>
          <p>
            A client sends <code>tools/call</code> with a bearer token. The gateway verifies the
            signature, checks the scope the tool declares, pins the request to an Indian region,
            applies the rate limit, redacts personal data out of the arguments, forwards to the
            upstream server, normalises the result and appends an audit row. Every one of those steps
            is visible in the playground trace.
          </p>
          <p>
            There is no <code>initialize</code> handshake to keep and no session id to lose. A request
            that arrives after a redeploy is served by the new instance without any state migration,
            because there is no state.
          </p>

          <h2>Discover the tools</h2>
          <p>
            <code>tools/list</code> returns the manifest. Cache it for the life of your process and
            refresh on a version change — the manifest is versioned, and a change is diffed and
            approved before it serves traffic.
          </p>
          <CodeBlock code={toolsList} label="tools/list" />

          <h2>Call a tool</h2>
          <CodeBlock code={toolsCall} label="tools/call" />
          <p>
            Failures come back as <code>isError: true</code> with a machine-readable code. Check that
            flag, not just the HTTP status: a tool-level failure is still a 200 at the transport
            layer, and a script that only reads the status will accept it.
          </p>

          <h2 id="auth">Authorization, in the order a client meets it</h2>
          <p>
            An unauthenticated call is answered with a challenge that names the metadata document,
            not just a bare 401.
          </p>
          <CodeBlock code={challenge} label="401 challenge" />
          <p>The client fetches that document, which names the authorization server and the scopes:</p>
          <CodeBlock code={discover} label="RFC 9728 protected resource metadata" />
          <p>
            From there the client obtains a token with the right scope. Dynamic Client Registration is
            not offered: the profile uses Client ID Metadata Documents, so a client identifies itself
            with an HTTPS URL rather than registering into an open endpoint.
          </p>

          <h2 id="rest">The REST surface</h2>
          <p>
            MCP is the right interface for an agent. A dashboard, a cron job or a spreadsheet is better
            served by plain JSON over HTTPS, so the same rows are exposed under <code>/api/v1</code>{" "}
            with the same filters.
          </p>
          <CodeBlock code={restList} label="GET /api/v1/servers" />
          <table className="table mt-4">
            <thead>
              <tr>
                <th>Endpoint</th>
                <th>Returns</th>
                <th>Caching</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["GET /api/v1/servers", "Filtered directory, paginated", "60s SWR"],
                ["GET /api/v1/servers/[slug]", "One server, manifest, metrics, ETag", "60s SWR + ETag"],
                ["GET /api/v1/evidence/[serverId]", "Append-only ledger rows", "no-store"],
                ["GET /api/v1/search?q=", "Field-weighted search results", "30s"],
                ["POST /api/mcp", "JSON-RPC: tools/list, tools/call", "no-store"],
                ["POST /api/revalidate", "Tag invalidation for publishers", "no-store"],
              ].map(([endpoint, returns, cache]) => (
                <tr key={endpoint}>
                  <td className="mono text-[12px]">{endpoint}</td>
                  <td>{returns}</td>
                  <td className="mono text-[12px]" style={{ color: "var(--muted)" }}>
                    {cache}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>What is deliberately absent</h2>
          <ul>
            <li>
              <strong>Sessions.</strong> No session id is issued, so GET and DELETE answer 405 instead
              of pretending to hold a stream.
            </li>
            <li>
              <strong>HTTP+SSE.</strong> The legacy transport required a long-lived connection and a
              session; it was removed rather than shimmed.
            </li>
            <li>
              <strong>Open registration.</strong> An unauthenticated registration endpoint is an
              unbounded token-minting surface.
            </li>
            <li>
              <strong>Cross-region fallback.</strong> A request that resolves outside asia-south1 or
              asia-south2 is refused with 451, not silently served elsewhere.
            </li>
          </ul>
        </div>

        <aside className="grid gap-4 self-start">
          <div className="card p-5">
            <p className="eyebrow">Try it now</p>
            <p className="mt-2 text-[13px]" style={{ color: "var(--muted)" }}>
              The playground sends a real request to this deployment and shows each guard as a step.
            </p>
            <Link href="/playground" className="btn btn-brand mt-3 w-full">
              Open playground
            </Link>
          </div>

          <div className="card p-5">
            <p className="eyebrow">Tool surface</p>
            <ul className="mt-2 grid gap-1.5 text-[12.5px]">
              {[
                ["search_mcp_servers", "mcp:read"],
                ["get_server_evidence", "mcp:read"],
                ["list_categories", "mcp:read"],
                ["redact_text", "mcp:read"],
                ["check_residency", "mcp:read"],
                ["get_dpdp_compliance_report", "compliance:read"],
              ].map(([tool, scope]) => (
                <li key={tool} className="flex items-center justify-between gap-2">
                  <code className="mono text-[12px]">{tool}</code>
                  <span className="mono text-[11px]" style={{ color: "var(--muted)" }}>
                    {scope}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-5">
            <p className="eyebrow">Reading list</p>
            <ul className="mt-2 grid gap-2 text-[13px]">
              <li>
                <Link href="/guides/build/auth" className="link-underline">
                  Bearer tokens, scopes and RFC 9728
                </Link>
              </li>
              <li>
                <Link href="/guides/troubleshooting/sse-fallback" className="link-underline">
                  Client expects SSE, server is stateless
                </Link>
              </li>
              <li>
                <Link href="/glossary" className="link-underline">
                  Glossary of 30 protocol terms
                </Link>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
