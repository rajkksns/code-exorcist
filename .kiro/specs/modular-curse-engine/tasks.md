# Tasks — Modular Curse Engine

- [x] Wave 1: Define core snapshot, finding, and exorcism types in `src/lib/types.ts`
- [x] Wave 1: Implement recursive Babel AST walker in `src/lib/ast/walk.ts`
- [x] Wave 2: Implement cross-file module graph builder in `src/lib/ast/module-graph.ts`
- [x] Wave 2: Implement 5 pluggable detectors (`*.detector.ts`) in `src/lib/detectors/`
- [x] Wave 3: Run `hooks:sync` to generate `registry.generated.ts` and `docs/DETECTORS.md`
- [x] Wave 3: Build GitHub/OSV/npm fetcher and `analyzeSnapshot` orchestrator
- [x] Wave 4: Implement unified `.patch` and Kiro spec generator in `src/lib/exorcist/patch-generator.ts`
- [x] Wave 4: Verify all detectors and diff outputs with Vitest
