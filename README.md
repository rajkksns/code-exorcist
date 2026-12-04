# Code Exorcist

![Code Exorcist Cover Banner](./public/cover.png)

**Live Demo:** https://code-exorcist-mci1.vercel.app

Built for **Kiroween 2026** (Costume Contest track, plus the MCP server).

Dependency audits usually end up as gray CLI tables that nobody opens twice. For Kiroween, I wanted to see what happens when dead code, unused npm packages, and security advisories show up as a Gothic graveyard where every visual cue actually maps to static analysis data.

You open a repo, walk around with a cursor lantern, inspect the tombstones, and export a working unified `.patch` or Kiro spec to clean things up.

## How it works

You can try it three ways without signing in or adding API keys:

1. **Preset repos** (`acmecorp/legacy-saas-dashboard`, `shadowlabs/webhook-crypt-api`, `cleanstack/sanctified-edge-app`) that run live through the AST analyzer.
2. **Public GitHub URL**: fetches the git tree via `api.github.com` and pulls source files from `raw.githubusercontent.com` so unauthenticated scans do not burn through the REST API rate limit.
3. **Paste manifest**: drop in a `package.json` and a TypeScript/JavaScript snippet directly.

Behind the scenes, five detectors run against the parsed AST and package metadata:

- `zombie-deps`: flags runtime `dependencies` that are never imported in source files, `package.json` scripts, or config files, while skipping framework packages like `next`, `react`, `tailwindcss`, `typescript`, and `@types/*`.
- `cve-curses`: batches package versions to `https://api.osv.dev/v1/querybatch` (with local fallback signatures for common vulnerable ranges like `lodash < 4.17.21`) and links crimson badges directly to `osv.dev`.
- `ancient-relics`: checks `registry.npmjs.org` for deprecation messages, months since the last publish, and legacy libraries (`moment`, `request`, `uuid`, `left-pad`).
- `ghost-files`: builds a cross-file import/export graph to find orphan modules (excluding Next.js entrypoints like `page.tsx`, `layout.tsx`, and `route.ts`) plus unused named exports.
- `hexed-patterns`: catches circular module imports, stray `debugger;` lines, and hardcoded key patterns.

In **Catacomb Lantern Mode**, tombstone height scales with unpacked KB weight and SVG cobwebs thicken based on how many months a package has gone unmaintained. If you just want a flat view for triage, click **Engineer Mode** in the top bar. There is also an optional Web Audio synthesizer (`src/lib/audio/cathedral-synth.ts`) for ambient organ chords and scan chimes, muted by default.

Selecting findings and clicking **Perform Exorcism** generates:
- A downloadable unified `exorcism.patch` with computed diff hunk line counts (`@@ -a,b +c,d @@`)
- Copy-ready `npm uninstall`, `npm install`, and `git rm` commands
- An EARS-syntax Kiro remediation spec

## Architecture and `/.kiro` setup

```mermaid
flowchart LR
    Kiro[/.kiro Ecosystem] -->|steering + EARS specs| App[Code Exorcist Next.js App]
    Hook[PostFileSave Hook: auto-register-detector] -->|sync-detectors.mjs| Reg[registry.generated.ts + DETECTORS.md]
    App --> AST[Babel AST + Module Graph]
    App --> OSV[OSV.dev + npm Registry]
    AST & OSV --> Reg
    Reg --> Patch[Unified .patch + Kiro Spec]
    KiroIDE[Kiro IDE] <-->|stdio MCP| MCP[mcp-server/index.mjs]
```

I kept the `/.kiro` setup tightly coupled to the codebase:

- `.kiro/specs/`: requirements (EARS syntax), Mermaid designs, and task lists across `modular-curse-engine`, `catacomb-lantern-ui`, and `exorcist-mcp-and-hooks`.
- `.kiro/steering/`: `product.md`, `tech.md`, `structure.md`, and `ast-and-patch-safety.md` (which keeps Babel AST parsing safe and prevents Next.js framework false positives).
- `.kiro/hooks/`: `v1` JSON hooks (`auto-register-detector.json`, `detector-regression-check.json`, `kiroween-submission-guard.json`). Saving any `*.detector.ts` file runs `scripts/kiro-hooks/sync-detectors.mjs` to regenerate `src/lib/detectors/registry.generated.ts` and `docs/DETECTORS.md`.
- `.kiro/settings/mcp.json`: registers the standalone Node 24 ESM MCP server at `mcp-server/index.mjs` (`list_curse_detectors`, `scan_local_workspace`, `exorcise_workspace_patch`, `generate_kiro_remediation_spec`).

## Running locally

```bash
npm install
npm run hooks:sync      # Rebuild detector registry and docs/DETECTORS.md
npm run hooks:verify    # Check LICENSE, .gitignore, steering, specs, hooks, and MCP config
npm run test:run        # Run unit tests + stdio MCP integration test
npm run typecheck       # Run tsc --noEmit
npm run build           # Production Next.js build
npm run dev             # Open http://localhost:3000
```

If you open this directory in **Kiro**, `.kiro/settings/mcp.json` connects the `code-exorcist` MCP server automatically so you can run `scan_local_workspace` from chat.

## License

MIT License. See [LICENSE](./LICENSE).
