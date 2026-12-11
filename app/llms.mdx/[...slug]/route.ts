import { NextResponse } from "next/server";
import {
  renderDocMarkdown,
  renderGuideMarkdown,
  renderServerMarkdown,
} from "@/lib/llms/markdown";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string[] }> },
): Promise<NextResponse> {
  const { slug } = await params;

  let markdown: string | null = null;
  if (slug.length === 3 && slug[0] === "docs" && slug[2] === "content.md") {
    markdown = renderDocMarkdown(slug[1]);
  } else if (slug.length === 3 && slug[0] === "servers" && slug[2] === "content.md") {
    markdown = renderServerMarkdown(slug[1]);
  } else if (slug.length === 4 && slug[0] === "guides" && slug[3] === "content.md") {
    markdown = renderGuideMarkdown(slug[1], slug[2]);
  }

  if (!markdown) {
    return NextResponse.json({ error: "Markdown document not found" }, { status: 404 });
  }

  return new NextResponse(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
