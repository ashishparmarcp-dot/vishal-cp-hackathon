import OpenAI from "openai";
import { isOpenAIAuthError, withOpenAIRetry } from "@/lib/openai-client";
import type { AnalysisResult, QuestionDetection } from "@/lib/types";
import { SALES_QUESTIONS } from "@/lib/types";

export async function testOpenAIConnection(): Promise<{
  connected: boolean;
  model?: string;
  latency?: number;
  error?: string;
}> {
  const start = Date.now();
  try {
    await withOpenAIRetry(async (openai) => {
      await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: "Reply with exactly: pong" }],
        max_tokens: 8,
      });
    });
    return {
      connected: true,
      model: "gpt-4o-mini",
      latency: Date.now() - start,
    };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return { connected: false, error: message };
  }
}

const SYSTEM_PROMPT = `You are an expert sales call analyst specializing in kitchen cabinet sales.
Your job is to analyze sales call transcripts and determine which of the following 15 critical sales questions were asked by the sales representative.
For each question, provide:
1. Whether it was asked (true/false)
2. Confidence level (0-100)
3. A direct quote excerpt from the transcript (or null if not asked)
4. The stage it belongs to: Discovery, Qualification, Sales, or Objection Handling

THE 15 SALES QUESTIONS:
Q1: Are you remodeling the entire kitchen or just replacing cabinets? [Discovery]
Q2: Is this kitchen for your primary home or a rental property? [Discovery]
Q3: What is the approximate size or layout of your kitchen? [Discovery]
Q4: Are you planning to keep the same layout or redesign the kitchen? [Discovery]
Q5: Do you have a preferred cabinet style (Shaker, flat panel, traditional)? [Qualification]
Q6: Do you have a preferred cabinet color or finish? [Qualification]
Q7: What budget range are you targeting for your kitchen cabinets? [Qualification]
Q8: Would you like to schedule a design consultation or review designs? [Sales]
Q9: What are your thoughts about the design proposal we shared? [Sales]
Q10: Are you comparing quotes from other companies? [Objection Handling]
Q11: What materials are the other companies offering? [Objection Handling]
Q12: Would you like help reviewing the competitor quote? [Objection Handling]
Q13: Are there any concerns about pricing or materials? [Objection Handling]
Q14: Are you interested in additional features like soft-close drawers? [Sales]
Q15: Do you have any concerns about delivery timelines or installation? [Objection Handling]

Also analyze:
- Overall sentiment of the call (positive/neutral/negative) with score 0-100
- Customer engagement level (low/medium/high)
- Key topics discussed
- 3-5 specific coaching tips for the sales rep

Return ONLY valid JSON matching this schema:
{
  "questionsAnalysis": [
    { "questionId": "Q1", "asked": boolean, "confidence": number, "excerpt": string|null, "category": string }
  ],
  "overallScore": number,
  "sentimentScore": number,
  "sentimentLabel": "positive"|"neutral"|"negative",
  "customerEngagement": "low"|"medium"|"high",
  "keyTopics": string[],
  "coachingTips": string[],
  "callSummary": string
}

overallScore must equal (number of questions with asked=true / 15) * 100 rounded to one decimal.`;

function normalizeAnalysis(parsed: Record<string, unknown>): AnalysisResult {
  const rawList = Array.isArray(parsed.questionsAnalysis)
    ? (parsed.questionsAnalysis as Record<string, unknown>[])
    : [];

  const byId = new Map<string, QuestionDetection>();
  for (const row of rawList) {
    const qid = String(row.questionId ?? "");
    if (!qid) continue;
    byId.set(qid, {
      questionId: qid,
      detected: Boolean(row.asked),
      confidence: typeof row.confidence === "number" ? row.confidence : 0,
      excerpt: row.excerpt == null ? null : String(row.excerpt),
      category: String(row.category ?? ""),
    });
  }

  const questionsAnalysis: QuestionDetection[] = SALES_QUESTIONS.map((q) => {
    const found = byId.get(q.id);
    if (found) return found;
    return {
      questionId: q.id,
      detected: false,
      confidence: 0,
      excerpt: null,
      category: q.category,
    };
  });

  const askedCount = questionsAnalysis.filter((q) => q.detected).length;
  const overallScore = Math.round(((askedCount / 15) * 100) * 10) / 10;

  const sentimentLabel =
    parsed.sentimentLabel === "positive" || parsed.sentimentLabel === "negative"
      ? parsed.sentimentLabel
      : "neutral";
  const customerEngagement =
    parsed.customerEngagement === "low" || parsed.customerEngagement === "high"
      ? parsed.customerEngagement
      : "medium";

  return {
    questionsAnalysis,
    overallScore: typeof parsed.overallScore === "number" ? parsed.overallScore : overallScore,
    sentimentScore: typeof parsed.sentimentScore === "number" ? parsed.sentimentScore : 50,
    sentimentLabel,
    customerEngagement,
    keyTopics: Array.isArray(parsed.keyTopics) ? (parsed.keyTopics as string[]).map(String) : [],
    coachingTips: Array.isArray(parsed.coachingTips)
      ? (parsed.coachingTips as string[]).map(String)
      : [],
    callSummary: typeof parsed.callSummary === "string" ? parsed.callSummary : "",
  };
}

async function runAnalysisOnce(
  openai: OpenAI,
  transcript: string,
  agentName: string
): Promise<AnalysisResult> {
  const userContent = `Agent name (metadata): ${agentName}\n\nTranscript:\n${transcript.slice(0, 120_000)}`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userContent },
    ],
    temperature: 0.2,
  });

  const raw = completion.choices[0]?.message?.content;
  if (!raw) throw new Error("Empty model response");
  const parsed = JSON.parse(raw) as Record<string, unknown>;
  return normalizeAnalysis(parsed);
}

export async function analyzeCallTranscript(
  transcript: string,
  agentName: string
): Promise<AnalysisResult> {
  return withOpenAIRetry(async (openai) => {
    let lastError: Error | null = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await runAnalysisOnce(openai, transcript, agentName);
      } catch (e) {
        if (isOpenAIAuthError(e)) throw e;
        lastError = e instanceof Error ? e : new Error(String(e));
      }
    }
    throw lastError ?? new Error("Analysis failed");
  });
}
