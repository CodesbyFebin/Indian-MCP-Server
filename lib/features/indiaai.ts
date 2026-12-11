export type VoucherState = "requested" | "under_review" | "approved" | "redeemed" | "rejected";

export interface VoucherRequest {
  dpiitNumber: string;
  gpuHours: number;
  workload: "training" | "inference" | "fine_tuning";
  entityName: string;
  priorGpuHoursUsed: number;
}

export interface VoucherDecision {
  eligible: boolean;
  state: VoucherState;
  grantedHours: number;
  ceilingHours: number;
  reasons: string[];
  nextAction: string;
}

/** Scheme ceiling per recognised startup, in GPU-hours, per financial year. */
export const SCHEME_CEILING_GPU_HOURS = 5000;
const DPIIT_RE = /^DIPP\d{5,10}$/i;

/**
 * IndiaAI compute voucher eligibility.
 *
 * The ceiling is checked before a request is filed, not after: an ineligible
 * request that reaches the mission desk costs the applicant a review cycle
 * for no reason.
 */
export function assessVoucher(request: VoucherRequest): VoucherDecision {
  const reasons: string[] = [];
  let eligible = true;

  if (!DPIIT_RE.test(request.dpiitNumber.trim())) {
    eligible = false;
    reasons.push("DPIIT recognition number does not match the DIPP-prefixed format");
  }

  if (request.gpuHours <= 0) {
    eligible = false;
    reasons.push("Requested GPU hours must be greater than zero");
  }

  const remaining = SCHEME_CEILING_GPU_HOURS - request.priorGpuHoursUsed;
  if (remaining <= 0) {
    eligible = false;
    reasons.push(`Annual ceiling of ${SCHEME_CEILING_GPU_HOURS} GPU-hours is already exhausted`);
  } else if (request.gpuHours > remaining) {
    reasons.push(
      `Requested ${request.gpuHours}h exceeds the ${remaining}h remaining on the annual ceiling — the request is capped, not rejected`,
    );
  }

  if (request.workload === "training" && request.gpuHours < 100) {
    reasons.push("Training workloads under 100 GPU-hours are usually served by the inference pool instead");
  }

  const grantedHours = eligible ? Math.min(request.gpuHours, Math.max(0, remaining)) : 0;

  return {
    eligible,
    state: eligible ? "requested" : "rejected",
    grantedHours,
    ceilingHours: SCHEME_CEILING_GPU_HOURS,
    reasons: reasons.length > 0 ? reasons : ["Within scheme ceiling, DPIIT recognised, workload supported"],
    nextAction: eligible
      ? "Filed with the IndiaAI mission desk; status moves to under_review within 2 working days."
      : "Fix the flagged items and resubmit — no request has been filed.",
  };
}

const TRANSITIONS: Record<VoucherState, VoucherState[]> = {
  requested: ["under_review", "rejected"],
  under_review: ["approved", "rejected"],
  approved: ["redeemed"],
  redeemed: [],
  rejected: [],
};

export function canTransition(from: VoucherState, to: VoucherState): boolean {
  return TRANSITIONS[from].includes(to);
}

export const voucherSamples = [
  { entityName: "Kochi Indic Speech Labs", dpiitNumber: "DIPP48211", gpuHours: 1200, workload: "training" as const, priorGpuHoursUsed: 400 },
  { entityName: "Pepper Route Analytics", dpiitNumber: "DIPP90122", gpuHours: 4800, workload: "fine_tuning" as const, priorGpuHoursUsed: 1500 },
  { entityName: "Unregistered Collective", dpiitNumber: "X-1182", gpuHours: 300, workload: "inference" as const, priorGpuHoursUsed: 0 },
];
