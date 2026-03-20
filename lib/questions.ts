import { SALES_QUESTIONS, type SalesQuestionDef } from "@/lib/types";

export function getQuestionsByCategory(): Record<string, SalesQuestionDef[]> {
  return SALES_QUESTIONS.reduce<Record<string, SalesQuestionDef[]>>((acc, q) => {
    if (!acc[q.category]) acc[q.category] = [];
    acc[q.category].push(q);
    return acc;
  }, {});
}

export function getQuestionById(id: string): SalesQuestionDef | undefined {
  return SALES_QUESTIONS.find((q) => q.id === id);
}

export function getCategoryColor(category: string): string {
  switch (category) {
    case "Discovery":
      return "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200";
    case "Qualification":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200";
    case "Sales":
      return "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200";
    case "Objection Handling":
      return "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200";
    default:
      return "bg-muted text-muted-foreground";
  }
}

export function getCategoryChartColor(category: string): string {
  switch (category) {
    case "Discovery":
      return "#3b82f6";
    case "Qualification":
      return "#22c55e";
    case "Sales":
      return "#f97316";
    case "Objection Handling":
      return "#ef4444";
    default:
      return "#94a3b8";
  }
}
