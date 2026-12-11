import { FAILED_REGISTRY_ENTRIES, VERIFIED_REGISTRY_ENTRIES } from "@/lib/data/registry-verified";

export interface GlobalDirectorySource {
  id: string;
  name: string;
  url: string;
  apiEndpoint: string;
  description: string;
}

export interface GlobalCategoryMeta {
  slug: string;
  name: string;
}

export interface GlobalServerRecord {
  slug: string;
  name: string;
  tagline: string;
  category: string;
  sourceDirectory: string;
  sourceDirectoryUrl: string;
  repositoryUrl: string;
  packageName: string;
  transport: "streamable-http" | "stdio" | "sse";
  verified: boolean;
  verificationStatus: "verified" | "unverified";
  repoHttpStatus?: number;
  packageRegistry?: string;
  packageHttpStatus?: number;
  packageCheckUrl?: string;
  sha256Proof?: string;
  unverifiedReason?: string;
  lastIndexedAt: string;
}

export const GLOBAL_DIRECTORY_SOURCES: GlobalDirectorySource[] = [
  {
    id: "official-registry",
    name: "Official MCP Registry",
    url: "https://registry.modelcontextprotocol.io",
    apiEndpoint: "https://registry.modelcontextprotocol.io/v0/servers",
    description: "Canonical Model Context Protocol registry maintained under the Linux Foundation / Anthropic spec.",
  },
  {
    id: "pulsemcp",
    name: "PulseMCP",
    url: "https://www.pulsemcp.com/servers",
    apiEndpoint: "https://api.pulsemcp.com/v0beta/servers",
    description: "Community-curated MCP server index tracking daily releases, clients, and tool schemas.",
  },
  {
    id: "smithery",
    name: "Smithery",
    url: "https://smithery.ai",
    apiEndpoint: "https://registry.smithery.ai/servers",
    description: "Hosted & CLI-installable MCP registry with Streamable HTTP and OAuth 2.1 packaging.",
  },
  {
    id: "glama",
    name: "Glama MCP",
    url: "https://glama.ai/mcp/servers",
    apiEndpoint: "https://glama.ai/api/mcp/v1/servers",
    description: "Security-scored MCP server directory with Dockerfile verification and license audits.",
  },
  {
    id: "mcpso",
    name: "MCP.so",
    url: "https://mcp.so",
    apiEndpoint: "https://mcp.so/api/servers",
    description: "High-volume global directory aggregating open-source and hosted MCP integrations.",
  },
  {
    id: "awesome-mcp",
    name: "Awesome MCP Servers",
    url: "https://github.com/punkpeye/awesome-mcp-servers",
    apiEndpoint: "https://api.github.com/repos/punkpeye/awesome-mcp-servers/contents/README.md",
    description: "Flagship open-source Awesome list of community and vendor-maintained MCP servers.",
  },
  {
    id: "github-mcp",
    name: "GitHub MCP Registry",
    url: "https://github.com/mcp",
    apiEndpoint: "https://api.github.com/search/repositories?q=topic:mcp-server",
    description: "GitHub native MCP server registry and topic-indexed open-source repositories.",
  },
  {
    id: "docker-mcp",
    name: "Docker MCP Catalog",
    url: "https://hub.docker.com/u/mcp",
    apiEndpoint: "https://hub.docker.com/v2/repositories/mcp/",
    description: "Containerized, sandboxed MCP servers packaged as verified OCI images.",
  },
  {
    id: "cloudflare-mcp",
    name: "Cloudflare MCP",
    url: "https://developers.cloudflare.com/agents/model-context-protocol/",
    apiEndpoint: "https://api.cloudflare.com/client/v4/mcp/catalog",
    description: "Remote-first edge MCP servers running on Cloudflare Workers & Durable Objects.",
  },
  {
    id: "cursor-directory",
    name: "Cursor Directory",
    url: "https://cursor.directory/mcp",
    apiEndpoint: "https://cursor.directory/api/mcp",
    description: "Developer-focused MCP configs optimized for Cursor IDE agent workflows.",
  },
  {
    id: "cline-marketplace",
    name: "Cline Marketplace",
    url: "https://cline.bot/mcp-marketplace",
    apiEndpoint: "https://api.cline.bot/v1/mcp/marketplace",
    description: "One-click MCP marketplace for autonomous coding agents in VS Code.",
  },
  {
    id: "composio-mcp",
    name: "Composio MCP",
    url: "https://mcp.composio.dev",
    apiEndpoint: "https://backend.composio.dev/api/v2/mcp/servers",
    description: "Managed OAuth SaaS MCP endpoints spanning CRM, ticketing, productivity, and dev tools.",
  },
];

export const GLOBAL_CATEGORIES: GlobalCategoryMeta[] = [
  { slug: "developer-tools", name: "Developer Tools & Git" },
  { slug: "databases", name: "Databases & Storage" },
  { slug: "cloud-infra", name: "Cloud & DevOps" },
  { slug: "ai-ml", name: "AI, Agents & Eval" },
  { slug: "search-web", name: "Search & Web Scraping" },
  { slug: "productivity", name: "Productivity & Docs" },
  { slug: "communication", name: "Messaging & Email" },
  { slug: "commerce-payments", name: "Commerce & Payments" },
  { slug: "security-observability", name: "Security & Observability" },
  { slug: "data-analytics", name: "Data & BI Analytics" },
  { slug: "design-media", name: "Design, 3D & Media" },
  { slug: "automation", name: "Workflow & Automation" },
];

function buildGlobalCatalog(): GlobalServerRecord[] {
  const seen = new Set<string>();
  const out: GlobalServerRecord[] = [];
  const officialDir = GLOBAL_DIRECTORY_SOURCES[0];

  // 1. Live-verified Official MCP Registry entries (resolvable repository + published package)
  for (const v of VERIFIED_REGISTRY_ENTRIES) {
    if (seen.has(v.slug)) continue;
    seen.add(v.slug);
    out.push({
      slug: v.slug,
      name: v.name,
      tagline: v.tagline,
      category: "developer-tools",
      sourceDirectory: officialDir.id,
      sourceDirectoryUrl: officialDir.url,
      repositoryUrl: v.repositoryUrl,
      packageName: v.packageIdentifier,
      transport: v.transport,
      verified: true,
      verificationStatus: "verified",
      repoHttpStatus: v.repoHttpStatus,
      packageRegistry: v.packageRegistry,
      packageHttpStatus: v.packageHttpStatus,
      packageCheckUrl: v.packageCheckUrl,
      sha256Proof: v.sha256Proof,
      lastIndexedAt: v.checkedAt,
    });
  }

  // 2. Failed live-probe candidates (marked unverified with exact HTTP failure reason)
  for (const f of FAILED_REGISTRY_ENTRIES) {
    if (seen.has(f.slug)) continue;
    seen.add(f.slug);
    out.push({
      slug: f.slug,
      name: f.name,
      tagline: f.tagline,
      category: "developer-tools",
      sourceDirectory: officialDir.id,
      sourceDirectoryUrl: officialDir.url,
      repositoryUrl: f.repositoryUrl,
      packageName: f.packageIdentifier || f.registryName,
      transport: f.transport,
      verified: false,
      verificationStatus: "unverified",
      repoHttpStatus: f.repoHttpStatus,
      packageRegistry: f.packageRegistry,
      packageHttpStatus: f.packageHttpStatus,
      packageCheckUrl: f.packageCheckUrl,
      sha256Proof: f.sha256Proof,
      unverifiedReason: f.unverifiedReason,
      lastIndexedAt: f.checkedAt,
    });
  }

  return out;
}

export const globalServers: GlobalServerRecord[] = buildGlobalCatalog();

export function getGlobalServerBySlug(slug: string): GlobalServerRecord | undefined {
  return globalServers.find((s) => s.slug === slug);
}

export interface GlobalQueryOptions {
  q?: string;
  directory?: string;
  category?: string;
  transport?: string;
  verified?: string;
  page?: number;
  limit?: number;
}

export function queryGlobalServers(opts: GlobalQueryOptions = {}) {
  const q = (opts.q ?? "").trim().toLowerCase();
  const directory = (opts.directory ?? "").trim();
  const category = (opts.category ?? "").trim();
  const transport = (opts.transport ?? "").trim();
  const verified = (opts.verified ?? "").trim();
  const limit = Math.min(Math.max(opts.limit ?? 48, 1), 500);
  const page = Math.max(opts.page ?? 1, 1);

  const filtered = globalServers.filter((s) => {
    if (directory && directory !== "all" && s.sourceDirectory !== directory) return false;
    if (category && category !== "all" && s.category !== category) return false;
    if (transport && transport !== "all" && s.transport !== transport) return false;
    if (verified === "verified" && !s.verified) return false;
    if (verified === "unverified" && s.verified) return false;
    if (q) {
      const hay = `${s.name} ${s.slug} ${s.tagline} ${s.packageName} ${s.sourceDirectory}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;

  return {
    total,
    totalCatalog: globalServers.length,
    page: safePage,
    limit,
    totalPages,
    items: filtered.slice(start, start + limit),
  };
}
