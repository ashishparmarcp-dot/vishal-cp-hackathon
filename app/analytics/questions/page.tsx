import { AppShell } from "@/components/AppShell";
import { BreadcrumbNav } from "@/components/BreadcrumbNav";
import { getQuestionAnalytics } from "@/lib/analytics-questions";
import { getCategoryChartColor } from "@/lib/questions";
import { QuestionAnalyticsCharts } from "./question-charts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function QuestionAnalyticsPage() {
  const data = await getQuestionAnalytics();

  return (
    <AppShell title="Question analytics">
      <BreadcrumbNav
        items={[{ label: "Home", href: "/" }, { label: "Question analytics" }]}
      />
      <p className="mb-6 text-sm text-muted-foreground">
        Based on {data.analyzedCount} analyzed calls in your database.
      </p>

      <QuestionAnalyticsCharts rows={data.perQuestion} />

      <Card className="mb-6 mt-8">
        <CardHeader>
          <CardTitle>Coverage table (worst first)</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Q#</TableHead>
                <TableHead>Question</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Asked %</TableHead>
                <TableHead>Avg conf.</TableHead>
                <TableHead>Top rep</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...data.perQuestion]
                .sort((a, b) => a.askedPercent - b.askedPercent)
                .map((r) => (
                  <TableRow key={r.questionId}>
                    <TableCell className="font-mono">{r.questionId}</TableCell>
                    <TableCell className="max-w-md text-sm">{r.text}</TableCell>
                    <TableCell>
                      <span
                        className="rounded px-2 py-0.5 text-xs text-white"
                        style={{ backgroundColor: getCategoryChartColor(r.category) }}
                      >
                        {r.category}
                      </span>
                    </TableCell>
                    <TableCell>{r.askedPercent}%</TableCell>
                    <TableCell>{r.avgConfidence}%</TableCell>
                    <TableCell>{r.topRep}</TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {data.categoryDonuts.map((c) => (
          <Card key={c.category}>
            <CardHeader>
              <CardTitle className="text-base">{c.category}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold">{c.percent}%</div>
              <p className="text-sm text-muted-foreground">
                {c.asked} / {c.total} question-slots covered
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Insights</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {data.insights.map((t, i) => (
            <div key={i} className="rounded-lg border bg-muted/30 p-3">
              {t}
            </div>
          ))}
        </CardContent>
      </Card>
    </AppShell>
  );
}
