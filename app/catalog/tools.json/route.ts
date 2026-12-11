import { NextResponse } from "next/server";
import { servers } from "@/lib/data/servers";
import { siteUrl } from "@/lib/env";

export async function GET(): Promise<NextResponse> {
  const base = siteUrl();
  const tools = servers.flatMap((s) =>
    s.tools.map((t) => ({
      serverSlug: s.slug,
      serverTitle: s.title,
      name: t.name,
      summary: t.description,
      readOnlyHint: t.readOnly ?? !t.destructive,
      destructiveHint: t.destructive,
      inputSchema: t.inputSchema ?? {},
      markdown_url: `${base}/llms.mdx/servers/${s.slug}/content.md`,
    })),
  );

  return NextResponse.json(
    { count: tools.length, tools },
    { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
  );
}
