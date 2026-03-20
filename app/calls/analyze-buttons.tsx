"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function AnalyzeBatchButton({ ids }: { ids: string[] }) {
  const [loading, setLoading] = useState(false);
  async function run() {
    setLoading(true);
    try {
      const res = await fetch("/api/analyze-call/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcriptIds: ids }),
      });
      if (!res.ok) throw new Error(await res.text());
      toast.success("Batch analysis finished");
      window.location.reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }
  return (
    <Button size="sm" disabled={loading} onClick={() => void run()}>
      {loading ? "Analyzing…" : "Analyze visible pending"}
    </Button>
  );
}

export function AnalyzeOneButton({ id }: { id: string }) {
  const [loading, setLoading] = useState(false);
  async function run() {
    setLoading(true);
    try {
      const res = await fetch("/api/analyze-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcriptId: id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? res.statusText);
      toast.success(data.cached ? "Already analyzed" : "Analysis complete");
      window.location.href = `/calls/${id}/analysis`;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }
  return (
    <Button
      size="sm"
      variant="secondary"
      className="w-full"
      disabled={loading}
      onClick={() => void run()}
    >
      {loading ? "Analyzing…" : "Analyze now"}
    </Button>
  );
}
