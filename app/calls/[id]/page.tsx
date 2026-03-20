import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { BreadcrumbNav } from "@/components/BreadcrumbNav";
import { TranscriptViewer } from "@/components/TranscriptViewer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";
import { ReanalyzeButton } from "./reanalyze-button";

type Props = { params: { id: string } };

export default async function CallDetailPage({ params }: Props) {
  const t = await prisma.callTranscript.findUnique({
    where: { id: params.id },
    include: { analysis: true },
  });
  if (!t) notFound();

  const highlights =
    (t.analysis?.questionsDetected as { excerpt?: string | null; asked?: boolean }[] | undefined)
      ?.filter((q) => q.asked && q.excerpt)
      .map((q) => q.excerpt as string) ?? [];

  return (
    <AppShell title="Call detail">
      <BreadcrumbNav
        items={[
          { label: "Home", href: "/" },
          { label: "Calls", href: "/calls" },
          { label: t.agentName ?? "Call" },
        ]}
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge variant="outline">{t.fileName}</Badge>
        {t.analysis ? (
          <Badge>Score {Math.round(t.analysis.overallScore)}%</Badge>
        ) : (
          <Badge variant="secondary">Pending analysis</Badge>
        )}
        {t.analysis ? (
          <Button asChild size="sm">
            <Link href={`/calls/${t.id}/analysis`}>View analysis</Link>
          </Button>
        ) : null}
        <ReanalyzeButton id={t.id} hasAnalysis={Boolean(t.analysis)} />
      </div>
      <TranscriptViewer text={t.rawText} highlights={highlights} />
    </AppShell>
  );
}
