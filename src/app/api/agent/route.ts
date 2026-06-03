import { NextRequest, NextResponse } from "next/server";
import { apiError } from "@/app/api/_utils";
import { askGemini } from "@/services/gemini.service";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const answer = await askGemini({
      message: body.message,
      history: body.history || [],
      context: body.context
    });
    return NextResponse.json({ answer });
  } catch (error) {
    return apiError(error);
  }
}
