"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  ArrowRight,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Play,
  TrendingUp,
  Layers,
  Bot,
  Activity,
  Plus,
  RefreshCw,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatDate, getVietnameseDayOfWeek } from "@/lib/utils";

interface DashboardViewProps {
  onSelectSession: (sessionId: string, date?: string) => void;
  onSelectDaily: (date: string) => void;
  onOpenNewSession: () => void;
  onOpenIssueChat: (issueId: string) => void;
}

export function DashboardView({
  onSelectSession,
  onSelectDaily,
  onOpenNewSession,
  onOpenIssueChat,
}: DashboardViewProps) {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboard = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/dashboard");
      const json = await res.json();
      if (json.success && json.data) {
        setData(json.data);
      }
    } catch (err) {
      console.error("Failed to load dashboard:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center h-full text-slate-400 text-xs">
        <RefreshCw className="w-4 h-4 animate-spin mr-2" /> Đang tải dữ liệu Dashboard...
      </div>
    );
  }

  if (!data) {
    return <div className="p-8 text-center text-slate-500">Không thể tải thông tin Dashboard.</div>;
  }

  const { today, todayReport, currentSession, previousSession, openIssues, recentSessions, stats } = data;

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 max-w-5xl mx-auto w-full">
      {/* 1. HERO BANNER: TODAY & ACTIVE SESSION */}
      <div className="bg-gradient-to-br from-blue-600 via-indigo-600 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        {/* Background decorative blur */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-white/15 backdrop-blur-md rounded-full text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-200" />
                <span>Today — {formatDate(today, "EEEE, dd/MM/yyyy")}</span>
              </span>
              <span className="text-xs text-blue-200">({getVietnameseDayOfWeek(today)})</span>
            </div>

            <button
              onClick={() => onSelectDaily(today)}
              className="text-xs font-medium text-blue-100 hover:text-white underline flex items-center gap-1"
            >
              <span>Xem Daily Report hôm nay</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Current & Previous Session Connection Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {/* Current Session Box */}
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-blue-200">
                <span className="font-semibold uppercase tracking-wider flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-300" />
                  <span>Current Active Session</span>
                </span>
                {currentSession && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/20 text-amber-200 border border-amber-300/30">
                    {currentSession.status}
                  </span>
                )}
              </div>

              {currentSession ? (
                <div>
                  <h3 className="text-lg font-bold text-white">{currentSession.title}</h3>
                  <p className="text-xs text-blue-100/90 line-clamp-2 mt-1">
                    {currentSession.currentPlan || "Chưa nhập kế hoạch chi tiết cho session này."}
                  </p>
                  <div className="pt-3">
                    <button
                      onClick={() => onSelectSession(currentSession.id, today)}
                      className="px-4 py-2 rounded-xl bg-white text-blue-900 font-bold text-xs hover:bg-blue-50 transition-colors flex items-center gap-1.5 shadow-md"
                    >
                      <Play className="w-3.5 h-3.5 fill-blue-900" />
                      <span>Tiếp tục làm việc trong Session</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-2">
                  <p className="text-xs text-blue-100/80 mb-3">
                    Hôm nay chưa có session nào đang chạy.
                  </p>
                  <button
                    onClick={onOpenNewSession}
                    className="px-4 py-2 rounded-xl bg-white text-blue-900 font-bold text-xs hover:bg-blue-50 transition-colors flex items-center gap-1.5 shadow-md"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Bắt đầu Morning Session ngay</span>
                  </button>
                </div>
              )}
            </div>

            {/* Previous Session Chain Box */}
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 space-y-2 flex flex-col justify-between">
              <div>
                <div className="text-xs text-blue-200 font-semibold uppercase tracking-wider flex items-center gap-1 mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-blue-300" />
                  <span>Liên kết Session trước (Previous Context)</span>
                </div>

                {previousSession ? (
                  <div>
                    <h4 className="font-bold text-white text-sm">
                      {previousSession.title} ({previousSession.dailyReport?.date || "Trước"})
                    </h4>
                    <p className="text-xs text-blue-100/80 line-clamp-3 mt-1 leading-relaxed">
                      {previousSession.sessionSummary || previousSession.currentPlan || "Không có tóm tắt."}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-blue-100/70">
                    Chưa có session trước trong chuỗi liên tục.
                  </p>
                )}
              </div>

              {previousSession && (
                <div className="pt-2">
                  <button
                    onClick={() => onSelectSession(previousSession.id, previousSession.dailyReport?.date)}
                    className="text-xs text-blue-200 hover:text-white font-medium flex items-center gap-1 hover:underline"
                  >
                    <span>Xem chi tiết session trước</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. STATS BAR */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">Sessions hôm nay</span>
            <span className="text-xl font-bold text-slate-900 dark:text-white">
              {stats.todaySessionsCount} phiên
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center flex-shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">Issues đang mở</span>
            <span className="text-xl font-bold text-rose-600 dark:text-rose-400">
              {stats.openIssuesCount} vấn đề
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">Tasks đã hoàn thành</span>
            <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
              {stats.completedTasksCount} tasks
            </span>
          </div>
        </div>
      </div>

      {/* 3. OPEN ISSUES & AI QUICK ACCESS */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500" />
            <span>Các vấn đề kỹ thuật đang cần giải quyết ({openIssues.length})</span>
          </h3>
          <span className="text-xs text-slate-400">Chat AI để gỡ rối</span>
        </div>

        {openIssues.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
            Tuyệt vời! Không có issue nào đang bị nghẽn.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {openIssues.map((issue: any) => (
              <div
                key={issue.id}
                className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-2 hover:border-purple-400 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <Badge variant={issue.status === "INVESTIGATING" ? "warning" : "destructive"}>
                      {issue.status}
                    </Badge>
                    <span className="text-[10px] text-slate-400">
                      {issue.session?.title} • {issue.session?.dailyReport?.date}
                    </span>
                  </div>
                  <h4 className="font-semibold text-xs text-slate-900 dark:text-white line-clamp-1">
                    {issue.title}
                  </h4>
                  {issue.description && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                      {issue.description}
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between">
                  <button
                    onClick={() => onSelectSession(issue.session?.id, issue.session?.dailyReport?.date)}
                    className="text-[11px] text-slate-600 dark:text-slate-400 hover:text-blue-600"
                  >
                    Xem Session
                  </button>
                  <button
                    onClick={() => onOpenIssueChat(issue.id)}
                    className="flex items-center gap-1 text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline"
                  >
                    <Bot className="w-3.5 h-3.5" />
                    <span>Mở AI Chat</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. RECENT ACTIVITY TIMELINE */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-600" />
            <span>Lịch sử các phiên gần đây (Continuous Timeline)</span>
          </h3>
        </div>

        <div className="space-y-3">
          {recentSessions.map((sess: any) => {
            const date = sess.dailyReport?.date;
            return (
              <div
                key={sess.id}
                onClick={() => onSelectSession(sess.id, date)}
                className="group p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/80 hover:border-blue-500 cursor-pointer transition-colors flex items-center justify-between"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                      {sess.title}
                    </span>
                    <Badge variant={sess.status === "COMPLETED" ? "success" : "blue"}>
                      {sess.status}
                    </Badge>
                    <span className="text-xs text-slate-400">
                      • {date ? formatDate(date, "dd/MM/yyyy") : ""}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                    {sess.sessionSummary || sess.currentPlan || sess.previousSummary || "Session logs"}
                  </p>
                </div>

                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors ml-3 flex-shrink-0" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
