import { env } from "@/lib/env";

export const ALLOWED_REGIONS = ["asia-south1", "asia-south2"] as const;
export type AllowedRegion = (typeof ALLOWED_REGIONS)[number];

export interface ResidencyDecision {
  allowed: boolean;
  region: string;
  reason: string;
  /** HTTP status to answer with when the decision is a refusal. */
  status: 200 | 451;
}

/**
 * Data-residency gate. Every request that can touch stored personal data
 * passes through here; the deployment region is compared against the
 * permitted Indian regions rather than trusted from a header.
 */
export function checkResidency(
  requestedRegion: string | null,
  deploymentRegion: string = env().REGION_LOCK,
): ResidencyDecision {
  if (!env().DATA_RESIDENCY_ENFORCED) {
    return {
      allowed: true,
      region: deploymentRegion,
      reason: "residency enforcement disabled by configuration",
      status: 200,
    };
  }

  if (!(ALLOWED_REGIONS as readonly string[]).includes(deploymentRegion)) {
    return {
      allowed: false,
      region: deploymentRegion,
      reason: `deployment region ${deploymentRegion} is outside the Indian residency boundary`,
      status: 451,
    };
  }

  if (requestedRegion && !(ALLOWED_REGIONS as readonly string[]).includes(requestedRegion)) {
    return {
      allowed: false,
      region: requestedRegion,
      reason: `requested region ${requestedRegion} is outside the Indian residency boundary`,
      status: 451,
    };
  }

  return {
    allowed: true,
    region: deploymentRegion,
    reason: "request served inside the Indian residency boundary",
    status: 200,
  };
}

/** RFC 7725 style body used by the 451 responses. */
export function residencyUnavailableBody(decision: ResidencyDecision): {
  error: string;
  reason: string;
  region: string;
  documentation: string;
} {
  return {
    error: "unavailable_for_legal_reasons",
    reason: decision.reason,
    region: decision.region,
    documentation: "https://www.mcpserver.in/compliance/dpdp",
  };
}
