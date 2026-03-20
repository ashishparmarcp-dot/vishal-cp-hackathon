import { prisma } from "@/lib/db";
import { extractTextFromPdfBuffer } from "@/lib/pdf-text";
import {
  isAudioFileName,
  MAX_AUDIO_BYTES,
  transcribeAudioBuffer,
} from "@/lib/transcribe-audio";
import { NextRequest, NextResponse } from "next/server";

const MAX_TEXT_PDF_BYTES = 10 * 1024 * 1024;

function cleanText(text: string) {
  return text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").replace(/[ \t]+/g, " ").trim();
}

function guessFromTranscript(text: string) {
  const agentMatch = text.match(/\b(?:Agent|Rep|Sales|Advisor)\s*:\s*([^\n]+)/i);
  const dateMatch = text.match(
    /\b(\d{1,2}\/\d{1,2}\/\d{2,4}|\d{4}-\d{2}-\d{2})\b/
  );
  const words = text.split(/\s+/).filter(Boolean).length;
  const estDuration = Math.max(1, Math.round(words / 130));
  return {
    guessedAgent: agentMatch?.[1]?.trim(),
    guessedDate: dateMatch?.[1],
    wordCount: words,
    estDuration,
  };
}

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "file is required" }, { status: 400 });
    }

    const lower = file.name.toLowerCase();
    const isAudio = isAudioFileName(file.name);
    const maxBytes = isAudio ? MAX_AUDIO_BYTES : MAX_TEXT_PDF_BYTES;
    if (file.size > maxBytes) {
      return NextResponse.json(
        {
          error: isAudio
            ? `Audio too large (max ${MAX_AUDIO_BYTES / (1024 * 1024)}MB)`
            : "File too large (max 10MB)",
        },
        { status: 413 }
      );
    }

    const agentName = String(form.get("agentName") ?? "").trim();
    if (!agentName) {
      return NextResponse.json({ error: "agentName is required" }, { status: 400 });
    }

    const customerName = String(form.get("customerName") ?? "").trim() || null;
    const callDateRaw = String(form.get("callDate") ?? "").trim();
    const durationRaw = form.get("duration");
    const durationNum =
      durationRaw != null && String(durationRaw) !== ""
        ? Number(durationRaw)
        : undefined;

    const buf = Buffer.from(await file.arrayBuffer());
    let rawText: string;

    if (lower.endsWith(".txt")) {
      rawText = buf.toString("utf8");
    } else if (lower.endsWith(".pdf")) {
      try {
        rawText = await extractTextFromPdfBuffer(buf);
      } catch {
        return NextResponse.json({ error: "Could not parse PDF" }, { status: 422 });
      }
    } else if (isAudio) {
      try {
        rawText = await transcribeAudioBuffer(buf, file.name);
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Transcription failed";
        return NextResponse.json({ error: msg }, { status: 422 });
      }
    } else {
      return NextResponse.json(
        {
          error:
            "Invalid file type — use .txt, .pdf, or audio (.mp3, .wav, .m4a, .webm, …)",
        },
        { status: 415 }
      );
    }

    rawText = cleanText(rawText);
    if (!rawText) {
      return NextResponse.json({ error: "Transcript is empty" }, { status: 422 });
    }

    const hints = guessFromTranscript(rawText);
    const callDate = callDateRaw
      ? new Date(callDateRaw)
      : hints.guessedDate
        ? new Date(hints.guessedDate)
        : null;
    const callDuration =
      durationNum != null && !Number.isNaN(durationNum)
        ? Math.round(durationNum)
        : hints.estDuration;

    const created = await prisma.callTranscript.create({
      data: {
        fileName: file.name,
        rawText,
        agentName,
        customerName,
        callDuration,
        callDate: callDate && !Number.isNaN(callDate.getTime()) ? callDate : null,
      },
    });

    const preview = rawText.slice(0, 500);
    return NextResponse.json({
      success: true,
      transcriptId: created.id,
      wordCount: hints.wordCount,
      preview,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Database or server error" }, { status: 500 });
  }
}
