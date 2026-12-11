import Link from "next/link";

export default function NotFound() {
  return (
    <div className="shell flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="mono text-[11px]" style={{ color: "var(--brand)" }}>
        404 · not_found
      </p>
      <h1 className="h2 mt-3">That page is not in the ledger</h1>
      <p className="lede mt-3 max-w-[52ch]">
        A deprecated server still resolves — its status changes, it is not deleted. So a 404 here means
        the path never existed rather than that something was removed.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link href="/servers" className="btn btn-brand">
          Browse the directory
        </Link>
        <Link href="/" className="btn btn-ghost">
          Home
        </Link>
      </div>
    </div>
  );
}
