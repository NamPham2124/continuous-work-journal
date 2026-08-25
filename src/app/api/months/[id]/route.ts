import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { WorkspaceService } from "@/services/WorkspaceService";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const month = await prisma.month.findUnique({
      where: { id: params.id },
    });
    if (!month) {
      return NextResponse.json({ success: false, error: "Month not found" }, { status: 404 });
    }
    const details = await WorkspaceService.getMonthDetails(month.year, month.month);
    return NextResponse.json({ success: true, data: details });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const updated = await prisma.month.update({
      where: { id: params.id },
      data: {
        goals: body.goals,
        summary: body.summary,
        completedSummary: body.completedSummary,
        unresolvedIssues: body.unresolvedIssues,
      },
    });
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
