import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db/repository";

export async function POST(
  _req: Request,
  context: { params: Promise<{ slug: string }> },
): Promise<NextResponse> {
  const { slug } = await context.params;
  const decodedSlug = decodeURIComponent(slug);
  const repo = getRepository();
  const server = await repo.getServerBySlug(decodedSlug);

  if (!server) {
    return NextResponse.json({ error: "not_found", slug: decodedSlug }, { status: 404 });
  }

  const targetUrl = server.repoUrl || server.serverJson.remotes[0]?.url;
  const started = Date.now();
  let httpStatus = 0;
  let ok = false;
  let bodySample = "";

  try {
    const res = await fetch(targetUrl, {
      method: "GET",
      signal: AbortSignal.timeout(5000),
      headers: { "User-Agent": "mcpserver.in-verifier/1.0" },
    });
    httpStatus = res.status;
    ok = res.ok;
    bodySample = (await res.text()).slice(0, 2048);
  } catch (err) {
    bodySample = err instanceof Error ? err.message : "probe_failed";
  }

  const latencyMs = Date.now() - started;
  const digest = createHash("sha256")
    .update(`${decodedSlug}|${targetUrl}|${httpStatus}|${bodySample}`)
    .digest("hex");

  return NextResponse.json({
    slug: decodedSlug,
    targetUrl,
    reachable: ok,
    httpStatus,
    latencyMs,
    proofHash: `sha256:${digest}`,
    probedAt: new Date().toISOString(),
  });
}
