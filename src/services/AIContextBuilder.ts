import prisma from "@/lib/prisma";

export interface AIContextResult {
  issue: any;
  contextText: string;
  metadata: {
    monthTitle?: string;
    weekTitle?: string;
    date?: string;
    sessionTitle?: string;
    previousSessionTitle?: string;
  };
}

export class AIContextBuilder {
  /**
   * Build concise, high-signal structured context for an Issue
   */
  static async buildContextForIssue(issueId: string): Promise<AIContextResult> {
    const issue = await prisma.issue.findUnique({
      where: { id: issueId },
      include: {
        chatThread: {
          include: {
            messages: {
              orderBy: { createdAt: "asc" },
              take: 10,
            },
          },
        },
        session: {
          include: {
            tasks: true,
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
        },
      },
    });

    if (!issue) {
      throw new Error(`Issue not found with id: ${issueId}`);
    }

    const session = issue.session;
    const dailyReport = session?.dailyReport;
    const week = dailyReport?.week;
    const month = week?.month;
    const previousSession = session?.previousSession;

    // Retrieve other open issues in the session/day
    const relatedIssues = await prisma.issue.findMany({
      where: {
        sessionId: session.id,
        id: { not: issueId },
      },
      select: { title: true, status: true },
      take: 3,
    });

    const lines: string[] = [];

    lines.push(`## WORKSPACE HIERARCHY`);
    if (month) lines.push(`- Month: ${month.title || `Month ${month.month}/${month.year}`}`);
    if (week) lines.push(`- Week: ${week.title || `Week ${week.weekNumber}`}`);
    if (dailyReport) {
      lines.push(`- Date: ${dailyReport.date}`);
      if (dailyReport.todayPlan) lines.push(`- Daily Plan: ${dailyReport.todayPlan.trim()}`);
    }

    lines.push(`\n## CURRENT SESSION`);
    lines.push(`- Session Title: ${session.title}${session.startTime && session.endTime ? ` (${session.startTime} - ${session.endTime})` : ""}`);
    lines.push(`- Status: ${session.status}`);
    if (session.currentPlan) {
      lines.push(`- Plan / Tasks:\n${session.currentPlan.trim()}`);
    }
    if (session.tasks && session.tasks.length > 0) {
      lines.push(`- Task Checklist:`);
      session.tasks.forEach((t) => {
        lines.push(`  [${t.completed ? "x" : " "}] ${t.title}`);
      });
    }

    if (previousSession) {
      lines.push(`\n## PREVIOUS SESSION CONTEXT`);
      const prevDate = previousSession.dailyReport?.date;
      lines.push(`- Previous Session: ${previousSession.title}${prevDate ? ` on ${prevDate}` : ""}`);
      if (previousSession.sessionSummary) {
        lines.push(`- Previous Summary: ${previousSession.sessionSummary.trim()}`);
      } else if (previousSession.currentPlan) {
        lines.push(`- Previous Tasks: ${previousSession.currentPlan.trim()}`);
      }
    } else if (session.previousSummary) {
      lines.push(`\n## PREVIOUS SUMMARY`);
      lines.push(session.previousSummary.trim());
    }

    lines.push(`\n## TARGET ISSUE TO SOLVE`);
    lines.push(`- Issue Title: ${issue.title}`);
    lines.push(`- Current Status: ${issue.status}`);
    if (issue.description) {
      lines.push(`- Description / Details: ${issue.description.trim()}`);
    }
    if (issue.solution) {
      lines.push(`- Notes / Solution: ${issue.solution.trim()}`);
    }

    if (relatedIssues.length > 0) {
      lines.push(`\n## OTHER CONCURRENT ISSUES`);
      relatedIssues.forEach((ri) => {
        lines.push(`- [${ri.status}] ${ri.title}`);
      });
    }

    return {
      issue,
      contextText: lines.join("\n"),
      metadata: {
        monthTitle: month?.title || undefined,
        weekTitle: week?.title || undefined,
        date: dailyReport?.date || undefined,
        sessionTitle: session?.title || undefined,
        previousSessionTitle: previousSession?.title || undefined,
      },
    };
  }
}
