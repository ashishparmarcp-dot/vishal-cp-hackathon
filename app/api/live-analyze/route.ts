import { analyzeCallTranscript } from "@/lib/openai";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  let body: { text?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const text = body.text?.trim();
  if (!text || text.length < 20) {
    return NextResponse.json({ error: "Provide more transcript text" }, { status: 400 });
  }
  try {
    const result = await analyzeCallTranscript(text.slice(0, 120_000), "Live session");
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Analysis failed" },
      { status: 500 }
    );
  }
}
