import { NextResponse } from "next/server";
import { siteUrl } from "@/lib/env";
import { errorsCatalog } from "@/lib/ovse/verification.mjs";

export async function GET(): Promise<NextResponse> {
  const base = siteUrl();
  return NextResponse.json(
    {
      codes: {
        ...errorsCatalog.codes,
        UNAUTHENTICATED: {
          httpStatus: 401,
          summary: "Missing or invalid bearer token or session cookie.",
          remediation: "Authenticate via OAuth 2.0 (RFC 9728) or sign in to the control plane.",
          markdown_url: `${base}/llms.mdx/docs/protocol/content.md`,
        },
        INSUFFICIENT_SCOPE: {
          httpStatus: 403,
          summary: "Token lacks required MCP scope (e.g. mcp:read, compliance:read).",
          remediation: "Request a token with the required scope from AUTH_SERVER_URL.",
          markdown_url: `${base}/llms.mdx/docs/protocol/content.md`,
        },
        RATE_LIMITED: {
          httpStatus: 429,
          summary: "Upstash sliding-window rate limit exceeded.",
          remediation: "Respect Retry-After header and back off exponentially.",
          markdown_url: `${base}/llms.mdx/docs/protocol/content.md`,
        },
      },
      chain_errors: errorsCatalog.chain_errors,
      compliance_errors: {
        UNAVAILABLE_FOR_LEGAL_REASONS: {
          httpStatus: 451,
          summary: "Requested region is outside the Indian residency boundary (asia-south1 / asia-south2).",
          remediation: "Route requests to asia-south1 or set TENANT_REGION=IN.",
          markdown_url: `${base}/llms.mdx/docs/dpdp/content.md`,
        },
        RBI_PREFLIGHT_FAILED: {
          httpStatus: 422,
          summary: "Server configuration failed MFA, 15-minute session timeout, TLS, or audit checks.",
          remediation: "Enable MFA, set idle timeout <= 15 minutes, and enforce TLS 1.2+.",
          markdown_url: `${base}/llms.mdx/docs/rbi-cyber/content.md`,
        },
      },
    },
    { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
  );
}
