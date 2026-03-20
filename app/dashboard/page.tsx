import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { BreadcrumbNav } from "@/components/BreadcrumbNav";
import { KpiCard } from "@/components/DashboardStats";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { prisma } from "@/lib/db";
import { getDashboardData, getRecentAnalyzedCalls } from "@/lib/dashboard-data";
import { seedDashboardSampleRecords } from "@/lib/seed-dashboard-samples";
import { DashboardCharts } from "./dashboard-charts";
import { RecentAnalyzedCallsTable } from "./recent-calls";

export default async function DashboardPage() {
  let data = await getDashboardData();
  let recent = await getRecentAnalyzedCalls(12);

  const autoSeedDev =
    process.env.NODE_ENV === "development" &&
    process.env.DISABLE_AUTO_DASHBOARD_SEED !== "true" &&
    data.analyzedCalls === 0;

  if (autoSeedDev) {
    const { created } = await seedDashboardSampleRecords(prisma);
    if (created > 0) {
      [data, recent] = await Promise.all([getDashboardData(), getRecentAnalyzedCalls(12)]);
    }
  }

  const topRepHref =
    data.analyzedCalls > 0 && data.topPerformingRep.name !== "—"
      ? `/reps/${encodeURIComponent(data.topPerformingRep.name)}`
      : undefined;

  return (
    <AppShell title="Dashboard">
      <BreadcrumbNav items={[{ label: "Home", href: "/" }, { label: "Dashboard" }]} />
      <div className="mb-8 rounded-xl border border-border/80 bg-gradient-to-br from-muted/40 via-background to-background px-5 py-6 shadow-sm">
        <p className="text-sm font-medium text-muted-foreground">Performance overview</p>
        <p className="mt-1 max-w-2xl text-base text-foreground">
          Charts are interactive: use{" "}
          <span className="font-medium">7d / 30d</span>, drag the{" "}
          <span className="font-medium">brush</span> on the trend, click categories, missed bars, or rep bars
          to explore.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button asChild variant="secondary" size="sm">
            <Link href="/analytics/questions">Question analytics</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/reps">All reps</Link>
          </Button>
        </div>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard title="Calls analyzed" value={data.analyzedCalls} hint={`${data.totalCalls} uploads total`} href="/calls" />
        <KpiCard title="Average score" value={`${data.avgOverallScore}%`} hint="Across analyzed calls" />
        <KpiCard
          title="Top performer"
          value={data.topPerformingRep.name}
          hint={
            data.analyzedCalls === 0 ? "No analyzed calls yet" : `~${data.topPerformingRep.score}% avg`
          }
          href={topRepHref}
        />
        <KpiCard
          title="Hot missed topic"
          value={data.mostMissedQuestion.questionId}
          hint={
            data.analyzedCalls === 0
              ? data.mostMissedQuestion.text
              : data.mostMissedQuestion.text.length > 48
                ? `${data.mostMissedQuestion.text.slice(0, 48)}…`
                : data.mostMissedQuestion.text
          }
          href={data.analyzedCalls > 0 ? "/analytics/questions" : undefined}
        />
      </div>

      <DashboardCharts data={data} />

      <section className="mt-10">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Recent analyzed calls</h2>
            <p className="text-sm text-muted-foreground">
              Open transcript or full AI analysis for any row.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/calls">All calls</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/upload">Upload</Link>
            </Button>
          </div>
        </div>
        <RecentAnalyzedCallsTable rows={recent} />
      </section>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card shadow-sm transition-shadow hover:shadow-md">
          <div className="border-b bg-muted/30 px-4 py-3 text-base font-semibold">Rep leaderboard</div>
          <Table className="text-base">
            <TableHeader>
              <TableRow>
                <TableHead>#</TableHead>
                <TableHead>Rep</TableHead>
                <TableHead>Calls</TableHead>
                <TableHead>Avg</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.repLeaderboard.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                    No reps with analyzed calls yet.
                  </TableCell>
                </TableRow>
              ) : (
                data.repLeaderboard.map((r, i) => (
                  <TableRow key={r.name}>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell>
                      <Link className="text-blue-600 hover:underline" href={`/reps/${encodeURIComponent(r.name)}`}>
                        {r.name}
                      </Link>
                    </TableCell>
                    <TableCell>{r.callCount}</TableCell>
                    <TableCell
                      className={
                        r.avgScore >= 80
                          ? "text-emerald-600"
                          : r.avgScore >= 60
                            ? "text-amber-600"
                            : "text-rose-600"
                      }
                    >
                      {r.avgScore}%
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
          <div className="mb-2 text-base font-semibold">Most missed questions (detail)</div>
          <ul className="space-y-2 text-base">
            {data.missedByQuestion.slice(0, 8).map((m) => (
              <li key={m.questionId} className="flex justify-between gap-2 border-b border-dashed pb-1">
                <span className="font-mono">{m.questionId}</span>
                <span className="text-muted-foreground">{m.missedCount} misses</span>
              </li>
            ))}
          </ul>
          {data.analyzedCalls > 0 ? (
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Insight: strengthen coaching on {data.mostMissedQuestion.questionId} — frequently missed across
              calls.
            </p>
          ) : (
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Load sample data or analyze calls to see which questions reps skip most often.
            </p>
          )}
        </div>
      </div>
    </AppShell>
  );
}
