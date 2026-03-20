import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

describe("getDashboardData empty DB", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.doUnmock("@/lib/db");
  });

  it("mostMissedQuestion is placeholder when no analyzed calls", async () => {
    vi.doMock("@/lib/db", () => ({
      prisma: {
        callTranscript: {
          findMany: vi.fn().mockResolvedValue([
            { id: "1", agentName: "A", uploadedAt: new Date(), analysis: null },
          ]),
        },
      },
    }));

    const { getDashboardData } = await import("@/lib/dashboard-data");
    const data = await getDashboardData();

    expect(data.analyzedCalls).toBe(0);
    expect(data.totalCalls).toBe(1);
    expect(data.mostMissedQuestion.questionId).toBe("—");
    expect(data.mostMissedQuestion.missedCount).toBe(0);
    expect(data.mostMissedQuestion.text).toContain("No analyzed calls");
    expect(data.topPerformingRep.name).toBe("—");
  });
});
