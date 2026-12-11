import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "mcpserver.in — India MCP directory",
    short_name: "mcpserver.in",
    description:
      "India-region MCP server directory with an append-only evidence ledger and DPDP-aligned control plane.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0a08",
    theme_color: "#b45309",
    lang: "en-IN",
    categories: ["developer", "productivity", "utilities"],
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
