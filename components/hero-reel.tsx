"use client";

import { useEffect, useState } from "react";

const REEL_FRAMES = [
  {
    num: "01",
    bg: "linear-gradient(180deg, rgba(10,10,10,.92) 0%, rgba(10,10,10,.35) 28%, rgba(10,10,10,.55) 65%, rgba(10,10,10,.98) 100%), radial-gradient(ellipse at 25% 60%, rgba(255,84,0,.28) 0%, transparent 55%), repeating-linear-gradient(-45deg, rgba(255,84,0,.12) 0 2px, transparent 2px 18px), linear-gradient(135deg,#1a0d00,#050505 60%,#1a1a1a)",
  },
  {
    num: "02",
    bg: "linear-gradient(180deg, rgba(10,10,10,.9) 0%, rgba(10,10,10,.4) 30%, rgba(10,10,10,.6) 70%, rgba(10,10,10,.98) 100%), radial-gradient(ellipse at 70% 30%, rgba(255,84,0,.22) 0%, transparent 50%), repeating-linear-gradient(45deg, rgba(255,255,255,.04) 0 2px, transparent 2px 20px), linear-gradient(135deg,#050505,#2a1200 70%)",
  },
  {
    num: "03",
    bg: "linear-gradient(180deg, rgba(10,10,10,.92) 0%, rgba(10,10,10,.3) 25%, rgba(10,10,10,.65) 70%, rgba(10,10,10,.98) 100%), radial-gradient(ellipse at 25% 60%, rgba(255,84,0,.18) 0%, transparent 55%), linear-gradient(135deg,#141414,#050505 55%,#3a0d00)",
  },
  {
    num: "04",
    bg: "linear-gradient(180deg, rgba(10,10,10,.88) 0%, rgba(10,10,10,.45) 35%, rgba(10,10,10,.5) 65%, rgba(10,10,10,.98) 100%), radial-gradient(ellipse at 80% 70%, rgba(255,84,0,.25) 0%, transparent 55%), linear-gradient(160deg,#050505,#1a1a1a 60%,#2a1200)",
  },
  {
    num: "05",
    bg: "linear-gradient(180deg, rgba(10,10,10,.92) 0%, rgba(10,10,10,.35) 28%, rgba(10,10,10,.6) 65%, rgba(10,10,10,.98) 100%), radial-gradient(ellipse at 25% 60%, rgba(255,84,0,.32) 0%, transparent 55%), linear-gradient(135deg,#2a0d00,#050505 60%)",
  },
];

export function HeroReelShell({
  liveLabel,
  children,
}: {
  liveLabel: string;
  children: React.ReactNode;
}) {
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setFrame((prev) => (prev + 1) % REEL_FRAMES.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [playing]);

  const progress = (frame + 1) / REEL_FRAMES.length;

  return (
    <div className="hero bg-textured">
      <div className="hero-reels" aria-hidden="true">
        {REEL_FRAMES.map((r, idx) => (
          <div
            key={r.num}
            className={`reel ${idx === frame ? "on" : ""}`}
            style={{ background: r.bg }}
          >
            <div className="scan-line" />
            <div className="reel-barbell">
              <svg viewBox="0 0 640 120" fill="currentColor" aria-hidden="true">
                <rect x="70" y="52" width="500" height="14" rx="4" />
                <rect x="30" y="18" width="18" height="84" rx="3" />
                <rect x="54" y="28" width="16" height="64" rx="3" />
                <rect x="76" y="38" width="14" height="44" rx="3" />
                <rect x="570" y="18" width="18" height="84" rx="3" />
                <rect x="550" y="28" width="16" height="64" rx="3" />
                <rect x="530" y="38" width="14" height="44" rx="3" />
                <rect x="10" y="42" width="14" height="36" rx="3" />
                <rect x="616" y="42" width="14" height="36" rx="3" />
              </svg>
            </div>
            <div className="reel-num">{r.num}</div>
          </div>
        ))}
      </div>

      <div className="hero-veil" />
      <div className="scan-line" />

      <div className="hero-inner">
        <div className="hero-meta">
          <div className="rec-label">
            <span className="rec-dot" />
            <span>{liveLabel}</span>
          </div>
          <button
            type="button"
            className={`sound-btn ${playing ? "" : "paused"}`}
            onClick={() => setPlaying((p) => !p)}
            aria-label="Toggle reel motion"
          >
            <span className="wave-wrap" aria-hidden="true">
              <span className="wave-bar" />
              <span className="wave-bar" />
              <span className="wave-bar" />
              <span className="wave-bar" />
              <span className="wave-bar" />
            </span>
            <span>{playing ? "Reel on" : "Reel paused"}</span>
          </button>
        </div>

        {children}

        <div className="hero-foot">
          <div className="flex items-center gap-4">
            <div className="avatar-row" aria-hidden="true">
              <div className="avatar">DL</div>
              <div className="avatar">SW</div>
              <div className="avatar">EL</div>
              <div className="avatar">DP</div>
              <div className="avatar accent">+13</div>
            </div>
            <div>
              <div className="mono-xs">Control plane modules</div>
              <div className="font-heading text-sm uppercase tracking-[0.08em] text-[#f5f5f5]">
                17 live modules · asia-south1
              </div>
            </div>
          </div>

          <div className="reel-progress">
            <div className="mono-xs">
              <span>{REEL_FRAMES[frame].num}</span> / 05
            </div>
            <div className="reel-bar">
              <i style={{ transform: `scaleX(${progress})` }} />
            </div>
            <button
              type="button"
              onClick={() => setFrame((f) => (f + 1) % REEL_FRAMES.length)}
              className="mono-xs accent hover:underline"
            >
              Next frame
            </button>
          </div>
        </div>
      </div>

      <div className="hero-ticker" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((dup) => (
            <span key={dup} className="inline-flex">
              {[
                "INDIA DIRECTORY",
                "STDIO WORKSPACE",
                "EVIDENCE LEDGER",
                "DPDP LAB",
                "RBI PRE-FLIGHT",
                "GLOBAL FEDERATION",
                "LLMS.TXT",
                "PLAYGROUND",
                "ASIA-SOUTH1",
                "MCP 2026-07-28",
              ].map((item) => (
                <span key={`${dup}-${item}`} className="item">
                  <span>{item}</span>
                  <i>•</i>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
