"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // In production this is where the error would be forwarded to the
    // observability pipeline, with the digest as the correlation id.
    console.error("route error", error.digest ?? error.message);
  }, [error]);

  return (
    <div className="shell flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="mono text-[11px]" style={{ color: "var(--danger)" }}>
        500 · route_error
      </p>
      <h1 className="h2 mt-3">Something failed while rendering this page</h1>
      <p className="lede mt-3 max-w-[54ch]">
        The failure was logged with a digest, so a support request can be traced to the exact render.
        Retrying is safe — no page on this site performs a write during render.
      </p>
      {error.digest ? (
        <p className="mono mt-2 text-[11px]" style={{ color: "var(--muted)" }}>
          digest {error.digest}
        </p>
      ) : null}
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={reset} className="btn btn-brand">
          Try again
        </button>
        <Link href="/" className="btn btn-ghost">
          Home
        </Link>
      </div>
    </div>
  );
}
