export interface ClientIntegration {
  name: string;
  transport: string;
  notes: string;
}

export interface SdkPattern {
  title: string;
  lang: string;
  snippet: string;
}

export interface TroubleshootingQa {
  q: string;
  a: string;
}

export interface EnterpriseControl {
  title: string;
  tag: string;
  desc: string;
}

export interface SpecSection {
  id: "S1" | "S2" | "S3" | "S4" | "S5" | "S6";
  title: string;
  desc: string;
  href: string;
}

export const CLIENT_INTEGRATIONS: readonly ClientIntegration[] = [
  { name: "Claude Desktop", transport: "Streamable HTTP / Bridge", notes: "OAuth 2.1 bearer headers and tool-level approval prompts." },
  { name: "Cursor IDE", transport: "Streamable HTTP", notes: "Configure .cursor/mcp.json with X-Tenant-Region: asia-south1." },
  { name: "VS Code Copilot", transport: "Streamable HTTP", notes: "Native .vscode/mcp.json support with env-var token injection." },
  { name: "Windsurf", transport: "Streamable HTTP", notes: "Supports per-workspace MCP endpoints and schema caching." },
  { name: "Gemini CLI", transport: "Streamable HTTP", notes: "Reads /llms.txt and /catalog/tools.json for fast tool discovery." },
  { name: "Cline", transport: "Streamable HTTP / SSE", notes: "Automated Next.js 16 + Drizzle verification loops." },
  { name: "Zed Editor", transport: "Context Server", notes: "Lightweight Rust host with sub-10ms local JSON-RPC dispatch." },
  { name: "Goose", transport: "MCP Extension", notes: "CLI agent workflow with deterministic tool replay." },
  { name: "LibreChat", transport: "Streamable HTTP", notes: "Multi-tenant enterprise gateway with per-user OAuth tokens." },
  { name: "Custom Node/Python Host", transport: "mcp-handler@^2", notes: "Direct JSON-RPC 2.0 POST to /api/mcp with Accept header." },
];

export const SDK_PATTERNS: readonly SdkPattern[] = [
  {
    title: "1. Next.js 16 mcp-handler@^2 Route",
    lang: "TypeScript",
    snippet: "import { createMcpHandler } from 'mcp-handler';\nexport const POST = createMcpHandler((server) => {\n  server.tool('search_mcp_servers', schema, async (args) => ...);\n});",
  },
  {
    title: "2. Streamable HTTP 2026-07-28 Headers",
    lang: "HTTP",
    snippet: "Accept: application/json, text/event-stream\nContent-Type: application/json\nMCP-Protocol-Version: 2026-07-28",
  },
  {
    title: "3. OAuth 2.1 + RFC 9728 Metadata",
    lang: "TypeScript",
    snippet: "GET /.well-known/oauth-protected-resource\n-> { resource: 'https://www.mcpserver.in/api/mcp', scopes_supported: ['mcp:read'] }",
  },
  {
    title: "4. DPDP Edge Redactor",
    lang: "TypeScript",
    snippet: "export function redactSensitiveData(value: unknown): unknown {\n  // Masks Verhoeff Aadhaar, PAN, UPI VPA, Luhn cards, +91 phones\n}",
  },
  {
    title: "5. Append-Only Evidence Writer",
    lang: "SQL / Drizzle",
    snippet: "CREATE TRIGGER ledger_no_update BEFORE UPDATE OR DELETE ON evidence_ledger\nFOR EACH ROW EXECUTE FUNCTION reject_mutation();",
  },
  {
    title: "6. Python FastMCP Server",
    lang: "Python",
    snippet: "from mcp.server.fastmcp import FastMCP\nmcp = FastMCP('india-mandi', stateless_http=True)",
  },
  {
    title: "7. RBI Cyber Pre-Flight Guard",
    lang: "TypeScript",
    snippet: "runRbiPreflight({ region: 'asia-south1', mfaEnabled: true, idleTimeoutMinutes: 15 });",
  },
  {
    title: "8. Next.js 16 proxy.ts Guard",
    lang: "TypeScript",
    snippet: "export function proxy(req: NextRequest) {\n  // Replaces deprecated middleware.ts in Next.js 16\n}",
  },
  {
    title: "9. Vitest Contract Harness",
    lang: "TypeScript",
    snippet: "expect(res.headers.get('content-type')).toContain('application/json');",
  },
  {
    title: "10. llms.txt & Catalog Exporter",
    lang: "TypeScript",
    snippet: "GET /llms.txt -> Markdown index\nGET /catalog/servers.json -> Deterministic JSON schema",
  },
];

export const TROUBLESHOOTING_QAS: readonly TroubleshootingQa[] = [
  { q: "Why does POST /api/mcp return 406 Not Acceptable?", a: "MCP 2026-07-28 Streamable HTTP requires the client to send Accept: application/json, text/event-stream." },
  { q: "Why did Next.js 16 reject middleware.ts?", a: "Next.js 16 replaces middleware.ts with root proxy.ts exporting function proxy(request)." },
  { q: "How do I fix cacheComponents dynamic header errors?", a: "Wrap dynamic reads (await headers(), await cookies()) inside Suspense or use cachedNow() helpers instead of deprecated dynamicIO." },
  { q: "Why are 12-digit numbers not always masked as Aadhaar?", a: "The DPDP redactor runs a Verhoeff checksum on 12-digit candidates so non-Aadhaar order IDs are not over-masked." },
  { q: "How does append-only evidence handle a wrong claim?", a: "Rows are never updated or deleted; a new row is inserted with supersedes_id pointing to the prior proof hash." },
  { q: "Why are /dashboard/* routes marked noindex?", a: "Authenticated console routes carry robots: { index: false, follow: false } so search engines only index public directory, guide, and compliance pages." },
  { q: "How do AI agents read documentation without HTML bloat?", a: "Every doc and server page exposes raw Markdown at /llms.mdx/docs/<slug>/content.md and is indexed in /llms.txt." },
  { q: "What triggers an RBI Cyber Pre-Flight block?", a: "Unencrypted endpoints, non-asia-south1 storage targets, idle timeouts > 15m, or missing MFA on payment/banking tools." },
  { q: "How is Drizzle ORM used instead of Prisma?", a: "All queries use drizzle-orm eq() / and() operators against PostgreSQL with a local fallback repository for offline dev." },
  { q: "How do I verify a server's SHA-256 evidence locally?", a: "Fetch /api/v1/evidence/<serverId> and compare the canonical JSON payload digest against the stored sha256 hash." },
];

export const ENTERPRISE_CONTROLS: readonly EnterpriseControl[] = [
  { title: "1. Append-Only SHA-256 Ledger", tag: "Integrity", desc: "PostgreSQL trigger-enforced immutability for every capability claim and tool audit." },
  { title: "2. DPDP Act 2023 Redaction", tag: "Privacy", desc: "Aadhaar, PAN, VPA, and mobile masking at the edge before model inference." },
  { title: "3. RBI Cyber Pre-Flight", tag: "BFSI", desc: "Automated residency, TLS 1.3, and scope checks prior to financial tool execution." },
  { title: "4. asia-south1 Pinning", tag: "Residency", desc: "Compute, Postgres, and audit logs pinned strictly to Mumbai (asia-south1)." },
  { title: "5. CERT-In 6-Hour Export", tag: "Compliance", desc: "Structured JSONL incident bundles ready for CERT-In reporting timelines." },
  { title: "6. OAuth 2.1 + PKCE", tag: "Identity", desc: "Zero static shared secrets; short-lived scoped tokens with RFC 9728 discovery." },
  { title: "7. Zero-Retention Gateway", tag: "Security", desc: "Payloads are redacted in memory; raw PII never touches disk or object storage." },
  { title: "8. Role-Based Scope Policy", tag: "Governance", desc: "Separate read-only sandbox scopes from production write/settlement scopes." },
  { title: "9. Machine-Readable Catalogs", tag: "Discovery", desc: "Deterministic /catalog/servers.json, tools.json, and errors.json for enterprise registries." },
  { title: "10. Dedicated VPC Peering", tag: "Infra", desc: "PrivateLink / VPC peering option for regulated banks and healthcare networks." },
];

export const SPEC_SECTIONS: readonly SpecSection[] = [
  { id: "S1", title: "Protocol & Transport", desc: "Stateless MCP 2026-07-28 over Streamable HTTP (/api/mcp) with JSON-RPC 2.0 and SSE streaming.", href: "/protocol" },
  { id: "S2", title: "Identity & Auth", desc: "OAuth 2.1 + PKCE, RFC 9728 Protected Resource Metadata, and per-tool scope enforcement.", href: "/protocol#oauth" },
  { id: "S3", title: "Evidence Ledger", desc: "Append-only PostgreSQL ledger with SHA-256 proof hashes and superseding correction chains.", href: "/methodology#evidence" },
  { id: "S4", title: "DPDP & RBI Engine", desc: "Edge PII redaction (Verhoeff Aadhaar, PAN, VPA, Luhn) and RBI Cyber residency pre-flight.", href: "/compliance/dpdp" },
  { id: "S5", title: "SEO / AEO / GEO Index", desc: "/llms.txt, /llms-full.txt, /llms.mdx/.../content.md, /catalog/*.json, XML sitemap, and JSON-LD.", href: "/llms.txt" },
  { id: "S6", title: "Control Plane", desc: "Next.js 16 App Router, Turbopack, cacheComponents, Drizzle ORM, and asia-south1 edge routing.", href: "/dashboard" },
];

export interface KeywordBucket {
  name: string;
  clusters: readonly [string, string][];
}

export const KEYWORD_BUCKETS: readonly KeywordBucket[] = [
  {
    name: "Discovery",
    clusters: [
      ["Find India MCP servers", "India MCP server directory"],
      ["Best MCP server for UPI", "UPI MCP server guide"],
      ["MCP server catalogue", "Browse MCP tools by category"],
      ["Compare MCP servers", "MCP server comparison template"],
      ["New MCP servers", "Recently listed MCP servers"],
      ["MCP server search", "Search MCP servers by tool"],
      ["India AI tool servers", "AI tool servers India"],
      ["Open data MCP servers", "Government data MCP guide"],
      ["Payments MCP servers", "Payments MCP server template"],
      ["Logistics MCP servers", "Logistics MCP server template"],
    ],
  },
  {
    name: "Client Integration",
    clusters: [
      ["Connect MCP to Claude", "Claude MCP client setup"],
      ["MCP in VS Code", "VS Code MCP client config"],
      ["MCP in Cursor", "Cursor MCP server config"],
      ["Streamable HTTP client", "MCP Streamable HTTP example"],
      ["MCP client config JSON", "MCP client configuration template"],
      ["OAuth for MCP", "MCP OAuth client flow"],
      ["MCP headers and auth", "MCP auth header guide"],
      ["Test MCP client", "Test MCP connection guide"],
      ["MCP client errors", "MCP client error guide"],
      ["MCP transport modes", "SSE vs Streamable HTTP"],
    ],
  },
  {
    name: "Builder / SDK",
    clusters: [
      ["Build an MCP server", "Build MCP server tutorial"],
      ["TypeScript MCP SDK", "TypeScript MCP SDK guide"],
      ["Python MCP SDK", "Python MCP SDK guide"],
      ["Define MCP tools", "MCP tool schema guide"],
      ["MCP resources", "MCP resource design"],
      ["MCP prompts", "MCP prompt design"],
      ["Publish MCP server", "Submit MCP server guide"],
      ["Version MCP tools", "MCP tool versioning"],
      ["Test MCP tools", "MCP tool testing guide"],
      ["Document MCP tools", "MCP tool documentation"],
    ],
  },
  {
    name: "Troubleshooting",
    clusters: [
      ["MCP connection failed", "MCP connection troubleshooting"],
      ["MCP 404 endpoint", "MCP endpoint not found"],
      ["MCP auth error", "MCP unauthorized fix"],
      ["MCP tool timeout", "MCP tool timeout fix"],
      ["MCP schema error", "MCP schema validation error"],
      ["MCP server not listed", "MCP server discovery fix"],
      ["MCP rate limit", "MCP rate limit handling"],
      ["MCP logs", "Read MCP server logs"],
      ["MCP proxy error", "MCP proxy setup fix"],
      ["MCP CORS error", "MCP CORS troubleshooting"],
    ],
  },
  {
    name: "Enterprise",
    clusters: [
      ["MCP governance", "MCP governance checklist"],
      ["MCP audit log", "MCP audit trail guide"],
      ["MCP access control", "MCP role access guide"],
      ["MCP data residency", "MCP India data residency"],
      ["DPDP and MCP", "DPDP MCP compliance guide"],
      ["MCP vendor review", "MCP vendor checklist"],
      ["MCP incident response", "MCP incident playbook"],
      ["MCP change control", "MCP change request guide"],
      ["MCP uptime", "MCP uptime monitoring"],
      ["MCP procurement", "MCP procurement checklist"],
    ],
  },
];
