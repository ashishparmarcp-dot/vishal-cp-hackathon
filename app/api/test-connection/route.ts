import { testOpenAIConnection } from "@/lib/openai";
import { NextResponse } from "next/server";

export async function GET() {
  const result = await testOpenAIConnection();
  return NextResponse.json(result);
}
