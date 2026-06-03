import { NextRequest, NextResponse } from "next/server";
import { apiError } from "@/app/api/_utils";
import { getDiscordContribution } from "@/services/contribution.service";
import { sanitizeUsername } from "@/utils/validators";

export async function GET(request: NextRequest) {
  try {
    const username = sanitizeUsername(request.nextUrl.searchParams.get("username") || "");
    if (!username) return NextResponse.json({ message: "username is required" }, { status: 400 });
    const profile = await getDiscordContribution(username);
    return NextResponse.json({ profile });
  } catch (error) {
    return apiError(error);
  }
}
