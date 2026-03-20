"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

type Props = {
  className?: string;
  variant?: "default" | "secondary" | "outline";
  size?: "default" | "sm" | "lg";
};

export function DashboardSampleLoader({
  className,
  variant = "default",
  size = "default",
}: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function load() {
    setBusy(true);
    setMsg(null);
    try {
      const r = await fetch("/api/demo/seed-dashboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      const j = (await r.json()) as { ok?: boolean; error?: string; message?: string };
      if (!j.ok) throw new Error(j.error || "Seed failed");
      setMsg(j.message ?? "Done");
      router.refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={className}>
      <Button type="button" variant={variant} size={size} disabled={busy} onClick={load}>
        {busy ? "Loading…" : "Load sample dashboard data"}
      </Button>
      {msg ? <p className="mt-2 text-sm text-muted-foreground">{msg}</p> : null}
    </div>
  );
}
