import content from "./content.json";

export const OVSE_PATH = "/ovse";
export const OVSE_TITLE = "OVSE signature verification demo";
export const OVSE_DESCRIPTION = "Verify a built-in signed or altered synthetic sample through a real MCP connection.";
export const OVSE_MARKDOWN = "/llms.mdx/docs/ovse/content.md";
export const OVSE_DOC = content["ovse.md"].replace(/^# [^\n]+\n\n/, "");
