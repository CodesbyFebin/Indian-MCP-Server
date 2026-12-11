"use client";

import Link from "next/link";
import { useState } from "react";

export interface DocsIndexItem {
  title: string;
  summary: string;
  path: string;
  slug: string;
  category: string;
}

export function DocsHubIndex({ entries }: { entries: DocsIndexItem[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const needle = query.trim().toLowerCase();
  const filtered = entries.filter((entry) =>
    (!category || entry.category === category)
    && (entry.title + " " + entry.path + " " + entry.summary).toLowerCase().includes(needle));
  const categories = Array.from(new Set(entries.map((entry) => entry.category)));

  return (
    <section aria-labelledby="docs-index-heading" className="space-y-4">
      <h2 className="h2" id="docs-index-heading">Documentation index</h2>
      <div className="flex flex-wrap items-end gap-3">
        <label className="grid min-w-0 gap-1">
          <span>Search documentation</span>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)}
            placeholder="Search titles and descriptions" className="w-full rounded border p-2 sm:w-72" style={{ background: "var(--surface)" }} />
        </label>
        <label className="grid gap-1">
          <span>Topic</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}
            className="max-w-full rounded border p-2" style={{ background: "var(--surface)" }}>
            <option value="">All topics</option>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
      </div>
      <p role="status">{filtered.length} documents found.</p>
      <ul className="grid gap-4 md:grid-cols-2">
        {filtered.map((entry) => (
          <li key={entry.slug} className="card space-y-2 p-4">
            <h3 className="font-semibold"><Link href={entry.path} className="link-underline">{entry.title}</Link></h3>
            <p className="text-sm">{entry.summary}</p>
            <a href={`/llms.mdx/docs/${entry.slug}/content.md`} className="text-sm underline">Raw Markdown</a>
          </li>
        ))}
      </ul>
    </section>
  );
}
