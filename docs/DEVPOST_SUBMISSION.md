# Devpost Submission Copy — Code Exorcist (Kiroween 2026)

## Project Title
`Code Exorcist`

## Tagline (Elevator Pitch)
`An interactive Gothic graveyard that visualizes dead code, zombie dependencies, and CVE curses—and exorcises them into a clean .patch and Kiro Spec.`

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
Every developer inherits repositories haunted by forgotten `package.json` dependencies, deprecated libraries from 2019, dead exports, and unpatched CVEs. Standard CLI audits print dry tables that get ignored—so for **Kiroween 2026**, we asked: *what if code hygiene felt like walking through a candlelit Gothic graveyard where every visual detail encodes real engineering risk?*

## What It Does
- **Summon Any Crypt:** Explore 3 instant **Haunted Preset Repos**, paste any **public GitHub URL**, or drop in a `package.json` + TypeScript/JS snippet.
- **5 Pluggable AST & Security Detectors:**
  - **Zombie Dependencies:** AST-verifies unused runtime packages while respecting implicit framework packages (`next`, `react`, `tailwindcss`, `typescript`).
  - **CVE Blood Curses:** Queries `api.osv.dev/v1/querybatch` for live security advisories and renders clickable crimson runes.
  - **Ancient Relics:** Queries `registry.npmjs.org` for deprecation warnings, staleness in months (rendered as SVG cobwebs), and bundle weight (scaling tombstone height).
  - **Ghost Files & Dead Exports:** Builds a cross-file import/export graph to catch orphan modules and unused named exports.
  - **Hexed Code Patterns:** Detects circular ES module loops, stray `debugger;` statements, and hardcoded credentials.
- **One-Click Exorcism Ritual:** Generates a downloadable unified Git `exorcism.patch` with valid hunk line counts, terminal cleanup commands, and an **EARS-syntax `.kiro` remediation spec**.
- **Native Kiro IDE MCP Server:** Includes `mcp-server/index.mjs` so developers can scan and exorcise workspaces directly from Kiro chat.

## How We Built It (And How We Used Kiro)
Inspired by last year's spec-and-hook architecture, we made `/.kiro` a first-class part of the codebase:
1. **`.kiro/specs/`:** Defined EARS requirements, Mermaid architecture diagrams, and wave-ordered tasks across 3 specs (`modular-curse-engine`, `catacomb-lantern-ui`, `exorcist-mcp-and-hooks`).
2. **`.kiro/steering/`:** Created persistent rules (`product.md`, `tech.md`, `structure.md`) plus conditional `ast-and-patch-safety.md` guardrails to eliminate Babel AST traversal bugs, implicit Next.js false positives, and malformed diff hunks.
3. **`.kiro/hooks/`:** Built `v1` hooks (`auto-register-detector.json`, `detector-regression-check.json`, `kiroween-submission-guard.json`) so saving any `*.detector.ts` plugin automatically regenerates `registry.generated.ts` and `docs/DETECTORS.md`, runs Vitest, and validates `LICENSE` + `.gitignore` compliance.
4. **`.kiro/settings/mcp.json`:** Wired our standalone pure-ESM MCP server (`code-exorcist`) exposing 4 tools over stdio.

## Challenges We Ran Into
- Avoiding false positives on framework-implicit dependencies (`next`, `tailwindcss`, `@types/*`) and Next.js App Router entrypoints (`page.tsx`, `layout.tsx`, `route.ts`).
- Keeping unified diff hunk header line counts (`@@ -a,b +c,d @@`) exact across multi-line `package.json` transforms and file deletions.
- Ensuring graceful offline/rate-limit resilience when GitHub or npm endpoints throttle unauthenticated requests.

## Accomplishments That We're Proud Of
- Zero-latency interactive Gothic UI where **every** spooky element (tombstone height, cobweb density, crimson runes, lantern spotlight) encodes real deterministic data.
- Dogfooding `code-exorcist` MCP on its own repository inside Vitest (`StdioClientTransport`), achieving a **Sanctified (0/100 Haunting Score)** badge.

## What's Next for Code Exorcist
- GitHub App PR bot that opens an automated *"Exorcism Ritual"* Pull Request with the unified patch and Kiro Spec attached.
