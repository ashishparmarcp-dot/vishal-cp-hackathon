import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { ConnectionBadge } from "@/components/ConnectionBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/db";

/*
  Demo script (≈2 min): Landing → "Get Started" /upload → fill agent + drop .txt → Analyze Call
  → /calls → "Analyze Now" on pending row → /calls/[id]/analysis → review scores & coaching
  → Sidebar Dashboard → Rep profile → Question Analytics → Export PDF on analysis page.
*/

async function getLandingStats() {
  const [total, analyzed, avg] = await Promise.all([
    prisma.callTranscript.count(),
    prisma.callAnalysis.count(),
    prisma.callAnalysis.aggregate({ _avg: { overallScore: true } }),
  ]);
  return {
    total,
    analyzed,
    avg: Math.round((avg._avg.overallScore ?? 0) * 10) / 10,
  };
}

export default async function HomePage() {
  const stats = await getLandingStats().catch(() => ({
    total: 0,
    analyzed: 0,
    avg: 0,
  }));

  return (
    <AppShell title="Home">
      <div className="mx-auto max-w-5xl space-y-10">
        <section className="text-center">
          <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
            CallIQ — AI Call Intelligence
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
            Kitchen cabinet sales, measured and coached with AI
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
            Upload transcripts, detect Q1–Q15 coverage, and give managers a live view of team
            performance.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <ConnectionBadge />
            <Button asChild size="lg">
              <Link href="/upload">Get Started</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/dashboard">View Dashboard</Link>
            </Button>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Upload calls</CardTitle>
              <CardDescription>Drag-and-drop .txt or .pdf transcripts with metadata.</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>AI analysis</CardTitle>
              <CardDescription>GPT-4o-mini scores all 15 discovery &amp; sales questions.</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Smart coaching</CardTitle>
              <CardDescription>Coaching tips, rep heatmaps, and question-level analytics.</CardDescription>
            </CardHeader>
          </Card>
        </section>

        <section>
          <Card>
            <CardHeader>
              <CardTitle>Live stats</CardTitle>
              <CardDescription>Pulled from your local database.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-8 text-sm">
              <div>
                <div className="text-muted-foreground">Transcripts</div>
                <div className="text-2xl font-semibold">{stats.total}</div>
              </div>
              <div>
                <div className="text-muted-foreground">Analyzed</div>
                <div className="text-2xl font-semibold">{stats.analyzed}</div>
              </div>
              <div>
                <div className="text-muted-foreground">Avg score</div>
                <div className="text-2xl font-semibold">{stats.avg}%</div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </AppShell>
  );
}
