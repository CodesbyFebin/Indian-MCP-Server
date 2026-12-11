import { NextResponse } from "next/server";
import { revalidateTag, revalidatePath } from "next/cache";

/**
 * POST /api/revalidate
 *
 * Publishing hook. `revalidateTag` takes the cacheLife profile as its second
 * argument in Next 16 — the single-argument form is deprecated, so the tag and
 * the profile are always passed together here.
 */
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET ?? process.env.SESSION_SECRET ?? "";
  const provided = req.headers.get("x-revalidate-secret") ?? "";
  if (!secret || provided !== secret) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: { tag?: string; path?: string } = {};
  try {
    body = (await req.json()) as { tag?: string; path?: string };
  } catch {
    body = {};
  }

  const tag = body.tag ?? "servers";
  revalidateTag(tag, "max");
  if (body.path) revalidatePath(body.path);

  return NextResponse.json({
    ok: true,
    revalidated: { tag, profile: "max", path: body.path ?? null },
    at: new Date().toISOString(),
  });
}

export function GET() {
  return NextResponse.json(
    { error: "method_not_allowed", message: "Use POST with x-revalidate-secret." },
    { status: 405 },
  );
}
