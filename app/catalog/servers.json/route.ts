import { NextResponse } from "next/server";
import { evidenceFor, servers } from "@/lib/data/servers";
import { siteUrl } from "@/lib/env";

export async function GET(): Promise<NextResponse> {
  const base = siteUrl();
  const payload = servers.map((s) => ({
    slug: s.slug,
    name: s.name,
    title: s.title,
    summary: s.description,
    category: s.category,
    status: s.status,
    verified: s.verified,
    transport: s.transport,
    region: s.region,
    toolCount: s.tools.length,
    evidenceCount: evidenceFor(s.id).length,
    markdown_url: `${base}/llms.mdx/servers/${s.slug}/content.md`,
    url: `${base}/servers/${s.slug}`,
  }));

  return NextResponse.json(
    { count: payload.length, servers: payload },
    { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
  );
}
