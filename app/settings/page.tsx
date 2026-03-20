"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { BreadcrumbNav } from "@/components/BreadcrumbNav";
import { ConnectionBadge } from "@/components/ConnectionBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { SALES_QUESTIONS } from "@/lib/types";

export default function SettingsPage() {
  const [flags, setFlags] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(SALES_QUESTIONS.map((q) => [q.id, true]))
  );
  const [seeding, setSeeding] = useState(false);

  return (
    <AppShell title="Settings">
      <BreadcrumbNav items={[{ label: "Home", href: "/" }, { label: "Settings" }]} />
      <div className="mx-auto max-w-2xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>API status</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-3">
            <ConnectionBadge />
            <p className="text-sm text-muted-foreground">Uses OPENAI_API_KEY from .env.local</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Question library (UI toggle — informational)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {SALES_QUESTIONS.map((q) => (
              <div key={q.id} className="flex items-center justify-between gap-4 border-b pb-2">
                <div>
                  <div className="font-mono text-xs">{q.id}</div>
                  <div className="text-sm">{q.text}</div>
                </div>
                <Switch
                  checked={flags[q.id] ?? true}
                  onCheckedChange={(v) => setFlags((f) => ({ ...f, [q.id]: v }))}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Demo data</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">
              Add <strong>7 pre-built analyzed calls</strong> (no OpenAI) so charts and the dashboard
              &quot;Recent analyzed calls&quot; table fill in immediately.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                disabled={seeding}
                onClick={async () => {
                  setSeeding(true);
                  try {
                    const res = await fetch("/api/demo/seed-dashboard", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ force: false }),
                    });
                    const j = (await res.json()) as { ok?: boolean; message?: string; error?: string };
                    if (!res.ok) throw new Error(j.error ?? "Request failed");
                    toast.success(j.message ?? "Done");
                    window.location.href = "/dashboard";
                  } catch (e) {
                    toast.error(e instanceof Error ? e.message : "Failed");
                  } finally {
                    setSeeding(false);
                  }
                }}
              >
                {seeding ? "Loading…" : "Load sample dashboard data"}
              </Button>
              <Button
                variant="secondary"
                disabled={seeding}
                onClick={async () => {
                  if (!confirm("Replace existing demo seed calls with fresh data?")) return;
                  setSeeding(true);
                  try {
                    const res = await fetch("/api/demo/seed-dashboard", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ force: true }),
                    });
                    const j = (await res.json()) as { ok?: boolean; message?: string; error?: string };
                    if (!res.ok) throw new Error(j.error ?? "Request failed");
                    toast.success(j.message ?? "Refreshed");
                    window.location.href = "/dashboard";
                  } catch (e) {
                    toast.error(e instanceof Error ? e.message : "Failed");
                  } finally {
                    setSeeding(false);
                  }
                }}
              >
                Refresh demo calls
              </Button>
            </div>
            <div className="flex flex-wrap gap-3 border-t pt-4">
            <Button
              variant="destructive"
              onClick={async () => {
                if (!confirm("Delete all transcripts and analyses?")) return;
                const res = await fetch("/api/settings/reset-demo", { method: "POST" });
                if (!res.ok) toast.error("Reset failed");
                else {
                  toast.success("Database cleared");
                  window.location.href = "/";
                }
              }}
            >
              Reset demo data
            </Button>
            <Button variant="outline" asChild>
              <a href="/api/export/csv">Export all data (CSV)</a>
            </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
