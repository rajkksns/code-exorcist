import { NextResponse } from "next/server";
import { getPresetSnapshot } from "@/lib/presets/sample-repos";
import { analyzeSnapshot } from "@/lib/scanner/analyze-snapshot";
import {
  fetchGitHubRepositorySnapshot,
  fetchNpmIntelBatch,
  fetchOsvBatch,
} from "@/lib/scanner/github-fetcher";
import type { PackageManifest, RepoFile, RepositorySnapshot } from "@/lib/types";

interface ScanRequestBody {
  mode?: "preset" | "github" | "upload";
  presetId?: string;
  repoUrl?: string;
  repoName?: string;
  packageJsonText?: string;
  extraFiles?: Array<{ path: string; content: string }>;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as ScanRequestBody;
    const mode = body.mode || "preset";

    if (mode === "preset") {
      const snapshot = getPresetSnapshot(body.presetId || "legacy-saas");
      const report = analyzeSnapshot(snapshot);
      return NextResponse.json({ report, snapshot });
    }

    if (mode === "github") {
      if (!body.repoUrl?.trim()) {
        return NextResponse.json(
          { error: "Please enter a public GitHub URL or owner/repo slug." },
          { status: 400 }
        );
      }
      const { snapshot, notices } = await fetchGitHubRepositorySnapshot(body.repoUrl);
      const report = analyzeSnapshot(snapshot, notices);
      return NextResponse.json({ report, snapshot });
    }

    if (mode === "upload") {
      const rawPkg = body.packageJsonText?.trim() || "";
      let parsedPkg: PackageManifest | null = null;
      if (rawPkg) {
        try {
          parsedPkg = JSON.parse(rawPkg) as PackageManifest;
        } catch {
          return NextResponse.json(
            { error: "Invalid package.json format. Please paste valid JSON." },
            { status: 400 }
          );
        }
      }

      const files: RepoFile[] = (body.extraFiles || [])
        .filter((f) => f.path.trim() && f.content.trim())
        .map((f) => ({
          path: f.path.trim(),
          content: f.content,
          sizeBytes: Buffer.byteLength(f.content, "utf8"),
        }));

      const allDeps = {
        ...(parsedPkg?.dependencies || {}),
        ...(parsedPkg?.devDependencies || {}),
      };
      const [vulnerabilities, npmIntel] = await Promise.all([
        fetchOsvBatch(allDeps),
        fetchNpmIntelBatch(Object.keys(parsedPkg?.dependencies || {})),
      ]);

      const snapshot: RepositorySnapshot = {
        repoName: body.repoName?.trim() || parsedPkg?.name || "custom/pasted-crypt",
        sourceType: "upload",
        branch: "local",
        files,
        packageJson: parsedPkg,
        packageJsonRaw: rawPkg ? rawPkg + "\n" : null,
        npmIntel,
        vulnerabilities,
        scannedAt: new Date().toISOString(),
      };

      const notices: string[] = [];
      if (files.length === 0) {
        notices.push("Scanned manifest only (no extra source files pasted).");
      }

      const report = analyzeSnapshot(snapshot, notices);
      return NextResponse.json({ report, snapshot });
    }

    return NextResponse.json({ error: `Unsupported scan mode: ${mode}` }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to summon repository scan.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
