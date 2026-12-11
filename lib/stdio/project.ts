import * as z from "zod/mini";

// The workspace runs under a CSP that disallows dynamic JavaScript evaluation.
if (typeof window !== "undefined") z.config({ jitless: true });

const toolName = z.string().check(z.regex(/^[a-z][a-z0-9_]{0,47}$/, "Use lowercase letters, numbers and underscores, starting with a letter."));
export const projectName = z.string().check(z.regex(/^[a-z][a-z0-9-]{0,47}$/, "Use lowercase letters, numbers and hyphens, starting with a letter."));
const inputName = toolName.check(z.refine((name) => name !== "constructor", "Choose a different input name."));
const endpoint = z.string().check(z.maxLength(1024), z.refine((value) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.search && !url.hash;
  } catch {
    return false;
  }
}, "Enter an HTTPS URL without credentials, query parameters or a fragment."));

const base = {
  name: toolName,
  description: z.string().check(z.trim(), z.minLength(1, "Add a tool description."), z.maxLength(300)),
  inputs: z.array(inputName).check(z.maxLength(12)),
};

export const toolSchema = z.discriminatedUnion("kind", [
  z.strictObject({ ...base, kind: z.literal("template"), template: z.string().check(z.minLength(1), z.maxLength(3000)) }),
  z.strictObject({
    ...base,
    kind: z.literal("connector"),
    url: endpoint,
    tokenEnv: z.string().check(z.refine((value) => value === "" || /^[A-Z][A-Z0-9_]{0,63}$/.test(value),
      "Use an uppercase environment variable name, such as API_TOKEN.")),
  }),
]).check(z.superRefine((tool, ctx) => {
  const inputs = new Set(tool.inputs);
  if (inputs.size !== tool.inputs.length) {
    ctx.addIssue({ code: "custom", path: ["inputs"], message: "Input names must be unique." });
  }
  if (tool.kind === "template") {
    for (const [, key] of tool.template.matchAll(/\{\{([^{}]+)\}\}/g)) {
      if (!inputs.has(key.trim())) {
        ctx.addIssue({ code: "custom", path: ["template"], message: `Add an input named "${key.trim()}" or remove its placeholder.` });
      }
    }
  }
}));

function uniqueToolNames(tools: { name: string }[]) {
  return new Set(tools.map((tool) => tool.name)).size === tools.length;
}

const toolsSchema = z.array(toolSchema).check(
  z.minLength(1, "A workspace needs at least one tool."),
  z.maxLength(24),
  z.refine(uniqueToolNames, "Tool names must be unique."),
);

export const projectSchema = z.strictObject({
  format: z.literal("mcp-stdio-project/v1"),
  name: projectName,
  tools: toolsSchema,
});

const pluginSchema = z.strictObject({
  format: z.literal("mcp-stdio-plugin/v1"),
  tools: toolsSchema,
});

export const importSchema = z.discriminatedUnion("format", [projectSchema, pluginSchema]);
export type Project = z.infer<typeof projectSchema>;
export type Tool = z.infer<typeof toolSchema>;
export type Plugin = z.infer<typeof pluginSchema>;

export const starters: Record<Tool["kind"], Tool> = {
  template: {
    kind: "template",
    name: "format_note",
    description: "Format a short meeting note from a topic and one action item.",
    inputs: ["topic", "action"],
    template: "# {{topic}}\n\nNext action: {{action}}",
  },
  connector: {
    kind: "connector",
    name: "fetch_book",
    description: "Read book records from the Open Library search API.",
    inputs: ["title"],
    url: "https://openlibrary.org/search.json",
    tokenEnv: "",
  },
};

export const defaultProject: Project = {
  format: "mcp-stdio-project/v1",
  name: "my-mcp-server",
  tools: [starters.template],
};

export function previewTool(tool: Tool, input: unknown): unknown {
  const shape = Object.fromEntries(tool.inputs.map((key) => [key, z.string().check(z.maxLength(4000))]));
  const args = z.strictObject(shape).parse(input);
  if (tool.kind === "template") {
    return {
      content: [{ type: "text", text: tool.template.replace(/\{\{([^{}]+)\}\}/g, (_, key: string) => args[key.trim()]) }],
    };
  }
  const url = new URL(tool.url);
  for (const key of tool.inputs) url.searchParams.set(key, args[key]);
  return {
    method: "GET",
    url: url.href,
    accept: "application/json",
    ...(tool.tokenEnv ? { authorization: `Bearer from ${tool.tokenEnv}` } : {}),
  };
}
