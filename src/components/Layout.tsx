import React, { useRef, useState } from 'react';
import {
  BarChart3,
  CalendarCheck2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Flame,
  Layers,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Moon,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
  TerminalSquare,
  Upload,
  Utensils,
} from 'lucide-react';
import { useDashboard } from '../store/useDashboardStore';
import type { AuthUser } from '../types/auth';
import type { RouteId } from '../types/chrono';
import { InstallAppButton } from './InstallAppButton';
import { RootHabitLogo } from './visuals/RootHabitLogo';
import {
  calculateDailyConsistency,
  formatDisplayDate,
  getLocalDateISO,
  shiftDateISO,
} from '../utils/metrics';

interface NavItem {
  id: RouteId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'today', label: 'Today', shortLabel: 'Today', icon: LayoutDashboard },
  { id: 'routine', label: 'Daily Routine', shortLabel: 'Routine', icon: CalendarCheck2 },
  { id: 'diet', label: 'Kerala Diet', shortLabel: 'Diet', icon: Utensils },
  { id: 'hair', label: 'Hair Care', shortLabel: 'Hair', icon: Sparkles },
  { id: 'productivity', label: 'Dev 2027', shortLabel: 'Dev', icon: TerminalSquare },
  { id: 'chrono', label: '5-Chrono Hub', shortLabel: 'Chrono', icon: Layers },
  { id: 'analytics', label: 'Analytics', shortLabel: 'Stats', icon: BarChart3 },
  { id: 'admin', label: 'Admin', shortLabel: 'Admin', icon: ShieldCheck, adminOnly: true },
];

interface LayoutProps {
  currentUser: AuthUser;
  onLogout: () => void;
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  onOpenIfThen: () => void;
  onOpenSupport: () => void;
  eyeTimerActive: boolean;
  eyeTimerLabel: string;
  onToggleEyeTimer: () => void;
  onNotify: (level: 'success' | 'error' | 'warning' | 'info', text: string) => void;
  children: React.ReactNode;
}

export function Layout({
  currentUser,
  onLogout,
  activeRoute,
  onNavigate,
  onOpenIfThen,
  onOpenSupport,
  eyeTimerActive,
  eyeTimerLabel,
  onToggleEyeTimer,
  onNotify,
  children,
}: LayoutProps) {
  const {
    state,
    selectedDate,
    setSelectedDate,
    currentLog,
    toggleTheme,
    setTargetYear,
    toggleWorstDayMode,
    exportData,
    importData,
  } = useDashboard();
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const visibleNav = NAV_ITEMS.filter(
    (item) => !item.adminOnly || currentUser.role === 'admin'
  );

  const consistency = calculateDailyConsistency(
    currentLog,
    state.routineItems.length,
    state.worstDayChecklist.length
  );
  const isToday = selectedDate === getLocalDateISO();

  const handleExport = () => {
    const json = exportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `5-chrono-backup-${currentUser.email}-${getLocalDateISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Backup exported');
    onNotify('success', 'Backup exported as JSON.');
    setTimeout(() => setStatusMsg(null), 2200);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      importData(text);
      setStatusMsg('Backup imported');
      onNotify('success', 'Backup imported successfully.');
    } catch {
      setStatusMsg('Invalid backup JSON');
      onNotify('error', 'Failed to import: invalid JSON backup.');
    }
    e.target.value = '';
    setTimeout(() => setStatusMsg(null), 2500);
  };

  return (
    <div className="min-h-screen flex bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-60 md:flex-col border-r border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-950 sticky top-0 h-screen">
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800/80 space-y-2.5">
          <div className="flex items-center gap-2.5">
            <RootHabitLogo className="w-9 h-9 rounded-xl shadow-md shadow-emerald-500/15 shrink-0" />
            <div>
              <h1 className="font-semibold text-sm tracking-tight leading-none">
                RootHabit
              </h1>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
                Goals → Habits · {state.targetYear}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[11px]">
            <span className="text-zinc-500 dark:text-zinc-400 font-medium">Target Year</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setTargetYear(state.targetYear - 1)}
                className="w-5 h-5 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 flex items-center justify-center cursor-pointer"
                aria-label="Previous year"
              >
                <ChevronLeft className="w-3 h-3" />
              </button>
              <span className="font-mono font-bold w-10 text-center text-emerald-600 dark:text-emerald-400">
                {state.targetYear}
              </span>
              <button
                onClick={() => setTargetYear(state.targetYear + 1)}
                className="w-5 h-5 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 flex items-center justify-center cursor-pointer"
                aria-label="Next year"
              >
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = activeRoute === item.id;
            const label = item.id === 'productivity' ? `Dev ${state.targetYear}` : item.label;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-100 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-zinc-200 dark:border-zinc-800/80 space-y-2">
          <InstallAppButton />

          <button
            onClick={onOpenSupport}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold border border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400 hover:bg-sky-500/20 transition-colors cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Contact / Support
          </button>

          {/* Signed-in User Badge */}
          <div className="px-2.5 py-2 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate">{currentUser.name}</div>
              <div className="text-[10px] text-zinc-500 uppercase">{currentUser.role}</div>
            </div>
            <button
              onClick={onLogout}
              className="p-1.5 rounded-md text-zinc-400 hover:text-rose-500 hover:bg-zinc-200 dark:hover:bg-zinc-800 cursor-pointer shrink-0"
              title="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              onClick={handleExport}
              className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              title="Export JSON backup"
            >
              <Download className="w-3.5 h-3.5" />
              Export
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              title="Import JSON backup"
            >
              <Upload className="w-3.5 h-3.5" />
              Import
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImportFile}
            />
          </div>

          <button
            onClick={toggleTheme}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
          >
            {state.theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                Light Mode
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-violet-500" />
                Dark Mode
              </>
            )}
          </button>

          {statusMsg && (
            <p className="text-[11px] text-center text-emerald-500 font-medium">
              {statusMsg}
            </p>
          )}
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-6">
        {/* Top Focus Bar */}
        <header className="sticky top-0 z-20 border-b border-zinc-200 dark:border-zinc-800/80 bg-white/85 dark:bg-zinc-950/85 backdrop-blur-md">
          <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            {/* Date Picker */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedDate(shiftDateISO(selectedDate, -1))}
                className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
                aria-label="Previous day"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="min-w-[140px] text-center">
                <div className="text-xs font-semibold">
                  {formatDisplayDate(selectedDate)}
                </div>
                {!isToday && (
                  <button
                    onClick={() => setSelectedDate(getLocalDateISO())}
                    className="text-[10px] text-emerald-500 hover:underline cursor-pointer"
                  >
                    Jump to today
                  </button>
                )}
              </div>
              <button
                onClick={() => setSelectedDate(shiftDateISO(selectedDate, 1))}
                className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
                aria-label="Next day"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Right controls */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="md:hidden">
                <InstallAppButton compact />
              </div>
              <div
                className={`px-2.5 py-1 rounded-full text-xs font-semibold border flex items-center gap-1.5 ${
                  consistency.meetsTarget
                    ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                    : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800'
                }`}
              >
                <span>{consistency.percent}%</span>
                <span className="text-[10px] opacity-75">
                  ({consistency.completed}/{consistency.total})
                </span>
              </div>

              <button
                onClick={onToggleEyeTimer}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition-colors cursor-pointer ${
                  eyeTimerActive
                    ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30'
                    : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
                title="20-20-20 eye rule timer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {eyeTimerActive ? eyeTimerLabel : '20-20-20'}
                </span>
              </button>

              <button
                onClick={toggleWorstDayMode}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition-colors cursor-pointer ${
                  currentLog.worstDayMode
                    ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/40'
                    : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
                title="Shrink effort, never skip the habit"
              >
                <Flame className="w-3.5 h-3.5" />
                <span>{currentLog.worstDayMode ? 'Worst-Day ON' : 'Worst-Day'}</span>
              </button>

              <button
                onClick={onOpenIfThen}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-violet-500/30 bg-violet-500/12 text-violet-600 dark:text-violet-300 hover:bg-violet-500/20 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">If–Then</span>
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md overflow-x-auto">
        <div className="flex min-w-full">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = activeRoute === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`flex-1 min-w-[54px] flex flex-col items-center justify-center py-2.5 gap-1 text-[10px] font-medium cursor-pointer ${
                  active
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
