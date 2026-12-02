# Devpost Submission Copy (Code Exorcist, Kiroween 2026)

## Project Title
`Code Exorcist`

## Tagline (Elevator Pitch)
`A Gothic graveyard that visualizes dead code, unused npm packages, and OSV.dev CVEs, then exports a clean .patch and Kiro spec.`

## Primary Category
- **Costume Contest**

## Bonus Prizes Checklist
- [x] **Bonus Blog Prize** (publish `docs/BONUS_BLOG_POST.md` on Dev.to / Hashnode / Medium and paste the URL in Devpost)
- [x] **Social Blitz Prize** (post `docs/SOCIAL_AND_VIDEO_SCRIPT.md` starting with `#KiroweenHackathon26` and paste the URL in Devpost)
- [ ] **Best Student Project** *(check if registering with a verified student status / `.ac.in` university email)*
- [ ] **Best Ghost of Kiroween Past** *(check only if you registered in Kiroween 2025)*

## Built With Tags
`kiro`, `nextjs`, `typescript`, `tailwindcss`, `babel`, `mcp`, `osv`, `vitest`, `web-audio-api`

---

## Inspiration
Every older JS or TS repo accumulates junk over time: dependencies nobody imports anymore, deprecated libraries from five years ago, orphan components, and unpatched CVEs. Plain CLI audit logs are easy to tune out. Since Kiroween's Costume Contest rewards dark, cohesive UIs where the theme actually fits the function, I built Code Exorcist to turn repo cleanup into an interactive Gothic graveyard where visual cues represent real static analysis numbers.

## What it does
- **Three ways to scan:** Open one of three preset repos immediately, paste any public GitHub URL, or paste a `package.json` and code snippet directly.
- **Five AST and registry detectors:**
  - **Zombie Dependencies:** Parses ES/CJS imports with `@babel/parser` to find unused runtime packages while respecting implicit framework dependencies (`next`, `react`, `tailwindcss`, `typescript`, `@types/*`).
  - **CVE Blood Curses:** Sends dependency versions in one batch to `https://api.osv.dev/v1/querybatch` and links glowing crimson badges directly to `osv.dev` advisories.
  - **Ancient Relics:** Pulls `registry.npmjs.org` metadata to check deprecation notices, months since the last release (rendered as SVG cobwebs), and unpacked KB size (scaling tombstone height).
  - **Ghost Files and Dead Exports:** Traces relative and `@/` imports across the repo to catch unreferenced files and unused named exports.
  - **Hexed Patterns:** Detects circular import cycles, stray `debugger;` statements, and hardcoded key patterns.
- **Dual UI modes + Web Audio:** Switch between **Catacomb Lantern Mode** (cursor spotlight and drifting mist) and **Engineer Mode**, toggle to an SVG **Crypt Graph** of file-to-package edges, and optionally turn on synthesized Web Audio organ/chime cues.
- **One-click Exorcism:** Generates a unified `exorcism.patch` with valid hunk headers, `npm uninstall` / `npm install` / `git rm` commands, and an EARS-format Kiro remediation spec. On the `acmecorp/legacy-saas-dashboard` preset, it detects 14 findings (score `100`) and drops the score to `0` after cleanup.
- **Standalone Kiro MCP server:** Ships `mcp-server/index.mjs` so you can run workspace scans and generate cleanup patches directly inside Kiro IDE.

## How I built it (and how I used Kiro)
I wanted `/.kiro` to act as actual project infrastructure rather than a folder of throwaway notes:
1. **Specs (`.kiro/specs/`):** Wrote `requirements.md` (EARS syntax), Mermaid `design.md`, and wave-ordered `tasks.md` for three parts of the project: `modular-curse-engine`, `catacomb-lantern-ui`, and `exorcist-mcp-and-hooks`.
2. **Steering (`.kiro/steering/`):** Added `product.md`, `tech.md`, `structure.md`, and a file-matched `ast-and-patch-safety.md` rule file. That file-matched rule stopped the most annoying regressions, like flagging Next.js App Router files (`page.tsx`, `layout.tsx`, `route.ts`) as orphans or flagging `tailwindcss` as an unused dependency.
3. **Hooks (`.kiro/hooks/`):** Added three `v1` hooks. Whenever a `*.detector.ts` plugin is created or saved, `scripts/kiro-hooks/sync-detectors.mjs` automatically updates `src/lib/detectors/registry.generated.ts` and `docs/DETECTORS.md`. Other hooks run `npm run test:run` and verify Kiroween compliance (`LICENSE` present, `.gitignore` not excluding `/.kiro`).
4. **MCP (`.kiro/settings/mcp.json`):** Wired a pure-ESM stdio server (`mcp-server/index.mjs`) exposing four Zod-validated tools.

## Challenges I ran into
- `@babel/traverse` often runs into CJS/ESM `.default` interop issues when bundled inside Next.js App Router and Node ESM, so I wrote a small recursive AST walker (`src/lib/ast/walk.ts`) directly over `@babel/parser` output.
- Fetching 35+ files over the GitHub REST API burns through the unauthenticated 60 req/hr limit almost immediately. I solved this by making one tree call to `api.github.com` and pulling raw file contents from `raw.githubusercontent.com`.
- Computing accurate `@@ -oldStart,oldCount +newStart,newCount @@` line counts in unified `.patch` diffs when modifying `package.json` and deleting orphan files cleanly (`+++ /dev/null`).

## Accomplishments I am proud of
- Every spooky element in the UI (tombstone height, cobweb density, crimson CVE runes, ghost cards) corresponds to real numbers from Babel AST, npm, or OSV.dev.
- Dogfooding the MCP server in Vitest via `StdioClientTransport` against the `code-exorcist` repo itself passes all 5 tests and returns a **Sanctified (0/100)** score.

## What's next for Code Exorcist
- A GitHub App webhook that runs Code Exorcist on pull requests and posts a ready-to-apply `exorcism.patch` whenever new unused packages or vulnerabilities sneak in.
