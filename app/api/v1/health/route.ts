import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db/repository";
import { getProjectStatics } from "@/lib/statics";

export async function GET(): Promise<NextResponse> {
  const repo = getRepository();
  const servers = await repo.listServers({ limit: 2000 });
  const statics = getProjectStatics();
  return NextResponse.json(
    {
      status: "ok",
      repository: repo.kind,
      region: statics.region,
      spec: statics.mcpSpec,
      asOfDate: statics.asOfDate,
      totalServers: servers.length,
      statics,
      timestamp: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "no-store",
        "X-Data-Region": statics.region,
      },
    },
  );
}
