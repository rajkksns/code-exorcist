export type CurseType =
  | "zombie-dep"
  | "cve-curse"
  | "ancient-relic"
  | "ghost-file"
  | "hexed-code";

export type Severity = "critical" | "high" | "medium" | "low";

export type CobwebLevel = 0 | 1 | 2 | 3;

export interface RepoFile {
  path: string;
  content: string;
  sizeBytes: number;
}

export interface PackageManifest {
  name?: string;
  version?: string;
  scripts?: Record<string, string>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  [key: string]: unknown;
}

export interface NpmPackageIntel {
  name: string;
  latestVersion?: string;
  lastPublishedIso?: string;
  monthsStale: number;
  deprecatedMessage?: string;
  unpackedSizeKb?: number;
}

export interface OsvVulnerability {
  id: string;
  summary: string;
  severity: Severity;
  fixedVersion?: string;
  url: string;
}

export interface RepositorySnapshot {
  repoName: string;
  sourceType: "preset" | "github" | "upload";
  branch: string;
  files: RepoFile[];
  packageJson: PackageManifest | null;
  packageJsonRaw: string | null;
  npmIntel: Record<string, NpmPackageIntel>;
  vulnerabilities: Record<string, OsvVulnerability[]>;
  scannedAt: string;
}

export type ExorcismAction =
  | { kind: "remove-dep"; packageName: string; section: "dependencies" | "devDependencies" }
  | { kind: "upgrade-dep"; packageName: string; targetVersion: string; replacementNote?: string }
  | { kind: "delete-file"; filePath: string }
  | { kind: "remove-export"; filePath: string; symbolName: string; line?: number }
  | { kind: "sanitize-line"; filePath: string; line: number; replacementComment: string }
  | { kind: "refactor-cycle"; filePath: string; cyclePath: string[] };

export interface CurseFinding {
  id: string;
  detectorId: string;
  curseType: CurseType;
  severity: Severity;
  title: string;
  target: string;
  line?: number;
  snippet?: string;
  estimatedKb: number;
  monthsStale: number;
  cobwebLevel: CobwebLevel;
  cveIds: string[];
  cveUrls: string[];
  epitaph: string;
  diagnosis: string;
  remediation: string;
  exorcismAction: ExorcismAction;
}

export interface ModuleGraph {
  importedPackages: Set<string>;
  packageUsageFiles: Record<string, string[]>;
  incomingImports: Record<string, Set<string>>;
  outgoingEdges: Record<string, string[]>;
  exportedSymbols: Record<string, Array<{ name: string; line: number }>>;
  importedSymbols: Record<string, Set<string>>;
  namespaceImports: Set<string>;
  debuggerHits: Array<{ filePath: string; line: number; snippet: string }>;
  secretHits: Array<{ filePath: string; line: number; label: string; snippet: string }>;
  cycles: string[][];
}

export interface DetectorContext {
  snapshot: RepositorySnapshot;
  graph: ModuleGraph;
  scriptReferencedPackages: Set<string>;
}

export interface DetectorMetadata {
  id: string;
  name: string;
  curseType: CurseType;
  spookyTitle: string;
  description: string;
  defaultWeight: number;
}

export interface CurseDetector extends DetectorMetadata {
  detect(ctx: DetectorContext): CurseFinding[];
}

export interface CryptGraphNode {
  id: string;
  label: string;
  kind: "file" | "package";
  curseCount: number;
  worstSeverity: Severity | "clean";
}

export interface CryptGraphEdge {
  from: string;
  to: string;
}

export interface ScanReport {
  repoName: string;
  sourceType: "preset" | "github" | "upload";
  branch: string;
  scannedAt: string;
  scannedFilesCount: number;
  totalDependencies: number;
  hauntingScore: number;
  sanctifiedScoreAfterExorcism: number;
  tierLabel: "Sanctified" | "Uneasy" | "Haunted" | "Cursed" | "Possessed";
  summaryStats: {
    totalBloatKb: number;
    zombieCount: number;
    cveCount: number;
    relicCount: number;
    ghostFileCount: number;
    hexedCodeCount: number;
  };
  findings: CurseFinding[];
  dependencyGraph: {
    nodes: CryptGraphNode[];
    edges: CryptGraphEdge[];
  };
  activeDetectors: DetectorMetadata[];
  notices: string[];
}

export interface ExorcismPlan {
  repoName: string;
  selectedCount: number;
  beforeScore: number;
  afterScore: number;
  freedKb: number;
  cvesResolved: number;
  unifiedPatch: string;
  cliCommands: string[];
  kiroSpecMarkdown: string;
}
