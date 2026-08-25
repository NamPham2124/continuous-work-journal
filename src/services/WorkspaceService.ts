import prisma from "@/lib/prisma";

export class WorkspaceService {
  /**
   * Fast navigation tree for Sidebar: Months -> Weeks -> Days
   */
  static async getNavTree() {
    const months = await prisma.month.findMany({
      orderBy: [{ year: "desc" }, { month: "desc" }],
      include: {
        weeks: {
          orderBy: { weekNumber: "desc" },
          include: {
            dailyReports: {
              orderBy: { date: "desc" },
              select: {
                id: true,
                date: true,
                sessions: {
                  select: {
                    id: true,
                    title: true,
                    status: true,
                    startTime: true,
                    endTime: true,
                    _count: {
                      select: { issues: true },
                    },
                  },
                  orderBy: { createdAt: "asc" },
                },
              },
            },
          },
        },
      },
    });

    return months;
  }

  static async getMonthDetails(year: number, monthNum: number) {
    const month = await prisma.month.findUnique({
      where: {
        year_month: { year, month: monthNum },
      },
      include: {
        weeks: {
          orderBy: { weekNumber: "asc" },
          include: {
            dailyReports: {
              orderBy: { date: "asc" },
              include: {
                sessions: {
                  include: {
                    tasks: true,
                    issues: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!month) return null;

    // Compute statistics
    let totalSessions = 0;
    let completedSessions = 0;
    let totalTasks = 0;
    let completedTasks = 0;
    let totalIssues = 0;
    let solvedIssues = 0;
    let openIssues = 0;

    month.weeks.forEach((w) => {
      w.dailyReports.forEach((d) => {
        d.sessions.forEach((s) => {
          totalSessions++;
          if (s.status === "COMPLETED") completedSessions++;
          s.tasks.forEach((t) => {
            totalTasks++;
            if (t.completed) completedTasks++;
          });
          s.issues.forEach((iss) => {
            totalIssues++;
            if (iss.status === "SOLVED" || iss.status === "CLOSED") solvedIssues++;
            else openIssues++;
          });
        });
      });
    });

    return {
      month,
      stats: {
        totalSessions,
        completedSessions,
        totalTasks,
        completedTasks,
        totalIssues,
        solvedIssues,
        openIssues,
      },
    };
  }

  static async getWeekDetails(year: number, weekNumber: number) {
    const week = await prisma.week.findUnique({
      where: {
        year_weekNumber: { year, weekNumber },
      },
      include: {
        month: true,
        dailyReports: {
          orderBy: { date: "asc" },
          include: {
            sessions: {
              orderBy: { createdAt: "asc" },
              include: {
                tasks: true,
                issues: true,
                previousSession: true,
              },
            },
          },
        },
      },
    });

    if (!week) return null;

    let totalSessions = 0;
    let completedSessions = 0;
    let openIssues = 0;
    let solvedIssues = 0;

    week.dailyReports.forEach((d) => {
      d.sessions.forEach((s) => {
        totalSessions++;
        if (s.status === "COMPLETED") completedSessions++;
        s.issues.forEach((iss) => {
          if (iss.status === "SOLVED" || iss.status === "CLOSED") solvedIssues++;
          else openIssues++;
        });
      });
    });

    return {
      week,
      stats: {
        totalSessions,
        completedSessions,
        openIssues,
        solvedIssues,
      },
    };
  }
}
