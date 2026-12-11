import { NextRequest, NextResponse } from "next/server";
import {
  GLOBAL_CATEGORIES,
  GLOBAL_DIRECTORY_SOURCES,
  queryGlobalServers,
} from "@/lib/data/global-servers";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = request.nextUrl;
  const q = searchParams.get("q") ?? "";
  const directory = searchParams.get("directory") ?? "all";
  const category = searchParams.get("category") ?? "all";
  const transport = searchParams.get("transport") ?? "all";
  const verified = searchParams.get("verified") ?? "all";
  const page = Number.parseInt(searchParams.get("page") ?? "1", 10) || 1;
  const limit = Number.parseInt(searchParams.get("limit") ?? "48", 10) || 48;

  const result = queryGlobalServers({
    q,
    directory,
    category,
    transport,
    verified,
    page,
    limit,
  });

  return NextResponse.json(
    {
      ...result,
      directories: GLOBAL_DIRECTORY_SOURCES,
      categories: GLOBAL_CATEGORIES,
      generatedAt: "2026-12-11T10:00:00.000Z",
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
      },
    },
  );
}
