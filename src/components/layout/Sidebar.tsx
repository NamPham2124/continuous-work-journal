"use client";

import React, { useState } from "react";
import {
  Calendar,
  ChevronDown,
  ChevronRight,
  Layers,
  LayoutDashboard,
  Clock,
  AlertCircle,
  CheckCircle2,
  FolderTree,
  Plus,
} from "lucide-react";
import { formatDate, getMonthNames, cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

interface SidebarProps {
  tree: any[];
  currentView: string;
  selectedDate: string;
  selectedSessionId: string | null;
  selectedWeekId: string | null;
  selectedMonthId: string | null;
  onSelectDashboard: () => void;
  onSelectDaily: (date: string) => void;
  onSelectSession: (sessionId: string, date: string) => void;
  onSelectWeek: (weekId: string) => void;
  onSelectMonth: (monthId: string) => void;
  onOpenNewSession: () => void;
}

export function Sidebar({
  tree,
  currentView,
  selectedDate,
  selectedSessionId,
  selectedWeekId,
  selectedMonthId,
  onSelectDashboard,
  onSelectDaily,
  onSelectSession,
  onSelectWeek,
  onSelectMonth,
  onOpenNewSession,
}: SidebarProps) {
  // Expanded state for months & weeks
  const [expandedMonths, setExpandedMonths] = useState<Record<string, boolean>>({
    // Expand top month by default
    ...(tree?.[0]?.id ? { [tree[0].id]: true } : {}),
  });

  const [expandedWeeks, setExpandedWeeks] = useState<Record<string, boolean>>({
    ...(tree?.[0]?.weeks?.[0]?.id ? { [tree[0].weeks[0].id]: true } : {}),
  });

  const toggleMonth = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedMonths((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleWeek = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedWeeks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <aside className="w-72 flex-shrink-0 border-r border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 flex flex-col h-[calc(100vh-3.5rem)] select-none">
      {/* Top Main Navigation */}
      <div className="p-3 border-b border-slate-200/70 dark:border-slate-800/70 space-y-1">
        <button
          onClick={onSelectDashboard}
          className={cn(
            "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
            currentView === "dashboard"
              ? "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 font-semibold"
              : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60"
          )}
        >
          <LayoutDashboard className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span>Dashboard Overview</span>
        </button>

        <button
          onClick={onOpenNewSession}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>+ Bắt đầu Session mới</span>
        </button>
      </div>

      {/* Tree View Header */}
      <div className="px-3 pt-3 pb-1 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
        <span className="flex items-center gap-1">
          <FolderTree className="w-3.5 h-3.5" />
          <span>Workspace Tree</span>
        </span>
        <span className="text-[11px] font-normal normal-case text-slate-400">Month → Week → Day</span>
      </div>

      {/* Scrollable Tree */}
      <div className="flex-1 overflow-y-auto px-2 py-1 space-y-1">
        {tree.length === 0 && (
          <div className="text-center py-8 text-xs text-slate-400">Chưa có dữ liệu nào.</div>
        )}

        {tree.map((month) => {
          const isMonthExpanded = expandedMonths[month.id] ?? true;
          const isMonthSelected = currentView === "monthly" && selectedMonthId === month.id;

          return (
            <div key={month.id} className="space-y-0.5">
              {/* Month Item */}
              <div
                onClick={() => onSelectMonth(month.id)}
                className={cn(
                  "group flex items-center justify-between px-2 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors",
                  isMonthSelected
                    ? "bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                )}
              >
                <div className="flex items-center gap-1.5 truncate">
                  <button
                    onClick={(e) => toggleMonth(month.id, e)}
                    className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700"
                  >
                    {isMonthExpanded ? (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    )}
                  </button>
                  <Layers className="w-3.5 h-3.5 text-purple-500" />
                  <span className="truncate">
                    {month.title || `${getMonthNames(month.month)} ${month.year}`}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 font-normal group-hover:inline-block">
                  {month.weeks?.length || 0}w
                </span>
              </div>

              {/* Weeks inside Month */}
              {isMonthExpanded && (
                <div className="pl-3 border-l border-slate-200 dark:border-slate-800 space-y-0.5 ml-2.5">
                  {month.weeks?.map((week: any) => {
                    const isWeekExpanded = expandedWeeks[week.id] ?? true;
                    const isWeekSelected = currentView === "weekly" && selectedWeekId === week.id;

                    return (
                      <div key={week.id} className="space-y-0.5">
                        {/* Week Item */}
                        <div
                          onClick={() => onSelectWeek(week.id)}
                          className={cn(
                            "group flex items-center justify-between px-2 py-1.5 rounded-lg text-xs cursor-pointer transition-colors font-medium",
                            isWeekSelected
                              ? "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"
                              : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                          )}
                        >
                          <div className="flex items-center gap-1.5 truncate">
                            <button
                              onClick={(e) => toggleWeek(week.id, e)}
                              className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700"
                            >
                              {isWeekExpanded ? (
                                <ChevronDown className="w-3 h-3 text-slate-400" />
                              ) : (
                                <ChevronRight className="w-3 h-3 text-slate-400" />
                              )}
                            </button>
                            <span className="truncate">
                              {week.title || `Week ${week.weekNumber}`}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400">
                            {week.dailyReports?.length || 0}d
                          </span>
                        </div>

                        {/* Days inside Week */}
                        {isWeekExpanded && (
                          <div className="pl-3 border-l border-slate-200 dark:border-slate-800 space-y-0.5 ml-2.5">
                            {week.dailyReports?.map((report: any) => {
                              const isDaySelected =
                                (currentView === "daily" || currentView === "session") &&
                                selectedDate === report.date &&
                                !selectedSessionId;

                              return (
                                <div key={report.id} className="space-y-0.5">
                                  {/* Daily Report Item */}
                                  <div
                                    onClick={() => onSelectDaily(report.date)}
                                    className={cn(
                                      "flex items-center justify-between px-2 py-1 rounded-md text-xs cursor-pointer transition-colors",
                                      isDaySelected
                                        ? "bg-amber-50 text-amber-800 font-semibold dark:bg-amber-950/40 dark:text-amber-200"
                                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                                    )}
                                  >
                                    <div className="flex items-center gap-1.5 truncate">
                                      <Calendar className="w-3 h-3 text-slate-400" />
                                      <span className="truncate">
                                        {formatDate(report.date, "dd/MM")} Daily
                                      </span>
                                    </div>
                                    {report.sessions?.length > 0 && (
                                      <span className="text-[10px] bg-slate-200 dark:bg-slate-800 px-1 rounded text-slate-600 dark:text-slate-300">
                                        {report.sessions.length}s
                                      </span>
                                    )}
                                  </div>

                                  {/* Sessions inside Day */}
                                  {report.sessions?.map((session: any) => {
                                    const isSessionSelected =
                                      currentView === "session" &&
                                      selectedSessionId === session.id;

                                    return (
                                      <div
                                        key={session.id}
                                        onClick={() => onSelectSession(session.id, report.date)}
                                        className={cn(
                                          "flex items-center justify-between pl-4 pr-2 py-1 rounded-md text-[11px] cursor-pointer transition-colors ml-1",
                                          isSessionSelected
                                            ? "bg-blue-100/70 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200 font-semibold"
                                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/40"
                                        )}
                                      >
                                        <div className="flex items-center gap-1.5 truncate">
                                          {session.status === "COMPLETED" ? (
                                            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                                          ) : (
                                            <Clock className="w-3 h-3 text-blue-500" />
                                          )}
                                          <span className="truncate">{session.title}</span>
                                        </div>
                                        {session._count?.issues > 0 && (
                                          <span className="flex items-center gap-0.5 text-[9px] text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 px-1 rounded">
                                            <AlertCircle className="w-2.5 h-2.5" />
                                            {session._count.issues}
                                          </span>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-slate-200/70 dark:border-slate-800/70 text-[11px] text-slate-400 flex items-center justify-between">
        <span>Continuous Work Memory</span>
        <span className="font-mono text-[10px] bg-slate-200/60 dark:bg-slate-800/60 px-1.5 py-0.5 rounded">
          v1.0
        </span>
      </div>
    </aside>
  );
}
