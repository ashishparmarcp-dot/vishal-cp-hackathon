import { NextRequest, NextResponse } from "next/server";

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function POST(req: NextRequest) {
  let body: { transcriptIds?: string[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const ids = body.transcriptIds;
  if (!Array.isArray(ids) || ids.length === 0) {
    return NextResponse.json({ error: "transcriptIds array required" }, { status: 400 });
  }

  const origin = req.nextUrl.origin;
  const results: { transcriptId: string; ok: boolean; error?: string }[] = [];

  for (let i = 0; i < ids.length; i++) {
    const transcriptId = ids[i];
    try {
      const res = await fetch(`${origin}/api/analyze-call`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcriptId }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        results.push({
          transcriptId,
          ok: false,
          error: (j as { error?: string }).error ?? res.statusText,
        });
      } else {
        results.push({ transcriptId, ok: true });
      }
    } catch (e) {
      results.push({
        transcriptId,
        ok: false,
        error: e instanceof Error ? e.message : "Request failed",
      });
    }
    if (i < ids.length - 1) await delay(1000);
  }

  return NextResponse.json({ results });
}
