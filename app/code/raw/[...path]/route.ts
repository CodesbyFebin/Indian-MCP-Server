import { readSource } from "@/lib/public-source";

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const source = await readSource(path.join("/"));
  return new Response(source?.text ?? "Source not found.", {
    status: source ? 200 : 404,
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
  });
}
