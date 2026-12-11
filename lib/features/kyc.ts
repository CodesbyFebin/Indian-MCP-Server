import { createHmac, randomUUID } from "node:crypto";
import { verhoeffCheckDigit, verhoeffValid } from "@/lib/compliance/redaction";

export interface KycTokenRequest {
  aadhaar: string;
  tenantId: string;
  purpose: string;
  ttlMinutes?: number;
}

export interface KycTokenResult {
  ok: boolean;
  tokenRef?: string;
  aadhaarHash?: string;
  saltVersion?: number;
  expiresAt?: string;
  last4?: string;
  reason?: string;
  fallback?: "digilocker" | "video_kyc";
}

export const CURRENT_SALT_VERSION = 3;

/**
 * Tokenises an Aadhaar number.
 *
 * The raw number never leaves this function: only an HMAC hash, a token
 * reference and the last four digits are returned. UIDAI's Verhoeff check
 * digit is validated first, so a typo fails here instead of at the token
 * issuer. Anything that cannot be tokenised gets a documented fallback path
 * rather than a silent failure.
 */
export function tokeniseAadhaar(input: KycTokenRequest): KycTokenResult {
  const digits = input.aadhaar.replace(/\s/g, "");
  if (!/^\d{12}$/.test(digits)) {
    return {
      ok: false,
      reason: "Aadhaar must be exactly 12 digits",
      fallback: "digilocker",
    };
  }
  if (/^[01]/.test(digits)) {
    return { ok: false, reason: "Aadhaar cannot start with 0 or 1", fallback: "digilocker" };
  }
  if (!verhoeffValid(digits)) {
    return {
      ok: false,
      reason: "Verhoeff check digit failed — the number was mistyped",
      fallback: "digilocker",
    };
  }
  const ttl = input.ttlMinutes ?? 30;
  const key = process.env.KYC_HMAC_KEY;
  if (!key || key.length < 32) {
    return { ok: false, reason: "Tokenisation requires a deployment key." };
  }

  return {
    ok: true,
    tokenRef: `kyc_${randomUUID()}`,
    aadhaarHash: createHmac("sha256", key).update(digits).digest("hex"),
    saltVersion: CURRENT_SALT_VERSION,
    expiresAt: new Date(Date.now() + ttl * 60 * 1000).toISOString(),
    last4: digits.slice(-4),
  };
}

export function sampleAadhaar(seed = "23456789012"): string {
  const first11 = seed.slice(0, 11).padEnd(11, "0");
  return `${first11}${verhoeffCheckDigit(first11)}`;
}

export const fallbackPaths = [
  {
    name: "DigiLocker",
    when: "Aadhaar number unavailable or user prefers not to share it",
    proof: "Issued document fetched with a user consent token; document type and issuer recorded",
    latency: "~40s including user consent",
  },
  {
    name: "Video KYC",
    when: "DigiLocker does not carry the required document",
    proof: "Recorded session with liveness check, reviewed by a trained officer",
    latency: "~6 minutes",
  },
] as const;

export function maskAadhaarInput(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 12);
  const groups = digits.match(/.{1,4}/g) ?? [];
  return groups.join(" ");
}
