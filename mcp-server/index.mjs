import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import {
  buildKiroRemediationSpec,
  buildWorkspaceExorcismPatch,
  listCurseDetectors,
  scanLocalWorkspace,
} from "./engine.mjs";

const server = new McpServer({
  name: "code-exorcist",
  version: "1.0.0",
});

server.registerTool(
  "list_curse_detectors",
  {
    description: "Lists all registered Code Exorcist AST and dependency Curse Detectors.",
    inputSchema: {},
  },
  async () => {
    const detectors = listCurseDetectors();
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({ count: detectors.length, detectors }, null, 2),
        },
      ],
    };
  }
);

server.registerTool(
  "scan_local_workspace",
  {
    description:
      "Scans a local repository workspace using @babel/parser AST analysis, dependency checks, and optional OSV.dev vulnerability lookup.",
    inputSchema: {
      workspacePath: z
        .string()
        .optional()
        .describe("Absolute or relative workspace directory path (defaults to current working directory)."),
      checkLiveOsv: z
        .boolean()
        .optional()
        .describe("Whether to query live OSV.dev advisories over HTTPS (defaults to false)."),
    },
  },
  async ({ workspacePath, checkLiveOsv }) => {
    const report = await scanLocalWorkspace(workspacePath || process.cwd(), Boolean(checkLiveOsv));
    const { packageJson: _pkg, packageJsonRaw: _raw, ...cleanReport } = report;
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(cleanReport, null, 2),
        },
      ],
    };
  }
);

server.registerTool(
  "exorcise_workspace_patch",
  {
    description:
      "Generates cleanup commands and a remediation summary patch for findings detected in a local workspace.",
    inputSchema: {
      workspacePath: z.string().optional(),
      curseTypes: z
        .array(z.enum(["zombie-dep", "cve-curse", "ancient-relic", "ghost-file", "hexed-code"]))
        .optional(),
    },
  },
  async ({ workspacePath, curseTypes }) => {
    const scanResult = await scanLocalWorkspace(workspacePath || process.cwd(), false);
    const patchPlan = buildWorkspaceExorcismPatch(scanResult, curseTypes);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(patchPlan, null, 2),
        },
      ],
    };
  }
);

server.registerTool(
  "generate_kiro_remediation_spec",
  {
    description:
      "Generates an EARS-syntax Kiro remediation specification (requirements + tasks) for the workspace.",
    inputSchema: {
      workspacePath: z.string().optional(),
    },
  },
  async ({ workspacePath }) => {
    const scanResult = await scanLocalWorkspace(workspacePath || process.cwd(), false);
    const markdown = buildKiroRemediationSpec(scanResult);
    return {
      content: [
        {
          type: "text",
          text: markdown,
        },
      ],
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("Code Exorcist MCP Server fatal error:", err);
  process.exit(1);
});
