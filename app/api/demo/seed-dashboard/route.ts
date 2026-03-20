import { prisma } from "@/lib/db";
import { seedDashboardSampleRecords } from "@/lib/seed-dashboard-samples";
import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/demo/seed-dashboard
 * Body optional: { "force": true } to replace existing demo rows with same file names.
 */
export async function POST(req: NextRequest) {
  let force = false;
  try {
    const body = await req.json();
    force = Boolean(body?.force);
  } catch {
    /* empty body */
  }
  try {
    const result = await seedDashboardSampleRecords(prisma, { force });
    return NextResponse.json({
      ok: true,
      message:
        result.created > 0
          ? `Added ${result.created} demo call(s). Skipped ${result.skipped} already present.`
          : `No new rows (all ${result.skipped} demo files already exist). Use force:true to refresh.`,
      ...result,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : "Seed failed" },
      { status: 500 }
    );
  }
}
