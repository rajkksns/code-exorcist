# How I Built a Self-Wiring Gothic Dead-Code Reaper With Kiro (Kiroween 2026)

*Written as part of **Kiroween 2026**.*

Most dependency audit tools feel like tax paperwork: long gray tables of CVE IDs and bundle kilobytes that sit unread in CI logs. For **Kiroween 2026**, I wanted to turn repository cleanup into an atmospheric, unforgettable experience—without sacrificing deterministic engineering accuracy.

That idea became **Code Exorcist** (*Costume Contest* track): an interactive Gothic graveyard that analyzes any JavaScript/TypeScript repository using `@babel/parser`, `OSV.dev`, and the `npm` registry—and exorcises dead code, zombie packages, and security vulnerabilities into a clean unified `.patch` and Kiro Spec in one click.

---

## 1. Making the Spooky UI Mean Something
Instead of pasting Halloween clip art onto a generic dashboard, every visual detail in **Catacomb Lantern Mode** encodes real data:
- **Tombstone Scale** = Estimated unpacked KB weight
- **SVG Cobweb Density (Levels 0–3)** = Months since the last npm maintainer release or deprecation status
- **Pulsing Crimson Runes** = Real security advisories fetched from `https://api.osv.dev/v1/querybatch`, linked directly to `osv.dev`
- **Spectral Ghosts** = Orphan modules (`0` incoming imports) and unused named exports found in the AST module graph

And for quick day-to-day triage, one click switches between **Catacomb Lantern Mode** (cursor-tracked amber lantern spotlight + drifting mist + optional Web Audio cathedral organ) and **Engineer Mode**.

---

## 2. How `/.kiro` Turned Into Our Architecture Engine
Instead of using AI via ad-hoc chat prompts, we structured Code Exorcist around Kiro's four pillars inside `/.kiro/`:

1. **Spec-Driven Development (`.kiro/specs/`):**
   We authored EARS-syntax `requirements.md`, Mermaid `design.md`, and wave-ordered `tasks.md` specs for the curse engine, the lantern UI, and the MCP server before implementing features.
2. **Anti-Hallucination Steering (`.kiro/steering/`):**
   Static AST analyzers have classic failure modes: crashing on modern TypeScript/JSX syntax, flagging `next` or `tailwindcss` as "unused" because they aren't imported via ES imports, or flagging `src/app/page.tsx` as an "orphan file." Encoding those exact allowlists inside `.kiro/steering/ast-and-patch-safety.md` prevented regressions across the entire build.
3. **Self-Wiring Agent Hooks (`.kiro/hooks/`):**
   Whenever a new `*.detector.ts` plugin is created or saved, `.kiro/hooks/auto-register-detector.json` runs `scripts/kiro-hooks/sync-detectors.mjs`, automatically regenerating `src/lib/detectors/registry.generated.ts` and `docs/DETECTORS.md`. A second hook runs Vitest regressions, and a third hook verifies Kiroween submission compliance (`LICENSE`, `.gitignore` not ignoring `.kiro`, valid JSON/frontmatter).
4. **Native MCP Integration (`.kiro/settings/mcp.json`):**
   We bundled a standalone pure-ESM MCP server (`mcp-server/index.mjs`) exposing `list_curse_detectors`, `scan_local_workspace`, `exorcise_workspace_patch`, and `generate_kiro_remediation_spec` directly inside Kiro IDE.

---

## 3. Dogfooding the Exorcist on Itself
We wired an integration test using `@modelcontextprotocol/sdk`'s `StdioClientTransport` that spawns our MCP server and runs `scan_local_workspace` directly on the `code-exorcist` repository—verifying that Code Exorcist itself earns a **Sanctified** score.

Building for **Kiroween 2026** showed how much faster—and cleaner—AI-assisted development becomes when specs, steering rules, hooks, and MCP live right inside the repository alongside the code.
