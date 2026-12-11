import { intentsCatalog } from "@/lib/ovse/verification.mjs";

export function GET() {
  return Response.json(intentsCatalog, { headers: { "Cache-Control": "public, s-maxage=3600" } });
}
