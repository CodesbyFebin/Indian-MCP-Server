import { ExternalLink } from "lucide-react";
import { Pill } from "@/components/ui/pill";
import { CopyButton } from "@/components/ui/copy-button";
import { shortHash } from "@/lib/evidence";
import { formatDate } from "@/lib/utils";
import type { EvidenceRecord } from "@/lib/types";

const sourceLabel: Record<EvidenceRecord["sourceType"], string> = {
  registry_query: "registry",
  package_listing: "package",
  spec_clause: "spec",
  repo_commit: "repo",
};

export function EvidenceLedger({ rows, compact = false }: { rows: EvidenceRecord[]; compact?: boolean }) {
  if (rows.length === 0) {
    return (
      <div className="card p-6 text-[13px]" style={{ color: "var(--muted)" }}>
        No evidence rows yet. A server without evidence is listed as{" "}
        <span className="mono">under_review</span> and cannot claim verified status.
      </div>
    );
  }

  return (
    <ol className="grid gap-2.5">
      {rows.map((row) => (
        <li key={row.id} className="card p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <p className="max-w-[70ch] text-[13.5px] leading-relaxed">{row.claim}</p>
            <Pill tone="accent">{sourceLabel[row.sourceType]}</Pill>
          </div>

          <div
            className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px]"
            style={{ color: "var(--muted)" }}
          >
            <a
              href={row.sourceUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="link-underline mono inline-flex items-center gap-1"
            >
              source <ExternalLink size={10} />
            </a>
            <span className="mono">
              {shortHash(row.proofHash, compact ? 10 : 16)}
              <span className="sr-only">{row.proofHash}</span>
            </span>
            <CopyButton value={row.proofHash} label="hash" />
            <span>verified {formatDate(row.verifiedAt)}</span>
            <span className="mono">{row.verifiedBy}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}
