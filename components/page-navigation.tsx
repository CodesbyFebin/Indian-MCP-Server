import Link from "next/link";
import { pageHref, type QueryParams } from "@/lib/pagination";

export function PageNavigation({ path, params, page, pages }: {
  path: string; params: QueryParams; page: number; pages: number;
}) {
  return (
    <nav className="flex flex-wrap items-center gap-3" aria-label="Pagination">
      {page > 1 && <Link className="btn btn-ghost" prefetch={false} href={pageHref(path, params, page - 1)}>Previous</Link>}
      <span>Page {page} of {pages}</span>
      {page < pages && <Link className="btn btn-ghost" prefetch={false} href={pageHref(path, params, page + 1)}>Next</Link>}
    </nav>
  );
}
