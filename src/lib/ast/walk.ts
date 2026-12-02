export interface AstNodeLike {
  type?: string;
  [key: string]: unknown;
}

const SKIP_KEYS = new Set(["loc", "start", "end", "extra", "leadingComments", "trailingComments", "innerComments"]);

/**
 * Recursively walks any Babel AST node in pre-order without requiring @babel/traverse.
 */
export function walkAst(node: unknown, visit: (n: AstNodeLike) => void): void {
  if (!node || typeof node !== "object") return;

  if (Array.isArray(node)) {
    for (const item of node) {
      walkAst(item, visit);
    }
    return;
  }

  const record = node as AstNodeLike;
  if (typeof record.type === "string") {
    visit(record);
  }

  for (const key of Object.keys(record)) {
    if (SKIP_KEYS.has(key)) continue;
    const child = record[key];
    if (child && typeof child === "object") {
      walkAst(child, visit);
    }
  }
}
