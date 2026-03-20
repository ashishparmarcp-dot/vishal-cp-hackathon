"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { BreadcrumbNav } from "@/components/BreadcrumbNav";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SALES_QUESTIONS, type AnalysisResult } from "@/lib/types";

export default function LivePage() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const askedSet = useMemo(() => {
    const s = new Set<string>();
    result?.questionsAnalysis.forEach((q) => {
      if (q.detected) s.add(q.questionId);
    });
    return s;
  }, [result]);

  const missingBudget = !askedSet.has("Q7");

  async function analyze() {
    setLoading(true);
    try {
      const res = await fetch("/api/live-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? res.statusText);
      setResult(data as AnalysisResult);
      toast.success("Updated");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  const scoreColor =
    (result?.overallScore ?? 0) >= 75 ? "text-emerald-600" : (result?.overallScore ?? 0) >= 50 ? "text-amber-600" : "text-rose-600";

  return (
    <AppShell title="Live call mode">
      <BreadcrumbNav items={[{ label: "Home", href: "/" }, { label: "Live" }]} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Transcript so far</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              rows={14}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste transcript snippets as the call progresses…"
            />
            <Button disabled={loading} onClick={() => void analyze()}>
              {loading ? "Analyzing…" : "Analyze so far"}
            </Button>
            {missingBudget && result ? (
              <p className="text-sm text-amber-700 dark:text-amber-400">
                Coaching: you have not covered budget yet (Q7) — ask it when appropriate.
              </p>
            ) : null}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Q1–Q15 checklist
              {result ? (
                <span className={`text-2xl font-bold ${scoreColor}`}>
                  {Math.round(result.overallScore)}%
                </span>
              ) : null}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {SALES_QUESTIONS.map((q) => (
                <Badge
                  key={q.id}
                  variant={askedSet.has(q.id) ? "default" : "secondary"}
                  className={askedSet.has(q.id) ? "bg-emerald-600" : ""}
                >
                  {q.id}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
