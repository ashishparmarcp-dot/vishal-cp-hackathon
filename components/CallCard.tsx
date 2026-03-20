import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export type CallCardProps = {
  id: string;
  agentName: string | null;
  customerName: string | null;
  uploadedAt: Date;
  wordCount: number;
  duration: number | null;
  status: "pending" | "analyzed" | "failed";
  score?: number | null;
};

export function CallCard({
  id,
  agentName,
  customerName,
  uploadedAt,
  wordCount,
  duration,
  status,
  score,
}: CallCardProps) {
  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base">{agentName ?? "Unknown rep"}</CardTitle>
          <Badge variant={status === "analyzed" ? "default" : "secondary"}>
            {status === "analyzed" ? "Analyzed" : status === "failed" ? "Failed" : "Pending"}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          {customerName ? `${customerName} · ` : null}
          {uploadedAt.toLocaleString()}
        </p>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="text-sm text-muted-foreground">
          ~{wordCount} words
          {duration != null ? ` · ${duration} min` : null}
        </div>
        {score != null ? (
          <div className="text-2xl font-semibold text-blue-600 dark:text-blue-400">
            {Math.round(score)}%
          </div>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <Button asChild size="sm" variant="outline">
            <Link href={`/calls/${id}`}>View</Link>
          </Button>
          {status === "analyzed" ? (
            <Button asChild size="sm">
              <Link href={`/calls/${id}/analysis`}>Full analysis</Link>
            </Button>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
