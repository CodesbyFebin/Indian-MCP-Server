import { generateProtectedResourceMetadata, metadataCorsOptionsRequestHandler } from "mcp-handler";
import { env } from "@/lib/env";

/**
 * RFC 9728 Protected Resource Metadata.
 *
 * Names the resource identifier, the authorization server that issues tokens for
 * it, and the scopes this endpoint understands. A client that hits a 401 reads
 * this document to discover where to authorize — without it, the challenge is
 * unactionable and the client gives up.
 */
const config = env();

export function GET() {
  const metadata = generateProtectedResourceMetadata({
    authServerUrls: [config.AUTH_SERVER_URL],
    resourceUrl: `${config.NEXT_PUBLIC_URL}/api/mcp`,
    additionalMetadata: {
      scopes_supported: ["mcp:read", "compliance:read", "deploy:write"],
      bearer_methods_supported: ["header"],
      resource_documentation: `${config.NEXT_PUBLIC_URL}/protocol`,
      resource_name: "mcpserver.in MCP endpoint",
    },
  });

  return new Response(JSON.stringify(metadata, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=3600",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

export const OPTIONS = metadataCorsOptionsRequestHandler();
