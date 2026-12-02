import { normalizePosixPath } from "@/lib/ast/module-graph";
import type { CurseDetector, CurseFinding } from "@/lib/types";

const ENTRYPOINT_BASENAME_REGEX =
  /^(page|layout|loading|error|not-found|global-error|route|middleware|instrumentation|index|main|app|server|cli)\.[jt]sx?$/;

function isEntrypointOrInfra(filePath: string): boolean {
  const norm = normalizePosixPath(filePath);
  const base = norm.split("/").pop() || norm;

  if (ENTRYPOINT_BASENAME_REGEX.test(base)) return true;
  if (/\.(test|spec|config)\.[jt]sx?$/.test(base)) return true;
  if (/\.config\.(mjs|cjs)$/.test(base)) return true;
  if (norm.endsWith(".d.ts")) return true;
  if (norm.startsWith("scripts/") || norm.startsWith("mcp-server/") || norm.startsWith("tests/")) {
    return true;
  }
  if (!/\.(ts|tsx|js|jsx|mjs|cjs)$/.test(norm)) return true;
  return false;
}

export const GhostFilesDetector: CurseDetector = {
  id: "ghost-files",
  name: "Phantom File & Dead Export Detector",
  curseType: "ghost-file",
  spookyTitle: "Apparitions & Unreachable Code",
  description: "Traces the AST module graph to uncover orphan files with zero callers and unreferenced exported symbols.",
  defaultWeight: 6,
  detect({ snapshot, graph }): CurseFinding[] {
    const findings: CurseFinding[] = [];

    for (const file of snapshot.files) {
      const norm = normalizePosixPath(file.path);
      if (isEntrypointOrInfra(norm)) continue;

      const incoming = graph.incomingImports[norm]?.size ?? 0;
      const kb = Math.max(1, Math.round(file.sizeBytes / 1024));

      if (incoming === 0) {
        findings.push({
          id: `ghost-file:${norm}`,
          detectorId: "ghost-files",
          curseType: "ghost-file",
          severity: kb >= 8 ? "high" : "medium",
          title: `Phantom File: ${norm}`,
          target: norm,
          line: 1,
          snippet: file.content.split(/\r?\n/).slice(0, 3).join(" ").trim().slice(0, 100),
          estimatedKb: kb,
          monthsStale: 14,
          cobwebLevel: 2,
          cveIds: [],
          cveUrls: [],
          epitaph: `"${norm} drifts through the repository unseen — zero modules import or summon it."`,
          diagnosis: `0 incoming relative or @/ imports across ${snapshot.files.length} repository files.`,
          remediation: `Delete orphan file ${norm} or wire it into an active module.`,
          exorcismAction: {
            kind: "delete-file",
            filePath: norm,
          },
        });
        continue;
      }

      if (graph.namespaceImports.has(norm)) continue;

      const exportsInFile = graph.exportedSymbols[norm] || [];
      const importedFromFile = graph.importedSymbols[norm] || new Set<string>();

      for (const exp of exportsInFile) {
        if (importedFromFile.has(exp.name)) continue;

        findings.push({
          id: `dead-export:${norm}:${exp.name}`,
          detectorId: "ghost-files",
          curseType: "ghost-file",
          severity: "low",
          title: `Dead Export: ${exp.name} (${norm})`,
          target: norm,
          line: exp.line,
          snippet: `export ... ${exp.name}`,
          estimatedKb: 2,
          monthsStale: 6,
          cobwebLevel: 1,
          cveIds: [],
          cveUrls: [],
          epitaph: `"Symbol '${exp.name}' was exported into the void of ${norm}, never to be imported again."`,
          diagnosis: `Exported on line ${exp.line} of ${norm}, with zero matching named imports elsewhere.`,
          remediation: `Unexport or remove dead symbol '${exp.name}' from ${norm}.`,
          exorcismAction: {
            kind: "remove-export",
            filePath: norm,
            symbolName: exp.name,
            line: exp.line,
          },
        });
      }
    }

    return findings;
  },
};
