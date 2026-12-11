import { describe, expect, it } from "vitest";
import { redactSensitiveData } from "@/lib/audit/redact";

describe("recursive DPDP redaction", () => {
  it("redacts Aadhaar, PAN, and phone numbers inside nested objects", () => {
    const output = redactSensitiveData({
      aadhaar: "2345 6789 0123",
      pan: "ABCDE1234F",
      phones: ["+91 9876543210"],
    }) as { aadhaar: string; pan: string; phones: string[] };

    expect(output.aadhaar).not.toContain("2345");
    expect(output.pan).not.toContain("ABCDE1234F");
    expect(output.phones[0]).not.toContain("9876543210");
  });
});
