import { describe, expect, it } from "vitest";
import {
  DASHBOARD_DEMO_RECORD_COUNT,
  demoQuestionsDetected,
} from "@/lib/seed-dashboard-samples";
import { SALES_QUESTIONS } from "@/lib/types";

describe("seed-dashboard-samples", () => {
  it("exports demo record count aligned with seed loop", () => {
    expect(DASHBOARD_DEMO_RECORD_COUNT).toBe(7);
  });

  it("demoQuestionsDetected marks asked ids and matches SALES_QUESTIONS length", () => {
    const det = demoQuestionsDetected(["Q1", "Q15"]);
    expect(det).toHaveLength(SALES_QUESTIONS.length);
    const q1 = det.find((d) => d.questionId === "Q1");
    const q2 = det.find((d) => d.questionId === "Q2");
    expect(q1?.asked).toBe(true);
    expect(q2?.asked).toBe(false);
    expect(q1?.confidence).toBeGreaterThan(q2?.confidence ?? 0);
  });

  it("demoQuestionsDetected sets excerpt only when asked", () => {
    const det = demoQuestionsDetected(["Q3"]);
    const q3 = det.find((d) => d.questionId === "Q3");
    const q4 = det.find((d) => d.questionId === "Q4");
    expect(q3?.excerpt).toBeTruthy();
    expect(q4?.excerpt).toBeNull();
  });
});
