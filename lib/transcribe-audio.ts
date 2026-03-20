import { toFile } from "openai";
import {
  hasOpenAIKeyConfigured,
  withOpenAIRetry,
} from "@/lib/openai-client";

/** OpenAI Speech-to-Text supported formats (see platform docs). */
export const AUDIO_EXTENSIONS = new Set([
  ".flac",
  ".m4a",
  ".mp3",
  ".mp4",
  ".mpeg",
  ".mpga",
  ".oga",
  ".ogg",
  ".wav",
  ".webm",
]);

export const MAX_AUDIO_BYTES = 25 * 1024 * 1024;

export function isAudioFileName(fileName: string): boolean {
  const i = fileName.lastIndexOf(".");
  const ext = i >= 0 ? fileName.slice(i).toLowerCase() : "";
  return AUDIO_EXTENSIONS.has(ext);
}

/**
 * Transcribe call audio to plain text (used as transcript body).
 * Model: `TRANSCRIPTION_MODEL` env or `whisper-1`.
 */
export async function transcribeAudioBuffer(
  buffer: Buffer,
  fileName: string
): Promise<string> {
  if (!hasOpenAIKeyConfigured()) throw new Error("OPENAI_API_KEY is not set");

  if (buffer.length > MAX_AUDIO_BYTES) {
    throw new Error(`Audio exceeds ${MAX_AUDIO_BYTES / (1024 * 1024)}MB limit`);
  }

  const model = process.env.TRANSCRIPTION_MODEL?.trim() || "whisper-1";
  const lang = process.env.TRANSCRIPTION_LANGUAGE?.trim();

  return withOpenAIRetry(async (openai) => {
    const file = await toFile(buffer, fileName);
    const result = (await openai.audio.transcriptions.create({
      file,
      model,
      language: lang || undefined,
    })) as string | { text?: string };

    if (typeof result === "string") return result.trim();
    const text = result.text;
    return typeof text === "string" ? text.trim() : "";
  });
}
