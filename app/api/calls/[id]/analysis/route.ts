import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const t = await prisma.callTranscript.findUnique({ where: { id: params.id } });
  if (!t) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await prisma.callAnalysis.deleteMany({ where: { transcriptId: params.id } });
  return NextResponse.json({ ok: true });
}
