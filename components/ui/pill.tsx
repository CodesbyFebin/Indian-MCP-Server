import { cn } from "@/lib/utils";

export type PillTone = "neutral" | "brand" | "ok" | "danger" | "accent";

const toneClass: Record<PillTone, string> = {
  neutral: "pill",
  brand: "pill pill-brand",
  ok: "pill pill-ok",
  danger: "pill pill-danger",
  accent: "pill",
};

export function Pill({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: PillTone;
  className?: string;
}) {
  return (
    <span
      className={cn(toneClass[tone], className)}
      style={
        tone === "accent"
          ? {
              background: "var(--accent-soft)",
              borderColor: "color-mix(in srgb, var(--accent) 40%, var(--border))",
              color: "var(--accent)",
            }
          : undefined
      }
    >
      {children}
    </span>
  );
}

export function StatusPill({ status }: { status: string }) {
  const tone: PillTone =
    status === "active" || status === "live" || status === "ok"
      ? "ok"
      : status === "under_review" || status === "building" || status === "queued"
        ? "brand"
        : status === "failed" || status === "denied" || status === "error"
          ? "danger"
          : "neutral";
  return <Pill tone={tone}>{status.replace(/_/g, " ")}</Pill>;
}

export function VerifiedPill({ verified }: { verified: boolean }) {
  return verified ? (
    <Pill tone="ok">✓ verified</Pill>
  ) : (
    <Pill tone="neutral">under review</Pill>
  );
}
