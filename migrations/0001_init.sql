-- 0001_init.sql — mcpserver.in core schema
-- Applied by `npm run db:migrate` (drizzle-kit) or by hand with psql.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DO $$ BEGIN
  CREATE TYPE server_status AS ENUM ('active', 'under_review', 'deprecated', 'deleted');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE transport_kind AS ENUM ('stdio', 'streamable_http');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE source_type AS ENUM ('registry_query', 'package_listing', 'spec_clause', 'repo_commit');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE pii_class AS ENUM ('none', 'contact', 'financial', 'identity', 'health');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS servers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL,
  name text NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  long_description text NOT NULL DEFAULT '',
  category text NOT NULL,
  status server_status NOT NULL DEFAULT 'under_review',
  transport transport_kind NOT NULL,
  repo_url text NOT NULL,
  package_url text,
  version_pin text,
  region text NOT NULL DEFAULT 'asia-south1',
  verified boolean NOT NULL DEFAULT false,
  maintainer text NOT NULL DEFAULT '',
  stars integer NOT NULL DEFAULT 0,
  invocations_30d integer NOT NULL DEFAULT 0,
  p50_latency_ms integer NOT NULL DEFAULT 0,
  uptime_30d text NOT NULL DEFAULT '0',
  pii_class pii_class NOT NULL DEFAULT 'none',
  server_json jsonb NOT NULL,
  tools jsonb NOT NULL,
  last_verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS servers_slug_idx ON servers (slug);
CREATE INDEX IF NOT EXISTS servers_category_idx ON servers (category);
CREATE INDEX IF NOT EXISTS servers_status_idx ON servers (status);

CREATE TABLE IF NOT EXISTS evidence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  server_id uuid NOT NULL REFERENCES servers (id),
  claim text NOT NULL,
  source_type source_type NOT NULL,
  source_url text NOT NULL,
  proof_hash text NOT NULL,
  verified_at timestamptz NOT NULL DEFAULT now(),
  verified_by text NOT NULL
);
CREATE INDEX IF NOT EXISTS evidence_server_idx ON evidence (server_id);

CREATE TABLE IF NOT EXISTS audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  user_id text NOT NULL,
  server_id uuid,
  tool_name text NOT NULL,
  status text NOT NULL,
  latency_ms integer NOT NULL,
  request_id text NOT NULL,
  redacted boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS audit_tenant_idx ON audit_log (tenant_id, created_at);

CREATE TABLE IF NOT EXISTS tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  plan text NOT NULL DEFAULT 'free',
  region text NOT NULL DEFAULT 'asia-south1',
  data_residency boolean NOT NULL DEFAULT true,
  dpdp_contact text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS deployments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  name text NOT NULL,
  slug text NOT NULL,
  status text NOT NULL DEFAULT 'queued',
  region text NOT NULL DEFAULT 'asia-south1',
  image text NOT NULL,
  endpoint text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS deployments_tenant_idx ON deployments (tenant_id);

CREATE TABLE IF NOT EXISTS breach_incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  detected_at timestamptz NOT NULL,
  notified_at timestamptz,
  severity text NOT NULL,
  affected_data_principals integer NOT NULL DEFAULT 0,
  category text NOT NULL,
  summary text NOT NULL,
  data_protection_board_ref text,
  status text NOT NULL DEFAULT 'open'
);

CREATE TABLE IF NOT EXISTS kyc_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  token_ref text NOT NULL,
  aadhaar_hash text NOT NULL,
  hash_salt_version integer NOT NULL DEFAULT 1,
  issued_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  fallback_path text,
  status text NOT NULL DEFAULT 'active'
);

CREATE TABLE IF NOT EXISTS indiaai_vouchers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  dpiit_number text NOT NULL,
  gpu_hours_requested integer NOT NULL,
  gpu_hours_granted integer NOT NULL DEFAULT 0,
  workload text NOT NULL,
  state text NOT NULL DEFAULT 'requested',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS change_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  server_id uuid NOT NULL,
  tool_name text NOT NULL,
  change_kind text NOT NULL,
  breaking boolean NOT NULL DEFAULT false,
  diff jsonb NOT NULL,
  requested_by text NOT NULL,
  approved_by text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS manifest_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  server_id uuid NOT NULL,
  version text NOT NULL,
  manifest jsonb NOT NULL,
  digest text NOT NULL,
  captured_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS shadow_mcp_findings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  endpoint text NOT NULL,
  discovered_by text NOT NULL,
  risk text NOT NULL,
  registered boolean NOT NULL DEFAULT false,
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now()
);
