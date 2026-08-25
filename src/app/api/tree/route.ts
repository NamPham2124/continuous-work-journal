import { NextResponse } from "next/server";
import { WorkspaceService } from "@/services/WorkspaceService";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const tree = await WorkspaceService.getNavTree();
    return NextResponse.json({ success: true, data: tree });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
