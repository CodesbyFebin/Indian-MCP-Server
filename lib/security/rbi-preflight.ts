export interface RbiConfigInput {
  mfaEnabled: boolean;
  sessionTimeoutMinutes: number;
  auditLoggingEnabled: boolean;
  tlsEnforced: boolean;
  region: string;
}

export interface RbiCheckResult {
  passed: boolean;
  violations: string[];
}

export function runRbiPreflight(config: RbiConfigInput): RbiCheckResult {
  const violations: string[] = [];

  if (!config.mfaEnabled) {
    violations.push("MFA must be enabled for privileged control-plane access.");
  }
  if (config.sessionTimeoutMinutes <= 0 || config.sessionTimeoutMinutes > 15) {
    violations.push("Idle session timeout must be between 1 and 15 minutes.");
  }
  if (!config.auditLoggingEnabled) {
    violations.push("Immutable audit logging must be enabled.");
  }
  if (!config.tlsEnforced) {
    violations.push("TLS 1.2+ transport encryption is mandatory.");
  }
  if (config.region !== "asia-south1" && config.region !== "asia-south2") {
    violations.push("Data localization requires an Indian region (asia-south1 or asia-south2).");
  }

  return {
    passed: violations.length === 0,
    violations,
  };
}
