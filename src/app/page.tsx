"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { DashboardView } from "@/components/dashboard/DashboardView";
import { DailyReportView } from "@/components/daily/DailyReportView";
import { SessionView } from "@/components/session/SessionView";
import { WeeklyWorkspaceView } from "@/components/weekly/WeeklyWorkspaceView";
import { MonthlyWorkspaceView } from "@/components/monthly/MonthlyWorkspaceView";
import { IssueChatDrawer } from "@/components/issue/IssueChatDrawer";
import { GlobalSearchModal } from "@/components/search/GlobalSearchModal";
import { SettingsModal } from "@/components/settings/SettingsModal";
import { NewSessionModal } from "@/components/session/NewSessionModal";
import { getTodayString } from "@/lib/utils";

export default function HomePage() {
  const [tree, setTree] = useState<any[]>([]);
  const [currentView, setCurrentView] = useState<"dashboard" | "daily" | "session" | "weekly" | "monthly">("dashboard");
  const [selectedDate, setSelectedDate] = useState<string>("2026-08-25");
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [selectedWeekId, setSelectedWeekId] = useState<string | null>(null);
  const [selectedMonthId, setSelectedMonthId] = useState<string | null>(null);

  // Active AI chat split drawer
  const [activeChatIssueId, setActiveChatIssueId] = useState<string | null>(null);

  // Modals
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isNewSessionOpen, setIsNewSessionOpen] = useState(false);

  // Dark/Light Theme
  const [isDark, setIsDark] = useState(false);

  const fetchNavTree = useCallback(async () => {
    try {
      const res = await fetch("/api/tree");
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setTree(json.data);
      }
    } catch (err) {
      console.error("Failed to load nav tree:", err);
    }
  }, []);

  useEffect(() => {
    fetchNavTree();
  }, [fetchNavTree]);

  // Theme setup
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark" || (!savedTheme && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      setIsDark(true);
      document.documentElement.classList.add("dark");
    } else {
      setIsDark(false);
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  // Keyboard shortcut for Search (Ctrl+K / Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Navigation handlers
  const handleSelectDashboard = () => {
    setCurrentView("dashboard");
    setSelectedSessionId(null);
  };

  const handleSelectDaily = (date: string) => {
    setSelectedDate(date);
    setSelectedSessionId(null);
    setCurrentView("daily");
  };

  const handleSelectSession = (sessionId: string, date?: string) => {
    if (date) setSelectedDate(date);
    setSelectedSessionId(sessionId);
    setCurrentView("session");
  };

  const handleSelectWeek = (weekId: string) => {
    setSelectedWeekId(weekId);
    setSelectedSessionId(null);
    setCurrentView("weekly");
  };

  const handleSelectMonth = (monthId: string) => {
    setSelectedMonthId(monthId);
    setSelectedSessionId(null);
    setCurrentView("monthly");
  };

  const handleNavigateToday = () => {
    const today = getTodayString();
    setSelectedDate(today);
    setSelectedSessionId(null);
    setCurrentView("daily");
  };

  const handleSearchResultSelect = (
    type: string,
    id: string,
    date?: string
  ) => {
    if (date) setSelectedDate(date);
    if (type === "session") {
      setSelectedSessionId(id);
      setCurrentView("session");
    } else if (type === "issue") {
      setActiveChatIssueId(id);
    } else if (type === "daily") {
      if (date) setSelectedDate(date);
      setSelectedSessionId(null);
      setCurrentView("daily");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      {/* Top Navbar */}
      <Navbar
        currentView={currentView}
        selectedDate={selectedDate}
        selectedSessionTitle={selectedSessionId ? "Chi tiết Session" : undefined}
        selectedWeekTitle={selectedWeekId ? "Tuần" : undefined}
        selectedMonthTitle={selectedMonthId ? "Tháng" : undefined}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenNewSession={() => setIsNewSessionOpen(true)}
        onNavigateToday={handleNavigateToday}
        onNavigateToDashboard={handleSelectDashboard}
        onNavigateToDaily={handleSelectDaily}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />

      {/* Main Container */}
      <div className="flex-1 flex overflow-hidden">
        {/* Hierarchical Sidebar */}
        <Sidebar
          tree={tree}
          currentView={currentView}
          selectedDate={selectedDate}
          selectedSessionId={selectedSessionId}
          selectedWeekId={selectedWeekId}
          selectedMonthId={selectedMonthId}
          onSelectDashboard={handleSelectDashboard}
          onSelectDaily={handleSelectDaily}
          onSelectSession={handleSelectSession}
          onSelectWeek={handleSelectWeek}
          onSelectMonth={handleSelectMonth}
          onOpenNewSession={() => setIsNewSessionOpen(true)}
        />

        {/* Center Main Content View */}
        <main className="flex-1 flex overflow-hidden bg-slate-100/50 dark:bg-slate-950/50">
          {currentView === "dashboard" && (
            <DashboardView
              onSelectSession={handleSelectSession}
              onSelectDaily={handleSelectDaily}
              onOpenNewSession={() => setIsNewSessionOpen(true)}
              onOpenIssueChat={(issueId) => setActiveChatIssueId(issueId)}
            />
          )}

          {currentView === "daily" && (
            <DailyReportView
              date={selectedDate}
              onSelectSession={handleSelectSession}
              onOpenNewSession={() => setIsNewSessionOpen(true)}
              onOpenIssueChat={(issueId) => setActiveChatIssueId(issueId)}
            />
          )}

          {currentView === "session" && selectedSessionId && (
            <SessionView
              sessionId={selectedSessionId}
              onNavigateToSession={handleSelectSession}
              onNavigateToDaily={handleSelectDaily}
              onOpenIssueChat={(issueId) => setActiveChatIssueId(issueId)}
              onSessionDeleted={() => {
                fetchNavTree();
                handleSelectDaily(selectedDate);
              }}
            />
          )}

          {currentView === "weekly" && selectedWeekId && (
            <WeeklyWorkspaceView
              weekId={selectedWeekId}
              onSelectDaily={handleSelectDaily}
              onSelectSession={handleSelectSession}
            />
          )}

          {currentView === "monthly" && selectedMonthId && (
            <MonthlyWorkspaceView
              monthId={selectedMonthId}
              onSelectWeek={handleSelectWeek}
              onSelectDaily={handleSelectDaily}
            />
          )}

          {/* Right Split AI Chat Drawer */}
          {activeChatIssueId && (
            <IssueChatDrawer
              issueId={activeChatIssueId}
              onClose={() => setActiveChatIssueId(null)}
              onIssueUpdated={() => {
                fetchNavTree();
              }}
            />
          )}
        </main>
      </div>

      {/* Global Modals */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectResult={handleSearchResultSelect}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      <NewSessionModal
        isOpen={isNewSessionOpen}
        onClose={() => setIsNewSessionOpen(false)}
        defaultDate={selectedDate}
        onSessionCreated={(newSession) => {
          fetchNavTree();
          if (newSession.dailyReport?.date) {
            setSelectedDate(newSession.dailyReport.date);
          }
          setSelectedSessionId(newSession.id);
          setCurrentView("session");
        }}
      />
    </div>
  );
}
