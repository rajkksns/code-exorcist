# Requirements — Modular Curse Engine

## 1. AST & Module Graph Extraction
- WHEN a repository snapshot is submitted for analysis, THE SYSTEM SHALL parse every `.js`, `.jsx`, `.ts`, `.tsx`, `.mjs`, and `.cjs` file using `@babel/parser` with `errorRecovery: true`.
- WHEN a source file contains relative imports or `@/` path aliases, THE SYSTEM SHALL resolve those edges against the repository file map using POSIX-normalized paths.
- WHEN a source file imports a subpath of an npm dependency (e.g. `lodash/debounce` or `@scope/pkg/utils`), THE SYSTEM SHALL attribute usage to the root package name (`lodash` or `@scope/pkg`).

## 2. Pluggable Curse Detectors
- WHEN analyzing a snapshot, THE SYSTEM SHALL execute all detectors registered in `src/lib/detectors/registry.generated.ts`:
  1. `zombie-deps`: unused runtime dependencies (excluding framework/config allowlist).
  2. `cve-curses`: dependencies matching known OSV.dev vulnerabilities or high-risk signatures.
  3. `ancient-relics`: deprecated, stale (`> 24` months), or bloated legacy packages.
  4. `ghost-files`: non-entrypoint orphan files and unreferenced exported symbols.
  5. `hexed-patterns`: circular dependency loops, hardcoded secret tokens, and stray `debugger` statements.
- WHEN any finding is produced, THE SYSTEM SHALL attach deterministic evidence (`target`, `estimatedKb`, `cobwebLevel`, `diagnosis`, `remediation`, `epitaph`, and structured `exorcismAction`).

## 3. Deterministic Haunting Score & Exorcism Patching
- WHEN all detectors finish, THE SYSTEM SHALL compute a deterministic `hauntingScore` (`0–100`) and tier label (`Sanctified` through `Possessed`).
- WHEN a user selects findings to exorcise, THE SYSTEM SHALL emit a valid unified git `.patch` diff, exact terminal commands, and an exportable `.kiro` remediation spec.
