"use client";

import { LogIn } from "lucide-react";
import { useActionState } from "react";
import { signInAsDemo } from "@/app/actions/session";

export function SignInCard({ next }: { next?: string }) {
  const [status, formAction, pending] = useActionState<string | null, FormData>(async () => signInAsDemo(), null);

  return (
    <div className="card mx-auto mt-16 max-w-lg p-8 text-center">
      <div
        className="mx-auto grid h-11 w-11 place-items-center rounded-xl"
        style={{ background: "var(--brand-soft)", color: "var(--brand-strong)" }}
      >
        <LogIn size={18} />
      </div>
      <h1 className="mt-4 text-[18px] font-semibold tracking-tight">Console access</h1>
      <p className="mt-2 text-[13px] leading-relaxed" style={{ color: "var(--muted)" }}>
        Authenticate to the tenant console. Signing in creates a signed session cookie for the{" "}
        <span className="mono">Example workspace</span> tenant — the same tenant the seeded audit log,
        deployments and evidence rows belong to.
        {next ? (
          <>
            {" "}
            You were heading to <span className="mono">{next}</span>.
          </>
        ) : null}
      </p>

      <form action={formAction} className="mt-5">
        <button type="submit" className="btn btn-brand w-full" disabled={pending}>
          {pending ? "Signing in…" : "Continue as Example workspace tenant"}
        </button>
      </form>
      {status && <p className="mt-3 text-sm" role="status">{status}</p>}

      <p className="mono mt-4 text-[11px]" style={{ color: "var(--muted)" }}>
        This button is for the shared demo environment.
      </p>
    </div>
  );
}
