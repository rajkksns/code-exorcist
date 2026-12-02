# Requirements — Exorcist MCP & Self-Wiring Hooks

## 1. Self-Wiring Detector Hooks
- WHEN a developer creates or saves `src/lib/detectors/*.detector.ts`, THE SYSTEM SHALL trigger `sync-detectors.mjs` via `.kiro/hooks/auto-register-detector.json` to regenerate `src/lib/detectors/registry.generated.ts` and `docs/DETECTORS.md`.
- WHEN `package.json`, `LICENSE`, or `.gitignore` is saved, THE SYSTEM SHALL run `verify-kiroween-compliance.mjs` via `.kiro/hooks/kiroween-submission-guard.json` to ensure `/.kiro` remains tracked and valid.

## 2. Standalone Kiro MCP Server
- WHEN Kiro IDE launches `node mcp-server/index.mjs` via `.kiro/settings/mcp.json`, THE SYSTEM SHALL expose 4 stdio MCP tools:
  - `list_curse_detectors`
  - `scan_local_workspace`
  - `exorcise_workspace_patch`
  - `generate_kiro_remediation_spec`
- WHEN `scan_local_workspace` runs on `code-exorcist` itself, THE SYSTEM SHALL parse local source files cleanly and return a structured `ScanReport` summary.
