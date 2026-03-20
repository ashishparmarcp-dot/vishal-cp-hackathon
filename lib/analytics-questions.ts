import { prisma } from "@/lib/db";
import { SALES_QUESTIONS } from "@/lib/types";

export async function getQuestionAnalytics(filters?: {
  repNames?: string[];
  from?: Date;
  to?: Date;
  categories?: string[];
}) {
  const transcripts = await prisma.callTranscript.findMany({
    where: {
      ...(filters?.repNames?.length
        ? { agentName: { in: filters.repNames } }
        : {}),
      ...(filters?.from || filters?.to
        ? {
            uploadedAt: {
              ...(filters.from ? { gte: filters.from } : {}),
              ...(filters.to ? { lte: filters.to } : {}),
            },
          }
        : {}),
    },
    include: { analysis: true },
  });

  const analyzed = transcripts.filter((t) => t.analysis);
  const n = analyzed.length;

  const perQuestion = SALES_QUESTIONS.map((q) => {
    if (filters?.categories?.length && !filters.categories.includes(q.category)) {
      return {
        questionId: q.id,
        text: q.text,
        category: q.category,
        askedPercent: 0,
        avgConfidence: 0,
        topRep: "—",
        askedCount: 0,
        missedCount: 0,
      };
    }

    let asked = 0;
    let confSum = 0;
    let confN = 0;
    const repAsked = new Map<string, number>();

    for (const t of analyzed) {
      const det = t.analysis?.questionsDetected as
        | { questionId: string; asked?: boolean; confidence?: number }[]
        | undefined;
      const row = det?.find((r) => r.questionId === q.id);
      const wasAsked = Boolean(row?.asked ?? (row as { detected?: boolean } | undefined)?.detected);
      if (wasAsked) {
        asked += 1;
        const rep = (t.agentName ?? "Unknown").trim() || "Unknown";
        repAsked.set(rep, (repAsked.get(rep) ?? 0) + 1);
        if (typeof row?.confidence === "number") {
          confSum += row.confidence;
          confN += 1;
        }
      }
    }

    let topRep = "—";
    let top = 0;
    for (const [name, c] of repAsked) {
      if (c > top) {
        top = c;
        topRep = name;
      }
    }

    return {
      questionId: q.id,
      text: q.text,
      category: q.category,
      askedPercent: n > 0 ? Math.round((asked / n) * 1000) / 10 : 0,
      avgConfidence: confN > 0 ? Math.round((confSum / confN) * 10) / 10 : 0,
      topRep,
      askedCount: asked,
      missedCount: n - asked,
    };
  });

  const categoryTotals = {
    Discovery: { asked: 0, total: 0 },
    Qualification: { asked: 0, total: 0 },
    Sales: { asked: 0, total: 0 },
    "Objection Handling": { asked: 0, total: 0 },
  };

  for (const q of SALES_QUESTIONS) {
    if (filters?.categories?.length && !filters.categories.includes(q.category)) continue;
    categoryTotals[q.category as keyof typeof categoryTotals].total += n;
  }

  for (const t of analyzed) {
    const det = t.analysis?.questionsDetected as
      | { questionId: string; asked?: boolean }[]
      | undefined;
    for (const q of SALES_QUESTIONS) {
      if (filters?.categories?.length && !filters.categories.includes(q.category)) continue;
      const row = det?.find((r) => r.questionId === q.id);
      if (row?.asked || (row as { detected?: boolean } | undefined)?.detected)
        categoryTotals[q.category as keyof typeof categoryTotals].asked += 1;
    }
  }

  const categoryDonuts = Object.entries(categoryTotals).map(([category, v]) => ({
    category,
    percent: v.total > 0 ? Math.round((v.asked / v.total) * 1000) / 10 : 0,
    asked: v.asked,
    total: v.total,
  }));

  const pairCounts = new Map<string, number>();
  for (const t of analyzed) {
    const det = t.analysis?.questionsDetected as { questionId: string; asked?: boolean }[] | undefined;
    const askedIds = new Set(
      (det ?? [])
        .filter((r) => r.asked || (r as { detected?: boolean }).detected)
        .map((r) => r.questionId)
    );
    const ids = [...askedIds].sort();
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const key = `${ids[i]}+${ids[j]}`;
        pairCounts.set(key, (pairCounts.get(key) ?? 0) + 1);
      }
    }
  }

  let topPair = { a: "Q10", b: "Q11", togetherPercent: 0 };
  let best = 0;
  for (const [key, c] of pairCounts) {
    if (c > best && n > 0) {
      best = c;
      const [a, b] = key.split("+");
      topPair = { a, b, togetherPercent: Math.round((c / n) * 1000) / 10 };
    }
  }

  const insights = [
    `Reps who discuss budget (Q7) tend to have clearer next steps — ensure Q7 is covered when qualification starts.`,
    `${topPair.a} and ${topPair.b} are asked together in about ${topPair.togetherPercent}% of analyzed calls.`,
    `Lowest coverage areas often map to Objection Handling — review Q10–Q15 in role-play sessions.`,
  ];

  return { perQuestion, categoryDonuts, insights, analyzedCount: n };
}
