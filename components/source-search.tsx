"use client";

import { useState, type FormEvent } from "react";

interface Match {
  path: string;
  url: string;
  line: number;
  text: string;
}

export function SourceSearch() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get("q");
    if (typeof query !== "string" || !query.trim()) return;
    setLoading(true);
    setMatches([]);
    try {
      const response = await fetch("/code/search.json?" + new URLSearchParams({ q: query }));
      if (!response.ok) throw new Error("Search failed");
      const data: { matches: Match[] } = await response.json();
      setMatches(data.matches);
      setStatus(`${data.matches.length} matching source lines.`);
    } catch {
      setStatus("Source search is currently unavailable.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card space-y-4 p-6" aria-label="Search the source">
      <form onSubmit={search} className="flex flex-wrap items-end gap-2">
        <label className="grid min-w-0 gap-1">Search source text
          <input type="search" name="q" required maxLength={120}
            className="w-full rounded border p-2 sm:w-72" style={{ background: "var(--surface)" }} />
        </label>
        <button type="submit" disabled={loading} className="btn btn-brand">Search</button>
      </form>
      <p role="status">{status}</p>
      <ul className="space-y-3">
        {matches.map((match) => <li key={`${match.path}:${match.line}`} className="overflow-wrap-anywhere">
          <a className="link-underline break-all" href={match.url}>{match.path}:{match.line}</a>
          <div className="mono break-all text-sm">{match.text}</div>
        </li>)}
      </ul>
    </section>
  );
}
