import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { BreadcrumbNav } from "@/components/BreadcrumbNav";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function RepsIndexPage() {
  const rows = await prisma.callTranscript.findMany({
    where: { agentName: { not: null } },
    select: { agentName: true },
  });
  const names = Array.from(new Set(rows.map((r) => (r.agentName ?? "").trim()).filter(Boolean))).sort();

  return (
    <AppShell title="Rep profiles">
      <BreadcrumbNav items={[{ label: "Home", href: "/" }, { label: "Reps" }]} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {names.length === 0 ? (
          <p className="text-muted-foreground">No reps yet. Upload calls with agent names.</p>
        ) : (
          names.map((name) => (
            <Link key={name} href={`/reps/${encodeURIComponent(name)}`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardHeader>
                  <CardTitle className="text-lg">{name}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-blue-600 dark:text-blue-400">View profile →</CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </AppShell>
  );
}
