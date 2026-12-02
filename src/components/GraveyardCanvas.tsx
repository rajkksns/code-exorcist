"use client";

import React, { useMemo, useState } from "react";
import { CheckSquare, ExternalLink, Flame, GitBranch, LayoutGrid, Sparkles, Square } from "lucide-react";
import { TombstoneCard } from "./TombstoneCard";
import type { CryptGraphEdge, CryptGraphNode, CurseFinding, CurseType } from "@/lib/types";

interface GraveyardCanvasProps {
  findings: CurseFinding[];
  graph: { nodes: CryptGraphNode[]; edges: CryptGraphEdge[] };
  selectedIds: Set<string>;
  banishedIds: Set<string>;
  lanternMode: boolean;
  onToggleSelect: (id: string) => void;
  onSelectAllVisible: (ids: string[]) => void;
  onClearSelection: () => void;
  onExorciseSingle: (id: string) => void;
}

const FILTER_OPTIONS: Array<{ id: "all" | CurseType; label: string }> = [
  { id: "all", label: "All Curses" },
  { id: "cve-curse", label: "CVE Blood Curses" },
  { id: "zombie-dep", label: "Zombie Deps" },
  { id: "ancient-relic", label: "Ancient Relics" },
  { id: "ghost-file", label: "Ghost Files" },
  { id: "hexed-code", label: "Hexed Code" },
];

function CryptGraphView({ nodes, edges }: { nodes: CryptGraphNode[]; edges: CryptGraphEdge[] }) {
  const layout = useMemo(() => {
    const fileNodes = nodes.filter((n) => n.kind === "file");
    const pkgNodes = nodes.filter((n) => n.kind === "package");
    const coords = new Map<string, { x: number; y: number }>();

    fileNodes.forEach((n, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      coords.set(n.id, { x: 110 + col * 190, y: 55 + row * 68 });
    });

    pkgNodes.forEach((n, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      coords.set(n.id, { x: 690 + col * 175, y: 65 + row * 68 });
    });

    const maxY = Math.max(
      340,
      ...Array.from(coords.values()).map((c) => c.y + 60)
    );

    return { coords, height: maxY };
  }, [nodes]);

  const nodeColor = (sev: CryptGraphNode["worstSeverity"]) => {
    switch (sev) {
      case "critical":
        return "#f43f5e";
      case "high":
        return "#f59e0b";
      case "medium":
        return "#a855f7";
      case "low":
        return "#34d399";
      default:
        return "#475569";
    }
  };

  return (
    <div className="overflow-auto rounded-2xl border border-white/10 bg-[#080810] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-slate-400">
        <span>Left: Repository Modules &bull; Right: NPM Dependencies</span>
        <span>
          {nodes.length} nodes &middot; {edges.length} AST import edges
        </span>
      </div>
      <svg viewBox={`0 0 1000 ${layout.height}`} className="w-full min-w-[680px]">
        {edges.map((edge, idx) => {
          const a = layout.coords.get(edge.from);
          const b = layout.coords.get(edge.to);
          if (!a || !b) return null;
          return (
            <line
              key={`${edge.from}-${edge.to}-${idx}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="rgba(168, 85, 247, 0.28)"
              strokeWidth="1.5"
            />
          );
        })}

        {nodes.map((node) => {
          const pos = layout.coords.get(node.id);
          if (!pos) return null;
          const stroke = nodeColor(node.worstSeverity);
          return (
            <g key={node.id} transform={`translate(${pos.x}, ${pos.y})`}>
              <rect
                x={-76}
                y={-19}
                width={152}
                height={38}
                rx={node.kind === "package" ? 18 : 6}
                fill="#11121f"
                stroke={stroke}
                strokeWidth={node.curseCount > 0 ? 2 : 1}
              />
              <text
                textAnchor="middle"
                dy="4"
                fill="#efeae1"
                fontSize="11"
                fontFamily="monospace"
              >
                {node.label.length > 20 ? `${node.label.slice(0, 19)}…` : node.label}
              </text>
              {node.curseCount > 0 && (
                <circle cx={68} cy={-14} r={8} fill={stroke} />
              )}
              {node.curseCount > 0 && (
                <text
                  x={68}
                  y={-10}
                  textAnchor="middle"
                  fill="#07070c"
                  fontSize="10"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  {node.curseCount}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function GraveyardCanvas({
  findings,
  graph,
  selectedIds,
  banishedIds,
  lanternMode,
  onToggleSelect,
  onSelectAllVisible,
  onClearSelection,
  onExorciseSingle,
}: GraveyardCanvasProps) {
  const [filter, setFilter] = useState<"all" | CurseType>("all");
  const [viewMode, setViewMode] = useState<"graveyard" | "graph">("graveyard");
  const [inspected, setInspected] = useState<CurseFinding | null>(null);

  const visibleFindings = useMemo(
    () => (filter === "all" ? findings : findings.filter((f) => f.curseType === filter)),
    [findings, filter]
  );

  const activeInspected =
    inspected && findings.some((f) => f.id === inspected.id) ? inspected : findings[0] || null;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!lanternMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = `${e.clientX - rect.left}px`;
    const y = `${e.clientY - rect.top}px`;
    e.currentTarget.style.setProperty("--lantern-x", x);
    e.currentTarget.style.setProperty("--lantern-y", y);
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      className="relative overflow-hidden rounded-3xl border border-white/10 bg-obsidian/90 p-5 sm:p-6 shadow-2xl"
    >
      {/* Drifting Mist & Cursor Lantern Overlay */}
      {lanternMode && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-12 animate-mist bg-[radial-gradient(ellipse_at_top,rgba(168,85,247,0.12),transparent_60%),radial-gradient(ellipse_at_bottom,rgba(52,211,153,0.08),transparent_55%)]"
          />
          <div aria-hidden="true" className="lantern-veil absolute inset-0 z-10" />
        </>
      )}

      {/* Toolbar */}
      <div className="relative z-20 mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {FILTER_OPTIONS.map((opt) => {
            const count =
              opt.id === "all"
                ? findings.length
                : findings.filter((f) => f.curseType === opt.id).length;
            const active = filter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`rounded-full border px-3 py-1.5 font-mono text-xs transition ${
                  active
                    ? "border-amberCandle/60 bg-amberCandle/15 text-amber-200"
                    : "border-white/10 bg-crypt/80 text-slate-400 hover:border-white/25 hover:text-parchment"
                }`}
              >
                {opt.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectAllVisible(visibleFindings.map((f) => f.id))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-crypt px-3 py-1.5 font-mono text-xs text-parchment hover:bg-white/10"
          >
            <CheckSquare className="h-3.5 w-3.5 text-spectral" />
            Select All
          </button>
          <button
            type="button"
            onClick={onClearSelection}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-crypt px-3 py-1.5 font-mono text-xs text-slate-400 hover:text-parchment"
          >
            <Square className="h-3.5 w-3.5" />
            Clear
          </button>

          <div className="ml-1 flex rounded-lg border border-white/15 bg-crypt p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("graveyard")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-xs ${
                viewMode === "graveyard"
                  ? "bg-eldritch/25 text-purple-200"
                  : "text-slate-400 hover:text-parchment"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Graveyard
            </button>
            <button
              type="button"
              onClick={() => setViewMode("graph")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-xs ${
                viewMode === "graph"
                  ? "bg-eldritch/25 text-purple-200"
                  : "text-slate-400 hover:text-parchment"
              }`}
            >
              <GitBranch className="h-3.5 w-3.5" />
              Crypt Graph
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Graveyard Plot + Crypt Inspector */}
      <div className="relative z-20 grid gap-6 xl:grid-cols-[1fr_340px]">
        <div>
          {findings.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-spectral/30 bg-spectral/5 py-16 text-center">
              <Sparkles className="h-10 w-10 text-spectral" />
              <h3 className="mt-3 font-gothic text-2xl font-bold text-spectral">
                Sanctified Ground
              </h3>
              <p className="mt-1 max-w-md text-sm text-slate-300">
                Zero zombie dependencies, CVE curses, or phantom files haunt this repository.
              </p>
            </div>
          ) : viewMode === "graph" ? (
            <CryptGraphView nodes={graph.nodes} edges={graph.edges} />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleFindings.map((finding) => (
                <TombstoneCard
                  key={finding.id}
                  finding={finding}
                  selected={selectedIds.has(finding.id)}
                  inspected={activeInspected?.id === finding.id}
                  banished={banishedIds.has(finding.id)}
                  lanternMode={lanternMode}
                  onToggleSelect={onToggleSelect}
                  onInspect={setInspected}
                />
              ))}
            </div>
          )}
        </div>

        {/* Crypt Inspector Side Panel */}
        <aside className="h-fit rounded-2xl border border-white/10 bg-crypt/95 p-5 backdrop-blur-md">
          <div className="font-mono text-[11px] uppercase tracking-wider text-amberCandle">
            Crypt Inspector
          </div>
          {activeInspected ? (
            <div className="mt-3 space-y-4">
              <div>
                <h4 className="font-gothic text-lg font-bold text-parchment">
                  {activeInspected.title}
                </h4>
                <div className="mt-1 font-mono text-xs text-slate-400">
                  {activeInspected.target}
                  {activeInspected.line ? ` (Line ${activeInspected.line})` : ""}
                </div>
              </div>

              <p className="rounded-xl border border-white/10 bg-obsidian/70 p-3 text-xs italic text-slate-300">
                {activeInspected.epitaph}
              </p>

              <div>
                <div className="font-mono text-[11px] uppercase text-slate-400">
                  Deterministic Diagnosis
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  {activeInspected.diagnosis}
                </p>
              </div>

              {activeInspected.snippet && (
                <div>
                  <div className="font-mono text-[11px] uppercase text-slate-400">
                    Evidence Snippet
                  </div>
                  <pre className="mt-1 overflow-x-auto rounded-lg border border-white/10 bg-black/50 p-2.5 font-mono text-[11px] text-amber-200">
                    {activeInspected.snippet}
                  </pre>
                </div>
              )}

              <div>
                <div className="font-mono text-[11px] uppercase text-spectral">
                  Recommended Exorcism
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  {activeInspected.remediation}
                </p>
              </div>

              {activeInspected.cveIds.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {activeInspected.cveIds.map((id, i) => (
                    <a
                      key={id}
                      href={activeInspected.cveUrls[i]}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded border border-crimson/50 bg-crimson/15 px-2 py-1 font-mono text-[11px] text-rose-200 hover:bg-crimson/25"
                    >
                      Inspect {id}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => onExorciseSingle(activeInspected.id)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-spectral/50 bg-spectral/20 px-4 py-2.5 font-mono text-xs font-semibold text-spectral transition hover:bg-spectral/30"
              >
                <Flame className="h-4 w-4" />
                Exorcise This Curse
              </button>
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-400">
              Select any tombstone to inspect its AST evidence, CVE links, and cleanup patch.
            </p>
          )}
        </aside>
      </div>
    </section>
  );
}
