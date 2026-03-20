import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  getOpenAIKeyCandidates,
  isOpenAIAuthError,
  normalizeOpenAIApiKey,
} from "../openai-client";

describe("normalizeOpenAIApiKey", () => {
  it("trims whitespace", () => {
    expect(normalizeOpenAIApiKey("  sk-test  ")).toBe("sk-test");
  });
  it("strips double quotes", () => {
    expect(normalizeOpenAIApiKey('"sk-proj-abc"')).toBe("sk-proj-abc");
  });
  it("strips single quotes", () => {
    expect(normalizeOpenAIApiKey("'sk-key'")).toBe("sk-key");
  });
  it("returns empty for undefined", () => {
    expect(normalizeOpenAIApiKey(undefined)).toBe("");
  });
});

describe("getOpenAIKeyCandidates", () => {
  let prevKeys: string | undefined;
  let prevSingle: string | undefined;

  beforeEach(() => {
    prevKeys = process.env.OPENAI_API_KEYS;
    prevSingle = process.env.OPENAI_API_KEY;
  });

  afterEach(() => {
    if (prevKeys === undefined) delete process.env.OPENAI_API_KEYS;
    else process.env.OPENAI_API_KEYS = prevKeys;
    if (prevSingle === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = prevSingle;
  });

  it("uses OPENAI_API_KEYS comma list", () => {
    process.env.OPENAI_API_KEYS = "key-a,key-b";
    delete process.env.OPENAI_API_KEY;
    expect(getOpenAIKeyCandidates()).toEqual(["key-a", "key-b"]);
  });
  it("falls back to OPENAI_API_KEY", () => {
    delete process.env.OPENAI_API_KEYS;
    process.env.OPENAI_API_KEY = "solo-key";
    expect(getOpenAIKeyCandidates()).toEqual(["solo-key"]);
  });
});

describe("isOpenAIAuthError", () => {
  it("detects 401 in message", () => {
    expect(isOpenAIAuthError(new Error("401 Incorrect API key"))).toBe(true);
  });
  it("returns false for other errors", () => {
    expect(isOpenAIAuthError(new Error("rate limit"))).toBe(false);
  });
});
