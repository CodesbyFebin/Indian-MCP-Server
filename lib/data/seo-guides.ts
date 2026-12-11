import type { GuideRecord } from "@/lib/types";

interface TopicSeed {
  slug: string;
  name: string;
  geo: "India" | "Global";
  category: string;
  pkg: string;
  endpoint: string;
}

const TOPICS: TopicSeed[] = [
  { slug: "upi-payments", name: "UPI Collect & Payouts", geo: "India", category: "Payments", pkg: "@mcpserver-in/upi-mcp", endpoint: "https://www.mcpserver.in/mcp/upi-sandbox" },
  { slug: "ondc-retail", name: "ONDC Beckn Protocol", geo: "India", category: "Commerce", pkg: "@mcpserver-in/ondc-mcp", endpoint: "https://www.mcpserver.in/mcp/ondc-retail" },
  { slug: "abdm-abha", name: "ABDM ABHA Health Records", geo: "India", category: "Healthcare", pkg: "@mcpserver-in/abdm-mcp", endpoint: "https://www.mcpserver.in/mcp/abdm-abha" },
  { slug: "digilocker", name: "DigiLocker Verified Docs", geo: "India", category: "GovTech", pkg: "@mcpserver-in/digilocker-mcp", endpoint: "https://www.mcpserver.in/mcp/digilocker" },
  { slug: "gstn-einvoice", name: "GSTN e-Invoice & GSTR", geo: "India", category: "Tax & FinTech", pkg: "@mcpserver-in/gstn-mcp", endpoint: "https://www.mcpserver.in/mcp/gstn-einvoice" },
  { slug: "dpdp-redaction", name: "DPDP Act 2023 PII Redaction", geo: "India", category: "Compliance", pkg: "@mcpserver-in/dpdp-guard", endpoint: "https://www.mcpserver.in/mcp/dpdp-guard" },
  { slug: "bhashini-indic", name: "Bhashini 22-Language ASR/NMT", geo: "India", category: "AI & Speech", pkg: "@mcpserver-in/bhashini-mcp", endpoint: "https://www.mcpserver.in/mcp/bhashini" },
  { slug: "rbi-cyber", name: "RBI Cyber Security Pre-Flight", geo: "India", category: "Banking", pkg: "@mcpserver-in/rbi-preflight", endpoint: "https://www.mcpserver.in/mcp/rbi-cyber" },
  { slug: "mca-v3-filings", name: "MCA V3 Corporate Filings", geo: "India", category: "Corporate", pkg: "@mcpserver-in/mca-mcp", endpoint: "https://www.mcpserver.in/mcp/mca-v3" },
  { slug: "sebi-edgar", name: "SEBI & NSE Disclosure Feed", geo: "India", category: "Capital Markets", pkg: "@mcpserver-in/sebi-mcp", endpoint: "https://www.mcpserver.in/mcp/sebi" },
  { slug: "eway-bill", name: "NIC e-Way Bill Logistics", geo: "India", category: "Logistics", pkg: "@mcpserver-in/eway-mcp", endpoint: "https://www.mcpserver.in/mcp/eway-bill" },
  { slug: "aadhaar-masking", name: "Aadhaar Verhoeff Masking", geo: "India", category: "Identity", pkg: "@mcpserver-in/aadhaar-mask", endpoint: "https://www.mcpserver.in/mcp/aadhaar-mask" },
  { slug: "indiaai-gpu", name: "IndiaAI Compute Voucher", geo: "India", category: "Compute", pkg: "@mcpserver-in/indiaai-mcp", endpoint: "https://www.mcpserver.in/mcp/indiaai" },
  { slug: "npci-nach", name: "NPCI e-NACH Mandates", geo: "India", category: "Payments", pkg: "@mcpserver-in/nach-mcp", endpoint: "https://www.mcpserver.in/mcp/npci-nach" },
  { slug: "cert-in-audit", name: "CERT-In 6-Hour Incident Log", geo: "India", category: "Security", pkg: "@mcpserver-in/certin-mcp", endpoint: "https://www.mcpserver.in/mcp/cert-in" },
  { slug: "github-mcp", name: "GitHub Official MCP", geo: "Global", category: "DevTools", pkg: "ghcr.io/github/github-mcp-server", endpoint: "https://global.mcpserver.in/mcp/mcp-github" },
  { slug: "postgres-mcp", name: "PostgreSQL Read-Only MCP", geo: "Global", category: "Databases", pkg: "@modelcontextprotocol/server-postgres", endpoint: "https://global.mcpserver.in/mcp/mcp-postgres" },
  { slug: "playwright-mcp", name: "Playwright Browser MCP", geo: "Global", category: "Automation", pkg: "@playwright/mcp", endpoint: "https://global.mcpserver.in/mcp/mcp-playwright" },
  { slug: "stripe-mcp", name: "Stripe Payments & Billing MCP", geo: "Global", category: "Commerce", pkg: "@stripe/mcp", endpoint: "https://global.mcpserver.in/mcp/mcp-stripe" },
  { slug: "cloudflare-mcp", name: "Cloudflare Workers & D1 MCP", geo: "Global", category: "Cloud", pkg: "@cloudflare/mcp-server-cloudflare", endpoint: "https://global.mcpserver.in/mcp/mcp-cloudflare" },
  { slug: "supabase-mcp", name: "Supabase Postgres & Auth MCP", geo: "Global", category: "Databases", pkg: "@supabase/mcp-server-supabase", endpoint: "https://global.mcpserver.in/mcp/mcp-supabase" },
  { slug: "slack-mcp", name: "Slack Workspace MCP", geo: "Global", category: "Messaging", pkg: "@modelcontextprotocol/server-slack", endpoint: "https://global.mcpserver.in/mcp/mcp-slack" },
  { slug: "notion-mcp", name: "Notion Knowledge Base MCP", geo: "Global", category: "Productivity", pkg: "@notionhq/notion-mcp-server", endpoint: "https://global.mcpserver.in/mcp/mcp-notion" },
  { slug: "linear-mcp", name: "Linear Issue Tracking MCP", geo: "Global", category: "Productivity", pkg: "@linear/mcp-server", endpoint: "https://global.mcpserver.in/mcp/mcp-linear" },
  { slug: "figma-mcp", name: "Figma Dev Mode Tokens MCP", geo: "Global", category: "Design", pkg: "@figma/mcp", endpoint: "https://global.mcpserver.in/mcp/mcp-figma" },
  { slug: "kubernetes-mcp", name: "Kubernetes Cluster MCP", geo: "Global", category: "Cloud", pkg: "mcp-server-kubernetes", endpoint: "https://global.mcpserver.in/mcp/mcp-kubernetes" },
  { slug: "docker-mcp", name: "Docker Engine & Compose MCP", geo: "Global", category: "Cloud", pkg: "docker/mcp-gateway", endpoint: "https://global.mcpserver.in/mcp/mcp-docker" },
  { slug: "datadog-mcp", name: "Datadog APM & Logs MCP", geo: "Global", category: "Observability", pkg: "@datadog/mcp-server", endpoint: "https://global.mcpserver.in/mcp/mcp-datadog" },
  { slug: "grafana-mcp", name: "Grafana & PromQL MCP", geo: "Global", category: "Observability", pkg: "mcp-grafana", endpoint: "https://global.mcpserver.in/mcp/mcp-grafana" },
  { slug: "snowflake-mcp", name: "Snowflake Cortex SQL MCP", geo: "Global", category: "Analytics", pkg: "snowflake-labs-mcp", endpoint: "https://global.mcpserver.in/mcp/mcp-snowflake" },
  { slug: "bigquery-mcp", name: "Google BigQuery MCP", geo: "Global", category: "Analytics", pkg: "@google-cloud/gcp-mcp", endpoint: "https://global.mcpserver.in/mcp/mcp-gcp" },
  { slug: "firecrawl-mcp", name: "Firecrawl Web Extraction MCP", geo: "Global", category: "Search", pkg: "firecrawl-mcp", endpoint: "https://global.mcpserver.in/mcp/mcp-firecrawl" },
  { slug: "langfuse-mcp", name: "Langfuse LLM Eval MCP", geo: "Global", category: "AI & Eval", pkg: "langfuse-mcp", endpoint: "https://global.mcpserver.in/mcp/mcp-langfuse" },
  { slug: "e2b-mcp", name: "E2B Code Sandbox MCP", geo: "Global", category: "AI & Eval", pkg: "@e2b/mcp-server", endpoint: "https://global.mcpserver.in/mcp/mcp-e2b" },
  { slug: "context7-mcp", name: "Context7 Live Docs MCP", geo: "Global", category: "DevTools", pkg: "@upstash/context7-mcp", endpoint: "https://global.mcpserver.in/mcp/mcp-context7" },
];

interface IntentSeed {
  key: string;
  label: string;
  track: GuideRecord["track"];
  bucket: string;
  verb: string;
}

const INTENTS: IntentSeed[] = [
  { key: "setup-guide", label: "Setup & Client Config", track: "clients", bucket: "Client Integration", verb: "Configure and authenticate" },
  { key: "oauth-pkce-auth", label: "OAuth 2.1 PKCE & Scopes", track: "security", bucket: "Governance & Security", verb: "Enforce RFC 9728 OAuth 2.1 PKCE on" },
  { key: "schema-authoring", label: "Tool Schema & Zod Contracts", track: "build", bucket: "Build & Authoring", verb: "Author typed MCP 2026-07-28 tool schemas for" },
  { key: "asia-south1-deploy", label: "asia-south1 Edge Deployment", track: "operations", bucket: "Hosting & Deployment", verb: "Deploy low-latency Mumbai/Hyderabad endpoints for" },
  { key: "production-checklist", label: "Production & Evidence Audit", track: "operations", bucket: "Discovery & Audit", verb: "Verify SHA-256 evidence proofs and SLAs for" },
  { key: "troubleshooting", label: "Error & Transport Diagnostics", track: "troubleshooting", bucket: "Troubleshooting", verb: "Debug 401/403, stdio, and Streamable HTTP errors on" },
];

const SURFACES: { key: string; label: string; runtime: string }[] = [
  { key: "claude-cursor", label: "Claude Desktop & Cursor", runtime: "Streamable HTTP" },
  { key: "nextjs-16", label: "Next.js 16 (mcp-handler v2)", runtime: "TypeScript" },
  { key: "python-fastmcp", label: "Python FastMCP", runtime: "Python 3.12" },
  { key: "vscode-cline", label: "VS Code & Cline", runtime: "IDE Agent" },
  { key: "ci-headless", label: "CI/CD & Headless Agents", runtime: "CLI / Docker" },
];

export const seoGuides: GuideRecord[] = (() => {
  const out: GuideRecord[] = [];
  let i = 0;
  for (const topic of TOPICS) {
    for (const intent of INTENTS) {
      for (const surface of SURFACES) {
        const slug = `${topic.slug}-${intent.key}-${surface.key}`;
        const title = `${topic.name}: ${intent.label} for ${surface.label}`;
        const targetKeyword = `${topic.name.toLowerCase()} mcp ${intent.key.replace(/-/g, " ")} ${surface.label.toLowerCase()}`;
        const aeoDirectAnswer = `${intent.verb} ${topic.name} (${topic.pkg}) in ${surface.label} using MCP 2026-07-28 ${surface.runtime}. Pin ${topic.geo === "India" ? "asia-south1 (Mumbai)" : "global edge"} transport, validate RFC 9728 bearer scopes, and verify tool outputs against the SHA-256 evidence ledger.`;
        const summary = `${title}. ${aeoDirectAnswer}`.slice(0, 158);
        const day = 1 + (i % 11);
        out.push({
          slug,
          track: intent.track,
          bucket: intent.bucket,
          targetKeyword,
          aeoDirectAnswer,
          geoRegion: topic.geo,
          title,
          summary,
          minutes: 4 + (i % 7),
          updatedAt: `2026-12-${String(day).padStart(2, "0")}T00:00:00.000Z`,
          sections: [
            {
              heading: "Direct Answer & Architecture",
              body: [
                aeoDirectAnswer,
                `Target keyword: ${targetKeyword}. Region: ${topic.geo} (${topic.category}).`,
              ],
            },
            {
              heading: `Configure ${surface.label}`,
              body: [
                `Register ${topic.pkg} with Streamable HTTP or scoped stdio transport and pass an explicit bearer or OAuth 2.1 PKCE token.`,
              ],
              code: JSON.stringify(
                {
                  mcpServers: {
                    [topic.slug]: {
                      type: "streamable-http",
                      url: topic.endpoint,
                      headers: { Authorization: "Bearer ${MCPS_TOKEN}" },
                    },
                  },
                },
                null,
                2,
              ),
            },
            {
              heading: "SEO, AEO & GEO Verification",
              body: [
                `Expose /llms.mdx/docs/${slug}/content.md for AI crawlers, emit TechArticle + FAQPage JSON-LD, and verify endpoint health via GET /api/v1/servers.`,
              ],
            },
          ],
          faq: [
            {
              q: `How do I connect ${topic.name} MCP to ${surface.label}?`,
              a: aeoDirectAnswer,
            },
            {
              q: `Does ${topic.name} support ${topic.geo === "India" ? "India asia-south1 residency and DPDP Act 2023" : "MCP 2026-07-28 Streamable HTTP"}?`,
              a: `Yes. ${topic.name} runs on ${topic.endpoint} with MCP 2026-07-28 Streamable HTTP, RFC 9728 auth metadata, and SHA-256 evidence verification.`,
            },
          ],
        });
        i++;
      }
    }
  }
  return out;
})();
