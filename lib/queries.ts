import { cacheLife, cacheTag } from "next/cache";
import { getRepository } from "@/lib/db/repository";
import {
  categories,
  directoryStats,
  evidenceFor,
  serverBySlug,
  servers as seedServers,
} from "@/lib/data/servers";
import type { CategoryRecord, EvidenceRecord, ServerRecord } from "@/lib/types";
import type { ListServersOptions } from "@/lib/db/repository";

/**
 * Cached read path for the public directory.
 *
 * `'use cache'` + a tag means a publish invalidates exactly these entries via
 * `updateTag('servers')`, and the hour-long stale window is safe because the
 * directory is not a ledger. The evidence ledger is deliberately *not* cached.
 */
export async function listServers(options: ListServersOptions = {}): Promise<ServerRecord[]> {
  "use cache";
  cacheTag("servers");
  cacheLife("hours");
  const repo = getRepository();
  return repo.listServers({ limit: 2000, ...options });
}

export async function getServer(slug: string): Promise<ServerRecord | null> {
  "use cache";
  cacheTag("servers", `server:${slug}`);
  cacheLife("hours");
  const repo = getRepository();
  return repo.getServerBySlug(slug);
}

export async function getCategories(): Promise<CategoryRecord[]> {
  "use cache";
  cacheTag("servers");
  cacheLife("days");
  return categories;
}

export async function getDirectoryStats() {
  "use cache";
  cacheTag("servers");
  cacheLife("hours");
  return directoryStats;
}

/** Never cached: the ledger must always be read fresh. */
export async function getEvidence(serverId: string): Promise<EvidenceRecord[]> {
  const repo = getRepository();
  const rows = await repo.listEvidence(serverId);
  return rows.length > 0 ? rows : evidenceFor(serverId);
}

export async function getFeaturedServers(limit = 6): Promise<ServerRecord[]> {
  "use cache";
  cacheTag("servers");
  cacheLife("hours");
  return seedServers.filter((s) => s.verified).slice(0, limit);
}

export async function getCategoryCounts(): Promise<{ category: CategoryRecord; count: number }[]> {
  "use cache";
  cacheTag("servers");
  cacheLife("days");
  return categories.map((category) => ({
    category,
    count: seedServers.filter((s) => s.category === category.slug).length,
  }));
}

export async function getServerOrThrow(slug: string): Promise<ServerRecord> {
  const server = await serverBySlug(slug);
  if (!server) throw new Error(`Server not found: ${slug}`);
  return server;
}

/**
 * Prerender-safe year. With Cache Components enabled, reading the clock during
 * render is an error, so the value is cached for a day instead.
 */
export async function getBuildYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
