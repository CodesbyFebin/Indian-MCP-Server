import { describe, expect, it } from "vitest";
import { runRbiPreflight } from "@/lib/security/rbi-preflight";

describe("RBI Cyber Framework pre-flight", () => {
  it("passes when all controls and India residency are satisfied", () => {
    const result = runRbiPreflight({
      mfaEnabled: true,
      sessionTimeoutMinutes: 15,
      auditLoggingEnabled: true,
      tlsEnforced: true,
      region: "asia-south1",
    });
    expect(result.passed).toBe(true);
    expect(result.violations).toHaveLength(0);
  });

  it("flags foreign region, missing MFA, and excessive timeout", () => {
    const result = runRbiPreflight({
      mfaEnabled: false,
      sessionTimeoutMinutes: 30,
      auditLoggingEnabled: true,
      tlsEnforced: true,
      region: "us-east-1",
    });
    expect(result.passed).toBe(false);
    expect(result.violations).toHaveLength(3);
  });
});
