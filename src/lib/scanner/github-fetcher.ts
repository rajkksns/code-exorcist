import type {
  NpmPackageIntel,
  OsvVulnerability,
  PackageManifest,
  RepoFile,
  RepositorySnapshot,
  Severity,
} from "@/lib/types";

export function parseGitHubSlug(input: string): { owner: string; repo: string; branch?: string } | null {
  const trimmed = input.trim().replace(/\.git$/, "").replace(/\/+$/, "");
  const shortMatch = trimmed.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
  if (shortMatch) {
    return { owner: shortMatch[1], repo: shortMatch[2] };
  }

  try {
    const url = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    if (!url.hostname.endsWith("github.com")) return null;
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;
    const branch = parts[2] === "tree" && parts[3] ? parts[3] : undefined;
    return { owner: parts[0], repo: parts[1], branch };
  } catch {
    return null;
  }
}

function cleanSemverVersion(range: string): string {
  const m = range.match(/(\d+\.\d+\.\d+)/);
  return m ? m[1] : "0.0.0";
}

export async function fetchOsvBatch(
  deps: Record<string, string>
): Promise<Record<string, OsvVulnerability[]>> {
  const entries = Object.entries(deps).filter(([, v]) => /\d+\.\d+\.\d+/.test(v));
  if (entries.length === 0) return {};

  try {
    const queries = entries.map(([name, range]) => ({
      package: { name, ecosystem: "npm" },
      version: cleanSemverVersion(range),
    }));

    const res = await fetch("https://api.osv.dev/v1/querybatch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ queries }),
      signal: AbortSignal.timeout(4500),
    });

    if (!res.ok) return {};
    const json = (await res.json()) as {
      results?: Array<{
        vulns?: Array<{
          id: string;
          summary?: string;
          database_specific?: { severity?: string };
        }>;
      }>;
    };

    const output: Record<string, OsvVulnerability[]> = {};
    (json.results || []).forEach((item, idx) => {
      const [pkgName] = entries[idx];
      const vulns = item.vulns || [];
      if (vulns.length > 0) {
        output[pkgName] = vulns.slice(0, 4).map((v) => {
          const rawSev = (v.database_specific?.severity || "HIGH").toUpperCase();
          const severity: Severity =
            rawSev === "CRITICAL"
              ? "critical"
              : rawSev === "HIGH"
                ? "high"
                : rawSev === "MODERATE" || rawSev === "MEDIUM"
                  ? "medium"
                  : "low";
          return {
            id: v.id,
            summary: v.summary || `Advisory ${v.id} affecting ${pkgName}`,
            severity,
            url: `https://osv.dev/vulnerability/${v.id}`,
          };
        });
      }
    });

    return output;
  } catch {
    return {};
  }
}

export async function fetchNpmIntelBatch(
  packageNames: string[]
): Promise<Record<string, NpmPackageIntel>> {
  const capped = packageNames.slice(0, 22);
  const intelMap: Record<string, NpmPackageIntel> = {};

  await Promise.allSettled(
    capped.map(async (pkg) => {
      const res = await fetch(`https://registry.npmjs.org/${encodeURIComponent(pkg)}`, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(3500),
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        "dist-tags"?: { latest?: string };
        time?: Record<string, string>;
        versions?: Record<
          string,
          { deprecated?: string; dist?: { unpackedSize?: number } }
        >;
      };

      const latest = data["dist-tags"]?.latest;
      const latestIso = (latest && data.time?.[latest]) || data.time?.modified;
      const latestMeta = latest ? data.versions?.[latest] : undefined;
      const monthsStale = latestIso
        ? Math.max(
            0,
            Math.round((Date.now() - new Date(latestIso).getTime()) / (1000 * 60 * 60 * 24 * 30.4))
          )
        : 0;
      const unpackedSizeKb = latestMeta?.dist?.unpackedSize
        ? Math.max(1, Math.round(latestMeta.dist.unpackedSize / 1024))
        : undefined;

      intelMap[pkg] = {
        name: pkg,
        latestVersion: latest,
        lastPublishedIso: latestIso,
        monthsStale,
        deprecatedMessage: latestMeta?.deprecated,
        unpackedSizeKb,
      };
    })
  );

  return intelMap;
}

export async function fetchGitHubRepositorySnapshot(
  repoUrl: string
): Promise<{ snapshot: RepositorySnapshot; notices: string[] }> {
  const parsed = parseGitHubSlug(repoUrl);
  if (!parsed) {
    throw new Error("Enter a valid GitHub URL or owner/repo slug (for example: vercel/swr).");
  }

  const { owner, repo } = parsed;
  const notices: string[] = [];
  const ghHeaders: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "code-exorcist-kiroween-2026",
  };
  if (process.env.GITHUB_TOKEN) {
    ghHeaders.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  let branch = parsed.branch || "main";
  const repoMetaRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
    headers: ghHeaders,
    signal: AbortSignal.timeout(6000),
  });

  if (repoMetaRes.status === 404) {
    throw new Error(`Repository ${owner}/${repo} was not found or is private.`);
  }
  if (repoMetaRes.status === 403) {
    throw new Error(
      "GitHub unauthenticated API rate limit reached on this IP. Set GITHUB_TOKEN or use Paste Manifest / Preset Crypts."
    );
  }
  if (repoMetaRes.ok) {
    const meta = (await repoMetaRes.json()) as { default_branch?: string };
    if (!parsed.branch && meta.default_branch) {
      branch = meta.default_branch;
    }
  }

  const treeRes = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
    {
      headers: ghHeaders,
      signal: AbortSignal.timeout(7000),
    }
  );

  if (!treeRes.ok) {
    throw new Error(`Unable to read git tree for ${owner}/${repo}@${branch} (HTTP ${treeRes.status}).`);
  }

  const treeData = (await treeRes.json()) as {
    tree?: Array<{ path: string; type: string; size?: number }>;
  };
  const blobs = (treeData.tree || []).filter((item) => item.type === "blob");

  const rootPkgBlob =
    blobs.find((b) => b.path === "package.json") ||
    blobs.find((b) => b.path.endsWith("/package.json"));

  const sourceCandidates = blobs
    .filter(
      (b) =>
        /\.(ts|tsx|js|jsx|mjs)$/.test(b.path) &&
        !b.path.includes("node_modules/") &&
        !b.path.includes("dist/") &&
        !b.path.includes("build/") &&
        !b.path.includes("vendor/") &&
        !b.path.endsWith(".min.js") &&
        (b.size ?? 0) < 90_000
    )
    .sort((a, b) => {
      const aPri = a.path.startsWith("src/") || a.path.startsWith("app/") ? 0 : 1;
      const bPri = b.path.startsWith("src/") || b.path.startsWith("app/") ? 0 : 1;
      return aPri - bPri || a.path.length - b.path.length;
    })
    .slice(0, 38);

  if (blobs.length > sourceCandidates.length) {
    notices.push(`Sampled top ${sourceCandidates.length} source modules from ${owner}/${repo}@${branch}.`);
  }

  const fetchRaw = async (filePath: string): Promise<string | null> => {
    try {
      const rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(branch)}/${filePath}`;
      const r = await fetch(rawUrl, { signal: AbortSignal.timeout(5000) });
      return r.ok ? await r.text() : null;
    } catch {
      return null;
    }
  };

  let packageJson: PackageManifest | null = null;
  let packageJsonRaw: string | null = null;
  if (rootPkgBlob) {
    packageJsonRaw = await fetchRaw(rootPkgBlob.path);
    if (packageJsonRaw) {
      try {
        packageJson = JSON.parse(packageJsonRaw) as PackageManifest;
      } catch {
        notices.push(`Could not parse ${rootPkgBlob.path} as JSON.`);
      }
    }
  } else {
    notices.push("No package.json found; scanning source AST only.");
  }

  const fetchedFiles = await Promise.all(
    sourceCandidates.map(async (b): Promise<RepoFile | null> => {
      const content = await fetchRaw(b.path);
      if (content === null) return null;
      return {
        path: b.path,
        content,
        sizeBytes: b.size ?? Buffer.byteLength(content, "utf8"),
      };
    })
  );

  const files = fetchedFiles.filter((f): f is RepoFile => f !== null);
  const allDeps = {
    ...(packageJson?.dependencies || {}),
    ...(packageJson?.devDependencies || {}),
  };

  const [vulnerabilities, npmIntel] = await Promise.all([
    fetchOsvBatch(allDeps),
    fetchNpmIntelBatch(Object.keys(packageJson?.dependencies || {})),
  ]);

  return {
    snapshot: {
      repoName: `${owner}/${repo}`,
      sourceType: "github",
      branch,
      files,
      packageJson,
      packageJsonRaw,
      npmIntel,
      vulnerabilities,
      scannedAt: new Date().toISOString(),
    },
    notices,
  };
}
