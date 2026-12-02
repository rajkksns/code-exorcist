# Design — Catacomb Lantern UI

```mermaid
stateDiagram-v2
    [*] --> PresetLoaded: Initial mount (legacy-saas)
    PresetLoaded --> Scanning: Submit GitHub URL / Upload / Preset
    Scanning --> GraveyardRendered: ScanReport + Snapshot
    GraveyardRendered --> InspectingTombstone: Click tombstone node
    GraveyardRendered --> Exorcising: Perform Exorcism (N selected)
    Exorcising --> RitualComplete: Show .patch + CLI + Kiro Spec
    RitualComplete --> GraveyardRendered: Dismiss or rescan
```

## Component Breakdown
- `ExorcistDashboard.tsx`: Top-level state, mode toggles (`Catacomb Lantern` vs `Engineer`, `Web Audio`, `Kiro Showcase`), Summoning Altar, and HUD metrics.
- `GraveyardCanvas.tsx`: Mist layer, cursor `--lantern-x` / `--lantern-y` radial mask, Grid vs. Dependency Crypt Graph view toggle, and tombstone filtering.
- `TombstoneCard.tsx`: Custom SVG tombstone silhouette, cobweb density overlay (`0–3`), CVE rune pills, and selection checkbox.
- `ExorcismModal.tsx`: Score delta banner + 3-tab output (`Unified .patch`, `Terminal Ritual`, `.kiro Spec`).
- `KiroShowcaseModal.tsx`: Interactive inspection of `/.kiro` specs, steering, hooks, and MCP integration.
