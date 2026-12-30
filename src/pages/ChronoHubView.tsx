import { useState } from 'react';
import { Calendar, CheckCircle2, Flame, ShieldAlert, Target, Trophy } from 'lucide-react';
import { ChronoBannerArt, PageHeroBanner } from '../components/visuals/VisualBanners';
import { WEEKLY_SCHEDULE } from '../data/seedData';
import { useDashboard } from '../store/useDashboardStore';
import type { MonthlyOutcome } from '../types/chrono';
import {
  computeAutoWeeklyScores,
  getTotalWeeklyScore,
  getWeekStartISO,
} from '../utils/metrics';

type ChronoTab = 'year' | 'quarter' | 'month' | 'week' | 'day';

const TABS: { id: ChronoTab; label: string; subtitle: string }[] = [
  { id: 'year', label: 'Year', subtitle: 'Goal Cards' },
  { id: 'quarter', label: 'Quarter', subtitle: 'Pre-Mortem' },
  { id: 'month', label: 'Month', subtitle: '1 Keystone' },
  { id: 'week', label: 'Week', subtitle: '0/35 Score' },
  { id: 'day', label: 'Day', subtitle: 'Micro Mode' },
];

export function ChronoHubView({
  onOpenSundayReview,
  onOpenIfThen,
}: {
  onOpenSundayReview: () => void;
  onOpenIfThen: () => void;
}) {
  const {
    state,
    selectedDate,
    currentLog,
    updateGoalCard,
    updateQuarterRule,
    setActiveMonthIndex,
    updateMonthlyOutcome,
    toggleWorstDayMode,
    toggleMicroItem,
  } = useDashboard();
  const [tab, setTab] = useState<ChronoTab>('year');

  const weekStartISO = getWeekStartISO(selectedDate);
  const savedReview = state.weeklyReviews[weekStartISO];
  const weekScores =
    savedReview?.scores ?? computeAutoWeeklyScores(weekStartISO, state.dailyLogs);
  const totalScore = getTotalWeeklyScore(weekScores);
  const activeMonth = state.monthlyHabits[state.activeMonthIndex];

  return (
    <div className="space-y-6">
      <PageHeroBanner
        badge={`Operating System · 5 Horizons (${state.targetYear})`}
        title="5-Chrono Consistency Hub"
        subtitle={`Year (${state.targetYear}) → Quarter → Month → Week → Day framework powering consistency across every plan.`}
        art={<ChronoBannerArt />}
        rightSlot={
          <button
            onClick={onOpenIfThen}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-violet-400/35 bg-violet-500/20 text-violet-200 hover:bg-violet-500/30 backdrop-blur-md flex items-center gap-1.5 cursor-pointer"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            If–Then Rescue Rules
          </button>
        }
      />

      {/* Tabs */}
      <div className="grid grid-cols-5 gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`p-3 rounded-xl border text-center transition-colors cursor-pointer ${
              tab === t.id
                ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:bg-zinc-100 dark:hover:bg-zinc-800/50'
            }`}
          >
            <div className="text-xs font-bold">{t.label}</div>
            <div className="text-[10px] opacity-75 hidden sm:block">{t.subtitle}</div>
          </button>
        ))}
      </div>

      {/* YEAR: 5 Goal Cards */}
      {tab === 'year' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <Target className="w-4 h-4 text-emerald-500" />
            Fund only 3–5 Hard priorities. Underline your “Why”. Edit directly below.
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {state.goalCards.map((goal) => (
              <div
                key={goal.id}
                className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-emerald-500">
                    GOAL {goal.number}
                  </span>
                  <select
                    value={goal.difficulty}
                    onChange={(e) =>
                      updateGoalCard(goal.id, {
                        difficulty: e.target.value as 'Easy' | 'Hard' | 'Impossible',
                      })
                    }
                    className="text-[11px] font-semibold px-2 py-0.5 rounded-full border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Hard">Hard</option>
                    <option value="Impossible">Impossible</option>
                  </select>
                </div>
                <h3 className="font-semibold text-sm">{goal.title}</h3>
                <div className="space-y-2 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-zinc-500">
                      What
                    </span>
                    <textarea
                      rows={3}
                      value={goal.what}
                      onChange={(e) => updateGoalCard(goal.id, { what: e.target.value })}
                      className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 resize-y"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-emerald-500 underline">
                      Why (Core Meaning)
                    </span>
                    <textarea
                      rows={2}
                      value={goal.why}
                      onChange={(e) => updateGoalCard(goal.id, { why: e.target.value })}
                      className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/5 font-medium underline decoration-emerald-500/60 focus:outline-none resize-y"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-zinc-500">
                      Feeling When Achieved
                    </span>
                    <input
                      type="text"
                      value={goal.feeling}
                      onChange={(e) => updateGoalCard(goal.id, { feeling: e.target.value })}
                      className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* QUARTER: Pre-Mortems & If-Then */}
      {tab === 'quarter' && (
        <div className="grid md:grid-cols-2 gap-4">
          {state.quarterPlans.map((q) => (
            <div
              key={q.id}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 space-y-3"
            >
              <div>
                <div className="text-xs font-mono font-bold text-emerald-500">
                  {q.id} · {q.label}
                </div>
                <h3 className="font-semibold text-sm mt-0.5">{q.theme}</h3>
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <label className="text-[10px] uppercase font-semibold text-amber-500">
                    Failure Risk (Pre-Mortem)
                  </label>
                  <input
                    type="text"
                    value={q.failureRisk}
                    onChange={(e) =>
                      updateQuarterRule(q.id, e.target.value, q.ifThenRule)
                    }
                    className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-semibold text-violet-500">
                    If–Then Backup Rule
                  </label>
                  <textarea
                    rows={2}
                    value={q.ifThenRule}
                    onChange={(e) =>
                      updateQuarterRule(q.id, q.failureRisk, e.target.value)
                    }
                    className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-violet-500/30 bg-violet-500/5"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-[10px] uppercase font-semibold text-zinc-500">
                  Targets
                </div>
                <ul className="space-y-1 text-xs text-zinc-600 dark:text-zinc-300">
                  {q.targets.map((t) => (
                    <li key={t} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MONTH: 12 Keystone Habits */}
      {tab === 'month' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {state.monthlyHabits.map((m) => (
              <button
                key={m.monthIndex}
                onClick={() => setActiveMonthIndex(m.monthIndex)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                  state.activeMonthIndex === m.monthIndex
                    ? 'bg-emerald-500 text-white border-emerald-500'
                    : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                {m.monthName.slice(0, 3)}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-emerald-500 uppercase tracking-wider">
                  {activeMonth.monthName} Keystone Habit
                </div>
                <h3 className="text-lg font-bold mt-0.5">{activeMonth.habit}</h3>
              </div>
              <div className="flex items-center gap-1.5">
                {(['Pending', 'Keep', 'Adjust', 'Replace'] as MonthlyOutcome[]).map(
                  (outcome) => (
                    <button
                      key={outcome}
                      onClick={() => updateMonthlyOutcome(activeMonth.monthIndex, outcome)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer ${
                        activeMonth.outcome === outcome
                          ? 'bg-violet-600 text-white border-violet-600'
                          : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {outcome}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                <div className="text-[10px] uppercase font-semibold text-zinc-500">
                  Trigger
                </div>
                <div className="mt-1 font-medium">{activeMonth.trigger}</div>
              </div>
              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                <div className="text-[10px] uppercase font-semibold text-zinc-500">
                  Minimum Acceptable Version
                </div>
                <div className="mt-1 font-medium">{activeMonth.minimum}</div>
              </div>
              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                <div className="text-[10px] uppercase font-semibold text-zinc-500">
                  Reward
                </div>
                <div className="mt-1 font-medium">{activeMonth.reward}</div>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {state.monthlyHabits.map((m) => (
              <button
                key={m.monthIndex}
                onClick={() => setActiveMonthIndex(m.monthIndex)}
                className={`p-3 rounded-lg border text-left text-xs cursor-pointer ${
                  state.activeMonthIndex === m.monthIndex
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{m.monthName}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500">
                    {m.outcome}
                  </span>
                </div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-1">
                  {m.habit}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* WEEK: 0/35 Scorecard + Schedule */}
      {tab === 'week' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Trophy className="w-5 h-5 text-amber-500" />
                <div>
                  <h3 className="font-semibold text-sm">
                    Weekly Performance Scorecard ({weekStartISO})
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {savedReview
                      ? 'Saved from your Sunday Review'
                      : 'Auto-calculated from daily logs (save in Sunday Review to finalize)'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold text-emerald-500">
                  {totalScore}/35
                </span>
                <button
                  onClick={onOpenSundayReview}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                >
                  Open Sunday Review
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-5 gap-2.5">
              {(
                [
                  ['Coding', weekScores.coding],
                  ['Practical', weekScores.practical],
                  ['DSA', weekScores.dsa],
                  ['Comm', weekScores.communication],
                  ['Health', weekScores.health],
                ] as const
              ).map(([label, val]) => (
                <div
                  key={label}
                  className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-center"
                >
                  <div className="text-[11px] text-zinc-500">{label}</div>
                  <div className="text-lg font-bold font-mono mt-0.5">{val}/7</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 overflow-hidden">
            <div className="px-5 py-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-2 bg-zinc-50/70 dark:bg-zinc-900">
              <Calendar className="w-4 h-4 text-emerald-500" />
              <h3 className="text-sm font-semibold">Mon–Sun Training Schedule</h3>
            </div>
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
              {WEEKLY_SCHEDULE.map((day) => {
                const isTodayDow = new Date(`${selectedDate}T00:00:00`).getDay() === day.dayIndex;
                return (
                  <div
                    key={day.dayIndex}
                    className={`px-5 py-3 flex items-center gap-4 text-xs ${
                      isTodayDow ? 'bg-emerald-500/8' : ''
                    }`}
                  >
                    <span
                      className={`w-12 font-mono font-bold shrink-0 ${
                        isTodayDow ? 'text-emerald-500' : 'text-zinc-500'
                      }`}
                    >
                      {day.dayShort}
                    </span>
                    <span className={isTodayDow ? 'font-semibold' : ''}>{day.focus}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* DAY: Worst-Day Protocol */}
      {tab === 'day' && (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-500" />
                Worst-Day Protocol (Shrink Effort, Never Skip)
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Protect expensive dopamine on chaotic days by switching to your micro-version.
              </p>
            </div>
            <button
              onClick={toggleWorstDayMode}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                currentLog.worstDayMode
                  ? 'bg-amber-500 text-white border-amber-500'
                  : 'border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              {currentLog.worstDayMode ? 'Worst-Day Mode ACTIVE' : 'Activate Worst-Day Mode'}
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {state.worstDayChecklist.map((item) => {
              const checked = currentLog.completedMicroIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => toggleMicroItem(item.id)}
                  className={`p-3.5 rounded-lg border text-left flex items-start gap-2.5 cursor-pointer ${
                    checked
                      ? 'bg-emerald-500/12 border-emerald-500/30'
                      : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800'
                  }`}
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      checked ? 'text-emerald-500' : 'text-zinc-400'
                    }`}
                  />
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
        </div>
      )}
    </div>
  );
}
