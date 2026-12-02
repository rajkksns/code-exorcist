import type { CurseDetector, CurseFinding } from "@/lib/types";

interface RelicProfile {
  replacement: string;
  targetVersion?: string;
  estimatedKb: number;
  monthsStale: number;
  note: string;
}

const KNOWN_RELICS: Record<string, RelicProfile> = {
  moment: {
    replacement: "date-fns or native Intl.DateTimeFormat",
    estimatedKb: 290,
    monthsStale: 42,
    note: "Moment.js is in legacy maintenance mode and ships massive non-tree-shakeable locale bundles.",
  },
  request: {
    replacement: "native fetch() or undici",
    estimatedKb: 520,
    monthsStale: 78,
    note: "The 'request' HTTP client was officially deprecated in 2020 and pulls dozens of legacy transitive modules.",
  },
  "node-fetch": {
    replacement: "native global fetch() (Node 18+)",
    estimatedKb: 95,
    monthsStale: 30,
    note: "Global fetch() is built directly into Node.js 18+ and modern edge runtimes.",
  },
  uuid: {
    replacement: "crypto.randomUUID()",
    estimatedKb: 42,
    monthsStale: 24,
    note: "Standard Web & Node crypto.randomUUID() generates RFC-4122 v4 UUIDs with 0 KB external dependency weight.",
  },
  classnames: {
    replacement: "clsx",
    estimatedKb: 18,
    monthsStale: 28,
    note: "clsx is ~3x smaller and faster as a drop-in replacement.",
  },
  "body-parser": {
    replacement: "express.json() built-in middleware",
    estimatedKb: 110,
    monthsStale: 26,
    note: "Express 4.16+ includes express.json() out of the box without installing body-parser separately.",
  },
  "left-pad": {
    replacement: "String.prototype.padStart()",
    estimatedKb: 8,
    monthsStale: 96,
    note: "Native String.prototype.padStart() replaced left-pad in ES2017.",
  },
};

export const AncientRelicsDetector: CurseDetector = {
  id: "ancient-relics",
  name: "Ancient Relic & Bloat Detector",
  curseType: "ancient-relic",
  spookyTitle: "Cobwebbed & Deprecated Tomes",
  description: "Identifies deprecated npm packages, heavy legacy libraries with native replacements, and unmaintained code.",
  defaultWeight: 7,
  detect({ snapshot, graph }): CurseFinding[] {
    const deps = {
      ...(snapshot.packageJson?.dependencies || {}),
      ...(snapshot.packageJson?.devDependencies || {}),
    };

    const findings: CurseFinding[] = [];

    for (const [pkg, versionRange] of Object.entries(deps)) {
      const intel = snapshot.npmIntel[pkg];
      const relic = KNOWN_RELICS[pkg];
      const isDeprecated = Boolean(intel?.deprecatedMessage);
      const monthsStale = intel?.monthsStale ?? relic?.monthsStale ?? 0;
      const isVeryStale = monthsStale >= 36;

      if (!relic && !isDeprecated && !isVeryStale) continue;
      // Avoid double-reporting if unused (zombie-deps will remove it completely;
      // still report if imported OR if officially deprecated).
      const isImported = graph.importedPackages.has(pkg);
      if (!isImported && !isDeprecated && !relic) continue;

      const kb = intel?.unpackedSizeKb ?? relic?.estimatedKb ?? 120;
      const cobwebLevel = monthsStale >= 48 || isDeprecated ? 3 : monthsStale >= 24 ? 2 : 1;

      findings.push({
        id: `ancient-relic:${pkg}`,
        detectorId: "ancient-relics",
        curseType: "ancient-relic",
        severity: isDeprecated ? "high" : "medium",
        title: `Ancient Relic: ${pkg}@${versionRange}`,
        target: pkg,
        estimatedKb: kb,
        monthsStale,
        cobwebLevel,
        cveIds: [],
        cveUrls: [],
        epitaph: `"Thick cobwebs cloak ${pkg} — ${monthsStale} months without a pulse${isDeprecated ? " and officially marked deprecated" : ""}."`,
        diagnosis:
          intel?.deprecatedMessage ||
          relic?.note ||
          `No npm release published in ${monthsStale} months.`,
        remediation: relic
          ? `Migrate from ${pkg} to ${relic.replacement}.`
          : `Audit ${pkg} for an actively maintained alternative.`,
        exorcismAction:
          isImported && !isDeprecated && intel?.latestVersion
            ? {
                kind: "upgrade-dep",
                packageName: pkg,
                targetVersion: `^${intel.latestVersion}`,
                replacementNote: relic?.replacement,
              }
            : {
                kind: "remove-dep",
                packageName: pkg,
                section: snapshot.packageJson?.dependencies?.[pkg] ? "dependencies" : "devDependencies",
              },
      });
    }

    return findings;
  },
};
