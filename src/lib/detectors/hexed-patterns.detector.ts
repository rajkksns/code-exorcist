import type { CurseDetector, CurseFinding } from "@/lib/types";

export const HexedPatternsDetector: CurseDetector = {
  id: "hexed-patterns",
  name: "Hexed Code Pattern Detector",
  curseType: "hexed-code",
  spookyTitle: "Circular Loops, Secrets & Debuggers",
  description: "Detects circular module import loops, hardcoded credentials, and stray debugger breakpoints.",
  defaultWeight: 12,
  detect({ graph }): CurseFinding[] {
    const findings: CurseFinding[] = [];

    for (const secret of graph.secretHits) {
      findings.push({
        id: `hexed-secret:${secret.filePath}:${secret.line}`,
        detectorId: "hexed-patterns",
        curseType: "hexed-code",
        severity: "critical",
        title: `Exposed Secret: ${secret.label}`,
        target: secret.filePath,
        line: secret.line,
        snippet: secret.snippet,
        estimatedKb: 1,
        monthsStale: 0,
        cobwebLevel: 0,
        cveIds: [],
        cveUrls: [],
        epitaph: `"A forbidden ${secret.label} lies carved in plain sight at ${secret.filePath}:${secret.line}."`,
        diagnosis: `Potential hardcoded credential (${secret.label}) committed in source code.`,
        remediation: `Move credential to environment variables (process.env) and rotate immediately.`,
        exorcismAction: {
          kind: "sanitize-line",
          filePath: secret.filePath,
          line: secret.line,
          replacementComment: `// EXORCISED: moved ${secret.label} to process.env`,
        },
      });
    }

    for (const dbg of graph.debuggerHits) {
      findings.push({
        id: `hexed-debugger:${dbg.filePath}:${dbg.line}`,
        detectorId: "hexed-patterns",
        curseType: "hexed-code",
        severity: "medium",
        title: `Stray Debugger Trap (${dbg.filePath}:${dbg.line})`,
        target: dbg.filePath,
        line: dbg.line,
        snippet: dbg.snippet,
        estimatedKb: 1,
        monthsStale: 0,
        cobwebLevel: 1,
        cveIds: [],
        cveUrls: [],
        epitaph: `"A forgotten 'debugger;' sigil freezes execution inside ${dbg.filePath}."`,
        diagnosis: `Debugger statement found on line ${dbg.line}.`,
        remediation: `Remove stray debugger statement before shipping to production.`,
        exorcismAction: {
          kind: "sanitize-line",
          filePath: dbg.filePath,
          line: dbg.line,
          replacementComment: `// EXORCISED: removed stray debugger statement`,
        },
      });
    }

    graph.cycles.forEach((cycle, idx) => {
      const label = cycle.join(" -> ");
      findings.push({
        id: `hexed-cycle:${idx}:${cycle[0]}`,
        detectorId: "hexed-patterns",
        curseType: "hexed-code",
        severity: "medium",
        title: `Ouroboros Import Cycle (${cycle.length - 1} files)`,
        target: cycle[0],
        line: 1,
        snippet: label,
        estimatedKb: 4,
        monthsStale: 6,
        cobwebLevel: 1,
        cveIds: [],
        cveUrls: [],
        epitaph: `"Modules bite their own tail in an endless circular ritual: ${label}."`,
        diagnosis: `Circular ES module dependency detected (${label}).`,
        remediation: `Extract shared types or helpers into a leaf module to break the cycle.`,
        exorcismAction: {
          kind: "refactor-cycle",
          filePath: cycle[0],
          cyclePath: cycle,
        },
      });
    });

    return findings;
  },
};
