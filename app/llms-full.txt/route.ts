import { NextResponse } from "next/server";
import { buildLlmsFullTxt } from "@/lib/llms/markdown";

export async function GET(): Promise<NextResponse> {
  return new NextResponse(buildLlmsFullTxt(), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
