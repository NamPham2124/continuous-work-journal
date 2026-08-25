import { NextRequest, NextResponse } from "next/server";
import { IssueService } from "@/services/IssueService";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sessionId, ...data } = body;
    if (!sessionId) {
      return NextResponse.json({ success: false, error: "sessionId is required" }, { status: 400 });
    }
    const issue = await IssueService.createIssue(sessionId, data);
    return NextResponse.json({ success: true, data: issue });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
