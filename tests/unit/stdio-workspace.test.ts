import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { buildLlmsTxt, renderDocMarkdown } from "@/lib/llms/markdown";
import { clientConfig, pluginFile, projectFiles } from "@/lib/stdio/export";
import { defaultProject, importSchema, previewTool, projectSchema, starters, toolSchema } from "@/lib/stdio/project";

describe("STDIO Workspace", () => {
  it("validates saved project and reusable plugin formats", () => {
    expect(projectSchema.parse(defaultProject)).toEqual(defaultProject);
    expect(importSchema.parse(pluginFile(starters.template)).tools).toEqual([starters.template]);
    expect(projectSchema.safeParse({ ...defaultProject, tools: [starters.template, starters.template] }).success).toBe(false);
    expect(toolSchema.safeParse({ ...starters.template, template: "{{missing}}" }).success).toBe(false);
  });

  it("previews a template with validated arguments", () => {
    expect(previewTool(starters.template, { topic: "Roadmap", action: "Review" })).toEqual({
      content: [{ type: "text", text: "# Roadmap\n\nNext action: Review" }],
    });
    expect(() => previewTool(starters.template, { topic: "Roadmap", action: 42 })).toThrow();
  });

  it("prepares connector previews without using token values or emitting executable input", () => {
    const tool = { ...starters.connector, tokenEnv: "BOOKS_TOKEN" };
    expect(previewTool(tool, { title: "A & B" })).toMatchObject({
      method: "GET",
      url: "https://openlibrary.org/search.json?title=A+%26+B",
      authorization: "Bearer from BOOKS_TOKEN",
    });
    for (const url of ["http://example.com", "https://user:pass@example.com", "https://example.com?token=value"]) {
      expect(toolSchema.safeParse({ ...tool, url }).success).toBe(false);
    }
  });

  it("exports the saved project and both local client configurations", () => {
    const files = projectFiles(defaultProject);
    expect(JSON.parse(files["project.json"])).toEqual(defaultProject);
    expect(files["server.mjs"]).toContain("serveStdio");
    expect(clientConfig(defaultProject, "vscode")).toHaveProperty(["servers", defaultProject.name, "type"], "stdio");
    expect(clientConfig(defaultProject, "claude")).toHaveProperty(["mcpServers", defaultProject.name, "command"], "node");
  });

  it("publishes one canonical workspace entry and raw Markdown documentation", () => {
    expect(sitemap().filter(({ url }) => url.endsWith("/stdio-workspace"))).toHaveLength(1);
    expect(buildLlmsTxt()).toContain("/llms.mdx/docs/stdio-workspace/content.md");
    expect(renderDocMarkdown("stdio-workspace")).toContain("## Plugins and connectors");
  });
});
