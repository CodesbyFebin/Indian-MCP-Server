export type ServerStatus = "active" | "under_review" | "deprecated" | "deleted";
export type TransportKind = "stdio" | "streamable_http";
export type SourceType =
  | "registry_query"
  | "package_listing"
  | "spec_clause"
  | "repo_commit";

export type PiiClass = "none" | "contact" | "financial" | "identity" | "health";

export interface ToolManifest {
  name: string;
  description: string;
  /** OAuth scopes required to invoke the tool. */
  scopes: string[];
  /** True when the tool mutates state outside the MCP session. */
  destructive: boolean;
  readOnly?: boolean;
  p50LatencyMs: number;
  inputSchema: Record<string, string>;
}

export interface EvidenceRecord {
  id: string;
  serverId: string;
  claim: string;
  sourceType: SourceType;
  sourceUrl: string;
  /** sha256 of the canonicalized source document. */
  proofHash: string;
  verifiedAt: string;
  verifiedBy: string;
}

export interface ServerJson {
  name: string;
  title: string;
  version: string;
  description: string;
  repository: { url: string; source: string };
  packages: { registry: string; identifier: string; version: string }[];
  remotes: { type: "streamable-http"; url: string }[];
  _meta: {
    "in.mcpserver/region": string;
    "in.mcpserver/verified": boolean;
    "in.mcpserver/pii-class": PiiClass;
    "in.mcpserver/dpdp": {
      purposeLimited: boolean;
      retentionDays: number;
      redaction: "edge" | "server" | "none";
      breachNotificationHours: number;
    };
  };
}

export interface ServerRecord {
  id: string;
  slug: string;
  name: string;
  title: string;
  description: string;
  longDescription: string;
  category: string;
  status: ServerStatus;
  transport: TransportKind;
  repoUrl: string;
  packageUrl: string | null;
  versionPin: string;
  region: string;
  verified: boolean;
  serverJson: ServerJson;
  tools: ToolManifest[];
  maintainer: string;
  stars: number;
  invocations30d: number;
  p50LatencyMs: number;
  uptime30d: number;
  piiClass: PiiClass;
  lastVerifiedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryRecord {
  slug: string;
  name: string;
  description: string;
  icon: string;
}

export interface GuideRecord {
  slug: string;
  track: "clients" | "build" | "operations" | "security" | "troubleshooting";
  title: string;
  summary: string;
  minutes: number;
  updatedAt: string;
  sections: { heading: string; body: string[]; code?: string }[];
  bucket?: string;
  targetKeyword?: string;
  aeoDirectAnswer?: string;
  geoRegion?: "India" | "Global";
  faq?: { q: string; a: string }[];
}

export interface GlossaryTerm {
  term: string;
  expansion?: string;
  definition: string;
  category: "protocol" | "india" | "security" | "operations";
}

export interface FaqEntry {
  question: string;
  answer: string;
  group: "protocol" | "directory" | "india" | "hosting";
}

export interface AuditEntry {
  id: string;
  tenantId: string;
  userId: string;
  serverId: string | null;
  toolName: string;
  status: "ok" | "denied" | "error";
  latencyMs: number;
  requestId: string;
  redacted: boolean;
  createdAt: string;
}

export interface TenantRecord {
  id: string;
  name: string;
  plan: "free" | "team" | "enterprise";
  region: string;
  dataResidency: boolean;
  dpdpContact: string;
  createdAt: string;
}

export interface DeployedServerRecord {
  id: string;
  tenantId: string;
  name: string;
  slug: string;
  status: "queued" | "building" | "live" | "failed";
  region: string;
  image: string;
  endpoint: string;
  createdAt: string;
  updatedAt: string;
}
