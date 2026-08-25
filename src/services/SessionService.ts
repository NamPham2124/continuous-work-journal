import prisma from "@/lib/prisma";
import { ContinuityService } from "./ContinuityService";
import { DailyReportService } from "./DailyReportService";

export interface CreateSessionInput {
  dailyReportId?: string;
  date?: string; // YYYY-MM-DD
  title: string;
  startTime?: string;
  endTime?: string;
  previousSessionId?: string | null;
  previousSummary?: string;
  currentPlan?: string;
  sessionSummary?: string;
  status?: string;
  tasks?: string[];
}

export class SessionService {
  static async createSession(input: CreateSessionInput) {
    let dailyReportId = input.dailyReportId;

    if (!dailyReportId && input.date) {
      const report = await DailyReportService.getOrCreateDailyReport(input.date);
      dailyReportId = report.id;
    }

    if (!dailyReportId) {
      throw new Error("dailyReportId or date is required to create a session");
    }

    // Auto-link to latest previous session if not explicitly provided
    let previousSessionId = input.previousSessionId;
    let previousSummary = input.previousSummary;

    if (previousSessionId === undefined) {
      const latest = await ContinuityService.getLatestSession();
      if (latest) {
        previousSessionId = latest.id;
        if (!previousSummary) {
          previousSummary = latest.sessionSummary || latest.currentPlan || "";
        }
      }
    }

    const session = await prisma.session.create({
      data: {
        dailyReportId,
        title: input.title,
        startTime: input.startTime || null,
        endTime: input.endTime || null,
        previousSessionId: previousSessionId || null,
        previousSummary: previousSummary || null,
        currentPlan: input.currentPlan || null,
        sessionSummary: input.sessionSummary || null,
        status: input.status || "PLANNED",
        tasks: input.tasks
          ? {
              create: input.tasks.map((t, idx) => ({
                title: t,
                completed: false,
                order: idx,
              })),
            }
          : undefined,
      },
      include: {
        tasks: true,
        issues: {
          include: {
            chatThread: {
              include: {
                messages: true,
              },
            },
          },
        },
        previousSession: {
          include: {
            dailyReport: true,
          },
        },
        dailyReport: {
          include: {
            week: {
              include: {
                month: true,
              },
            },
          },
        },
      },
    });

    return session;
  }

  static async getSessionWithChain(id: string) {
    return prisma.session.findUnique({
      where: { id },
      include: {
        tasks: {
          orderBy: { order: "asc" },
        },
        issues: {
          orderBy: { createdAt: "desc" },
          include: {
            chatThread: {
              include: {
                messages: {
                  orderBy: { createdAt: "asc" },
                },
              },
            },
          },
        },
        previousSession: {
          include: {
            dailyReport: true,
            tasks: true,
            issues: true,
          },
        },
        nextSessions: {
          include: {
            dailyReport: true,
          },
        },
        dailyReport: {
          include: {
            week: {
              include: {
                month: true,
              },
            },
          },
        },
      },
    });
  }

  static async updateSession(
    id: string,
    data: {
      title?: string;
      startTime?: string;
      endTime?: string;
      previousSessionId?: string | null;
      previousSummary?: string;
      currentPlan?: string;
      sessionSummary?: string;
      status?: string;
    }
  ) {
    const updated = await prisma.session.update({
      where: { id },
      data,
      include: {
        tasks: true,
        issues: true,
        previousSession: true,
        dailyReport: true,
      },
    });

    if (updated.dailyReportId) {
      await DailyReportService.syncIssuesSummary(updated.dailyReportId);
    }

    return updated;
  }

  static async deleteSession(id: string) {
    const session = await prisma.session.findUnique({
      where: { id },
      include: { nextSessions: true },
    });

    if (!session) return;

    // Relink next sessions to this session's previous session to keep continuous chain intact
    if (session.nextSessions.length > 0) {
      await prisma.session.updateMany({
        where: { previousSessionId: id },
        data: { previousSessionId: session.previousSessionId },
      });
    }

    await prisma.session.delete({
      where: { id },
    });
  }
}
