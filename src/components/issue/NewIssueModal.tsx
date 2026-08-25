"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { AlertCircle } from "lucide-react";

interface NewIssueModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessionId: string;
  onIssueCreated: (newIssue: any) => void;
}

export function NewIssueModal({
  isOpen,
  onClose,
  sessionId,
  onIssueCreated,
}: NewIssueModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("OPEN");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          title: title.trim(),
          description: description.trim() || undefined,
          status,
        }),
      });

      const json = await res.json();
      if (json.success) {
        onIssueCreated(json.data);
        setTitle("");
        setDescription("");
        setStatus("OPEN");
        onClose();
      } else {
        alert("Lỗi khi tạo issue: " + json.error);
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
          <AlertCircle className="w-5 h-5 text-rose-500" />
          <span>Thêm Issue mới</span>
        </>
      }
      description="Ghi nhận vấn đề, lỗi, hoặc thắc mắc gặp phải trong phiên làm việc này."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Tiêu đề Issue *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ví dụ: Chưa hiểu rõ Z trong hệ tọa độ camera"
            className="w-full text-xs px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Mô tả chi tiết / Câu hỏi
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mô tả cụ thể lỗi gặp phải hoặc điều bạn chưa nắm rõ để AI có thể hỗ trợ tốt nhất..."
            className="w-full text-xs px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Trạng thái ban đầu
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full text-xs px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="OPEN">🔴 Open (Mới gặp phải)</option>
            <option value="INVESTIGATING">🟡 Investigating (Đang tìm hiểu)</option>
            <option value="SOLVED">🟢 Solved (Đã giải quyết)</option>
          </select>
        </div>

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
            {isSubmitting ? "Đang tạo..." : "Tạo Issue"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
