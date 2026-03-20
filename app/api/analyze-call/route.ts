import { prisma } from "@/lib/db";
import { analyzeCallTranscript } from "@/lib/openai";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  let body: { transcriptId?: string; force?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const transcriptId = body.transcriptId;
  if (!transcriptId) {
    return NextResponse.json({ error: "transcriptId is required" }, { status: 400 });
  }

  const transcript = await prisma.callTranscript.findUnique({
    where: { id: transcriptId },
    include: { analysis: true },
  });

  if (!transcript) {
    return NextResponse.json({ error: "Transcript not found" }, { status: 404 });
  }

  if (transcript.analysis && !body.force) {
    return NextResponse.json({
      cached: true,
      analysis: transcript.analysis,
    });
  }

  if (transcript.analysis && body.force) {
    await prisma.callAnalysis.delete({ where: { transcriptId: transcript.id } });
  }

  try {
    const result = await analyzeCallTranscript(
      transcript.rawText,
      transcript.agentName ?? "Unknown"
    );

    const questionsDetected = result.questionsAnalysis.map((q) => ({
      questionId: q.questionId,
      asked: q.detected,
      confidence: q.confidence,
      excerpt: q.excerpt,
      category: q.category,
    }));
    const questionsAsked = result.questionsAnalysis
      .filter((q) => q.detected)
      .map((q) => q.questionId);
    const questionsMissed = result.questionsAnalysis
      .filter((q) => !q.detected)
      .map((q) => q.questionId);

    const analysis = await prisma.callAnalysis.create({
      data: {
        transcriptId: transcript.id,
        overallScore: result.overallScore,
        questionsDetected,
        questionsAsked,
        questionsMissed,
        sentimentScore: result.sentimentScore,
        sentimentLabel: result.sentimentLabel,
        customerEngagement: result.customerEngagement,
        keyTopics: result.keyTopics,
        coachingTips: result.coachingTips,
        callSummary: result.callSummary,
      },
    });

    return NextResponse.json({ cached: false, analysis });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Analysis failed";
    const isRate =
      msg.toLowerCase().includes("rate") ||
      msg.includes("429") ||
      msg.toLowerCase().includes("quota");
    if (isRate) {
      return NextResponse.json({ error: msg }, { status: 429, headers: { "Retry-After": "30" } });
    }
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
