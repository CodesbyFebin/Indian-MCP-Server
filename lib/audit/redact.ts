import { redactPii } from "@/lib/compliance/redaction";

export function redactSensitiveData(value: unknown): unknown {
  if (typeof value === "string") {
    return redactPii(value).redacted;
  }
  if (Array.isArray(value)) {
    return value.map(redactSensitiveData);
  }
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, redactSensitiveData(v)]),
    );
  }
  return value;
}
