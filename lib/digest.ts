/**
 * Deterministic, dependency-free content digest.
 *
 * FNV-1a over 128 bits, expanded with two independent offset bases. This is a
 * content fingerprint, not a security control: it is used for ETags, snapshot
 * ids and cache-busting where the same bytes must always produce the same
 * string in both the server and the browser. Anything that needs cryptographic
 * collision resistance uses `proofHash` in `lib/evidence.ts` instead.
 */
export function contentDigest(value: unknown): string {
  const input = typeof value === "string" ? value : JSON.stringify(value);
  const bases = [0x811c9dc5, 0x01000193, 0x9e3779b9, 0x85ebca6b];
  return bases
    .map((basis, index) => {
      let hash = basis;
      for (let i = 0; i < input.length; i += 1) {
        hash ^= input.charCodeAt(i) + index;
        hash = Math.imul(hash, 0x01000193) >>> 0;
      }
      return hash.toString(16).padStart(8, "0");
    })
    .join("");
}
