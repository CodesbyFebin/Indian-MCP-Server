"use client";

import { useState } from "react";
import { Check, FileText } from "lucide-react";

export function CopyMarkdownButton({ markdownUrl }: { markdownUrl: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      const res = await fetch(markdownUrl);
      if (!res.ok) return;
      const text = await res.text();
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable in non-secure context
    }
  }

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className="pill inline-flex items-center gap-1.5"
        aria-label="Copy page as Markdown"
      >
        {copied ? <Check className="h-3.5 w-3.5" /> : <FileText className="h-3.5 w-3.5" />}
        <span>{copied ? "Copied Markdown" : "Copy Markdown"}</span>
      </button>
      <a
        href={markdownUrl}
        className="mono text-[11px] underline"
        style={{ color: "var(--muted)" }}
      >
        content.md
      </a>
    </div>
  );
}
