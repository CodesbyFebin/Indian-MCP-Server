export type BreachSeverity = "low" | "medium" | "high" | "critical";
export type BreachCategory =
  | "unauthorised_access"
  | "data_leak"
  | "ransomware"
  | "insider"
  | "misconfiguration"
  | "supply_chain";

export interface BreachInput {
  detectedAt: string;
  severity: BreachSeverity;
  category: BreachCategory;
  affectedDataPrincipals: number;
  summary: string;
  containsSensitiveIdentity: boolean;
}

export interface Obligation {
  authority: "Data Protection Board" | "Data Principals" | "CERT-In" | "RBI";
  obligation: string;
  deadlineHours: number;
  dueAt: string;
  mandatory: boolean;
  reference: string;
}

export interface BreachAssessment {
  severity: BreachSeverity;
  triageScore: number;
  notifyBoard: boolean;
  obligations: Obligation[];
  containsSensitiveIdentity: boolean;
  principalNoticeText: string;
}

const SEVERITY_WEIGHT: Record<BreachSeverity, number> = {
  low: 10,
  medium: 30,
  high: 60,
  critical: 85,
};

function due(detectedAt: string, hours: number): string {
  return new Date(new Date(detectedAt).getTime() + hours * 3600 * 1000).toISOString();
}

/**
 * DPDP Rules 2025 breach triage.
 *
 * The Board notification is not optional once a breach is "likely to cause
 * harm" — the score below is the documented threshold this deployment uses to
 * decide that, so an incident is never filed late because someone had to
 * debate it at 2am. CERT-In's 6-hour cyber-incident window runs in parallel
 * and is independent of the DPDP duty.
 */
export function assessBreach(input: BreachInput): BreachAssessment {
  const scale = Math.min(35, Math.log10(Math.max(1, input.affectedDataPrincipals)) * 7);
  const sensitive = input.containsSensitiveIdentity ? 25 : 0;
  const score = Math.round(SEVERITY_WEIGHT[input.severity] + scale + sensitive);
  const notifyBoard = score >= 45;

  const obligations: Obligation[] = [
    {
      authority: "Data Protection Board",
      obligation: "Notify the Board of the personal data breach with the prescribed particulars",
      deadlineHours: 72,
      dueAt: due(input.detectedAt, 72),
      mandatory: notifyBoard,
      reference: "DPDP Rules 2025, breach notification",
    },
    {
      authority: "Data Principals",
      obligation: "Inform each affected Data Principal in clear and plain language",
      deadlineHours: 72,
      dueAt: due(input.detectedAt, 72),
      mandatory: notifyBoard,
      reference: "DPDP Act 2023 s.8(6)",
    },
    {
      authority: "CERT-In",
      obligation: "Report the cyber security incident in the prescribed format",
      deadlineHours: 6,
      dueAt: due(input.detectedAt, 6),
      mandatory: true,
      reference: "CERT-In Directions 2022, para 3(ii)",
    },
  ];

  if (input.category === "supply_chain" || input.category === "ransomware") {
    obligations.push({
      authority: "RBI",
      obligation: "File the cyber incident return if a regulated payment system is in scope",
      deadlineHours: 24,
      dueAt: due(input.detectedAt, 24),
      mandatory: false,
      reference: "RBI Cyber Security Framework, incident reporting",
    });
  }

  const principalNoticeText = [
    `What happened: ${input.summary}`,
    `What data: ${input.containsSensitiveIdentity ? "identity and contact details" : "contact details"} of ${input.affectedDataPrincipals} people.`,
    "What we are doing: contained, rotated credentials, and notified the Data Protection Board.",
    "What you can do: watch for unexpected OTP requests, and contact dpo@mcpserver.in for any question.",
  ].join(" ");

  return {
    severity: input.severity,
    triageScore: score,
    notifyBoard,
    obligations,
    containsSensitiveIdentity: input.containsSensitiveIdentity,
    principalNoticeText,
  };
}

export function breachClock(detectedAt: string, deadlineHours: number): {
  remainingHours: number;
  breached: boolean;
} {
  const remaining = (new Date(detectedAt).getTime() + deadlineHours * 3600 * 1000 - Date.now()) / 3600000;
  return { remainingHours: Math.round(remaining * 10) / 10, breached: remaining < 0 };
}

export const breachTemplates: { label: string; input: BreachInput }[] = [
  {
    label: "Leaked tool response (contact data)",
    input: {
      detectedAt: "2026-12-11T02:10:00.000Z",
      severity: "medium",
      category: "data_leak",
      affectedDataPrincipals: 1420,
      summary: "A cached tool response exposed customer phone numbers to a second tenant.",
      containsSensitiveIdentity: false,
    },
  },
  {
    label: "Aadhaar token store misconfiguration",
    input: {
      detectedAt: "2026-12-10T18:40:00.000Z",
      severity: "critical",
      category: "misconfiguration",
      affectedDataPrincipals: 18300,
      summary: "A staging bucket with tokenised KYC records was readable without authentication.",
      containsSensitiveIdentity: true,
    },
  },
  {
    label: "Supply-chain compromise in a wrapper",
    input: {
      detectedAt: "2026-12-09T22:05:00.000Z",
      severity: "high",
      category: "supply_chain",
      affectedDataPrincipals: 340,
      summary: "An upstream payments wrapper shipped a dependency that logged request bodies.",
      containsSensitiveIdentity: false,
    },
  },
];
