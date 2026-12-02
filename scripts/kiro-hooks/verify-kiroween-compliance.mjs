#!/usr/bin/env node
/**
 * Kiro Hook Script: Verifies Kiroween 2026 submission compliance:
 * - LICENSE exists at root
 * - .gitignore does NOT ignore .kiro
 * - .kiro/steering/*.md files have valid YAML frontmatter
 * - .kiro/hooks/*.json and .kiro/settings/mcp.json parse cleanly
 * - .kiro/specs/ contains at least 1 complete spec triplet
 */
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const errors = [];

// 1. LICENSE check
const licensePath = path.join(rootDir, "LICENSE");
if (!fs.existsSync(licensePath)) {
  errors.push("Missing root LICENSE file (required for GitHub open-source detection).");
}

// 2. .gitignore check
const gitignorePath = path.join(rootDir, ".gitignore");
if (!fs.existsSync(gitignorePath)) {
  errors.push("Missing root .gitignore file.");
} else {
  const lines = fs
    .readFileSync(gitignorePath, "utf8")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));
  if (lines.includes(".kiro") || lines.includes(".kiro/") || lines.includes("/.kiro")) {
    errors.push(".gitignore ignores .kiro! Kiroween rules require /.kiro to be committed.");
  }
}

// 3. Steering frontmatter check
const steeringDir = path.join(rootDir, ".kiro", "steering");
if (!fs.existsSync(steeringDir)) {
  errors.push("Missing .kiro/steering directory.");
} else {
  const mdFiles = fs.readdirSync(steeringDir).filter((f) => f.endsWith(".md"));
  if (mdFiles.length === 0) errors.push("No steering markdown files found in .kiro/steering.");
  for (const file of mdFiles) {
    const content = fs.readFileSync(path.join(steeringDir, file), "utf8");
    if (!content.startsWith("---") || !content.includes("inclusion:")) {
      errors.push(`Steering file ${file} is missing YAML frontmatter with 'inclusion:'.`);
    }
  }
}

// 4. Hooks JSON validation
const hooksDir = path.join(rootDir, ".kiro", "hooks");
if (!fs.existsSync(hooksDir)) {
  errors.push("Missing .kiro/hooks directory.");
} else {
  const hookFiles = fs.readdirSync(hooksDir).filter((f) => f.endsWith(".json"));
  if (hookFiles.length === 0) errors.push("No hook JSON files found in .kiro/hooks.");
  for (const file of hookFiles) {
    try {
      const parsed = JSON.parse(fs.readFileSync(path.join(hooksDir, file), "utf8"));
      if (parsed.version !== "v1" || !Array.isArray(parsed.hooks)) {
        errors.push(`Hook file ${file} must have version: "v1" and hooks: [].`);
      }
    } catch (err) {
      errors.push(`Hook file ${file} invalid JSON: ${err.message}`);
    }
  }
}

// 5. MCP JSON validation
const mcpPath = path.join(rootDir, ".kiro", "settings", "mcp.json");
if (!fs.existsSync(mcpPath)) {
  errors.push("Missing .kiro/settings/mcp.json.");
} else {
  try {
    const parsed = JSON.parse(fs.readFileSync(mcpPath, "utf8"));
    if (!parsed.mcpServers || !parsed.mcpServers["code-exorcist"]) {
      errors.push(".kiro/settings/mcp.json must define mcpServers['code-exorcist'].");
    }
  } catch (err) {
    errors.push(`.kiro/settings/mcp.json invalid JSON: ${err.message}`);
  }
}

// 6. Specs check
const specsDir = path.join(rootDir, ".kiro", "specs");
if (!fs.existsSync(specsDir)) {
  errors.push("Missing .kiro/specs directory.");
} else {
  const specDirs = fs
    .readdirSync(specsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);
  if (specDirs.length === 0) errors.push("No feature spec directories found in .kiro/specs.");
  for (const dir of specDirs) {
    for (const required of ["requirements.md", "design.md", "tasks.md"]) {
      if (!fs.existsSync(path.join(specsDir, dir, required))) {
        errors.push(`Spec '${dir}' missing ${required}.`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error("Kiroween Compliance Check FAILED:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log("Kiroween Compliance Check PASSED: LICENSE, .gitignore, steering, specs, hooks, and MCP config verified.");
