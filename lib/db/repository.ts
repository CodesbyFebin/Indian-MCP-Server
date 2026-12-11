import { and, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { auditLog, deployments, evidence as evidenceTable, servers as serversTable } from "@/lib/db/schema";
import { servers as seedServers, evidenceRecords as seedEvidence } from "@/lib/data/servers";
import { proofHash } from "@/lib/evidence";
import type {
  AuditEntry,
  DeployedServerRecord,
  EvidenceRecord,
  ServerRecord,
  ServerStatus,
  TenantRecord,
  TransportKind,
} from "@/lib/types";

export interface ListServersOptions {
  category?: string;
  query?: string;
  verifiedOnly?: boolean;
  transport?: TransportKind;
  status?: ServerStatus;
  limit?: number;
  offset?: number;
}

export interface NewEvidenceInput {
  serverId: string;
  claim: string;
  sourceType: EvidenceRecord["sourceType"];
  sourceUrl: string;
  verifiedBy?: string;
}

export interface NewAuditInput {
  tenantId: string;
  userId: string;
  serverId?: string | null;
  toolName: string;
  status: AuditEntry["status"];
  latencyMs: number;
  requestId: string;
  redacted: boolean;
}

export interface NewDeploymentInput {
  tenantId: string;
  name: string;
  slug: string;
  image: string;
  region?: string;
}

export interface Repository {
  readonly kind: "local" | "postgres";
  listServers(options?: ListServersOptions): Promise<ServerRecord[]>;
  getServerBySlug(slug: string): Promise<ServerRecord | null>;
  getServerById(id: string): Promise<ServerRecord | null>;
  listEvidence(serverId: string): Promise<EvidenceRecord[]>;
  appendEvidence(input: NewEvidenceInput): Promise<EvidenceRecord>;
  listAudit(tenantId: string, limit?: number): Promise<AuditEntry[]>;
  appendAudit(input: NewAuditInput): Promise<AuditEntry>;
  listDeployments(tenantId: string): Promise<DeployedServerRecord[]>;
  createDeployment(input: NewDeploymentInput): Promise<DeployedServerRecord>;
  getTenant(id: string): Promise<TenantRecord | null>;
}

function matches(server: ServerRecord, options: ListServersOptions): boolean {
  if (options.category && server.category !== options.category) return false;
  if (options.verifiedOnly && !server.verified) return false;
  if (options.transport && server.transport !== options.transport) return false;
  if (options.status && server.status !== options.status) return false;
  if (options.query) {
    const q = options.query.toLowerCase().trim();
    if (q.length > 0) {
      const haystack = [
        server.name,
        server.title,
        server.description,
        server.longDescription,
        server.category,
        server.maintainer,
        ...server.tools.map((t) => `${t.name} ${t.description}`),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
  }
  return true;
}

/** Deterministic request id so seeded audit rows stay stable across renders. */
function auditId(index: number): string {
  return `aud_${String(index).padStart(6, "0")}`;
}

const demoTenant: TenantRecord = {
  id: "11111111-1111-4111-8111-111111111111",
  name: "Example workspace",
  plan: "team",
  region: "asia-south1",
  dataResidency: true,
  dpdpContact: "privacy@example.invalid",
  createdAt: "2026-02-14T00:00:00.000Z",
};

const toolPool = [
  "search_mcp_servers",
  "get_server_evidence",
  "create_collect_request",
  "get_transaction_status",
  "check_serviceability",
  "track_awb",
  "get_daily_prices",
  "translate",
  "run_select",
  "get_quote",
  "send_template_message",
  "resolve_abha_address",
];

function seedAudit(): AuditEntry[] {
  const now = Date.parse("2026-12-11T09:30:00.000Z");
  return Array.from({ length: 24 }, (_, i) => {
    const server = seedServers[i % seedServers.length];
    const status: AuditEntry["status"] = i % 11 === 0 ? "denied" : i % 17 === 0 ? "error" : "ok";
    return {
      id: auditId(i + 1),
      tenantId: demoTenant.id,
      userId: i % 3 === 0 ? "agent:procurement-bot" : "user:example-owner",
      serverId: server.id,
      toolName: toolPool[i % toolPool.length],
      status,
      latencyMs: 40 + ((i * 37) % 260),
      requestId: `req_${(i + 1).toString(16).padStart(8, "0")}`,
      redacted: true,
      createdAt: new Date(now - i * 11 * 60 * 1000).toISOString(),
    };
  });
}

class LocalRepository implements Repository {
  readonly kind = "local" as const;
  private evidence: EvidenceRecord[] = [...seedEvidence];
  private audit: AuditEntry[] = seedAudit();
  private deploymentList: DeployedServerRecord[] = [
    {
      id: "dep_0001",
      tenantId: demoTenant.id,
      name: "upi-sandbox-edge",
      slug: "upi-sandbox-edge",
      status: "live",
      region: "asia-south1",
      image: "ghcr.io/npci/upi-sandbox-mcp:2.3.1",
      endpoint: "https://mcp.mcpserver.in/upi-sandbox-edge",
      createdAt: "2026-11-02T09:12:00.000Z",
      updatedAt: "2026-12-09T04:41:00.000Z",
    },
    {
      id: "dep_0002",
      tenantId: demoTenant.id,
      name: "mandi-prices-cache",
      slug: "mandi-prices-cache",
      status: "live",
      region: "asia-south1",
      image: "ghcr.io/agmarknet/mandi-prices-mcp:1.4.2",
      endpoint: "https://mcp.mcpserver.in/mandi-prices-cache",
      createdAt: "2026-11-19T11:30:00.000Z",
      updatedAt: "2026-12-08T02:20:00.000Z",
    },
    {
      id: "dep_0003",
      tenantId: demoTenant.id,
      name: "kite-approval-gateway",
      slug: "kite-approval-gateway",
      status: "building",
      region: "asia-south1",
      image: "ghcr.io/zerodha/kite-mcp:0.7.0",
      endpoint: "https://mcp.mcpserver.in/kite-approval-gateway",
      createdAt: "2026-12-11T06:05:00.000Z",
      updatedAt: "2026-12-11T06:09:00.000Z",
    },
  ];

  async listServers(options: ListServersOptions = {}): Promise<ServerRecord[]> {
    const filtered = seedServers.filter((s) => matches(s, options));
    const start = options.offset ?? 0;
    const end = options.limit ? start + options.limit : undefined;
    return filtered.slice(start, end);
  }

  async getServerBySlug(slug: string): Promise<ServerRecord | null> {
    return seedServers.find((s) => s.slug === slug) ?? null;
  }

  async getServerById(id: string): Promise<ServerRecord | null> {
    return seedServers.find((s) => s.id === id) ?? null;
  }

  async listEvidence(serverId: string): Promise<EvidenceRecord[]> {
    return this.evidence
      .filter((e) => e.serverId === serverId)
      .sort((a, b) => +new Date(b.verifiedAt) - +new Date(a.verifiedAt));
  }

  async appendEvidence(input: NewEvidenceInput): Promise<EvidenceRecord> {
    const verifiedBy = input.verifiedBy ?? "ledger-bot@mcpserver.in";
    const record: EvidenceRecord = {
      id: `evd_${Date.now()}_${this.evidence.length + 1}`,
      serverId: input.serverId,
      claim: input.claim,
      sourceType: input.sourceType,
      sourceUrl: input.sourceUrl,
      proofHash: proofHash(input.claim, input.sourceUrl, verifiedBy),
      verifiedAt: new Date().toISOString(),
      verifiedBy,
    };
    this.evidence = [record, ...this.evidence];
    return record;
  }

  async listAudit(tenantId: string, limit = 50): Promise<AuditEntry[]> {
    return this.audit.filter((a) => a.tenantId === tenantId).slice(0, limit);
  }

  async appendAudit(input: NewAuditInput): Promise<AuditEntry> {
    const record: AuditEntry = {
      ...input,
      id: `aud_${Date.now()}`,
      serverId: input.serverId ?? null,
      createdAt: new Date().toISOString(),
    };
    this.audit = [record, ...this.audit];
    return record;
  }

  async listDeployments(tenantId: string): Promise<DeployedServerRecord[]> {
    return this.deploymentList
      .filter((d) => d.tenantId === tenantId)
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }

  async createDeployment(input: NewDeploymentInput): Promise<DeployedServerRecord> {
    const now = new Date().toISOString();
    const record: DeployedServerRecord = {
      id: `dep_${Date.now()}`,
      tenantId: input.tenantId,
      name: input.name,
      slug: input.slug,
      status: "queued",
      region: input.region ?? "asia-south1",
      image: input.image,
      endpoint: `https://mcp.mcpserver.in/${input.slug}`,
      createdAt: now,
      updatedAt: now,
    };
    this.deploymentList = [record, ...this.deploymentList];
    return record;
  }

  async getTenant(id: string): Promise<TenantRecord | null> {
    return id === demoTenant.id ? demoTenant : null;
  }
}

class PostgresRepository implements Repository {
  readonly kind = "postgres" as const;

  async listServers(options: ListServersOptions = {}): Promise<ServerRecord[]> {
    const db = getDb();
    const filters = [];
    if (options.category) filters.push(eq(serversTable.category, options.category));
    if (options.verifiedOnly) filters.push(eq(serversTable.verified, true));
    if (options.transport) filters.push(eq(serversTable.transport, options.transport));
    if (options.status) filters.push(eq(serversTable.status, options.status));
    if (options.query) {
      const q = `%${options.query}%`;
      filters.push(
        or(
          ilike(serversTable.name, q),
          ilike(serversTable.title, q),
          ilike(serversTable.description, q),
        ),
      );
    }
    const rows = await db
      .select()
      .from(serversTable)
      .where(filters.length > 0 ? and(...filters) : undefined)
      .orderBy(desc(serversTable.verified), desc(serversTable.invocations30d))
      .limit(options.limit ?? 100)
      .offset(options.offset ?? 0);
    return rows.map(toServerRecord);
  }

  async getServerBySlug(slug: string): Promise<ServerRecord | null> {
    const db = getDb();
    const rows = await db.select().from(serversTable).where(eq(serversTable.slug, slug)).limit(1);
    return rows[0] ? toServerRecord(rows[0]) : null;
  }

  async getServerById(id: string): Promise<ServerRecord | null> {
    const db = getDb();
    const rows = await db.select().from(serversTable).where(eq(serversTable.id, id)).limit(1);
    return rows[0] ? toServerRecord(rows[0]) : null;
  }

  async listEvidence(serverId: string): Promise<EvidenceRecord[]> {
    const db = getDb();
    const rows = await db
      .select()
      .from(evidenceTable)
      .where(eq(evidenceTable.serverId, serverId))
      .orderBy(desc(evidenceTable.verifiedAt));
    return rows.map((r) => ({
      id: r.id,
      serverId: r.serverId,
      claim: r.claim,
      sourceType: r.sourceType,
      sourceUrl: r.sourceUrl,
      proofHash: r.proofHash,
      verifiedAt: r.verifiedAt.toISOString(),
      verifiedBy: r.verifiedBy,
    }));
  }

  async appendEvidence(input: NewEvidenceInput): Promise<EvidenceRecord> {
    const db = getDb();
    const verifiedBy = input.verifiedBy ?? "ledger-bot@mcpserver.in";
    const inserted = await db
      .insert(evidenceTable)
      .values({
        serverId: input.serverId,
        claim: input.claim,
        sourceType: input.sourceType,
        sourceUrl: input.sourceUrl,
        proofHash: proofHash(input.claim, input.sourceUrl, verifiedBy),
        verifiedBy,
      })
      .returning();
    const row = inserted[0];
    return {
      id: row.id,
      serverId: row.serverId,
      claim: row.claim,
      sourceType: row.sourceType,
      sourceUrl: row.sourceUrl,
      proofHash: row.proofHash,
      verifiedAt: row.verifiedAt.toISOString(),
      verifiedBy: row.verifiedBy,
    };
  }

  async listAudit(tenantId: string, limit = 50): Promise<AuditEntry[]> {
    const db = getDb();
    const rows = await db
      .select()
      .from(auditLog)
      .where(eq(auditLog.tenantId, tenantId))
      .orderBy(desc(auditLog.createdAt))
      .limit(limit);
    return rows.map((r) => ({
      id: r.id,
      tenantId: r.tenantId,
      userId: r.userId,
      serverId: r.serverId,
      toolName: r.toolName,
      status: r.status as AuditEntry["status"],
      latencyMs: r.latencyMs,
      requestId: r.requestId,
      redacted: r.redacted,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  async appendAudit(input: NewAuditInput): Promise<AuditEntry> {
    const db = getDb();
    const inserted = await db
      .insert(auditLog)
      .values({
        tenantId: input.tenantId,
        userId: input.userId,
        serverId: input.serverId ?? null,
        toolName: input.toolName,
        status: input.status,
        latencyMs: input.latencyMs,
        requestId: input.requestId,
        redacted: input.redacted,
      })
      .returning();
    const row = inserted[0];
    return {
      id: row.id,
      tenantId: row.tenantId,
      userId: row.userId,
      serverId: row.serverId,
      toolName: row.toolName,
      status: row.status as AuditEntry["status"],
      latencyMs: row.latencyMs,
      requestId: row.requestId,
      redacted: row.redacted,
      createdAt: row.createdAt.toISOString(),
    };
  }

  async listDeployments(tenantId: string): Promise<DeployedServerRecord[]> {
    const db = getDb();
    const rows = await db
      .select()
      .from(deployments)
      .where(eq(deployments.tenantId, tenantId))
      .orderBy(desc(deployments.createdAt));
    return rows.map((r) => ({
      id: r.id,
      tenantId: r.tenantId,
      name: r.name,
      slug: r.slug,
      status: r.status as DeployedServerRecord["status"],
      region: r.region,
      image: r.image,
      endpoint: r.endpoint,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    }));
  }

  async createDeployment(input: NewDeploymentInput): Promise<DeployedServerRecord> {
    const db = getDb();
    const inserted = await db
      .insert(deployments)
      .values({
        tenantId: input.tenantId,
        name: input.name,
        slug: input.slug,
        image: input.image,
        region: input.region ?? "asia-south1",
        endpoint: `https://mcp.mcpserver.in/${input.slug}`,
      })
      .returning();
    const r = inserted[0];
    return {
      id: r.id,
      tenantId: r.tenantId,
      name: r.name,
      slug: r.slug,
      status: r.status as DeployedServerRecord["status"],
      region: r.region,
      image: r.image,
      endpoint: r.endpoint,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    };
  }

  async getTenant(id: string): Promise<TenantRecord | null> {
    const db = getDb();
    const rows = await db.execute(
      sql`select id, name, plan, region, data_residency, dpdp_contact, created_at from tenants where id = ${id} limit 1`,
    );
    const row = (rows as unknown as { rows?: Record<string, unknown>[] }).rows?.[0];
    if (!row) return null;
    return {
      id: String(row.id),
      name: String(row.name),
      plan: String(row.plan) as TenantRecord["plan"],
      region: String(row.region),
      dataResidency: Boolean(row.data_residency),
      dpdpContact: String(row.dpdp_contact),
      createdAt: new Date(String(row.created_at)).toISOString(),
    };
  }
}

type ServerRow = typeof serversTable.$inferSelect;

function toServerRecord(row: ServerRow): ServerRecord {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    title: row.title,
    description: row.description,
    longDescription: row.longDescription,
    category: row.category,
    status: row.status,
    transport: row.transport,
    repoUrl: row.repoUrl,
    packageUrl: row.packageUrl,
    versionPin: row.versionPin ?? "latest",
    region: row.region,
    verified: row.verified,
    serverJson: row.serverJson,
    tools: row.tools,
    maintainer: row.maintainer,
    stars: row.stars,
    invocations30d: row.invocations30d,
    p50LatencyMs: row.p50LatencyMs,
    uptime30d: Number(row.uptime30d),
    piiClass: row.piiClass,
    lastVerifiedAt: (row.lastVerifiedAt ?? row.updatedAt).toISOString(),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

let repository: Repository | null = null;

/**
 * Postgres when DATABASE_URL is set, otherwise the seeded local repository.
 * Both satisfy the same interface, so route handlers and RSC pages never
 * branch on the backend.
 */
export function getRepository(): Repository {
  if (repository) return repository;
  repository = process.env.DATABASE_URL ? new PostgresRepository() : new LocalRepository();
  return repository;
}

export function resetRepositoryForTests(): void {
  repository = null;
}

export const demoIds = {
  tenantId: demoTenant.id,
  tenant: demoTenant,
};

export async function serversByIds(ids: string[]): Promise<ServerRecord[]> {
  if (ids.length === 0) return [];
  const repo = getRepository();
  const all = await repo.listServers({ limit: 500 });
  const set = new Set(ids);
  return all.filter((s) => set.has(s.id));
}

export { inArray };
