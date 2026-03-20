"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Area,
  Bar,
  BarChart,
  Brush,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, MousePointerClick, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DashboardPayload } from "@/lib/dashboard-data";
import { cn } from "@/lib/utils";
import { DashboardSampleLoader } from "./dashboard-sample-loader";

const axisTick = { fontSize: 13, fill: "#64748b" };

const tooltipStyle = {
  fontSize: 14,
  fontWeight: 500 as const,
  borderRadius: 10,
  border: "1px solid #e2e8f0",
  boxShadow: "0 8px 24px rgb(0 0 0 / 10%)",
};

const CAT_COLORS: Record<string, string> = {
  Discovery: "#2563eb",
  Qualification: "#7c3aed",
  Sales: "#059669",
  Objections: "#ea580c",
};

const MISSED_HEAT = ["#fed7aa", "#fdba74", "#fb923c", "#f97316", "#ea580c", "#c2410c", "#9a3412", "#7c2d12"];

function fmtTrendDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

type ChartShellProps = {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
  hint?: string;
};

function ChartShell({ title, subtitle, children, className, action, hint }: ChartShellProps) {
  return (
    <div
      className={cn(
        "flex min-h-[320px] min-w-0 flex-col rounded-xl border border-border bg-card p-5 shadow-sm transition-shadow duration-300 hover:shadow-md",
        className
      )}
    >
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-base font-semibold tracking-tight text-foreground">{title}</div>
          {subtitle ? <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p> : null}
          {hint ? (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <MousePointerClick className="size-3.5 shrink-0 opacity-70" aria-hidden />
              {hint}
            </p>
          ) : null}
        </div>
        {action}
      </div>
      <div className="relative min-h-[240px] w-full min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function DashboardCharts({ data }: { data: DashboardPayload }) {
  const router = useRouter();
  const [trendDays, setTrendDays] = useState<7 | 30>(30);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedMissed, setSelectedMissed] = useState<{
    questionId: string;
    text: string;
    missedCount: number;
  } | null>(null);

  const fullTrend = useMemo(
    () =>
      data.scoretrend.map((d) => ({
        ...d,
        label: fmtTrendDate(d.date),
      })),
    [data.scoretrend]
  );

  const windowedTrend = useMemo(() => {
    if (trendDays === 30) return fullTrend;
    return fullTrend.slice(-7);
  }, [fullTrend, trendDays]);

  const catData = useMemo(
    () => [
      { name: "Discovery", key: "Discovery", v: Math.round(data.avgScoreByCategory.discovery * 10) / 10 },
      {
        name: "Qualification",
        key: "Qualification",
        v: Math.round(data.avgScoreByCategory.qualification * 10) / 10,
      },
      { name: "Sales", key: "Sales", v: Math.round(data.avgScoreByCategory.sales * 10) / 10 },
      {
        name: "Objections",
        key: "Objections",
        v: Math.round(data.avgScoreByCategory.objectionHandling * 10) / 10,
      },
    ],
    [data.avgScoreByCategory]
  );

  const pieData = useMemo(
    () => catData.map((c) => ({ name: c.name, value: Math.max(0, c.v), fill: CAT_COLORS[c.name] ?? "#64748b" })),
    [catData]
  );

  const missedTop = useMemo(() => data.missedByQuestion.slice(0, 8), [data.missedByQuestion]);

  const missedChart = useMemo(() => {
    const maxM = Math.max(1, ...missedTop.map((m) => m.missedCount));
    return missedTop.map((m) => ({
      name: m.questionId,
      misses: m.missedCount,
      full: m,
      heat: m.missedCount / maxM,
    }));
  }, [missedTop]);

  const repChart = useMemo(
    () =>
      data.repLeaderboard.slice(0, 8).map((r) => ({
        short: r.name.length > 14 ? `${r.name.slice(0, 14)}…` : r.name,
        fullName: r.name,
        score: r.avgScore,
        calls: r.callCount,
      })),
    [data.repLeaderboard]
  );

  const empty = data.analyzedCalls === 0;

  if (empty) {
    return (
      <div className="rounded-xl border border-dashed border-amber-500/40 bg-gradient-to-b from-amber-50/80 to-transparent p-10 text-center dark:from-amber-950/30">
        <BarChart3 className="mx-auto size-12 text-amber-600/70 dark:text-amber-500/70" aria-hidden />
        <p className="mt-4 text-lg font-semibold text-foreground">No analyzed calls yet</p>
        <p className="mt-2 max-w-lg mx-auto text-base text-muted-foreground">
          Upload transcripts and run <strong>Analyze</strong> to populate score trends and category charts.
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          Or load offline demo calls (no API key) to try the dashboard immediately.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <DashboardSampleLoader variant="default" />
        </div>
      </div>
    );
  }

  const dimCat = (name: string) =>
    selectedCategory !== null && selectedCategory !== name ? "opacity-35" : "opacity-100";

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-3">
        <ChartShell
          className="xl:col-span-2"
          title="Score trend"
          subtitle="Average AI score per day — drag the brush on 30-day view to zoom a range"
          hint="Hover for exact date and score."
          action={
            <div className="flex shrink-0 gap-1 rounded-lg bg-muted/60 p-1">
              <Button
                type="button"
                size="sm"
                variant={trendDays === 7 ? "default" : "ghost"}
                className="h-8 px-3 text-xs"
                aria-pressed={trendDays === 7}
                onClick={() => setTrendDays(7)}
              >
                7 days
              </Button>
              <Button
                type="button"
                size="sm"
                variant={trendDays === 30 ? "default" : "ghost"}
                className="h-8 px-3 text-xs"
                aria-pressed={trendDays === 30}
                onClick={() => setTrendDays(30)}
              >
                30 days
              </Button>
            </div>
          }
        >
          <ResponsiveContainer width="100%" height={trendDays === 30 ? 320 : 280}>
            <ComposedChart data={windowedTrend} margin={{ top: 8, right: 16, left: 4, bottom: trendDays === 30 ? 4 : 8 }}>
              <defs>
                <linearGradient id="scoreAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" className="dark:stroke-slate-600" />
              <XAxis dataKey="label" tick={axisTick} tickMargin={10} interval="preserveStartEnd" minTickGap={20} />
              <YAxis
                yAxisId="score"
                domain={[0, 100]}
                tick={axisTick}
                tickMargin={8}
                width={44}
                label={{
                  value: "Score %",
                  angle: -90,
                  position: "insideLeft",
                  style: { fontSize: 12, fill: axisTick.fill },
                }}
              />
              <Tooltip
                cursor={{ stroke: "#94a3b8", strokeWidth: 1, strokeDasharray: "4 4" }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const row = payload[0].payload as {
                    date?: string;
                    avgScore?: number;
                    callCount?: number;
                  };
                  return (
                    <div
                      className="rounded-lg border border-border bg-card px-3 py-2 text-sm shadow-lg"
                      style={tooltipStyle}
                    >
                      <div className="font-semibold text-foreground">{row.date ?? ""}</div>
                      <div className="mt-1 text-muted-foreground">
                        Avg score:{" "}
                        <span className="font-medium text-foreground">{row.avgScore ?? 0}%</span>
                      </div>
                      <div className="text-muted-foreground">
                        Calls:{" "}
                        <span className="font-medium text-foreground">{row.callCount ?? 0}</span>
                      </div>
                    </div>
                  );
                }}
              />
              <Area
                yAxisId="score"
                type="monotone"
                dataKey="avgScore"
                stroke="none"
                fill="url(#scoreAreaFill)"
                isAnimationActive
                tooltipType="none"
              />
              <Line
                yAxisId="score"
                type="monotone"
                dataKey="avgScore"
                name="avgScore"
                stroke="#1d4ed8"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#1d4ed8", strokeWidth: 0 }}
                activeDot={{ r: 7, stroke: "#fff", strokeWidth: 2 }}
                isAnimationActive
              />
              {trendDays === 30 ? (
                <Brush dataKey="label" height={32} stroke="#64748b" fill="#f8fafc" tickFormatter={(v) => String(v)} />
              ) : null}
            </ComposedChart>
          </ResponsiveContainer>
        </ChartShell>

        <ChartShell
          title="Category mix"
          subtitle="Share of coverage % (donut) — click a slice or use the bar chart below"
          hint="Click to highlight; click again to clear."
        >
          <div className="flex min-h-[260px] flex-col items-center justify-center gap-4 md:flex-row md:justify-between">
            <div className="h-[220px] w-full max-w-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={88}
                    paddingAngle={2}
                    onClick={(d) => {
                      const name = (d as { name?: string }).name;
                      if (!name) return;
                      setSelectedCategory((prev) => (prev === name ? null : name));
                    }}
                  >
                    {pieData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={entry.fill}
                        className={cn(
                          "cursor-pointer outline-none transition-opacity duration-200",
                          dimCat(entry.name),
                          selectedCategory === entry.name && "opacity-100 drop-shadow-sm"
                        )}
                        stroke={selectedCategory === entry.name ? "#0f172a" : "transparent"}
                        strokeWidth={selectedCategory === entry.name ? 2 : 0}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value) => {
                      const v = typeof value === "number" ? value : Number(value);
                      return [`${Number.isFinite(v) ? v : 0}%`, "Coverage"];
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={28}
                    formatter={(value) => <span className="text-xs text-foreground">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex w-full flex-1 flex-col justify-center gap-2 text-sm text-muted-foreground md:max-w-[200px]">
              <div className="flex items-center gap-2 font-medium text-foreground">
                <TrendingUp className="size-4 text-emerald-600" aria-hidden />
                Coverage snapshot
              </div>
              <p className="text-xs leading-relaxed">
                Stronger wedges mean reps hit more scripted questions in that category across analyzed calls.
              </p>
              {selectedCategory ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-1 w-full text-xs"
                  onClick={() => setSelectedCategory(null)}
                >
                  Clear selection
                </Button>
              ) : null}
            </div>
          </div>
        </ChartShell>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartShell
          title="Category performance (bars)"
          subtitle="Percent of question slots covered per category"
          hint="Click a bar to sync with the donut."
        >
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={catData} margin={{ top: 12, right: 20, left: 4, bottom: 8 }}>
              <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" className="dark:stroke-slate-600" />
              <XAxis dataKey="name" tick={axisTick} tickMargin={10} interval={0} />
              <YAxis
                domain={[0, 100]}
                tick={axisTick}
                tickMargin={8}
                width={44}
                label={{
                  value: "Coverage %",
                  angle: -90,
                  position: "insideLeft",
                  style: { fontSize: 12, fill: axisTick.fill },
                }}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                cursor={{ fill: "rgb(148 163 184 / 12%)" }}
                formatter={(value) => {
                  const v = typeof value === "number" ? value : Number(value);
                  return [`${Number.isFinite(v) ? v : 0}%`, "Coverage"];
                }}
              />
              <Bar
                dataKey="v"
                name="Coverage"
                radius={[8, 8, 0, 0]}
                maxBarSize={52}
                cursor="pointer"
                onClick={(item) => {
                  const name = (item?.payload as { name?: string } | undefined)?.name;
                  if (!name) return;
                  setSelectedCategory((prev) => (prev === name ? null : name));
                }}
              >
                {catData.map((c) => (
                  <Cell
                    key={c.name}
                    fill={CAT_COLORS[c.name] ?? "#64748b"}
                    className={cn("transition-opacity duration-200", dimCat(c.name))}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartShell>

        <ChartShell
          title="Analyzed calls per day"
          subtitle="Volume on the same calendar window as the trend chart"
          hint="See busy days vs. quiet days."
        >
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={windowedTrend} margin={{ top: 12, right: 16, left: 4, bottom: 8 }}>
              <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" className="dark:stroke-slate-600" />
              <XAxis dataKey="label" tick={axisTick} tickMargin={10} interval="preserveStartEnd" minTickGap={16} />
              <YAxis tick={axisTick} tickMargin={8} width={36} allowDecimals={false} />
              <Tooltip
                contentStyle={tooltipStyle}
                cursor={{ fill: "rgb(99 102 241 / 10%)" }}
                formatter={(value) => {
                  const v = typeof value === "number" ? value : Number(value);
                  return [Number.isFinite(v) ? v : 0, "Calls"];
                }}
                labelFormatter={(_, payload) => {
                  const p = payload?.[0]?.payload as { date?: string } | undefined;
                  return p?.date ? p.date : "";
                }}
              />
              <Bar dataKey="callCount" name="Calls" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </ChartShell>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <ChartShell
          title="Most missed questions"
          subtitle="Calls where each question was not asked (top 8)"
          hint="Click a bar to read the full question."
          className="min-h-0"
        >
          <ResponsiveContainer width="100%" height={Math.max(300, missedChart.length * 40)}>
            <BarChart layout="vertical" data={missedChart} margin={{ top: 8, right: 24, left: 8, bottom: 8 }}>
              <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" className="dark:stroke-slate-600" />
              <XAxis type="number" tick={axisTick} tickMargin={8} allowDecimals={false} />
              <YAxis type="category" dataKey="name" tick={axisTick} width={52} tickMargin={4} />
              <Tooltip
                contentStyle={tooltipStyle}
                cursor={{ fill: "rgb(249 115 22 / 8%)" }}
                formatter={(value) => {
                  const v = typeof value === "number" ? value : Number(value);
                  return [Number.isFinite(v) ? v : 0, "Missed in calls"];
                }}
              />
              <Bar
                dataKey="misses"
                name="Misses"
                radius={[0, 8, 8, 0]}
                maxBarSize={32}
                cursor="pointer"
                onClick={(item) => {
                  const m = (item?.payload as { full?: (typeof missedTop)[0] } | undefined)?.full;
                  if (!m) return;
                  setSelectedMissed((prev) => (prev?.questionId === m.questionId ? null : m));
                }}
              >
                {missedChart.map((row, i) => {
                  const active = selectedMissed?.questionId === row.full.questionId;
                  return (
                    <Cell
                      key={row.name}
                      fill={MISSED_HEAT[Math.min(i, MISSED_HEAT.length - 1)]}
                      fillOpacity={active ? 1 : 0.85}
                      stroke={active ? "#9a3412" : "transparent"}
                      strokeWidth={active ? 2 : 0}
                    />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          {selectedMissed ? (
            <div className="mt-4 rounded-lg border border-orange-200/80 bg-orange-50/50 p-4 text-sm dark:border-orange-900/50 dark:bg-orange-950/25">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-sm font-semibold text-foreground">{selectedMissed.questionId}</span>
                <span className="text-xs text-muted-foreground">{selectedMissed.missedCount} misses</span>
              </div>
              <p className="mt-2 leading-relaxed text-muted-foreground">{selectedMissed.text}</p>
              <Button asChild variant="link" className="mt-1 h-auto p-0 text-sm">
                <Link href="/analytics/questions">Open question analytics →</Link>
              </Button>
            </div>
          ) : null}
        </ChartShell>

        <ChartShell
          title="Rep leaderboard (chart)"
          subtitle="Average score — click a bar to open the rep profile"
          hint="Top reps by AI score."
        >
          {repChart.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">No rep data for analyzed calls.</p>
          ) : (
            <ResponsiveContainer width="100%" height={Math.max(300, repChart.length * 44)}>
              <BarChart layout="vertical" data={repChart} margin={{ top: 8, right: 28, left: 8, bottom: 8 }}>
                <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" className="dark:stroke-slate-600" />
                <XAxis type="number" domain={[0, 100]} tick={axisTick} tickMargin={8} />
                <YAxis type="category" dataKey="short" tick={axisTick} width={100} tickMargin={4} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value, _name, item) => {
                    const v = typeof value === "number" ? value : Number(value);
                    const payload = item?.payload as { calls?: number; fullName?: string } | undefined;
                    return [
                      `${Number.isFinite(v) ? v : 0}% (${payload?.calls ?? 0} calls)`,
                      payload?.fullName ?? "Rep",
                    ];
                  }}
                />
                <Bar
                  dataKey="score"
                  name="Avg"
                  radius={[0, 8, 8, 0]}
                  maxBarSize={36}
                  cursor="pointer"
                  onClick={(barItem) => {
                    const fullName = (barItem?.payload as { fullName?: string } | undefined)?.fullName;
                    if (fullName) router.push(`/reps/${encodeURIComponent(fullName)}`);
                  }}
                >
                  {repChart.map((r) => {
                    const c =
                      r.score >= 80 ? "#059669" : r.score >= 60 ? "#ca8a04" : "#dc2626";
                    return <Cell key={r.fullName} fill={c} fillOpacity={0.9} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartShell>
      </div>
    </div>
  );
}
