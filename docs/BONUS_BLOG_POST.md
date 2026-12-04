# Building a Self-Wiring Gothic Dead-Code Reaper With Kiro (Kiroween 2026)

*Written as part of Kiroween 2026.*

Most dependency scanners print a wall of gray text in a CI log that nobody reads until something breaks in production. For **Kiroween 2026**, I wanted to turn that chore into something visual and fun to poke around in, while still producing real, deterministic cleanup patches you could actually apply to a repo.

That project is **Code Exorcist**, built for the Costume Contest track. It parses JavaScript and TypeScript repositories with `@babel/parser`, queries `OSV.dev` and the npm registry, and renders what it finds as a candlelit graveyard. Clicking **Perform Exorcism** outputs a valid unified Git `.patch`, terminal commands, and an EARS-syntax Kiro remediation spec.

---

## Making the Halloween theme carry real data

The biggest trap in a Costume Contest build is slapping spooky CSS on top of fake numbers. I set a strict rule early on: every visual detail on a tombstone had to encode a real metric from the scanner.

- **Tombstone height:** scales with the unpacked KB weight of a dependency or file size.
- **Corner cobwebs (levels 0 to 3):** thicken based on how many months have passed since the package's last npm publish (or whether it is deprecated).
- **Crimson runes:** appear only when `https://api.osv.dev/v1/querybatch` or known CVE version checks match an advisory, with direct links to `osv.dev`.
- **Ghost cards:** trace the AST import graph to catch files with zero incoming imports and exported symbols nothing imports.

When you want to inspect details quickly without the cursor lantern spotlight and drifting mist, a single toggle in the header switches to **Engineer Mode**. I also built a tiny zero-asset Web Audio synthesizer (`src/lib/audio/cathedral-synth.ts`) for an optional organ drone and scan chime, muted by default.

---

## Three bugs that shaped the engine

1. **Dodging `@babel/traverse` bundling headaches:** `@babel/traverse` frequently throws CJS/ESM `.default` interop errors inside Next.js App Router and Node 24 ESM. Replacing it with a 30-line recursive pre-order walker (`src/lib/ast/walk.ts`) over `@babel/parser` (`errorRecovery: true`) worked cleanly in both the Next.js server and the standalone MCP server.
2. **Surviving GitHub's 60 req/hr limit:** Fetching 35+ files via `api.github.com/contents` eats an unauthenticated rate limit in two scans. Fetching the git tree once from `api.github.com` and pulling file text from `raw.githubusercontent.com` kept live repo scanning fast without requiring a token.
3. **Eliminating noisy false positives:** Early runs flagged `next`, `tailwindcss`, and `src/app/page.tsx` as dead or unused because frameworks invoke them implicitly. Documenting the exact framework allowlists and Next.js App Router entrypoints inside `.kiro/steering/ast-and-patch-safety.md` fixed those false positives across all detectors.

---

## Turning `/.kiro` into real repo plumbing

Looking at last year's top Kiroween projects, the cleanest pattern was using `/.kiro` to automate boring glue work:

- **Specs (`.kiro/specs/`):** I split the project into three specs (`modular-curse-engine`, `catacomb-lantern-ui`, `exorcist-mcp-and-hooks`) with EARS requirements, Mermaid diagrams, and wave-ordered tasks.
- **Self-wiring hooks (`.kiro/hooks/`):** Saving any `src/lib/detectors/*.detector.ts` file fires `scripts/kiro-hooks/sync-detectors.mjs`, which scans the detector exports, regenerates `src/lib/detectors/registry.generated.ts`, and updates `docs/DETECTORS.md`. Another hook runs `npm run test:run`, and a third verifies that `LICENSE` exists and `.gitignore` never accidentally ignores `/.kiro`.
- **Standalone MCP server (`.kiro/settings/mcp.json`):** `mcp-server/index.mjs` runs on pure Node 24 ESM over stdio with four tools (`list_curse_detectors`, `scan_local_workspace`, `exorcise_workspace_patch`, `generate_kiro_remediation_spec`).

---

## Dogfooding the scanner on itself

Before wrapping up, I wrote a Vitest integration test (`tests/mcp-server.test.ts`) using `@modelcontextprotocol/sdk`'s `StdioClientTransport` that spawns `mcp-server/index.mjs` and runs `scan_local_workspace` directly on the `code-exorcist` repository. All 5 tests pass, and `code-exorcist` scores `0/100` (**Sanctified**).

Participating in **Kiroween 2026** was a great excuse to combine AST tooling, OSV security lookups, and Kiro's hook/MCP workflow into a tool I actually plan to keep using on my own projects.

- **Live App:** https://code-exorcist-mci1.vercel.app
- **Demo Video (1m 54s):** https://youtu.be/SUyzi-653o8
- **GitHub Repository (MIT):** https://github.com/rajkksns/code-exorcist
