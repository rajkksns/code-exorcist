---
inclusion: fileMatch
fileMatch: "src/lib/**/*.ts"
---

# AST Parsing & Unified Patch Safety Guardrails

## 1. `@babel/parser` Configuration
Always parse repository source files with:
- `sourceType: "unambiguous"`
- `errorRecovery: true`
- `plugins: ["typescript", "jsx", "decorators-legacy", "importAttributes"]`
Wrap parsing in `try/catch` so malformed user files never crash the full repository scan.

## 2. Implicit Framework Allowlist (Prevent Zombie Dependency False Positives)
Never flag a dependency as a `zombie-dep` if it matches any of:
- Core framework / runtime / toolchain implicit packages: `next`, `react`, `react-dom`, `typescript`, `@types/*`, `tailwindcss`, `postcss`, `autoprefixer`, `eslint`, `eslint-*`, `@eslint/*`, `vitest`, `vite`, `@vitejs/*`, `tsx`, `ts-node`, `prisma`, `@prisma/client`, `drizzle-kit`.
- Node built-ins (`node:*`, `fs`, `path`, `crypto`, `child_process`, etc.).
- Packages invoked directly in `package.json` `scripts` or referenced in root `*.config.*` files.

## 3. Ghost File Entrypoint Allowlist
Never flag files as `Phantom File` (`0` incoming imports) when they match Next.js / framework / tooling entrypoints:
- `page.*`, `layout.*`, `loading.*`, `error.*`, `not-found.*`, `route.*`, `middleware.*`, `instrumentation.*`
- `index.*`, `main.*`, `app.*`, `server.*`, `cli.*`
- `*.test.*`, `*.spec.*`, `*.config.*`, `*.d.ts`
- Files under `scripts/**` or `mcp-server/**`.

## 4. Unified Diff (`.patch`) Integrity
When emitting unified diffs:
- Normalize file paths with forward slashes (`--- a/path`, `+++ b/path`).
- Always compute exact hunk header line counts (`@@ -oldStart,oldCount +newStart,newCount @@`) from the actual line diff rather than hardcoding counts.
- Deleting a phantom file must emit `--- a/<path>` and `+++ /dev/null` with all original lines prefixed by `-`.
