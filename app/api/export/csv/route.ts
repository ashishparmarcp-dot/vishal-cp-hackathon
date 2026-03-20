import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const rows = await prisma.callTranscript.findMany({
    include: { analysis: true },
    orderBy: { uploadedAt: "desc" },
  });

  const header = [
    "id",
    "fileName",
    "agentName",
    "customerName",
    "uploadedAt",
    "callDuration",
    "overallScore",
    "sentimentLabel",
  ].join(",");

  const lines = rows.map((r) =>
    [
      r.id,
      JSON.stringify(r.fileName),
      JSON.stringify(r.agentName ?? ""),
      JSON.stringify(r.customerName ?? ""),
      r.uploadedAt.toISOString(),
      r.callDuration ?? "",
      r.analysis?.overallScore ?? "",
      JSON.stringify(r.analysis?.sentimentLabel ?? ""),
    ].join(",")
  );

  const csv = [header, ...lines].join("\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="calliq-export.csv"',
    },
  });
}
