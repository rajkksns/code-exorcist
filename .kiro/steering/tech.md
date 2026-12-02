---
inclusion: always
---

# Code Exorcist — Technical Architecture Steering

## Core Stack
- **Framework**: Next.js 15 (App Router) + React 19 + TypeScript (`strict: true`).
- **Styling**: Tailwind CSS v3.4 (`postcss` + `autoprefixer`) with a custom Gothic obsidian/parchment palette and CSS system font fallbacks (never depend on build-time external font downloads).
- **AST Engine**: `@babel/parser` with a custom recursive AST walker (`src/lib/ast/walk.ts`). Do NOT use `@babel/traverse` so CJS/ESM bundling stays clean across Next.js and Node 24.
- **MCP Server**: Standalone pure Node ESM (`mcp-server/index.mjs`) using `@modelcontextprotocol/sdk` and `zod` over stdio.
- **Testing**: Vitest (`tests/**/*.test.ts`).

## Engineering Principles
1. **Deterministic First**: All dependency, export, staleness, secret, and CVE findings must originate from deterministic AST parsing, module graph analysis, `registry.npmjs.org`, and `api.osv.dev`—never fabricated findings.
2. **Graceful Network Resilience**: External HTTP calls (`api.github.com`, `raw.githubusercontent.com`, `registry.npmjs.org`, `api.osv.dev`) must use `AbortSignal.timeout` and fall back gracefully on rate limits or offline conditions.
3. **Zero External Audio Assets**: Ambient cathedral drone, scan chimes, and exorcism chords must be synthesized client-side using Web Audio API (`src/lib/audio/cathedral-synth.ts`), muted by default.
4. **Cross-Platform Path Hygiene**: Always normalize filesystem and virtual repo paths to POSIX forward slashes (`p.replace(/\\/g, "/")`) before AST module resolution, hook registration, or unified diff generation.
