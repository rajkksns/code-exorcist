"use client";

import React from "react";
import { AlertTriangle, Check, ExternalLink, FileCode2, Ghost, PackageX, Skull, Sparkles } from "lucide-react";
import type { CurseFinding } from "@/lib/types";

interface TombstoneCardProps {
  finding: CurseFinding;
  selected: boolean;
  inspected: boolean;
  banished: boolean;
  lanternMode: boolean;
  onToggleSelect: (id: string) => void;
  onInspect: (finding: CurseFinding) => void;
}

const SEVERITY_STYLES: Record<
  CurseFinding["severity"],
  { border: string; badge: string; glow: string; label: string }
> = {
  critical: {
    border: "border-crimson/70 hover:border-crimson",
    badge: "bg-crimson/20 text-rose-200 border-crimson/50",
    glow: "shadow-[0_0_25px_rgba(244,63,94,0.18)]",
    label: "CRITICAL HEX",
  },
  high: {
    border: "border-amberCandle/65 hover:border-amberCandle",
    badge: "bg-amberCandle/20 text-amber-200 border-amberCandle/50",
    glow: "shadow-[0_0_20px_rgba(245,158,11,0.14)]",
    label: "HIGH CURSE",
  },
  medium: {
    border: "border-eldritch/60 hover:border-eldritch",
    badge: "bg-eldritch/20 text-purple-200 border-eldritch/45",
    glow: "shadow-[0_0_18px_rgba(168,85,247,0.14)]",
    label: "HAUNTED",
  },
  low: {
    border: "border-spectral/45 hover:border-spectral",
    badge: "bg-spectral/15 text-emerald-200 border-spectral/40",
    glow: "shadow-[0_0_14px_rgba(52,211,153,0.1)]",
    label: "WHISPER",
  },
};

function CurseIcon({ type }: { type: CurseFinding["curseType"] }) {
  switch (type) {
    case "cve-curse":
      return <AlertTriangle className="h-4 w-4 text-crimson animate-pulse-rune" />;
    case "zombie-dep":
      return <PackageX className="h-4 w-4 text-amberCandle" />;
    case "ancient-relic":
      return <Skull className="h-4 w-4 text-purple-300" />;
    case "ghost-file":
      return <Ghost className="h-4 w-4 text-spectral" />;
    default:
      return <FileCode2 className="h-4 w-4 text-rose-300" />;
  }
}

export function TombstoneCard({
  finding,
  selected,
  inspected,
  banished,
  lanternMode,
  onToggleSelect,
  onInspect,
}: TombstoneCardProps) {
  const sev = SEVERITY_STYLES[finding.severity];
  const minHeightClass =
    finding.estimatedKb >= 500
      ? "min-h-[250px]"
      : finding.estimatedKb >= 100
        ? "min-h-[225px]"
        : "min-h-[205px]";

  return (
    <div
      onClick={() => onInspect(finding)}
      className={[
        "group relative flex flex-col justify-between cursor-pointer select-none transition-all duration-300",
        "rounded-t-[44px] rounded-b-xl border p-5 backdrop-blur-md",
        minHeightClass,
        lanternMode ? "bg-[#11121f]/90" : "bg-crypt",
        sev.border,
        sev.glow,
        inspected ? "ring-2 ring-amberCandle/80" : "",
        banished ? "animate-banish pointer-events-none" : "hover:-translate-y-1",
      ].join(" ")}
    >
      {/* Dynamic SVG Cobwebs scaled by cobwebLevel (1..3) */}
      {finding.cobwebLevel > 0 && (
        <svg
          aria-hidden="true"
          viewBox="0 0 80 80"
          className="pointer-events-none absolute right-2 top-3 h-16 w-16 text-slate-300/25"
        >
          <path d="M80 0 L20 20 M80 0 L42 42 M80 0 L62 64" stroke="currentColor" strokeWidth="1" fill="none" />
          <path d="M58 6 Q58 24 74 26" stroke="currentColor" strokeWidth="0.9" fill="none" />
          {finding.cobwebLevel >= 2 && (
            <path d="M40 12 Q42 36 68 42" stroke="currentColor" strokeWidth="0.9" fill="none" />
          )}
          {finding.cobwebLevel >= 3 && (
            <path d="M24 18 Q30 50 62 58" stroke="currentColor" strokeWidth="0.9" fill="none" />
          )}
        </svg>
      )}

      {/* Top Arch Header */}
      <div>
        <div className="mb-3 flex items-center justify-between gap-2 pt-1">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-wider ${sev.badge}`}
          >
            <CurseIcon type={finding.curseType} />
            {sev.label}
          </span>

          <button
            type="button"
            aria-label={`Select ${finding.title} for exorcism`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleSelect(finding.id);
            }}
            className={[
              "z-10 flex h-6 w-6 items-center justify-center rounded-md border transition-colors",
              selected
                ? "border-spectral bg-spectral/25 text-spectral"
                : "border-white/20 bg-black/30 text-transparent hover:border-white/50",
            ].join(" ")}
          >
            <Check className="h-3.5 w-3.5" />
          </button>
        </div>

        <h3 className="font-gothic text-base font-bold tracking-wide text-parchment group-hover:text-amber-200 transition-colors line-clamp-2">
          {finding.title}
        </h3>

        <p className="mt-1 font-mono text-xs text-slate-400 truncate" title={finding.target}>
          {finding.target}
          {finding.line ? `:${finding.line}` : ""}
        </p>

        {/* CVE Blood Runes */}
        {finding.cveIds.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {finding.cveIds.map((cve, idx) => (
              <a
                key={cve}
                href={finding.cveUrls[idx] || `https://osv.dev/vulnerability/${cve}`}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 rounded border border-crimson/50 bg-crimson/15 px-1.5 py-0.5 font-mono text-[10px] text-rose-200 hover:bg-crimson/30"
              >
                {cve}
                <ExternalLink className="h-2.5 w-2.5" />
              </a>
            ))}
          </div>
        )}

        {/* Epitaph */}
        <p className="mt-3 border-l-2 border-white/10 pl-2.5 text-xs italic leading-relaxed text-slate-300/90 line-clamp-3">
          {finding.epitaph}
        </p>
      </div>

      {/* Tombstone Base Metrics */}
      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-2.5 font-mono text-[11px] text-slate-400">
        <span>
          Weight: <strong className="text-parchment">{finding.estimatedKb} KB</strong>
        </span>
        {finding.monthsStale > 0 ? (
          <span>Stale: {finding.monthsStale}m</span>
        ) : (
          <span className="inline-flex items-center gap-1 text-spectral/90">
            <Sparkles className="h-3 w-3" />
            Ready
          </span>
        )}
      </div>
    </div>
  );
}
