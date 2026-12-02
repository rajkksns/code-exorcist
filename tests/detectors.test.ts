import { describe, expect, it } from "vitest";
import { getPresetSnapshot } from "@/lib/presets/sample-repos";
import { analyzeSnapshot } from "@/lib/scanner/analyze-snapshot";
import type { RepositorySnapshot } from "@/lib/types";

describe("Code Exorcist Curse Detectors", () => {
  it("detects all 5 curse categories on the legacy-saas preset", () => {
    const snap = getPresetSnapshot("legacy-saas");
    const report = analyzeSnapshot(snap);

    expect(report.hauntingScore).toBeGreaterThanOrEqual(75);
    expect(report.tierLabel).toBe("Possessed");
    expect(report.summaryStats.zombieCount).toBeGreaterThanOrEqual(3);
    expect(report.summaryStats.cveCount).toBeGreaterThanOrEqual(2);
    expect(report.summaryStats.relicCount).toBeGreaterThanOrEqual(2);
    expect(report.summaryStats.ghostFileCount).toBeGreaterThanOrEqual(2);
    expect(report.summaryStats.hexedCodeCount).toBeGreaterThanOrEqual(2);
    expect(report.activeDetectors).toHaveLength(5);
  });

  it("detects circular imports and fallback CVEs in webhook-crypt preset", () => {
    const snap = getPresetSnapshot("webhook-crypt");
    const report = analyzeSnapshot(snap);

    const hasCycle = report.findings.some((f) => f.exorcismAction.kind === "refactor-cycle");
    const hasMinimistCve = report.findings.some(
      (f) => f.curseType === "cve-curse" && f.target === "minimist"
    );
    expect(hasCycle).toBe(true);
    expect(hasMinimistCve).toBe(true);
  });

  it("does NOT falsely flag implicit Next.js/React/Tailwind packages as zombies", () => {
    const cleanSnap: RepositorySnapshot = {
      repoName: "clean/app",
      sourceType: "upload",
      branch: "main",
      packageJson: {
        name: "clean-app",
        dependencies: {
          next: "^15.2.0",
          react: "^19.0.0",
          "react-dom": "^19.0.0",
          tailwindcss: "^3.4.0",
          typescript: "^5.7.0",
        },
      },
      packageJsonRaw: null,
      files: [
        {
          path: "src/app/page.tsx",
          content: "export default function Page() { return <div>Clean</div>; }\n",
          sizeBytes: 60,
        },
      ],
      npmIntel: {},
      vulnerabilities: {},
      scannedAt: new Date().toISOString(),
    };

    const report = analyzeSnapshot(cleanSnap);
    expect(report.summaryStats.zombieCount).toBe(0);
    expect(report.hauntingScore).toBe(0);
    expect(report.tierLabel).toBe("Sanctified");
  });
});
