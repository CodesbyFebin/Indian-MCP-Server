"use client";

import { useId, useRef, useState, useSyncExternalStore } from "react";
import type { FormEvent } from "react";
import { ArrowDownToLine, ChevronRight, Code2, FileUp, Play, Plug, Plus, Terminal, Trash2 } from "lucide-react";
import {
  defaultProject, importSchema, previewTool, projectName, projectSchema, starters, toolSchema,
} from "@/lib/stdio/project";
import type { Project, Tool } from "@/lib/stdio/project";
import styles from "./workspace.module.css";

const storageKey = "mcpserver-in:stdio-project:v1";
const subscribers = new Set<() => void>();
let memoryProject: Project | undefined;
let cached = { raw: null as string | null, project: defaultProject };

function readProject() {
  if (memoryProject) return memoryProject;
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw === cached.raw) return cached.project;
    const project = raw ? projectSchema.safeParse(JSON.parse(raw)) : null;
    cached = { raw, project: project?.success ? project.data : defaultProject };
    return cached.project;
  } catch {
    return defaultProject;
  }
}

function subscribe(listener: () => void) {
  subscribers.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey || event.key === null) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    subscribers.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function putProject(project: Project) {
  let saved = true;
  try {
    localStorage.setItem(storageKey, JSON.stringify(project));
    memoryProject = undefined;
  } catch {
    memoryProject = project;
    saved = false;
  }
  subscribers.forEach((listener) => listener());
  return saved;
}

function download(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exampleInput(tool: Tool) {
  const examples: Record<string, string> = { topic: "Release planning", action: "Publish the changelog", title: "Pride and Prejudice" };
  return JSON.stringify(Object.fromEntries(tool.inputs.map((key) => [key, examples[key] ?? "sample"])), null, 2);
}

function ToolEditor({ tool, isNew, canRemove, onSave, onRemove, onExport }: {
  tool: Tool;
  isNew: boolean;
  canRemove: boolean;
  onSave: (tool: Tool) => string | undefined;
  onRemove: () => void;
  onExport: () => void;
}) {
  const formId = useId();
  const [error, setError] = useState("");
  const [inputs, setInputs] = useState(tool.inputs.join(", "));
  const [template, setTemplate] = useState(tool.kind === "template" ? tool.template : "");
  const [kind, setKind] = useState(tool.kind);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const shared = {
      name: String(values.get("name")).trim(),
      description: values.get("description"),
      inputs: inputs.split(",").map((name) => name.trim()).filter(Boolean),
    };
    const candidate = kind === "template"
      ? { ...shared, kind, template }
      : { ...shared, kind, url: String(values.get("url")).trim(), tokenEnv: String(values.get("tokenEnv")).trim() };
    const result = toolSchema.safeParse(candidate);
    setError(result.success ? onSave(result.data) ?? "" : result.error.issues[0].message);
  }

  return (
    <form className={styles.editor} onSubmit={save} aria-labelledby={formId}>
      <h2 id={formId}>{isNew ? "New tool" : "Tool settings"}</h2>
      <div className={styles.pair}>
        <label>Tool name<input name="name" defaultValue={tool.name} maxLength={48} required autoComplete="off" /></label>
        <label>Behavior<select value={kind} onChange={(event) => setKind(event.target.value as Tool["kind"])}>
          <option value="template">Text template</option>
          <option value="connector">HTTPS JSON connector</option>
        </select></label>
      </div>
      <label>Tool description<input name="description" defaultValue={tool.description} maxLength={300} required /></label>
      <label>String inputs <small>Comma-separated, all required</small>
        <input value={inputs} onChange={(event) => setInputs(event.target.value)} placeholder="topic, action" maxLength={600} />
      </label>
      {kind === "template" ? (
        <label>Template <small>Use {"{{input_name}}"} to insert a value</small>
          <textarea rows={4} value={template} onChange={(event) => setTemplate(event.target.value)} maxLength={3000} required />
        </label>
      ) : (
        <>
          <label>Endpoint URL<input name="url" type="url" defaultValue={tool.kind === "connector" ? tool.url : ""} placeholder="https://api.example.com/items" maxLength={1024} required /></label>
          <label>Bearer token environment variable <small>Optional. Enter the variable name</small>
            <input name="tokenEnv" defaultValue={tool.kind === "connector" ? tool.tokenEnv : ""} placeholder="API_TOKEN" maxLength={64} autoComplete="off" />
          </label>
        </>
      )}
      {error && <p className={styles.error} role="alert">{error}</p>}
      <div className={styles.actions}>
        <button type="submit" className={styles.primary}>Save tool</button>
        {!isNew && <button type="button" onClick={onExport}>Export plugin</button>}
        {!isNew && canRemove && <button type="button" onClick={onRemove} aria-label="Remove tool" title="Remove tool"><Trash2 size={16} /></button>}
      </div>
    </form>
  );
}

function Preview({ tool }: { tool: Tool }) {
  const [args, setArgs] = useState(() => exampleInput(tool));
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  function run(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      setResult(JSON.stringify(previewTool(tool, JSON.parse(args)), null, 2));
    } catch (cause) {
      setResult("");
      setError(cause instanceof SyntaxError
        ? "Enter a valid JSON object."
        : "Use a JSON object with the required string fields shown above, up to 4,000 characters per value.");
    }
  }

  return (
    <form className={styles.test} onSubmit={run} aria-label="Test bench">
      <h2><Terminal size={16} /> Test bench</h2>
      <label>Arguments JSON
        <textarea value={args} onChange={(event) => { setArgs(event.target.value); setResult(""); setError(""); }}
          spellCheck={false} rows={5} maxLength={50000} />
      </label>
      <button type="submit"><Play size={15} /> {tool.kind === "connector" ? "Preview request" : "Run preview"}</button>
      <p className={styles.help}>{tool.kind === "connector"
        ? "Preview shows the request. The exported server makes the HTTPS call locally."
        : "Preview evaluates the saved template with these arguments."}</p>
      {error && <p className={styles.error} role="alert">{error}</p>}
      {result && <pre aria-label="Preview result" role="status">{result}</pre>}
    </form>
  );
}

export function StdioWorkspace() {
  const project = useSyncExternalStore(subscribe, readProject, () => defaultProject);
  const [active, setActive] = useState("");
  const [draft, setDraft] = useState<Tool | null>(null);
  const [notice, setNotice] = useState("");
  const [client, setClient] = useState<"claude" | "vscode">("claude");
  const [showConfig, setShowConfig] = useState(false);
  const [config, setConfig] = useState("");
  const [exporting, setExporting] = useState(false);
  const projectInput = useRef<HTMLInputElement>(null);
  const pluginInput = useRef<HTMLInputElement>(null);
  const selected = project.tools.find((tool) => tool.name === active) ?? project.tools[0];

  function commit(next: Project, message: string) {
    setNotice(putProject(next) ? message : `${message} Browser storage is unavailable. Export a copy before leaving.`);
    setShowConfig(false);
  }

  function rename(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = projectName.safeParse(String(new FormData(event.currentTarget).get("projectName")).trim());
    if (result.success) commit({ ...project, name: result.data }, "Project name saved.");
    else setNotice(result.error.issues[0].message);
  }

  function saveTool(tool: Tool) {
    const current = readProject();
    const tools = draft ? [...current.tools, tool]
      : current.tools.map((item) => item.name === selected.name ? tool : item);
    if (!draft && !current.tools.some((item) => item.name === selected.name)) return "This tool was removed in another tab.";
    const result = projectSchema.safeParse({ ...current, tools });
    if (!result.success) return result.error.issues[0].message;
    setActive(tool.name);
    setDraft(null);
    commit(result.data, `Saved ${tool.name}.`);
  }

  async function importFile(file: File | undefined, mode: "project" | "plugin") {
    if (!file) return;
    try {
      if (file.size > 256 * 1024) throw new Error("Use a JSON file up to 256 KiB.");
      const item = importSchema.parse(JSON.parse(await file.text()));
      if (mode === "project" && item.format === "mcp-stdio-project/v1") {
        setDraft(null);
        setActive(item.tools[0].name);
        commit(item, "Opened project.");
        return;
      }
      if (mode === "plugin" && item.format === "mcp-stdio-plugin/v1") {
        const current = readProject();
        const result = projectSchema.safeParse({ ...current, tools: [...current.tools, ...item.tools] });
        if (!result.success) throw new Error(result.error.issues[0].message);
        setDraft(null);
        setActive(item.tools[0].name);
        commit(result.data, `Installed ${item.tools.length} plugin tool(s).`);
        return;
      }
      throw new Error(mode === "project" ? "Choose a workspace project JSON file." : "Choose a tool plugin JSON file.");
    } catch (cause) {
      if (cause instanceof SyntaxError) setNotice("Import failed. Choose a valid JSON file.");
      else if (cause && typeof cause === "object" && "issues" in cause) setNotice("Import failed. Check the file format and tool fields.");
      else setNotice(cause instanceof Error ? cause.message : "Import failed.");
    }
  }

  async function exportProject() {
    setExporting(true);
    try {
      const [{ projectFiles }, { zipSync, strToU8 }] = await Promise.all([import("@/lib/stdio/export"), import("fflate")]);
      const files = Object.fromEntries(Object.entries(projectFiles(project)).map(([name, source]) => [name, strToU8(source)]));
      const archive = zipSync(files);
      download(`${project.name}.zip`, new Blob([new Uint8Array(archive)], { type: "application/zip" }));
      setNotice("Downloaded the saved project.");
    } catch {
      setNotice("Download failed. Try again.");
    } finally {
      setExporting(false);
    }
  }

  async function exportPlugin() {
    try {
      const { json, pluginFile } = await import("@/lib/stdio/export");
      download(`${selected.name}.plugin.json`, new Blob([json(pluginFile(selected))], { type: "application/json" }));
      setNotice("Downloaded plugin.");
    } catch {
      setNotice("Plugin download failed.");
    }
  }

  async function viewConfig(nextClient: typeof client) {
    setClient(nextClient);
    try {
      const { json, clientConfig } = await import("@/lib/stdio/export");
      setConfig(json(clientConfig(project, nextClient)));
      setShowConfig(true);
    } catch {
      setNotice("Client config could not load.");
    }
  }

  function add(kind: Tool["kind"]) {
    if (project.tools.length === 24) {
      setNotice("This project has reached its 24-tool limit.");
      return;
    }
    const starter = starters[kind];
    const names = new Set(project.tools.map((item) => item.name));
    let name = starter.name;
    for (let suffix = 2; names.has(name); suffix++) name = `${starter.name}_${suffix}`;
    setDraft({ ...starter, name });
    setNotice("");
  }

  const editTool = draft ?? selected;

  return (
    <section className={styles.workspace} id="workspace" aria-label="MCP project editor">
      <div className={styles.toolbar}>
        <form onSubmit={rename} className={styles.projectName}>
          <label>Project name<input key={project.name} name="projectName" defaultValue={project.name} maxLength={48} required autoComplete="off" /></label>
          <button type="submit">Rename</button>
        </form>
        <div className={styles.actions}>
          <button type="button" onClick={() => projectInput.current?.click()} title="Replace the current project with a JSON file"><FileUp size={16} /> Open project</button>
          <button type="button" className={styles.primary} disabled={exporting} onClick={exportProject}><ArrowDownToLine size={17} /> {exporting ? "Preparing ZIP…" : "Download ZIP"}</button>
        </div>
        <input ref={projectInput} type="file" accept=".json,application/json" aria-label="Open project JSON" hidden onChange={(event) => {
          void importFile(event.target.files?.[0], "project");
          event.target.value = "";
        }} />
        <input ref={pluginInput} type="file" accept=".json,application/json" aria-label="Install plugin JSON" hidden onChange={(event) => {
          void importFile(event.target.files?.[0], "plugin");
          event.target.value = "";
        }} />
      </div>
      <div className={styles.body}>
        <aside className={styles.sidebar} aria-label="Project tools">
          <h2>Tools <span>{project.tools.length}</span></h2>
          <ul className={styles.toolList}>
            {project.tools.map((tool) => (
              <li key={tool.name}><button type="button" aria-pressed={!draft && selected.name === tool.name} onClick={() => {
                setActive(tool.name);
                setDraft(null);
                setNotice("");
              }}>
                {tool.kind === "connector" ? <Plug size={16} /> : <Code2 size={16} />}
                <span>{tool.name}</span><ChevronRight size={14} />
              </button></li>
            ))}
          </ul>
          <div className={styles.add}>
            <button type="button" onClick={() => add("template")}><Plus size={16} /> Add template</button>
            <button type="button" onClick={() => add("connector")}><Plus size={16} /> Add connector</button>
            <button type="button" onClick={() => pluginInput.current?.click()}><FileUp size={16} /> Install plugin</button>
          </div>
        </aside>
        <ToolEditor key={JSON.stringify([Boolean(draft), editTool])} tool={editTool} isNew={Boolean(draft)}
          canRemove={project.tools.length > 1} onSave={saveTool} onExport={exportPlugin} onRemove={() => {
            const current = readProject();
            if (current.tools.length < 2) return;
            setActive("");
            commit({ ...current, tools: current.tools.filter((tool) => tool.name !== selected.name) }, `Removed ${selected.name}.`);
          }}
        />
        {draft ? <aside className={styles.test}><h2><Terminal size={16} /> Test bench</h2><p className={styles.help}>Save the new tool to preview it.</p></aside>
          : <Preview key={JSON.stringify(selected)} tool={selected} />}
      </div>
      <div className={styles.bottom}>
        <div className={styles.actions}>
          <button type="button" aria-expanded={showConfig} onClick={() => {
            if (showConfig) setShowConfig(false);
            else void viewConfig(client);
          }}><Terminal size={16} /> Client config</button>
          <span role="status" className={styles.help}>{notice || "Saved projects stay in this browser."}</span>
        </div>
        {showConfig && <div className={styles.config}>
          <label>MCP client
            <select value={client} onChange={(event) => void viewConfig(event.target.value as typeof client)}>
              <option value="claude">Claude Desktop</option>
              <option value="vscode">VS Code</option>
            </select>
          </label>
          <p className={styles.help}>Unzip the project, run <code>npm install</code> in it, then replace the example path before adding this config to your client.</p>
          <pre aria-label="Client configuration">{config}</pre>
          <button type="button" onClick={async () => {
            try { await navigator.clipboard.writeText(config); setNotice("Copied client config."); }
            catch { setNotice("Clipboard access is unavailable. Select the config to copy it."); }
          }}>Copy config</button>
        </div>}
      </div>
    </section>
  );
}
