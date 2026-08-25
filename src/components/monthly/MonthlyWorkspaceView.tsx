"use client";

import React, { useState, useEffect } from "react";
import {
  Layers,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Save,
  TrendingUp,
  FolderTree,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

interface MonthlyWorkspaceViewProps {
  monthId: string;
  onSelectWeek: (weekId: string) => void;
  onSelectDaily: (date: string) => void;
}

export function MonthlyWorkspaceView({
  monthId,
  onSelectWeek,
  onSelectDaily,
}: MonthlyWorkspaceViewProps) {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [goals, setGoals] = useState("");
  const [summary, setSummary] = useState("");
  const [completedSummary, setCompletedSummary] = useState("");
  const [unresolvedIssues, setUnresolvedIssues] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const fetchMonth = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/months/${monthId}`);
      const json = await res.json();
      if (json.success && json.data) {
        setData(json.data);
        setGoals(json.data.month.goals || "");
        setSummary(json.data.month.summary || "");
        setCompletedSummary(json.data.month.completedSummary || "");
        setUnresolvedIssues(json.data.month.unresolvedIssues || "");
      }
    } catch (err) {
      console.error("Failed to load month:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMonth();
  }, [monthId]);

  const handleSave = async () => {
    setIsSaving(true);
    setSaveMessage(null);
    try {
      const res = await fetch(`/api/months/${monthId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goals,
          summary,
          completedSummary,
          unresolvedIssues,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setSaveMessage("Đã lưu thông tin tháng!");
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
        <RefreshCw className="w-4 h-4 animate-spin mr-2" /> Đang tải Monthly Workspace...
      </div>
    );
  }

  if (!data) {
    return <div className="p-8 text-center text-slate-500">Không tìm thấy tháng này.</div>;
  }

  const { month, stats } = data;
  const weeks = month.weeks || [];

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 max-w-5xl mx-auto w-full">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-purple-600 dark:text-purple-400 mb-1">
            <Layers className="w-4 h-4" />
            <span>MONTHLY WORKSPACE</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {month.title || `Tháng ${month.month}/${month.year}`}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Tổng quan chiến lược, mục tiêu dài hạn và thống kê tích lũy trong tháng.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg shadow-sm transition-colors"
        >
          <Save className="w-4 h-4" />
          <span>{isSaving ? "Đang lưu..." : "Lưu Month"}</span>
        </button>
      </div>

      {saveMessage && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 rounded-xl text-xs text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{saveMessage}</span>
        </div>
      )}

      {/* Monthly Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[11px] text-slate-400 block font-medium">Tổng Sessions</span>
          <span className="text-2xl font-bold text-slate-900 dark:text-white mt-1 block">
            {stats.totalSessions}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[11px] text-slate-400 block font-medium">Tasks Hoàn thành</span>
          <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 block">
            {stats.completedTasks} / {stats.totalTasks}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[11px] text-slate-400 block font-medium">Issues đã giải quyết</span>
          <span className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1 block">
            {stats.solvedIssues}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[11px] text-slate-400 block font-medium">Issues còn tồn</span>
          <span className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1 block">
            {stats.openIssues}
          </span>
        </div>
      </div>

      {/* Strategic Goals & Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Goals */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-purple-500" />
            <span>Mục tiêu tháng (Monthly Goals)</span>
          </h3>
          <textarea
            rows={4}
            value={goals}
            onChange={(e) => setGoals(e.target.value)}
            placeholder="- Hoàn thành module VSLAM...&#10;- Học database...&#10;- Hoàn thành project X..."
            className="w-full text-xs p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none leading-relaxed"
          />
        </div>

        {/* Completed */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Đã hoàn thành (Completed Highlights)</span>
          </h3>
          <textarea
            rows={4}
            value={completedSummary}
            onChange={(e) => setCompletedSummary(e.target.value)}
            placeholder="Các kết quả nổi bật đã đạt được trong tháng..."
            className="w-full text-xs p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none leading-relaxed"
          />
        </div>
      </div>

      {/* Unresolved Issues in Month */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-rose-500" />
          <span>Vấn đề tồn đọng chưa giải quyết (Unresolved Issues)</span>
        </h3>
        <textarea
          rows={3}
          value={unresolvedIssues}
          onChange={(e) => setUnresolvedIssues(e.target.value)}
          placeholder="Ghi nhận các issue lớn hoặc technical debt cần xử lý ở các tháng tiếp theo..."
          className="w-full text-xs p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none leading-relaxed"
        />
      </div>

      {/* Weeks list inside month */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <FolderTree className="w-4 h-4 text-purple-600" />
          <span>Danh sách các tuần trong tháng ({weeks.length})</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {weeks.map((w: any) => (
            <div
              key={w.id}
              onClick={() => onSelectWeek(w.id)}
              className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hover:border-purple-500 cursor-pointer transition-colors flex items-center justify-between"
            >
              <div>
                <h4 className="font-semibold text-xs text-slate-900 dark:text-white">
                  {w.title || `Week ${w.weekNumber}`}
                </h4>
                <span className="text-[11px] text-slate-400">
                  {formatDate(w.startDate, "dd/MM")} - {formatDate(w.endDate, "dd/MM")} • {w.dailyReports?.length || 0} ngày
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
