import { z } from "zod";
import { readsCatalog as ovseReads, intentsCatalog } from "@/lib/ovse/verification.mjs";

export const directoryTools = {
  search_mcp_servers: {
    title: "Search MCP servers",
    description:
      "Search the mcpserver.in directory. Returns servers with their tool counts, verification status and evidence coverage. Read-only.",
    inputSchema: z.object({
      query: z.string().min(1).max(200).describe("Free-text query, e.g. 'upi payout'"),
      category: z
        .string()
        .optional()
        .describe("Category slug: payments, logistics, healthcare, government, agriculture, education, developer-tools, maps, telecom, finance, security, data, ai-models"),
      verifiedOnly: z.boolean().default(false).describe("Restrict to evidence-complete servers"),
      limit: z.number().int().min(1).max(50).default(10),
    }),
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  },
  get_server_evidence: {
    title: "Get server evidence",
    description:
      "Return the append-only evidence rows for a server: each claim, its source URL, the sha256 proof hash and who verified it.",
    inputSchema: z.object({
      slug: z.string().min(3).describe("Server slug, e.g. io.npci/upi-sandbox-mcp"),
    }),
    annotations: { readOnlyHint: true, idempotentHint: true },
  },
  get_dpdp_compliance_report: {
    title: "DPDP compliance report",
    description:
      "Return the DPDP posture for a tenant: residency, redaction policy, retention and breach-notification obligations. Requires the compliance:read scope.",
    inputSchema: z.object({
      tenantId: z.string().describe("Tenant uuid"),
    }),
    annotations: { readOnlyHint: true },
  },
  list_categories: {
    title: "List categories",
    description: "Return the directory's domain categories with server counts.",
    inputSchema: z.object({}),
    annotations: { readOnlyHint: true, idempotentHint: true },
  },
  redact_text: {
    title: "Redact personal data",
    description:
      "Run the DPDP redaction pass over a string: Aadhaar (Verhoeff-checked), PAN, UPI VPA, card (Luhn), phone, email and account numbers are masked.",
    inputSchema: z.object({
      text: z.string().min(1).max(20000),
    }),
    annotations: { readOnlyHint: true, idempotentHint: true },
  },
  check_residency: {
    title: "Check data residency",
    description:
      "Check whether a region is inside the Indian residency boundary and what a request from it would be answered with.",
    inputSchema: z.object({
      region: z.string().describe("Cloud region, e.g. asia-south1"),
    }),
    annotations: { readOnlyHint: true, idempotentHint: true },
  },
};

const references: Record<keyof typeof directoryTools, string> = {
  search_mcp_servers: "protocol",
  get_server_evidence: "methodology",
  get_dpdp_compliance_report: "dpdp",
  list_categories: "servers",
  redact_text: "dpdp",
  check_residency: "rbi-cyber",
};

export { intentsCatalog };
export const readsCatalog = {
  reads: [
    ...Object.entries(directoryTools).map(([name, tool]) => ({
    name,
    summary: tool.description,
    parameters: z.toJSONSchema(tool.inputSchema, { io: "input" }),
    markdown_url: `/llms.mdx/docs/${references[name as keyof typeof references]}/content.md`,
    endpoint: "/api/mcp",
    scopes: name === "get_dpdp_compliance_report" ? ["mcp:read", "compliance:read"] : ["mcp:read"],
    })),
    ...ovseReads.reads.map((tool) => ({ ...tool, endpoint: "/api/ovse/mcp", scopes: [] })),
  ],
};
