"use server";

import { z } from "zod";
import { getSession } from "@/lib/auth/session";
import { mintMcpToken } from "@/lib/auth/tokens";

export interface TokenState {
  ok: boolean;
  message: string;
  token?: string;
  scopes?: string[];
  expiresAt?: string;
}

/**
 * Mints a signed bearer token for the MCP endpoint.
 *
 * Scopes are chosen explicitly: compliance:read is never granted by default,
 * because a read-only integration that quietly gains access to tenant
 * compliance data is exactly the over-permissioning the challenge flow exists
 * to prevent.
 */
export async function mintToken(_prev: TokenState, formData: FormData): Promise<TokenState> {
  const session = await getSession();
  if (!session) return { ok: false, message: "Sign in to mint a token." };

  const parsed = z
    .object({
      scopes: z.array(z.enum(["mcp:read", "compliance:read", "deploy:write"])).min(1),
      ttlHours: z.coerce.number().int().min(1).max(720),
      label: z.string().min(2).max(48),
    })
    .safeParse({
      scopes: formData.getAll("scopes").map(String),
      ttlHours: formData.get("ttlHours"),
      label: formData.get("label"),
    });

  if (!parsed.success) {
    return { ok: false, message: "Pick at least one scope and a lifetime between 1 and 720 hours." };
  }

  const { token, claims } = mintMcpToken({
    subject: session.email,
    tenantId: session.tenantId,
    scopes: parsed.data.scopes,
    clientId: `https://mcpserver.in/console#${parsed.data.label}`,
    ttlSeconds: parsed.data.ttlHours * 3600,
  });

  return {
    ok: true,
    message: `Token minted for ${parsed.data.label}. It is shown once — store it in your secret manager, not in a repository.`,
    token,
    scopes: claims.scopes,
    expiresAt: new Date(claims.exp * 1000).toISOString(),
  };
}
