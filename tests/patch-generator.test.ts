import { describe, expect, it } from "vitest";
import { generateExorcismPlan } from "@/lib/exorcist/patch-generator";
import { getPresetSnapshot } from "@/lib/presets/sample-repos";
import { analyzeSnapshot } from "@/lib/scanner/analyze-snapshot";

describe("Exorcism Unified Patch Generator", () => {
  it("generates valid unified git diffs, CLI commands, and EARS Kiro specs", () => {
    const snap = getPresetSnapshot("legacy-saas");
    const report = analyzeSnapshot(snap);
    const plan = generateExorcismPlan(snap, report.findings);

    expect(plan.selectedCount).toBe(report.findings.length);
    expect(plan.beforeScore).toBe(report.hauntingScore);
    expect(plan.afterScore).toBe(0);
    expect(plan.freedKb).toBeGreaterThan(1000);
    expect(plan.cvesResolved).toBeGreaterThanOrEqual(2);

    expect(plan.unifiedPatch).toContain("--- a/package.json");
    expect(plan.unifiedPatch).toContain("+++ b/package.json");
    expect(plan.unifiedPatch).toContain("+++ /dev/null");
    expect(plan.unifiedPatch).toMatch(/@@ -\d+,\d+ \+\d+,\d+ @@/);

    expect(plan.cliCommands.some((c) => c.startsWith("npm uninstall "))).toBe(true);
    expect(plan.cliCommands.some((c) => c.startsWith("npm install "))).toBe(true);
    expect(plan.cliCommands.some((c) => c.startsWith("git rm "))).toBe(true);

    expect(plan.kiroSpecMarkdown).toContain("EARS Syntax");
    expect(plan.kiroSpecMarkdown).toContain("THE SYSTEM SHALL");
  });
});
