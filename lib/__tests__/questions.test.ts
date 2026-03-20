import { describe, expect, it } from "vitest";
import { getQuestionById, getQuestionsByCategory } from "../questions";

describe("questions helpers", () => {
  it("getQuestionById finds Q1", () => {
    const q = getQuestionById("Q1");
    expect(q?.id).toBe("Q1");
    expect(q?.category).toBe("Discovery");
  });
  it("getQuestionById returns undefined for unknown", () => {
    expect(getQuestionById("Q99")).toBeUndefined();
  });
  it("getQuestionsByCategory groups by category", () => {
    const g = getQuestionsByCategory();
    expect(g.Discovery?.length).toBe(4);
    expect(g.Qualification?.length).toBe(3);
    expect(g.Sales?.length).toBe(3);
    expect(g["Objection Handling"]?.length).toBe(5);
  });
});
