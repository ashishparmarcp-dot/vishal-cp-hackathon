import { hasOpenAIKeyConfigured, withOpenAIRetry } from "@/lib/openai-client";
import { NextRequest, NextResponse } from "next/server";

type Msg = { role: "user" | "assistant" | "system"; content: string };

export async function POST(req: NextRequest) {
  let body: { messages?: Msg[]; repContext?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const messages = body.messages?.filter((m) => m.role && m.content) ?? [];
  if (!messages.length) {
    return NextResponse.json({ error: "messages required" }, { status: 400 });
  }

  if (!hasOpenAIKeyConfigured()) {
    return NextResponse.json({ error: "OPENAI_API_KEY missing" }, { status: 500 });
  }

  const system: Msg = {
    role: "system",
    content: body.repContext
      ? `You are a sales coaching AI for kitchen cabinet sales.\nContext about this rep:\n${body.repContext}\nAnswer with specific, actionable advice. Keep answers concise.`
      : "You are a sales coaching AI for kitchen cabinet sales. You may receive summarized call performance context. Answer with specific, actionable advice. Keep answers concise.",
  };

  const completion = await withOpenAIRetry((openai) =>
    openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [system, ...messages].map((m) => ({
        role: m.role,
        content: m.content,
      })),
      temperature: 0.4,
    })
  );

  const text = completion.choices[0]?.message?.content ?? "";
  return NextResponse.json({ reply: text });
}
