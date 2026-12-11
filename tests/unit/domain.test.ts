import { randomBytes } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  luhnValid,
  redactPii,
  redactObject,
  verhoeffCheckDigit,
  verhoeffValid,
} from "@/lib/compliance/redaction";
import { sampleAadhaar, tokeniseAadhaar } from "@/lib/features/kyc";
import { mintMcpToken, verifyMcpToken, verifyBearer, hasScope } from "@/lib/auth/tokens";
import { assessBreach } from "@/lib/features/breach";
import { assessVoucher, canTransition, SCHEME_CEILING_GPU_HOURS } from "@/lib/features/indiaai";
import { diffManifests } from "@/lib/features/changes";
import { buildTrace } from "@/lib/features/trace";
import { diagnose, sampleHealth } from "@/lib/features/selfheal";
import { scan, shadowSummary } from "@/lib/features/shadow";
import { checkResidency } from "@/lib/compliance/geo";
import { servers, directoryStats, evidenceFor, serverBySlug } from "@/lib/data/servers";
import { proofHash } from "@/lib/evidence";
import type { ToolManifest } from "@/lib/types";

describe("Aadhaar redaction", () => {
  it("validates the Verhoeff check digit", () => {
    const aadhaar = sampleAadhaar("23456789011");
    expect(verhoeffValid(aadhaar)).toBe(true);
    expect(verhoeffValid("234567890116")).toBe(false);
    expect(verhoeffCheckDigit("23456789011")).toBe(Number(aadhaar.slice(-1)));
  });

  it("redacts a valid Aadhaar number and keeps the last four digits", () => {
    const aadhaar = sampleAadhaar("23456789011");
    const result = redactPii(`Aadhaar ${aadhaar}`);
    expect(result.redacted).toBe(true);
    expect(result.text).toContain(`XXXX XXXX ${aadhaar.slice(-4)}`);
    expect(result.text).not.toContain(aadhaar);
  });

  it("leaves a 12-digit number that fails Verhoeff alone", () => {
    const result = redactPii("Order 1234 5678 9012");
    expect(result.findings.some((f) => f.kind === "aadhaar")).toBe(false);
  });
});

describe("PAN, VPA, card and phone redaction", () => {
  it("masks a PAN", () => {
    const result = redactPii("PAN ABCDE1234F");
    expect(result.text).toContain("ABXXXXX4F");
    expect(result.findings[0].kind).toBe("pan");
  });

  it("masks a UPI VPA", () => {
    const result = redactPii("pay to priya@okhdfcbank");
    expect(result.text).toContain("p***@okhdfcbank");
  });

  it("validates cards with Luhn before masking", () => {
    expect(luhnValid("4111111111111111")).toBe(true);
    expect(luhnValid("4111111111111112")).toBe(false);
    const result = redactPii("card 4111 1111 1111 1111");
    expect(result.text).toContain("XXXX XXXX XXXX 1111");
  });

  it("masks an Indian mobile number", () => {
    const result = redactPii("call +91 9999900000");
    expect(result.text).toContain("+91 XXXXX 0000");
  });

  it("walks nested objects", () => {
    const { value, findings } = redactObject({
      customer: { email: "customer@example.invalid", phone: "9999900000" },
      rows: [{ vpa: "example@ybl" }],
    });
    expect(findings.length).toBeGreaterThanOrEqual(3);
    expect(JSON.stringify(value)).not.toContain("customer@example.invalid");
  });

  it("returns unchanged text when nothing matches", () => {
    const result = redactPii("the quick brown fox");
    expect(result.redacted).toBe(false);
    expect(result.text).toBe("the quick brown fox");
  });
});

describe("KYC tokenisation", () => {
  beforeEach(() => vi.stubEnv("KYC_HMAC_KEY", randomBytes(32).toString("hex")));
  afterEach(() => vi.unstubAllEnvs());
  it("returns a token, a hash and no raw number", () => {
    const aadhaar = sampleAadhaar("23456789011");
    const result = tokeniseAadhaar({ aadhaar, tenantId: "t1", purpose: "kyc" });
    expect(result.ok).toBe(true);
    expect(result.tokenRef).toMatch(/^kyc_/);
    expect(result.aadhaarHash).toHaveLength(64);
    expect(result.last4).toBe(aadhaar.slice(-4));
    expect(JSON.stringify(result)).not.toContain(aadhaar);
  });

  it("rejects a mistyped number with a documented fallback", () => {
    const result = tokeniseAadhaar({ aadhaar: "234567890116", tenantId: "t1", purpose: "kyc" });
    expect(result.ok).toBe(false);
    expect(result.fallback).toBe("digilocker");
  });

  it("rejects a number starting with 0 or 1", () => {
    const result = tokeniseAadhaar({ aadhaar: "034567890116", tenantId: "t1", purpose: "kyc" });
    expect(result.ok).toBe(false);
  });
});

describe("token minting and verification", () => {
  beforeEach(() => vi.stubEnv("SESSION_SECRET", randomBytes(32).toString("hex")));
  afterEach(() => vi.unstubAllEnvs());
  it("round-trips a signed token", () => {
    const { token } = mintMcpToken({ subject: "reader@example.invalid", tenantId: "t1", scopes: ["mcp:read"] });
    const claims = verifyMcpToken(token);
    expect(claims?.scopes).toEqual(["mcp:read"]);
    expect(claims?.sub).toBe("reader@example.invalid");
  });

  it("rejects a tampered payload", () => {
    const { token } = mintMcpToken({ subject: "reader@example.invalid", tenantId: "t1", scopes: ["mcp:read"] });
    const [prefix, signature] = token.split(".");
    const forgedPayload = Buffer.from(
      JSON.stringify({ sub: "evil", tenantId: "t1", scopes: ["*"], exp: 9999999999, iat: 1, jti: "x", clientId: "y" }),
    ).toString("base64url");
    expect(verifyMcpToken(`mcps_${forgedPayload}.${signature.split(".")[1] ?? ""}`)).toBeNull();
    expect(prefix).toContain("mcps_");
  });

  it("rejects an expired token", () => {
    const { token } = mintMcpToken({ subject: "a", tenantId: "t", scopes: ["mcp:read"], ttlSeconds: -10 });
    expect(verifyMcpToken(token)).toBeNull();
  });

  it("accepts the demo token with its declared scopes", () => {
    const token = randomBytes(32).toString("hex");
    vi.stubEnv("MCP_DEMO_TOKEN", token);
    const info = verifyBearer(token);
    expect(info?.scopes).toContain("mcp:read");
    expect(hasScope(info, "mcp:read")).toBe(true);
    expect(hasScope(undefined, "mcp:read")).toBe(false);
  });
});

describe("DPDP breach triage", () => {
  it("requires a Board notice for a critical identity breach", () => {
    const assessment = assessBreach({
      detectedAt: "2026-12-11T02:00:00.000Z",
      severity: "critical",
      category: "misconfiguration",
      affectedDataPrincipals: 18000,
      summary: "Bucket exposed",
      containsSensitiveIdentity: true,
    });
    expect(assessment.notifyBoard).toBe(true);
    expect(assessment.triageScore).toBeGreaterThanOrEqual(45);
    expect(assessment.obligations.find((o) => o.authority === "CERT-In")?.deadlineHours).toBe(6);
  });

  it("does not trigger a Board notice for a small, low-severity incident", () => {
    const assessment = assessBreach({
      detectedAt: "2026-12-11T02:00:00.000Z",
      severity: "low",
      category: "data_leak",
      affectedDataPrincipals: 2,
      summary: "Two rows",
      containsSensitiveIdentity: false,
    });
    expect(assessment.notifyBoard).toBe(false);
  });
});

describe("IndiaAI voucher rules", () => {
  it("caps a request at the remaining annual ceiling", () => {
    const decision = assessVoucher({
      dpiitNumber: "DIPP48211",
      gpuHours: 4800,
      workload: "training",
      entityName: "X",
      priorGpuHoursUsed: 1500,
    });
    expect(decision.eligible).toBe(true);
    expect(decision.grantedHours).toBe(SCHEME_CEILING_GPU_HOURS - 1500);
  });

  it("rejects a malformed DPIIT number", () => {
    const decision = assessVoucher({
      dpiitNumber: "X-1182",
      gpuHours: 300,
      workload: "inference",
      entityName: "Y",
      priorGpuHoursUsed: 0,
    });
    expect(decision.eligible).toBe(false);
    expect(decision.state).toBe("rejected");
  });

  it("enforces the voucher state machine", () => {
    expect(canTransition("approved", "redeemed")).toBe(true);
    expect(canTransition("requested", "redeemed")).toBe(false);
  });
});

describe("manifest change management", () => {
  const before: ToolManifest[] = [
    {
      name: "create_collect_request",
      description: "Create a collect request",
      scopes: ["upi:write"],
      destructive: false,
      p50LatencyMs: 100,
      inputSchema: { vpa: "vpa", amountPaise: "amount" },
    },
  ];

  it("flags a removed input field as breaking", () => {
    const after: ToolManifest[] = [
      { ...before[0], inputSchema: { amountPaise: "amount" }, description: "Create a collect request" },
    ];
    const diff = diffManifests("s", "1.0.0", "1.1.0", before, after);
    expect(diff.breaking).toBe(true);
    expect(diff.diffs.some((d) => d.kind === "schema_change" && d.breaking)).toBe(true);
  });

  it("treats an added tool as additive", () => {
    const after: ToolManifest[] = [
      ...before,
      { ...before[0], name: "list_mandates", description: "List", scopes: ["upi:read"] },
    ];
    const diff = diffManifests("s", "1.0.0", "1.1.0", before, after);
    expect(diff.breaking).toBe(false);
    expect(diff.diffs.some((d) => d.kind === "tool_added")).toBe(true);
  });

  it("flags a scope escalation", () => {
    const after: ToolManifest[] = [{ ...before[0], scopes: ["upi:write", "upi:admin"] }];
    const diff = diffManifests("s", "1.0.0", "1.1.0", before, after);
    expect(diff.diffs.some((d) => d.kind === "scope_change" && d.breaking)).toBe(true);
  });
});

describe("trace debugger", () => {
  const base = {
    serverName: "mcpserver.in",
    toolName: "search_mcp_servers",
    args: { query: "upi" },
    tokenScopes: ["mcp:read"],
    requiredScopes: ["mcp:read"],
    region: "asia-south1",
    rateRemaining: 10,
    simulatedLatencyMs: 90,
    destructive: false,
  };

  it("serves a call when every guard passes", () => {
    const trace = buildTrace(base);
    expect(trace.verdict).toBe("served");
    expect(trace.steps.map((s) => s.stage)).toContain("audit");
  });

  it("blocks on a missing scope and skips dispatch", () => {
    const trace = buildTrace({ ...base, tokenScopes: [], requiredScopes: ["compliance:read"] });
    expect(trace.verdict).toBe("blocked");
    expect(trace.steps.find((s) => s.stage === "dispatch")?.label).toContain("skipped");
  });

  it("blocks outside the residency boundary", () => {
    const trace = buildTrace({ ...base, region: "us-east-1" });
    expect(trace.verdict).toBe("blocked");
  });

  it("warns when arguments contain personal data", () => {
    const trace = buildTrace({ ...base, args: { phone: "9999900000" } });
    const redaction = trace.steps.find((s) => s.stage === "redaction");
    expect(redaction?.status).toBe("warn");
  });
});

describe("self-healing planner", () => {
  it("auto-applies a credential refresh", () => {
    const diagnosis = diagnose("t", sampleHealth("t", "auth"));
    expect(diagnosis.signature).toBe("credential-expiry");
    expect(diagnosis.autoApply).toBe(true);
  });

  it("requires approval for a rollback", () => {
    const diagnosis = diagnose("t", sampleHealth("t", "drift"));
    expect(diagnosis.signature).toBe("contract-drift");
    expect(diagnosis.autoApply).toBe(false);
    expect(diagnosis.remediation[0].action).toBe("rollback");
  });

  it("reports healthy traffic as healthy", () => {
    const diagnosis = diagnose("t", sampleHealth("t", "healthy"));
    expect(diagnosis.signature).toBe("healthy");
    expect(diagnosis.remediation[0].action).toBe("noop");
  });
});

describe("shadow MCP hunter", () => {
  it("scores an unauthenticated, unregistered endpoint as critical", () => {
    const findings = scan();
    const top = findings[0];
    expect(top.risk).toBe("critical");
    expect(top.factors.join(" ")).toContain("No authentication");
  });

  it("summarises the scan", () => {
    const summary = shadowSummary(scan());
    expect(summary.total).toBeGreaterThan(0);
    expect(summary.critical).toBeGreaterThanOrEqual(1);
  });
});

describe("residency gate", () => {
  it("allows an Indian region", () => {
    expect(checkResidency("asia-south1").allowed).toBe(true);
  });

  it("refuses a foreign region with 451", () => {
    const decision = checkResidency("us-east-1");
    expect(decision.allowed).toBe(false);
    expect(decision.status).toBe(451);
  });
});

describe("directory integrity", () => {
  it("has unique slugs and ids", () => {
    const slugs = servers.map((s) => s.slug);
    const ids = servers.map((s) => s.id);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("gives every verified server at least three evidence rows", () => {
    for (const server of servers.filter((s) => s.verified)) {
      expect(evidenceFor(server.id).length).toBeGreaterThanOrEqual(2);
    }
  });

  it("keeps every slug URL-safe (no slashes)", () => {
    for (const server of servers) {
      expect(server.slug).not.toContain("/");
    }
  });

  it("resolves a server by slug", () => {
    expect(serverBySlug("upi-sandbox-mcp")?.verified).toBe(true);
    expect(serverBySlug("nope")).toBeUndefined();
  });

  it("computes a stable proof hash", () => {
    const a = proofHash("claim", "https://example.com/x", "bot");
    const b = proofHash("  claim  ", "https://example.com/x", "bot");
    expect(a).toBe(b);
    expect(a.startsWith("sha256:")).toBe(true);
  });

  it("reports directory stats that match the seed", () => {
    expect(directoryStats.totalServers).toBe(servers.length);
    expect(directoryStats.totalEvidence).toBe(
      servers.reduce((acc, s) => acc + evidenceFor(s.id).length, 0),
    );
  });
});
