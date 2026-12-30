import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Circle,
  Droplets,
  Flame,
  Sparkles,
  Sun,
  TerminalSquare,
  Utensils,
} from 'lucide-react';
import { ChronoHeroArt } from '../components/visuals/VisualBanners';
import { useDashboard } from '../store/useDashboardStore';
import type { RouteId } from '../types/chrono';
import {
  calculateDailyConsistency,
  CONSISTENCY_TARGET_PERCENT,
  getNeverMissTwiceAlerts,
} from '../utils/metrics';

export function TodayView({
  onNavigate,
  onOpenSundayReview,
  onOpenIfThen,
}: {
  onNavigate: (route: RouteId) => void;
  onOpenSundayReview: () => void;
  onOpenIfThen: () => void;
}) {
  const {
    state,
    selectedDate,
    currentLog,
    toggleWorstDayMode,
    toggleMicroItem,
    toggleKeystoneHabit,
    adjustWater,
    toggleVitaminD,
    updateDailyText,
  } = useDashboard();

  const consistency = calculateDailyConsistency(
    currentLog,
    state.routineItems.length,
    state.worstDayChecklist.length
  );
  const alerts = getNeverMissTwiceAlerts(selectedDate, state.dailyLogs);
  const activeMonth = state.monthlyHabits[state.activeMonthIndex];
  const mealsLogged = state.mealSlots.filter(
    (s) => currentLog.meals[s.id]?.status !== 'pending'
  ).length;
  const blocksDone = currentLog.completedBlockIds.length;
  const hairDone = currentLog.completedHairIds.length;

  return (
    <div className="space-y-6">
      {/* Hero Summary with Bespoke Animated Visual Art */}
      <section className="relative overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800/90 shadow-xl text-zinc-100">
        <div className="absolute inset-0">
          <ChronoHeroArt className="w-full h-full" />
        </div>
        <div className="absolute inset-0 hero-vignette" />
        <div className="relative z-10 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 backdrop-blur-md">
              <span>5-Chrono Daily Command</span>
              <span>•</span>
              <span>Target: {CONSISTENCY_TARGET_PERCENT}% Consistency</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight">
              {currentLog.worstDayMode
                ? 'Worst-Day Mode: Shrink effort, never skip'
                : 'Execute today’s plan, not perfection'}
            </h2>
            <p className="text-sm text-zinc-300">
              {consistency.meetsTarget
                ? `You crossed the 80% line! Earned reward: ${activeMonth.reward}`
                : 'Missing one item never breaks the day. Focus on your top priorities and protect sleep at 10:00 PM.'}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                onClick={toggleWorstDayMode}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 cursor-pointer backdrop-blur-md transition-colors ${
                  currentLog.worstDayMode
                    ? 'bg-amber-500/25 text-amber-200 border-amber-400/40'
                    : 'bg-white/10 text-zinc-100 border-white/15 hover:bg-white/20'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                {currentLog.worstDayMode ? 'Switch to Normal Day' : 'Switch to Worst-Day'}
              </button>
              <button
                onClick={onOpenIfThen}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-violet-400/35 bg-violet-500/20 text-violet-200 hover:bg-violet-500/30 backdrop-blur-md cursor-pointer transition-colors"
              >
                Open If–Then Rescue
              </button>
              <button
                onClick={onOpenSundayReview}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-white/15 bg-white/10 text-zinc-100 hover:bg-white/20 backdrop-blur-md cursor-pointer transition-colors"
              >
                15-Min Sunday Review
              </button>
            </div>
          </div>

          {/* Progress Ring */}
          <div className="flex items-center gap-5 shrink-0 animate-float-slow">
            <div className="relative w-28 h-28 flex items-center justify-center">
              <svg className="w-28 h-28 -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  strokeWidth="10"
                  className="stroke-white/15"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 50}
                  strokeDashoffset={
                    2 * Math.PI * 50 * (1 - Math.min(100, consistency.percent) / 100)
                  }
                  className={`transition-all duration-700 ${
                    consistency.meetsTarget
                      ? 'stroke-emerald-400'
                      : currentLog.worstDayMode
                      ? 'stroke-amber-400'
                      : 'stroke-sky-400'
                  }`}
                />
              </svg>
              <div className="absolute text-center">
                <div className="text-2xl font-bold leading-none text-white">
                  {consistency.percent}%
                </div>
                <div className="text-[10px] text-zinc-300 mt-1">
                  {consistency.completed}/{consistency.total}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Never Miss Twice Alerts */}
      {alerts.length > 0 && (
        <section className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-2">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-300 font-semibold text-xs uppercase tracking-wider">
            <AlertTriangle className="w-4 h-4" />
            Never Miss Twice Alerts
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            {alerts.map((a) => (
              <div
                key={a.id}
                className="p-3 rounded-lg bg-white/70 dark:bg-zinc-950/60 border border-amber-500/20 text-xs"
              >
                <div className="font-semibold text-amber-700 dark:text-amber-300">
                  {a.label}
                </div>
                <p className="text-zinc-600 dark:text-zinc-400 mt-0.5">{a.message}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Worst-Day Micro Checklist */}
      {currentLog.worstDayMode && (
        <section className="rounded-xl border border-amber-500/30 bg-white dark:bg-zinc-900/60 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-500" />
                Minimum Viable Day Protocol
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Complete these tiny versions to protect expensive dopamine &amp; your streak.
              </p>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {state.worstDayChecklist.map((item) => {
              const checked = currentLog.completedMicroIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => toggleMicroItem(item.id)}
                  className={`flex items-start gap-2.5 p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                    checked
                      ? 'bg-emerald-500/12 border-emerald-500/30'
                      : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 hover:border-amber-500/40'
                  }`}
                >
                  {checked ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="text-xs font-semibold">{item.label}</div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      {item.detail}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Pillar Quick Status Grid */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() => onNavigate('diet')}
          className="text-left p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-emerald-500/40 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <Utensils className="w-4 h-4 text-emerald-500" />
            <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <div className="text-xl font-bold">
            {mealsLogged}/{state.mealSlots.length}
          </div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            Kerala meals logged today
          </div>
        </button>

        <button
          onClick={() => onNavigate('productivity')}
          className="text-left p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-violet-500/40 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <TerminalSquare className="w-4 h-4 text-violet-500" />
            <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <div className="text-xl font-bold">
            {blocksDone}/{state.productivityBlocks.length}
          </div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            5.5h execution blocks done
          </div>
        </button>

        <button
          onClick={() => onNavigate('hair')}
          className="text-left p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-sky-500/40 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <Sparkles className="w-4 h-4 text-sky-500" />
            <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <div className="text-xl font-bold">{hairDone}</div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            Hair care steps checked
          </div>
        </button>

        <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-sky-500" />
              Hydration
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => adjustWater(-1)}
                className="w-6 h-6 rounded border border-zinc-200 dark:border-zinc-700 text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                -
              </button>
              <span className="font-mono text-sm font-bold w-6 text-center">
                {currentLog.waterGlasses}
              </span>
              <button
                onClick={() => adjustWater(1)}
                className="w-6 h-6 rounded border border-zinc-200 dark:border-zinc-700 text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
          <button
            onClick={toggleVitaminD}
            className={`w-full py-1.5 px-2.5 rounded-lg text-xs font-medium border flex items-center justify-center gap-1.5 cursor-pointer ${
              currentLog.vitaminD
                ? 'bg-amber-500/15 text-amber-500 border-amber-500/30'
                : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-500'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            {currentLog.vitaminD ? 'Sunlight (Vit D) Done ✓' : 'Log Sunlight Bath'}
          </button>
        </div>
      </section>

      {/* Active Month Keystone Habit + Daily Review */}
      <section className="grid lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-500">
                Month Keystone Habit · {activeMonth.monthName}
              </div>
              <h3 className="font-semibold text-sm mt-0.5">{activeMonth.habit}</h3>
            </div>
            <button
              onClick={toggleKeystoneHabit}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer shrink-0 ${
                currentLog.keystoneHabitDone
                  ? 'bg-emerald-500 text-white border-emerald-500'
                  : 'border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              {currentLog.keystoneHabitDone ? 'Done ✓' : 'Mark Done'}
            </button>
          </div>
          <div className="grid sm:grid-cols-3 gap-2 text-xs">
            <div className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
              <div className="text-[10px] uppercase text-zinc-500 font-semibold">Trigger</div>
              <div className="mt-0.5">{activeMonth.trigger}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
              <div className="text-[10px] uppercase text-zinc-500 font-semibold">Minimum</div>
              <div className="mt-0.5">{activeMonth.minimum}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
              <div className="text-[10px] uppercase text-zinc-500 font-semibold">Reward</div>
              <div className="mt-0.5">{activeMonth.reward}</div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 space-y-3">
          <h3 className="font-semibold text-sm">
            Quick Daily Review (1 Win + 1 Adjustment)
          </h3>
          <div className="space-y-2">
            <input
              type="text"
              value={currentLog.dailyWin}
              onChange={(e) => updateDailyText('dailyWin', e.target.value)}
              placeholder="1 Win today..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
            <input
              type="text"
              value={currentLog.dailyAdjustment}
              onChange={(e) => updateDailyText('dailyAdjustment', e.target.value)}
              placeholder="1 Adjustment for tomorrow..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
