import { buildModuleGraph, normalizePosixPath } from "@/lib/ast/module-graph";
import { ALL_CURSE_DETECTORS, DETECTOR_CATALOG } from "@/lib/detectors/registry.generated";
import type {
  CryptGraphEdge,
  CryptGraphNode,
  CurseFinding,
  RepositorySnapshot,
  ScanReport,
  Severity,
} from "@/lib/types";

const SEVERITY_WEIGHT: Record<Severity, number> = {
  critical: 18,
  high: 12,
  medium: 6,
  low: 3,
};

const SEVERITY_RANK: Record<Severity | "clean", number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
  clean: 0,
};

export function computeHauntingScore(findings: CurseFinding[]): number {
  const raw = findings.reduce((sum, f) => sum + SEVERITY_WEIGHT[f.severity], 0);
  return Math.min(100, Math.max(0, raw));
}

export function getTierLabel(score: number): ScanReport["tierLabel"] {
  if (score <= 14) return "Sanctified";
  if (score <= 34) return "Uneasy";
  if (score <= 59) return "Haunted";
  if (score <= 79) return "Cursed";
  return "Possessed";
}

function extractScriptPackages(scripts: Record<string, string> | undefined, deps: string[]): Set<string> {
  const found = new Set<string>();
  if (!scripts) return found;
  const scriptBlob = Object.values(scripts).join("\n");
  for (const dep of deps) {
    const bare = dep.includes("/") ? dep.split("/")[1] : dep;
    if (scriptBlob.includes(dep) || (bare && scriptBlob.includes(bare))) {
      found.add(dep);
    }
  }
  return found;
}

export function analyzeSnapshot(snapshot: RepositorySnapshot, notices: string[] = []): ScanReport {
  const graph = buildModuleGraph(snapshot.files);
  const allDepNames = [
    ...Object.keys(snapshot.packageJson?.dependencies || {}),
    ...Object.keys(snapshot.packageJson?.devDependencies || {}),
  ];
  const scriptReferencedPackages = extractScriptPackages(snapshot.packageJson?.scripts, allDepNames);

  const findings: CurseFinding[] = [];
  for (const detector of ALL_CURSE_DETECTORS) {
    const found = detector.detect({ snapshot, graph, scriptReferencedPackages });
    findings.push(...found);
  }

  findings.sort((a, b) => {
    const rankDiff = SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity];
    if (rankDiff !== 0) return rankDiff;
    return b.estimatedKb - a.estimatedKb;
  });

  const hauntingScore = computeHauntingScore(findings);

  // Build Crypt Graph (up to 28 nodes so the graph stays clean and legible)
  const findingsByTarget = new Map<string, CurseFinding[]>();
  for (const f of findings) {
    const arr = findingsByTarget.get(f.target) || [];
    arr.push(f);
    findingsByTarget.set(f.target, arr);
  }

  const nodes: CryptGraphNode[] = [];
  const edges: CryptGraphEdge[] = [];
  const addedNodes = new Set<string>();

  const addNode = (id: string, kind: "file" | "package") => {
    if (addedNodes.has(id) || nodes.length >= 28) return;
    addedNodes.add(id);
    const targetFindings = findingsByTarget.get(id) || [];
    let worst: Severity | "clean" = "clean";
    for (const tf of targetFindings) {
      if (SEVERITY_RANK[tf.severity] > SEVERITY_RANK[worst]) {
        worst = tf.severity;
      }
    }
    const shortLabel = kind === "file" ? id.split("/").slice(-2).join("/") : id;
    nodes.push({
      id,
      label: shortLabel,
      kind,
      curseCount: targetFindings.length,
      worstSeverity: worst,
    });
  };

  for (const f of snapshot.files.slice(0, 16)) {
    addNode(normalizePosixPath(f.path), "file");
  }
  for (const pkg of Object.keys(snapshot.packageJson?.dependencies || {}).slice(0, 12)) {
    addNode(pkg, "package");
  }

  for (const [fromFile, targets] of Object.entries(graph.outgoingEdges)) {
    if (!addedNodes.has(fromFile)) continue;
    for (const toFile of targets) {
      if (addedNodes.has(toFile)) {
        edges.push({ from: fromFile, to: toFile });
      }
    }
  }
  for (const [pkg, usedByFiles] of Object.entries(graph.packageUsageFiles)) {
    if (!addedNodes.has(pkg)) continue;
    for (const fromFile of usedByFiles) {
      if (addedNodes.has(fromFile)) {
        edges.push({ from: fromFile, to: pkg });
      }
    }
  }

  const summaryStats = {
    totalBloatKb: findings.reduce((sum, f) => sum + f.estimatedKb, 0),
    zombieCount: findings.filter((f) => f.curseType === "zombie-dep").length,
    cveCount: findings.filter((f) => f.curseType === "cve-curse").length,
    relicCount: findings.filter((f) => f.curseType === "ancient-relic").length,
    ghostFileCount: findings.filter((f) => f.curseType === "ghost-file").length,
    hexedCodeCount: findings.filter((f) => f.curseType === "hexed-code").length,
  };

  const unexorcisable = findings.filter((f) => f.exorcismAction.kind === "refactor-cycle");
  const sanctifiedScoreAfterExorcism = computeHauntingScore(unexorcisable);

  return {
    repoName: snapshot.repoName,
    sourceType: snapshot.sourceType,
    branch: snapshot.branch,
    scannedAt: snapshot.scannedAt,
    scannedFilesCount: snapshot.files.length,
    totalDependencies: Object.keys(snapshot.packageJson?.dependencies || {}).length,
    hauntingScore,
    sanctifiedScoreAfterExorcism,
    tierLabel: getTierLabel(hauntingScore),
    summaryStats,
    findings,
    dependencyGraph: { nodes, edges },
    activeDetectors: DETECTOR_CATALOG,
    notices,
  };
}
