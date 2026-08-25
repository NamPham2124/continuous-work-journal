import prisma from "@/lib/prisma";

export interface SearchResultItem {
  id: string;
  type: "session" | "issue" | "daily_report" | "chat_message";
  title: string;
  subtitle: string;
  snippet: string;
  date?: string;
  linkUrl: string;
}

export class SearchService {
  static async search(query: string): Promise<SearchResultItem[]> {
    if (!query || query.trim().length === 0) return [];
    const q = query.trim();

    const results: SearchResultItem[] = [];

    // 1. Search Sessions (with case-insensitive mode for PostgreSQL)
    const sessions = await prisma.session.findMany({
      where: {
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { currentPlan: { contains: q, mode: "insensitive" } },
          { sessionSummary: { contains: q, mode: "insensitive" } },
          { previousSummary: { contains: q, mode: "insensitive" } },
        ],
      },
      include: { dailyReport: true },
      take: 10,
    });

    sessions.forEach((s) => {
      results.push({
        id: s.id,
        type: "session",
        title: s.title,
        subtitle: `Session • ${s.dailyReport?.date || "No date"}`,
        snippet: s.sessionSummary || s.currentPlan || s.previousSummary || "Session details match",
        date: s.dailyReport?.date,
        linkUrl: `/?date=${s.dailyReport?.date}&sessionId=${s.id}`,
      });
    });

    // 2. Search Issues
    const issues = await prisma.issue.findMany({
      where: {
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
          { solution: { contains: q, mode: "insensitive" } },
        ],
      },
      include: {
        session: {
          include: { dailyReport: true },
        },
      },
      take: 10,
    });

    issues.forEach((iss) => {
      results.push({
        id: iss.id,
        type: "issue",
        title: iss.title,
        subtitle: `Issue [${iss.status}] • ${iss.session?.title || "Session"} (${iss.session?.dailyReport?.date || ""})`,
        snippet: iss.description || iss.solution || "Issue matching query",
        date: iss.session?.dailyReport?.date,
        linkUrl: `/?date=${iss.session?.dailyReport?.date}&sessionId=${iss.session?.id}&issueId=${iss.id}`,
      });
    });

    // 3. Search Daily Reports
    const dailyReports = await prisma.dailyReport.findMany({
      where: {
        OR: [
          { todayPlan: { contains: q, mode: "insensitive" } },
          { dailySummary: { contains: q, mode: "insensitive" } },
          { yesterdaySummary: { contains: q, mode: "insensitive" } },
          { issuesSummary: { contains: q, mode: "insensitive" } },
        ],
      },
      take: 5,
    });

    dailyReports.forEach((dr) => {
      results.push({
        id: dr.id,
        type: "daily_report",
        title: `Daily Report: ${dr.date}`,
        subtitle: `Daily Overview`,
        snippet: dr.todayPlan || dr.dailySummary || dr.yesterdaySummary || "",
        date: dr.date,
        linkUrl: `/?date=${dr.date}`,
      });
    });

    // 4. Search Chat Messages
    const chatMessages = await prisma.chatMessage.findMany({
      where: {
        content: { contains: q, mode: "insensitive" },
      },
      include: {
        thread: {
          include: {
            issue: {
              include: {
                session: {
                  include: { dailyReport: true },
                },
              },
            },
          },
        },
      },
      take: 10,
    });

    chatMessages.forEach((msg) => {
      const issue = msg.thread?.issue;
      const session = issue?.session;
      results.push({
        id: msg.id,
        type: "chat_message",
        title: `AI Chat: ${issue?.title || "Issue discussion"}`,
        subtitle: `${msg.role.toUpperCase()} message in ${session?.title || "Session"}`,
        snippet: msg.content.length > 150 ? msg.content.substring(0, 150) + "..." : msg.content,
        date: session?.dailyReport?.date,
        linkUrl: `/?date=${session?.dailyReport?.date}&sessionId=${session?.id}&issueId=${issue?.id}`,
      });
    });

    return results;
  }
}
