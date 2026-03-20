import { prisma } from "@/lib/db";
import { hasOpenAIKeyConfigured, withOpenAIRetry } from "@/lib/openai-client";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  let body: { repName?: string; analysisIds?: string[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const repName = body.repName?.trim();
  if (!repName) {
    return NextResponse.json({ error: "repName is required" }, { status: 400 });
  }

  if (!hasOpenAIKeyConfigured()) {
    return NextResponse.json({ error: "OPENAI_API_KEY missing" }, { status: 500 });
  }

  let repCalls = await prisma.callAnalysis.findMany({
    where: { transcript: { agentName: repName } },
    include: { transcript: true },
  });
  if (body.analysisIds?.length) {
    const idSet = new Set(body.analysisIds);
    repCalls = repCalls.filter((a) => idSet.has(a.id));
  }

  if (repCalls.length === 0) {
    return NextResponse.json({
      points: [
        "Upload and analyze a few calls for this rep first.",
        "Focus on one category per week (e.g., Qualification).",
        "Role-play Q7 budget discovery on your next team huddle.",
      ],
    });
  }

  const payload = repCalls.map((a) => ({
    score: a.overallScore,
    missed: a.questionsMissed,
    tips: a.coachingTips,
    summary: a.callSummary,
  }));

  const completion = await withOpenAIRetry((openai) =>
    openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "Based on this rep's call history data, generate a specific 3-point coaching plan to improve their sales question coverage. Return JSON: { \"points\": [\"...\",\"...\",\"...\"] }",
        },
        {
          role: "user",
          content: JSON.stringify({ repName, history: payload }),
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    })
  );

  const raw = completion.choices[0]?.message?.content ?? "{}";
  let parsed: { points?: string[] };
  try {
    parsed = JSON.parse(raw) as { points?: string[] };
  } catch {
    return NextResponse.json({ error: "Invalid model output" }, { status: 500 });
  }

  return NextResponse.json({ points: parsed.points ?? [] });
}
