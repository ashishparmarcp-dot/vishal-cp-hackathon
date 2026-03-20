import Link from "next/link";
import { Suspense } from "react";
import { AppShell } from "@/components/AppShell";
import { BreadcrumbNav } from "@/components/BreadcrumbNav";
import { CallCard } from "@/components/CallCard";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/db";
import { AnalyzeBatchButton, AnalyzeOneButton } from "./analyze-buttons";
import { CallsToolbar } from "./toolbar";

type Props = { searchParams?: { agent?: string; status?: string; page?: string } };

function wordCount(text: string) {
  return text.split(/\s+/).filter(Boolean).length;
}

export default async function CallsPage({ searchParams }: Props) {
  const agentQ = searchParams?.agent?.trim();
  const statusQ = searchParams?.status;
  const page = Math.max(1, Number(searchParams?.page ?? "1") || 1);
  const pageSize = 10;

  const where = {
    ...(agentQ ? { agentName: { contains: agentQ } } : {}),
    ...(statusQ === "pending"
      ? { analysis: null }
      : statusQ === "analyzed"
        ? { analysis: { isNot: null } }
        : {}),
  };

  const [total, rows, totalCalls, analyzedCalls, allForAvg] = await Promise.all([
    prisma.callTranscript.count({ where }),
    prisma.callTranscript.findMany({
      where,
      include: { analysis: true },
      orderBy: { uploadedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.callTranscript.count(),
    prisma.callAnalysis.count(),
    prisma.callAnalysis.findMany({ select: { overallScore: true } }),
  ]);

  const avgScore =
    allForAvg.length > 0
      ? allForAvg.reduce((s, a) => s + a.overallScore, 0) / allForAvg.length
      : 0;

  const pendingIds = rows.filter((r) => !r.analysis).map((r) => r.id);

  return (
    <AppShell title="Calls">
      <BreadcrumbNav items={[{ label: "Home", href: "/" }, { label: "Calls" }]} />
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border bg-card p-4">
          <div className="text-xs text-muted-foreground">Total uploads</div>
          <div className="text-2xl font-semibold">{totalCalls}</div>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <div className="text-xs text-muted-foreground">Analyzed</div>
          <div className="text-2xl font-semibold">{analyzedCalls}</div>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <div className="text-xs text-muted-foreground">Avg score</div>
          <div className="text-2xl font-semibold">{Math.round(avgScore * 10) / 10}%</div>
        </div>
      </div>

      <Suspense fallback={<div className="mb-6 h-10 animate-pulse rounded bg-muted" />}>
        <CallsToolbar />
      </Suspense>

      {pendingIds.length > 0 ? (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <AnalyzeBatchButton ids={pendingIds} />
        </div>
      ) : null}

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed p-12 text-center text-muted-foreground">
          <p>No calls yet.</p>
          <Button asChild className="mt-4">
            <Link href="/upload">Upload a transcript</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((r) => (
            <div key={r.id} className="space-y-2">
              <CallCard
                id={r.id}
                agentName={r.agentName}
                customerName={r.customerName}
                uploadedAt={r.uploadedAt}
                wordCount={wordCount(r.rawText)}
                duration={r.callDuration}
                status={r.analysis ? "analyzed" : "pending"}
                score={r.analysis?.overallScore ?? null}
              />
              {!r.analysis ? <AnalyzeOneButton id={r.id} /> : null}
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 flex justify-center gap-2">
        {page > 1 ? (
          <Button asChild variant="outline" size="sm">
            <Link
              href={`/calls?page=${page - 1}${agentQ ? `&agent=${encodeURIComponent(agentQ)}` : ""}${statusQ ? `&status=${statusQ}` : ""}`}
            >
              Previous
            </Link>
          </Button>
        ) : null}
        {page * pageSize < total ? (
          <Button asChild variant="outline" size="sm">
            <Link
              href={`/calls?page=${page + 1}${agentQ ? `&agent=${encodeURIComponent(agentQ)}` : ""}${statusQ ? `&status=${statusQ}` : ""}`}
            >
              Next
            </Link>
          </Button>
        ) : null}
      </div>
    </AppShell>
  );
}
