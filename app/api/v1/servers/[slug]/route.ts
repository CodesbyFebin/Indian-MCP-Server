import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db/repository";
import { checkResidency } from "@/lib/compliance/geo";
import { rateLimit } from "@/lib/ratelimit";
import { evidenceFor } from "@/lib/data/servers";
import { contentDigest } from "@/lib/digest";

/**
 * GET /api/v1/servers/[slug]
 *
 * One server with its full manifest, metrics and a compact evidence summary.
 * The ETag is derived from the server's content digest, so an agent polling
 * this endpoint can revalidate with a conditional request.
 */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const limited = rateLimit(`v1:server:${ip}`);
  if (!limited.success) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  const residency = checkResidency(req.headers.get("x-region"));
  if (!residency.allowed) {
    return NextResponse.json({ error: "unavailable_for_legal_reasons", reason: residency.reason }, { status: 451 });
  }

  const repo = getRepository();
  const server = await repo.getServerBySlug(decodeURIComponent(slug));
  if (!server) {
    return NextResponse.json(
      { error: "not_found", slug, hint: "Use /api/v1/servers to list valid slugs." },
      { status: 404 },
    );
  }

  const rows = await repo.listEvidence(server.id);
  const evidence = rows.length > 0 ? rows : evidenceFor(server.id);
  const etag = `"${contentDigest(server).slice(0, 32)}"`;

  if (req.headers.get("if-none-match") === etag) {
    return new NextResponse(null, { status: 304, headers: { ETag: etag } });
  }

  return NextResponse.json(
    {
      meta: { region: residency.region, generatedAt: new Date().toISOString(), spec: "2026-07-28" },
      data: {
        slug: server.slug,
        title: server.title,
        description: server.description,
        longDescription: server.longDescription,
        category: server.category,
        status: server.status,
        transport: server.transport,
        version: server.versionPin,
        region: server.region,
        verified: server.verified,
        maintainer: server.maintainer,
        repository: server.repoUrl,
        package: server.packageUrl,
        serverJson: server.serverJson,
        tools: server.tools,
        metrics: {
          p50LatencyMs: server.p50LatencyMs,
          uptime30d: server.uptime30d,
          invocations30d: server.invocations30d,
          stars: server.stars,
        },
        evidence: {
          rows: evidence.length,
          latest: evidence[0] ?? null,
          ledgerUrl: `/api/v1/evidence/${server.id}`,
        },
      },
    },
    {
      headers: {
        ETag: etag,
        "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
        "X-Data-Region": residency.region,
        "Access-Control-Allow-Origin": "*",
      },
    },
  );
}
