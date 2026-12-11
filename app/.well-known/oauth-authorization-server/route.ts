import { env } from "@/lib/env";

/**
 * RFC 8414 Authorization Server Metadata.
 *
 * DCR is intentionally absent: the 2026-07-28 profile uses Client ID Metadata
 * Documents (CIMD), so a client identifies itself with an HTTPS URL that serves
 * its own metadata rather than registering out of band.
 */
export function GET() {
  const base = env().NEXT_PUBLIC_URL;
  const body = {
    issuer: env().AUTH_SERVER_URL,
    authorization_endpoint: `${env().AUTH_SERVER_URL}/authorize`,
    token_endpoint: `${env().AUTH_SERVER_URL}/token`,
    revocation_endpoint: `${env().AUTH_SERVER_URL}/revoke`,
    introspection_endpoint: `${env().AUTH_SERVER_URL}/introspect`,
    jwks_uri: `${env().AUTH_SERVER_URL}/.well-known/jwks.json`,
    response_types_supported: ["code"],
    grant_types_supported: ["authorization_code", "refresh_token", "client_credentials"],
    token_endpoint_auth_methods_supported: ["private_key_jwt", "none"],
    code_challenge_methods_supported: ["S256"],
    scopes_supported: ["mcp:read", "compliance:read", "deploy:write"],
    client_id_metadata_document_supported: true,
    resource_indicators_supported: true,
    service_documentation: `${base}/protocol`,
    registration_endpoint: undefined,
  };

  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=3600",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

export function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}
