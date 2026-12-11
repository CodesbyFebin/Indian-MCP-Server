import { createMcpHandler } from "@modelcontextprotocol/server";
import { createVerificationServer } from "@/lib/ovse/verification.mjs";
import { siteUrl } from "@/lib/env";

const handler = createMcpHandler(createVerificationServer);
const requestLimit = 8192;
const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

function deny(status: number, message: string) {
  return Response.json({ error: message }, { status, headers });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(siteUrl()).origin) {
    // Local clients may use loopback during development. Hosted origins must match the configured site.
    const host = request.headers.get("host") ?? "";
    const loopback = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::[0-9]+)?$/.test(host);
    if (!loopback || (origin !== `http://${host}` && origin !== `https://${host}`)) {
      return deny(403, "Origin is not allowed.");
    }
  }

  if (Number(request.headers.get("content-length")) > requestLimit) return deny(413, "MCP request is too large.");
  const reader = request.body?.getReader();
  if (!reader) return deny(400, "MCP request body is required.");
  const body = new Uint8Array(requestLimit);
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (length + value.length > requestLimit) {
        await reader.cancel().catch(() => {});
        return deny(413, "MCP request is too large.");
      }
      body.set(value, length);
      length += value.length;
    }
  } finally {
    reader.releaseLock();
  }

  const result = await handler.fetch(new Request(request.url, {
    method: "POST",
    headers: request.headers,
    signal: request.signal,
    body: body.subarray(0, length),
  }));
  const outgoing = new Headers(result.headers);
  for (const [key, value] of Object.entries(headers)) outgoing.set(key, value);
  return new Response(result.body, { status: result.status, headers: outgoing });
}

export function GET() {
  return new Response(null, { status: 405, headers: { ...headers, Allow: "POST" } });
}

export const DELETE = GET;
