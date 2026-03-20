import Link from "next/link";
import { DashboardSampleLoader } from "./dashboard-sample-loader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { RecentAnalyzedCall } from "@/lib/dashboard-data";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function RecentAnalyzedCallsTable({ rows }: { rows: RecentAnalyzedCall[] }) {
  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-dashed bg-muted/30 p-8 text-center">
        <p className="text-base font-medium text-foreground">No analyzed calls yet</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Run <strong>Settings → Load sample dashboard data</strong> or upload calls and click{" "}
          <strong>Analyze</strong>.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <DashboardSampleLoader variant="default" size="sm" />
          <Button asChild variant="secondary" size="sm">
            <Link href="/settings">Open settings</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border bg-card">
      <Table className="text-base">
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Agent</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Score</TableHead>
            <TableHead>Sentiment</TableHead>
            <TableHead className="text-right">Details</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((t) => {
            const a = t.analysis!;
            return (
              <TableRow key={t.id}>
                <TableCell className="whitespace-nowrap text-muted-foreground">
                  {t.uploadedAt.toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </TableCell>
                <TableCell className="font-medium">{t.agentName ?? "—"}</TableCell>
                <TableCell>{t.customerName ?? "—"}</TableCell>
                <TableCell>
                  <span
                    className={
                      a.overallScore >= 80
                        ? "font-semibold text-emerald-600"
                        : a.overallScore >= 60
                          ? "font-semibold text-amber-600"
                          : "font-semibold text-rose-600"
                    }
                  >
                    {Math.round(a.overallScore)}%
                  </span>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="capitalize">
                    {a.sentimentLabel ?? "—"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button asChild variant="ghost" size="sm">
                      <Link href={`/calls/${t.id}`}>Transcript</Link>
                    </Button>
                    <Button asChild size="sm">
                      <Link href={`/calls/${t.id}/analysis`}>Full analysis</Link>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
