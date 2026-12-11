import { readSource, sources } from "@/lib/public-source";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim().toLowerCase().slice(0, 120);
  if (!query) return Response.json({ matches: [] });
  const results = await Promise.all(sources.map(({ path }) => readSource(path)));
  const matches = results.flatMap((source) => source
    ? source.text.split("\n").flatMap((text, index) => text.toLowerCase().includes(query)
        ? [{ path: source.path, url: source.url, line: index + 1, text: text.trim() }]
        : [])
    : []);
  return Response.json({ matches: matches.slice(0, 50) });
}
