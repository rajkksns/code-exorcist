import { ExorcistDashboard } from "@/components/ExorcistDashboard";
import { getPresetSnapshot } from "@/lib/presets/sample-repos";
import { analyzeSnapshot } from "@/lib/scanner/analyze-snapshot";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const initialSnapshot = getPresetSnapshot("legacy-saas");
  const initialReport = analyzeSnapshot(initialSnapshot);

  return (
    <ExorcistDashboard
      initialReport={initialReport}
      initialSnapshot={initialSnapshot}
    />
  );
}
