import { NextRequest, NextResponse } from "next/server";
import { DailyReportService } from "@/services/DailyReportService";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const updated = await DailyReportService.updateDailyReport(params.id, body);
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
