"use client";

import React, { useState } from "react";
import {
  AlertOctagon,
  FileCode2,
  Flame,
  FolderGit2,
  Github,
  Ghost,
  Loader2,
  PackageX,
  Skull,
  Sparkles,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import {
  playExorcismChord,
  playScanBell,
  setCathedralAmbience,
} from "@/lib/audio/cathedral-synth";
import { PRESET_REPOS } from "@/lib/presets/sample-repos";
import { ExorcismModal } from "./ExorcismModal";
import { GraveyardCanvas } from "./GraveyardCanvas";
import { KiroShowcaseModal } from "./KiroShowcaseModal";
import type { ExorcismPlan, RepositorySnapshot, ScanReport } from "@/lib/types";

interface ExorcistDashboardProps {
  initialReport: ScanReport;
  initialSnapshot: RepositorySnapshot;
}

const DEFAULT_CUSTOM_PKG = `{
  "name": "my-haunted-service",
  "version": "1.0.0",
  "dependencies": {
    "lodash": "4.17.15",
    "moment": "^2.29.1",
    "axios": "^1.6.0",
    "chalk": "^5.3.0"
  }
}`;

const DEFAULT_CUSTOM_CODE = `import moment from "moment";\n\nexport function formatAuditDay(d: Date) {\n  debugger;\n  return moment(d).format("YYYY-MM-DD");\n}\n\nexport function deadHelper() {\n  return "never called";\n}\n`;

export function ExorcistDashboard({
  initialReport,
  initialSnapshot,
}: ExorcistDashboardProps) {
  const [report, setReport] = useState<ScanReport>(initialReport);
  const [snapshot, setSnapshot] = useState<RepositorySnapshot>(initialSnapshot);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set(initialReport.findings.map((f) => f.id))
  );
  const [banishedIds, setBanishedIds] = useState<Set<string>>(new Set());

  const [inputMode, setInputMode] = useState<"presets" | "github" | "paste">("presets");
  const [activePreset, setActivePreset] = useState<string>("legacy-saas");
  const [githubUrl, setGithubUrl] = useState<string>("https://github.com/expressjs/express");
  const [customPkg, setCustomPkg] = useState<string>(DEFAULT_CUSTOM_PKG);
  const [customCode, setCustomCode] = useState<string>(DEFAULT_CUSTOM_CODE);

  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lanternMode, setLanternMode] = useState<boolean>(true);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);

  const [exorcismPlan, setExorcismPlan] = useState<ExorcismPlan | null>(null);
  const [kiroModalOpen, setKiroModalOpen] = useState<boolean>(false);

  const toggleAudio = () => {
    const next = !audioEnabled;
    setAudioEnabled(next);
    setCathedralAmbience(next);
  };

  const applyNewScan = (nextReport: ScanReport, nextSnapshot: RepositorySnapshot) => {
    setReport(nextReport);
    setSnapshot(nextSnapshot);
    setBanishedIds(new Set());
    setSelectedIds(new Set(nextReport.findings.map((f) => f.id)));
    playScanBell(audioEnabled);
  };

  const runScan = async (payload: Record<string, unknown>, presetId?: string) => {
    setLoading(true);
    setErrorMsg(null);
    if (presetId) setActivePreset(presetId);

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        report?: ScanReport;
        snapshot?: RepositorySnapshot;
        error?: string;
      };
      if (!res.ok || !data.report || !data.snapshot) {
        throw new Error(data.error || "Scan ritual failed.");
      }
      applyNewScan(data.report, data.snapshot);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to analyze repository.");
    } finally {
      setLoading(false);
    }
  };

  const triggerExorcism = async (idsToBanish: string[]) => {
    if (idsToBanish.length === 0) return;
    setBanishedIds(new Set(idsToBanish));
    playExorcismChord(audioEnabled);

    try {
      const res = await fetch("/api/exorcise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          snapshot,
          findings: report.findings,
          selectedIds: idsToBanish,
        }),
      });
      const data = (await res.json()) as { plan?: ExorcismPlan; error?: string };
      if (!res.ok || !data.plan) {
        throw new Error(data.error || "Failed to generate exorcism patch.");
      }
      setTimeout(() => {
        setExorcismPlan(data.plan!);
        setBanishedIds(new Set());
      }, 420);
    } catch (err) {
      setBanishedIds(new Set());
      setErrorMsg(err instanceof Error ? err.message : "Exorcism generation failed.");
    }
  };

  const toggleFinding = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const scoreCircumference = 2 * Math.PI * 46;
  const scoreOffset = scoreCircumference - (report.hauntingScore / 100) * scoreCircumference;
  const scoreStroke =
    report.hauntingScore >= 75
      ? "#f43f5e"
      : report.hauntingScore >= 40
        ? "#f59e0b"
        : "#34d399";

  return (
    <div className="min-h-screen catacomb-grid-bg pb-32">
      {/* Top Cathedral Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-obsidian/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amberCandle/45 bg-gradient-to-br from-amberCandle/20 to-eldritch/20 shadow-[0_0_20px_rgba(245,158,11,0.2)]">
              <Skull className="h-5 w-5 text-amberCandle" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-gothic text-lg font-bold tracking-wider text-parchment sm:text-xl">
                  CODE EXORCIST
                </span>
                <span className="hidden rounded-full border border-eldritch/40 bg-eldritch/15 px-2 py-0.5 font-mono text-[10px] text-purple-200 sm:inline-block">
                  KIROWEEN 2026
                </span>
              </div>
              <p className="font-mono text-[11px] text-slate-400">
                Dead-Code, Zombie Dependency &amp; CVE Reaper
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLanternMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 font-mono text-xs transition ${
                lanternMode
                  ? "border-amberCandle/50 bg-amberCandle/15 text-amber-200"
                  : "border-white/15 bg-crypt text-slate-300 hover:text-white"
              }`}
            >
              {lanternMode ? (
                <>
                  <Flame className="h-3.5 w-3.5 text-amberCandle" />
                  Catacomb Lantern
                </>
              ) : (
                <>
                  <Zap className="h-3.5 w-3.5 text-spectral" />
                  Engineer Mode
                </>
              )}
            </button>

            <button
              type="button"
              onClick={toggleAudio}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 font-mono text-xs transition ${
                audioEnabled
                  ? "border-spectral/45 bg-spectral/15 text-spectral"
                  : "border-white/15 bg-crypt text-slate-400 hover:text-parchment"
              }`}
              title="Toggle WebAudio cathedral drone"
            >
              {audioEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{audioEnabled ? "Organ On" : "Audio Muted"}</span>
            </button>

            <button
              type="button"
              onClick={() => setKiroModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-eldritch/50 bg-eldritch/20 px-3 py-2 font-mono text-xs text-purple-200 transition hover:bg-eldritch/30"
            >
              <FolderGit2 className="h-3.5 w-3.5" />
              Inside /.kiro
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6">
        {/* Summoning Altar + Haunting Score HUD */}
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          {/* Summoning Altar */}
          <section className="rounded-3xl border border-white/10 bg-crypt/90 p-5 sm:p-6 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="font-gothic text-xl font-bold text-parchment sm:text-2xl">
                Summon a Repository Graveyard
              </h1>
              <div className="flex rounded-xl border border-white/10 bg-obsidian p-1 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setInputMode("presets")}
                  className={`rounded-lg px-3 py-1 transition ${
                    inputMode === "presets"
                      ? "bg-amberCandle/20 text-amber-200"
                      : "text-slate-400 hover:text-parchment"
                  }`}
                >
                  Haunted Presets
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode("github")}
                  className={`rounded-lg px-3 py-1 transition ${
                    inputMode === "github"
                      ? "bg-amberCandle/20 text-amber-200"
                      : "text-slate-400 hover:text-parchment"
                  }`}
                >
                  GitHub URL
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode("paste")}
                  className={`rounded-lg px-3 py-1 transition ${
                    inputMode === "paste"
                      ? "bg-amberCandle/20 text-amber-200"
                      : "text-slate-400 hover:text-parchment"
                  }`}
                >
                  Paste Manifest
                </button>
              </div>
            </div>

            {inputMode === "presets" && (
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {PRESET_REPOS.map((preset) => {
                  const isActive =
                    report.sourceType === "preset" && activePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      disabled={loading}
                      onClick={() => runScan({ mode: "preset", presetId: preset.id }, preset.id)}
                      className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                        isActive
                          ? "border-amberCandle/65 bg-amberCandle/10 shadow-[0_0_24px_rgba(245,158,11,0.12)]"
                          : "border-white/10 bg-obsidian/70 hover:border-white/30"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-parchment">
                            {preset.label}
                          </span>
                          <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-amber-200">
                            {preset.badge}
                          </span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-slate-400">
                          {preset.tagline}
                        </p>
                      </div>
                      <div className="mt-3 font-mono text-[10px] text-slate-500 truncate">
                        {preset.repoName}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {inputMode === "github" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void runScan({ mode: "github", repoUrl: githubUrl });
                }}
                className="mt-4 space-y-3"
              >
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <Github className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="https://github.com/owner/repo or owner/repo"
                      className="w-full rounded-xl border border-white/15 bg-obsidian py-2.5 pl-10 pr-4 font-mono text-xs text-parchment placeholder:text-slate-500 focus:border-amberCandle/60 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-amberCandle/50 bg-amberCandle/20 px-5 py-2.5 font-mono text-xs font-semibold text-amber-100 hover:bg-amberCandle/30 disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Skull className="h-4 w-4" />}
                    Scan Live Repo
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-400">
                  <span>Quick targets:</span>
                  {["expressjs/express", "vercel/swr", "chalk/chalk"].map((slug) => (
                    <button
                      key={slug}
                      type="button"
                      onClick={() => {
                        setGithubUrl(`https://github.com/${slug}`);
                        void runScan({ mode: "github", repoUrl: slug });
                      }}
                      className="rounded border border-white/10 bg-obsidian px-2 py-0.5 hover:border-white/30 hover:text-parchment"
                    >
                      {slug}
                    </button>
                  ))}
                </div>
              </form>
            )}

            {inputMode === "paste" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void runScan({
                    mode: "upload",
                    repoName: "custom/pasted-crypt",
                    packageJsonText: customPkg,
                    extraFiles: [{ path: "src/index.ts", content: customCode }],
                  });
                }}
                className="mt-4 space-y-3"
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-mono text-[11px] text-slate-400">
                      package.json
                    </label>
                    <textarea
                      rows={5}
                      value={customPkg}
                      onChange={(e) => setCustomPkg(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-obsidian p-3 font-mono text-[11px] text-parchment focus:border-amberCandle/60 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] text-slate-400">
                      src/index.ts (AST Scan)
                    </label>
                    <textarea
                      rows={5}
                      value={customCode}
                      onChange={(e) => setCustomCode(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-obsidian p-3 font-mono text-[11px] text-parchment focus:border-amberCandle/60 focus:outline-none"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-xl border border-amberCandle/50 bg-amberCandle/20 px-4 py-2 font-mono text-xs font-semibold text-amber-100 hover:bg-amberCandle/30"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileCode2 className="h-4 w-4" />}
                  Analyze Pasted Code
                </button>
              </form>
            )}

            {errorMsg && (
              <div className="mt-3 rounded-xl border border-crimson/50 bg-crimson/15 px-4 py-2.5 font-mono text-xs text-rose-200">
                {errorMsg}
              </div>
            )}

            {report.notices.length > 0 && (
              <div className="mt-3 font-mono text-[11px] text-slate-400">
                {report.notices.join(" ")}
              </div>
            )}
          </section>

          {/* Haunting Score Dial & Summary Stats */}
          <section className="flex flex-col justify-between rounded-3xl border border-white/10 bg-crypt/90 p-5 sm:p-6 shadow-xl">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Target Crypt
                </div>
                <div className="mt-0.5 font-mono text-sm font-bold text-parchment break-all">
                  {report.repoName}
                </div>
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-obsidian px-2.5 py-0.5 font-mono text-xs">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: scoreStroke }}
                  />
                  Tier: <strong className="text-parchment">{report.tierLabel}</strong>
                </div>
                <div className="mt-2 font-mono text-[11px] text-slate-400">
                  {report.scannedFilesCount} AST files &middot; {report.totalDependencies} runtime deps
                </div>
              </div>

              {/* Animated SVG Radial Gauge */}
              <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
                <svg viewBox="0 0 112 112" className="h-full w-full -rotate-90">
                  <circle
                    cx="56"
                    cy="56"
                    r="46"
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="9"
                  />
                  <circle
                    cx="56"
                    cy="56"
                    r="46"
                    fill="none"
                    stroke={scoreStroke}
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={scoreCircumference}
                    strokeDashoffset={scoreOffset}
                    className="transition-all duration-700 ease-out"
                  />
                </svg>
                <div className="absolute text-center">
                  <div className="font-mono text-2xl font-bold text-parchment">
                    {report.hauntingScore}
                  </div>
                  <div className="font-mono text-[9px] uppercase text-slate-400">Haunt</div>
                </div>
              </div>
            </div>

            {/* 4 Mini Metric Cards */}
            <div className="mt-5 grid grid-cols-4 gap-2">
              <div className="rounded-xl border border-white/10 bg-obsidian/70 p-2.5 text-center">
                <AlertOctagon className="mx-auto h-4 w-4 text-crimson" />
                <div className="mt-1 font-mono text-base font-bold text-parchment">
                  {report.summaryStats.cveCount}
                </div>
                <div className="font-mono text-[10px] text-slate-400">CVEs</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-obsidian/70 p-2.5 text-center">
                <PackageX className="mx-auto h-4 w-4 text-amberCandle" />
                <div className="mt-1 font-mono text-base font-bold text-parchment">
                  {report.summaryStats.zombieCount}
                </div>
                <div className="font-mono text-[10px] text-slate-400">Zombies</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-obsidian/70 p-2.5 text-center">
                <Ghost className="mx-auto h-4 w-4 text-spectral" />
                <div className="mt-1 font-mono text-base font-bold text-parchment">
                  {report.summaryStats.ghostFileCount}
                </div>
                <div className="font-mono text-[10px] text-slate-400">Ghosts</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-obsidian/70 p-2.5 text-center">
                <Skull className="mx-auto h-4 w-4 text-purple-300" />
                <div className="mt-1 font-mono text-base font-bold text-parchment">
                  {report.summaryStats.totalBloatKb}
                </div>
                <div className="font-mono text-[10px] text-slate-400">KB Bloat</div>
              </div>
            </div>
          </section>
        </div>

        {/* Graveyard Plot & Crypt Graph */}
        <GraveyardCanvas
          findings={report.findings}
          graph={report.dependencyGraph}
          selectedIds={selectedIds}
          banishedIds={banishedIds}
          lanternMode={lanternMode}
          onToggleSelect={toggleFinding}
          onSelectAllVisible={(ids) => setSelectedIds(new Set(ids))}
          onClearSelection={() => setSelectedIds(new Set())}
          onExorciseSingle={(id) => void triggerExorcism([id])}
        />
      </main>

      {/* Floating Exorcism Action Bar */}
      {report.findings.length > 0 && (
        <div className="fixed bottom-4 left-1/2 z-40 w-[92%] max-w-2xl -translate-x-1/2">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-spectral/45 bg-crypt/95 px-5 py-3.5 shadow-[0_10px_45px_rgba(0,0,0,0.85)] backdrop-blur-md">
            <div className="font-mono text-xs">
              <span className="font-bold text-parchment">{selectedIds.size}</span>{" "}
              <span className="text-slate-400">
                of {report.findings.length} curses marked for exorcism
              </span>
            </div>

            <button
              type="button"
              disabled={selectedIds.size === 0}
              onClick={() => void triggerExorcism(Array.from(selectedIds))}
              className="inline-flex items-center gap-2 rounded-xl border border-spectral/60 bg-gradient-to-r from-spectral/25 to-eldritch/25 px-5 py-2.5 font-mono text-xs font-bold text-parchment shadow-[0_0_24px_rgba(52,211,153,0.28)] transition hover:scale-[1.02] hover:border-spectral disabled:opacity-40"
            >
              <Sparkles className="h-4 w-4 text-spectral" />
              Perform Exorcism ({selectedIds.size})
            </button>
          </div>
        </div>
      )}

      <ExorcismModal plan={exorcismPlan} onClose={() => setExorcismPlan(null)} />
      <KiroShowcaseModal
        open={kiroModalOpen}
        detectors={report.activeDetectors}
        onClose={() => setKiroModalOpen(false)}
      />
    </div>
  );
}
