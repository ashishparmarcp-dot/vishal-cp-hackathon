"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getCategoryChartColor } from "@/lib/questions";

type Row = {
  questionId: string;
  askedPercent: number;
  category: string;
};

const axisTick = { fontSize: 13, fill: "#64748b" };

const tooltipStyle = {
  fontSize: 14,
  fontWeight: 500 as const,
  borderRadius: 8,
  border: "1px solid #e2e8f0",
  boxShadow: "0 4px 14px rgb(0 0 0 / 8%)",
};

export function QuestionAnalyticsCharts({ rows }: { rows: Row[] }) {
  const chartData = rows.map((r) => ({
    id: r.questionId,
    p: r.askedPercent,
    fill: getCategoryChartColor(r.category),
  }));

  return (
    <div className="flex min-h-[360px] min-w-0 flex-col rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-1 text-base font-semibold text-foreground">
        % of calls where question was asked
      </div>
      <p className="mb-3 text-sm text-muted-foreground">
        Color indicates question category (Discovery, Qualification, Sales, Objections).
      </p>
      <div className="relative min-h-[280px] w-full min-w-0 flex-1">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData} margin={{ top: 12, right: 16, left: 4, bottom: 8 }}>
            <CartesianGrid strokeDasharray="4 4" stroke="#cbd5e1" />
            <XAxis dataKey="id" tick={axisTick} tickMargin={10} interval={0} />
            <YAxis
              domain={[0, 100]}
              tick={axisTick}
              tickMargin={8}
              width={40}
              label={{
                value: "% asked",
                angle: -90,
                position: "insideLeft",
                style: { fontSize: 12, fill: axisTick.fill },
              }}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(value) => {
                const v = typeof value === "number" ? value : Number(value);
                return [`${Number.isFinite(v) ? v : 0}%`, "Asked in calls"];
              }}
              labelFormatter={(id) => `Question ${id}`}
            />
            <Bar dataKey="p" name="Asked %" radius={[6, 6, 0, 0]} maxBarSize={40}>
              {chartData.map((_, i) => (
                <Cell key={i} fill={chartData[i].fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
