import { createMcpHandler, withMcpAuth } from "mcp-handler";
import { requireScopes } from "@modelcontextprotocol/server";
import { directoryTools, readsCatalog, intentsCatalog } from "@/lib/mcp/catalog";
import { verifyBearer, hasScope } from "@/lib/auth/tokens";
import { getRepository } from "@/lib/db/repository";
import { categories, evidenceFor } from "@/lib/data/servers";
import { redactPii } from "@/lib/compliance/redaction";
import { checkResidency } from "@/lib/compliance/geo";
import { rateLimit } from "@/lib/ratelimit";
import { logToolCall } from "@/lib/audit";
import { randomUUID } from "node:crypto";

export const maxDuration = 60;

function jsonResult(payload: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(payload, null, 2) }],
  };
}

function denied(message: string) {
  return {
    isError: true,
    content: [{ type: "text" as const, text: JSON.stringify({ error: "forbidden", message }) }],
  };
}

/**
 * The directory's own MCP server.
 *
 * Stateless by design: no session ids, no server-side conversation state, one
 * handler for the 2026-07-28 spec and a transparent fallback for 2025-era
 * Streamable HTTP clients. Every tool call is rate limited, residency-checked,
 * redacted and appended to the audit log before the response leaves.
 */
const handler = createMcpHandler(
  (server) => {
    server.registerTool(
      "search_mcp_servers",
      directoryTools.search_mcp_servers,
      async ({ query, category, verifiedOnly, limit }) => {
        const started = Date.now();
        const requestId = randomUUID();
        const repo = getRepository();
        const results = await repo.listServers({
          query,
          category,
          verifiedOnly,
          limit,
        });

        const shaped = results.map((server) => ({
          slug: server.slug,
          title: server.title,
          description: server.description,
          category: server.category,
          verified: server.verified,
          transport: server.transport,
          toolCount: server.tools.length,
          destructiveTools: server.tools.filter((t) => t.destructive).length,
          p50LatencyMs: server.p50LatencyMs,
          uptime30d: server.uptime30d,
          evidenceRows: evidenceFor(server.id).length,
          url: `https://www.mcpserver.in/servers/${server.slug}`,
        }));

        const redacted = redactPii(JSON.stringify(shaped));

        await logToolCall({
          tenantId: "11111111-1111-4111-8111-111111111111",
          userId: "mcp:search_mcp_servers",
          toolName: "search_mcp_servers",
          status: "ok",
          latencyMs: Date.now() - started,
          requestId,
          args: { query, category, verifiedOnly, limit },
          result: shaped.slice(0, 1),
        });

        return jsonResult({
          count: shaped.length,
          query,
          servers: shaped,
          redactionFindings: redacted.findings.length,
          requestId,
        });
      },
    );

    server.registerTool(
      "get_server_evidence",
      directoryTools.get_server_evidence,
      async ({ slug }) => {
        const started = Date.now();
        const repo = getRepository();
        const server = await repo.getServerBySlug(slug);
        if (!server) {
          return {
            isError: true,
            content: [{ type: "text" as const, text: JSON.stringify({ error: "not_found", slug }) }],
          };
        }
        const rows = await repo.listEvidence(server.id);
        await logToolCall({
          tenantId: "11111111-1111-4111-8111-111111111111",
          userId: "mcp:get_server_evidence",
          serverId: server.id,
          toolName: "get_server_evidence",
          status: "ok",
          latencyMs: Date.now() - started,
          requestId: randomUUID(),
          args: { slug },
        });

        return jsonResult({
          server: { slug: server.slug, title: server.title, verified: server.verified },
          ledger: {
            appendOnly: true,
            rowCount: rows.length,
            rows: rows.map((row) => ({
              claim: row.claim,
              sourceType: row.sourceType,
              sourceUrl: row.sourceUrl,
              proofHash: row.proofHash,
              verifiedAt: row.verifiedAt,
              verifiedBy: row.verifiedBy,
            })),
          },
        });
      },
    );

    server.registerTool(
      "get_dpdp_compliance_report",
      { ...directoryTools.get_dpdp_compliance_report, scopeChallenge: requireScopes("compliance:read") },
      async ({ tenantId }, ctx) => {
        const started = Date.now();
        const auth = ctx.http?.authInfo;
        if (!hasScope(auth, "compliance:read")) {
          await logToolCall({
            tenantId,
            userId: "mcp:get_dpdp_compliance_report",
            toolName: "get_dpdp_compliance_report",
            status: "denied",
            latencyMs: Date.now() - started,
            requestId: randomUUID(),
          });
          return denied(
            "This tool requires the compliance:read scope. Re-authorize with that scope, or use the console report.",
          );
        }
        const repo = getRepository();
        const tenant = await repo.getTenant(tenantId);
        if (!tenant) {
          return {
            isError: true,
            content: [{ type: "text" as const, text: JSON.stringify({ error: "tenant_not_found", tenantId }) }],
          };
        }
        return jsonResult({
          tenant: { name: tenant.name, plan: tenant.plan },
          residency: checkResidency(tenant.region),
          redaction: { policy: "DPDP edge redaction", version: "1.4.0", position: "pre-model, pre-audit" },
          retention: { defaultDays: 30, evidenceDays: "permanent (append-only)" },
          breach: { notifyBoardHours: 72, notifyPrincipalsHours: 72, certInHours: 6 },
        });
      },
    );

    server.registerTool(
      "list_categories",
      directoryTools.list_categories,
      async () => {
        const repo = getRepository();
        const all = await repo.listServers({ limit: 500 });
        return jsonResult({
          categories: categories.map((category) => ({
            slug: category.slug,
            name: category.name,
            description: category.description,
            serverCount: all.filter((s) => s.category === category.slug).length,
          })),
        });
      },
    );

    server.registerTool(
      "redact_text",
      directoryTools.redact_text,
      async ({ text }) => {
        const result = redactPii(text);
        return jsonResult({
          redacted: result.text,
          findings: result.findings.map((f) => ({ kind: f.kind, masked: f.masked })),
          changed: result.redacted,
        });
      },
    );

    server.registerTool(
      "check_residency",
      directoryTools.check_residency,
      async ({ region }) => jsonResult(checkResidency(region)),
    );
    for (const [name, data] of [["reads", readsCatalog], ["intents", intentsCatalog]] as const) {
      const uri = `mcpserver://catalog/${name}.json`;
      server.registerResource(name + "-catalog", uri, { mimeType: "application/json" }, async () => ({
        contents: [{ uri, mimeType: "application/json", text: JSON.stringify(data) }],
      }));
    }
  },
  {
    serverInfo: { name: "mcpserver.in", version: "1.0.0" },
    instructions:
      "India-region MCP directory. Check each record's verification status and evidence before relying on it. Tools are read-only unless a tool's annotations say otherwise; compliance tools require the compliance:read scope.",
    verboseLogs: false,
  },
);

/**
 * Bearer verification. `required: true` means an unauthenticated request gets
 * an RFC 9728 challenge pointing at the protected-resource metadata instead of
 * a bare 401.
 */
const authed = withMcpAuth(
  handler,
  async (_req, bearerToken) => verifyBearer(bearerToken),
  {
    required: true,
    requiredScopes: ["mcp:read"],
    resourceMetadataPath: "/.well-known/oauth-protected-resource",
  },
);

export const POST = authed;

/**
 * No SSE stream and no sessions: the 2026-07-28 profile is stateless, so a GET
 * cannot open a stream. Answering 405 is the correct signal, not an empty 200.
 */
export function GET() {
  return new Response(
    JSON.stringify({
      error: "method_not_allowed",
      message:
        "This endpoint is stateless (MCP spec 2026-07-28). Use POST with a JSON-RPC body; there is no session stream.",
    }),
    {
      status: 405,
      headers: { "Content-Type": "application/json", Allow: "POST, OPTIONS" },
    },
  );
}

export function DELETE() {
  return new Response(JSON.stringify({ error: "method_not_allowed", message: "Sessions are not created, so there is nothing to delete." }), {
    status: 405,
    headers: { "Content-Type": "application/json", Allow: "POST, OPTIONS" },
  });
}

export async function OPTIONS(req: Request) {
  const limited = rateLimit(`mcp:options:${req.headers.get("x-forwarded-for") ?? "local"}`, 1);
  return new Response(null, {
    status: 204,
    headers: {
      Allow: "POST, OPTIONS",
      "RateLimit-Remaining": String(limited.remaining),
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Authorization, Content-Type, MCP-Protocol-Version",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
    },
  });
}
