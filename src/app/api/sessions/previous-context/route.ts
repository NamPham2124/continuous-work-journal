import { NextRequest, NextResponse } from "next/server";
import { ContinuityService } from "@/services/ContinuityService";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date") || undefined;
    const context = await ContinuityService.prepareNewSessionContext(date);
    return NextResponse.json({ success: true, data: context });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
