import { createHash } from "node:crypto";

/**
 * Deterministic proof hash for an evidence record.
 *
 * The canonical form is the claim + source URL + verifier, normalised so that
 * whitespace churn in the source document does not change the hash. Every
 * evidence row carries one; the ledger is append-only, so a hash mismatch is
 * the signal that a claim was edited in place.
 */
export function proofHash(
  claim: string,
  sourceUrl: string,
  verifiedBy = "ledger-bot@mcpserver.in",
): string {
  const canonical = [claim.trim().replace(/\s+/g, " "), sourceUrl.trim(), verifiedBy]
    .join("\u0000")
    .toLowerCase();
  return `sha256:${createHash("sha256").update(canonical).digest("hex")}`;
}

export function shortHash(hash: string, take = 12): string {
  const body = hash.startsWith("sha256:") ? hash.slice(7) : hash;
  return body.slice(0, take);
}

export { contentDigest } from "@/lib/digest";
