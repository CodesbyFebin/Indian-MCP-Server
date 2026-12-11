/**
 * Seeds Postgres from the same TypeScript fixtures the local repository uses.
 *
 *   DATABASE_URL=postgres://… npm run db:seed
 *
 * Idempotent: it upserts on slug, and it appends evidence only for rows whose
 * proof hash is not already present — the ledger has no update path, so a
 * re-run must not duplicate history.
 */
import { config } from "dotenv";
import { eq, sql } from "drizzle-orm";
import { getDb, closeDb } from "../lib/db";
import { evidence, servers, tenants } from "../lib/db/schema";
import { evidenceRecords, servers as seedServers } from "../lib/data/servers";

config({ path: ".env.local" });
config({ path: ".env" });

async function main(): Promise<void> {
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is not set. Nothing to seed.");
    process.exit(1);
  }

  const db = getDb();
  const tenantId = "11111111-1111-4111-8111-111111111111";

  await db
    .insert(tenants)
    .values({
      id: tenantId,
      name: "Example workspace",
      plan: "team",
      region: "asia-south1",
      dataResidency: true,
      dpdpContact: "privacy@example.invalid",
    })
    .onConflictDoNothing();

  let insertedServers = 0;
  let appendedEvidence = 0;

  for (const server of seedServers) {
    const existing = await db.select({ id: servers.id }).from(servers).where(eq(servers.slug, server.slug)).limit(1);

    let rowId: string;
    if (existing.length > 0) {
      rowId = existing[0].id;
      await db
        .update(servers)
        .set({
          title: server.title,
          description: server.description,
          longDescription: server.longDescription,
          category: server.category,
          status: server.status,
          transport: server.transport,
          repoUrl: server.repoUrl,
          packageUrl: server.packageUrl,
          versionPin: server.versionPin,
          verified: server.verified,
          maintainer: server.maintainer,
          stars: server.stars,
          invocations30d: server.invocations30d,
          p50LatencyMs: server.p50LatencyMs,
          uptime30d: String(server.uptime30d),
          piiClass: server.piiClass,
          serverJson: server.serverJson,
          tools: server.tools,
          lastVerifiedAt: new Date(server.lastVerifiedAt),
          updatedAt: new Date(server.updatedAt),
        })
        .where(eq(servers.id, rowId));
    } else {
      const created = await db
        .insert(servers)
        .values({
          slug: server.slug,
          name: server.name,
          title: server.title,
          description: server.description,
          longDescription: server.longDescription,
          category: server.category,
          status: server.status,
          transport: server.transport,
          repoUrl: server.repoUrl,
          packageUrl: server.packageUrl,
          versionPin: server.versionPin,
          region: server.region,
          verified: server.verified,
          maintainer: server.maintainer,
          stars: server.stars,
          invocations30d: server.invocations30d,
          p50LatencyMs: server.p50LatencyMs,
          uptime30d: String(server.uptime30d),
          piiClass: server.piiClass,
          serverJson: server.serverJson,
          tools: server.tools,
          lastVerifiedAt: new Date(server.lastVerifiedAt),
          createdAt: new Date(server.createdAt),
          updatedAt: new Date(server.updatedAt),
        })
        .returning({ id: servers.id });
      rowId = created[0].id;
      insertedServers += 1;
    }

    const seedRows = evidenceRecords.filter((record) => record.serverId === server.id);
    for (const record of seedRows) {
      const duplicate = await db
        .select({ id: evidence.id })
        .from(evidence)
        .where(sql`${evidence.serverId} = ${rowId} AND ${evidence.proofHash} = ${record.proofHash}`)
        .limit(1);
      if (duplicate.length > 0) continue;
      await db.insert(evidence).values({
        serverId: rowId,
        claim: record.claim,
        sourceType: record.sourceType,
        sourceUrl: record.sourceUrl,
        proofHash: record.proofHash,
        verifiedAt: new Date(record.verifiedAt),
        verifiedBy: record.verifiedBy,
      });
      appendedEvidence += 1;
    }
  }

  console.log(
    `seeded ${insertedServers} new servers, updated ${seedServers.length - insertedServers}, appended ${appendedEvidence} evidence rows`,
  );
  await closeDb();
}

main().catch(async (error) => {
  console.error(error);
  await closeDb();
  process.exit(1);
});
