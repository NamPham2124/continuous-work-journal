"use client";

import React, { useState, useEffect } from "react";
import {
  Layers,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Save,
  ArrowRight,
  TrendingUp,
  RefreshCw,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";

interface WeeklyWorkspaceViewProps {
  weekId: string;
  onSelectDaily: (date: string) => void;
  onSelectSession: (sessionId: string, date: string) => void;
}

export function WeeklyWorkspaceView({
  weekId,
  onSelectDaily,
  onSelectSession,
}: WeeklyWorkspaceViewProps) {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [goals, setGoals] = useState("");
  const [summary, setSummary] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const fetchWeek = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/weeks/${weekId}`);
      const json = await res.json();
      if (json.success && json.data) {
        setData(json.data);
        setGoals(json.data.week.goals || "");
        setSummary(json.data.week.summary || "");
      }
    } catch (err) {
      console.error("Failed to load week:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWeek();
  }, [weekId]);

  const handleSave = async () => {
    setIsSaving(true);
    setSaveMessage(null);
    try {
      const res = await fetch(`/api/weeks/${weekId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goals, summary }),
      });
      const json = await res.json();
      if (json.success) {
        setSaveMessage("Đã lưu kế hoạch tuần!");
        setTimeout(() => setSaveMessage(null), 3000);
      }
    } catch (err: any) {
      alert("Lỗi: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center h-full text-slate-400 text-xs">
        <RefreshCw className="w-4 h-4 animate-spin mr-2" /> Đang tải Weekly Workspace...
      </div>
    );
  }

  if (!data) {
    return <div className="p-8 text-center text-slate-500">Không tìm thấy tuần này.</div>;
  }

  const { week, stats } = data;
  const dailyReports = week.dailyReports || [];

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 max-w-5xl mx-auto w-full">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1">
            <Layers className="w-4 h-4" />
            <span>WEEKLY WORKSPACE</span>
            <span>•</span>
            <span>{week.month?.title}</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {week.title || `Week ${week.weekNumber}`}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Thời gian: {formatDate(week.startDate, "dd/MM/yyyy")} → {formatDate(week.endDate, "dd/MM/yyyy")}
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors"
        >
          <Save className="w-4 h-4" />
          <span>{isSaving ? "Đang lưu..." : "Lưu thay đổi"}</span>
        </button>
      </div>

      {saveMessage && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 rounded-xl text-xs text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{saveMessage}</span>
        </div>
      )}

      {/* Weekly Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[11px] text-slate-400 block font-medium">Tổng Sessions</span>
          <span className="text-2xl font-bold text-slate-900 dark:text-white mt-1 block">
            {stats.totalSessions}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[11px] text-slate-400 block font-medium">Đã hoàn thành</span>
          <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 block">
            {stats.completedSessions}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[11px] text-slate-400 block font-medium">Issues đã giải quyết</span>
          <span className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1 block">
            {stats.solvedIssues}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[11px] text-slate-400 block font-medium">Issues đang mở</span>
          <span className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1 block">
            {stats.openIssues}
          </span>
        </div>
      </div>

      {/* Weekly Goals & Retrospective */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            <span>Mục tiêu tuần (Weekly Goals)</span>
          </h3>
          <textarea
            rows={4}
            value={goals}
            onChange={(e) => setGoals(e.target.value)}
            placeholder="Kế hoạch mục tiêu trọng tâm cần hoàn thành trong tuần này..."
            className="w-full text-xs p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none leading-relaxed"
          />
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Tổng kết tuần (Weekly Summary)</span>
          </h3>
          <textarea
            rows={4}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Tổng kết những việc đã làm được, kiến thức thu được và các tồn đọng cần chuyển sang tuần kế..."
            className="w-full text-xs p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none leading-relaxed"
          />
        </div>
      </div>

      {/* Day by day Breakdown */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <Calendar className="w-4 h-4 text-blue-600" />
          <span>Lịch trình các ngày trong tuần</span>
        </h3>

        <div className="space-y-3">
          {dailyReports.map((dr: any) => {
            const sessCount = dr.sessions?.length || 0;
            return (
              <div
                key={dr.id}
                className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hover:border-blue-400 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <button
                    onClick={() => onSelectDaily(dr.date)}
                    className="font-bold text-sm text-slate-900 dark:text-white hover:text-blue-600 flex items-center gap-2"
                  >
                    <span>{formatDate(dr.date, "EEEE, dd/MM/yyyy")}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                  <span className="text-xs bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded text-slate-700 dark:text-slate-300 font-medium">
                    {sessCount} sessions
                  </span>
                </div>

                {dr.todayPlan && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 mb-2">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">Kế hoạch:</span>{" "}
                    {dr.todayPlan}
                  </p>
                )}

                {/* Session list inside day */}
                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                  {dr.sessions?.map((s: any) => (
                    <button
                      key={s.id}
                      onClick={() => onSelectSession(s.id, dr.date)}
                      className="px-2.5 py-1 text-xs rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-blue-600 transition-colors flex items-center gap-1.5 font-medium"
                    >
                      <Clock className="w-3 h-3 text-blue-500" />
                      <span>{s.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
