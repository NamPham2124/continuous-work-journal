import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getTodayString } from "@/lib/utils";
import { DailyReportService } from "@/services/DailyReportService";
import { ContinuityService } from "@/services/ContinuityService";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const today = getTodayString();
    const todayReport = await DailyReportService.getOrCreateDailyReport(today);

    const latestSession = await ContinuityService.getLatestSession();

    // Active or today's in-progress/planned session
    const currentSession =
      todayReport.sessions.find((s) => s.status === "IN_PROGRESS") ||
      todayReport.sessions.find((s) => s.status === "PLANNED") ||
      todayReport.sessions[todayReport.sessions.length - 1] ||
      null;

    // Previous session from the continuous chain
    let previousSession = null;
    if (currentSession?.previousSessionId) {
      previousSession = await prisma.session.findUnique({
        where: { id: currentSession.previousSessionId },
        include: { dailyReport: true },
      });
    } else if (latestSession && latestSession.id !== currentSession?.id) {
      previousSession = latestSession;
    }

    const openIssues = await prisma.issue.findMany({
      where: {
        status: { in: ["OPEN", "INVESTIGATING"] },
      },
      orderBy: { createdAt: "desc" },
      include: {
        session: {
          include: { dailyReport: true },
        },
      },
      take: 6,
    });

    const recentSessions = await prisma.session.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        dailyReport: true,
        issues: true,
        tasks: true,
      },
    });

    const totalOpenIssuesCount = await prisma.issue.count({
      where: { status: { in: ["OPEN", "INVESTIGATING"] } },
    });

    const totalCompletedTasksCount = await prisma.taskItem.count({
      where: { completed: true },
    });

    return NextResponse.json({
      success: true,
      data: {
        today,
        todayReport,
        currentSession,
        previousSession,
        openIssues,
        recentSessions,
        stats: {
          openIssuesCount: totalOpenIssuesCount,
          completedTasksCount: totalCompletedTasksCount,
          todaySessionsCount: todayReport.sessions.length,
        },
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
