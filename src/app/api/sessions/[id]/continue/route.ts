import { NextRequest, NextResponse } from "next/server";
import { ContinuityService } from "@/services/ContinuityService";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const session = await ContinuityService.handleContinueActions(params.id, body);
    return NextResponse.json({ success: true, data: session });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
