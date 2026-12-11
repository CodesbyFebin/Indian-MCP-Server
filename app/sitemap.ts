import type { MetadataRoute } from "next";
import { categories, evidenceFor, servers } from "@/lib/data/servers";
import { globalServers } from "@/lib/data/global-servers";
import { guides, guideTracks } from "@/lib/data/guides";
import { siteUrl } from "@/lib/env";
import { WORKSPACE_PATH } from "@/lib/stdio/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const publicServers = servers.filter((server) => server.verified);

  const staticRoutes: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" }[] = [
    { path: "", priority: 1, changeFrequency: "daily" },
    { path: "/servers", priority: 0.95, changeFrequency: "daily" },
    { path: "/global", priority: 0.95, changeFrequency: "daily" },
    { path: "/guides", priority: 0.9, changeFrequency: "daily" },
    { path: "/code", priority: 0.7, changeFrequency: "monthly" },
    { path: "/ovse", priority: 0.8, changeFrequency: "monthly" },
    { path: "/docs", priority: 0.9, changeFrequency: "weekly" },
    { path: "/docs/how-to", priority: 0.85, changeFrequency: "weekly" },
    { path: "/docs/tutorials", priority: 0.85, changeFrequency: "weekly" },
    { path: "/docs/crawlers-and-llms", priority: 0.8, changeFrequency: "monthly" },
    { path: "/learn/mcp-server", priority: 0.9, changeFrequency: "monthly" },
    { path: "/urls", priority: 0.7, changeFrequency: "weekly" },
    { path: "/about", priority: 0.65, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.65, changeFrequency: "monthly" },
    { path: "/privacy", priority: 0.65, changeFrequency: "monthly" },
    { path: "/terms", priority: 0.65, changeFrequency: "monthly" },
    { path: "/cookies", priority: 0.65, changeFrequency: "monthly" },
    { path: "/security", priority: 0.65, changeFrequency: "monthly" },
    { path: "/status", priority: 0.65, changeFrequency: "monthly" },
    { path: "/changelog", priority: 0.65, changeFrequency: "monthly" },
    { path: "/seo", priority: 0.7, changeFrequency: "monthly" },
    { path: "/editorial-policy", priority: 0.65, changeFrequency: "monthly" },
    { path: "/dpa", priority: 0.65, changeFrequency: "monthly" },
    { path: "/sla", priority: 0.65, changeFrequency: "monthly" },
    { path: "/cert-in-policy", priority: 0.65, changeFrequency: "monthly" },
    { path: "/open-source", priority: 0.65, changeFrequency: "monthly" },
    { path: "/partners", priority: 0.65, changeFrequency: "monthly" },
    { path: "/press", priority: 0.65, changeFrequency: "monthly" },
    { path: "/careers", priority: 0.65, changeFrequency: "monthly" },
    { path: "/api-docs", priority: 0.65, changeFrequency: "monthly" },
    { path: "/protocol", priority: 0.8, changeFrequency: "monthly" },
    { path: "/methodology", priority: 0.7, changeFrequency: "monthly" },
    { path: "/glossary", priority: 0.6, changeFrequency: "monthly" },
    { path: "/faq", priority: 0.6, changeFrequency: "monthly" },
    { path: "/pricing", priority: 0.7, changeFrequency: "monthly" },
    { path: "/report/india-mcp-2026", priority: 0.75, changeFrequency: "monthly" },
    { path: "/compliance/dpdp", priority: 0.75, changeFrequency: "monthly" },
    { path: "/compliance/rbi-cyber", priority: 0.65, changeFrequency: "monthly" },
  ];

  return [
    { url: `${base}${WORKSPACE_PATH}` },
    ...staticRoutes.map((route) => ({
      url: `${base}${route.path}`,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...categories.map((category) => ({
      url: `${base}/servers/category/${category.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...publicServers.map((server) => ({
      url: `${base}/servers/${server.slug}`,
      lastModified: new Date(server.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...publicServers.filter((server) => evidenceFor(server.id).some((row) => /^sha256:[a-f0-9]{64}$/i.test(row.proofHash))).map((server) => ({
      url: `${base}/servers/${server.slug}/evidence`,
      lastModified: new Date(server.lastVerifiedAt),
      changeFrequency: "daily" as const,
      priority: 0.5,
    })),
    ...globalServers.filter((server) => server.verified).map((server) => ({ url: `${base}/global/${server.slug}` })),
    ...guideTracks.map((track) => ({ url: `${base}/guides/${track.slug}` })),
    ...guides.map((guide) => ({
      url: `${base}/guides/${guide.track}/${guide.slug}`,
      lastModified: new Date(guide.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
