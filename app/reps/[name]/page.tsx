import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { BreadcrumbNav } from "@/components/BreadcrumbNav";
import { ScoreBar } from "@/components/ScoreBar";
import { prisma } from "@/lib/db";
import { SALES_QUESTIONS } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CoachingPlanButton } from "./coaching-plan-button";
import { RepTrendChart } from "./rep-trend-chart";

type Props = { params: { name: string } };

export default async function RepPage({ params }: Props) {
  const repName = decodeURIComponent(params.name);
  const transcripts = await prisma.callTranscript.findMany({
    where: { agentName: repName },
    include: { analysis: true },
    orderBy: { uploadedAt: "desc" },
  });
  if (transcripts.length === 0) notFound();

  const analyzed = transcripts.filter((t) => t.analysis);
  const avg =
    analyzed.length > 0
      ? analyzed.reduce((s, t) => s + (t.analysis?.overallScore ?? 0), 0) / analyzed.length
      : 0;

  const last10 = analyzed.slice(0, 10).reverse();
  const heatmapRows = SALES_QUESTIONS.map((q) => ({
    qid: q.id,
    cells: last10.map((t) => {
      const det = t.analysis?.questionsDetected as { questionId: string; asked?: boolean }[] | undefined;
      const row = det?.find((d) => d.questionId === q.id);
      return Boolean(row?.asked);
    }),
  }));

  const allReps = await prisma.callTranscript.findMany({
    where: { agentName: { not: null }, analysis: { isNot: null } },
    select: { agentName: true, analysis: { select: { overallScore: true } } },
  });
  const repAvgs = new Map<string, number[]>();
  for (const r of allReps) {
    const n = (r.agentName ?? "").trim();
    if (!n || r.analysis == null) continue;
    if (!repAvgs.has(n)) repAvgs.set(n, []);
    repAvgs.get(n)!.push(r.analysis.overallScore);
  }
  const ranked = Array.from(repAvgs.entries())
    .map(([n, scores]) => ({
      n,
      avg: scores.reduce((a, b) => a + b, 0) / scores.length,
    }))
    .sort((a, b) => b.avg - a.avg);
  const rank = ranked.findIndex((x) => x.n === repName) + 1;

  const trend = last10.map((t, i) => ({
    label: `Call ${i + 1}`,
    score: t.analysis?.overallScore ?? 0,
  }));

  const analysisIds = analyzed.map((t) => t.analysis!.id);

  const initials = repName
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <AppShell title={repName}>
      <BreadcrumbNav
        items={[{ label: "Home", href: "/" }, { label: "Reps", href: "/reps" }, { label: repName }]}
      />

      <Card className="mb-6">
        <CardHeader className="flex flex-row items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-lg font-bold text-white">
            {initials}
          </div>
          <div>
            <CardTitle className="text-2xl">{repName}</CardTitle>
            <p className="text-sm text-muted-foreground">
              {analyzed.length} analyzed calls · Avg score {Math.round(avg * 10) / 10}%
              {rank > 0 ? ` · Rank #${rank} of ${ranked.length}` : ""}
            </p>
          </div>
        </CardHeader>
      </Card>

      <Card className="mb-6 overflow-x-auto">
        <CardHeader>
          <CardTitle className="text-base">Question heatmap (last {last10.length} calls)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="min-w-[480px]">
            <div className="mb-1 flex gap-1 pl-14">
              {last10.map((t, i) => (
                <div key={t.id} className="w-8 shrink-0 text-center text-[10px] text-muted-foreground">
                  {i + 1}
                </div>
              ))}
            </div>
            {heatmapRows.map((row) => (
              <div key={row.qid} className="mb-1 flex items-center gap-1">
                <div className="w-12 shrink-0 font-mono text-xs">{row.qid}</div>
                {row.cells.map((ok, i) => (
                  <div
                    key={i}
                    className={`h-6 w-8 shrink-0 rounded-sm ${
                      ok ? "bg-emerald-500" : "bg-rose-400"
                    }`}
                    title={ok ? "Asked" : "Missed"}
                  />
                ))}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Score trend</CardTitle>
          </CardHeader>
          <CardContent>
            <RepTrendChart data={trend} />
            <div className="mt-4">
              <ScoreBar value={avg} label="Rolling average (shown calls)" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Personalized coaching plan</CardTitle>
          </CardHeader>
          <CardContent>
            <CoachingPlanButton repName={repName} analysisIds={analysisIds} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Call history</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Score</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {transcripts.map((t) => (
                <TableRow key={t.id}>
                  <TableCell>{t.uploadedAt.toLocaleDateString()}</TableCell>
                  <TableCell>{t.customerName ?? "—"}</TableCell>
                  <TableCell>
                    {t.analysis ? `${Math.round(t.analysis.overallScore)}%` : "Pending"}
                  </TableCell>
                  <TableCell>
                    {t.analysis ? (
                      <Link className="text-blue-600 hover:underline" href={`/calls/${t.id}/analysis`}>
                        Analysis
                      </Link>
                    ) : (
                      <Link className="text-blue-600 hover:underline" href={`/calls/${t.id}`}>
                        View
                      </Link>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppShell>
  );
}
