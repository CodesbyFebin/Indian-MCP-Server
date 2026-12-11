export type PiiKind =
  | "aadhaar"
  | "pan"
  | "phone"
  | "email"
  | "upi_vpa"
  | "card"
  | "account";

export interface PiiFinding {
  kind: PiiKind;
  /** Masked preview, safe to render and to log. */
  masked: string;
  start: number;
  end: number;
}

export interface RedactionResult {
  text: string;
  findings: PiiFinding[];
  redacted: boolean;
}

const VERHOEFF_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];

const VERHOEFF_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

/**
 * Multiplicative inverse table for the dihedral group D5. The check digit is
 * the inverse of the running permutation value, not `10 - c`: for the rotation
 * elements those differ (the inverse of 1 is 4, not 9), and getting it wrong
 * makes every generated number fail its own validation.
 */
const VERHOEFF_INV = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9];

/**
 * Verhoeff checksum, the check digit UIDAI uses for Aadhaar numbers.
 * Validating it is what keeps a random 12-digit order id from being
 * misclassified as an Aadhaar number and redacted.
 */
export function verhoeffValid(digits: string): boolean {
  if (!/^\d{12}$/.test(digits)) return false;
  let c = 0;
  const reversed = digits.split("").reverse();
  for (let i = 0; i < reversed.length; i += 1) {
    c = VERHOEFF_D[c][VERHOEFF_P[i % 8][Number(reversed[i])]];
  }
  return c === 0;
}

/** Aadhaar check digit for the first 11 digits — used by fixtures and tests. */
export function verhoeffCheckDigit(first11: string): number {
  let c = 0;
  const reversed = first11.split("").reverse();
  for (let i = 0; i < reversed.length; i += 1) {
    c = VERHOEFF_D[c][VERHOEFF_P[(i + 1) % 8][Number(reversed[i])]];
  }
  return VERHOEFF_INV[c];
}

export function luhnValid(digits: string): boolean {
  const clean = digits.replace(/\D/g, "");
  if (clean.length < 13 || clean.length > 19) return false;
  let sum = 0;
  let double = false;
  for (let i = clean.length - 1; i >= 0; i -= 1) {
    let d = Number(clean[i]);
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

function mask(kind: PiiKind, raw: string): string {
  const digits = raw.replace(/\D/g, "");
  switch (kind) {
    case "aadhaar":
      return `XXXX XXXX ${digits.slice(-4)}`;
    case "pan":
      return `${raw.slice(0, 2)}XXXXX${raw.slice(-2)}`;
    case "phone":
      return `+91 XXXXX ${digits.slice(-4)}`;
    case "email": {
      const [user, domain] = raw.split("@");
      return `${user.slice(0, 1)}***@${domain ?? "***"}`;
    }
    case "upi_vpa": {
      const [user, handle] = raw.split("@");
      return `${user.slice(0, 1)}***@${handle ?? "***"}`;
    }
    case "card":
      return `XXXX XXXX XXXX ${digits.slice(-4)}`;
    case "account":
      return `XXXXXXXX${digits.slice(-4)}`;
  }
}

const PATTERNS: { kind: PiiKind; re: RegExp; validate?: (v: string) => boolean }[] = [
  { kind: "email", re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g },
  { kind: "pan", re: /\b[A-Z]{5}[0-9]{4}[A-Z]\b/g },
  { kind: "upi_vpa", re: /\b[a-zA-Z0-9._-]{2,}@(?:okhdfcbank|okicici|oksbi|okaxis|okaxisbank|ybl|paytm|upi|apl|axl|ibl|airtel|jupiteraxis)\b/gi },
  { kind: "aadhaar", re: /\b\d{4}\s?\d{4}\s?\d{4}\b/g, validate: (v) => verhoeffValid(v.replace(/\s/g, "")) },
  { kind: "card", re: /\b(?:\d[ -]?){13,19}\b/g, validate: (v) => luhnValid(v) },
  { kind: "phone", re: /(?:\+91[-\s]?)?\b[6-9]\d{9}\b/g },
  { kind: "account", re: /\b\d{11,17}\b/g },
];

/**
 * Edge redaction pass for tool arguments and tool results.
 *
 * Runs before anything is written to the audit log or handed to a model.
 * Ordering matters: card and Aadhaar patterns are checked before the generic
 * account-number rule, otherwise a 16-digit card would be masked as an account.
 */
export function redactPii(input: string): RedactionResult {
  let text = input;
  const findings: PiiFinding[] = [];
  const claimed: [number, number][] = [];

  for (const pattern of PATTERNS) {
    text = text.replace(pattern.re, (match, offset: number) => {
      if (pattern.validate && !pattern.validate(match)) return match;
      const start = offset;
      const end = offset + match.length;
      const overlaps = claimed.some(([s, e]) => start < e && end > s);
      if (overlaps) return match;
      claimed.push([start, end]);
      const masked = mask(pattern.kind, match);
      findings.push({ kind: pattern.kind, masked, start, end });
      return masked;
    });
  }

  return { text, findings, redacted: findings.length > 0 };
}

export function redactObject(value: unknown): { value: unknown; findings: PiiFinding[] } {
  const findings: PiiFinding[] = [];
  const walk = (node: unknown): unknown => {
    if (typeof node === "string") {
      const result = redactPii(node);
      findings.push(...result.findings);
      return result.text;
    }
    if (Array.isArray(node)) return node.map(walk);
    if (node && typeof node === "object") {
      const out: Record<string, unknown> = {};
      for (const [key, v] of Object.entries(node as Record<string, unknown>)) {
        out[key] = walk(v);
      }
      return out;
    }
    return node;
  };
  return { value: walk(value), findings };
}

export const redactionPolicy = {
  name: "DPDP edge redaction",
  version: "1.4.0",
  classes: ["aadhaar", "pan", "phone", "email", "upi_vpa", "card", "account"],
  checksum: "Verhoeff for Aadhaar, Luhn for cards",
  position: "before model context, before audit write",
} as const;
