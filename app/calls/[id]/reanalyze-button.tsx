"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ReanalyzeButton({ id, hasAnalysis }: { id: string; hasAnalysis: boolean }) {
  const [loading, setLoading] = useState(false);
  async function run() {
    if (hasAnalysis && !confirm("Delete existing analysis and re-run?")) return;
    setLoading(true);
    try {
      const res = await fetch("/api/analyze-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcriptId: id, force: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? res.statusText);
      toast.success("Re-analyzed");
      window.location.href = `/calls/${id}/analysis`;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }
  return (
    <Button size="sm" variant="outline" disabled={loading} onClick={() => void run()}>
      {loading ? "Working…" : "Re-analyze"}
    </Button>
  );
}
