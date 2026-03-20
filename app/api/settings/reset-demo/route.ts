import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST() {
  await prisma.callAnalysis.deleteMany();
  await prisma.callTranscript.deleteMany();
  return NextResponse.json({ ok: true });
}
