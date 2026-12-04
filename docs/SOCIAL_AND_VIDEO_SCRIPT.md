# Social Blitz Post & Demo Video Script (Kiroween 2026)

## 1. Social Blitz Post (Must START with `#KiroweenHackathon26`)

> Copy and post on X / LinkedIn / Instagram, then paste the public post URL into your Devpost submission form:

```text
#KiroweenHackathon26 Most "temporary" npm packages outlive the engineers who installed them. How haunted is your package.json right now?

Everyone runs npm audit, sees 80 lines of gray terminal warnings, and ignores them until prod breaks. So for Kiroween 2026, I built Code Exorcist: an interactive Gothic graveyard that turns dead code, zombie dependencies, and live CVEs into something you can actually see and fix in one click.

Drop in any GitHub repo and every visual cue maps to real static analysis:
• Tombstone height = unpacked KB bundle weight
• Corner cobwebs = months since the last npm release
• Crimson runes = live advisories from OSV.dev
• Ghost cards = orphan files & dead exports via Babel AST

Hit "Perform Exorcism" and it hands you a ready-to-apply Git .patch, conflict-free npm commands, and an EARS-syntax Kiro remediation spec.

My favorite thing about Kiro is how the /.kiro directory turns AI context into versioned repo infrastructure. Putting Next.js AST allowlists into .kiro/steering permanently eliminated false positives, and wiring PostFileSave hooks in .kiro/hooks meant every new detector file automatically registered itself into the codebase, docs, and Vitest suite on save. That completely changed how I approached development: I spent my time on architecture instead of repetitive glue code, and even shipped a standalone stdio MCP server so Kiro IDE can scan and exorcise workspaces directly from chat.

Try it live on your own public GitHub repo:
Live App: https://code-exorcist-mci1.vercel.app
Demo Video (1m 54s): https://youtu.be/SUyzi-653o8
GitHub Repo (MIT): https://github.com/rajkksns/code-exorcist

What is the oldest abandoned dependency you have ever uncovered in a codebase?

#Kiro #Kiroween #MCP #ModelContextProtocol #TypeScript #NextJS #React #OpenSource #WebDev #DevTools #CyberSecurity #SoftwareEngineering
```

---

## 2. Demo Video Script (Target: ~2m 20s, under the 3:00 cap)

### 0:00 to 0:20 | Opening Hook
- **On screen:** Briefly show a bloated `package.json` (`lodash@4.17.15`, `moment`, `request`, unused packages), then switch to **Code Exorcist** in **Catacomb Lantern Mode**.
- **Voiceover:** *"Every older JS repo collects dead code, unused packages, and security warnings that sit ignored in CLI logs. For Kiroween 2026, I built Code Exorcist, a Gothic graveyard visualizer that scans repos and generates real cleanup patches."*

### 0:20 to 1:10 | Graveyard & Real Analysis
- **On screen:** Sweep the cursor across the `acmecorp/legacy-saas-dashboard` preset so the lantern spotlight lights up the tombstones. Switch briefly to **Crypt Graph** view, then click the `lodash` CVE tombstone and `OldFlashWidget.tsx` to open the **Crypt Inspector**.
- **Voiceover:** *"Every visual here comes from Babel AST parsing, the npm registry, and OSV.dev. Tombstone height reflects KB weight, cobwebs grow with months since the last release, red runes link straight to live CVE advisories, and ghost cards trace files with zero incoming imports."*

### 1:10 to 1:45 | Live Exorcism Output
- **On screen:** Click **Perform Exorcism**, let the banish animation finish, show the score drop from `100` down to `0`, and click through the **Unified .patch**, **Terminal Ritual**, and **Export .kiro Spec** tabs.
- **Voiceover:** *"Once you pick what to clean up, clicking Perform Exorcism outputs a downloadable unified Git patch, exact npm and git commands, and an EARS-syntax Kiro remediation spec."*

### 1:45 to 2:20 | Inside `/.kiro` & Kiro IDE MCP
- **On screen:** Switch to **Kiro IDE** with `code-exorcist` open. Show `.kiro/steering/ast-and-patch-safety.md` and `.kiro/hooks/auto-register-detector.json`, then run a Kiro chat prompt calling the `code-exorcist` MCP server (`scan_local_workspace`) and show the **Sanctified (0/100)** result.
- **Voiceover:** *"Under the hood, I used Kiro specs, steering rules to block false positives on Next.js entrypoints, self-wiring hooks that register new detectors on save, and a standalone MCP server so Kiro can scan any local repo right from the editor. Thanks for checking it out."*
