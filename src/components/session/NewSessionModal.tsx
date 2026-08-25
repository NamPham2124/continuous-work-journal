"use client";

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/Modal";
import { Plus, Clock, Sparkles, ArrowRight } from "lucide-react";
import { getTodayString } from "@/lib/utils";

interface NewSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultDate?: string;
  onSessionCreated: (session: any) => void;
}

export function NewSessionModal({
  isOpen,
  onClose,
  defaultDate,
  onSessionCreated,
}: NewSessionModalProps) {
  const [date, setDate] = useState(defaultDate || getTodayString());
  const [template, setTemplate] = useState("Morning");
  const [title, setTitle] = useState("Morning Session");
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("12:00");
  const [previousSummary, setPreviousSummary] = useState("");
  const [currentPlan, setCurrentPlan] = useState("");
  const [isLoadingContext, setIsLoadingContext] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previousSessionTitle, setPreviousSessionTitle] = useState("");

  // Preset templates
  const applyTemplate = (type: string) => {
    setTemplate(type);
    if (type === "Morning") {
      setTitle("Morning Session");
      setStartTime("08:00");
      setEndTime("12:00");
    } else if (type === "Afternoon") {
      setTitle("Afternoon Session");
      setStartTime("13:30");
      setEndTime("17:30");
    } else if (type === "Evening") {
      setTitle("Evening Session");
      setStartTime("19:30");
      setEndTime("22:30");
    } else {
      setTitle("Deep Work Session");
      setStartTime("");
      setEndTime("");
    }
  };

  // Fetch continuous previous context when opening modal
  useEffect(() => {
    if (!isOpen) return;

    setDate(defaultDate || getTodayString());

    const fetchPreviousContext = async () => {
      setIsLoadingContext(true);
      try {
        const res = await fetch(`/api/sessions/previous-context?date=${defaultDate || getTodayString()}`);
        const json = await res.json();
        if (json.success && json.data) {
          setPreviousSummary(json.data.previousSummary || "");
          setPreviousSessionTitle(json.data.previousSessionTitle || "");
        }
      } catch (err) {
        console.error("Failed to fetch previous context:", err);
      } finally {
        setIsLoadingContext(false);
      }
    };

    fetchPreviousContext();
  }, [isOpen, defaultDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          title: title.trim(),
          startTime: startTime || undefined,
          endTime: endTime || undefined,
          previousSummary: previousSummary.trim() || undefined,
          currentPlan: currentPlan.trim() || undefined,
          status: "PLANNED",
        }),
      });

      const json = await res.json();
      if (json.success) {
        onSessionCreated(json.data);
        setCurrentPlan("");
        onClose();
      } else {
        alert("Lỗi khi tạo Session: " + json.error);
      }
    } catch (err: any) {
      alert("Lỗi: " + err.message);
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
          <Plus className="w-5 h-5 text-blue-600" />
          <span>Tạo Phiên Làm Việc Mới (New Session)</span>
        </>
      }
      description="Tự động liên kết liên tục với phiên trước đó trong chuỗi công việc."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Date & Template Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Ngày làm việc (Date) *
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Template nhanh
            </label>
            <div className="flex gap-1">
              {["Morning", "Afternoon", "Evening", "Custom"].map((t) => (
                <button
                  type="button"
                  key={t}
                  onClick={() => applyTemplate(t)}
                  className={`flex-1 py-2 text-xs rounded-lg font-medium transition-colors border ${
                    template === t
                      ? "bg-blue-50 dark:bg-blue-950/60 border-blue-500 text-blue-700 dark:text-blue-300"
                      : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {t === "Morning" ? "Sáng" : t === "Afternoon" ? "Chiều" : t === "Evening" ? "Tối" : "Tùy biến"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Title and Times */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Tên Session *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Morning Session"
              className="w-full text-xs px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Bắt đầu (Start)
            </label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Kết thúc (End)
            </label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Continuous Previous Session Suggestion */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Buổi trước (Tự động kế thừa từ {previousSessionTitle || "phiên trước"})</span>
            </label>
            {isLoadingContext && <span className="text-[10px] text-slate-400">Đang quét session trước...</span>}
          </div>
          <textarea
            rows={2}
            value={previousSummary}
            onChange={(e) => setPreviousSummary(e.target.value)}
            placeholder="Tóm tắt công việc / bối cảnh từ phiên trước..."
            className="w-full text-xs px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        {/* Current Plan */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Buổi này (Kế hoạch & Mục tiêu cần đạt) *
          </label>
          <textarea
            rows={3}
            value={currentPlan}
            onChange={(e) => setCurrentPlan(e.target.value)}
            placeholder="- Tìm hiểu coordinate transformation&#10;- Implement phần tính pose&#10;- Test với camera monocular"
            className="w-full text-xs px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !title.trim()}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg shadow-sm transition-colors"
          >
            {isSubmitting ? "Đang tạo..." : "Khởi tạo Session"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
