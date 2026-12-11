import type { ToolManifest } from "@/lib/types";
import { contentDigest } from "@/lib/digest";

export type ChangeKind =
  | "tool_added"
  | "tool_removed"
  | "schema_change"
  | "scope_change"
  | "description_change"
  | "destructive_flag";

export interface ToolDiff {
  toolName: string;
  kind: ChangeKind;
  breaking: boolean;
  before?: string;
  after?: string;
  note: string;
}

export interface ChangeSet {
  serverSlug: string;
  fromVersion: string;
  toVersion: string;
  diffs: ToolDiff[];
  breaking: boolean;
  requiresApproval: boolean;
  digest: string;
}

/**
 * Tool-level change management.
 *
 * A tool manifest edit is a breaking change when it removes a tool, renames or
 * drops an input field, or flips a tool to destructive. Those are the cases
 * that break a caller's prompt silently, so they are gated on approval rather
 * than reviewed after the fact.
 */
export function diffManifests(
  serverSlug: string,
  fromVersion: string,
  toVersion: string,
  before: ToolManifest[],
  after: ToolManifest[],
): ChangeSet {
  const diffs: ToolDiff[] = [];
  const beforeMap = new Map(before.map((t) => [t.name, t]));
  const afterMap = new Map(after.map((t) => [t.name, t]));

  for (const [name, tool] of afterMap) {
    const prev = beforeMap.get(name);
    if (!prev) {
      diffs.push({
        toolName: name,
        kind: "tool_added",
        breaking: false,
        after: tool.description,
        note: "New tool — additive, no caller breaks",
      });
      continue;
    }

    const prevFields = new Set(Object.keys(prev.inputSchema));
    const nextFields = new Set(Object.keys(tool.inputSchema));
    const dropped = [...prevFields].filter((f) => !nextFields.has(f));
    const added = [...nextFields].filter((f) => !prevFields.has(f));

    if (dropped.length > 0) {
      diffs.push({
        toolName: name,
        kind: "schema_change",
        breaking: true,
        before: [...prevFields].join(", "),
        after: [...nextFields].join(", "),
        note: `Input field(s) removed: ${dropped.join(", ")} — existing calls will fail validation`,
      });
    } else if (added.length > 0) {
      diffs.push({
        toolName: name,
        kind: "schema_change",
        breaking: false,
        before: [...prevFields].join(", "),
        after: [...nextFields].join(", "),
        note: `Optional field(s) added: ${added.join(", ")}`,
      });
    }

    const prevScopes = new Set(prev.scopes);
    const nextScopes = new Set(tool.scopes);
    const scopeDelta = [
      ...[...nextScopes].filter((s) => !prevScopes.has(s)).map((s) => `+${s}`),
      ...[...prevScopes].filter((s) => !nextScopes.has(s)).map((s) => `-${s}`),
    ];
    if (scopeDelta.length > 0) {
      const escalated = [...nextScopes].some((s) => !prevScopes.has(s));
      diffs.push({
        toolName: name,
        kind: "scope_change",
        breaking: escalated,
        before: [...prevScopes].join(", "),
        after: [...nextScopes].join(", "),
        note: escalated
          ? `Scope escalation: ${scopeDelta.join(" ")} — re-consent required before release`
          : `Scope reduced: ${scopeDelta.join(" ")}`,
      });
    }

    if (prev.destructive !== tool.destructive) {
      diffs.push({
        toolName: name,
        kind: "destructive_flag",
        breaking: true,
        before: String(prev.destructive),
        after: String(tool.destructive),
        note: "Destructive flag changed — confirmation gate must be added or removed",
      });
    }

    if (prev.description !== tool.description) {
      diffs.push({
        toolName: name,
        kind: "description_change",
        breaking: false,
        before: prev.description,
        after: tool.description,
        note: "Description changed — agent routing may shift, no schema break",
      });
    }
  }

  for (const [name] of beforeMap) {
    if (!afterMap.has(name)) {
      diffs.push({
        toolName: name,
        kind: "tool_removed",
        breaking: true,
        before: name,
        note: "Tool removed — every prompt that names it will fail at runtime",
      });
    }
  }

  const breaking = diffs.some((d) => d.breaking);

  return {
    serverSlug,
    fromVersion,
    toVersion,
    diffs,
    breaking,
    requiresApproval: breaking,
    digest: `sha256:${contentDigest(diffs)}`,
  };
}

export function sampleChangeSet(before: ToolManifest[], after: ToolManifest[]): ChangeSet {
  return diffManifests("io.npci/upi-sandbox-mcp", "2.3.1", "2.4.0-rc.1", before, after);
}
