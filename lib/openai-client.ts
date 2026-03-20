import OpenAI, { APIError } from "openai";

/** Trim and strip accidental quotes from .env */
export function normalizeOpenAIApiKey(raw: string | undefined): string {
  if (!raw) return "";
  let k = raw.trim();
  if (
    (k.startsWith('"') && k.endsWith('"')) ||
    (k.startsWith("'") && k.endsWith("'"))
  ) {
    k = k.slice(1, -1).trim();
  }
  return k;
}

/**
 * Keys to try, in order:
 * - `OPENAI_API_KEYS` — comma-separated (no spaces inside keys)
 * - else `OPENAI_API_KEY` — single key
 */
export function getOpenAIKeyCandidates(): string[] {
  const list = process.env.OPENAI_API_KEYS?.trim();
  if (list) {
    const keys = list
      .split(",")
      .map((s) => normalizeOpenAIApiKey(s))
      .filter(Boolean);
    if (keys.length) return keys;
  }
  const one = normalizeOpenAIApiKey(process.env.OPENAI_API_KEY);
  return one ? [one] : [];
}

export function hasOpenAIKeyConfigured(): boolean {
  return getOpenAIKeyCandidates().length > 0;
}

export function isOpenAIAuthError(e: unknown): boolean {
  if (e instanceof APIError && e.status === 401) return true;
  const msg = e instanceof Error ? e.message : String(e);
  return /401|Incorrect API key|invalid.?api.?key|authentication/i.test(msg);
}

export function createOpenAIClientForKey(apiKey: string): OpenAI {
  const organization = process.env.OPENAI_ORG_ID?.trim();
  const project = process.env.OPENAI_PROJECT_ID?.trim();
  return new OpenAI({
    apiKey,
    ...(organization ? { organization } : {}),
    ...(project ? { project } : {}),
  });
}

/**
 * Default client (first key). Prefer `withOpenAIRetry` for requests if you use multiple keys.
 */
export function createOpenAIClient(): OpenAI {
  const keys = getOpenAIKeyCandidates();
  if (!keys.length) {
    throw new Error("Set OPENAI_API_KEY or OPENAI_API_KEYS in .env.local");
  }
  return createOpenAIClientForKey(keys[0]!);
}

/**
 * Run an OpenAI call; on 401, try the next key from `OPENAI_API_KEYS` / `OPENAI_API_KEY`.
 */
export async function withOpenAIRetry<T>(
  run: (client: OpenAI) => Promise<T>
): Promise<T> {
  const keys = getOpenAIKeyCandidates();
  if (!keys.length) {
    throw new Error("Set OPENAI_API_KEY or OPENAI_API_KEYS in .env.local");
  }
  let last: unknown;
  for (let i = 0; i < keys.length; i++) {
    const client = createOpenAIClientForKey(keys[i]!);
    try {
      return await run(client);
    } catch (e) {
      last = e;
      const tryNext = i < keys.length - 1 && isOpenAIAuthError(e);
      if (tryNext) continue;
      throw e;
    }
  }
  throw last;
}
