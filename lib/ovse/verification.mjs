import { createHash, createPublicKey, verify } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

import fixture from "./fixture.json" with { type: "json" };
import content from "./content.json" with { type: "json" };
const publicKey = createPublicKey(fixture.publicKey);
const toolName = "verify_synthetic_ovse";
const toolDescription = "Checks the detached Ed25519 signature for a fixed built-in synthetic sample. Accepts a sample selector only.";
const inputSchema = z.strictObject({ sample: z.enum(["signed", "altered"]) });
export const readsCatalog = {
  reads: [{ name: toolName, summary: toolDescription, parameters: z.toJSONSchema(inputSchema), markdown_url: "/llms.mdx/docs/ovse/content.md" }],
};
export const intentsCatalog = { intents: [] };
const docs = "/llms.mdx/docs/ovse/content.md";
export const errorsCatalog = {
  codes: {
    "-32601": { name: "METHOD_NOT_FOUND", remediation: "Discover the server methods and tools before issuing a call.", markdown_url: docs },
    "-32602": { name: "INVALID_PARAMS", remediation: "Send only the signed or altered sample selector.", markdown_url: docs },
    "403": { name: "ORIGIN_OR_HOST_FORBIDDEN", remediation: "Connect using the configured site origin or loopback address.", markdown_url: docs },
    "413": { name: "REQUEST_TOO_LARGE", remediation: "Send a small MCP JSON-RPC message containing just the sample selector.", markdown_url: docs },
  },
  chain_errors: {},
};



export function createVerificationServer() {
  const server = new McpServer({ name: "mcpserver-in-ovse", version: "1.0.0" }, {
    capabilities: { tools: {}, resources: {} },
  });
  server.registerTool(toolName, {
    title: "Verify built-in OVSE teaching sample",
    description: toolDescription,
    inputSchema,
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  }, async ({ sample }) => {
    const data = Buffer.from(fixture.samples[sample], "utf8");
    const result = {
      sample,
      algorithm: "Ed25519",
      signatureValid: verify(null, data, publicKey, Buffer.from(fixture.signature, "base64")),
      sha256: createHash("sha256").update(data).digest("hex"),
    };
    return { structuredContent: result, content: [{ type: "text", text: JSON.stringify(result) }] };
  });
  for (const [name, file] of [["OVSE verification", "ovse.md"], ["STDIO Workspace", "stdio-workspace.md"]]) {
    const uri = "mcpserver://docs/" + file;
    server.registerResource(file, uri, { title: name, mimeType: "text/markdown" }, async () => ({
      contents: [{ uri, mimeType: "text/markdown", text: content[file] }],
    }));
  }
  for (const [name, value] of [["reads", readsCatalog], ["intents", intentsCatalog], ["errors", errorsCatalog]]) {
    const uri = "mcpserver://catalog/" + name + ".json";
    server.registerResource(name + "-catalog", uri, { mimeType: "application/json" }, async () => ({
      contents: [{ uri, mimeType: "application/json", text: JSON.stringify(value) }],
    }));
  }
  return server;
}
