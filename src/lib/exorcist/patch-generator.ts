import { computeHauntingScore } from "@/lib/scanner/analyze-snapshot";
import type {
  CurseFinding,
  ExorcismPlan,
  PackageManifest,
  RepositorySnapshot,
} from "@/lib/types";

function createUnifiedFileDiff(filePath: string, beforeText: string, afterText: string | null): string {
  const normPath = filePath.replace(/\\/g, "/").replace(/^\.\//, "");
  const oldLines = beforeText.replace(/\r\n/g, "\n").split("\n");
  if (oldLines[oldLines.length - 1] === "") oldLines.pop();

  if (afterText === null) {
    return [
      `diff --git a/${normPath} b/${normPath}`,
      `deleted file mode 100644`,
      `--- a/${normPath}`,
      `+++ /dev/null`,
      `@@ -1,${oldLines.length} +0,0 @@`,
      ...oldLines.map((l) => `-${l}`),
    ].join("\n");
  }

  const newLines = afterText.replace(/\r\n/g, "\n").split("\n");
  if (newLines[newLines.length - 1] === "") newLines.pop();

  if (oldLines.join("\n") === newLines.join("\n")) {
    return "";
  }

  let prefix = 0;
  while (
    prefix < oldLines.length &&
    prefix < newLines.length &&
    oldLines[prefix] === newLines[prefix]
  ) {
    prefix++;
  }

  let oldEnd = oldLines.length - 1;
  let newEnd = newLines.length - 1;
  while (oldEnd >= prefix && newEnd >= prefix && oldLines[oldEnd] === newLines[newEnd]) {
    oldEnd--;
    newEnd--;
  }

  const ctxBefore = Math.max(0, prefix - 2);
  const ctxAfterOld = Math.min(oldLines.length - 1, oldEnd + 2);
  const ctxAfterNew = Math.min(newLines.length - 1, newEnd + 2);

  const oldCount = ctxAfterOld - ctxBefore + 1;
  const newCount = ctxAfterNew - ctxBefore + 1;
  const hunkStart = ctxBefore + 1;

  const hunkLines: string[] = [];
  for (let i = ctxBefore; i < prefix; i++) {
    hunkLines.push(` ${oldLines[i]}`);
  }
  for (let i = prefix; i <= oldEnd; i++) {
    hunkLines.push(`-${oldLines[i]}`);
  }
  for (let i = prefix; i <= newEnd; i++) {
    hunkLines.push(`+${newLines[i]}`);
  }
  for (let i = oldEnd + 1; i <= ctxAfterOld; i++) {
    hunkLines.push(` ${oldLines[i]}`);
  }

  return [
    `diff --git a/${normPath} b/${normPath}`,
    `--- a/${normPath}`,
    `+++ b/${normPath}`,
    `@@ -${hunkStart},${oldCount} +${hunkStart},${newCount} @@`,
    ...hunkLines,
  ].join("\n");
}

export function generateExorcismPlan(
  snapshot: RepositorySnapshot,
  allFindings: CurseFinding[],
  selectedIds?: string[]
): ExorcismPlan {
  const selectedSet = selectedIds ? new Set(selectedIds) : new Set(allFindings.map((f) => f.id));
  const chosen = allFindings.filter((f) => selectedSet.has(f.id));
  const remaining = allFindings.filter((f) => !selectedSet.has(f.id));

  const beforeScore = computeHauntingScore(allFindings);
  const afterScore = computeHauntingScore(remaining);

  const diffs: string[] = [];
  const uninstallPkgs = new Set<string>();
  const upgradeSpecs = new Set<string>();
  const deletedFiles = new Set<string>();

  if (snapshot.packageJson) {
    const beforePkgText =
      snapshot.packageJsonRaw || JSON.stringify(snapshot.packageJson, null, 2) + "\n";
    const clonedPkg = JSON.parse(JSON.stringify(snapshot.packageJson)) as PackageManifest;
    let pkgChanged = false;

    for (const f of chosen) {
      const act = f.exorcismAction;
      if (act.kind === "remove-dep") {
        if (clonedPkg.dependencies?.[act.packageName]) {
          delete clonedPkg.dependencies[act.packageName];
          uninstallPkgs.add(act.packageName);
          pkgChanged = true;
        }
        if (clonedPkg.devDependencies?.[act.packageName]) {
          delete clonedPkg.devDependencies[act.packageName];
          uninstallPkgs.add(act.packageName);
          pkgChanged = true;
        }
      } else if (act.kind === "upgrade-dep") {
        if (!uninstallPkgs.has(act.packageName)) {
          if (clonedPkg.dependencies?.[act.packageName]) {
            clonedPkg.dependencies[act.packageName] = act.targetVersion;
            upgradeSpecs.add(`${act.packageName}@${act.targetVersion}`);
            pkgChanged = true;
          } else if (clonedPkg.devDependencies?.[act.packageName]) {
            clonedPkg.devDependencies[act.packageName] = act.targetVersion;
            upgradeSpecs.add(`${act.packageName}@${act.targetVersion}`);
            pkgChanged = true;
          }
        }
      }
    }

    if (pkgChanged) {
      const afterPkgText = JSON.stringify(clonedPkg, null, 2) + "\n";
      const pkgDiff = createUnifiedFileDiff("package.json", beforePkgText, afterPkgText);
      if (pkgDiff) diffs.push(pkgDiff);
    }
  }

  const fileLineEdits = new Map<string, Map<number, (orig: string) => string>>();

  for (const f of chosen) {
    const act = f.exorcismAction;
    if (act.kind === "delete-file") {
      deletedFiles.add(act.filePath);
    } else if (act.kind === "remove-export" && act.line) {
      if (!fileLineEdits.has(act.filePath)) fileLineEdits.set(act.filePath, new Map());
      fileLineEdits
        .get(act.filePath)!
        .set(act.line, (orig) => orig.replace(/^(\s*)export\s+/, "$1"));
    } else if (act.kind === "sanitize-line") {
      if (!fileLineEdits.has(act.filePath)) fileLineEdits.set(act.filePath, new Map());
      fileLineEdits.get(act.filePath)!.set(act.line, () => act.replacementComment);
    }
  }

  for (const file of snapshot.files) {
    const norm = file.path.replace(/\\/g, "/").replace(/^\.\//, "");
    if (deletedFiles.has(norm)) {
      const delDiff = createUnifiedFileDiff(norm, file.content, null);
      if (delDiff) diffs.push(delDiff);
      continue;
    }

    const edits = fileLineEdits.get(norm);
    if (edits && edits.size > 0) {
      const lines = file.content.replace(/\r\n/g, "\n").split("\n");
      for (const [lineNo, transform] of edits.entries()) {
        if (lineNo >= 1 && lineNo <= lines.length) {
          lines[lineNo - 1] = transform(lines[lineNo - 1]);
        }
      }
      const fileDiff = createUnifiedFileDiff(norm, file.content, lines.join("\n"));
      if (fileDiff) diffs.push(fileDiff);
    }
  }

  const cliCommands: string[] = [];
  if (uninstallPkgs.size > 0) {
    cliCommands.push(`npm uninstall ${Array.from(uninstallPkgs).join(" ")}`);
  }
  if (upgradeSpecs.size > 0) {
    cliCommands.push(`npm install ${Array.from(upgradeSpecs).join(" ")}`);
  }
  if (deletedFiles.size > 0) {
    cliCommands.push(`git rm ${Array.from(deletedFiles).join(" ")}`);
  }
  if (cliCommands.length === 0) {
    cliCommands.push("# Apply architectural / AST cleanups via git apply exorcism.patch");
  }

  const freedKb = chosen.reduce((sum, f) => sum + f.estimatedKb, 0);
  const cvesResolved = chosen.reduce((sum, f) => sum + f.cveIds.length, 0);

  const kiroSpecMarkdown = [
    `# Code Exorcist Remediation Spec — ${snapshot.repoName}`,
    ``,
    `> Save inside \`.kiro/specs/code-exorcism/\` to execute structured cleanup waves in Kiro IDE.`,
    ``,
    `## Requirements (EARS Syntax)`,
    `- WHEN dependency cleanup runs, THE SYSTEM SHALL shrink install weight by ~${freedKb} KB and drop the Haunting Score from ${beforeScore} to ${afterScore}.`,
    ...(cvesResolved > 0
      ? [`- WHEN vulnerable packages are upgraded, THE SYSTEM SHALL resolve ${cvesResolved} known OSV security advisory(s).`]
      : []),
    `- WHEN dead modules or exports are removed, THE SYSTEM SHALL pass \`npm run typecheck\` and \`npm test\` with zero regressions.`,
    ``,
    `## Execution Tasks`,
    ...chosen.map(
      (f, idx) =>
        `- [ ] Wave ${Math.min(3, Math.floor(idx / 3) + 1)}: **${f.title}** — ${f.remediation}`
    ),
    `- [ ] Final Wave: Run full build & test verification suite.`,
  ].join("\n");

  const unifiedPatch =
    diffs.length > 0
      ? diffs.join("\n\n") + "\n"
      : `# Architectural findings selected (${chosen.length}) require manual cycle extraction; see Kiro Remediation Spec tab.\n`;

  return {
    repoName: snapshot.repoName,
    selectedCount: chosen.length,
    beforeScore,
    afterScore,
    freedKb,
    cvesResolved,
    unifiedPatch,
    cliCommands,
    kiroSpecMarkdown,
  };
}
