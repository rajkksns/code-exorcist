import fs from "node:fs";
import path from "node:path";
import { parse } from "@babel/parser";

const SKIP_DIRS = new Set([
  "node_modules",
  ".next",
  ".git",
  "dist",
  "build",
  "coverage",
  ".kiro",
]);

const SKIP_WORKSPACE_PREFIXES = ["tests/", "scripts/", "mcp-server/", "src/lib/presets/", "src/lib/detectors/"];
const SOURCE_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]);

const IMPLICIT_FRAMEWORK_PACKAGES = new Set([
  "next",
  "react",
  "react-dom",
  "typescript",
  "tailwindcss",
  "postcss",
  "autoprefixer",
  "eslint",
  "vitest",
  "vite",
  "tsx",
  "ts-node",
  "prisma",
  "@prisma/client",
  "drizzle-kit",
  "sharp",
  "lucide-react",
]);

const KNOWN_CVE_FALLBACKS = {
  lodash: { minSafe: [4, 17, 21], id: "GHSA-35jh-r3h4-6jhm", fixed: "4.17.21", severity: "critical" },
  minimist: { minSafe: [1, 2, 6], id: "GHSA-xvch-5gv4-984h", fixed: "1.2.6", severity: "critical" },
  jsonwebtoken: { minSafe: [9, 0, 0], id: "GHSA-8cf7-32gw-wr33", fixed: "9.0.2", severity: "high" },
  axios: { minSafe: [1, 6, 0], id: "GHSA-wf5p-g6vw-rhxx", fixed: "1.7.9", severity: "high" },
  tar: { minSafe: [6, 2, 1], id: "GHSA-f5x3-32g6-8xq3", fixed: "6.2.1", severity: "high" },
  semver: { minSafe: [7, 5, 2], id: "GHSA-c2qf-rxjj-qqgw", fixed: "7.6.3", severity: "high" },
};

const KNOWN_RELICS = {
  moment: { kb: 290, months: 42, replacement: "date-fns or Intl.DateTimeFormat" },
  request: { kb: 520, months: 78, replacement: "native fetch() or undici" },
  "node-fetch": { kb: 95, months: 30, replacement: "native global fetch()" },
  uuid: { kb: 42, months: 24, replacement: "crypto.randomUUID()" },
  "left-pad": { kb: 8, months: 96, replacement: "String.prototype.padStart()" },
};

const SECRET_RULES = [
  { label: "AWS Access Key ID", regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { label: "Stripe Live/Test Secret", regex: /\bsk_(?:live|test)_[0-9A-Za-z]{16,}\b/ },
  { label: "GitHub Personal Access Token", regex: /\bgh[pousr]_[A-Za-z0-9_]{20,}\b/ },
  {
    label: "Hardcoded Secret Assignment",
    regex: /(?:JWT_SECRET|API_SECRET|PRIVATE_KEY|SECRET_KEY)\s*[:=]\s*["'][^"'\s]{10,}["']/,
  },
];

const SEVERITY_WEIGHT = { critical: 18, high: 12, medium: 6, low: 3 };

function toPosix(p) {
  return p.replace(/\\/g, "/");
}

function isImplicitFrameworkPkg(pkg) {
  if (IMPLICIT_FRAMEWORK_PACKAGES.has(pkg)) return true;
  if (pkg.startsWith("@types/") || pkg.startsWith("eslint-") || pkg.startsWith("@eslint/")) return true;
  if (pkg.startsWith("@vitejs/") || pkg.startsWith("@tailwindcss/")) return true;
  return false;
}

function extractPkgName(specifier) {
  if (specifier.startsWith("node:")) return specifier.slice(5);
  if (specifier.startsWith("@")) {
    const parts = specifier.split("/");
    return parts.length >= 2 ? `${parts[0]}/${parts[1]}` : specifier;
  }
  return specifier.split("/")[0] || specifier;
}

function walkAst(node, visit) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const item of node) walkAst(item, visit);
    return;
  }
  if (typeof node.type === "string") visit(node);
  for (const key of Object.keys(node)) {
    if (key === "loc" || key === "start" || key === "end" || key === "extra") continue;
    const child = node[key];
    if (child && typeof child === "object") walkAst(child, visit);
  }
}

function isBelowVersion(range, minSafe) {
  const m = String(range).match(/(\d+)\.(\d+)\.(\d+)/);
  if (!m) return false;
  const tuple = [Number(m[1]), Number(m[2]), Number(m[3])];
  for (let i = 0; i < 3; i++) {
    if (tuple[i] < minSafe[i]) return true;
    if (tuple[i] > minSafe[i]) return false;
  }
  return false;
}

export function listCurseDetectors() {
  return [
    { id: "zombie-deps", curseType: "zombie-dep", spookyTitle: "Risen From Dead package.json" },
    { id: "cve-curses", curseType: "cve-curse", spookyTitle: "Crimson Security Hexes (OSV.dev)" },
    { id: "ancient-relics", curseType: "ancient-relic", spookyTitle: "Cobwebbed & Deprecated Tomes" },
    { id: "ghost-files", curseType: "ghost-file", spookyTitle: "Apparitions & Unreachable Code" },
    { id: "hexed-patterns", curseType: "hexed-code", spookyTitle: "Circular Loops, Secrets & Debuggers" },
  ];
}

function collectWorkspaceFiles(rootDir, maxFiles = 150) {
  const results = [];
  function walk(dir) {
    if (results.length >= maxFiles) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (results.length >= maxFiles) break;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name)) continue;
        walk(full);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (!SOURCE_EXTENSIONS.has(ext)) continue;
        const rel = toPosix(path.relative(rootDir, full));
        if (rel.endsWith(".d.ts")) continue;
        const content = fs.readFileSync(full, "utf8");
        results.push({ path: rel, content, sizeBytes: Buffer.byteLength(content, "utf8") });
      }
    }
  }
  walk(rootDir);
  return results;
}

function resolveRelative(fromFile, spec, knownFiles, hasSrcDir) {
  let base = "";
  if (spec.startsWith("@/")) {
    const sub = spec.slice(2);
    base = hasSrcDir ? `src/${sub}` : sub;
  } else if (spec.startsWith(".")) {
    const parts = fromFile.split("/");
    parts.pop();
    for (const seg of spec.split("/")) {
      if (!seg || seg === ".") continue;
      if (seg === "..") parts.pop();
      else parts.push(seg);
    }
    base = parts.join("/");
  } else {
    return null;
  }
  const candidates = [
    base,
    ...[".ts", ".tsx", ".js", ".jsx", ".mjs"].map((e) => `${base}${e}`),
    ...[".ts", ".tsx", ".js", ".jsx"].map((e) => `${base}/index${e}`),
  ];
  for (const c of candidates) {
    if (knownFiles.has(c)) return c;
  }
  return null;
}

export async function scanLocalWorkspace(workspacePath = process.cwd(), checkLiveOsv = false) {
  const absRoot = path.resolve(workspacePath);
  if (!fs.existsSync(absRoot)) {
    throw new Error(`Workspace path does not exist: ${absRoot}`);
  }

  const pkgPath = path.join(absRoot, "package.json");
  let packageJson = null;
  let packageJsonRaw = null;
  if (fs.existsSync(pkgPath)) {
    packageJsonRaw = fs.readFileSync(pkgPath, "utf8");
    try {
      packageJson = JSON.parse(packageJsonRaw);
    } catch {
      packageJson = null;
    }
  }

  const files = collectWorkspaceFiles(absRoot);
  const knownFiles = new Set(files.map((f) => f.path));
  const hasSrcDir = files.some((f) => f.path.startsWith("src/"));

  const importedPackages = new Set();
  const incomingCount = new Map(files.map((f) => [f.path, 0]));
  const findings = [];

  const configContent = files
    .filter((f) => /\.config\.(js|mjs|cjs|ts)$/.test(f.path))
    .map((f) => f.content)
    .join("\n");

  for (const file of files) {
    const skipSelfMeta = SKIP_WORKSPACE_PREFIXES.some((p) => file.path.startsWith(p));
    const lines = file.content.split(/\r?\n/);

    if (!skipSelfMeta && !/\.(test|spec)\.[jt]sx?$/.test(file.path)) {
      lines.forEach((lineText, idx) => {
        for (const rule of SECRET_RULES) {
          if (rule.regex.test(lineText)) {
            findings.push({
              id: `hexed-secret:${file.path}:${idx + 1}`,
              curseType: "hexed-code",
              severity: "critical",
              title: `Exposed Secret: ${rule.label}`,
              target: file.path,
              line: idx + 1,
              estimatedKb: 1,
              remediation: "Move credential to environment variables and rotate immediately.",
            });
            break;
          }
        }
      });
    }

    let ast = null;
    try {
      ast = parse(file.content, {
        sourceType: "unambiguous",
        errorRecovery: true,
        plugins: ["typescript", "jsx", "decorators-legacy", "importAttributes"],
      });
    } catch {
      continue;
    }

    walkAst(ast, (node) => {
      if (node.type === "ImportDeclaration" || node.type === "ExportNamedDeclaration" || node.type === "ExportAllDeclaration") {
        const spec = node.source?.value;
        if (!spec) return;
        if (spec.startsWith(".") || spec.startsWith("@/")) {
          const target = resolveRelative(file.path, spec, knownFiles, hasSrcDir);
          if (target) incomingCount.set(target, (incomingCount.get(target) || 0) + 1);
        } else {
          importedPackages.add(extractPkgName(spec));
        }
      } else if (node.type === "CallExpression") {
        const arg0 = node.arguments?.[0];
        if (
          (node.callee?.type === "Import" || (node.callee?.type === "Identifier" && node.callee?.name === "require")) &&
          arg0?.type === "StringLiteral" &&
          arg0.value
        ) {
          if (arg0.value.startsWith(".") || arg0.value.startsWith("@/")) {
            const target = resolveRelative(file.path, arg0.value, knownFiles, hasSrcDir);
            if (target) incomingCount.set(target, (incomingCount.get(target) || 0) + 1);
          } else {
            importedPackages.add(extractPkgName(arg0.value));
          }
        }
      } else if (node.type === "DebuggerStatement" && !skipSelfMeta) {
        findings.push({
          id: `hexed-debugger:${file.path}:${node.loc?.start?.line ?? 1}`,
          curseType: "hexed-code",
          severity: "medium",
          title: `Stray Debugger Trap (${file.path})`,
          target: file.path,
          line: node.loc?.start?.line ?? 1,
          estimatedKb: 1,
          remediation: "Remove stray debugger statement.",
        });
      }
    });
  }

  const deps = packageJson?.dependencies || {};
  const allDeps = { ...deps, ...(packageJson?.devDependencies || {}) };
  const scriptsBlob = Object.values(packageJson?.scripts || {}).join("\n");

  for (const [pkg, range] of Object.entries(deps)) {
    if (!isImplicitFrameworkPkg(pkg) && !importedPackages.has(pkg) && !scriptsBlob.includes(pkg) && !configContent.includes(pkg)) {
      findings.push({
        id: `zombie-dep:${pkg}`,
        curseType: "zombie-dep",
        severity: "medium",
        title: `Zombie Package: ${pkg}`,
        target: pkg,
        estimatedKb: 180,
        remediation: `Remove unused dependency ${pkg} from package.json.`,
      });
    }
    if (KNOWN_RELICS[pkg]) {
      const r = KNOWN_RELICS[pkg];
      findings.push({
        id: `ancient-relic:${pkg}`,
        curseType: "ancient-relic",
        severity: "medium",
        title: `Ancient Relic: ${pkg}@${range}`,
        target: pkg,
        estimatedKb: r.kb,
        remediation: `Migrate ${pkg} to ${r.replacement}.`,
      });
    }
  }

  for (const [pkg, range] of Object.entries(allDeps)) {
    const fb = KNOWN_CVE_FALLBACKS[pkg];
    if (fb && isBelowVersion(range, fb.minSafe)) {
      findings.push({
        id: `cve-curse:${pkg}`,
        curseType: "cve-curse",
        severity: fb.severity,
        title: `Blood Curse: ${pkg}@${range}`,
        target: pkg,
        estimatedKb: 220,
        cveId: fb.id,
        targetVersion: `^${fb.fixed}`,
        remediation: `Upgrade ${pkg} to ^${fb.fixed} (${fb.id}).`,
      });
    }
  }

  if (checkLiveOsv) {
    const osvEntries = Object.entries(allDeps).filter(([, v]) => /\d+\.\d+\.\d+/.test(v));
    if (osvEntries.length > 0) {
      try {
        const res = await fetch("https://api.osv.dev/v1/querybatch", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            queries: osvEntries.map(([name, v]) => ({
              package: { name, ecosystem: "npm" },
              version: v.match(/(\d+\.\d+\.\d+)/)[1],
            })),
          }),
          signal: AbortSignal.timeout(4000),
        });
        if (res.ok) {
          const data = await res.json();
          (data.results || []).forEach((item, idx) => {
            const pkg = osvEntries[idx][0];
            if ((item.vulns || []).length > 0 && !findings.some((f) => f.id === `cve-curse:${pkg}`)) {
              findings.push({
                id: `cve-curse:${pkg}`,
                curseType: "cve-curse",
                severity: "high",
                title: `Blood Curse: ${pkg}`,
                target: pkg,
                estimatedKb: 200,
                cveId: item.vulns[0].id,
                remediation: `Check advisory https://osv.dev/vulnerability/${item.vulns[0].id} and upgrade ${pkg}.`,
              });
            }
          });
        }
      } catch {
        // Offline graceful skip
      }
    }
  }

  for (const file of files) {
    const base = file.path.split("/").pop() || file.path;
    const isEntry =
      /^(page|layout|loading|error|not-found|route|middleware|instrumentation|index|main|app|server|cli)\.[jt]sx?$/.test(base) ||
      /\.(test|spec|config)\.[jt]sx?$/.test(base) ||
      /\.config\.(mjs|cjs)$/.test(base) ||
      SKIP_WORKSPACE_PREFIXES.some((p) => file.path.startsWith(p));

    if (!isEntry && (incomingCount.get(file.path) || 0) === 0) {
      findings.push({
        id: `ghost-file:${file.path}`,
        curseType: "ghost-file",
        severity: "medium",
        title: `Phantom File: ${file.path}`,
        target: file.path,
        estimatedKb: Math.max(1, Math.round(file.sizeBytes / 1024)),
        remediation: `Delete unused file ${file.path} or wire it into an active module.`,
      });
    }
  }

  const hauntingScore = Math.min(
    100,
    findings.reduce((sum, f) => sum + (SEVERITY_WEIGHT[f.severity] || 6), 0)
  );

  const tierLabel =
    hauntingScore <= 14
      ? "Sanctified"
      : hauntingScore <= 34
        ? "Uneasy"
        : hauntingScore <= 59
          ? "Haunted"
          : hauntingScore <= 79
            ? "Cursed"
            : "Possessed";

  return {
    workspacePath: absRoot,
    repoName: packageJson?.name || path.basename(absRoot),
    scannedFilesCount: files.length,
    totalDependencies: Object.keys(deps).length,
    hauntingScore,
    tierLabel,
    findings,
    packageJson,
    packageJsonRaw,
  };
}

export function buildWorkspaceExorcismPatch(scanResult, curseTypes) {
  const filterSet = curseTypes && curseTypes.length > 0 ? new Set(curseTypes) : null;
  const chosen = filterSet
    ? scanResult.findings.filter((f) => filterSet.has(f.curseType))
    : scanResult.findings;

  const commands = [];
  const patchLines = [];

  if (scanResult.packageJson) {
    const cloned = JSON.parse(JSON.stringify(scanResult.packageJson));
    const removed = [];
    const upgraded = [];
    for (const f of chosen) {
      if ((f.curseType === "zombie-dep" || f.curseType === "ancient-relic") && cloned.dependencies?.[f.target]) {
        delete cloned.dependencies[f.target];
        removed.push(f.target);
      } else if (f.curseType === "cve-curse" && f.targetVersion && cloned.dependencies?.[f.target]) {
        cloned.dependencies[f.target] = f.targetVersion;
        upgraded.push(`${f.target}@${f.targetVersion}`);
      }
    }
    if (removed.length > 0) commands.push(`npm uninstall ${removed.join(" ")}`);
    if (upgraded.length > 0) commands.push(`npm install ${upgraded.join(" ")}`);
    if (removed.length > 0 || upgraded.length > 0) {
      patchLines.push(`# package.json transformations: remove [${removed.join(", ")}], upgrade [${upgraded.join(", ")}]`);
    }
  }

  const deletedFiles = chosen.filter((f) => f.curseType === "ghost-file").map((f) => f.target);
  if (deletedFiles.length > 0) {
    commands.push(`git rm ${deletedFiles.join(" ")}`);
    patchLines.push(`# Phantom files marked for removal: ${deletedFiles.join(", ")}`);
  }

  return {
    repoName: scanResult.repoName,
    selectedCount: chosen.length,
    commands,
    summaryPatch: patchLines.length > 0 ? patchLines.join("\n") : "# Workspace is already clean!",
  };
}

export function buildKiroRemediationSpec(scanResult) {
  return [
    `# Code Exorcist Remediation Spec — ${scanResult.repoName}`,
    ``,
    `## Requirements (EARS Syntax)`,
    `- WHEN cleanup executes, THE SYSTEM SHALL resolve ${scanResult.findings.length} detected finding(s) and maintain Haunting Score <= 14 (Sanctified).`,
    `- WHEN dead modules or dependencies are removed, THE SYSTEM SHALL pass \`npm run typecheck\` and \`npm run test:run\`.`,
    ``,
    `## Tasks`,
    ...(scanResult.findings.length === 0
      ? [`- [x] Workspace is already Sanctified (Score: ${scanResult.hauntingScore}/100).`]
      : scanResult.findings.map((f, i) => `- [ ] Wave ${i + 1}: **${f.title}** — ${f.remediation}`)),
  ].join("\n");
}
