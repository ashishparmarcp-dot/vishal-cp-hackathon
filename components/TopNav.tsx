"use client";

import { useRouter } from "next/navigation";
import { Bell, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export function TopNav({ title }: { title: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [pending, setPending] = useState(0);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then((d) => {
        const t = d.totalTranscripts ?? 0;
        const a = d.totalCallsAnalyzed ?? 0;
        setPending(Math.max(0, t - a));
      })
      .catch(() => {});
  }, []);

  return (
    <header className="sticky top-0 z-20 flex min-h-14 items-center justify-between gap-4 border-b bg-background/95 px-4 py-2 backdrop-blur md:pl-[15.5rem]">
      <h1 className="truncate text-xl font-semibold tracking-tight">{title}</h1>
      <div className="flex max-w-md flex-1 items-center gap-2">
        <div className="relative hidden flex-1 sm:block">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            className="h-10 pl-8 text-base"
            placeholder="Search calls (agent)…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && q.trim()) {
                router.push(`/calls?agent=${encodeURIComponent(q.trim())}`);
              }
            }}
          />
        </div>
        <button
          type="button"
          className="relative rounded-md p-2 hover:bg-muted"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          {pending > 0 ? (
            <Badge className="absolute -right-1 -top-1 h-5 min-w-5 px-1 text-[10px]">
              {pending > 9 ? "9+" : pending}
            </Badge>
          ) : null}
        </button>
        <Avatar className="h-8 w-8">
          <AvatarFallback className="text-xs">M</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
