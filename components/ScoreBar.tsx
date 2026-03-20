import { Progress } from "@/components/ui/progress";

export function ScoreBar({ value, label }: { value: number; label?: string }) {
  const v = Math.min(100, Math.max(0, value));
  return (
    <div className="space-y-1">
      {label ? <div className="text-xs text-muted-foreground">{label}</div> : null}
      <div className="flex items-center gap-2">
        <Progress value={v} className="h-2 flex-1" />
        <span className="w-10 text-right text-xs tabular-nums">{Math.round(v)}%</span>
      </div>
    </div>
  );
}
