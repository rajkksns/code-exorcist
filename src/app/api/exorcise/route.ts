import { NextResponse } from "next/server";
import { generateExorcismPlan } from "@/lib/exorcist/patch-generator";
import type { CurseFinding, RepositorySnapshot } from "@/lib/types";

interface ExorciseRequestBody {
  snapshot: RepositorySnapshot;
  findings: CurseFinding[];
  selectedIds?: string[];
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as ExorciseRequestBody;
    if (!body.snapshot || !Array.isArray(body.findings)) {
      return NextResponse.json(
        { error: "Missing snapshot or findings payload." },
        { status: 400 }
      );
    }
    const plan = generateExorcismPlan(body.snapshot, body.findings, body.selectedIds);
    return NextResponse.json({ plan });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to generate exorcism patch.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
