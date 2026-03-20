"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { BreadcrumbNav } from "@/components/BreadcrumbNav";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";

type Msg = { role: "user" | "assistant"; content: string };

const starters = [
  "Why am I missing budget questions?",
  "How can I improve my objection handling?",
  "What did top performers do differently?",
];

export default function CoachingChatPage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(false);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    const next: Msg[] = [...messages, { role: "user", content: trimmed }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/coaching-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? res.statusText);
      setMessages([...next, { role: "assistant", content: data.reply ?? "" }]);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell title="Coaching chat">
      <BreadcrumbNav items={[{ label: "Home", href: "/" }, { label: "Coaching" }]} />
      <div className="mx-auto flex max-w-3xl flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          {starters.map((s) => (
            <Button key={s} size="sm" variant="outline" onClick={() => void send(s)}>
              {s}
            </Button>
          ))}
        </div>
        <div className="min-h-[320px] space-y-3 rounded-xl border bg-card p-4">
          {messages.length === 0 ? (
            <p className="text-sm text-muted-foreground">Ask anything about kitchen cabinet sales coaching.</p>
          ) : null}
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex ${m.role === "user" ? "justify-start" : "justify-end"}`}
            >
              <Card
                className={`max-w-[85%] ${m.role === "user" ? "bg-muted" : "bg-blue-600 text-white"}`}
              >
                <CardContent className="p-3 text-sm">{m.content}</CardContent>
              </Card>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <Textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Your question…"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send(input);
              }
            }}
          />
          <Button disabled={loading} onClick={() => void send(input)}>
            Send
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
