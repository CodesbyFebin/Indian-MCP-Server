import { closeDb, getDb } from "@/lib/db";
import { evidence as evidenceTable, servers as serversTable } from "@/lib/db/schema";
import { evidenceRecords, servers } from "@/lib/data/servers";

async function main(): Promise<void> {
  const db = getDb();
  console.log(`Seeding ${servers.length} Indian MCP servers into PostgreSQL...`);

  for (const s of servers) {
    await db
      .insert(serversTable)
      .values({
        id: s.id,
        slug: s.slug,
        name: s.name,
        title: s.title,
        description: s.description,
        longDescription: s.longDescription,
        category: s.category,
        status: s.status,
        transport: s.transport,
        repoUrl: s.repoUrl,
        packageUrl: s.packageUrl,
        versionPin: s.versionPin,
        region: s.region,
        verified: s.verified,
        serverJson: s.serverJson,
        tools: s.tools,
        maintainer: s.maintainer,
        stars: s.stars,
        invocations30d: s.invocations30d,
        p50LatencyMs: s.p50LatencyMs,
        uptime30d: String(s.uptime30d),
        piiClass: s.piiClass,
        lastVerifiedAt: new Date(s.lastVerifiedAt),
      })
      .onConflictDoUpdate({
        target: serversTable.id,
        set: {
          title: s.title,
          description: s.description,
          serverJson: s.serverJson,
          tools: s.tools,
          verified: s.verified,
          updatedAt: new Date(),
        },
      });
  }

  for (const ev of evidenceRecords) {
    await db
      .insert(evidenceTable)
      .values({
        id: ev.id,
        serverId: ev.serverId,
        claim: ev.claim,
        sourceType: ev.sourceType,
        sourceUrl: ev.sourceUrl,
        proofHash: ev.proofHash,
        verifiedBy: ev.verifiedBy,
        verifiedAt: new Date(ev.verifiedAt),
      })
      .onConflictDoNothing();
  }

  console.log(`Seeded ${servers.length} servers and ${evidenceRecords.length} evidence rows.`);
  await closeDb();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
