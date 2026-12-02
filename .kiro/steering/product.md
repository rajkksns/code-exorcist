---
inclusion: always
---

# Code Exorcist — Product & Visual Steering

## Mission
Code Exorcist transforms dead code, unused "zombie" dependencies, stale abandoned packages, and CVE security curses into an interactive Gothic graveyard—and exorcises them into clean, deterministic unified `.patch` diffs and Kiro remediation specs with one click.

## Target Audience
- Developers auditing bloated TypeScript/JavaScript repositories.
- Engineering teams preparing repositories for production or security reviews.
- Kiro IDE users wanting automated dead-code & dependency hygiene inside their editor via MCP.

## Haunting Score Formula (0–100)
- `critical` finding: `+18` points
- `high` finding: `+12` points
- `medium` finding: `+6` points
- `low` finding: `+3` points
- Clamped to `[0, 100]`.
- Tier labels:
  - `0–14`: `Sanctified`
  - `15–34`: `Uneasy`
  - `35–59`: `Haunted`
  - `60–79`: `Cursed`
  - `80–100`: `Possessed`

## Visual Encoding Rules (Costume Contest Alignment)
Every Gothic visual element must map directly to real engineering metrics—never decorative clutter alone:
1. **Tombstone Height / Scale**: Proportional to `estimatedKb` bundle weight or file size.
2. **Cobweb Density (`cobwebLevel` 0–3)**: Maps to `monthsStale` since last npm publish (`0` = fresh, `1` = 12–24m, `2` = 24–48m, `3` = 48m+ or deprecated).
3. **Crimson Runes**: Pulsing red badges tied to real `OSV.dev` CVE identifiers with external advisory links.
4. **Spectral Ghosts**: Translucent emerald/violet markers for unreferenced files (`Phantom File`) and unused exports (`Dead Export`).
5. **Dual Mode UX**: Users must always be able to toggle freely between **Catacomb Lantern Mode** (cursor-tracked lantern spotlight + subtle drifting mist) and **Engineer Mode** (high-contrast flat diagnostic view).
