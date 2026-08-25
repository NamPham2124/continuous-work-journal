"use client";

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/Modal";
import {
  Search,
  Clock,
  AlertCircle,
  Calendar,
  MessageSquare,
  ArrowRight,
  Bot,
  RefreshCw,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectResult: (type: string, id: string, date?: string, sessionId?: string, issueId?: string) => void;
}

export function GlobalSearchModal({
  isOpen,
  onClose,
  onSelectResult,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
        const json = await res.json();
        if (json.success) {
          setResults(json.data || []);
        }
      } catch (err) {
        console.error("Search error:", err);
      } finally {
        setIsSearching(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (item: any) => {
    onClose();
    if (item.type === "session") {
      onSelectResult("session", item.id, item.date);
    } else if (item.type === "issue" || item.type === "chat_message") {
      onSelectResult("issue", item.id, item.date);
    } else if (item.type === "daily_report") {
      onSelectResult("daily", item.id, item.date);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <>
          <Search className="w-5 h-5 text-blue-600" />
          <span>Tìm kiếm toàn hệ thống (Global Search)</span>
        </>
      }
      description="Tìm kiếm nhanh trong Daily Reports, Sessions, Issues và lịch sử trao đổi AI."
      maxWidth="2xl"
    >
      <div className="space-y-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nhập từ khóa (vd: coordinate, Z, pose, PnP, camera, VO)..."
            className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Results Container */}
        <div className="max-h-[400px] overflow-y-auto space-y-2 pr-1">
          {isSearching && (
            <div className="py-6 text-center text-xs text-slate-400 flex items-center justify-center">
              <RefreshCw className="w-4 h-4 animate-spin mr-2" /> Đang tìm kiếm...
            </div>
          )}

          {!isSearching && query.trim() && results.length === 0 && (
            <div className="py-8 text-center text-xs text-slate-400">
              Không tìm thấy kết quả nào cho "{query}".
            </div>
          )}

          {!isSearching &&
            results.map((item) => (
              <div
                key={`${item.type}-${item.id}`}
                onClick={() => handleSelect(item)}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-400 cursor-pointer transition-colors flex items-start justify-between gap-3 group"
              >
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    {item.type === "session" && (
                      <span className="p-1 rounded bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                        <Clock className="w-3 h-3" />
                      </span>
                    )}
                    {item.type === "issue" && (
                      <span className="p-1 rounded bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                        <AlertCircle className="w-3 h-3" />
                      </span>
                    )}
                    {item.type === "daily_report" && (
                      <span className="p-1 rounded bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                        <Calendar className="w-3 h-3" />
                      </span>
                    )}
                    {item.type === "chat_message" && (
                      <span className="p-1 rounded bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                        <Bot className="w-3 h-3" />
                      </span>
                    )}

                    <h4 className="font-semibold text-xs text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                      {item.title}
                    </h4>
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 pl-6">
                    {item.snippet}
                  </p>
                  <div className="text-[10px] text-slate-400 pl-6">{item.subtitle}</div>
                </div>

                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors flex-shrink-0 mt-2" />
              </div>
            ))}
        </div>
      </div>
    </Modal>
  );
}
