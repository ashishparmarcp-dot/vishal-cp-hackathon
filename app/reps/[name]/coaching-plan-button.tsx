"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function CoachingPlanButton({ repName, analysisIds }: { repName: string; analysisIds: string[] }) {
  const [loading, setLoading] = useState(false);
  const [points, setPoints] = useState<string[] | null>(null);
  async function run() {
    setLoading(true);
    try {
      const res = await fetch("/api/coaching-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repName, analysisIds }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? res.statusText);
      setPoints(data.points ?? []);
      toast.success("Plan generated");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="space-y-3">
      <Button size="sm" disabled={loading || analysisIds.length === 0} onClick={() => void run()}>
        {loading ? "Generating…" : "Generate AI coaching plan"}
      </Button>
      {points?.length ? (
        <ol className="list-decimal space-y-2 pl-5 text-sm">
          {points.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}
