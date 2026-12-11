"use server";

import { z } from "zod";
import { tokeniseAadhaar } from "@/lib/features/kyc";
import { getSession } from "@/lib/auth/session";

export interface KycState {
  ok: boolean;
  message: string;
  tokenRef?: string;
  aadhaarHash?: string;
  saltVersion?: number;
  expiresAt?: string;
  last4?: string;
  fallback?: string;
}

/**
 * Tokenises an Aadhaar number server-side. The raw number never leaves this
 * action: only the HMAC hash, a token reference and the last four digits are
 * returned to the browser.
 */
export async function tokeniseKyc(_prev: KycState, formData: FormData): Promise<KycState> {
  const session = await getSession();
  if (!session) return { ok: false, message: "Sign in first." };

  const parsed = z
    .object({
      aadhaar: z.string().min(12).max(20),
      purpose: z.string().min(3).max(64),
    })
    .safeParse({
      aadhaar: formData.get("aadhaar"),
      purpose: formData.get("purpose"),
    });

  if (!parsed.success) {
    return { ok: false, message: "Enter a 12-digit Aadhaar number and a purpose." };
  }

  const result = tokeniseAadhaar({
    aadhaar: parsed.data.aadhaar,
    tenantId: session.tenantId,
    purpose: parsed.data.purpose,
    ttlMinutes: 30,
  });

  if (!result.ok) {
    return {
      ok: false,
      message: result.reason ?? "Tokenisation failed",
      fallback: result.fallback,
    };
  }

  return {
    ok: true,
    message: "Tokenised. The raw number was discarded inside the action — only the hash and last four digits exist now.",
    tokenRef: result.tokenRef,
    aadhaarHash: result.aadhaarHash,
    saltVersion: result.saltVersion,
    expiresAt: result.expiresAt,
    last4: result.last4,
  };
}
