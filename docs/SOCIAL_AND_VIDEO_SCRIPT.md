# Social Blitz Post & Demo Video Script (Kiroween 2026)

## 1. Social Blitz Post (Must START with `#KiroweenHackathon26`)

> Copy and post on X / LinkedIn / Instagram, then paste the public post URL into your Devpost submission form:

```text
#KiroweenHackathon26 How many "temporary" npm packages from 2 years ago are still haunting your package.json right now?

Every developer runs npm audit, sees a wall of gray terminal text, and closes the tab. So I built Code Exorcist to make repo cleanup impossible to ignore.

Paste any GitHub repo and it maps your technical debt as an interactive Gothic graveyard:
• Tombstone height = unpacked KB bundle bloat
• Corner cobwebs = months since the last npm release
• Crimson runes = live CVEs pulled from OSV.dev
• Ghost cards = orphan files & unused exports via Babel AST

Click "Perform Exorcism" and it generates a ready-to-apply Git .patch, clean npm uninstall/upgrade commands, and a structured remediation spec.

My favorite thing about building this in Kiro is how the /.kiro folder keeps specs, steering rules, and event hooks versioned right inside the repo.

It completely changed how I approached development: by putting Next.js AST allowlists into .kiro/steering, I killed framework false positives permanently, and PostFileSave hooks in .kiro/hooks auto-wired every new detector into the code, docs, and Vitest suite on save. It even ships with a standalone stdio MCP server so Kiro can scan and exorcise a local workspace straight from chat.

What is the oldest deprecated package you have ever found hiding in a production codebase?

Open-source repo: https://github.com/rajkksns/code-exorcist

#Kiro #TypeScript #NextJS #OpenSource #WebDev #SoftwareEngineering #MCP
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
