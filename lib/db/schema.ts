import {
  pgTable,
  text,
  uuid,
  timestamp,
  boolean,
  jsonb,
  integer,
  pgEnum,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import type { ServerJson, ToolManifest } from "@/lib/types";

export const serverStatus = pgEnum("server_status", [
  "active",
  "under_review",
  "deprecated",
  "deleted",
]);

export const transportKind = pgEnum("transport_kind", ["stdio", "streamable_http"]);

export const sourceType = pgEnum("source_type", [
  "registry_query",
  "package_listing",
  "spec_clause",
  "repo_commit",
]);

export const piiClass = pgEnum("pii_class", [
  "none",
  "contact",
  "financial",
  "identity",
  "health",
]);

export const servers = pgTable(
  "servers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    longDescription: text("long_description").notNull().default(""),
    category: text("category").notNull(),
    status: serverStatus("status").notNull().default("under_review"),
    transport: transportKind("transport").notNull(),
    repoUrl: text("repo_url").notNull(),
    packageUrl: text("package_url"),
    versionPin: text("version_pin"),
    region: text("region").notNull().default("asia-south1"),
    verified: boolean("verified").notNull().default(false),
    maintainer: text("maintainer").notNull().default(""),
    stars: integer("stars").notNull().default(0),
    invocations30d: integer("invocations_30d").notNull().default(0),
    p50LatencyMs: integer("p50_latency_ms").notNull().default(0),
    uptime30d: text("uptime_30d").notNull().default("0"),
    piiClass: piiClass("pii_class").notNull().default("none"),
    serverJson: jsonb("server_json").$type<ServerJson>().notNull(),
    tools: jsonb("tools").$type<ToolManifest[]>().notNull(),
    lastVerifiedAt: timestamp("last_verified_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("servers_slug_idx").on(t.slug),
    index("servers_category_idx").on(t.category),
    index("servers_status_idx").on(t.status),
  ],
);

/**
 * Append-only ledger. The application role has no UPDATE or DELETE grant:
 *   REVOKE UPDATE, DELETE ON evidence FROM app_role;
 * A claim can only be superseded by a newer row, never edited.
 */
export const evidence = pgTable(
  "evidence",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    serverId: uuid("server_id")
      .notNull()
      .references(() => servers.id),
    claim: text("claim").notNull(),
    sourceType: sourceType("source_type").notNull(),
    sourceUrl: text("source_url").notNull(),
    proofHash: text("proof_hash").notNull(),
    verifiedAt: timestamp("verified_at", { withTimezone: true }).defaultNow().notNull(),
    verifiedBy: text("verified_by").notNull(),
  },
  (t) => [index("evidence_server_idx").on(t.serverId)],
);

/** Append-only. REVOKE UPDATE, DELETE ON audit_log FROM app_role; */
export const auditLog = pgTable(
  "audit_log",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull(),
    userId: text("user_id").notNull(),
    serverId: uuid("server_id"),
    toolName: text("tool_name").notNull(),
    status: text("status").notNull(),
    latencyMs: integer("latency_ms").notNull(),
    requestId: text("request_id").notNull(),
    redacted: boolean("redacted").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("audit_tenant_idx").on(t.tenantId, t.createdAt)],
);

export const tenants = pgTable("tenants", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  plan: text("plan").notNull().default("free"),
  region: text("region").notNull().default("asia-south1"),
  dataResidency: boolean("data_residency").notNull().default(true),
  dpdpContact: text("dpdp_contact").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const deployments = pgTable(
  "deployments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    status: text("status").notNull().default("queued"),
    region: text("region").notNull().default("asia-south1"),
    image: text("image").notNull(),
    endpoint: text("endpoint").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("deployments_tenant_idx").on(t.tenantId)],
);

/** DPDP Rules 2025 breach pipeline. */
export const breachIncidents = pgTable("breach_incidents", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull(),
  detectedAt: timestamp("detected_at", { withTimezone: true }).notNull(),
  notifiedAt: timestamp("notified_at", { withTimezone: true }),
  severity: text("severity").notNull(),
  affectedDataPrincipals: integer("affected_data_principals").notNull().default(0),
  category: text("category").notNull(),
  summary: text("summary").notNull(),
  dataProtectionBoardRef: text("data_protection_board_ref"),
  status: text("status").notNull().default("open"),
});

/** UIDAI tokenised KYC — only the token and a salted hash are stored. */
export const kycTokens = pgTable("kyc_tokens", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull(),
  tokenRef: text("token_ref").notNull(),
  aadhaarHash: text("aadhaar_hash").notNull(),
  hashSaltVersion: integer("hash_salt_version").notNull().default(1),
  issuedAt: timestamp("issued_at", { withTimezone: true }).defaultNow().notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  fallbackPath: text("fallback_path"),
  status: text("status").notNull().default("active"),
});

export const indiaaiVouchers = pgTable("indiaai_vouchers", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull(),
  dpiitNumber: text("dpiit_number").notNull(),
  gpuHoursRequested: integer("gpu_hours_requested").notNull(),
  gpuHoursGranted: integer("gpu_hours_granted").notNull().default(0),
  workload: text("workload").notNull(),
  state: text("state").notNull().default("requested"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/** Tool-level change management: every manifest edit is a reviewable diff. */
export const changeRequests = pgTable("change_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  serverId: uuid("server_id").notNull(),
  toolName: text("tool_name").notNull(),
  changeKind: text("change_kind").notNull(),
  breaking: boolean("breaking").notNull().default(false),
  diff: jsonb("diff").notNull(),
  requestedBy: text("requested_by").notNull(),
  approvedBy: text("approved_by"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/** MCP Time Machine: immutable manifests snapshotted per version. */
export const manifestSnapshots = pgTable("manifest_snapshots", {
  id: uuid("id").primaryKey().defaultRandom(),
  serverId: uuid("server_id").notNull(),
  version: text("version").notNull(),
  manifest: jsonb("manifest").notNull(),
  digest: text("digest").notNull(),
  capturedAt: timestamp("captured_at", { withTimezone: true }).defaultNow().notNull(),
});

/** Shadow MCP hunter: servers discovered on the network but not registered. */
export const shadowMcpFindings = pgTable("shadow_mcp_findings", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull(),
  endpoint: text("endpoint").notNull(),
  discoveredBy: text("discovered_by").notNull(),
  risk: text("risk").notNull(),
  registered: boolean("registered").notNull().default(false),
  firstSeenAt: timestamp("first_seen_at", { withTimezone: true }).defaultNow().notNull(),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).defaultNow().notNull(),
});
