import path from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { describe, expect, it } from "vitest";

describe("Code Exorcist MCP Server (stdio)", () => {
  it("lists 5 detectors and scans the code-exorcist workspace itself cleanly", async () => {
    const repoRoot = path.resolve(__dirname, "..");
    const transport = new StdioClientTransport({
      command: "node",
      args: [path.join(repoRoot, "mcp-server", "index.mjs")],
      cwd: repoRoot,
    });

    const client = new Client({
      name: "code-exorcist-test-client",
      version: "1.0.0",
    });

    await client.connect(transport);
    try {
      const toolsResp = await client.listTools();
      const toolNames = toolsResp.tools.map((t) => t.name);
      expect(toolNames).toContain("list_curse_detectors");
      expect(toolNames).toContain("scan_local_workspace");
      expect(toolNames).toContain("exorcise_workspace_patch");
      expect(toolNames).toContain("generate_kiro_remediation_spec");

      const detCall = await client.callTool({
        name: "list_curse_detectors",
        arguments: {},
      });
      const detText = (detCall.content as Array<{ type: string; text: string }>)[0]?.text || "{}";
      const detParsed = JSON.parse(detText) as { count: number };
      expect(detParsed.count).toBe(5);

      const scanCall = await client.callTool({
        name: "scan_local_workspace",
        arguments: { workspacePath: repoRoot, checkLiveOsv: false },
      });
      const scanText = (scanCall.content as Array<{ type: string; text: string }>)[0]?.text || "{}";
      const scanParsed = JSON.parse(scanText) as {
        repoName: string;
        scannedFilesCount: number;
        hauntingScore: number;
        tierLabel: string;
        findings: unknown[];
      };

      expect(scanParsed.repoName).toBe("code-exorcist");
      expect(scanParsed.scannedFilesCount).toBeGreaterThan(5);
      expect(scanParsed.hauntingScore).toBeLessThanOrEqual(14);
      expect(scanParsed.tierLabel).toBe("Sanctified");
    } finally {
      await client.close();
    }
  }, 20000);
});
