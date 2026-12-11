import { sources } from "@/lib/public-source";

export function GET() {
  return Response.json({ sources });
}
