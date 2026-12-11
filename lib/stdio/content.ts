export const WORKSPACE_PATH = "/stdio-workspace";
export const WORKSPACE_TITLE = "STDIO Workspace";
export const WORKSPACE_DESCRIPTION =
  "Build local MCP servers with reusable tool plugins and HTTPS JSON connectors. Preview tool calls and export a runnable Node.js project.";

export const WORKSPACE_DOC = [
  "## Build a local STDIO MCP server",
  "",
  "1. Name your project and define tools with required string inputs.",
  "2. Use a text template with `{{input_name}}` placeholders or configure a read-only HTTPS JSON connector.",
  "3. Preview a template result or inspect the connector's request. The browser stores saved projects locally.",
  "4. Export a ZIP containing a Node.js 22+ MCP server, project JSON, dependency manifest, client examples and setup instructions.",
  "5. Unzip, run `npm install`, update the absolute script path and open the config in Claude Desktop or VS Code.",
  "",
  "## Plugins and connectors",
  "",
  "Export a saved tool as a plugin JSON and install it in another project. Import checks tool names, shapes and duplicates.",
  "For connectors, required string inputs become query parameters on the configured HTTPS endpoint. Set optional bearer credentials through the named environment variable in your local MCP client.",
  "The client launches the exported server as a local subprocess. Connector requests happen from that process.",
  "Edit the exported `server.mjs` locally to add custom JavaScript handlers.",
].join("\n");
