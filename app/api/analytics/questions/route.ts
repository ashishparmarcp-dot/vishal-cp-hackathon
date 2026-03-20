import { getQuestionAnalytics } from "@/lib/analytics-questions";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const reps = searchParams.get("reps");
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const categories = searchParams.get("categories");

  const data = await getQuestionAnalytics({
    repNames: reps ? reps.split(",").map((s) => s.trim()).filter(Boolean) : undefined,
    from: from ? new Date(from) : undefined,
    to: to ? new Date(to) : undefined,
    categories: categories
      ? categories.split(",").map((s) => s.trim()).filter(Boolean)
      : undefined,
  });

  return NextResponse.json(data);
}
