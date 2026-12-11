import type { GuideRecord } from "@/lib/types";
import { seoGuides } from "@/lib/data/seo-guides";

const baseGuides: GuideRecord[] = [
  {
    slug: "claude-desktop",
    track: "clients",
    title: "Connect the directory to Claude Desktop",
    summary:
      "Add a remote streamable-http MCP server to Claude Desktop, with a scoped bearer token and no local process.",
    minutes: 6,
    updatedAt: "2026-12-04T00:00:00.000Z",
    sections: [
      {
        heading: "Mint a read-only token",
        body: [
          "Open the console, go to Credentials and create a token with the mcp:read scope. Read-only is the default and it is enough to search the directory and read evidence.",
          "The token is shown once. It is a signed value, so the server can verify it without a database lookup, and a tampered scope list fails signature verification before any tool runs.",
        ],
        code: `# .env.local
MCPS_TOKEN=mcps_eyJzdWIiOiJuaWdodGNhZmUi...`,
      },
      {
        heading: "Add the server entry",
        body: [
          "Claude Desktop reads claude_desktop_config.json from your platform config directory. Add a streamable-http entry — there is no command to launch, because the server is remote.",
          "If your client build predates streamable-http, it will fall back to the 2025-era stateless transport automatically. You do not need a separate configuration for it.",
        ],
        code: `{
  "mcpServers": {
    "mcpserver-in": {
      "type": "streamable-http",
      "url": "https://www.mcpserver.in/api/mcp",
      "headers": { "Authorization": "Bearer \${MCPS_TOKEN}" }
    }
  }
}`,
      },
      {
        heading: "Verify the connection",
        body: [
          "Restart the client and ask: “Search the MCP directory for verified payments servers with a payout tool.” A working connection returns server names with evidence counts.",
          "If you see a 401 with a WWW-Authenticate header, the token is missing or expired. If you see 403, the token is valid but lacks the scope the tool requires.",
        ],
      },
    ],
  },
  {
    slug: "cursor",
    track: "clients",
    title: "Wire the directory into Cursor",
    summary: "Configure a project-scoped MCP server in Cursor, with a token kept out of the repo.",
    minutes: 5,
    updatedAt: "2026-11-28T00:00:00.000Z",
    sections: [
      {
        heading: "Project config",
        body: [
          "Cursor reads .cursor/mcp.json at the project root. Commit the file with an environment placeholder; never commit the token itself.",
          "Because the config is project-scoped, a teammate cloning the repo gets the server definition and supplies their own token — the same shape as any other secret in the project.",
        ],
        code: `{
  "mcpServers": {
    "mcpserver-in": {
      "url": "https://www.mcpserver.in/api/mcp",
      "headers": { "Authorization": "Bearer \${env:MCPS_TOKEN}" }
    }
  }
}`,
      },
      {
        heading: "Scope discipline",
        body: [
          "Give Cursor's agent mcp:read only. compliance:read exposes tenant-level DPDP posture and is meant for an audit workflow, not a coding session.",
          "If an agent asks for a destructive tool during a coding session, that is a prompt-injection signal as much as a permissions problem — the directory marks every destructive tool so you can refuse it deliberately.",
        ],
      },
    ],
  },
  {
    slug: "vscode",
    track: "clients",
    title: "VS Code and GitHub Copilot",
    summary: "Add the server through VS Code's MCP configuration and inspect the tool list.",
    minutes: 5,
    updatedAt: "2026-11-20T00:00:00.000Z",
    sections: [
      {
        heading: "Add the server",
        body: [
          "VS Code stores MCP servers in .vscode/mcp.json under a servers key. Use the same remote URL and bearer header.",
          "After saving, the tool list appears in the Copilot chat tool picker. You can enable individual tools — enabling only search_mcp_servers keeps the agent's context small.",
        ],
        code: `{
  "servers": {
    "mcpserver-in": {
      "type": "http",
      "url": "https://www.mcpserver.in/api/mcp",
      "headers": { "Authorization": "Bearer \${input:mcps-token}" }
    }
  },
  "inputs": [
    { "id": "mcps-token", "type": "promptString", "description": "mcpserver.in token", "password": true }
  ]
}`,
      },
      {
        heading: "Reading a tool result",
        body: [
          "Every result is JSON with a requestId. Keep it — the audit log row for that call is keyed by the same id, so you can trace a bad answer back to the exact invocation in the console.",
        ],
      },
    ],
  },
  {
    slug: "codex",
    track: "clients",
    title: "Codex and headless agents",
    summary: "Call the endpoint from a script with curl, and handle the JSON-RPC envelope correctly.",
    minutes: 7,
    updatedAt: "2026-12-01T00:00:00.000Z",
    sections: [
      {
        heading: "One request, no handshake",
        body: [
          "The 2026-07-28 profile is stateless: you do not send initialize and you do not keep a session id. Send tools/call directly with a bearer token.",
          "Send Accept: application/json, text/event-stream. A client that only accepts application/json still works, but the header is what older intermediaries expect.",
        ],
        code: `curl -s https://www.mcpserver.in/api/mcp \\
  -H "Authorization: Bearer $MCPS_TOKEN" \\
  -H "Content-Type: application/json" \\
  -H "Accept: application/json, text/event-stream" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'`,
      },
      {
        heading: "Handling errors",
        body: [
          "Transport-level failures use HTTP status codes; tool-level failures come back as JSON-RPC errors with isError set on the result. Treat a 200 with isError: true as a failure — a naive script that only checks the status will silently accept it.",
        ],
        code: `jq -e '.error // (.result.isError // false)' response.json > /dev/null && echo "call failed"`,
      },
    ],
  },
  {
    slug: "your-first-server",
    track: "build",
    title: "Build your first India-region MCP server",
    summary:
      "A Next.js 16 route handler with mcp-handler, zod-validated tools and a stateless transport, deployed to asia-south1.",
    minutes: 18,
    updatedAt: "2026-12-06T00:00:00.000Z",
    sections: [
      {
        heading: "Install the locked matrix",
        body: [
          "Next 16 requires Node 20.9 or newer. mcp-handler 2.x is a framework-agnostic (Request) => Response adapter, so it drops into an App Router route handler without a server process.",
          "Do not add a webpack config: Turbopack is the bundler in 16 and a custom webpack block will be ignored, which hides real build errors.",
        ],
        code: `npm install mcp-handler@^2 @modelcontextprotocol/server@^2 zod@^4.2`,
      },
      {
        heading: "Register a tool",
        body: [
          "A tool needs four things: a name, a description the model can route on, an input schema, and annotations that tell the client whether the call is read-only.",
          "Mark destructive tools honestly. A caller that trusts readOnlyHint and gets a write is a security incident, not a documentation bug.",
        ],
        code: `import { createMcpHandler } from "mcp-handler";
import { z } from "zod";

const handler = createMcpHandler(
  (server) => {
    server.registerTool(
      "get_mandi_price",
      {
        title: "Mandi price",
        description: "Return today's modal price for a commodity at a mandi.",
        inputSchema: z.object({
          commodity: z.string(),
          mandi: z.string(),
        }),
        annotations: { readOnlyHint: true },
      },
      async ({ commodity, mandi }) => ({
        content: [{ type: "text", text: JSON.stringify({ commodity, mandi, modalPrice: 2450 }) }],
      }),
    );
  },
  { serverInfo: { name: "mandi", version: "1.0.0" } },
);

export { handler as POST };`,
      },
      {
        heading: "Pin the region",
        body: [
          "Set the deployment region to asia-south1 and assert it at request time. A promise in a README is not a control; a 451 response is.",
          "Then submit the server to the directory. The review reads your manifest, your package listing and one repo-level check before the listing goes live.",
        ],
      },
    ],
  },
  {
    slug: "tool-design",
    track: "build",
    title: "Tool design that survives an agent",
    summary: "Naming, schema shape, result size and error semantics for tools a model will actually call correctly.",
    minutes: 12,
    updatedAt: "2026-11-22T00:00:00.000Z",
    sections: [
      {
        heading: "Name for the verb, not the endpoint",
        body: [
          "create_collect_request beats postV2PaymentsCollect. The model routes on the name and description long before it reads the schema.",
          "One tool, one verb. A tool that creates on POST and updates on PUT forces the model to construct a conditional call it will get wrong.",
        ],
      },
      {
        heading: "Bound the result",
        body: [
          "Cap rows and checkpoints. A tracking history with 400 events does not fit a context window, and truncating silently makes the model assert a wrong status.",
          "Return a count and a next cursor instead of everything. The directory's own search tool caps at 50 and says so in the description.",
        ],
      },
      {
        heading: "Fail loudly, in the same shape",
        body: [
          "Use isError with a machine-readable code and a human sentence. An empty array on failure is the worst option: the model reports “no results” as a fact.",
        ],
        code: `return {
  isError: true,
  content: [{ type: "text", text: JSON.stringify({ error: "sandbox_only", message: "Live payout is disabled on this key." }) }],
};`,
      },
    ],
  },
  {
    slug: "auth",
    track: "build",
    title: "Bearer tokens, scopes and RFC 9728",
    summary: "How the directory verifies tokens and answers a challenge, and how to do the same in your server.",
    minutes: 14,
    updatedAt: "2026-11-30T00:00:00.000Z",
    sections: [
      {
        heading: "The challenge comes first",
        body: [
          "An unauthenticated call to /api/mcp returns 401 with WWW-Authenticate pointing at /.well-known/oauth-protected-resource. The client reads that document, finds the authorization server, and re-authorizes.",
          "That is why the metadata endpoint matters more than the token endpoint: without it a client cannot discover where to get a token.",
        ],
        code: `HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer resource_metadata="https://www.mcpserver.in/.well-known/oauth-protected-resource", scope="mcp:read"`,
      },
      {
        heading: "CIMD, not DCR",
        body: [
          "The 2026-07-28 profile deprecates Dynamic Client Registration in favour of Client ID Metadata Documents. A client identifies itself with an HTTPS URL that serves its own metadata, so there is no registration endpoint to abuse.",
          "If you are porting an older server, remove the /register route rather than leaving it enabled — an open registration endpoint is an unbounded token-minting surface.",
        ],
      },
      {
        heading: "Scope granularity",
        body: [
          "Three scopes are enough for most servers: read, write and a gated administrative scope. Anything finer and you spend more time on token management than on the tools.",
          "Require the narrowest scope per tool, not per server. A single server-wide write scope means a read-only workflow can still call a destructive tool.",
        ],
      },
    ],
  },
  {
    slug: "observability",
    track: "operations",
    title: "Observability for tool calls",
    summary: "What to log, what never to log, and how to make a failed call debuggable in one step.",
    minutes: 10,
    updatedAt: "2026-12-02T00:00:00.000Z",
    sections: [
      {
        heading: "Log the envelope, not the payload",
        body: [
          "Record tool name, scope, latency, status and requestId. Redact arguments and results before they reach the log — the audit row here stores redacted=true and the finding count, never the raw value.",
          "A log that contains an Aadhaar number is a breach with a timestamp. The DPDP pipeline treats it that way.",
        ],
      },
      {
        heading: "One request id end to end",
        body: [
          "The requestId in the tool result is the same id in the audit table. When a user says “the agent gave a wrong answer at 4pm”, you filter audit by tenant and time and read the exact tool, latency and status.",
        ],
      },
      {
        heading: "Latency percentiles, not averages",
        body: [
          "p50 hides the tail that users notice. Track p95 per tool and alert on p95 regression, not on mean latency.",
        ],
      },
    ],
  },
  {
    slug: "rate-limits",
    track: "operations",
    title: "Rate limits that do not cascade",
    summary: "Sliding windows, jittered backoff and why a retry storm is worse than a 429.",
    minutes: 8,
    updatedAt: "2026-11-16T00:00:00.000Z",
    sections: [
      {
        heading: "Sliding window, not fixed bucket",
        body: [
          "A fixed-window counter lets a client send 2x the limit across a boundary. A sliding window costs a little more memory and removes that burst.",
        ],
        code: `RateLimit-Limit: 120
RateLimit-Remaining: 87
RateLimit-Reset: 34`,
      },
      {
        heading: "Backoff with jitter",
        body: [
          "Retry once with jitter, then stop. An agent that retries a 429 five times turns one throttled call into six, and the upstream quota never recovers.",
          "When the upstream is exhausted, open a circuit and return a cached schema response rather than failing loudly on every call.",
        ],
      },
    ],
  },
  {
    slug: "deployment",
    track: "operations",
    title: "Deploy to asia-south1",
    summary: "Region pinning, environment validation and the cache tags that make a publish visible immediately.",
    minutes: 11,
    updatedAt: "2026-12-05T00:00:00.000Z",
    sections: [
      {
        heading: "Validate the environment at boot",
        body: [
          "Parse env with a schema and throw on a malformed value. A missing DATABASE_URL discovered at 3am inside a request is a much worse failure than a boot that refuses to start.",
        ],
        code: `const schema = z.object({
  DATABASE_URL: z.string().url(),
  REGION_LOCK: z.string().default("asia-south1"),
});`,
      },
      {
        heading: "Publish and invalidate",
        body: [
          "A publish writes the row, appends evidence, then calls updateTag('servers') so the writer reads its own write. The nightly job uses revalidateTag('servers', 'max') with the profile argument Next 16 requires.",
        ],
      },
    ],
  },
  {
    slug: "redaction",
    track: "security",
    title: "DPDP redaction in practice",
    summary: "Aadhaar, PAN, VPA and card patterns, checksum validation, and where in the pipeline to run them.",
    minutes: 13,
    updatedAt: "2026-12-08T00:00:00.000Z",
    sections: [
      {
        heading: "Validate before you redact",
        body: [
          "A bare 12-digit regex redacts order ids. Run the Verhoeff checksum for Aadhaar and Luhn for cards so a false positive does not silently corrupt a legitimate value.",
          "Order matters: check card and Aadhaar patterns before a generic account-number rule, or a 16-digit card gets masked as an account and the finding is wrong.",
        ],
        code: `redactPii("Aadhaar 2345 6789 0116, card 4111 1111 1111 1111")
// → "Aadhaar XXXX XXXX 0116, card XXXX XXXX XXXX 1111"`,
      },
      {
        heading: "Run it at the edge",
        body: [
          "Redact before the result reaches the model and before it reaches the audit table. Redacting only in the log leaves the model holding the number, and a model that holds it can repeat it.",
        ],
      },
    ],
  },
  {
    slug: "destructive-tools",
    track: "security",
    title: "Gating destructive tools",
    summary: "Two-phase approval, idempotency keys and why an agent must never hold the final confirmation.",
    minutes: 12,
    updatedAt: "2026-11-26T00:00:00.000Z",
    sections: [
      {
        heading: "Split the intent from the effect",
        body: [
          "The tool creates an intent and returns an id. A human approves out of band. A second call releases it. The agent can request, but it cannot complete.",
          "This is the only pattern that survives prompt injection: an injected instruction can call create_refund_intent, and nothing happens until a person signs.",
        ],
      },
      {
        heading: "Idempotency is not optional",
        body: [
          "Require a key on every write and return the original result on replay. Agents retry; without a key a retry is a duplicate payment.",
        ],
      },
    ],
  },
  {
        slug: "secrets",
    track: "security",
    title: "Secret handling for MCP servers",
    summary: "Where tokens live, how to rotate without downtime, and what to do when one leaks.",
    minutes: 9,
    updatedAt: "2026-11-12T00:00:00.000Z",
    sections: [
      {
        heading: "Never in the manifest",
        body: [
          "A server.json or a client config that contains a token will end up in a screenshot. Use a placeholder and an environment reference.",
        ],
      },
      {
        heading: "Rotate with overlap",
        body: [
          "Issue the new token, let both verify for one window, then revoke the old one. The signed-token design makes this cheap: two secrets can be valid at once without a database change.",
          "On a leak, revoke first and investigate second. A token that is valid for another hour is an incident that is still happening.",
        ],
      },
    ],
  },
  {
    slug: "401-errors",
    track: "troubleshooting",
    title: "Fixing 401 and 403 from the MCP endpoint",
    summary: "Read the WWW-Authenticate header, distinguish an expired token from a missing scope, and re-authorize.",
    minutes: 6,
    updatedAt: "2026-12-03T00:00:00.000Z",
    sections: [
      {
        heading: "401 means the token was not accepted",
        body: [
          "Check the header first. resource_metadata tells you where the resource describes itself; scope tells you what the tool wants. A 401 with a scope parameter usually means the client sent no token at all.",
        ],
      },
      {
        heading: "403 means the token is fine, the scope is not",
        body: [
          "get_dpdp_compliance_report requires compliance:read. A read-only token is valid and still gets 403 — that is the intended behaviour, not a bug.",
          "Re-authorize with the extra scope and the tool becomes callable. Do not widen the token globally; that is how a read-only integration quietly becomes a write path.",
        ],
      },
    ],
  },
  {
    slug: "sse-fallback",
    track: "troubleshooting",
    title: "Client expects SSE, server is stateless",
    summary: "Why GET returns 405 here, and how to move a 2025-era client onto streamable HTTP.",
    minutes: 7,
    updatedAt: "2026-11-18T00:00:00.000Z",
    sections: [
      {
        heading: "The old transport is gone",
        body: [
          "HTTP+SSE required a session and a long-lived stream. The 2026-07-28 profile removes both, so GET on /api/mcp answers 405 with Allow: POST.",
          "A client that opens GET and waits is a client that will hang forever. Update the client rather than adding a compatibility shim — a shim reintroduces the session state the spec removed.",
        ],
      },
      {
        heading: "Migration checklist",
        body: [
          "Remove the session id, remove the GET stream, send tools/call directly, and accept both application/json and text/event-stream in the Accept header.",
        ],
      },
    ],
  },
  {
    slug: "schema-validation",
    track: "troubleshooting",
    title: "Tool calls failing schema validation",
    summary: "Reading a zod error from an MCP call, and why a manifest change broke your prompts.",
    minutes: 8,
    updatedAt: "2026-11-24T00:00:00.000Z",
    sections: [
      {
        heading: "Read the path, not the message",
        body: [
          "A zod error names the failing path. If the path is a field you never sent, the server added a required field — that is a breaking manifest change and the ledger will show it.",
        ],
        code: `{ "error": "invalid_arguments",
  "issues": [{ "path": ["amountPaise"], "message": "Required" }] }`,
      },
      {
        heading: "Check the change history",
        body: [
          "Open the server's evidence page and the time machine. A field that became required without a version bump is exactly the change the approval gate exists to catch.",
        ],
      },
    ],
  },
];

export const guideTracks = [
  { slug: "clients", name: "Client setup", description: "Claude Desktop, Cursor, VS Code, Codex and headless agents." },
  { slug: "build", name: "Build", description: "Write a server, design tools that an agent can call, and wire auth." },
  { slug: "operations", name: "Operations", description: "Observability, rate limits, caching and asia-south1 deployment." },
  { slug: "security", name: "Security", description: "DPDP redaction, destructive-tool gating and secret handling." },
  { slug: "troubleshooting", name: "Troubleshooting", description: "401s, transport mismatches and schema validation failures." },
] as const;

export const guides: GuideRecord[] = [...baseGuides, ...seoGuides];

export function guidesByTrack(track: string): GuideRecord[] {
  return guides.filter((guide) => guide.track === track);
}

export function guideBySlug(track: string, slug: string): GuideRecord | undefined {
  return guides.find((guide) => guide.track === track && guide.slug === slug);
}
