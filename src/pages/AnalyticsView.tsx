import { useMemo, useState } from 'react';
import { BarChart3, Clock, Flame, Target, TrendingUp, Utensils } from 'lucide-react';
import { useDashboard } from '../store/useDashboardStore';
import {
  calculateDailyConsistency,
  getLocalDateISO,
  getTotalWeeklyScore,
  shiftDateISO,
} from '../utils/metrics';

export function AnalyticsView() {
  const { state } = useDashboard();
  const [rangeDays, setRangeDays] = useState<14 | 30>(14);

  const metrics = useMemo(() => {
    const todayISO = getLocalDateISO();
    const dates = Array.from({ length: rangeDays }, (_, i) =>
      shiftDateISO(todayISO, i - (rangeDays - 1))
    );

    const dailyPoints = dates.map((iso) => {
      const log = state.dailyLogs[iso];
      const consistency = calculateDailyConsistency(
        log,
        state.routineItems.length,
        state.worstDayChecklist.length
      );
      return {
        iso,
        short: iso.slice(5),
        percent: consistency.percent,
        meetsTarget: consistency.meetsTarget,
        worstDay: Boolean(log?.worstDayMode),
        hasLog: Boolean(log),
      };
    });

    const loggedDays = dailyPoints.filter((d) => d.hasLog);
    const daysAtTarget = dailyPoints.filter((d) => d.meetsTarget).length;
    const avgConsistency =
      loggedDays.length > 0
        ? Math.round(
            loggedDays.reduce((s, d) => s + d.percent, 0) / loggedDays.length
          )
        : 0;

    // Current & Best streak across all logged days
    const allDates = Object.keys(state.dailyLogs).sort();
    let bestStreak = 0;
    let run = 0;
    for (let i = 0; i < 60; i++) {
      const iso = shiftDateISO(todayISO, i - 59);
      const c = calculateDailyConsistency(
        state.dailyLogs[iso],
        state.routineItems.length,
        state.worstDayChecklist.length
      );
      if (c.meetsTarget) {
        run += 1;
        bestStreak = Math.max(bestStreak, run);
      } else {
        run = 0;
      }
    }

    let currentStreak = 0;
    for (let i = 0; i < 60; i++) {
      const iso = shiftDateISO(todayISO, -i);
      const c = calculateDailyConsistency(
        state.dailyLogs[iso],
        state.routineItems.length,
        state.worstDayChecklist.length
      );
      if (c.meetsTarget) currentStreak += 1;
      else if (i > 0) break;
    }

    // Pillar totals across selected range
    let totalOnPlanMeals = 0;
    let totalLoggedMeals = 0;
    let totalBlockMinutes = 0;
    let keystoneDays = 0;
    let worstDaysCount = 0;
    let hairCheckCount = 0;

    for (const iso of dates) {
      const log = state.dailyLogs[iso];
      if (!log) continue;
      if (log.worstDayMode) worstDaysCount += 1;
      if (log.keystoneHabitDone) keystoneDays += 1;
      hairCheckCount += log.completedHairIds.length;

      for (const slot of state.mealSlots) {
        const st = log.meals[slot.id]?.status;
        if (st === 'on-plan') {
          totalOnPlanMeals += 1;
          totalLoggedMeals += 1;
        } else if (st === 'swapped') {
          totalLoggedMeals += 1;
        }
      }

      for (const bid of log.completedBlockIds) {
        const blk = state.productivityBlocks.find((b) => b.id === bid);
        if (blk) totalBlockMinutes += blk.durationMinutes;
      }
    }

    const mealOnPlanRate =
      totalLoggedMeals > 0
        ? Math.round((totalOnPlanMeals / totalLoggedMeals) * 100)
        : 0;
    const keystoneRate =
      loggedDays.length > 0
        ? Math.round((keystoneDays / loggedDays.length) * 100)
        : 0;
    const blockCompletionRate =
      loggedDays.length > 0 && state.productivityBlocks.length > 0
        ? Math.round(
            (dates.reduce(
              (acc, iso) => acc + (state.dailyLogs[iso]?.completedBlockIds.length ?? 0),
              0
            ) /
              (loggedDays.length * state.productivityBlocks.length)) *
              100
          )
        : 0;

    const weeklyHistory = Object.values(state.weeklyReviews)
      .sort((a, b) => a.weekStartISO.localeCompare(b.weekStartISO))
      .slice(-8)
      .map((r) => ({
        week: r.weekStartISO.slice(5),
        score: getTotalWeeklyScore(r.scores),
      }));

    return {
      dailyPoints,
      loggedCount: loggedDays.length,
      daysAtTarget,
      avgConsistency,
      currentStreak,
      bestStreak,
      deepWorkHours: (totalBlockMinutes / 60).toFixed(1),
      mealOnPlanRate,
      keystoneRate,
      blockCompletionRate,
      worstDaysCount,
      hairCheckCount,
      totalTrackedDays: allDates.length,
      weeklyHistory,
    };
  }, [state, rangeDays]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            Consistency Analytics &amp; Insights
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Track your 80% consistency trend, streaks, deep work output, and pillar adherence.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          {([14, 30] as const).map((d) => (
            <button
              key={d}
              onClick={() => setRangeDays(d)}
              className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                rangeDays === d
                  ? 'bg-emerald-600 text-white'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              {d} Days
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Avg Consistency</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold">{metrics.avgConsistency}%</div>
          <div className="text-[11px] text-zinc-500">
            {metrics.daysAtTarget} days hit ≥80%
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Current / Best Streak</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold">
            {metrics.currentStreak}d{' '}
            <span className="text-sm font-normal text-zinc-500">
              / {metrics.bestStreak}d
            </span>
          </div>
          <div className="text-[11px] text-zinc-500">Consecutive ≥80% days</div>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Deep Work Logged</span>
            <Clock className="w-4 h-4 text-violet-500" />
          </div>
          <div className="text-2xl font-bold">{metrics.deepWorkHours}h</div>
          <div className="text-[11px] text-zinc-500">
            Last {rangeDays} days · {metrics.blockCompletionRate}% block rate
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Kerala Meal On-Plan</span>
            <Utensils className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl font-bold">{metrics.mealOnPlanRate}%</div>
          <div className="text-[11px] text-zinc-500">
            {metrics.worstDaysCount} Worst-Day rescues used
          </div>
        </div>
      </div>

      {/* Consistency Trend Bar Chart */}
      <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-500" />
            <h3 className="font-semibold text-sm">
              Daily Consistency Trend (Last {rangeDays} Days)
            </h3>
          </div>
          <span className="text-[11px] text-amber-500 font-medium">
            Dashed line = 80% target
          </span>
        </div>

        <div className="relative h-48 flex items-end gap-1.5 pt-4 pb-6 px-1 border-b border-zinc-200 dark:border-zinc-800">
          {/* 80% Reference Line */}
          <div
            className="absolute left-0 right-0 border-t border-dashed border-amber-400/70 pointer-events-none"
            style={{ bottom: 'calc(1.5rem + 70%)' }}
          />
          {metrics.dailyPoints.map((pt) => {
            const heightPct = Math.max(pt.percent > 0 ? 4 : 2, pt.percent);
            const barTone = pt.meetsTarget
              ? 'bg-emerald-500'
              : pt.worstDay
              ? 'bg-amber-500'
              : pt.percent > 0
              ? 'bg-sky-500'
              : 'bg-zinc-200 dark:bg-zinc-800';
            return (
              <div
                key={pt.iso}
                className="flex-1 h-full flex flex-col items-center justify-end group relative"
                title={`${pt.iso}: ${pt.percent}%${pt.worstDay ? ' (Worst-Day)' : ''}`}
              >
                <div
                  className={`w-full rounded-t-sm transition-all ${barTone}`}
                  style={{ height: `${heightPct}%` }}
                />
                {rangeDays === 14 && (
                  <span className="absolute -bottom-5 text-[9px] font-mono text-zinc-500">
                    {pt.short}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Pillar Breakdown + Weekly Scorecard History */}
      <div className="grid lg:grid-cols-2 gap-4">
        <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-violet-500" />
            <h3 className="font-semibold text-sm">Pillar Adherence Breakdown</h3>
          </div>

          <div className="space-y-3 text-xs">
            {[
              { label: 'Daily Routine Avg', value: metrics.avgConsistency, color: 'bg-emerald-500' },
              { label: 'Keystone Habit Rate', value: metrics.keystoneRate, color: 'bg-violet-500' },
              { label: 'Productivity Blocks', value: metrics.blockCompletionRate, color: 'bg-sky-500' },
              { label: 'Kerala Meal On-Plan', value: metrics.mealOnPlanRate, color: 'bg-amber-500' },
            ].map((bar) => (
              <div key={bar.label} className="space-y-1">
                <div className="flex justify-between">
                  <span className="font-medium">{bar.label}</span>
                  <span className="font-mono text-zinc-500">{bar.value}%</span>
                </div>
                <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className={`h-full ${bar.color} transition-all`}
                    style={{ width: `${Math.min(100, bar.value)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-500 flex justify-between">
            <span>Hair care checks logged: {metrics.hairCheckCount}</span>
            <span>Total active days tracked: {metrics.totalTrackedDays}</span>
          </div>
        </section>

        <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 space-y-4">
          <h3 className="font-semibold text-sm">Weekly 0/35 Scorecard History</h3>
          {metrics.weeklyHistory.length === 0 ? (
            <div className="h-36 flex items-center justify-center text-xs text-zinc-500 border border-dashed border-zinc-300 dark:border-zinc-800 rounded-xl p-4 text-center">
              Save your first 15-Minute Sunday Review to build your weekly 0/35 trend chart.
            </div>
          ) : (
            <div className="h-40 flex items-end gap-3 pt-2 pb-6 border-b border-zinc-200 dark:border-zinc-800">
              {metrics.weeklyHistory.map((wk) => (
                <div
                  key={wk.week}
                  className="flex-1 h-full flex flex-col items-center justify-end relative"
                  title={`Week of ${wk.week}: ${wk.score}/35`}
                >
                  <span className="text-[10px] font-mono text-emerald-500 mb-1">
                    {wk.score}
                  </span>
                  <div
                    className="w-full max-w-10 rounded-t-md bg-emerald-500/80"
                    style={{ height: `${Math.max(5, Math.round((wk.score / 35) * 100))}%` }}
                  />
                  <span className="absolute -bottom-5 text-[10px] font-mono text-zinc-500">
                    {wk.week}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
