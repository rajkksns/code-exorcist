# 🕯️ Code Exorcist — Gothic Dead-Code, Zombie Dependency & CVE Reaper

**Built for Kiroween 2026** (*Costume Contest Track + MCP Bonus*).

> *Stop staring at stale JSON audit tables. Summon your repository as an interactive Gothic graveyard where bundle bloat scales tombstones, stale packages gather cobwebs, and crimson CVE runes glow—then exorcise them into a clean unified `.patch` and Kiro Spec with one click.*

---

## ✨ Key Features
- **Instant Zero-Friction Analysis:** Pre-loaded **Haunted Preset Crypts** (`acmecorp/legacy-saas-dashboard`, `shadowlabs/webhook-crypt-api`, `cleanstack/sanctified-edge-app`) plus **Live Public GitHub URL** scanning and **Paste Manifest** mode.
- **Deterministic 5-Detector Engine (`@babel/parser` + OSV.dev + npm):**
  1. `zombie-deps`: Finds unused runtime dependencies (with framework allowlists for Next.js/React/Tailwind/TypeScript).
  2. `cve-curses`: Cross-references `api.osv.dev/v1/querybatch` and known critical CVEs.
  3. `ancient-relics`: Flags deprecated, stale (`> 24` months), or bloated legacy packages (`moment`, `request`, `left-pad`, `uuid`).
  4. `ghost-files`: Traces the AST module graph for unreferenced phantom files and dead named exports.
  5. `hexed-patterns`: Catches circular import loops, stray `debugger;` statements, and hardcoded secret tokens.
- **Dual-Mode Costume UI:** Toggle between **Catacomb Lantern Mode** (cursor-following amber lantern beam + drifting mist) and **Engineer Mode**, switch between **Graveyard Tombstones** and **AST Crypt Graph**, and toggle optional zero-asset **Web Audio cathedral organ & chimes**.
- **One-Click Exorcism Ritual:** Generates an instant **unified `exorcism.patch`**, terminal `npm uninstall`/`npm install`/`git rm` commands, and an exportable **EARS-syntax `.kiro` remediation spec**.
- **Native Kiro IDE MCP Server (`mcp-server/index.mjs`):** Exposes `list_curse_detectors`, `scan_local_workspace`, `exorcise_workspace_patch`, and `generate_kiro_remediation_spec` directly inside Kiro.

---

## 🏗️ Architecture & How `/.kiro` Powers Everything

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

- **`.kiro/steering/`**: Persistent `product.md`, `tech.md`, `structure.md`, and conditional `ast-and-patch-safety.md` rules preventing Babel traversal crashes and false-positive zombie dependency flags.
- **`.kiro/specs/`**: Complete `requirements.md` (EARS syntax), `design.md` (Mermaid), and wave-ordered `tasks.md` for `modular-curse-engine`, `catacomb-lantern-ui`, and `exorcist-mcp-and-hooks`.
- **`.kiro/hooks/`**: `v1` hooks that auto-register new `*.detector.ts` plugins, run Vitest regressions, and guard Kiroween `LICENSE` / `.gitignore` compliance.
- **`.kiro/settings/mcp.json`**: Pre-wired `code-exorcist` MCP server ready for Kiro IDE.

---

## 🚀 Local Setup & Verification

```bash
npm install
npm run hooks:sync      # Regenerates detector registry & docs/DETECTORS.md
npm run hooks:verify    # Validates LICENSE, .gitignore, steering, specs, hooks & MCP
npm run test:run        # Runs unit + stdio MCP integration tests
npm run typecheck       # TypeScript strict check
npm run build           # Production build
npm run dev             # Starts http://localhost:3000
```

### Using with Kiro IDE
Open this folder in **Kiro**—`.kiro/settings/mcp.json` automatically exposes the `code-exorcist` MCP tools so you can ask Kiro:
> *"Scan this workspace with code-exorcist and generate a remediation spec."*

---

## 📄 License
MIT License — see [LICENSE](./LICENSE).
