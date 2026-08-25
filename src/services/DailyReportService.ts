import prisma from "@/lib/prisma";
import { parseISO, getYear, getMonth, format } from "date-fns";
import { getWeekRange, getMonthNames } from "@/lib/utils";

export class DailyReportService {
  /**
   * Get or create full hierarchy (Month -> Week -> DailyReport) for a given date string (YYYY-MM-DD)
   */
  static async getOrCreateDailyReport(dateStr: string) {
    let dailyReport = await prisma.dailyReport.findUnique({
      where: { date: dateStr },
      include: {
        week: {
          include: {
            month: true,
          },
        },
        sessions: {
          orderBy: { createdAt: "asc" },
          include: {
            tasks: true,
            issues: {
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
            previousSession: true,
          },
        },
      },
    });

    if (dailyReport) return dailyReport;

    const dateObj = parseISO(dateStr);
    const year = getYear(dateObj);
    const monthNumber = getMonth(dateObj) + 1;
    const weekInfo = getWeekRange(dateObj);

    // 1. Ensure Month exists
    let month = await prisma.month.findUnique({
      where: {
        year_month: {
          year,
          month: monthNumber,
        },
      },
    });

    if (!month) {
      month = await prisma.month.create({
        data: {
          year,
          month: monthNumber,
          title: `${getMonthNames(monthNumber)} ${year}`,
          goals: `Mục tiêu tháng ${monthNumber}/${year}`,
        },
      });
    }

    // 2. Ensure Week exists
    let week = await prisma.week.findUnique({
      where: {
        year_weekNumber: {
          year: weekInfo.year,
          weekNumber: weekInfo.weekNumber,
        },
      },
    });

    if (!week) {
      week = await prisma.week.create({
        data: {
          monthId: month.id,
          year: weekInfo.year,
          weekNumber: weekInfo.weekNumber,
          startDate: weekInfo.startDate,
          endDate: weekInfo.endDate,
          title: `Week ${weekInfo.weekNumber} (${format(parseISO(weekInfo.startDate), "dd/MM")} - ${format(parseISO(weekInfo.endDate), "dd/MM")})`,
          goals: `Kế hoạch tuần ${weekInfo.weekNumber}`,
        },
      });
    }

    // 3. Find previous daily report to auto-populate yesterdaySummary
    const previousDailyReport = await prisma.dailyReport.findFirst({
      where: {
        date: { lt: dateStr },
      },
      orderBy: { date: "desc" },
      include: {
        sessions: {
          include: { issues: true },
        },
      },
    });

    let yesterdaySummary = "";
    if (previousDailyReport) {
      if (previousDailyReport.dailySummary) {
        yesterdaySummary = previousDailyReport.dailySummary;
      } else if (previousDailyReport.todayPlan) {
        yesterdaySummary = `Hôm trước (${previousDailyReport.date}):\n${previousDailyReport.todayPlan}`;
      }
    }

    // 4. Create DailyReport
    dailyReport = await prisma.dailyReport.create({
      data: {
        weekId: week.id,
        date: dateStr,
        yesterdaySummary: yesterdaySummary || null,
        todayPlan: null,
      },
      include: {
        week: {
          include: {
            month: true,
          },
        },
        sessions: {
          orderBy: { createdAt: "asc" },
          include: {
            tasks: true,
            issues: {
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
            previousSession: true,
          },
        },
      },
    });

    return dailyReport;
  }

  static async updateDailyReport(
    id: string,
    data: {
      yesterdaySummary?: string;
      todayPlan?: string;
      dailySummary?: string;
      issuesSummary?: string;
    }
  ) {
    return prisma.dailyReport.update({
      where: { id },
      data,
      include: {
        sessions: {
          include: {
            tasks: true,
            issues: true,
            previousSession: true,
          },
        },
      },
    });
  }

  static async syncIssuesSummary(dailyReportId: string) {
    const report = await prisma.dailyReport.findUnique({
      where: { id: dailyReportId },
      include: {
        sessions: {
          include: { issues: true },
        },
      },
    });

    if (!report) return;

    const allIssues = report.sessions.flatMap((s) => s.issues);
    if (allIssues.length === 0) return;

    const summary = allIssues.map((iss) => `- [${iss.status}] ${iss.title}`).join("\n");

    await prisma.dailyReport.update({
      where: { id: dailyReportId },
      data: { issuesSummary: summary },
    });
  }
}
