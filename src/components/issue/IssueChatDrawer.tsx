"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Send,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
  Check,
  Bot,
  User,
  Info,
  ChevronDown,
  ChevronUp,
  RefreshCw,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { MarkdownViewer } from "@/components/ui/MarkdownViewer";

interface IssueChatDrawerProps {
  issueId: string | null;
  onClose: () => void;
  onIssueUpdated?: () => void;
}

export function IssueChatDrawer({ issueId, onClose, onIssueUpdated }: IssueChatDrawerProps) {
  const [issue, setIssue] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [showContext, setShowContext] = useState(false);
  const [solutionApplied, setSolutionApplied] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch issue details & chat history
  useEffect(() => {
    if (!issueId) return;

    const fetchIssueAndChat = async () => {
      setIsLoading(true);
      try {
        const issueRes = await fetch(`/api/issues/${issueId}`);
        const issueJson = await issueRes.json();
        if (issueJson.success) {
          setIssue(issueJson.data);
          setMessages(issueJson.data.chatThread?.messages || []);
        }
      } catch (err) {
        console.error("Failed to load issue chat:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchIssueAndChat();
  }, [issueId]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim() || isSending || !issueId) return;

    setInputText("");
    setIsSending(true);

    // Optimistic UI for user message
    const tempUserMsg = {
      id: "temp-" + Date.now(),
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    try {
      const res = await fetch(`/api/issues/${issueId}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text }),
      });

      const json = await res.json();
      if (json.success) {
        setMessages((prev) => [
          ...prev.filter((m) => m.id !== tempUserMsg.id),
          json.data.userMessage,
          json.data.assistantMessage,
        ]);
      } else {
        alert("Lỗi khi gửi tin nhắn: " + json.error);
      }
    } catch (err: any) {
      alert("Lỗi kết nối AI: " + err.message);
    } finally {
      setIsSending(false);
    }
  };

  const handleUpdateStatus = async (newStatus: string) => {
    if (!issueId) return;
    try {
      const res = await fetch(`/api/issues/${issueId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const json = await res.json();
      if (json.success) {
        setIssue((prev: any) => ({ ...prev, status: newStatus }));
        onIssueUpdated?.();
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const handleApplySolutionFromLastAssistant = async () => {
    const lastAssistantMsg = [...messages].reverse().find((m) => m.role === "assistant");
    if (!lastAssistantMsg || !issueId) return;

    try {
      const res = await fetch(`/api/issues/${issueId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "SOLVED",
          solution: lastAssistantMsg.content,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setIssue((prev: any) => ({ ...prev, status: "SOLVED", solution: lastAssistantMsg.content }));
        setSolutionApplied(true);
        onIssueUpdated?.();
        setTimeout(() => setSolutionApplied(false), 3000);
      }
    } catch (err) {
      console.error("Failed to apply solution:", err);
    }
  };

  if (!issueId) return null;

  const quickPrompts = [
    "📐 Giải thích công thức toán/hình học",
    "💻 Gợi ý code Python triển khai",
    "🔍 Phân tích nguyên nhân lỗi",
    "✅ Tóm tắt giải pháp ngắn gọn",
  ];

  return (
    <div className="w-[450px] lg:w-[500px] flex-shrink-0 border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col h-[calc(100vh-3.5rem)] shadow-xl z-20 transition-all">
      {/* Drawer Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between bg-slate-50/70 dark:bg-slate-900/70">
        <div className="flex-1 pr-2">
          <div className="flex items-center gap-2 mb-1">
            <span className="flex items-center gap-1 text-xs font-semibold text-purple-600 dark:text-purple-400">
              <Sparkles className="w-3.5 h-3.5" />
              AI Issue Assistant
            </span>
            <select
              value={issue?.status || "OPEN"}
              onChange={(e) => handleUpdateStatus(e.target.value)}
              className="text-xs font-medium px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 focus:outline-none"
            >
              <option value="OPEN">🔴 Open</option>
              <option value="INVESTIGATING">🟡 Investigating</option>
              <option value="SOLVED">🟢 Solved</option>
              <option value="CLOSED">⚪ Closed</option>
            </select>
          </div>
          <h3 className="font-semibold text-slate-900 dark:text-white text-sm line-clamp-2">
            {issue?.title || "Đang tải Issue..."}
          </h3>
          {issue?.description && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
              {issue.description}
            </p>
          )}
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* AI Context Accordion */}
      <div className="border-b border-slate-200/80 dark:border-slate-800/80 bg-blue-50/40 dark:bg-blue-950/20 px-4 py-2">
        <button
          onClick={() => setShowContext(!showContext)}
          className="w-full flex items-center justify-between text-xs text-blue-700 dark:text-blue-300 font-medium"
        >
          <span className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5" />
            <span>Ngữ cảnh làm việc tự động (Continuous Context)</span>
          </span>
          {showContext ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
        {showContext && (
          <div className="mt-2 text-[11px] text-slate-600 dark:text-slate-300 space-y-1 bg-white/80 dark:bg-slate-900/80 p-2.5 rounded-lg border border-blue-100 dark:border-blue-900">
            <div>
              <span className="font-semibold text-slate-700 dark:text-slate-200">Phiên hiện tại:</span>{" "}
              {issue?.session?.title || "Session"}
            </div>
            {issue?.session?.previousSession && (
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-200">Phiên trước:</span>{" "}
                {issue.session.previousSession.title} (
                {issue.session.previousSession.dailyReport?.date || ""})
              </div>
            )}
            <div>
              <span className="font-semibold text-slate-700 dark:text-slate-200">Issue đang giải quyết:</span>{" "}
              {issue?.title}
            </div>
            <p className="text-slate-400 italic text-[10px] pt-1">
              * AI tự động nắm bắt toàn bộ luồng công việc từ session trước và kế hoạch ngày để trả lời chính xác nhất.
            </p>
          </div>
        )}
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isLoading && (
          <div className="flex items-center justify-center py-12 text-slate-400 text-xs">
            <RefreshCw className="w-4 h-4 animate-spin mr-2" /> Đang tải dữ liệu hội thoại...
          </div>
        )}

        {!isLoading && messages.length === 0 && (
          <div className="text-center py-10 px-4">
            <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center mx-auto mb-3">
              <Bot className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Trò chuyện giải quyết Issue
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs mx-auto">
              Hỏi AI bất kỳ câu hỏi nào về vấn đề bạn đang gặp phải. AI đã có sẵn context của phiên làm việc này.
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5 justify-center">
              {quickPrompts.map((qp, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(qp)}
                  className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 hover:text-purple-600 border border-slate-200 dark:border-slate-700 transition-colors"
                >
                  {qp}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, index) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={msg.id || index}
              className={`flex gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}
            >
              {!isUser && (
                <div className="w-7 h-7 rounded-full bg-purple-600 text-white flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs shadow-sm ${
                  isUser
                    ? "bg-blue-600 text-white rounded-br-xs"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-xs border border-slate-200/60 dark:border-slate-700/60"
                }`}
              >
                {isUser ? (
                  <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>
                ) : (
                  <MarkdownViewer content={msg.content} />
                )}
              </div>
              {isUser && (
                <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {isSending && (
          <div className="flex gap-2.5 items-center text-xs text-slate-400">
            <div className="w-7 h-7 rounded-full bg-purple-600 text-white flex items-center justify-center flex-shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-2xl">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse delay-150" />
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse delay-300" />
              <span className="ml-1 text-[11px]">AI đang suy nghĩ và tính toán...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Footer quick action: Apply Solution */}
      {messages.some((m) => m.role === "assistant") && (
        <div className="px-4 py-1.5 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-between">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Đã có giải pháp phù hợp?
          </span>
          <button
            onClick={handleApplySolutionFromLastAssistant}
            className="flex items-center gap-1 text-xs font-semibold px-2 py-1 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 rounded-md hover:bg-emerald-100 transition-colors"
          >
            {solutionApplied ? <Check className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
            <span>{solutionApplied ? "Đã lưu & Đánh dấu Solved!" : "Lưu giải pháp & Đánh dấu Solved"}</span>
          </button>
        </div>
      )}

      {/* Input Form */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex gap-2 items-center"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Hỏi AI về issue này (vd: giải thích trục Z, code PnP...)"
            disabled={isSending}
            className="flex-1 text-xs px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <button
            type="submit"
            disabled={isSending || !inputText.trim()}
            className="p-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white disabled:opacity-40 transition-colors shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
