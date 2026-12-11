import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db/repository";
import { evidenceFor } from "@/lib/data/servers";
import { contentDigest } from "@/lib/digest";

/**
 * GET /api/v1/evidence/[serverId]
 *
 * The ledger, served raw. Deliberately no caching: an evidence row that is
 * five minutes stale is exactly the failure mode the ledger exists to prevent.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ serverId: string }> }) {
  const { serverId } = await params;
  const repo = getRepository();
  const server = await repo.getServerById(serverId);
  const rows = server ? await repo.listEvidence(server.id) : [];
  const ledger = rows.length > 0 ? rows : server ? evidenceFor(server.id) : [];

  if (!server) {
    return NextResponse.json(
      { error: "not_found", serverId, hint: "Pass the server id from /api/v1/servers, not the slug." },
      { status: 404 },
    );
  }

  return NextResponse.json(
    {
      meta: {
        serverId: server.id,
        slug: server.slug,
        appendOnly: true,
        generatedAt: new Date().toISOString(),
        chainDigest: `sha256:${contentDigest(ledger.map((r) => r.proofHash))}`,
      },
      data: ledger,
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "Access-Control-Allow-Origin": "*",
        "X-Ledger-Mode": "append-only",
      },
    },
  );
}
