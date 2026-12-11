import { ImageResponse } from "next/og";
import { getRepository } from "@/lib/db/repository";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const server = await getRepository().getServerBySlug(slug);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "64px",
          background: "#0a0a0a",
          color: "#fafafa",
        }}
      >
        <div style={{ fontSize: 24, color: "#a3a3a3", marginBottom: 16 }}>
          www.mcpserver.in · asia-south1
        </div>
        <div style={{ fontSize: 56, fontWeight: 700 }}>{server?.title ?? server?.name ?? slug}</div>
        <div style={{ fontSize: 28, color: "#d4d4d4", marginTop: 20 }}>
          {server?.description ?? "Verified India-region MCP Server"}
        </div>
      </div>
    ),
    size,
  );
}
