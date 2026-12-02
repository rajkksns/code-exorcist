"use client";

import React, { useState } from "react";
import { Check, Copy, Download, FileDiff, Sparkles, Terminal, Workflow, X } from "lucide-react";
import type { ExorcismPlan } from "@/lib/types";

interface ExorcismModalProps {
  plan: ExorcismPlan | null;
  onClose: () => void;
}

export function ExorcismModal({ plan, onClose }: ExorcismModalProps) {
  const [activeTab, setActiveTab] = useState<"patch" | "cli" | "kiro">("patch");
  const [copied, setCopied] = useState(false);

  if (!plan) return null;

  const activeContent =
    activeTab === "patch"
      ? plan.unifiedPatch
      : activeTab === "cli"
        ? plan.cliCommands.join("\n")
        : plan.kiroSpecMarkdown;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors in restricted frames
    }
  };

  const handleDownload = (filename: string, content: string) => {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="exorcism-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-spectral/40 bg-crypt shadow-[0_0_60px_rgba(52,211,153,0.2)]">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-white/10 bg-gradient-to-r from-spectral/10 via-transparent to-eldritch/10 px-6 py-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-spectral/40 bg-spectral/15 px-3 py-0.5 text-xs font-mono text-spectral">
              <Sparkles className="h-3.5 w-3.5" />
              EXORCISM RITUAL COMPLETE
            </div>
            <h2 id="exorcism-modal-title" className="mt-2 font-gothic text-2xl font-bold text-parchment">
              Sanctification Plan for {plan.repoName}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/10 p-2 text-slate-400 hover:bg-white/5 hover:text-white"
            aria-label="Close Exorcism Modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Impact Summary */}
        <div className="grid grid-cols-2 gap-3 border-b border-white/10 bg-obsidian/60 px-6 py-4 sm:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-crypt p-3">
            <div className="text-[11px] font-mono uppercase text-slate-400">Haunting Score</div>
            <div className="mt-1 flex items-baseline gap-2 font-mono text-xl font-bold">
              <span className="text-crimson line-through opacity-75">{plan.beforeScore}</span>
              <span className="text-slate-500">→</span>
              <span className="text-spectral">{plan.afterScore}</span>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-crypt p-3">
            <div className="text-[11px] font-mono uppercase text-slate-400">Curses Banished</div>
            <div className="mt-1 font-mono text-xl font-bold text-parchment">{plan.selectedCount}</div>
          </div>

          <div className="rounded-xl border border-white/10 bg-crypt p-3">
            <div className="text-[11px] font-mono uppercase text-slate-400">Bloat Reclaimed</div>
            <div className="mt-1 font-mono text-xl font-bold text-amberCandle">~{plan.freedKb} KB</div>
          </div>

          <div className="rounded-xl border border-white/10 bg-crypt p-3">
            <div className="text-[11px] font-mono uppercase text-slate-400">CVEs Neutralized</div>
            <div className="mt-1 font-mono text-xl font-bold text-spectral">{plan.cvesResolved}</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-6 py-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("patch")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-mono transition ${
                activeTab === "patch"
                  ? "bg-spectral/20 text-spectral border border-spectral/40"
                  : "text-slate-400 hover:bg-white/5 hover:text-parchment border border-transparent"
              }`}
            >
              <FileDiff className="h-3.5 w-3.5" />
              Unified .patch
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("cli")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-mono transition ${
                activeTab === "cli"
                  ? "bg-amberCandle/20 text-amberCandle border border-amberCandle/40"
                  : "text-slate-400 hover:bg-white/5 hover:text-parchment border border-transparent"
              }`}
            >
              <Terminal className="h-3.5 w-3.5" />
              Terminal Ritual
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("kiro")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-mono transition ${
                activeTab === "kiro"
                  ? "bg-eldritch/20 text-purple-200 border border-eldritch/40"
                  : "text-slate-400 hover:bg-white/5 hover:text-parchment border border-transparent"
              }`}
            >
              <Workflow className="h-3.5 w-3.5" />
              Export .kiro Spec
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-mono text-parchment hover:bg-white/10"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-spectral" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
            <button
              type="button"
              onClick={() =>
                handleDownload(
                  activeTab === "kiro"
                    ? "exorcism-spec.md"
                    : activeTab === "cli"
                      ? "exorcise-ritual.sh"
                      : "exorcism.patch",
                  activeTab === "kiro"
                    ? plan.kiroSpecMarkdown
                    : activeTab === "cli"
                      ? plan.cliCommands.join("\n") + "\n"
                      : plan.unifiedPatch
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-spectral/40 bg-spectral/20 px-3 py-1.5 text-xs font-mono text-spectral hover:bg-spectral/30"
            >
              <Download className="h-3.5 w-3.5" />
              {activeTab === "kiro"
                ? "Download Spec"
                : activeTab === "cli"
                  ? "Download .sh"
                  : "Download .patch"}
            </button>
          </div>
        </div>

        {/* Output Viewer */}
        <div className="flex-1 overflow-auto bg-[#06060b] p-5 font-mono text-xs leading-relaxed">
          {activeTab === "patch" ? (
            <pre className="whitespace-pre-wrap break-all">
              {plan.unifiedPatch.split("\n").map((line, i) => {
                const colorClass = line.startsWith("+") && !line.startsWith("+++")
                  ? "text-emerald-300 bg-emerald-500/10 block px-1"
                  : line.startsWith("-") && !line.startsWith("---")
                    ? "text-rose-300 bg-rose-500/10 block px-1"
                    : line.startsWith("@@") || line.startsWith("diff --git")
                      ? "text-purple-300 font-semibold block mt-2"
                      : "text-slate-400 block";
                return (
                  <span key={i} className={colorClass}>
                    {line}
                  </span>
                );
              })}
            </pre>
          ) : (
            <pre className="whitespace-pre-wrap text-slate-200">{activeContent}</pre>
          )}
        </div>
      </div>
    </div>
  );
}
