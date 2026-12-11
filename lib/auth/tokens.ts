import { createHmac, timingSafeEqual, randomUUID } from "node:crypto";

export interface McpTokenClaims {
  sub: string;
  tenantId: string;
  scopes: string[];
  /** Unix seconds. */
  exp: number;
  iat: number;
  jti: string;
  clientId: string;
}

export interface AuthInfo {
  token: string;
  clientId: string;
  scopes: string[];
  expiresAt?: number;
  extra?: Record<string, unknown>;
}

function secret(): string {
  const value = process.env.SESSION_SECRET;
  if (!value) throw new Error("Signing key has not been configured");
  return value;
}

function b64url(input: Buffer | string): string {
  return Buffer.from(input).toString("base64url");
}

function sign(payload: string, key: string): string {
  return createHmac("sha256", key).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

/**
 * Mints a signed, self-describing bearer token.
 *
 * Format: `mcps_<base64url(claims)>.<hmac>` — the same shape an OAuth
 * authorization server would issue as a JWT, without pulling a JWT library
 * into the request path. The signature is an HMAC over the encoded claims, so
 * a tampered scope list fails verification before any tool runs.
 */
export function mintMcpToken(input: {
  subject: string;
  tenantId: string;
  scopes: string[];
  clientId?: string;
  ttlSeconds?: number;
  /** Injected clock (ms since epoch) so a render path never reads the wall clock. */
  nowMs?: number;
  /** Injected token id, for callers that cannot use crypto randomness during render. */
  jti?: string;
}): { token: string; claims: McpTokenClaims } {
  const now = Math.floor((input.nowMs ?? Date.now()) / 1000);
  const claims: McpTokenClaims = {
    sub: input.subject,
    tenantId: input.tenantId,
    scopes: input.scopes,
    exp: now + (input.ttlSeconds ?? 3600),
    iat: now,
    jti: input.jti ?? randomUUID(),
    clientId: input.clientId ?? "https://mcpserver.in/console",
  };
  const payload = b64url(JSON.stringify(claims));
  const token = `mcps_${payload}.${sign(payload, secret())}`;
  return { token, claims };
}

export function verifyMcpToken(token: string): McpTokenClaims | null {
  if (!process.env.SESSION_SECRET) return null;
  if (!token.startsWith("mcps_")) return null;
  const body = token.slice(5);
  const dot = body.lastIndexOf(".");
  if (dot <= 0) return null;
  const payload = body.slice(0, dot);
  const signature = body.slice(dot + 1);
  if (!safeEqual(signature, sign(payload, secret()))) return null;
  let claims: McpTokenClaims;
  try {
    claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as McpTokenClaims;
  } catch {
    return null;
  }
  if (typeof claims.exp !== "number" || claims.exp * 1000 < Date.now()) return null;
  if (!Array.isArray(claims.scopes)) return null;
  return claims;
}

export function claimsToAuthInfo(token: string, claims: McpTokenClaims): AuthInfo {
  return {
    token,
    clientId: claims.clientId,
    scopes: claims.scopes,
    expiresAt: claims.exp,
    extra: { sub: claims.sub, tenantId: claims.tenantId, jti: claims.jti },
  };
}

/**
 * Accepts the demo read-only token from the environment, or any token this
 * deployment minted. Returns undefined on failure so `withMcpAuth` can answer
 * with an RFC 9728 challenge.
 */
export function verifyBearer(token: string | undefined): AuthInfo | undefined {
  if (!token) return undefined;
  const demo = process.env.MCP_DEMO_TOKEN;
  if (demo && safeEqual(token, demo)) {
    return {
      token,
      clientId: "demo",
      scopes: ["mcp:read", "compliance:read"],
      extra: { sub: "demo", tenantId: "11111111-1111-4111-8111-111111111111" },
    };
  }
  const claims = verifyMcpToken(token);
  return claims ? claimsToAuthInfo(token, claims) : undefined;
}

export function hasScope(info: AuthInfo | undefined, scope: string): boolean {
  if (!info) return false;
  return info.scopes.includes(scope) || info.scopes.includes("*");
}
