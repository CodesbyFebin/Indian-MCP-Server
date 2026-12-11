import { NextResponse } from "next/server";
import { servers } from "@/lib/data/servers";
import { siteUrl } from "@/lib/env";

/**
 * GET /api/og?slug=upi-sandbox-mcp
 *
 * Cards are pre-rendered PNGs under /public/og — 1200×630, one per server plus a
 * default. Rendering them at request time needs either a wasm rasteriser or a
 * native one; both are a memory risk on a small instance and neither is worth it
 * for an image that only changes when a server's title does.
 */
export function GET(req: Request) {
  const url = new URL(req.url);
  const slug = url.searchParams.get("slug");
  const known = slug && servers.some((server) => server.slug === slug);
  const target = new URL(`/og/${known ? slug : "default"}.png`, siteUrl());

  return NextResponse.redirect(target, {
    status: 302,
    headers: {
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      "X-Og-Source": known ? `static:${slug}` : "static:default",
    },
  });
}
