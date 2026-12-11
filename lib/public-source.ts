import { readFile } from "node:fs/promises";
import { join } from "node:path";

const publicFiles = [
  {
    path: "lib/ovse/verification.mjs",
    title: "OVSE verification and MCP resources",
    read: () => readFile(join(process.cwd(), "lib/ovse/verification.mjs"), "utf8"),
  },
  {
    path: "services/ovse/stdio.mjs",
    title: "STDIO entry point",
    read: () => readFile(join(process.cwd(), "services/ovse/stdio.mjs"), "utf8"),
  },
  {
    path: "app/api/ovse/mcp/route.ts",
    title: "Streamable HTTP route",
    read: () => readFile(join(process.cwd(), "app/api/ovse/mcp/route.ts"), "utf8"),
  },
].map((entry) => ({ ...entry, url: "/code/raw/" + entry.path }));

export const sources = publicFiles.map(({ path, title, url }) => ({ path, title, url }));

export async function readSource(path: string) {
  const item = publicFiles.find((entry) => entry.path === path);
  if (!item) return null;
  return { path: item.path, title: item.title, url: item.url, text: await item.read() };
}
