import { NextRequest, NextResponse } from "next/server";
import { IssueService } from "@/services/IssueService";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const issue = await IssueService.getIssueWithThread(params.id);
    if (!issue) {
      return NextResponse.json({ success: false, error: "Issue not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: issue });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const updated = await IssueService.updateIssue(params.id, body);
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await IssueService.deleteIssue(params.id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
