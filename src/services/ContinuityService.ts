import prisma from "@/lib/prisma";

export interface SessionContextSuggestion {
  previousSessionId: string | null;
  previousSessionTitle: string | null;
  previousSummary: string;
  unfinishedTasks: Array<{ id: string; title: string }>;
  openIssues: Array<{ id: string; title: string; status: string }>;
}

export class ContinuityService {
  /**
   * Find the most recent session across the entire database
   */
  static async getLatestSession(excludeSessionId?: string) {
    return prisma.session.findFirst({
      where: excludeSessionId ? { id: { not: excludeSessionId } } : undefined,
      orderBy: { createdAt: "desc" },
      include: {
        dailyReport: {
          include: {
            week: {
              include: {
                month: true,
              },
            },
          },
        },
        tasks: true,
        issues: true,
      },
    });
  }

  /**
   * Get suggestions and context for creating a new session
   */
  static async prepareNewSessionContext(dateStr?: string): Promise<SessionContextSuggestion> {
    const latest = await this.getLatestSession();

    if (!latest) {
      return {
        previousSessionId: null,
        previousSessionTitle: null,
        previousSummary: "",
        unfinishedTasks: [],
        openIssues: [],
      };
    }

    const unfinishedTasks = await prisma.taskItem.findMany({
      where: {
        sessionId: latest.id,
        completed: false,
      },
      select: { id: true, title: true },
    });

    const openIssues = await prisma.issue.findMany({
      where: {
        status: { in: ["OPEN", "INVESTIGATING"] },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, title: true, status: true },
    });

    let previousSummary = latest.sessionSummary || latest.currentPlan || "";
    if (unfinishedTasks.length > 0) {
      previousSummary += (previousSummary ? "\n\n" : "") + "Những việc chưa hoàn thành:\n" + unfinishedTasks.map((t) => `- ${t.title}`).join("\n");
    }

    const formattedDate = latest.dailyReport?.date || "";
    const titleWithDate = `${latest.title}${formattedDate ? ` (${formattedDate})` : ""}`;

    return {
      previousSessionId: latest.id,
      previousSessionTitle: titleWithDate,
      previousSummary,
      unfinishedTasks,
      openIssues,
    };
  }

  /**
   * Batch process actions for "Continue From Previous Session"
   */
  static async handleContinueActions(
    targetSessionId: string,
    actions: {
      tasks?: Array<{ id: string; action: "continue" | "complete" | "move" | "ignore"; title?: string }>;
      issues?: Array<{ id: string; action: "move" | "ignore" }>;
    }
  ) {
    const targetSession = await prisma.session.findUnique({
      where: { id: targetSessionId },
      include: { tasks: true },
    });

    if (!targetSession) throw new Error("Target session not found");

    if (actions.tasks && actions.tasks.length > 0) {
      for (const t of actions.tasks) {
        if (t.action === "continue" || t.action === "move") {
          // Copy task to target session
          await prisma.taskItem.create({
            data: {
              sessionId: targetSessionId,
              title: t.title || "Untitled task",
              completed: false,
            },
          });
          if (t.action === "move") {
            // mark old task completed or remove
            await prisma.taskItem.update({
              where: { id: t.id },
              data: { completed: true },
            });
          }
        } else if (t.action === "complete") {
          await prisma.taskItem.update({
            where: { id: t.id },
            data: { completed: true },
          });
        }
      }
    }

    if (actions.issues && actions.issues.length > 0) {
      for (const iss of actions.issues) {
        if (iss.action === "move") {
          await prisma.issue.update({
            where: { id: iss.id },
            data: { sessionId: targetSessionId },
          });
        }
      }
    }

    return prisma.session.findUnique({
      where: { id: targetSessionId },
      include: { tasks: true, issues: true, previousSession: true },
    });
  }
}
