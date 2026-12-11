import { getGlobalServerBySlug, globalServers } from "@/lib/data/global-servers";
import { markdownUrl, utilityNoindex } from "@/lib/seo/crawling";
import { categories, evidenceFor, servers } from "@/lib/data/servers";
import { guides, guideTracks } from "@/lib/data/guides";
import { siteUrl } from "@/lib/env";
import { HUB_DOCS } from "@/lib/docs-hub";
import { WORKSPACE_DESCRIPTION, WORKSPACE_DOC, WORKSPACE_PATH, WORKSPACE_TITLE } from "@/lib/stdio/content";

export interface DocPageEntry {
  slug: string;
  title: string;
  summary: string;
  path: string;
  body: string;
}

export const DOC_PAGES: DocPageEntry[] = [
  ...HUB_DOCS,
  {
    slug: "stdio-workspace",
    title: WORKSPACE_TITLE,
    summary: WORKSPACE_DESCRIPTION,
    path: WORKSPACE_PATH,
    body: WORKSPACE_DOC,
  },
  {
    slug: "protocol",
    title: "MCP 2026-07-28 Protocol Specification",
    summary: "Stateless Streamable HTTP transport, CIMD OAuth authorization, and per-request _meta envelopes.",
    path: "/protocol",
    body: [
      "mcpserver.in implements the **2026-07-28** Model Context Protocol specification natively via `mcp-handler` v2.",
      "- **Stateless Transport**: No server-side session IDs (`GET`/`DELETE` session endpoints return `405`).",
      "- **Authorization**: RFC 9728 Protected Resource Metadata at `/.well-known/oauth-protected-resource` with Client ID Metadata Documents (CIMD) replacing Dynamic Client Registration.",
      "- **Endpoint**: `https://www.mcpserver.in/api/mcp`.",
    ].join("\n"),
  },
  {
    slug: "dpdp",
    title: "DPDP Act 2023 Compliance & Auto-Redaction",
    summary: "Automated PII detection and redaction for Aadhaar, PAN, Indian mobile numbers, and emails before audit persistence.",
    path: "/compliance/dpdp",
    body: [
      "All tool invocations routed through `mcpserver.in` pass through deterministic DPDP PII redaction before writing to the append-only `audit_log` table.",
      "- **Covered Identifiers**: 12-digit Aadhaar, 10-character PAN, +91/10-digit Indian mobile numbers, and email addresses.",
      "- **Residency Lock**: When `TENANT_REGION=IN`, traffic and storage are pinned to `asia-south1` (Mumbai) / `asia-south2` (Hyderabad).",
    ].join("\n"),
  },
  {
    slug: "rbi-cyber",
    title: "RBI Cyber Security Framework Pre-Flight",
    summary: "Mandatory pre-deployment checks for MFA, 15-minute idle session timeouts, TLS 1.2+, and immutable audit trails.",
    path: "/compliance/rbi-cyber",
    body: [
      "Before deploying an MCP server for regulated financial workflows, `runRbiPreflight()` validates:",
      "1. MFA enabled for privileged control-plane access.",
      "2. Idle session timeout between 1 and 15 minutes.",
      "3. Immutable append-only audit logging enabled (`REVOKE UPDATE, DELETE`).",
      "4. TLS 1.2+ transport encryption enforced.",
      "5. Indian data residency (`asia-south1` or `asia-south2`).",
    ].join("\n"),
  },
  {
    slug: "methodology",
    title: "Verification & Evidence Ledger Methodology",
    summary: "How mcpserver.in hashes and pins capability claims into an append-only cryptographic ledger.",
    path: "/methodology",
    body: [
      "Every capability claim on a server listing is backed by a SHA-256 `proofHash` over its canonicalized source (`registry_query`, `package_listing`, `spec_clause`, or `repo_commit`).",
      "The PostgreSQL `evidence` and `audit_log` tables revoke `UPDATE` and `DELETE` grants from `app_role`.",
    ].join("\n"),
  },
  {
    slug: "glossary",
    title: "India MCP & Compliance Glossary",
    summary: "Definitions for MCP, Streamable HTTP, CIMD, RFC 9728, DPDP, ABDM, ONDC, and RBI Cyber pre-flight terms.",
    path: "/glossary",
    body: [
      "- **CIMD**: Client ID Metadata Document — HTTPS URL identifying an OAuth client in MCP 2026-07-28.",
      "- **RFC 9728**: OAuth 2.0 Protected Resource Metadata served at `/.well-known/oauth-protected-resource`.",
      "- **DPDP**: Digital Personal Data Protection Act, 2023 (India).",
    ].join("\n"),
  },
  {
    slug: "faq",
    title: "Frequently Asked Questions",
    summary: "Answers on India-region MCP hosting, stateless Streamable HTTP, and evidence verification.",
    path: "/faq",
    body: [
      "Visit `/faq` or query `/catalog/servers.json` and `/catalog/tools.json` for machine-readable answers.",
    ].join("\n"),
  },
];

export function renderServerMarkdown(slug: string): string | null {
  const server = servers.find((s) => s.slug === slug);
  if (!server) return null;

  const base = siteUrl();
  const ev = evidenceFor(server.id);
  const lines: string[] = [
    `# ${server.title}`,
    "",
    `> ${server.description}`,
    "",
    `- **Canonical URL**: ${base}/servers/${server.slug}`,
    `- **Slug**: \`${server.slug}\``,
    `- **Category**: ${server.category}`,
    `- **Status**: ${server.status}`,
    `- **Verified**: ${server.verified ? "Yes" : "No"}`,
    `- **Transport**: ${server.transport}`,
    `- **Region**: ${server.region}`,
    `- **Latency (p50)**: ${server.p50LatencyMs} ms`,
    `- **Uptime (30d)**: ${server.uptime30d}%`,
    "",
    "## Summary",
    "",
    server.longDescription,
    "",
    `## Tools (${server.tools.length})`,
    "",
  ];

  for (const tool of server.tools) {
    lines.push(`### \`${tool.name}\``);
    lines.push(tool.description);
    lines.push(`- **Read-only**: ${(tool.readOnly ?? !tool.destructive) ? "true" : "false"}`);
    lines.push(`- **Destructive**: ${tool.destructive ? "true" : "false"}`);
    if (tool.inputSchema) {
      lines.push("");
      lines.push("```json");
      lines.push(JSON.stringify(tool.inputSchema, null, 2));
      lines.push("```");
    }
    lines.push("");
  }

  lines.push(`## Evidence Ledger (${ev.length})`);
  lines.push("");
  for (const row of ev) {
    lines.push(`- **${row.claim}** (\`${row.sourceType}\`) — \`${row.proofHash}\` ([source](${row.sourceUrl}))`);
  }

  return lines.join("\n");
}

export function renderGuideMarkdown(track: string, slug: string): string | null {
  const guide = guides.find((g) => g.track === track && g.slug === slug);
  if (!guide) return null;

  const base = siteUrl();
  const lines = [
    `# ${guide.title}`,
    "",
    `> ${guide.summary}`,
    "",
    `- **Canonical URL**: ${base}/guides/${guide.track}/${guide.slug}`,
    `- **Raw Markdown URL**: ${base}/llms.mdx/guides/${guide.track}/${guide.slug}/content.md`,
    `- **Track**: ${guide.track}`,
    `- **Updated**: ${guide.updatedAt}`,
    "",
    ...guide.sections.flatMap((sec) => [`## ${sec.heading}`, "", sec.body, ""]),
  ];
  return lines.join("\n");
}

export function renderDocMarkdown(slug: string): string | null {
  const base = siteUrl();
  if (slug.startsWith("guide-")) {
    const [track, name] = slug.slice(6).split("--");
    if (name) return renderGuideMarkdown(track, name);
    const group = guideTracks.find((item) => item.slug === track);
    if (!group) return null;
    const links = guides.filter((guide) => guide.track === track)
      .map((guide) => `- [${guide.title}](${base}${markdownUrl(`guide-${track}--${guide.slug}`)})`);
    return [`# ${group.name}`, group.description, ...links].join("\n\n");
  }
  if (slug.startsWith("server-")) return renderServerMarkdown(slug.slice(7));
  if (slug.startsWith("evidence-")) {
    const server = servers.find((item) => item.slug === slug.slice(9));
    if (!server) return null;
    return [`# Evidence for ${server.title}`, `Canonical URL: ${base}/servers/${server.slug}/evidence`,
      ...evidenceFor(server.id).map((row) => `- ${row.claim} · ${row.sourceUrl} · ${row.proofHash}`)].join("\n\n");
  }
  if (slug.startsWith("category-")) {
    const category = categories.find((item) => item.slug === slug.slice(9));
    if (!category) return null;
    const links = servers.filter((server) => server.category === category.slug && server.verified)
      .map((server) => `- [${server.title}](${base}${markdownUrl(`server-${server.slug}`)})`);
    return [`# ${category.name} MCP servers`, category.description, ...links].join("\n\n");
  }
  if (slug.startsWith("global-")) {
    const server = getGlobalServerBySlug(slug.slice(7));
    if (!server) return null;
    return [`# ${server.name}`, `Canonical URL: ${base}/global/${server.slug}`,
      server.verified ? "Catalog status: repository and package checks recorded." : "Catalog status: unverified.",
      `Transport: ${server.transport}`, `Repository reference: ${server.repositoryUrl}`,
      `Package reference: ${server.packageName}`].join("\n\n");
  }
  const doc = DOC_PAGES.find((d) => d.slug === slug);
  if (!doc) return null;
  return [
    `# ${doc.title}`,
    "",
    `> ${doc.summary}`,
    "",
    `- **Canonical URL**: ${base}${doc.path}`,
    "",
    doc.body,
  ].join("\n");
}

export function buildLlmsTxt(): string {
  const base = siteUrl();
  const lines: string[] = [
    "# www.mcpserver.in",
    "",
    "> Model Context Protocol (MCP) directory, implementation guides, evidence records, and a workspace for building local STDIO MCP servers.",
    "",
    "## Machine-Readable Endpoints",
    "",
    `- [Full Corpus (for grep/rg)](${base}/llms-full.txt)`,
    `- [Servers Catalog JSON](${base}/catalog/servers.json)`,
    `- [Tools & Input Schemas JSON](${base}/catalog/tools.json)`,
    `- [Semantic & Compliance Errors JSON](${base}/catalog/errors.json)`,
    `- [Hosted MCP Server (2026-07-28)](${base}/api/mcp)`,
    `- [Synthetic OVSE MCP endpoint](${base}/api/ovse/mcp)`,
    `- [OVSE reads catalog](${base}/catalog/reads.json)`,
    `- [OVSE intents catalog](${base}/catalog/intents.json)`,
    `- [OAuth Protected Resource Metadata](${base}/.well-known/oauth-protected-resource)`,
    "",
    "## Core Documentation (Raw Markdown)",
    "",
  ];

  for (const doc of DOC_PAGES.filter((doc) => !utilityNoindex.includes(doc.path))) {
    lines.push(`- [${doc.title}](${base}/llms.mdx/docs/${doc.slug}/content.md): ${doc.summary}`);
  }

  lines.push("", "## Verified MCP Servers (Raw Markdown)", "");
  for (const server of servers.filter((entry) => entry.verified)) {
    lines.push(
      `- [${server.title}](${base}${markdownUrl(`server-${server.slug}`)}): ${server.description}`,
    );
  }

  lines.push("", "## Guides", "");
  for (const track of guideTracks) {
    lines.push(`- [${track.name}](${base}${markdownUrl(`guide-${track.slug}`)})`);
  }
  lines.push("", "## Categories", "");
  for (const cat of categories) lines.push(`- [${cat.name}](${base}${markdownUrl(`category-${cat.slug}`)})`);

  return lines.join("\n");
}

export function buildLlmsFullTxt(): string {
  const parts: string[] = [
    "# www.mcpserver.in — Full Corpus",
    "",
    ...DOC_PAGES.map((d) => renderDocMarkdown(d.slug) ?? ""),
    ...categories.map((category) => renderDocMarkdown(`category-${category.slug}`) ?? ""),
    ...guideTracks.map((track) => renderDocMarkdown(`guide-${track.slug}`) ?? ""),
    ...servers.map((s) => renderServerMarkdown(s.slug) ?? ""),
    ...guides.map((g) => renderGuideMarkdown(g.track, g.slug) ?? ""),
    ...servers.map((server) => renderDocMarkdown(`evidence-${server.slug}`) ?? ""),
    ...globalServers.filter((server) => server.verified).map((server) => renderDocMarkdown(`global-${server.slug}`) ?? ""),
  ];
  return parts.filter(Boolean).join("\n\n---\n\n");
}
