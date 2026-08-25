"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Save,
  MessageSquare,
  Sparkles,
  Layers,
  CheckSquare,
  Square,
  ChevronRight,
  ExternalLink,
  Bot,
  RefreshCw,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";
import { NewIssueModal } from "@/components/issue/NewIssueModal";
import { ContinueSessionModal } from "@/components/session/ContinueSessionModal";

interface SessionViewProps {
  sessionId: string;
  onNavigateToSession: (sessionId: string, date?: string) => void;
  onNavigateToDaily: (date: string) => void;
  onOpenIssueChat: (issueId: string) => void;
  onSessionDeleted?: () => void;
}

export function SessionView({
  sessionId,
  onNavigateToSession,
  onNavigateToDaily,
  onOpenIssueChat,
  onSessionDeleted,
}: SessionViewProps) {
  const [session, setSession] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [status, setStatus] = useState("PLANNED");
  const [previousSummary, setPreviousSummary] = useState("");
  const [currentPlan, setCurrentPlan] = useState("");
  const [sessionSummary, setSessionSummary] = useState("");
  const [tasks, setTasks] = useState<Array<{ id: string; title: string; completed: boolean }>>([]);
  const [newTaskInput, setNewTaskInput] = useState("");

  // Modals
  const [isNewIssueOpen, setIsNewIssueOpen] = useState(false);
  const [isContinueModalOpen, setIsContinueModalOpen] = useState(false);

  const fetchSession = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/sessions/${sessionId}`);
      const json = await res.json();
      if (json.success && json.data) {
        const s = json.data;
        setSession(s);
        setTitle(s.title || "");
        setStartTime(s.startTime || "");
        setEndTime(s.endTime || "");
        setStatus(s.status || "PLANNED");
        setPreviousSummary(s.previousSummary || "");
        setCurrentPlan(s.currentPlan || "");
        setSessionSummary(s.sessionSummary || "");
        setTasks(s.tasks || []);
      }
    } catch (err) {
      console.error("Failed to load session:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSession();
  }, [sessionId]);

  const handleSave = async () => {
    setIsSaving(true);
    setSaveMessage(null);
    try {
      const res = await fetch(`/api/sessions/${sessionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          startTime,
          endTime,
          status,
          previousSummary,
          currentPlan,
          sessionSummary,
          tasks,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setSession(json.data);
        setSaveMessage("Đã lưu thành công!");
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

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskInput.trim()) return;
    const newTask = {
      id: "temp-" + Date.now(),
      title: newTaskInput.trim(),
      completed: false,
    };
    setTasks([...tasks, newTask]);
    setNewTaskInput("");
  };

  const handleToggleTask = (idx: number) => {
    const next = [...tasks];
    next[idx].completed = !next[idx].completed;
    setTasks(next);
  };

  const handleDeleteTask = (idx: number) => {
    const next = [...tasks];
    next.splice(idx, 1);
    setTasks(next);
  };

  const handleDeleteSession = async () => {
    if (!confirm("Bạn có chắc chắn muốn xóa phiên làm việc này không? Chuỗi liên tục sẽ tự động nối lại.")) return;
    try {
      const res = await fetch(`/api/sessions/${sessionId}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        onSessionDeleted?.();
      }
    } catch (err) {
      console.error("Failed to delete session:", err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center h-full text-slate-400 text-xs">
        <RefreshCw className="w-4 h-4 animate-spin mr-2" /> Đang tải Session...
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex-1 p-8 text-center text-slate-500">
        Không tìm thấy session này.
      </div>
    );
  }

  const completedTaskCount = tasks.filter((t) => t.completed).length;
  const taskProgress = tasks.length > 0 ? Math.round((completedTaskCount / tasks.length) * 100) : 0;

  const previousSession = session.previousSession;
  const nextSessions = session.nextSessions || [];

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 max-w-5xl mx-auto w-full">
      {/* 1. CONTINUOUS LINK BAR (Top Ribbon) */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 p-3 bg-gradient-to-r from-blue-50 via-indigo-50/50 to-slate-50 dark:from-blue-950/40 dark:via-indigo-950/30 dark:to-slate-900 rounded-xl border border-blue-200/60 dark:border-blue-900/60 shadow-xs">
        {/* Left: Previous Session Ribbon */}
        <div className="flex items-center gap-2 flex-wrap">
          {previousSession ? (
            <button
              onClick={() => onNavigateToSession(previousSession.id, previousSession.dailyReport?.date)}
              className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:text-blue-900 dark:hover:text-blue-100 hover:underline transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>← Previous Session:</span>
              <span className="font-bold bg-white/80 dark:bg-slate-800 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800">
                {previousSession.title} ({previousSession.dailyReport?.date || "Trước"})
              </span>
            </button>
          ) : (
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <span>Đây là Session đầu tiên trong chuỗi</span>
            </span>
          )}

          {previousSession && (
            <button
              onClick={() => setIsContinueModalOpen(true)}
              className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-md bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
            >
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>Kế thừa từ Session trước</span>
            </button>
          )}
        </div>

        {/* Right: Next Session link if any */}
        {nextSessions.length > 0 && (
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-500">Tiếp theo:</span>
            {nextSessions.map((next: any) => (
              <button
                key={next.id}
                onClick={() => onNavigateToSession(next.id, next.dailyReport?.date)}
                className="font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 flex items-center gap-0.5 bg-white/70 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700"
              >
                <span>{next.title}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 2. SESSION HEADER & CONTROLS */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <button
                onClick={() => onNavigateToDaily(session.dailyReport?.date)}
                className="hover:underline text-blue-600 dark:text-blue-400 font-medium"
              >
                Daily Report: {formatDate(session.dailyReport?.date, "dd/MM/yyyy")}
              </button>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {startTime || "--:--"} → {endTime || "--:--"}
              </span>
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Tên Session..."
              className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white bg-transparent border-b border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-blue-500 focus:outline-none w-full py-0.5 transition-colors"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Status Selector */}
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg border focus:outline-none transition-colors ${
                status === "COMPLETED"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800"
                  : status === "IN_PROGRESS"
                  ? "bg-blue-50 text-blue-700 border-blue-300 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800"
                  : "bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
              }`}
            >
              <option value="PLANNED">📅 Planned (Dự kiến)</option>
              <option value="IN_PROGRESS">⚡ In Progress (Đang làm)</option>
              <option value="COMPLETED">✅ Completed (Đã xong)</option>
            </select>

            {/* Save Button */}
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg shadow-sm transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? "Đang lưu..." : "Lưu thay đổi"}</span>
            </button>

            {/* Delete Session */}
            <button
              onClick={handleDeleteSession}
              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
              title="Xóa Session này"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {saveMessage && (
          <div className="text-xs text-emerald-600 font-medium animate-fade-in flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> {saveMessage}
          </div>
        )}

        {/* Time Inputs */}
        <div className="flex items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-medium">Bắt đầu:</span>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="px-2 py-1 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
            />
          </div>
          <span className="text-slate-400">→</span>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-medium">Kết thúc:</span>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="px-2 py-1 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* 3. SECTION: BUỔI TRƯỚC (PREVIOUS SESSION SUMMARY) */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-500" />
            <span>Buổi trước (Previous Session Context)</span>
          </h3>
          <span className="text-[11px] text-slate-400">Tự động lấy thông tin từ phiên trước</span>
        </div>
        <textarea
          rows={3}
          value={previousSummary}
          onChange={(e) => setPreviousSummary(e.target.value)}
          placeholder="Thông tin / kết quả nghiên cứu từ buổi làm việc trước..."
          className="w-full text-xs p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none leading-relaxed"
        />
      </div>

      {/* 4. SECTION: BUỔI NÀY (CURRENT PLAN & TASK CHECKLIST) */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            <span>Buổi này (Kế hoạch & Tasks)</span>
          </h3>
          {tasks.length > 0 && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">
                Tiến độ: {completedTaskCount}/{tasks.length} ({taskProgress}%)
              </span>
              <div className="w-20 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${taskProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Current Plan Text */}
        <textarea
          rows={3}
          value={currentPlan}
          onChange={(e) => setCurrentPlan(e.target.value)}
          placeholder="- Tìm hiểu coordinate transformation&#10;- Implement phần tính pose&#10;- Test với camera monocular"
          className="w-full text-xs p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none leading-relaxed"
        />

        {/* Task Checklist Items */}
        <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Checklist đầu việc chi tiết:
          </div>

          {tasks.map((task, idx) => (
            <div
              key={task.id || idx}
              className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 text-xs group hover:bg-slate-100/80 transition-colors"
            >
              <div
                onClick={() => handleToggleTask(idx)}
                className="flex items-center gap-2.5 cursor-pointer flex-1"
              >
                {task.completed ? (
                  <CheckSquare className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                ) : (
                  <Square className="w-4 h-4 text-slate-400 flex-shrink-0" />
                )}
                <span
                  className={`${
                    task.completed
                      ? "line-through text-slate-400 dark:text-slate-500"
                      : "text-slate-800 dark:text-slate-200"
                  }`}
                >
                  {task.title}
                </span>
              </div>
              <button
                onClick={() => handleDeleteTask(idx)}
                className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-500 transition-opacity"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}

          {/* Add Task Input Form */}
          <form onSubmit={handleAddTask} className="flex gap-2 pt-2">
            <input
              type="text"
              value={newTaskInput}
              onChange={(e) => setNewTaskInput(e.target.value)}
              placeholder="+ Thêm task con (VD: Viết hàm solvePnP wrapper)..."
              className="flex-1 text-xs px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={!newTaskInput.trim()}
              className="px-3 py-2 text-xs font-semibold text-white bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 disabled:opacity-40 rounded-lg transition-colors"
            >
              Thêm task
            </button>
          </form>
        </div>
      </div>

      {/* 5. SECTION: ISSUES (DANH SÁCH CÁC VẤN ĐỀ GẶP PHẢI) */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <span>Issues & AI Chat Assistant</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Mỗi Issue có một phòng chat AI riêng biệt với đầy đủ ngữ cảnh phiên làm việc.
            </p>
          </div>

          <button
            onClick={() => setIsNewIssueOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 border border-rose-200 dark:border-rose-800 rounded-lg transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Tạo Issue mới</span>
          </button>
        </div>

        {/* Issue Cards */}
        {session.issues?.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
            Chưa có Issue nào trong phiên này. Nhấn "+ Tạo Issue mới" nếu gặp khó khăn kỹ thuật.
          </div>
        ) : (
          <div className="space-y-3">
            {session.issues?.map((issue: any) => {
              const msgCount = issue.chatThread?.messages?.length || 0;
              return (
                <div
                  key={issue.id}
                  className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2 hover:border-slate-300 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1">
                      <AlertCircle
                        className={`w-4 h-4 flex-shrink-0 ${
                          issue.status === "SOLVED"
                            ? "text-emerald-500"
                            : issue.status === "INVESTIGATING"
                            ? "text-amber-500"
                            : "text-rose-500"
                        }`}
                      />
                      <h4 className="font-semibold text-xs text-slate-900 dark:text-white">
                        {issue.title}
                      </h4>
                      <Badge
                        variant={
                          issue.status === "SOLVED"
                            ? "success"
                            : issue.status === "INVESTIGATING"
                            ? "warning"
                            : "destructive"
                        }
                      >
                        {issue.status}
                      </Badge>
                    </div>

                    <button
                      onClick={() => onOpenIssueChat(issue.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg shadow-sm shadow-purple-500/20 transition-colors"
                    >
                      <Bot className="w-3.5 h-3.5" />
                      <span>Chat với AI</span>
                      {msgCount > 0 && (
                        <span className="px-1.5 py-0.2 bg-purple-800 text-[10px] rounded-full">
                          {msgCount}
                        </span>
                      )}
                    </button>
                  </div>

                  {issue.description && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 pl-6">
                      {issue.description}
                    </p>
                  )}

                  {issue.solution && (
                    <div className="ml-6 p-2.5 bg-emerald-50/70 dark:bg-emerald-950/30 rounded-lg border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-800 dark:text-emerald-200">
                      <div className="font-semibold flex items-center gap-1 mb-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Giải pháp đã xác nhận:</span>
                      </div>
                      <p className="whitespace-pre-wrap">{issue.solution}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 6. SECTION: SESSION WRAP-UP & SUMMARY */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Tổng kết phiên (Session Wrap-up Summary)</span>
          </h3>
          <span className="text-[11px] text-slate-400">
            Nội dung này sẽ tự động được chuyển giao làm bối cảnh cho Session kế tiếp!
          </span>
        </div>
        <textarea
          rows={3}
          value={sessionSummary}
          onChange={(e) => setSessionSummary(e.target.value)}
          placeholder="Hôm nay phiên này đã làm được gì? Đã giải quyết được những vấn đề gì? Điều gì cần làm tiếp ở phiên sau..."
          className="w-full text-xs p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none leading-relaxed"
        />
      </div>

      {/* Modals */}
      <NewIssueModal
        isOpen={isNewIssueOpen}
        onClose={() => setIsNewIssueOpen(false)}
        sessionId={sessionId}
        onIssueCreated={(newIssue) => {
          setSession((prev: any) => ({
            ...prev,
            issues: [newIssue, ...(prev.issues || [])],
          }));
          onOpenIssueChat(newIssue.id);
        }}
      />

      <ContinueSessionModal
        isOpen={isContinueModalOpen}
        onClose={() => setIsContinueModalOpen(false)}
        targetSessionId={sessionId}
        previousSession={previousSession}
        onContinued={() => fetchSession()}
      />
    </div>
  );
}
