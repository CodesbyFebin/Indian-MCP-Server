import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db/repository";
import { checkResidency, residencyUnavailableBody } from "@/lib/compliance/geo";
import { rateLimit, rateLimitHeaders } from "@/lib/ratelimit";
import { categories, evidenceFor } from "@/lib/data/servers";
import type { TransportKind } from "@/lib/types";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Region",
};

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

/**
 * GET /api/v1/servers
 *
 * The public read API. Same filters as the directory page, same rows, no HTML.
 * Residency is checked before any data is read, so a request routed to a
 * non-Indian region is refused rather than served from a foreign replica.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const limitResult = rateLimit(`v1:servers:${ip}`);

  const residency = checkResidency(req.headers.get("x-region"));
  if (!residency.allowed) {
    return NextResponse.json(residencyUnavailableBody(residency), {
      status: 451,
      headers: { ...CORS, ...rateLimitHeaders(limitResult) },
    });
  }

  if (!limitResult.success) {
    return NextResponse.json(
      { error: "rate_limited", retryAfterSeconds: Math.ceil((limitResult.resetAt - Date.now()) / 1000) },
      { status: 429, headers: { ...CORS, ...rateLimitHeaders(limitResult) } },
    );
  }

  const q = url.searchParams.get("q") ?? undefined;
  const category = url.searchParams.get("category") ?? undefined;
  const verifiedOnly = url.searchParams.get("verified") === "1";
  const transport = (url.searchParams.get("transport") as TransportKind | null) ?? undefined;
  const limit = Math.min(500, Math.max(1, Number(url.searchParams.get("limit") ?? 50)));
  const offset = Math.max(0, Number(url.searchParams.get("offset") ?? 0));

  const repo = getRepository();
  const [servers, all] = await Promise.all([
    repo.listServers({ query: q, category, verifiedOnly, transport, limit, offset }),
    repo.listServers({ limit: 2000 }),
  ]);

  const body = {
    meta: {
      count: servers.length,
      total: all.length,
      region: residency.region,
      spec: "2026-07-28",
      generatedAt: new Date().toISOString(),
      filters: { q: q ?? null, category: category ?? null, verifiedOnly, transport: transport ?? null },
    },
    data: servers.map((server) => ({
      slug: server.slug,
      title: server.title,
      description: server.description,
      category: server.category,
      categoryName: categories.find((c) => c.slug === server.category)?.name ?? server.category,
      status: server.status,
      transport: server.transport,
      version: server.versionPin,
      region: server.region,
      verified: server.verified,
      maintainer: server.maintainer,
      tools: server.tools.map((tool) => ({
        name: tool.name,
        description: tool.description,
        scopes: tool.scopes,
        destructive: tool.destructive,
      })),
      metrics: {
        p50LatencyMs: server.p50LatencyMs,
        uptime30d: server.uptime30d,
        invocations30d: server.invocations30d,
      },
      evidence: { rows: evidenceFor(server.id).length },
      links: {
        self: `/api/v1/servers/${server.slug}`,
        html: `/servers/${server.slug}`,
        evidence: `/api/v1/evidence/${server.id}`,
      },
    })),
    links: {
      next:
        servers.length === limit
          ? `/api/v1/servers?limit=${limit}&offset=${offset + limit}${q ? `&q=${encodeURIComponent(q)}` : ""}${category ? `&category=${category}` : ""}`
          : null,
      docs: "/protocol#rest",
    },
  };

  return NextResponse.json(body, {
    headers: {
      ...CORS,
      ...rateLimitHeaders(limitResult),
      "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
      "X-Data-Region": residency.region,
    },
  });
}
