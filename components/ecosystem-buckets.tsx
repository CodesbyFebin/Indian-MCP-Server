"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CLIENT_INTEGRATIONS,
  ENTERPRISE_CONTROLS,
  SDK_PATTERNS,
  SPEC_SECTIONS,
  TROUBLESHOOTING_QAS,
} from "@/lib/data/ecosystem";

type BucketId = "clients" | "sdk" | "troubleshooting" | "enterprise";

export function EcosystemBuckets() {
  const [activeBucket, setActiveBucket] = useState<BucketId>("clients");
  const [openQaIndex, setOpenQaIndex] = useState<number>(0);

  return (
    <section className="shell hairline py-14" aria-labelledby="ecosystem-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">MCP Server Guides &amp; Architecture S1–S6</p>
          <h2 id="ecosystem-heading" className="h2 mt-2">
            Clients, SDKs, Troubleshooting, Enterprise &amp; Specs
          </h2>
        </div>
        <Link href="/llms.txt" className="pill pill-brand">
          Machine-Readable /llms.txt
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Ecosystem Buckets">
        {(
          [
            { id: "clients", label: "Bucket 2 · Clients (10)" },
            { id: "sdk", label: "Bucket 3 · Builder & SDK (10)" },
            { id: "troubleshooting", label: "Bucket 4 · Troubleshooting (10)" },
            { id: "enterprise", label: "Bucket 5 · Enterprise (10)" },
          ] as const
        ).map((tab) => {
          const active = activeBucket === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveBucket(tab.id)}
              className={active ? "btn btn-brand" : "btn btn-ghost"}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeBucket === "clients" && (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {CLIENT_INTEGRATIONS.map((client) => (
            <article key={client.name} className="card card-hover p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold">{client.name}</h3>
                <span className="pill pill-brand">{client.transport}</span>
              </div>
              <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>
                {client.notes}
              </p>
            </article>
          ))}
        </div>
      )}

      {activeBucket === "sdk" && (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {SDK_PATTERNS.map((sdk) => (
            <article key={sdk.title} className="card p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold">{sdk.title}</h3>
                <span className="pill">{sdk.lang}</span>
              </div>
              <pre className="code-block mt-3">{sdk.snippet}</pre>
            </article>
          ))}
        </div>
      )}

      {activeBucket === "troubleshooting" && (
        <div className="mt-6 space-y-3">
          {TROUBLESHOOTING_QAS.map((item, idx) => {
            const isOpen = openQaIndex === idx;
            return (
              <div key={item.q} className="card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenQaIndex(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 p-4 text-left text-sm font-semibold"
                >
                  <span>
                    {idx + 1}. {item.q}
                  </span>
                  <span className="mono text-xs" style={{ color: "var(--brand)" }}>
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {isOpen && (
                  <div className="border-t px-4 py-3 text-sm" style={{ color: "var(--muted)" }}>
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {activeBucket === "enterprise" && (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {ENTERPRISE_CONTROLS.map((ctrl) => (
            <article key={ctrl.title} className="card card-hover p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold">{ctrl.title}</h3>
                <span className="pill pill-brand">{ctrl.tag}</span>
              </div>
              <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>
                {ctrl.desc}
              </p>
            </article>
          ))}
        </div>
      )}

      {/* Architecture S1-S6 */}
      <div className="mt-12">
        <p className="eyebrow">System Architecture</p>
        <h3 className="h2 mt-1 text-xl">Specifications S1–S6</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {SPEC_SECTIONS.map((spec) => (
            <Link key={spec.id} href={spec.href} className="card card-hover block p-5">
              <span className="pill pill-brand">{spec.id}</span>
              <h4 className="mt-3 text-base font-semibold">{spec.title}</h4>
              <p className="mt-1.5 text-sm" style={{ color: "var(--muted)" }}>
                {spec.desc}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
