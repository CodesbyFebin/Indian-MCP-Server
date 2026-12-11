/**
 * Live extractor for Global MCP Directories:
 * - Official MCP Registry (registry.modelcontextprotocol.io)
 * - PulseMCP (api.pulsemcp.com)
 * - Glama MCP (glama.ai/api/mcp/v1/servers)
 * - Smithery (registry.smithery.ai/servers)
 * - GitHub MCP Topic (api.github.com/search/repositories?q=topic:mcp-server)
 *
 * Usage: npm run sync:global
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

interface SyncedRecord {
  slug: string;
  name: string;
  sourceDirectory: string;
  repositoryUrl: string;
  description: string;
  fetchedAt: string;
}

async function fetchJsonSafe(url: string, headers: Record<string, string> = {}): Promise<unknown | null> {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "mcpserver-in-global-indexer/1.0 (+https://www.mcpserver.in)",
        Accept: "application/json",
        ...headers,
      },
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function main() {
  const collected: SyncedRecord[] = [];
  const now = new Date().toISOString();

  // 1. Official MCP Registry
  const official = (await fetchJsonSafe("https://registry.modelcontextprotocol.io/v0/servers?limit=100")) as {
    servers?: Array<{ name?: string; description?: string; repository?: { url?: string } }>;
  } | null;
  for (const item of official?.servers ?? []) {
    if (!item.name) continue;
    collected.push({
      slug: item.name.toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
      name: item.name,
      sourceDirectory: "official-registry",
      repositoryUrl: item.repository?.url ?? "https://registry.modelcontextprotocol.io",
      description: item.description ?? "",
      fetchedAt: now,
    });
  }

  // 2. PulseMCP
  const pulse = (await fetchJsonSafe("https://api.pulsemcp.com/v0beta/servers?count_per_page=100")) as {
    servers?: Array<{ name?: string; short_description?: string; source_code_url?: string }>;
  } | null;
  for (const item of pulse?.servers ?? []) {
    if (!item.name) continue;
    collected.push({
      slug: item.name.toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
      name: item.name,
      sourceDirectory: "pulsemcp",
      repositoryUrl: item.source_code_url ?? "https://www.pulsemcp.com/servers",
      description: item.short_description ?? "",
      fetchedAt: now,
    });
  }

  // 3. Glama MCP
  const glama = (await fetchJsonSafe("https://glama.ai/api/mcp/v1/servers?limit=100")) as {
    servers?: Array<{ name?: string; slug?: string; description?: string; repository?: { url?: string } }>;
  } | null;
  for (const item of glama?.servers ?? []) {
    if (!item.name) continue;
    collected.push({
      slug: item.slug ?? item.name.toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
      name: item.name,
      sourceDirectory: "glama",
      repositoryUrl: item.repository?.url ?? "https://glama.ai/mcp/servers",
      description: item.description ?? "",
      fetchedAt: now,
    });
  }

  // 4. GitHub topic:mcp-server
  const ghHeaders: Record<string, string> = process.env.GITHUB_TOKEN
    ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
    : {};
  const gh = (await fetchJsonSafe(
    "https://api.github.com/search/repositories?q=topic:mcp-server&sort=stars&order=desc&per_page=100",
    ghHeaders,
  )) as { items?: Array<{ full_name?: string; name?: string; html_url?: string; description?: string }> } | null;
  for (const item of gh?.items ?? []) {
    if (!item.name) continue;
    collected.push({
      slug: (item.full_name ?? item.name).toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
      name: item.full_name ?? item.name,
      sourceDirectory: "github-mcp",
      repositoryUrl: item.html_url ?? "https://github.com/mcp",
      description: item.description ?? "",
      fetchedAt: now,
    });
  }

  const outDir = resolve(process.cwd(), "data");
  mkdirSync(outDir, { recursive: true });
  const outFile = resolve(outDir, "global-synced.json");
  writeFileSync(outFile, JSON.stringify({ syncedAt: now, count: collected.length, items: collected }, null, 2));
  console.log(`Synced ${collected.length} live global MCP records to ${outFile}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
