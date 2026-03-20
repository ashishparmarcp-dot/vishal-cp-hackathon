import { prisma } from "@/lib/db";
import { SALES_QUESTIONS } from "@/lib/types";

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export type DashboardPayload = Awaited<ReturnType<typeof getDashboardData>>;

export type RecentAnalyzedCall = Awaited<
  ReturnType<typeof getRecentAnalyzedCalls>
>[number];

/** Latest analyzed calls for dashboard drill-down links */
export async function getRecentAnalyzedCalls(limit = 10) {
  return prisma.callTranscript.findMany({
    where: { analysis: { isNot: null } },
    include: { analysis: true },
    orderBy: { uploadedAt: "desc" },
    take: limit,
  });
}

export async function getDashboardData() {
  const transcripts = await prisma.callTranscript.findMany({
    include: { analysis: true },
    orderBy: { uploadedAt: "desc" },
  });

  const analyzed = transcripts.filter((t) => t.analysis);
  const totalCalls = transcripts.length;
  const analyzedCalls = analyzed.length;
  const avgOverallScore =
    analyzedCalls > 0
      ? analyzed.reduce((s, t) => s + (t.analysis?.overallScore ?? 0), 0) / analyzedCalls
      : 0;

  const categoryBuckets = {
    discovery: { asked: 0, total: 0 },
    qualification: { asked: 0, total: 0 },
    sales: { asked: 0, total: 0 },
    objectionHandling: { asked: 0, total: 0 },
  };

  const mapCat = (c: string) => {
    if (c === "Discovery") return "discovery" as const;
    if (c === "Qualification") return "qualification" as const;
    if (c === "Sales") return "sales" as const;
    return "objectionHandling" as const;
  };

  for (const q of SALES_QUESTIONS) {
    const key = mapCat(q.category);
    categoryBuckets[key].total += analyzedCalls;
  }

  for (const t of analyzed) {
    const det = t.analysis?.questionsDetected;
    if (!det || !Array.isArray(det)) continue;
    for (const row of det as { questionId?: string; asked?: boolean; detected?: boolean }[]) {
      const def = SALES_QUESTIONS.find((x) => x.id === row.questionId);
      if (!def) continue;
      const key = mapCat(def.category);
      if (row.asked || row.detected) categoryBuckets[key].asked += 1;
    }
  }

  const avgScoreByCategory = {
    discovery:
      categoryBuckets.discovery.total > 0
        ? (categoryBuckets.discovery.asked / categoryBuckets.discovery.total) * 100
        : 0,
    qualification:
      categoryBuckets.qualification.total > 0
        ? (categoryBuckets.qualification.asked / categoryBuckets.qualification.total) * 100
        : 0,
    sales:
      categoryBuckets.sales.total > 0
        ? (categoryBuckets.sales.asked / categoryBuckets.sales.total) * 100
        : 0,
    objectionHandling:
      categoryBuckets.objectionHandling.total > 0
        ? (categoryBuckets.objectionHandling.asked / categoryBuckets.objectionHandling.total) * 100
        : 0,
  };

  const repAgg = new Map<string, { scores: number[] }>();
  for (const t of analyzed) {
    const name = (t.agentName ?? "Unknown").trim() || "Unknown";
    if (!repAgg.has(name)) repAgg.set(name, { scores: [] });
    repAgg.get(name)!.scores.push(t.analysis!.overallScore);
  }

  let topPerformingRep = { name: "—", score: 0 as number };
  for (const [name, { scores }] of repAgg) {
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    if (avg > topPerformingRep.score) topPerformingRep = { name, score: Math.round(avg) };
  }

  const missCount = new Map<string, number>();
  for (const q of SALES_QUESTIONS) missCount.set(q.id, 0);
  for (const t of analyzed) {
    const missed = t.analysis?.questionsMissed;
    if (!Array.isArray(missed)) continue;
    for (const id of missed as string[]) {
      missCount.set(id, (missCount.get(id) ?? 0) + 1);
    }
  }
  let mostMissedQuestion: { questionId: string; text: string; missedCount: number };
  if (analyzedCalls === 0) {
    mostMissedQuestion = {
      questionId: "—",
      text: "No analyzed calls yet — run Analyze or load sample dashboard data.",
      missedCount: 0,
    };
  } else {
    mostMissedQuestion = {
      questionId: SALES_QUESTIONS[0].id,
      text: String(SALES_QUESTIONS[0].text),
      missedCount: 0,
    };
    for (const q of SALES_QUESTIONS) {
      const c = missCount.get(q.id) ?? 0;
      if (c > mostMissedQuestion.missedCount) {
        mostMissedQuestion = { questionId: q.id, text: q.text, missedCount: c };
      }
    }
  }

  const now = new Date();
  const weekAgo = addDays(now, -7);
  const callsThisWeek = transcripts.filter((t) => t.uploadedAt >= weekAgo).length;

  const scoretrend: { date: string; avgScore: number; callCount: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const day = startOfDay(addDays(now, -i));
    const next = addDays(day, 1);
    const dayAnalyses = analyzed.filter(
      (t) => t.analysis && t.analysis.analyzedAt >= day && t.analysis.analyzedAt < next
    );
    const avg =
      dayAnalyses.length > 0
        ? dayAnalyses.reduce((s, t) => s + (t.analysis?.overallScore ?? 0), 0) / dayAnalyses.length
        : 0;
    scoretrend.push({
      date: day.toISOString().slice(0, 10),
      avgScore: Math.round(avg * 10) / 10,
      callCount: dayAnalyses.length,
    });
  }

  const repLeaderboard = Array.from(repAgg.entries())
    .map(([name, { scores }]) => {
      const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
      return {
        name,
        callCount: scores.length,
        avgScore: Math.round(avgScore * 10) / 10,
        topStrength: "Discovery" as string,
        topWeakness: "Qualification" as string,
      };
    })
    .sort((a, b) => b.avgScore - a.avgScore);

  const missedByQuestion = SALES_QUESTIONS.map((q) => {
    let c = 0;
    for (const t of analyzed) {
      const missed = t.analysis?.questionsMissed as string[] | undefined;
      if (missed?.includes(q.id)) c += 1;
    }
    return { questionId: q.id, text: q.text, missedCount: c };
  }).sort((a, b) => b.missedCount - a.missedCount);

  return {
    totalCalls,
    analyzedCalls,
    avgOverallScore: Math.round(avgOverallScore * 10) / 10,
    avgScoreByCategory,
    topPerformingRep,
    mostMissedQuestion,
    callsThisWeek,
    scoretrend,
    repLeaderboard,
    missedByQuestion,
  };
}
