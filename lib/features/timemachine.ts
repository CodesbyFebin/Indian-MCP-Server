import { contentDigest } from "@/lib/digest";
import type { ServerJson, ToolManifest } from "@/lib/types";

export interface Snapshot {
  version: string;
  capturedAt: string;
  digest: string;
  manifest: ServerJson;
  tools: ToolManifest[];
}

export interface SnapshotDiff {
  from: string;
  to: string;
  toolsAdded: string[];
  toolsRemoved: string[];
  versionChanged: boolean;
  regionChanged: boolean;
  piiClassChanged: boolean;
  digestChanged: boolean;
}

/**
 * MCP Time Machine: immutable snapshots of a published manifest.
 *
 * Snapshots are keyed by content digest, so re-publishing identical bytes
 * produces the same id and the history stays deduplicated. A diff between two
 * snapshots answers the only question that matters during an incident:
 * "what changed, and when did it start?"
 */
export function snapshot(manifest: ServerJson, tools: ToolManifest[], capturedAt = new Date().toISOString()): Snapshot {
  return {
    version: manifest.version,
    capturedAt,
    digest: `sha256:${contentDigest({ manifest, tools })}`,
    manifest,
    tools,
  };
}

export function diffSnapshots(from: Snapshot, to: Snapshot): SnapshotDiff {
  const fromTools = new Set(from.tools.map((t) => t.name));
  const toTools = new Set(to.tools.map((t) => t.name));
  return {
    from: from.version,
    to: to.version,
    toolsAdded: [...toTools].filter((t) => !fromTools.has(t)),
    toolsRemoved: [...fromTools].filter((t) => !toTools.has(t)),
    versionChanged: from.version !== to.version,
    regionChanged: from.manifest._meta["in.mcpserver/region"] !== to.manifest._meta["in.mcpserver/region"],
    piiClassChanged: from.manifest._meta["in.mcpserver/pii-class"] !== to.manifest._meta["in.mcpserver/pii-class"],
    digestChanged: from.digest !== to.digest,
  };
}

/** Rebuilds the manifest as of a timestamp from an ordered snapshot list. */
export function asOf(snapshots: Snapshot[], timestamp: string): Snapshot | null {
  const cutoff = new Date(timestamp).getTime();
  const eligible = snapshots
    .filter((s) => new Date(s.capturedAt).getTime() <= cutoff)
    .sort((a, b) => new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime());
  return eligible[0] ?? null;
}

export function buildHistory(manifest: ServerJson, tools: ToolManifest[], baseDate: string): Snapshot[] {
  const base = new Date(baseDate);
  const versions = ["1.0.0", "1.2.0", "1.4.1", "2.0.0", manifest.version];
  return versions.map((version, index) => {
    const capturedAt = new Date(base.getTime() + index * 21 * 24 * 3600 * 1000).toISOString();
    const trimmedTools = tools.slice(0, Math.max(1, tools.length - (versions.length - 1 - index)));
    return snapshot(
      { ...manifest, version, _meta: { ...manifest._meta } },
      trimmedTools,
      capturedAt,
    );
  });
}
