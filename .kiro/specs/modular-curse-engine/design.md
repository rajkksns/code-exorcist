# Design — Modular Curse Engine

```mermaid
flowchart LR
    A[RepositorySnapshot] --> B[Babel AST Walker]
    B --> C[Module Graph + Import/Export Maps]
    A --> D[OSV.dev + npm Registry Intel]
    C --> E[registry.generated.ts]
    D --> E
    E --> F1[zombie-deps]
    E --> F2[cve-curses]
    E --> F3[ancient-relics]
    E --> F4[ghost-files]
    E --> F5[hexed-patterns]
    F1 & F2 & F3 & F4 & F5 --> G[Haunting Score + ScanReport]
    G --> H[patch-generator.ts]
    H --> I[exorcism.patch + CLI + Kiro Spec]
```

## Key Interfaces
- `CurseDetector`: stateless detector plugin with metadata (`id`, `name`, `curseType`, `spookyTitle`, `defaultWeight`) and `detect(ctx): CurseFinding[]`.
- `buildModuleGraph(files)`: single-pass AST extraction returning `importedPackages`, `incomingImports`, `outgoingEdges`, `exportedSymbols`, `importedSymbols`, `debuggerLines`, `secretHits`, and `cycles`.
- `generateExorcismPlan(snapshot, findings, selectedIds)`: applies non-destructive in-memory transforms to `package.json`, source files, and deleted file paths, then computes unified diff hunks.
