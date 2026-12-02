"use client";

import React from "react";
import { Cpu, FileText, FolderGit2, ShieldCheck, Webhook, X } from "lucide-react";
import type { DetectorMetadata } from "@/lib/types";

interface KiroShowcaseModalProps {
  open: boolean;
  detectors: DetectorMetadata[];
  onClose: () => void;
}

export function KiroShowcaseModal({ open, detectors, onClose }: KiroShowcaseModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="kiro-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-eldritch/45 bg-crypt shadow-[0_0_55px_rgba(168,85,247,0.22)]">
        <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-eldritch/15 to-transparent px-6 py-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-eldritch/40 bg-eldritch/15 px-3 py-0.5 font-mono text-xs text-purple-200">
              <FolderGit2 className="h-3.5 w-3.5" />
              KIROWEEN 2026 ARCHITECTURE
            </div>
            <h2 id="kiro-modal-title" className="mt-2 font-gothic text-2xl font-bold text-parchment">
              Inside <code className="font-mono text-purple-300">/.kiro</code> &amp; Self-Wiring Hooks
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/10 p-2 text-slate-400 hover:bg-white/5 hover:text-white"
            aria-label="Close Kiro Showcase"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 overflow-auto p-6 text-sm text-slate-300">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-obsidian/70 p-4">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase text-purple-300">
                <FileText className="h-4 w-4" />
                .kiro/specs/ (3 EARS Specs)
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Built spec-first with <code className="text-parchment">requirements.md</code> (EARS syntax),
                Mermaid <code className="text-parchment">design.md</code>, and wave-ordered{" "}
                <code className="text-parchment">tasks.md</code> across{" "}
                <code className="text-purple-200">modular-curse-engine</code>,{" "}
                <code className="text-purple-200">catacomb-lantern-ui</code>, and{" "}
                <code className="text-purple-200">exorcist-mcp-and-hooks</code>.
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-obsidian/70 p-4">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase text-amberCandle">
                <ShieldCheck className="h-4 w-4" />
                .kiro/steering/ (Anti-Hallucination)
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Persistent rules in <code className="text-parchment">product.md</code>,{" "}
                <code className="text-parchment">tech.md</code>,{" "}
                <code className="text-parchment">structure.md</code>, and conditional{" "}
                <code className="text-parchment">ast-and-patch-safety.md</code> eliminate Babel AST crashes,
                false-positive Next.js zombie flags, and invalid diff hunk counts.
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-obsidian/70 p-4">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase text-spectral">
                <Webhook className="h-4 w-4" />
                .kiro/hooks/ (Self-Wiring Detectors)
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Saving any <code className="text-parchment">src/lib/detectors/*.detector.ts</code> triggers{" "}
                <code className="text-spectral">sync-detectors.mjs</code> to regenerate{" "}
                <code className="text-parchment">registry.generated.ts</code> and{" "}
                <code className="text-parchment">docs/DETECTORS.md</code>, plus a Vitest regression guard and
                Kiroween submission compliance check.
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-obsidian/70 p-4">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase text-crimson">
                <Cpu className="h-4 w-4" />
                .kiro/settings/mcp.json (Kiro MCP)
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Exposes 4 live stdio MCP tools (<code className="text-parchment">list_curse_detectors</code>,{" "}
                <code className="text-parchment">scan_local_workspace</code>,{" "}
                <code className="text-parchment">exorcise_workspace_patch</code>,{" "}
                <code className="text-parchment">generate_kiro_remediation_spec</code>) directly inside Kiro IDE.
              </p>
            </div>
          </div>

          <div>
            <h3 className="mb-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
              Auto-Registered Curse Detectors ({detectors.length})
            </h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {detectors.map((det) => (
                <div
                  key={det.id}
                  className="flex items-start justify-between rounded-xl border border-white/10 bg-obsidian/60 p-3"
                >
                  <div>
                    <div className="font-mono text-xs font-semibold text-parchment">{det.spookyTitle}</div>
                    <div className="mt-0.5 text-xs text-slate-400">{det.description}</div>
                  </div>
                  <span className="ml-2 shrink-0 rounded bg-eldritch/20 px-2 py-0.5 font-mono text-[10px] text-purple-200">
                    {det.id}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
