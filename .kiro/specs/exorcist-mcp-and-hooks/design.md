# Design — Exorcist MCP & Self-Wiring Hooks

```mermaid
flowchart TD
    Dev[Developer saves *.detector.ts] --> Hook1[PostFileSave Hook: auto-register-detector]
    Hook1 --> Sync[scripts/kiro-hooks/sync-detectors.mjs]
    Sync --> Reg[src/lib/detectors/registry.generated.ts]
    Sync --> Docs[docs/DETECTORS.md]
    Dev --> Hook2[PostFileSave Hook: detector-regression-check]
    Hook2 --> Vitest[npm run test:run]
    KiroIDE[Kiro IDE Agent] <-->|stdio JSON-RPC| MCP[mcp-server/index.mjs]
    MCP --> Engine[mcp-server/engine.mjs]
```
