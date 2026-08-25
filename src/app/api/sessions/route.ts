import { NextRequest, NextResponse } from "next/server";
import { SessionService } from "@/services/SessionService";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const session = await SessionService.createSession(body);
    return NextResponse.json({ success: true, data: session });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
