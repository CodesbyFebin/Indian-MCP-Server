import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db/repository";
import { rateLimit } from "@/lib/ratelimit";
import { evidenceFor } from "@/lib/data/servers";

interface Scored {
  score: number;
  slug: string;
  title: string;
  category: string;
  verified: boolean;
  why: string[];
  url: string;
}

function scoreServer(
  haystackFields: { field: string; text: string; weight: number }[],
  terms: string[],
): { score: number; why: string[] } {
  let score = 0;
  const why: string[] = [];
  for (const term of terms) {
    for (const field of haystackFields) {
      const text = field.text.toLowerCase();
      if (!text.includes(term)) continue;
      const exact = text === term;
      const gain = exact ? field.weight * 3 : field.weight;
      score += gain;
      if (why.length < 3 && !why.includes(field.field)) why.push(field.field);
    }
  }
  return { score, why };
}

/**
 * GET /api/v1/search?q=…
 *
 * Field-weighted search: a name match beats a description match, and a tool
 * name match beats both for an agent looking for a capability ("who can do
 * payouts") rather than a product.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  const limit = Math.min(25, Math.max(1, Number(url.searchParams.get("limit") ?? 10)));
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const limited = rateLimit(`v1:search:${ip}`);
  if (!limited.success) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  if (q.length < 2) {
    return NextResponse.json(
      { error: "query_too_short", message: "Provide at least two characters in ?q=" },
      { status: 400 },
    );
  }

  const terms = q.toLowerCase().split(/\s+/).filter(Boolean).slice(0, 6);
  const repo = getRepository();
  const servers = await repo.listServers({ limit: 500 });

  const scored: Scored[] = servers
    .map((server) => {
      const { score, why } = scoreServer(
        [
          { field: "name", text: `${server.name} ${server.title}`, weight: 6 },
          { field: "tool", text: server.tools.map((t) => `${t.name} ${t.description}`).join(" "), weight: 5 },
          { field: "category", text: server.category, weight: 3 },
          { field: "description", text: `${server.description} ${server.longDescription}`, weight: 2 },
          { field: "maintainer", text: server.maintainer, weight: 1 },
        ],
        terms,
      );
      return {
        score: Math.round(score * 10) / 10,
        slug: server.slug,
        title: server.title,
        category: server.category,
        verified: server.verified,
        why,
        url: `/servers/${server.slug}`,
      };
    })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || Number(b.verified) - Number(a.verified))
    .slice(0, limit);

  return NextResponse.json(
    {
      meta: { query: q, terms, count: scored.length, region: "asia-south1" },
      data: scored.map((row) => ({
        ...row,
        evidenceRows: (() => {
          const match = servers.find((s) => s.slug === row.slug);
          return match ? evidenceFor(match.id).length : 0;
        })(),
      })),
    },
    { headers: { "Cache-Control": "public, max-age=30", "Access-Control-Allow-Origin": "*" } },
  );
}
