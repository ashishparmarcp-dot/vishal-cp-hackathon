"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { downloadCallReportPdf } from "@/components/CallReportPDF";
import { SALES_QUESTIONS } from "@/lib/types";

type Row = { questionId: string; asked?: boolean; confidence?: number; excerpt?: string | null };

export function ExportPdfButton(props: {
  agentName: string;
  date: string;
  score: number;
  summary: string;
  questions: Row[];
  tips: string[];
}) {
  const [loading, setLoading] = useState(false);
  async function run() {
    setLoading(true);
    try {
      const rows = SALES_QUESTIONS.map((q) => {
        const r = props.questions.find((x) => x.questionId === q.id);
        return {
          q: `${q.id}: ${q.text}`,
          asked: r?.asked ? "Yes" : "No",
          conf: r?.confidence != null ? `${Math.round(r.confidence)}%` : "—",
        };
      });
      await downloadCallReportPdf(
        {
          agentName: props.agentName,
          date: props.date,
          score: Math.round(props.score),
          summary: props.summary,
          rows,
          tips: props.tips,
        },
        `calliq-${props.agentName.replace(/\s+/g, "-")}.pdf`
      );
      toast.success("PDF downloaded");
    } catch {
      toast.error("PDF export failed");
    } finally {
      setLoading(false);
    }
  }
  return (
    <Button variant="outline" size="sm" disabled={loading} onClick={() => void run()}>
      {loading ? "Exporting…" : "Export PDF"}
    </Button>
  );
}
