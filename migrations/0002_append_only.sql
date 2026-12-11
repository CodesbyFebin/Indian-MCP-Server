-- 0002_append_only.sql — the trust moat
--
-- The evidence ledger and the audit log are append-only at the *database* level.
-- Application discipline is not enough: a migration or a well-meaning "typo fix"
-- would otherwise be able to rewrite history. Revoking UPDATE and DELETE from the
-- application role makes that impossible without a superuser.
--
-- Replace `app_role` with the role your application connects as, then apply:
--   psql "$DATABASE_URL" -f migrations/0002_append_only.sql

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_role') THEN
    REVOKE UPDATE, DELETE ON evidence FROM app_role;
    REVOKE UPDATE, DELETE ON audit_log FROM app_role;
    REVOKE TRUNCATE ON evidence FROM app_role;
    REVOKE TRUNCATE ON audit_log FROM app_role;
  ELSE
    RAISE NOTICE 'role app_role not found — create it and re-run this migration';
  END IF;
END $$;

-- A trigger is the belt to the grant's braces: even a role that somehow holds
-- UPDATE cannot mutate a row, and the attempt is recorded in the message.
CREATE OR REPLACE FUNCTION forbid_mutation() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'append-only table: % cannot be % (a correction is a new row)', TG_TABLE_NAME, TG_OP
    USING ERRCODE = 'restrict_violation';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS evidence_append_only ON evidence;
CREATE TRIGGER evidence_append_only
  BEFORE UPDATE OR DELETE ON evidence
  FOR EACH ROW EXECUTE FUNCTION forbid_mutation();

DROP TRIGGER IF EXISTS audit_append_only ON audit_log;
CREATE TRIGGER audit_append_only
  BEFORE UPDATE OR DELETE ON audit_log
  FOR EACH ROW EXECUTE FUNCTION forbid_mutation();

-- Retention: audit rows are kept for at least a year (RBI cyber framework);
-- evidence rows carry no personal data and are kept permanently.
COMMENT ON TABLE evidence IS 'Append-only evidence ledger. UPDATE and DELETE revoked; corrections are new rows.';
COMMENT ON TABLE audit_log IS 'Append-only tool-call audit. Values are redacted before insert.';
