---
inclusion: always
---

# Code Exorcist — Workspace Structure & Plugin Contract

## Directory Layout
- `.kiro/steering/`: Persistent AI architecture & safety rules.
- `.kiro/specs/`: EARS requirements, Mermaid designs, and execution task waves.
- `.kiro/hooks/`: Event-driven `v1` hooks for detector auto-registration, compliance guarding, and regression tests.
- `.kiro/settings/mcp.json`: Kiro MCP client wiring for `code-exorcist`.
- `src/lib/ast/`: Babel AST parser, recursive walker, and relative/package module graph builder.
- `src/lib/detectors/`: Modular Curse Detector plugins (`*.detector.ts`) + auto-generated `registry.generated.ts`.
- `src/lib/scanner/`: GitHub/npm/OSV fetchers and `analyzeSnapshot` orchestrator.
- `src/lib/exorcist/`: Unified `.patch`, CLI command, and Kiro remediation spec generator.
- `src/lib/presets/`: Instant zero-latency multi-file sample repositories analyzed live by `analyzeSnapshot`.
- `src/components/`: Gothic UI components (`ExorcistDashboard`, `GraveyardCanvas`, `TombstoneCard`, `ExorcismModal`, `KiroShowcaseModal`).
- `mcp-server/`: Standalone Node 24 ESM MCP server + shared engine.
- `scripts/kiro-hooks/`: Deterministic Node hook runners invoked by `.kiro/hooks/*.json`.

## CurseDetector Plugin Contract
Every file matching `src/lib/detectors/*.detector.ts` MUST export a named detector object implementing `CurseDetector`:
- `id`: unique kebab-case identifier
- `name`: human-readable name
- `curseType`: `'zombie-dep' | 'cve-curse' | 'ancient-relic' | 'ghost-file' | 'hexed-code'`
- `spookyTitle`: Gothic category label
- `defaultWeight`: numeric severity weight
- `detect(ctx)`: returns `CurseFinding[]`

Never edit `src/lib/detectors/registry.generated.ts` by hand; run `npm run hooks:sync` (or save any `*.detector.ts` file inside Kiro) to regenerate it automatically.
