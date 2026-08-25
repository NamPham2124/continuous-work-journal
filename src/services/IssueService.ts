import prisma from "@/lib/prisma";
import { DailyReportService } from "./DailyReportService";

export class IssueService {
  static async createIssue(
    sessionId: string,
    data: {
      title: string;
      description?: string;
      status?: string;
    }
  ) {
    const issue = await prisma.issue.create({
      data: {
        sessionId,
        title: data.title,
        description: data.description || null,
        status: data.status || "OPEN",
        chatThread: {
          create: {
            title: `Chat for Issue: ${data.title}`,
          },
        },
      },
      include: {
        chatThread: {
          include: {
            messages: true,
          },
        },
        session: {
          include: {
            dailyReport: true,
          },
        },
      },
    });

    if (issue.session?.dailyReportId) {
      await DailyReportService.syncIssuesSummary(issue.session.dailyReportId);
    }

    return issue;
  }

  static async updateIssue(
    id: string,
    data: {
      title?: string;
      description?: string;
      status?: string;
      solution?: string;
    }
  ) {
    const issue = await prisma.issue.update({
      where: { id },
      data,
      include: {
        chatThread: {
          include: {
            messages: {
              orderBy: { createdAt: "asc" },
            },
          },
        },
        session: {
          include: {
            dailyReport: true,
          },
        },
      },
    });

    if (issue.session?.dailyReportId) {
      await DailyReportService.syncIssuesSummary(issue.session.dailyReportId);
    }

    return issue;
  }

  static async deleteIssue(id: string) {
    const issue = await prisma.issue.findUnique({
      where: { id },
      include: { session: true },
    });

    if (!issue) return;

    await prisma.issue.delete({
      where: { id },
    });

    if (issue.session?.dailyReportId) {
      await DailyReportService.syncIssuesSummary(issue.session.dailyReportId);
    }
  }

  static async getIssueWithThread(id: string) {
    return prisma.issue.findUnique({
      where: { id },
      include: {
        chatThread: {
          include: {
            messages: {
              orderBy: { createdAt: "asc" },
            },
          },
        },
        session: {
          include: {
            previousSession: true,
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
        },
      },
    });
  }
}
