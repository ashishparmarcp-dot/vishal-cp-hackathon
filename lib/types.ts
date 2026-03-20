export const SALES_QUESTIONS = [
  {
    id: "Q1",
    text: "Are you remodeling the entire kitchen or just replacing cabinets?",
    category: "Discovery",
  },
  {
    id: "Q2",
    text: "Is this kitchen for your primary home or a rental property?",
    category: "Discovery",
  },
  {
    id: "Q3",
    text: "What is the approximate size or layout of your kitchen?",
    category: "Discovery",
  },
  {
    id: "Q4",
    text: "Are you planning to keep the same layout or redesign the kitchen?",
    category: "Discovery",
  },
  {
    id: "Q5",
    text: "Do you have a preferred cabinet style (Shaker, flat panel, traditional)?",
    category: "Qualification",
  },
  {
    id: "Q6",
    text: "Do you have a preferred cabinet color or finish?",
    category: "Qualification",
  },
  {
    id: "Q7",
    text: "What budget range are you targeting for your kitchen cabinets?",
    category: "Qualification",
  },
  {
    id: "Q8",
    text: "Would you like to schedule a design consultation or review designs?",
    category: "Sales",
  },
  {
    id: "Q9",
    text: "What are your thoughts about the design proposal we shared?",
    category: "Sales",
  },
  {
    id: "Q10",
    text: "Are you comparing quotes from other companies?",
    category: "Objection Handling",
  },
  {
    id: "Q11",
    text: "What materials are the other companies offering?",
    category: "Objection Handling",
  },
  {
    id: "Q12",
    text: "Would you like help reviewing the competitor quote?",
    category: "Objection Handling",
  },
  {
    id: "Q13",
    text: "Are there any concerns about pricing or materials?",
    category: "Objection Handling",
  },
  {
    id: "Q14",
    text: "Are you interested in additional features like soft-close drawers or organizers?",
    category: "Sales",
  },
  {
    id: "Q15",
    text: "Do you have any concerns about delivery timelines or installation?",
    category: "Objection Handling",
  },
] as const;

export type SalesQuestionDef = (typeof SALES_QUESTIONS)[number];

export interface CallTranscriptInput {
  fileName: string;
  rawText: string;
  agentName?: string;
  customerName?: string;
  callDuration?: number;
  callDate?: Date | null;
}

export interface QuestionDetection {
  questionId: string;
  detected: boolean;
  confidence: number;
  excerpt: string | null;
  category: string;
}

export interface AnalysisResult {
  questionsAnalysis: QuestionDetection[];
  overallScore: number;
  sentimentScore: number;
  sentimentLabel: "positive" | "neutral" | "negative";
  customerEngagement: "low" | "medium" | "high";
  keyTopics: string[];
  coachingTips: string[];
  callSummary: string;
}

export interface DashboardStats {
  totalCalls: number;
  analyzedCalls: number;
  avgOverallScore: number;
  pendingAnalysis: number;
}

export interface RepPerformance {
  name: string;
  callCount: number;
  avgScore: number;
  discoveryAvg: number;
  qualificationAvg: number;
  salesAvg: number;
  objectionAvg: number;
}
