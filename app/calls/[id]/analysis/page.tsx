import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { BreadcrumbNav } from "@/components/BreadcrumbNav";
import { ScoreBar } from "@/components/ScoreBar";
import { TranscriptViewer } from "@/components/TranscriptViewer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { prisma } from "@/lib/db";
import { getQuestionsByCategory, getCategoryColor } from "@/lib/questions";
import { SALES_QUESTIONS } from "@/lib/types";
import { ExportPdfButton } from "./export-pdf-button";
import { ReanalyzeButton } from "../reanalyze-button";
import { ShareLinkButton } from "./share-link-button";

type Props = { params: { id: string } };

function sentimentEmoji(label: string | null | undefined) {
  if (label === "positive") return "😊 Positive";
  if (label === "negative") return "😟 Negative";
  return "😐 Neutral";
}

export default async function AnalysisPage({ params }: Props) {
  const t = await prisma.callTranscript.findUnique({
    where: { id: params.id },
    include: { analysis: true },
  });
  if (!t) notFound();
  if (!t.analysis) redirect(`/calls/${params.id}`);

  const a = t.analysis;
  const det = (a.questionsDetected as {
    questionId: string;
    asked?: boolean;
    confidence?: number;
    excerpt?: string | null;
    category?: string;
  }[]) ?? [];

  const tips = (a.coachingTips as string[] | undefined) ?? [];
  const byCat = getQuestionsByCategory();
  const highlights = det.filter((q) => q.asked && q.excerpt).map((q) => q.excerpt as string);

  const catScores = {
    discovery: { hit: 0, total: 0 },
    qualification: { hit: 0, total: 0 },
    sales: { hit: 0, total: 0 },
    objection: { hit: 0, total: 0 },
  };
  for (const q of SALES_QUESTIONS) {
    const key =
      q.category === "Discovery"
        ? "discovery"
        : q.category === "Qualification"
          ? "qualification"
          : q.category === "Sales"
            ? "sales"
            : "objection";
    catScores[key].total += 1;
    const row = det.find((d) => d.questionId === q.id);
    if (row?.asked) catScores[key].hit += 1;
  }

  return (
    <AppShell title="Call analysis">
      <BreadcrumbNav
        items={[
          { label: "Home", href: "/" },
          { label: "Calls", href: "/calls" },
          { label: t.agentName ?? "Call", href: `/calls/${t.id}` },
          { label: "Analysis" },
        ]}
      />

      <Card className="mb-6">
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-2xl">{t.agentName ?? "Rep"}</CardTitle>
            <p className="text-sm text-muted-foreground">
              {t.uploadedAt.toLocaleString()}
              {t.callDuration != null ? ` · ${t.callDuration} min` : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">{sentimentEmoji(a.sentimentLabel)}</Badge>
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {Math.round(a.overallScore)}%
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm leading-relaxed">{a.callSummary}</p>
          <div className="flex flex-wrap gap-2">
            <ExportPdfButton
              agentName={t.agentName ?? "Rep"}
              date={t.uploadedAt.toISOString()}
              score={a.overallScore}
              summary={a.callSummary ?? ""}
              questions={det}
              tips={tips}
            />
            <ShareLinkButton />
            <ReanalyzeButton id={t.id} hasAnalysis />
            <Button asChild variant="ghost" size="sm">
              <Link href={`/calls/${t.id}`}>Transcript</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {(
          [
            ["Discovery", catScores.discovery],
            ["Qualification", catScores.qualification],
            ["Sales", catScores.sales],
            ["Objection Handling", catScores.objection],
          ] as const
        ).map(([label, v]) => (
          <Card key={label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">{label}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-lg font-semibold">
                {v.hit}/{v.total}
              </div>
              <ScoreBar value={v.total ? (v.hit / v.total) * 100 : 0} />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Question coverage</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {Object.entries(byCat).map(([category, qs]) => (
            <div key={category} className="mb-6">
              <div className={`mb-2 inline-block rounded px-2 py-1 text-xs ${getCategoryColor(category)}`}>
                {category}
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Question</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Confidence</TableHead>
                    <TableHead>Excerpt</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {qs.map((q) => {
                    const row = det.find((d) => d.questionId === q.id);
                    const asked = Boolean(row?.asked);
                    return (
                      <TableRow
                        key={q.id}
                        className={asked ? "bg-emerald-50/60 dark:bg-emerald-950/20" : "bg-rose-50/50 dark:bg-rose-950/20"}
                      >
                        <TableCell className="max-w-xs text-sm">
                          <span className="font-mono text-xs">{q.id}</span> {q.text}
                        </TableCell>
                        <TableCell>{asked ? "✓ Asked" : "✗ Missed"}</TableCell>
                        <TableCell>
                          <ScoreBar value={row?.confidence ?? 0} />
                        </TableCell>
                        <TableCell className="max-w-md text-xs text-muted-foreground">
                          {row?.excerpt ?? "—"}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Coaching tips</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {tips.map((tip, i) => (
            <div
              key={i}
              className="flex gap-2 rounded-lg border bg-card p-3 text-sm"
            >
              <span aria-hidden>💡</span>
              <div>
                <Badge variant="outline" className="mb-1">
                  {i === 0 ? "High" : i === 1 ? "Medium" : "Low"}
                </Badge>
                <p>{tip}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Transcript</CardTitle>
        </CardHeader>
        <CardContent>
          <TranscriptViewer text={t.rawText} highlights={highlights} />
        </CardContent>
      </Card>
    </AppShell>
  );
}
