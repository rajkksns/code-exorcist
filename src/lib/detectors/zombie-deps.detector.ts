import type { CurseDetector, CurseFinding } from "@/lib/types";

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

function isImplicitFrameworkPkg(pkg: string): boolean {
  if (IMPLICIT_FRAMEWORK_PACKAGES.has(pkg)) return true;
  if (pkg.startsWith("@types/")) return true;
  if (pkg.startsWith("eslint-") || pkg.startsWith("@eslint/")) return true;
  if (pkg.startsWith("@vitejs/")) return true;
  if (pkg.startsWith("@tailwindcss/")) return true;
  return false;
}

export const ZombieDepsDetector: CurseDetector = {
  id: "zombie-deps",
  name: "Zombie Dependency Detector",
  curseType: "zombie-dep",
  spookyTitle: "Risen From Dead package.json",
  description: "Detects runtime npm dependencies never imported by any source module, script, or config file.",
  defaultWeight: 12,
  detect({ snapshot, graph, scriptReferencedPackages }): CurseFinding[] {
    const deps = snapshot.packageJson?.dependencies || {};
    const configContent = snapshot.files
      .filter((f) => /\.config\.(js|mjs|cjs|ts)$/.test(f.path))
      .map((f) => f.content)
      .join("\n");

    const findings: CurseFinding[] = [];

    for (const [pkg, versionRange] of Object.entries(deps)) {
      if (isImplicitFrameworkPkg(pkg)) continue;
      if (graph.importedPackages.has(pkg)) continue;
      if (scriptReferencedPackages.has(pkg)) continue;
      if (configContent.includes(pkg)) continue;

      const intel = snapshot.npmIntel[pkg];
      const kb = intel?.unpackedSizeKb ?? 180;
      const monthsStale = intel?.monthsStale ?? 0;
      const cobwebLevel = monthsStale >= 48 ? 3 : monthsStale >= 24 ? 2 : monthsStale >= 12 ? 1 : 0;

      findings.push({
        id: `zombie-dep:${pkg}`,
        detectorId: "zombie-deps",
        curseType: "zombie-dep",
        severity: kb > 400 ? "high" : "medium",
        title: `Zombie Package: ${pkg}`,
        target: pkg,
        estimatedKb: kb,
        monthsStale,
        cobwebLevel,
        cveIds: [],
        cveUrls: [],
        epitaph: `"Here lies ${pkg}@${versionRange} — summoned into package.json, yet abandoned by every module in the crypt."`,
        diagnosis: `Declared under dependencies (${versionRange}) with zero static or dynamic import() references across ${snapshot.files.length} files.`,
        remediation: `Remove ${pkg} from package.json dependencies to shrink install footprint (~${kb} KB).`,
        exorcismAction: {
          kind: "remove-dep",
          packageName: pkg,
          section: "dependencies",
        },
      });
    }

    return findings;
  },
};
