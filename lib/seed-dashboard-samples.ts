import type { PrismaClient } from "@prisma/client";
import { SALES_QUESTIONS } from "@/lib/types";

const DEMO_PREFIX = "__dashboard_demo__";

type DemoCall = {
  fileName: string;
  agentName: string;
  customerName: string;
  rawText: string;
  callDuration: number;
  daysAgo: number;
  askedIds: string[];
  overallScore: number;
  sentimentLabel: string;
  sentimentScore: number;
  customerEngagement: string;
  callSummary: string;
  coachingTips: string[];
  keyTopics: string[];
};

function buildQuestionsDetected(askedIds: Set<string>) {
  return SALES_QUESTIONS.map((q) => ({
    questionId: q.id,
    asked: askedIds.has(q.id),
    confidence: askedIds.has(q.id) ? 88 : 22,
    excerpt: askedIds.has(q.id) ? `Covered: ${q.text.slice(0, 40)}…` : null,
    category: q.category,
  }));
}

/** Exported for unit tests */
export function demoQuestionsDetected(askedIds: string[]) {
  return buildQuestionsDetected(new Set(askedIds));
}

const DEMOS: DemoCall[] = [
  {
    fileName: `${DEMO_PREFIX}_sarah.txt`,
    agentName: "Sarah Johnson",
    customerName: "Pat Lee",
    callDuration: 18,
    daysAgo: 1,
    askedIds: ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7", "Q8", "Q9", "Q10", "Q11", "Q12", "Q14"],
    overallScore: 86.7,
    sentimentLabel: "positive",
    sentimentScore: 82,
    customerEngagement: "high",
    callSummary:
      "Strong discovery and qualification; customer ready for design consult. Competitor quote reviewed.",
    coachingTips: [
      "Close with explicit next step on Q15 install timeline.",
      "Keep linking budget (Q7) to value props.",
    ],
    keyTopics: ["full remodel", "Shaker white", "budget 15-20k", "competitor quote"],
    rawText:
      "Agent: Are you remodeling the entire kitchen or just replacing cabinets?\nCustomer: Full remodel.\nAgent: Primary home?\nCustomer: Yes.\n[Demo transcript — seeded for dashboard.]",
  },
  {
    fileName: `${DEMO_PREFIX}_mike.txt`,
    agentName: "Mike Chen",
    customerName: "Jordan Kim",
    callDuration: 12,
    daysAgo: 2,
    askedIds: ["Q1", "Q2", "Q3", "Q5", "Q6", "Q8", "Q9", "Q14"],
    overallScore: 53.3,
    sentimentLabel: "neutral",
    sentimentScore: 58,
    customerEngagement: "medium",
    callSummary: "Partial qualification; budget and objection topics not fully explored.",
    coachingTips: [
      "Always ask Q7 budget before proposing options.",
      "Use Q10–Q12 when customer mentions other bids.",
    ],
    keyTopics: ["partial replacement", "gray flat panel"],
    rawText: "Agent: Kitchen scope?\nCustomer: Mostly lowers.\n[Demo transcript — seeded for dashboard.]",
  },
  {
    fileName: `${DEMO_PREFIX}_tom.txt`,
    agentName: "Tom Williams",
    customerName: "Alex Moore",
    callDuration: 8,
    daysAgo: 3,
    askedIds: ["Q1", "Q2", "Q3", "Q4", "Q13"],
    overallScore: 33.3,
    sentimentLabel: "negative",
    sentimentScore: 42,
    customerEngagement: "low",
    callSummary: "Jumped to pricing early; missed most qualification and sales-stage questions.",
    coachingTips: [
      "Follow discovery → qualification → budget before price.",
      "Schedule consult (Q8) before quoting.",
    ],
    keyTopics: ["price objection"],
    rawText: "Agent: Remodeling?\nCustomer: Yes.\nAgent: Here's our price.\n[Demo transcript — seeded.]",
  },
  {
    fileName: `${DEMO_PREFIX}_priya.txt`,
    agentName: "Priya Patel",
    customerName: "Sam Rivera",
    callDuration: 16,
    daysAgo: 5,
    askedIds: [
      "Q1",
      "Q2",
      "Q3",
      "Q4",
      "Q5",
      "Q6",
      "Q7",
      "Q8",
      "Q9",
      "Q10",
      "Q13",
      "Q15",
    ],
    overallScore: 80,
    sentimentLabel: "positive",
    sentimentScore: 76,
    customerEngagement: "high",
    callSummary: "Solid flow; missed competitor detail questions and upsell on organizers.",
    coachingTips: ["Add Q11–Q12 when Q10 is yes.", "Plant Q14 for attach rate."],
    keyTopics: ["traditional cherry", "25k budget", "June install"],
    rawText: "[Demo cabinet sales call — Priya / Sam — seeded.]",
  },
  {
    fileName: `${DEMO_PREFIX}_alex.txt`,
    agentName: "Alex Rivera",
    customerName: "Casey Ng",
    callDuration: 14,
    daysAgo: 7,
    askedIds: ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7", "Q8", "Q12", "Q14", "Q15"],
    overallScore: 73.3,
    sentimentLabel: "positive",
    sentimentScore: 71,
    customerEngagement: "medium",
    callSummary: "Good consult booking; light on design feedback and competitor depth.",
    coachingTips: ["Ask Q9 after sharing proposals.", "Q10–Q11 for competitive positioning."],
    keyTopics: ["condo rental", "navy and white", "6-week timeline"],
    rawText: "[Demo transcript — Alex / Casey — seeded.]",
  },
  {
    fileName: `${DEMO_PREFIX}_jordan.txt`,
    agentName: "Jordan Lee",
    customerName: "Riley Park",
    callDuration: 22,
    daysAgo: 9,
    askedIds: [
      "Q1",
      "Q2",
      "Q3",
      "Q4",
      "Q5",
      "Q6",
      "Q7",
      "Q8",
      "Q9",
      "Q10",
      "Q11",
      "Q14",
      "Q15",
    ],
    overallScore: 86.7,
    sentimentLabel: "positive",
    sentimentScore: 84,
    customerEngagement: "high",
    callSummary: "High performer; only Q12 and Q13 soft.",
    coachingTips: ["Offer competitor quote review (Q12) explicitly.", "Surface material concerns (Q13)."],
    keyTopics: ["open plan", "two-tone", "30-35k budget"],
    rawText: "[Demo transcript — Jordan / Riley — seeded.]",
  },
  {
    fileName: `${DEMO_PREFIX}_casey.txt`,
    agentName: "Casey Morgan",
    customerName: "Drew Ellis",
    callDuration: 11,
    daysAgo: 12,
    askedIds: ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7", "Q8", "Q14"],
    overallScore: 60,
    sentimentLabel: "neutral",
    sentimentScore: 55,
    customerEngagement: "medium",
    callSummary: "Adequate discovery; weak objection handling and install risk questions.",
    coachingTips: ["Add Q15 on every call with install date pressure.", "Q10 when shopper compares."],
    keyTopics: ["peninsula to island", "light oak", "18k budget"],
    rawText: "[Demo transcript — Casey / Drew — seeded.]",
  },
];

export const DASHBOARD_DEMO_RECORD_COUNT = DEMOS.length;

/**
 * Inserts demo transcripts + analyses (no OpenAI). Idempotent per fileName.
 */
export async function seedDashboardSampleRecords(
  prisma: PrismaClient,
  options?: { force?: boolean }
): Promise<{ created: number; skipped: number }> {
  let created = 0;
  let skipped = 0;

  for (const d of DEMOS) {
    const existing = await prisma.callTranscript.findFirst({
      where: { fileName: d.fileName },
    });
    if (existing && !options?.force) {
      skipped += 1;
      continue;
    }
    if (existing && options?.force) {
      await prisma.callAnalysis.deleteMany({ where: { transcriptId: existing.id } });
      await prisma.callTranscript.delete({ where: { id: existing.id } });
    }

    const asked = new Set(d.askedIds);
    const questionsDetected = buildQuestionsDetected(asked);
    const questionsAsked = SALES_QUESTIONS.filter((q) => asked.has(q.id)).map((q) => q.id);
    const questionsMissed = SALES_QUESTIONS.filter((q) => !asked.has(q.id)).map((q) => q.id);

    const uploadedAt = new Date();
    uploadedAt.setDate(uploadedAt.getDate() - d.daysAgo);

    await prisma.callTranscript.create({
      data: {
        fileName: d.fileName,
        rawText: d.rawText,
        agentName: d.agentName,
        customerName: d.customerName,
        callDuration: d.callDuration,
        callDate: uploadedAt,
        uploadedAt,
        analysis: {
          create: {
            overallScore: d.overallScore,
            questionsDetected,
            questionsAsked,
            questionsMissed,
            sentimentScore: d.sentimentScore,
            sentimentLabel: d.sentimentLabel,
            customerEngagement: d.customerEngagement,
            keyTopics: d.keyTopics,
            coachingTips: d.coachingTips,
            callSummary: d.callSummary,
            analyzedAt: uploadedAt,
          },
        },
      },
    });
    created += 1;
  }

  return { created, skipped };
}

export function isDashboardDemoFileName(fileName: string): boolean {
  return fileName.startsWith(DEMO_PREFIX);
}
