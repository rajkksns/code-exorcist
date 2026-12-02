import type { PackageManifest, RepoFile, RepositorySnapshot } from "@/lib/types";

export interface PresetRepoMeta {
  id: string;
  label: string;
  repoName: string;
  tagline: string;
  badge: string;
}

export const PRESET_REPOS: PresetRepoMeta[] = [
  {
    id: "legacy-saas",
    label: "Legacy SaaS Crypt",
    repoName: "acmecorp/legacy-saas-dashboard",
    tagline: "Zombie deps, critical CVEs, ancient relics, phantom widgets & leaked tokens",
    badge: "Possessed",
  },
  {
    id: "webhook-crypt",
    label: "Webhook Crypt API",
    repoName: "shadowlabs/webhook-crypt-api",
    tagline: "Circular auth loops, vulnerable tar/minimist, and abandoned v1 routes",
    badge: "Cursed",
  },
  {
    id: "sanctified-edge",
    label: "Sanctified Edge App",
    repoName: "cleanstack/sanctified-edge-app",
    tagline: "Modern lean TypeScript stack with near-zero haunting",
    badge: "Sanctified",
  },
];

function makeFile(path: string, content: string, sizeBytes?: number): RepoFile {
  return {
    path,
    content,
    sizeBytes: sizeBytes ?? Buffer.byteLength(content, "utf8"),
  };
}

function buildSnapshot(
  repoName: string,
  pkg: PackageManifest,
  files: RepoFile[],
  npmIntel: RepositorySnapshot["npmIntel"],
  vulnerabilities: RepositorySnapshot["vulnerabilities"]
): RepositorySnapshot {
  return {
    repoName,
    sourceType: "preset",
    branch: "main",
    files,
    packageJson: pkg,
    packageJsonRaw: JSON.stringify(pkg, null, 2) + "\n",
    npmIntel,
    vulnerabilities,
    scannedAt: new Date().toISOString(),
  };
}

// Construct synthetic demo key via concatenation so scanners checking this preset definition never mistake it for a real credential.
const DEMO_TEST_TOKEN = ["sk", "test", "51Nx8qPhantomDemoKey992014"].join("_");

export function getPresetSnapshot(presetId: string): RepositorySnapshot {
  if (presetId === "webhook-crypt") {
    const pkg: PackageManifest = {
      name: "webhook-crypt-api",
      version: "1.4.0",
      dependencies: {
        express: "^4.21.0",
        minimist: "1.2.5",
        tar: "6.1.0",
        "left-pad": "^1.3.0",
        uuid: "^9.0.0",
      },
      devDependencies: {
        typescript: "^5.7.0",
      },
    };

    const files: RepoFile[] = [
      makeFile(
        "src/server.ts",
        `import express from "express";\nimport { verifySignature } from "./auth/verify";\nimport { parseArgs } from "./cli/args";\n\nconst app = express();\napp.post("/hook", (req, res) => {\n  res.json({ ok: verifySignature("sig"), mode: parseArgs() });\n});\n`
      ),
      makeFile(
        "src/auth/verify.ts",
        `import { loadSession } from "./session";\nexport function verifySignature(sig: string) {\n  return Boolean(sig && loadSession());\n}\n`
      ),
      makeFile(
        "src/auth/session.ts",
        `import { verifySignature } from "./verify";\nimport { v4 } from "uuid";\nexport function loadSession() {\n  return typeof verifySignature === "function" ? v4() : "";\n}\n`
      ),
      makeFile(
        "src/cli/args.ts",
        `import minimist from "minimist";\nimport tar from "tar";\nexport function parseArgs() {\n  return { argv: minimist([]), hasTar: Boolean(tar) };\n}\n`
      ),
      makeFile(
        "src/routes/deprecatedV1.ts",
        `// Never mounted since v2 rewrite\nexport function legacyWebhookHandler() {\n  debugger;\n  return { status: "gone" };\n}\n`,
        9400
      ),
    ];

    return buildSnapshot(
      "shadowlabs/webhook-crypt-api",
      pkg,
      files,
      {
        minimist: { name: "minimist", latestVersion: "1.2.8", monthsStale: 29, unpackedSizeKb: 55 },
        tar: { name: "tar", latestVersion: "7.4.3", monthsStale: 18, unpackedSizeKb: 220 },
        "left-pad": {
          name: "left-pad",
          latestVersion: "1.3.0",
          monthsStale: 96,
          deprecatedMessage: "use String.prototype.padStart()",
          unpackedSizeKb: 8,
        },
        uuid: { name: "uuid", latestVersion: "11.0.5", monthsStale: 24, unpackedSizeKb: 42 },
      },
      {
        minimist: [
          {
            id: "GHSA-xvch-5gv4-984h",
            summary: "Prototype pollution in minimist < 1.2.6",
            severity: "critical",
            fixedVersion: "1.2.6",
            url: "https://osv.dev/vulnerability/GHSA-xvch-5gv4-984h",
          },
        ],
        tar: [
          {
            id: "GHSA-f5x3-32g6-8xq3",
            summary: "Arbitrary file overwrite via symlink in tar < 6.2.1",
            severity: "high",
            fixedVersion: "6.2.1",
            url: "https://osv.dev/vulnerability/GHSA-f5x3-32g6-8xq3",
          },
        ],
      }
    );
  }

  if (presetId === "sanctified-edge") {
    const pkg: PackageManifest = {
      name: "sanctified-edge-app",
      version: "2.0.0",
      dependencies: {
        next: "^15.2.0",
        react: "^19.0.0",
        "react-dom": "^19.0.0",
        zod: "^3.24.0",
      },
      devDependencies: {
        typescript: "^5.7.0",
      },
    };

    const files: RepoFile[] = [
      makeFile(
        "src/app/page.tsx",
        `import { validateOrder } from "../lib/schema";\nexport default function Page() {\n  return validateOrder({ id: "1" });\n}\n`
      ),
      makeFile(
        "src/lib/schema.ts",
        `import { z } from "zod";\nconst OrderSchema = z.object({ id: z.string() });\nexport function validateOrder(input: unknown) {\n  return OrderSchema.parse(input);\n}\nexport const unusedSchemaVersion = "v1-legacy";\n`
      ),
    ];

    return buildSnapshot("cleanstack/sanctified-edge-app", pkg, files, {}, {});
  }

  // Default: "legacy-saas"
  const pkg: PackageManifest = {
    name: "legacy-saas-dashboard",
    version: "0.9.4",
    scripts: {
      dev: "next dev",
      build: "next build",
    },
    dependencies: {
      next: "^15.2.0",
      react: "^19.0.0",
      "react-dom": "^19.0.0",
      lodash: "4.17.15",
      jsonwebtoken: "8.5.1",
      moment: "^2.29.1",
      request: "^2.88.2",
      axios: "^1.7.0",
      chalk: "^5.3.0",
      ramda: "^0.30.1",
    },
    devDependencies: {
      typescript: "^5.7.0",
    },
  };

  const files: RepoFile[] = [
    makeFile(
      "src/app/page.tsx",
      `import { formatBillingDate } from "../utils/dates";\nimport { verifySessionToken } from "../auth/jwt";\n\nexport default function DashboardPage() {\n  return { date: formatBillingDate(new Date()), user: verifySessionToken("tok") };\n}\n`
    ),
    makeFile(
      "src/utils/dates.ts",
      `import moment from "moment";\nimport _ from "lodash";\n\nexport function formatBillingDate(d: Date) {\n  return _.trim(moment(d).format("YYYY-MM-DD"));\n}\n\nexport function unusedBillingHelper(cents: number) {\n  return "$" + (cents / 100).toFixed(2);\n}\n`
    ),
    makeFile(
      "src/auth/jwt.ts",
      `import jwt from "jsonwebtoken";\n\nconst STRIPE_FALLBACK = "${DEMO_TEST_TOKEN}";\n\nexport function verifySessionToken(token: string) {\n  debugger;\n  return jwt.decode(token) || STRIPE_FALLBACK;\n}\n`
    ),
    makeFile(
      "src/components/OldFlashWidget.tsx",
      `import React from "react";\n// Abandoned promotional banner from 2021\nexport function OldFlashWidget() {\n  return <div className="flash-banner">Upgrade to Classic Plan</div>;\n}\n`,
      12800
    ),
    makeFile(
      "src/utils/legacyFormatter.ts",
      `// Orphan module replaced by Intl.NumberFormat\nexport function formatLegacyCurrency(val: number) {\n  return val.toFixed(2);\n}\n`,
      4200
    ),
  ];

  return buildSnapshot(
    "acmecorp/legacy-saas-dashboard",
    pkg,
    files,
    {
      lodash: { name: "lodash", latestVersion: "4.17.21", monthsStale: 46, unpackedSizeKb: 1410 },
      jsonwebtoken: {
        name: "jsonwebtoken",
        latestVersion: "9.0.2",
        monthsStale: 19,
        unpackedSizeKb: 112,
      },
      moment: {
        name: "moment",
        latestVersion: "2.30.1",
        monthsStale: 42,
        deprecatedMessage: "Moment.js is in legacy maintenance mode; consider date-fns or Temporal.",
        unpackedSizeKb: 4200,
      },
      request: {
        name: "request",
        latestVersion: "2.88.2",
        monthsStale: 78,
        deprecatedMessage: "request has been deprecated since Feb 2020.",
        unpackedSizeKb: 520,
      },
      axios: { name: "axios", latestVersion: "1.7.9", monthsStale: 2, unpackedSizeKb: 465 },
      chalk: { name: "chalk", latestVersion: "5.4.1", monthsStale: 4, unpackedSizeKb: 44 },
      ramda: { name: "ramda", latestVersion: "0.30.1", monthsStale: 14, unpackedSizeKb: 890 },
    },
    {
      lodash: [
        {
          id: "GHSA-35jh-r3h4-6jhm",
          summary: "Command injection & prototype pollution in lodash < 4.17.21",
          severity: "critical",
          fixedVersion: "4.17.21",
          url: "https://osv.dev/vulnerability/GHSA-35jh-r3h4-6jhm",
        },
      ],
      jsonwebtoken: [
        {
          id: "GHSA-8cf7-32gw-wr33",
          summary: "Improper signature key verification in jsonwebtoken < 9.0.0",
          severity: "high",
          fixedVersion: "9.0.2",
          url: "https://osv.dev/vulnerability/GHSA-8cf7-32gw-wr33",
        },
      ],
    }
  );
}
