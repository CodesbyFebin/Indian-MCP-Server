"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { useActionState, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  GitCompareArrows,
  History,
  Radar,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  TicketCheck,
  UserRoundCheck,
} from "lucide-react";
import { Pill } from "@/components/ui/pill";
import { diffManifests, type ChangeSet } from "@/lib/features/changes";
import { buildHistory, diffSnapshots, type Snapshot } from "@/lib/features/timemachine";
import { diagnose, sampleHealth } from "@/lib/features/selfheal";
import { breachTemplates, assessBreach, breachClock } from "@/lib/features/breach";
import { scan, shadowSummary } from "@/lib/features/shadow";
import { assessVoucher, voucherSamples, SCHEME_CEILING_GPU_HOURS } from "@/lib/features/indiaai";
import { tokeniseKyc, type KycState } from "@/app/actions/kyc";
import type { ServerJson, ToolManifest } from "@/lib/types";

export interface GovernanceServer {
  slug: string;
  title: string;
  version: string;
  tools: ToolManifest[];
  serverJson: ServerJson;
  createdAt: string;
}

const tabTrigger =
  "flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-[12.5px] transition-colors";

const TABS = [
  { value: "shadow", label: "Shadow hunter", Icon: Radar },
  { value: "changes", label: "Change review", Icon: GitCompareArrows },
  { value: "machine", label: "Time machine", Icon: History },
  { value: "heal", label: "Self-healing", Icon: RefreshCw },
  { value: "breach", label: "Breach console", Icon: ShieldAlert },
  { value: "kyc", label: "KYC tokeniser", Icon: UserRoundCheck },
  { value: "voucher", label: "IndiaAI voucher", Icon: TicketCheck },
] as const;

const riskTone: Record<string, "danger" | "brand" | "ok"> = {
  critical: "danger",
  high: "danger",
  medium: "brand",
  low: "ok",
};

export function GovernanceLab({ servers }: { servers: GovernanceServer[] }) {
  return (
    <Tabs.Root defaultValue="shadow">
      <Tabs.List
        className="flex flex-wrap gap-1 pb-2"
        style={{ borderBottom: "1px solid var(--border)" }}
        aria-label="Governance tools"
      >
        {TABS.map((tab) => (
          <Tabs.Trigger key={tab.value} value={tab.value} className={tabTrigger} style={{ color: "var(--muted)" }}>
            <tab.Icon size={13} strokeWidth={1.8} />
            {tab.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>

      <Tabs.Content value="shadow" className="mt-4 outline-none">
        <ShadowPanel />
      </Tabs.Content>
      <Tabs.Content value="changes" className="mt-4 outline-none">
        <ChangePanel servers={servers} />
      </Tabs.Content>
      <Tabs.Content value="machine" className="mt-4 outline-none">
        <TimeMachinePanel servers={servers} />
      </Tabs.Content>
      <Tabs.Content value="heal" className="mt-4 outline-none">
        <HealPanel />
      </Tabs.Content>
      <Tabs.Content value="breach" className="mt-4 outline-none">
        <BreachPanel />
      </Tabs.Content>
      <Tabs.Content value="kyc" className="mt-4 outline-none">
        <KycPanel />
      </Tabs.Content>
      <Tabs.Content value="voucher" className="mt-4 outline-none">
        <VoucherPanel />
      </Tabs.Content>
    </Tabs.Root>
  );
}

/* ------------------------------- shadow ------------------------------- */

function ShadowPanel() {
  const findings = useMemo(() => scan(), []);
  const summary = shadowSummary(findings);

  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-4">
        {[
          { k: "endpoints found", v: summary.total },
          { k: "unregistered", v: summary.unregistered },
          { k: "unauthenticated", v: summary.unauthenticated },
          { k: "critical", v: summary.critical },
        ].map((item) => (
          <div key={item.k} className="card p-4">
            <p className="mono text-[11px]" style={{ color: "var(--muted)" }}>
              {item.k}
            </p>
            <p className="mt-0.5 text-[20px] font-semibold">{item.v}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-2.5">
        {findings.map((finding) => (
          <article key={finding.endpoint} className="card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <code className="mono text-[12px]">{finding.endpoint}</code>
              <div className="flex flex-wrap items-center gap-1.5">
                <Pill tone={riskTone[finding.risk]}>{finding.risk} · {finding.score}</Pill>
                <Pill>{finding.discoveredBy.replace(/_/g, " ")}</Pill>
                <Pill>{finding.region}</Pill>
                {finding.registered ? <Pill tone="ok">registered</Pill> : <Pill tone="danger">unregistered</Pill>}
              </div>
            </div>
            <ul className="mt-2 grid gap-1 text-[12px]" style={{ color: "var(--muted)" }}>
              {finding.factors.map((factor) => (
                <li key={factor}>· {factor}</li>
              ))}
            </ul>
            <p className="mt-2 text-[12px]" style={{ color: "var(--foreground)" }}>
              {finding.recommendation}
            </p>
          </article>
        ))}
      </div>

      <p className="text-[11.5px]" style={{ color: "var(--muted)" }}>
        Scoring weights authentication (45), destructive tools (up to 30), residency (20) and
        registration status (15). An unauthenticated endpoint with destructive tools is blocked before
        anything else is triaged.
      </p>
    </div>
  );
}

/* ------------------------------ changes ------------------------------- */

function mutate(tools: ToolManifest[]): ToolManifest[] {
  return tools.map((tool, index) => {
    if (index === 0) {
      const firstField = Object.keys(tool.inputSchema)[0];
      const rest: Record<string, string> = { ...tool.inputSchema };
      if (firstField) delete rest[firstField];
      return {
        ...tool,
        description: `${tool.description} (revised)`,
        inputSchema: { ...rest, idempotencyKey: "Required on every write" },
      };
    }
    if (index === 1) return { ...tool, destructive: !tool.destructive };
    return tool;
  });
}

function ChangePanel({ servers }: { servers: GovernanceServer[] }) {
  const [slug, setSlug] = useState(servers[0]?.slug ?? "");
  const [approved, setApproved] = useState(false);
  const server = servers.find((s) => s.slug === slug) ?? servers[0];

  const changeSet: ChangeSet | null = useMemo(() => {
    if (!server) return null;
    return diffManifests(
      server.slug,
      server.version,
      `${server.version.replace(/(\d+)$/, (n) => String(Number(n) + 1))}-rc.1`,
      server.tools,
      mutate(server.tools),
    );
  }, [server]);

  if (!server || !changeSet) return null;

  return (
    <div className="grid gap-4">
      <div className="card p-4">
        <label className="grid gap-1.5">
          <span className="text-[12px] font-medium">Server</span>
          <select
            value={slug}
            onChange={(event) => {
              setSlug(event.target.value);
              setApproved(false);
            }}
            className="h-9 rounded-lg px-2.5 text-[12.5px] outline-none"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            {servers.map((option) => (
              <option key={option.slug} value={option.slug}>
                {option.title} · v{option.version}
              </option>
            ))}
          </select>
        </label>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Pill>{changeSet.fromVersion}</Pill>
          <span style={{ color: "var(--muted)" }}>→</span>
          <Pill tone="brand">{changeSet.toVersion}</Pill>
          <Pill tone={changeSet.breaking ? "danger" : "ok"}>
            {changeSet.breaking ? "breaking" : "additive"}
          </Pill>
          <Pill>{changeSet.diffs.length} diffs</Pill>
        </div>
      </div>

      <div className="grid gap-2">
        {changeSet.diffs.map((diff, index) => (
          <article key={`${diff.toolName}-${diff.kind}-${index}`} className="card p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <code className="mono text-[12px]">{diff.toolName}</code>
              <div className="flex gap-1.5">
                <Pill tone={diff.breaking ? "danger" : "ok"}>{diff.breaking ? "breaking" : "safe"}</Pill>
                <Pill>{diff.kind.replace(/_/g, " ")}</Pill>
              </div>
            </div>
            <p className="mt-1.5 text-[12px]" style={{ color: "var(--muted)" }}>
              {diff.note}
            </p>
            {diff.before || diff.after ? (
              <div className="mono mt-2 grid gap-1 text-[11px]">
                <span style={{ color: "var(--danger)" }}>- {diff.before ?? "—"}</span>
                <span style={{ color: "var(--ok)" }}>+ {diff.after ?? "—"}</span>
              </div>
            ) : null}
          </article>
        ))}
      </div>

      <div
        className="card flex flex-wrap items-center justify-between gap-3 p-4"
        style={{ borderColor: changeSet.requiresApproval && !approved ? "var(--brand)" : "var(--border)" }}
      >
        <div>
          <p className="text-[13px] font-medium">
            {changeSet.requiresApproval ? "Approval required before this serves traffic" : "No approval needed"}
          </p>
          <p className="text-[12px]" style={{ color: "var(--muted)" }}>
            Digest {changeSet.digest.slice(0, 24)} · a breaking change cannot be published by the
            maintainer alone.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setApproved((value) => !value)}
          className={`btn text-[12.5px] ${approved ? "btn-ghost" : "btn-brand"}`}
        >
          {approved ? "Withdraw approval" : "Approve change"}
        </button>
      </div>
    </div>
  );
}

/* ----------------------------- time machine --------------------------- */

function TimeMachinePanel({ servers }: { servers: GovernanceServer[] }) {
  const [slug, setSlug] = useState(servers[0]?.slug ?? "");
  const server = servers.find((s) => s.slug === slug) ?? servers[0];

  const history: Snapshot[] = useMemo(() => {
    if (!server) return [];
    return buildHistory(server.serverJson, server.tools, server.createdAt);
  }, [server]);

  const [fromIndex, setFromIndex] = useState(0);
  const [toIndex, setToIndex] = useState(1);
  const diff = history[fromIndex] && history[toIndex] ? diffSnapshots(history[fromIndex], history[toIndex]) : null;

  if (!server) return null;

  return (
    <div className="grid gap-4">
      <div className="card p-4">
        <label className="grid gap-1.5">
          <span className="text-[12px] font-medium">Server</span>
          <select
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
            className="h-9 rounded-lg px-2.5 text-[12.5px] outline-none"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            {servers.map((option) => (
              <option key={option.slug} value={option.slug}>
                {option.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <div className="card p-4">
          <p className="eyebrow">Snapshots</p>
          <ol className="mt-2 grid gap-1.5">
            {history.map((snapshot, index) => (
              <li key={`${snapshot.version}-${index}`}>
                <button
                  type="button"
                  onClick={() => (index < toIndex ? setFromIndex(index) : setToIndex(index))}
                  className="w-full rounded-md px-2.5 py-2 text-left"
                  style={{
                    background:
                      index === fromIndex || index === toIndex ? "var(--surface-2)" : "transparent",
                    border: "1px solid",
                    borderColor: index === fromIndex || index === toIndex ? "var(--border)" : "transparent",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="mono text-[12px]">v{snapshot.version}</span>
                    <span className="mono text-[10.5px]" style={{ color: "var(--muted)" }}>
                      {snapshot.capturedAt.slice(0, 10)}
                    </span>
                  </div>
                  <p className="mono mt-0.5 text-[10px]" style={{ color: "var(--muted)" }}>
                    {snapshot.tools.length} tools · {snapshot.digest.slice(0, 16)}
                  </p>
                </button>
              </li>
            ))}
          </ol>
          <p className="mt-2 text-[11px]" style={{ color: "var(--muted)" }}>
            Pick two: the first click sets the baseline, the second sets the comparison.
          </p>
        </div>

        <div className="card p-4">
          <p className="eyebrow">Diff</p>
          {diff ? (
            <dl className="mt-2 grid gap-1.5 text-[12.5px]">
              {[
                ["from → to", `${diff.from} → ${diff.to}`],
                ["tools added", diff.toolsAdded.join(", ") || "none"],
                ["tools removed", diff.toolsRemoved.join(", ") || "none"],
                ["version changed", diff.versionChanged ? "yes" : "no"],
                ["region changed", diff.regionChanged ? "yes" : "no"],
                ["pii class changed", diff.piiClassChanged ? "yes" : "no"],
                ["digest changed", diff.digestChanged ? "yes" : "no"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-start justify-between gap-3">
                  <dt style={{ color: "var(--muted)" }}>{k}</dt>
                  <dd className="mono text-right text-[11.5px]">{v}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-2 text-[12px]" style={{ color: "var(--muted)" }}>
              Select two snapshots.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ self heal ----------------------------- */

function HealPanel() {
  const profiles = ["auth", "outage", "drift", "slow", "healthy"] as const;
  const [profile, setProfile] = useState<(typeof profiles)[number]>("drift");
  const samples = useMemo(() => sampleHealth("create_collect_request", profile), [profile]);
  const diagnosis = useMemo(() => diagnose("create_collect_request", samples), [samples]);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-1.5">
        {profiles.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setProfile(option)}
            className="pill"
            style={
              profile === option
                ? { background: "var(--foreground)", color: "var(--background)", borderColor: "var(--foreground)" }
                : undefined
            }
          >
            {option}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="card p-4">
          <p className="eyebrow">Diagnosis</p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <Pill tone={diagnosis.signature === "healthy" ? "ok" : "brand"}>{diagnosis.signature}</Pill>
            <Pill>confidence {(diagnosis.confidence * 100).toFixed(0)}%</Pill>
            <Pill tone={diagnosis.autoApply ? "ok" : "danger"}>
              {diagnosis.autoApply ? "auto-applied" : "needs approval"}
            </Pill>
          </div>
          <p className="mt-2 text-[13px]">{diagnosis.rootCause}</p>
          <p className="mt-1 text-[12px]" style={{ color: "var(--muted)" }}>
            {diagnosis.reason}
          </p>

          <div className="mt-3 grid gap-2">
            {diagnosis.remediation.map((action) => (
              <div
                key={action.action}
                className="rounded-lg p-2.5"
                style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="mono text-[11.5px]">{action.action}</span>
                  <Pill tone={action.reversible ? "ok" : "danger"}>
                    {action.reversible ? "reversible" : "irreversible"}
                  </Pill>
                </div>
                <p className="mt-1 text-[12px]" style={{ color: "var(--muted)" }}>
                  {action.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-4">
          <p className="eyebrow">Last 12 samples</p>
          <div className="mt-2 grid gap-1">
            {samples.map((sample, index) => (
              <div key={index} className="flex items-center gap-2 text-[11px]">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: sample.ok ? "var(--ok)" : "var(--danger)" }}
                />
                <span className="mono" style={{ color: "var(--muted)" }}>
                  {sample.at.slice(11, 16)}
                </span>
                <span className="mono">{sample.latencyMs}ms</span>
                <span className="mono ml-auto" style={{ color: sample.ok ? "var(--muted)" : "var(--danger)" }}>
                  {sample.errorCode ?? "ok"}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[11px]" style={{ color: "var(--muted)" }}>
            Only reversible actions are applied automatically. Anything that changes what a caller sees
            is proposed, not executed.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------- breach ------------------------------- */

function BreachPanel() {
  const [index, setIndex] = useState(0);
  const template = breachTemplates[index];
  const assessment = useMemo(() => assessBreach(template.input), [template]);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-1.5">
        {breachTemplates.map((option, i) => (
          <button
            key={option.label}
            type="button"
            onClick={() => setIndex(i)}
            className="pill"
            style={
              index === i
                ? { background: "var(--foreground)", color: "var(--background)", borderColor: "var(--foreground)" }
                : undefined
            }
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <Pill tone={assessment.severity === "critical" ? "danger" : "brand"}>{assessment.severity}</Pill>
          <Pill>triage score {assessment.triageScore}</Pill>
          <Pill tone={assessment.notifyBoard ? "danger" : "ok"}>
            {assessment.notifyBoard ? "Board notice required" : "Board notice not triggered"}
          </Pill>
          <Pill>{template.input.affectedDataPrincipals.toLocaleString("en-IN")} principals</Pill>
        </div>
        <p className="mt-2 text-[13px]">{template.input.summary}</p>
      </div>

      <div className="grid gap-2">
        {assessment.obligations.map((obligation) => {
          const clock = breachClock(template.input.detectedAt, obligation.deadlineHours);
          return (
            <article key={obligation.authority} className="card p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[13px] font-medium">{obligation.authority}</span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Pill tone={obligation.mandatory ? "danger" : "neutral"}>
                    {obligation.mandatory ? "mandatory" : "if in scope"}
                  </Pill>
                  <Pill tone={clock.breached ? "danger" : "ok"}>
                    <Clock size={10} />
                    {clock.breached ? `${Math.abs(clock.remainingHours)}h overdue` : `${clock.remainingHours}h left`}
                  </Pill>
                </div>
              </div>
              <p className="mt-1 text-[12px]" style={{ color: "var(--muted)" }}>
                {obligation.obligation}
              </p>
              <p className="mono mt-1 text-[10.5px]" style={{ color: "var(--muted)" }}>
                {obligation.reference} · due {obligation.dueAt.slice(0, 16).replace("T", " ")}Z
              </p>
            </article>
          );
        })}
      </div>

      <div className="card p-4">
        <div className="flex items-center gap-2">
          <AlertTriangle size={14} style={{ color: "var(--brand)" }} />
          <p className="text-[13px] font-medium">Draft notice to Data Principals</p>
        </div>
        <p className="mt-1.5 text-[12.5px] leading-relaxed" style={{ color: "var(--muted)" }}>
          {assessment.principalNoticeText}
        </p>
      </div>
    </div>
  );
}

/* --------------------------------- kyc -------------------------------- */

const initialKyc: KycState = { ok: false, message: "" };

function KycPanel() {
  const [state, formAction, pending] = useActionState(tokeniseKyc, initialKyc);

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
      <form action={formAction} className="card p-4">
        <p className="eyebrow">Tokenise</p>
        <label className="mt-2 grid gap-1.5">
          <span className="text-[12px] font-medium">Aadhaar number</span>
          <input
            name="aadhaar"
            placeholder="2345 6789 0111"
            defaultValue="2345 6789 0111"
            className="mono h-9 rounded-lg px-2.5 text-[12.5px] outline-none"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          />
          <span className="text-[11px]" style={{ color: "var(--muted)" }}>
            The sample passes the Verhoeff check. Change one digit to see it rejected.
          </span>
        </label>
        <label className="mt-2 grid gap-1.5">
          <span className="text-[12px] font-medium">Purpose</span>
          <select
            name="purpose"
            className="h-9 rounded-lg px-2.5 text-[12.5px] outline-none"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            <option value="kyc_onboarding">KYC onboarding</option>
            <option value="account_recovery">Account recovery</option>
            <option value="regulatory_verification">Regulatory verification</option>
          </select>
        </label>
        <button type="submit" className="btn btn-brand mt-3 text-[12.5px]" disabled={pending}>
          <UserRoundCheck size={13} />
          {pending ? "Tokenising…" : "Tokenise"}
        </button>

        {state.message ? (
          <div
            className="mt-3 rounded-lg p-2.5 text-[12px]"
            style={{
              background: state.ok ? "var(--ok-soft)" : "var(--danger-soft)",
              border: `1px solid ${state.ok ? "var(--ok)" : "var(--danger)"}`,
              color: state.ok ? "var(--ok)" : "var(--danger)",
            }}
            role="status"
          >
            <p>{state.message}</p>
            {state.fallback ? (
              <p className="mt-1" style={{ color: "var(--foreground)" }}>
                Fallback: {state.fallback === "digilocker" ? "DigiLocker document fetch" : "video KYC"}.
              </p>
            ) : null}
          </div>
        ) : null}
      </form>

      <div className="card p-4">
        <p className="eyebrow">Result</p>
        {state.ok ? (
          <dl className="mt-2 grid gap-1.5 text-[12px]">
            {[
              ["token", state.tokenRef],
              ["hash", `${state.aadhaarHash?.slice(0, 32)}…`],
              ["salt version", String(state.saltVersion)],
              ["last four", state.last4],
              ["expires", state.expiresAt?.slice(0, 19).replace("T", " ")],
            ].map(([k, v]) => (
              <div key={k} className="flex items-start justify-between gap-3">
                <dt style={{ color: "var(--muted)" }}>{k}</dt>
                <dd className="mono text-right text-[11px]">{v}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-2 text-[12px]" style={{ color: "var(--muted)" }}>
            Nothing tokenised yet. The raw number is never returned, logged or stored — only the HMAC
            hash, a token reference and the last four digits survive the call.
          </p>
        )}
        <div className="mt-3 grid gap-1.5 text-[11.5px]" style={{ color: "var(--muted)" }}>
          <p>· Verhoeff check digit validated before hashing</p>
          <p>· salt version rotates, so a leaked hash can be invalidated without a re-KYC</p>
          <p>· a failed check returns a documented fallback, never a silent failure</p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------- voucher ------------------------------ */

function VoucherPanel() {
  const [index, setIndex] = useState(0);
  const sample = voucherSamples[index];
  const decision = useMemo(
    () =>
      assessVoucher({
        dpiitNumber: sample.dpiitNumber,
        gpuHours: sample.gpuHours,
        workload: sample.workload,
        entityName: sample.entityName,
        priorGpuHoursUsed: sample.priorGpuHoursUsed,
      }),
    [sample],
  );

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-1.5">
        {voucherSamples.map((option, i) => (
          <button
            key={option.entityName}
            type="button"
            onClick={() => setIndex(i)}
            className="pill"
            style={
              index === i
                ? { background: "var(--foreground)", color: "var(--background)", borderColor: "var(--foreground)" }
                : undefined
            }
          >
            {option.entityName}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <div className="card p-4">
          <p className="eyebrow">Request</p>
          <dl className="mt-2 grid gap-1.5 text-[12.5px]">
            {[
              ["entity", sample.entityName],
              ["DPIIT", sample.dpiitNumber],
              ["workload", sample.workload],
              ["requested", `${sample.gpuHours} GPU-hours`],
              ["used this year", `${sample.priorGpuHoursUsed} GPU-hours`],
              ["scheme ceiling", `${SCHEME_CEILING_GPU_HOURS} GPU-hours`],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-3">
                <dt style={{ color: "var(--muted)" }}>{k}</dt>
                <dd className="mono">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="card p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="eyebrow">Decision</p>
            <Pill tone={decision.eligible ? "ok" : "danger"}>{decision.state}</Pill>
            <Pill>{decision.grantedHours}h granted</Pill>
          </div>
          <ul className="mt-2 grid gap-1.5 text-[12px]" style={{ color: "var(--muted)" }}>
            {decision.reasons.map((reason) => (
              <li key={reason} className="flex gap-1.5">
                {decision.eligible ? (
                  <CheckCircle2 size={12} className="mt-0.5 shrink-0" style={{ color: "var(--ok)" }} />
                ) : (
                  <AlertTriangle size={12} className="mt-0.5 shrink-0" style={{ color: "var(--danger)" }} />
                )}
                <span>{reason}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[12px]">{decision.nextAction}</p>
        </div>
      </div>

      <p className="text-[11.5px]" style={{ color: "var(--muted)" }}>
        <Sparkles size={11} className="inline" /> The ceiling is checked before a request is filed, not
        after — an ineligible request that reaches the mission desk costs the applicant a review cycle.
      </p>
    </div>
  );
}
