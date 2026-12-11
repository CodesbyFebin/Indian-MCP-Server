"use client";

import { useMemo, useState } from "react";
import { redactPii, verhoeffCheckDigit } from "@/lib/compliance/redaction";

const sample = `Customer: Example customer, +91 99999 00000, customer@example.invalid
Aadhaar: 2345 6789 0111
PAN: ABCDE1234F
UPI: priya@okhdfcbank
Card: 4111 1111 1111 1111
Account: 50100234567890
Order: 1234 5678 9012 (not an Aadhaar number)`;

export function RedactionDemo() {
  const [input, setInput] = useState(sample);
  const result = useMemo(() => redactPii(input), [input]);

  return (
    <div className="grid gap-3">
      <div className="grid gap-3 md:grid-cols-2">
        <label className="grid gap-1.5">
          <span className="mono text-[11px]" style={{ color: "var(--muted)" }}>
            input
          </span>
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            rows={10}
            className="mono w-full resize-y rounded-lg p-3 text-[12px] outline-none"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            aria-label="Text to redact"
          />
        </label>

        <div className="grid gap-1.5">
          <span className="mono text-[11px]" style={{ color: "var(--muted)" }}>
            after redaction
          </span>
          <pre
            className="mono min-h-[180px] whitespace-pre-wrap rounded-lg p-3 text-[12px]"
            style={{ background: "var(--code-bg)", color: "var(--code-fg)", border: "1px solid var(--border)" }}
          >
            {result.text}
          </pre>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="pill pill-brand">{result.findings.length} findings</span>
        {result.findings.map((finding, index) => (
          <span key={`${finding.kind}-${index}`} className="pill">
            {finding.kind}: {finding.masked}
          </span>
        ))}
        {result.findings.length === 0 ? <span className="pill">nothing matched</span> : null}
      </div>

      <p className="text-[12px]" style={{ color: "var(--muted)" }}>
        The 12-digit order number above is deliberately not redacted: it fails the Verhoeff check, so
        it is not an Aadhaar number. Checksum validation is what separates a real finding from a
        false positive. Try the valid check digit{" "}
        <span className="mono">{verhoeffCheckDigit("23456789011")}</span> on the end of that number to
        see it flip.
      </p>
    </div>
  );
}
