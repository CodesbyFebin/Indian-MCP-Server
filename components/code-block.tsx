import { CopyButton } from "@/components/ui/copy-button";

export function CodeBlock({
  code,
  label,
  copyable = true,
  className,
}: {
  code: string;
  label?: string;
  copyable?: boolean;
  className?: string;
}) {
  return (
    <figure className={className}>
      {label ? (
        <figcaption
          className="mb-1.5 flex items-center justify-between gap-3 text-[11px]"
          style={{ color: "var(--muted)" }}
        >
          <span className="mono">{label}</span>
          {copyable ? <CopyButton value={code} /> : null}
        </figcaption>
      ) : null}
      <pre className="code-block">
        <code>{code}</code>
      </pre>
    </figure>
  );
}
