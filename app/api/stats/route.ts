import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const [total, analyzed] = await Promise.all([
    prisma.callTranscript.count(),
    prisma.callAnalysis.count(),
  ]);
  const avg =
    analyzed > 0
      ? (
          (await prisma.callAnalysis.aggregate({ _avg: { overallScore: true } }))._avg
            .overallScore ?? 0
        )
      : 0;
  return NextResponse.json({
    totalCallsAnalyzed: analyzed,
    avgScore: Math.round(avg * 10) / 10,
    totalTranscripts: total,
  });
}
