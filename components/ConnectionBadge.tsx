"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";

export function ConnectionBadge() {
  const [state, setState] = useState<
    | { status: "loading" }
    | { status: "ok"; latency?: number }
    | { status: "err"; message: string }
  >({ status: "loading" });

  useEffect(() => {
    fetch("/api/test-connection")
      .then((r) => r.json())
      .then((d: { connected?: boolean; latency?: number; error?: string }) => {
        if (d.connected) setState({ status: "ok", latency: d.latency });
        else setState({ status: "err", message: d.error ?? "API error" });
      })
      .catch(() => setState({ status: "err", message: "Network error" }));
  }, []);

  if (state.status === "loading") {
    return <Badge variant="secondary">Checking AI…</Badge>;
  }
  if (state.status === "ok") {
    return (
      <Badge className="bg-emerald-600 hover:bg-emerald-600">
        AI Connected{state.latency != null ? ` (${state.latency}ms)` : ""}
      </Badge>
    );
  }
  return <Badge variant="destructive">API Error: {state.message}</Badge>;
}
