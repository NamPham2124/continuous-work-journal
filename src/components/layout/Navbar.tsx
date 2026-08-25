"use client";

import React from "react";
import {
  Calendar,
  Search,
  Settings,
  Plus,
  Moon,
  Sun,
  Layers,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

interface NavbarProps {
  currentView: "dashboard" | "daily" | "session" | "weekly" | "monthly";
  selectedDate: string;
  selectedSessionTitle?: string;
  selectedWeekTitle?: string;
  selectedMonthTitle?: string;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  onOpenNewSession: () => void;
  onNavigateToday: () => void;
  onNavigateToDashboard: () => void;
  onNavigateToDaily: (date: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export function Navbar({
  currentView,
  selectedDate,
  selectedSessionTitle,
  selectedWeekTitle,
  selectedMonthTitle,
  onOpenSearch,
  onOpenSettings,
  onOpenNewSession,
  onNavigateToday,
  onNavigateToDashboard,
  onNavigateToDaily,
  isDark,
  onToggleTheme,
}: NavbarProps) {
  return (
    <header className="h-14 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md px-4 flex items-center justify-between sticky top-0 z-30">
      {/* Left: Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm">
        <button
          onClick={onNavigateToDashboard}
          className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-sm shadow-blue-500/30">
            J
          </div>
          <span className="hidden sm:inline">Continuous Journal</span>
        </button>

        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />

        {currentView === "dashboard" && (
          <span className="font-medium text-slate-600 dark:text-slate-300">Dashboard</span>
        )}

        {currentView === "monthly" && (
          <span className="font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-purple-500" />
            {selectedMonthTitle || "Monthly Workspace"}
          </span>
        )}

        {currentView === "weekly" && (
          <span className="font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-blue-500" />
            {selectedWeekTitle || "Weekly Workspace"}
          </span>
        )}

        {(currentView === "daily" || currentView === "session") && (
          <button
            onClick={() => onNavigateToDaily(selectedDate)}
            className="font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center gap-1"
          >
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            {formatDate(selectedDate, "dd/MM/yyyy")}
          </button>
        )}

        {currentView === "session" && selectedSessionTitle && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-medium text-blue-600 dark:text-blue-400 truncate max-w-[180px] sm:max-w-[280px]">
              {selectedSessionTitle}
            </span>
          </>
        )}
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        {/* Global Search Button */}
        <button
          onClick={onOpenSearch}
          className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors border border-slate-200/60 dark:border-slate-700/60"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Tìm kiếm...</span>
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-700 text-slate-400 shadow-sm">
            ⌘K
          </kbd>
        </button>

        {/* Today shortcut */}
        <button
          onClick={onNavigateToday}
          className="px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors border border-slate-200 dark:border-slate-700"
        >
          Hôm nay
        </button>

        {/* New Session */}
        <button
          onClick={onOpenNewSession}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm shadow-blue-500/20 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tạo Session</span>
        </button>

        {/* Theme Toggle */}
        <button
          onClick={onToggleTheme}
          className="p-1.5 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Đổi giao diện Sáng/Tối"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Settings */}
        <button
          onClick={onOpenSettings}
          className="p-1.5 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Cài đặt AI & Ứng dụng"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
