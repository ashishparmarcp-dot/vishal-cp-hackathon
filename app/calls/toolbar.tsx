"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function CallsToolbar() {
  const router = useRouter();
  const sp = useSearchParams();
  const [agent, setAgent] = useState(sp.get("agent") ?? "");
  const status = sp.get("status") ?? "";

  function apply() {
    const p = new URLSearchParams();
    if (agent.trim()) p.set("agent", agent.trim());
    if (status) p.set("status", status);
    router.push(`/calls?${p.toString()}`);
  }

  return (
    <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end">
      <div className="flex-1 space-y-1">
        <label className="text-xs text-muted-foreground">Agent</label>
        <Input value={agent} onChange={(e) => setAgent(e.target.value)} placeholder="Filter by name" />
      </div>
      <div className="flex gap-2">
        <Button type="button" variant={!status ? "default" : "outline"} size="sm" onClick={() => router.push("/calls")}>
          All
        </Button>
        <Button
          type="button"
          variant={status === "pending" ? "default" : "outline"}
          size="sm"
          onClick={() => router.push("/calls?status=pending")}
        >
          Pending
        </Button>
        <Button
          type="button"
          variant={status === "analyzed" ? "default" : "outline"}
          size="sm"
          onClick={() => router.push("/calls?status=analyzed")}
        >
          Analyzed
        </Button>
        <Button type="button" size="sm" onClick={apply}>
          Search
        </Button>
      </div>
    </div>
  );
}
