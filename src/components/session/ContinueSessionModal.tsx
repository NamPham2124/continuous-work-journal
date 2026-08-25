"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { ArrowRight, CheckCircle2, ArrowRightCircle, Check, X, Layers, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

interface ContinueSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetSessionId: string;
  previousSession: any;
  onContinued: () => void;
}

export function ContinueSessionModal({
  isOpen,
  onClose,
  targetSessionId,
  previousSession,
  onContinued,
}: ContinueSessionModalProps) {
  // State for tasks actions: { [taskId]: 'continue' | 'complete' | 'move' | 'ignore' }
  const [taskActions, setTaskActions] = useState<Record<string, "continue" | "complete" | "move" | "ignore">>({});
  const [issueActions, setIssueActions] = useState<Record<string, "move" | "ignore">>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!previousSession) return null;

  const unfinishedTasks = previousSession.tasks?.filter((t: any) => !t.completed) || [];
  const openIssues = previousSession.issues?.filter((i: any) => i.status !== "SOLVED" && i.status !== "CLOSED") || [];

  const handleTaskActionChange = (taskId: string, action: "continue" | "complete" | "move" | "ignore") => {
    setTaskActions((prev) => ({ ...prev, [taskId]: action }));
  };

  const handleIssueActionChange = (issueId: string, action: "move" | "ignore") => {
    setIssueActions((prev) => ({ ...prev, [issueId]: action }));
  };

  const handleApply = async () => {
    setIsSubmitting(true);
    try {
      const taskPayload = unfinishedTasks.map((t: any) => ({
        id: t.id,
        title: t.title,
        action: taskActions[t.id] || "continue",
      }));

      const issuePayload = openIssues.map((iss: any) => ({
        id: iss.id,
        action: issueActions[iss.id] || "move",
      }));

      const res = await fetch(`/api/sessions/${targetSessionId}/continue`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: taskPayload,
          issues: issuePayload,
        }),
      });

      const json = await res.json();
      if (json.success) {
        onContinued();
        onClose();
      } else {
        alert("Lỗi: " + json.error);
      }
    } catch (err: any) {
      alert("Lỗi kết nối: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <>
          <ArrowRightCircle className="w-5 h-5 text-blue-600" />
          <span>Tiếp tục từ Session trước (Continue from Previous)</span>
        </>
      }
      description={`Kế thừa công việc chưa hoàn thành từ "${previousSession.title}" (${previousSession.dailyReport?.date || "Hôm trước"}).`}
      maxWidth="2xl"
    >
      <div className="space-y-5">
        {/* Previous Session Summary Box */}
        <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 text-xs">
          <div className="font-semibold text-slate-700 dark:text-slate-200 mb-1 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-slate-400" />
            <span>Tóm tắt kết quả buổi trước:</span>
          </div>
          <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
            {previousSession.sessionSummary || previousSession.currentPlan || "Không có ghi chú tóm tắt."}
          </p>
        </div>

        {/* Unfinished Tasks Selection */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Công việc chưa hoàn thành ({unfinishedTasks.length})
            </h4>
            <span className="text-[11px] text-slate-400">Chọn hành động cho từng mục</span>
          </div>

          {unfinishedTasks.length === 0 ? (
            <p className="text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 p-3 rounded-lg border border-emerald-200 dark:border-emerald-800/40">
              🎉 Tất cả các task trong session trước đều đã được hoàn thành!
            </p>
          ) : (
            <div className="space-y-2">
              {unfinishedTasks.map((task: any) => {
                const currentAction = taskActions[task.id] || "continue";
                return (
                  <div
                    key={task.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                  >
                    <div className="font-medium text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" />
                      <span>{task.title}</span>
                    </div>

                    <div className="flex items-center gap-1 flex-wrap">
                      <button
                        type="button"
                        onClick={() => handleTaskActionChange(task.id, "continue")}
                        className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                          currentAction === "continue"
                            ? "bg-blue-600 text-white font-semibold shadow-xs"
                            : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                        }`}
                      >
                        Tiếp tục làm
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTaskActionChange(task.id, "complete")}
                        className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                          currentAction === "complete"
                            ? "bg-emerald-600 text-white font-semibold shadow-xs"
                            : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                        }`}
                      >
                        Đánh dấu Xong
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTaskActionChange(task.id, "ignore")}
                        className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                          currentAction === "ignore"
                            ? "bg-slate-700 text-white font-semibold"
                            : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                        }`}
                      >
                        Bỏ qua
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Open Issues Selection */}
        {openIssues.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Issues chưa giải quyết ({openIssues.length})
            </h4>
            <div className="space-y-2">
              {openIssues.map((issue: any) => {
                const currentAction = issueActions[issue.id] || "move";
                return (
                  <div
                    key={issue.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                  >
                    <div className="font-medium text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
                      <span>{issue.title}</span>
                      <Badge variant="warning" size="sm">
                        {issue.status}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleIssueActionChange(issue.id, "move")}
                        className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                          currentAction === "move"
                            ? "bg-purple-600 text-white font-semibold shadow-xs"
                            : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                        }`}
                      >
                        Chuyển sang Session này
                      </button>

                      <button
                        type="button"
                        onClick={() => handleIssueActionChange(issue.id, "ignore")}
                        className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                          currentAction === "ignore"
                            ? "bg-slate-700 text-white font-semibold"
                            : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                        }`}
                      >
                        Giữ nguyên
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            Đóng
          </button>
          <button
            type="button"
            onClick={handleApply}
            disabled={isSubmitting}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg shadow-sm transition-colors"
          >
            {isSubmitting ? "Đang áp dụng..." : "Áp dụng vào Session này"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
