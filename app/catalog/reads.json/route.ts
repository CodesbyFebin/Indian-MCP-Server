import { readsCatalog } from "@/lib/mcp/catalog";

export function GET() {
  return Response.json(readsCatalog, { headers: { "Cache-Control": "public, s-maxage=3600" } });
}
