"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";

export interface ForgeItem {
  num: string;
  filter: "directory" | "developer" | "compliance";
  kicker: string;
  tag: string;
  title: string;
  description: string;
  meta: { label: string; value: string }[];
  href: string;
  cta: string;
  gradient: string;
}

const FILTERS: { id: "all" | ForgeItem["filter"]; label: string }[] = [
  { id: "all", label: "All forges" },
  { id: "directory", label: "Directory" },
  { id: "developer", label: "STDIO & Build" },
  { id: "compliance", label: "Compliance & Ledger" },
];

export function ForgesGrid({ items }: { items: ForgeItem[] }) {
  const [filter, setFilter] = useState<"all" | ForgeItem["filter"]>("all");
  const visible = filter === "all" ? items : items.filter((item) => item.filter === filter);

  return (
    <div>
      <div className="sec-head">
        <div className="col-l">
          <div className="section-marker mb-[18px]">
            <span>02 — The Forges</span>
          </div>
          <h2 className="elite-h2">
            Six forges.
            <br />
            <span className="text-stroke">One control plane.</span>
            <br />
            <span className="accent">Live registry.</span>
          </h2>
        </div>

        <div className="col-r">
          <p className="sec-lede">
            Every forge is a working module of the same platform: the India directory, STDIO
            Workspace, the SHA-256 evidence ledger, and DPDP/RBI compliance labs all read from one{" "}
            <span className="mono text-[#f5f5f5]">asia-south1</span> control plane.
          </p>
          <div className="pill-row" role="tablist" aria-label="Filter forges">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={`goal-pill ${filter === f.id ? "active" : ""}`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="forge-grid">
        {visible.map((item) => (
          <article key={item.num} className="program-card notch-corner">
            <div className="forge-media" style={{ background: item.gradient }}>
              <div className="forge-hazard hazard" />
              <div className="forge-big">{item.num}</div>
              <div className="forge-kicker">{item.kicker}</div>
              <div className="forge-tag">{item.tag}</div>
            </div>

            <div className="forge-body">
              <h3>{item.title}</h3>
              <p>{item.description}</p>

              <dl className="forge-meta">
                {item.meta.map((m) => (
                  <div key={m.label}>
                    <dt>{m.label}</dt>
                    <dd>{m.value}</dd>
                  </div>
                ))}
              </dl>

              <Link href={item.href} className="forge-link group">
                <span className="link-underline">{item.cta}</span>
                <ArrowRight
                  size={15}
                  className="transition-transform group-hover:translate-x-1"
                  aria-hidden
                />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
