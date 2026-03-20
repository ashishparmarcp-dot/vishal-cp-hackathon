/**
 * Import every .txt / .pdf / audio from ../call-recording into CallTranscript.
 * Audio is transcribed with OpenAI Speech-to-Text (requires OPENAI_API_KEY).
 *
 * Run from call-intelligence-platform root:
 *   npx tsx scripts/import-call-recordings.ts
 *
 * Optional: CALL_RECORDINGS_DIR=absolute\path\to\folder
 * Optional: TRANSCRIPTION_MODEL=whisper-1 (default) or gpt-4o-mini-transcribe
 */

import dotenv from "dotenv";
import fs from "fs/promises";
import path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env.local") });
dotenv.config();

import { prisma } from "../lib/db";
import { extractTextFromPdfBuffer } from "../lib/pdf-text";
import {
  isAudioFileName,
  MAX_AUDIO_BYTES,
  transcribeAudioBuffer,
} from "../lib/transcribe-audio";

const MAX_TEXT_PDF_BYTES = 10 * 1024 * 1024;

function cleanText(text: string) {
  return text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").replace(/[ \t]+/g, " ").trim();
}

function guessAgentFromText(text: string) {
  const m = text.match(/\b(?:Agent|Rep|Sales|Advisor)\s*:\s*([^\n]+)/i);
  return m?.[1]?.trim() ?? null;
}

function estimateMinutes(wordCount: number) {
  return Math.max(1, Math.round(wordCount / 130));
}

async function walkFiles(dir: string): Promise<string[]> {
  const out: string[] = [];
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    console.error("Cannot read folder:", dir);
    return out;
  }
  for (const e of entries) {
    if (e.name.startsWith(".")) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      out.push(...(await walkFiles(full)));
    } else {
      out.push(full);
    }
  }
  return out;
}

function isTextOrPdf(filePath: string) {
  const low = filePath.toLowerCase();
  return low.endsWith(".txt") || low.endsWith(".pdf");
}

async function main() {
  const dir =
    process.env.CALL_RECORDINGS_DIR?.trim() ||
    path.resolve(process.cwd(), "..", "call-recording");

  console.log("Scanning:", dir);

  const all = await walkFiles(dir);
  const targets = all.filter((f) => isTextOrPdf(f) || isAudioFileName(path.basename(f)));

  if (targets.length === 0) {
    console.log(
      "No .txt, .pdf, or audio files found. Add recordings to:",
      dir
    );
    process.exit(0);
  }

  let created = 0;
  let skipped = 0;

  for (const filePath of targets) {
    const fileName = path.basename(filePath);
    const stat = await fs.stat(filePath);
    const audio = isAudioFileName(fileName);
    const maxSize = audio ? MAX_AUDIO_BYTES : MAX_TEXT_PDF_BYTES;
    if (stat.size > maxSize) {
      console.warn(
        "Skip (too large):",
        fileName,
        `(${stat.size} bytes, max ${maxSize})`
      );
      skipped += 1;
      continue;
    }

    const existing = await prisma.callTranscript.findFirst({
      where: { fileName },
    });
    if (existing) {
      console.log("Skip (already in DB):", fileName);
      skipped += 1;
      continue;
    }

    const buf = await fs.readFile(filePath);
    let rawText: string;

    if (fileName.toLowerCase().endsWith(".txt")) {
      rawText = buf.toString("utf8");
    } else if (fileName.toLowerCase().endsWith(".pdf")) {
      try {
        rawText = await extractTextFromPdfBuffer(buf);
      } catch (e) {
        console.warn("Skip (PDF parse error):", fileName, e);
        skipped += 1;
        continue;
      }
    } else if (audio) {
      if (!process.env.OPENAI_API_KEY?.trim() && !process.env.OPENAI_API_KEYS?.trim()) {
        console.error("OPENAI_API_KEY or OPENAI_API_KEYS required to transcribe audio:", fileName);
        skipped += 1;
        continue;
      }
      try {
        console.log("Transcribing audio:", fileName, "…");
        rawText = await transcribeAudioBuffer(buf, fileName);
      } catch (e) {
        console.warn("Skip (transcription failed):", fileName, e);
        skipped += 1;
        continue;
      }
    } else {
      skipped += 1;
      continue;
    }

    rawText = cleanText(rawText);
    if (!rawText) {
      console.warn("Skip (empty transcript):", fileName);
      skipped += 1;
      continue;
    }

    const words = rawText.split(/\s+/).filter(Boolean).length;
    const agentName =
      guessAgentFromText(rawText) ||
      path.basename(fileName, path.extname(fileName)).replace(/[-_]+/g, " ").trim() ||
      "Imported";

    await prisma.callTranscript.create({
      data: {
        fileName,
        rawText,
        agentName,
        customerName: null,
        callDuration: estimateMinutes(words),
        callDate: stat.mtime,
      },
    });

    console.log("Imported:", fileName, "→", agentName, `(${words} words)`);
    created += 1;
  }

  console.log(`Done. Created ${created}, skipped ${skipped}.`);
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
