import type { Plugin, Project, Tool } from "./project";

export const json = (value: unknown) => JSON.stringify(value, null, 2) + "\n";

export function clientConfig(project: Project, client: "claude" | "vscode") {
  const command = {
    command: "node",
    args: [`/absolute/path/to/${project.name}/server.mjs`],
  };
  return client === "claude"
    ? { mcpServers: { [project.name]: command } }
    : { servers: { [project.name]: { type: "stdio", ...command } } };
}

export function pluginFile(tool: Tool): Plugin {
  return { format: "mcp-stdio-plugin/v1", tools: [tool] };
}

const serverSource = String.raw`import { readFileSync } from "node:fs";
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { z } from "zod";

const { name, tools } = JSON.parse(readFileSync(new URL("./project.json", import.meta.url), "utf8"));
const responseLimit = 256 * 1024;

async function readJson(response) {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Connector returned an empty response.");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let body = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > responseLimit) throw new Error("Connector response exceeded 256 KiB.");
      body += decoder.decode(value, { stream: true });
    }
    try {
      return JSON.parse(body + decoder.decode());
    } catch {
      throw new Error("Connector returned invalid JSON.");
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

async function connect(tool, args, signal) {
  const url = new URL(tool.url);
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) {
    throw new Error("Connector requires an HTTPS URL without credentials, query parameters or a fragment.");
  }
  for (const key of tool.inputs) url.searchParams.set(key, args[key]);
  const headers = { Accept: "application/json" };
  if (tool.tokenEnv) {
    const token = process.env[tool.tokenEnv];
    if (!token) throw new Error("Missing configured connector environment variable.");
    headers.Authorization = "Bearer " + token;
  }

  let response;
  try {
    const timeout = AbortSignal.timeout(8000);
    response = await fetch(url, {
      method: "GET",
      redirect: "error",
      headers,
      signal: signal ? AbortSignal.any([timeout, signal]) : timeout,
    });
  } catch {
    throw new Error("Connector network request failed or timed out.");
  }
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error("Connector returned HTTP " + response.status + ".");
  }

  const type = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (type !== "application/json" && !type?.endsWith("+json")) {
    await response.body?.cancel();
    throw new Error("Connector did not return JSON.");
  }
  return JSON.stringify(await readJson(response));
}

serveStdio(() => {
  const server = new McpServer({ name, version: "1.0.0" });
  for (const tool of tools) {
    const shape = Object.fromEntries(tool.inputs.map((key) => [key, z.string().max(4000)]));
    server.registerTool(tool.name, {
      description: tool.description,
      inputSchema: z.strictObject(shape),
      annotations: { readOnlyHint: true, openWorldHint: tool.kind === "connector" },
    }, async (args, context) => {
      try {
        const text = tool.kind === "template"
          ? tool.template.replace(/\{\{([^{}]+)\}\}/g, (_, key) => args[key.trim()])
          : await connect(tool, args, context?.signal);
        return { content: [{ type: "text", text }] };
      } catch (error) {
        const message = error instanceof Error ? error.message : "Tool failed.";
        return { isError: true, content: [{ type: "text", text: message }] };
      }
    });
  }
  return server;
});
`;

export function projectFiles(project: Project): Record<string, string> {
  return {
    "project.json": json(project),
    "package.json": json({
      name: project.name,
      version: "1.0.0",
      private: true,
      type: "module",
      engines: { node: ">=22" },
      scripts: { start: "node server.mjs" },
      dependencies: { "@modelcontextprotocol/server": "2.5.0", zod: "4.6.7" },
    }),
    "server.mjs": serverSource,
    "claude-desktop.example.json": json(clientConfig(project, "claude")),
    "vscode-mcp.example.json": json(clientConfig(project, "vscode")),
    "README.md": [
      "# " + project.name,
      "",
      "Install Node.js 22 or newer, unpack this directory, then run `npm install` here.",
      "Copy the server entry from the matching client example into your MCP client config and replace the absolute path.",
      "For VS Code, merge the example into `.vscode/mcp.json`. For Claude Desktop, merge the entry into `claude_desktop_config.json`.",
      "Use an absolute path to the Node executable if your client cannot resolve `node`.",
      "Reload your client, then list and call the tools. The client launches the MCP server as a child process.",
      "",
      "Connector tools use the configured HTTPS endpoint and send tool arguments as query parameters.",
      "If a connector requires a bearer token, configure the named environment variable for the child process using your client's environment or secret mechanism.",
      "Review imported tools and their destinations before running them. Edit `server.mjs` to add custom JavaScript behavior locally.",
      "Keep stdout reserved for MCP messages. Write diagnostic logs to stderr.",
      "",
    ].join("\n"),
  };
}
