"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { getRepository } from "@/lib/db/repository";
import { getSession } from "@/lib/auth/session";
import { slugify } from "@/lib/utils";

const deploySchema = z.object({
  name: z
    .string()
    .min(3, "Name needs at least 3 characters")
    .max(48)
    .regex(/^[a-z0-9][a-z0-9-]*$/, "Lowercase letters, digits and dashes only"),
  image: z
    .string()
    .min(5, "Image reference is required")
    .regex(/^[\w./:@-]+:[\w.-]+$/, "Use registry/image:tag"),
  region: z.enum(["asia-south1", "asia-south2"]),
  transport: z.enum(["streamable_http", "stdio"]),
  destructiveTools: z.coerce.number().int().min(0).max(50),
});

export interface DeployState {
  ok: boolean;
  message: string;
  endpoint?: string;
  fieldErrors?: Record<string, string>;
}

/**
 * Server Action: create a deployment.
 *
 * `updateTag` gives the writer read-your-writes semantics on the tag the console
 * reads, and `revalidatePath` refreshes the page shell. Neither is a cache
 * clear — a publish is visible immediately to the person who made it, and to
 * everyone else on the next revalidation.
 */
export async function deployServer(_prev: DeployState, formData: FormData): Promise<DeployState> {
  const session = await getSession();
  if (!session) {
    return { ok: false, message: "Sign in to deploy a server." };
  }

  const parsed = deploySchema.safeParse({
    name: formData.get("name"),
    image: formData.get("image"),
    region: formData.get("region"),
    transport: formData.get("transport"),
    destructiveTools: formData.get("destructiveTools") ?? 0,
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, message: "Check the highlighted fields.", fieldErrors };
  }

  if (parsed.data.transport === "stdio" && parsed.data.destructiveTools > 0) {
    return {
      ok: false,
      message:
        "A stdio server with destructive tools cannot be hosted here: there is no gateway in the call path to enforce a confirmation gate. Run it locally, or switch to streamable HTTP.",
      fieldErrors: { transport: "stdio + destructive tools is refused" },
    };
  }

  const repo = getRepository();
  const deployment = await repo.createDeployment({
    tenantId: session.tenantId,
    name: parsed.data.name,
    slug: slugify(parsed.data.name),
    image: parsed.data.image,
    region: parsed.data.region,
  });

  updateTag("deployments");
  revalidatePath("/deploy");
  revalidatePath("/dashboard");

  return {
    ok: true,
    message: `Queued ${deployment.slug} in ${deployment.region}. Build starts in a few seconds; the endpoint is provisioned before the first request is accepted.`,
    endpoint: deployment.endpoint,
  };
}

export interface AppendEvidenceState {
  ok: boolean;
  message: string;
  proofHash?: string;
}

/** Appends a ledger row. Never updates: a correction is a new row. */
export async function appendEvidenceAction(
  _prev: AppendEvidenceState,
  formData: FormData,
): Promise<AppendEvidenceState> {
  const session = await getSession();
  if (!session) return { ok: false, message: "Sign in to append evidence." };

  const schema = z.object({
    serverId: z.string().min(3),
    claim: z.string().min(12, "A claim must be a full, falsifiable sentence").max(400),
    sourceType: z.enum(["registry_query", "package_listing", "spec_clause", "repo_commit"]),
    sourceUrl: z.string().url("Source must be a URL a stranger can open"),
  });

  const parsed = schema.safeParse({
    serverId: formData.get("serverId"),
    claim: formData.get("claim"),
    sourceType: formData.get("sourceType"),
    sourceUrl: formData.get("sourceUrl"),
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid evidence row" };
  }

  const repo = getRepository();
  const row = await repo.appendEvidence({
    serverId: parsed.data.serverId,
    claim: parsed.data.claim,
    sourceType: parsed.data.sourceType,
    sourceUrl: parsed.data.sourceUrl,
    verifiedBy: session.email,
  });

  updateTag("servers");
  revalidatePath("/audit");

  return {
    ok: true,
    message: "Row appended. The ledger has no update path, so this claim now supersedes any earlier one.",
    proofHash: row.proofHash,
  };
}
