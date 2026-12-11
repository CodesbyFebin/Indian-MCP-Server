import { NextResponse } from "next/server";
import {
  GLOBAL_CATEGORIES,
  GLOBAL_DIRECTORY_SOURCES,
  globalServers,
} from "@/lib/data/global-servers";

export async function GET(): Promise<NextResponse> {
  return NextResponse.json(
    {
      schemaVersion: "2026-07-28",
      catalog: "global",
      total: globalServers.length,
      directories: GLOBAL_DIRECTORY_SOURCES,
      categories: GLOBAL_CATEGORIES,
      items: globalServers.slice(0, 500).map((s) => ({
        slug: s.slug,
        name: s.name,
        tagline: s.tagline,
        category: s.category,
        sourceDirectory: s.sourceDirectory,
        repositoryUrl: s.repositoryUrl,
        packageName: s.packageName,
        transport: s.transport,
        verificationStatus: s.verificationStatus,
        lastIndexedAt: s.lastIndexedAt,
      })),
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    },
  );
}
