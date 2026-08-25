"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  Save,
  Layers,
  ChevronRight,
  ArrowRight,
  Sparkles,
  Bot,
  RefreshCw,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatDate, getVietnameseDayOfWeek } from "@/lib/utils";

interface DailyReportViewProps {
  date: string;
  onSelectSession: (sessionId: string, date: string) => void;
  onOpenNewSession: (defaultDate?: string) => void;
  onOpenIssueChat: (issueId: string) => void;
}

export function DailyReportView({
  date,
  onSelectSession,
  onOpenNewSession,
  onOpenIssueChat,
}: DailyReportViewProps) {
  const [report, setReport] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // Form fields
  const [yesterdaySummary, setYesterdaySummary] = useState("");
  const [todayPlan, setTodayPlan] = useState("");
  const [dailySummary, setDailySummary] = useState("");

  const fetchDailyReport = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/daily-reports?date=${date}`);
      const json = await res.json();
      if (json.success && json.data) {
        setReport(json.data);
        setYesterdaySummary(json.data.yesterdaySummary || "");
        setTodayPlan(json.data.todayPlan || "");
        setDailySummary(json.data.dailySummary || "");
      }
    } catch (err) {
      console.error("Failed to load daily report:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDailyReport();
  }, [date]);

  const handleSave = async () => {
    if (!report) return;
    setIsSaving(true);
    setSaveMessage(null);
    try {
      const res = await fetch(`/api/daily-reports/${report.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          yesterdaySummary,
          todayPlan,
          dailySummary,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setReport((prev: any) => ({ ...prev, ...json.data }));
        setSaveMessage("Đã lưu Daily Report thành công!");
        setTimeout(() => setSaveMessage(null), 3000);
      } else {
        alert("Lỗi khi lưu: " + json.error);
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
        <RefreshCw className="w-4 h-4 animate-spin mr-2" /> Đang tải Daily Report...
      </div>
    );
  }

  const sessions = report?.sessions || [];
  const allIssues = sessions.flatMap((s: any) => s.issues || []);
  const openIssuesCount = allIssues.filter((i: any) => i.status !== "SOLVED" && i.status !== "CLOSED").length;

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 max-w-5xl mx-auto w-full">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1">
            <Calendar className="w-4 h-4" />
            <span>DAILY WORKSPACE</span>
            <span>•</span>
            <span>{getVietnameseDayOfWeek(date)}</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Daily Report — {formatDate(date, "dd/MM/yyyy")}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Tổng hợp và liên kết toàn bộ phiên làm việc, kế hoạch và các issue trong ngày.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onOpenNewSession(date)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>+ Tạo Session hôm nay</span>
          </button>

          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? "Đang lưu..." : "Lưu Report"}</span>
          </button>
        </div>
      </div>

      {saveMessage && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{saveMessage}</span>
        </div>
      )}

      {/* 1. YESTERDAY & TODAY PLAN COLUMNS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Yesterday Box */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-slate-400" />
              <span>Yesterday (Hôm trước)</span>
            </h3>
            <span className="text-[10px] text-slate-400">Tự động lấy từ ngày trước</span>
          </div>
          <textarea
            rows={4}
            value={yesterdaySummary}
            onChange={(e) => setYesterdaySummary(e.target.value)}
            placeholder="- Đã hoàn thành phần A...&#10;- Đang làm dở phần B...&#10;- Có issue C chưa giải quyết..."
            className="w-full text-xs p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none leading-relaxed"
          />
        </div>

        {/* Today Plan Box */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              <span>Today Plan (Kế hoạch hôm nay)</span>
            </h3>
            <span className="text-[10px] text-slate-400">Mục tiêu trọng tâm</span>
          </div>
          <textarea
            rows={4}
            value={todayPlan}
            onChange={(e) => setTodayPlan(e.target.value)}
            placeholder="- Triển khai coordinate transformation...&#10;- Hiểu rõ PnP solver...&#10;- Test với monocular VO..."
            className="w-full text-xs p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none leading-relaxed"
          />
        </div>
      </div>

      {/* 2. SESSIONS IN THIS DAY */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600" />
            <span>Các phiên làm việc trong ngày ({sessions.length})</span>
          </h3>
          <button
            onClick={() => onOpenNewSession(date)}
            className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm Session</span>
          </button>
        </div>

        {sessions.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
            Chưa có session nào trong ngày này. Hãy bấm "+ Thêm Session" để bắt đầu!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {sessions.map((sess: any, index: number) => {
              const taskCount = sess.tasks?.length || 0;
              const completedTasks = sess.tasks?.filter((t: any) => t.completed).length || 0;
              const issueCount = sess.issues?.length || 0;

              return (
                <div
                  key={sess.id}
                  onClick={() => onSelectSession(sess.id, date)}
                  className="group p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 hover:border-blue-500 dark:hover:border-blue-400 cursor-pointer transition-all shadow-xs flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono text-slate-400">#{index + 1}</span>
                      <Badge
                        variant={
                          sess.status === "COMPLETED"
                            ? "success"
                            : sess.status === "IN_PROGRESS"
                            ? "blue"
                            : "secondary"
                        }
                      >
                        {sess.status}
                      </Badge>
                    </div>

                    <h4 className="font-semibold text-sm text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                      {sess.title}
                    </h4>

                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>
                        {sess.startTime || "--:--"} → {sess.endTime || "--:--"}
                      </span>
                    </div>

                    {sess.currentPlan && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                        {sess.currentPlan}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-[11px] text-slate-500">
                    <span>
                      Tasks: {completedTasks}/{taskCount}
                    </span>
                    {issueCount > 0 && (
                      <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1 font-medium">
                        <AlertCircle className="w-3 h-3" />
                        {issueCount} issues
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. ISSUES AGGREGATION IN THIS DAY */}
      {allIssues.length > 0 && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500" />
              <span>Tổng hợp Issues trong ngày ({allIssues.length})</span>
            </h3>
            <span className="text-xs text-slate-400">{openIssuesCount} đang mở</span>
          </div>

          <div className="space-y-2">
            {allIssues.map((iss: any) => (
              <div
                key={iss.id}
                className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
              >
                <div className="flex items-center gap-2 flex-1">
                  <Badge
                    variant={
                      iss.status === "SOLVED"
                        ? "success"
                        : iss.status === "INVESTIGATING"
                        ? "warning"
                        : "destructive"
                    }
                  >
                    {iss.status}
                  </Badge>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {iss.title}
                  </span>
                </div>

                <button
                  onClick={() => onOpenIssueChat(iss.id)}
                  className="flex items-center gap-1 text-purple-600 dark:text-purple-400 hover:underline font-medium"
                >
                  <Bot className="w-3.5 h-3.5" />
                  <span>Chat AI</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. DAILY SUMMARY & WRAP-UP */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Daily Summary (Tổng kết ngày)</span>
          </h3>
          <span className="text-[11px] text-slate-400">Cuối ngày tự đánh giá</span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Hôm nay đã làm được gì? Cái gì chưa hoàn thành? Issue nào vẫn còn tồn đọng?
        </p>
        <textarea
          rows={3}
          value={dailySummary}
          onChange={(e) => setDailySummary(e.target.value)}
          placeholder="Hôm nay đã hoàn thành xong coordinate transformation, giải quyết xong vấn đề Z coordinate qua trao đổi với AI, còn phần PnP để sáng mai tiếp tục..."
          className="w-full text-xs p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none leading-relaxed"
        />
      </div>
    </div>
  );
}
