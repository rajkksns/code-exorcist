import { parse } from "@babel/parser";
import { walkAst } from "./walk";
import type { ModuleGraph, RepoFile } from "@/lib/types";

const SOURCE_EXTENSIONS = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"];

export function normalizePosixPath(input: string): string {
  return input.replace(/\\/g, "/").replace(/^\.\//, "");
}

export function extractPackageName(specifier: string): string {
  if (specifier.startsWith("node:")) return specifier.slice(5);
  if (specifier.startsWith("@")) {
    const parts = specifier.split("/");
    return parts.length >= 2 ? `${parts[0]}/${parts[1]}` : specifier;
  }
  return specifier.split("/")[0] || specifier;
}

function resolveRelativeImport(
  fromFile: string,
  specifier: string,
  knownFiles: Set<string>,
  hasSrcDir: boolean
): string | null {
  let candidateBase = "";

  if (specifier.startsWith("@/")) {
    const sub = specifier.slice(2);
    candidateBase = hasSrcDir ? `src/${sub}` : sub;
  } else if (specifier.startsWith(".")) {
    const fromParts = normalizePosixPath(fromFile).split("/");
    fromParts.pop();
    const specParts = specifier.split("/");
    for (const part of specParts) {
      if (!part || part === ".") continue;
      if (part === "..") {
        fromParts.pop();
      } else {
        fromParts.push(part);
      }
    }
    candidateBase = fromParts.join("/");
  } else {
    return null;
  }

  const attempts = [
    candidateBase,
    ...SOURCE_EXTENSIONS.map((ext) => `${candidateBase}${ext}`),
    ...SOURCE_EXTENSIONS.map((ext) => `${candidateBase}/index${ext}`),
  ];

  // Also handle ESM `.js` imports pointing to `.ts`/`.tsx` sources
  if (candidateBase.endsWith(".js") || candidateBase.endsWith(".jsx")) {
    const stem = candidateBase.replace(/\.(js|jsx)$/, "");
    attempts.push(`${stem}.ts`, `${stem}.tsx`);
  }

  for (const candidate of attempts) {
    if (knownFiles.has(candidate)) {
      return candidate;
    }
  }
  return null;
}

const SECRET_RULES: Array<{ label: string; regex: RegExp }> = [
  { label: "AWS Access Key ID", regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { label: "Stripe Live/Test Secret", regex: /\bsk_(?:live|test)_[0-9A-Za-z]{16,}\b/ },
  { label: "GitHub Personal Access Token", regex: /\bgh[pousr]_[A-Za-z0-9_]{20,}\b/ },
  {
    label: "Hardcoded Secret/JWT Assignment",
    regex: /(?:JWT_SECRET|API_SECRET|PRIVATE_KEY|SECRET_KEY)\s*[:=]\s*["'][^"'\s]{10,}["']/,
  },
];

function findCycles(outgoingEdges: Record<string, string[]>): string[][] {
  const cycles: string[][] = [];
  const seenKeys = new Set<string>();
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const stack: string[] = [];

  function dfs(node: string) {
    visiting.add(node);
    stack.push(node);

    for (const next of outgoingEdges[node] || []) {
      if (visiting.has(next)) {
        const idx = stack.indexOf(next);
        if (idx !== -1) {
          const cycle = [...stack.slice(idx), next];
          const canonical = [...cycle.slice(0, -1)].sort().join("->");
          if (!seenKeys.has(canonical)) {
            seenKeys.add(canonical);
            cycles.push(cycle);
          }
        }
      } else if (!visited.has(next)) {
        dfs(next);
      }
    }

    stack.pop();
    visiting.delete(node);
    visited.add(node);
  }

  for (const node of Object.keys(outgoingEdges)) {
    if (!visited.has(node)) {
      dfs(node);
    }
  }

  return cycles;
}

export function buildModuleGraph(files: RepoFile[]): ModuleGraph {
  const normalizedFiles = files.map((f) => ({
    ...f,
    path: normalizePosixPath(f.path),
  }));
  const knownFiles = new Set(normalizedFiles.map((f) => f.path));
  const hasSrcDir = normalizedFiles.some((f) => f.path.startsWith("src/"));

  const importedPackages = new Set<string>();
  const packageUsageFiles: Record<string, string[]> = {};
  const incomingImports: Record<string, Set<string>> = {};
  const outgoingEdges: Record<string, string[]> = {};
  const exportedSymbols: Record<string, Array<{ name: string; line: number }>> = {};
  const importedSymbols: Record<string, Set<string>> = {};
  const namespaceImports = new Set<string>();
  const debuggerHits: Array<{ filePath: string; line: number; snippet: string }> = [];
  const secretHits: Array<{ filePath: string; line: number; label: string; snippet: string }> = [];

  for (const f of normalizedFiles) {
    incomingImports[f.path] = new Set();
    outgoingEdges[f.path] = [];
    exportedSymbols[f.path] = [];
    importedSymbols[f.path] = new Set();
  }

  for (const file of normalizedFiles) {
    const ext = file.path.slice(file.path.lastIndexOf(".")).toLowerCase();
    const lines = file.content.split(/\r?\n/);

    // Scan lines for hardcoded secret patterns (skip test/fixture/doc files)
    const isTestOrFixture =
      /\.(test|spec)\.[jt]sx?$/.test(file.path) ||
      file.path.includes("presets/") ||
      file.path.endsWith(".md");

    if (!isTestOrFixture || file.path.startsWith("src/") || file.path.startsWith("app/")) {
      // Allow preset sample repos (which live in src/lib/presets/ when analyzed as synthetic snapshots,
      // where file paths inside the snapshot are like src/auth/tokens.ts, not presets/)
      const skipRealProjectMeta =
        file.path.includes("src/lib/presets/") ||
        file.path.includes("src/lib/detectors/") ||
        file.path.includes("tests/");

      if (!skipRealProjectMeta) {
        lines.forEach((lineText, idx) => {
          for (const rule of SECRET_RULES) {
            if (rule.regex.test(lineText)) {
              secretHits.push({
                filePath: file.path,
                line: idx + 1,
                label: rule.label,
                snippet: lineText.trim().slice(0, 110),
              });
              break;
            }
          }
        });
      }
    }

    if (!SOURCE_EXTENSIONS.includes(ext)) continue;

    let ast: unknown = null;
    try {
      ast = parse(file.content, {
        sourceType: "unambiguous",
        errorRecovery: true,
        plugins: ["typescript", "jsx", "decorators-legacy", "importAttributes"],
      });
    } catch {
      continue;
    }

    const recordImport = (
      specifier: string,
      importedNames: string[],
      hasNamespace: boolean
    ) => {
      if (!specifier) return;
      if (specifier.startsWith(".") || specifier.startsWith("@/")) {
        const target = resolveRelativeImport(file.path, specifier, knownFiles, hasSrcDir);
        if (target) {
          incomingImports[target]?.add(file.path);
          if (!outgoingEdges[file.path].includes(target)) {
            outgoingEdges[file.path].push(target);
          }
          if (hasNamespace) {
            namespaceImports.add(target);
          }
          for (const sym of importedNames) {
            importedSymbols[target]?.add(sym);
          }
        }
      } else {
        const pkg = extractPackageName(specifier);
        importedPackages.add(pkg);
        if (!packageUsageFiles[pkg]) packageUsageFiles[pkg] = [];
        if (!packageUsageFiles[pkg].includes(file.path)) {
          packageUsageFiles[pkg].push(file.path);
        }
      }
    };

    walkAst(ast, (node) => {
      if (node.type === "ImportDeclaration") {
        const source = node.source as { value?: string } | undefined;
        const specifiers = (node.specifiers as Array<Record<string, unknown>>) || [];
        const names: string[] = [];
        let hasNs = false;
        for (const s of specifiers) {
          if (s.type === "ImportSpecifier") {
            const imp = s.imported as { name?: string; value?: string } | undefined;
            if (imp?.name) names.push(imp.name);
            else if (imp?.value) names.push(imp.value);
          } else if (s.type === "ImportDefaultSpecifier") {
            names.push("default");
          } else if (s.type === "ImportNamespaceSpecifier") {
            hasNs = true;
          }
        }
        if (source?.value) recordImport(source.value, names, hasNs);
      } else if (node.type === "ExportNamedDeclaration" || node.type === "ExportAllDeclaration") {
        const source = node.source as { value?: string } | undefined;
        if (source?.value) {
          const specifiers = (node.specifiers as Array<Record<string, unknown>>) || [];
          const names = specifiers
            .map((s) => (s.local as { name?: string } | undefined)?.name)
            .filter((n): n is string => Boolean(n));
          recordImport(source.value, names, node.type === "ExportAllDeclaration");
        }

        if (node.type === "ExportNamedDeclaration" && !source) {
          const decl = node.declaration as Record<string, unknown> | undefined;
          const loc = node.loc as { start?: { line?: number } } | undefined;
          const line = loc?.start?.line ?? 1;
          if (decl) {
            if (decl.type === "FunctionDeclaration" || decl.type === "ClassDeclaration" || decl.type === "TSTypeAliasDeclaration" || decl.type === "TSInterfaceDeclaration") {
              const id = decl.id as { name?: string } | undefined;
              if (id?.name && decl.type !== "TSTypeAliasDeclaration" && decl.type !== "TSInterfaceDeclaration") {
                exportedSymbols[file.path].push({ name: id.name, line });
              }
            } else if (decl.type === "VariableDeclaration") {
              const declarations = (decl.declarations as Array<Record<string, unknown>>) || [];
              for (const d of declarations) {
                const id = d.id as { name?: string } | undefined;
                if (id?.name) {
                  exportedSymbols[file.path].push({ name: id.name, line });
                }
              }
            }
          }
          const specifiers = (node.specifiers as Array<Record<string, unknown>>) || [];
          for (const s of specifiers) {
            const exp = s.exported as { name?: string } | undefined;
            if (exp?.name) exportedSymbols[file.path].push({ name: exp.name, line });
          }
        }
      } else if (node.type === "CallExpression") {
        const callee = node.callee as { type?: string; name?: string } | undefined;
        const args = (node.arguments as Array<{ type?: string; value?: string }>) || [];
        if (
          (callee?.type === "Import" || (callee?.type === "Identifier" && callee?.name === "require")) &&
          args[0]?.type === "StringLiteral" &&
          args[0].value
        ) {
          recordImport(args[0].value, [], true);
        }
      } else if (node.type === "DebuggerStatement") {
        const loc = node.loc as { start?: { line?: number } } | undefined;
        const line = loc?.start?.line ?? 1;
        debuggerHits.push({
          filePath: file.path,
          line,
          snippet: (lines[line - 1] || "debugger;").trim(),
        });
      }
    });
  }

  return {
    importedPackages,
    packageUsageFiles,
    incomingImports,
    outgoingEdges,
    exportedSymbols,
    importedSymbols,
    namespaceImports,
    debuggerHits,
    secretHits,
    cycles: findCycles(outgoingEdges),
  };
}
