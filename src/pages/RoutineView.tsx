import { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Eye,
  Flame,
  Moon,
  Plus,
  Sun,
  Sunrise,
  Sunset,
  Trash2,
} from 'lucide-react';
import { useDashboard } from '../store/useDashboardStore';
import type { RoutineGroup } from '../types/chrono';
import {
  calculateDailyConsistency,
  getLocalDateISO,
  shiftDateISO,
} from '../utils/metrics';

const GROUP_META: {
  id: RoutineGroup;
  title: string;
  range: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'morning', title: 'Morning Restart', range: '5:00 AM – 8:00 AM', icon: Sunrise },
  { id: 'work', title: 'Deep Work & Learning', range: '8:00 AM – 5:30 PM', icon: Sun },
  { id: 'evening', title: 'Evening & Gym', range: '5:30 PM – 8:30 PM', icon: Sunset },
  { id: 'night', title: 'Wind-Down & Sleep', range: '9:00 PM – 10:00 PM', icon: Moon },
];

export function RoutineView({
  eyeTimerActive,
  eyeTimerLabel,
  onToggleEyeTimer,
}: {
  eyeTimerActive: boolean;
  eyeTimerLabel: string;
  onToggleEyeTimer: () => void;
}) {
  const { state, currentLog, toggleRoutineItem, addRoutineItem, deleteRoutineItem } =
    useDashboard();
  const [title, setTitle] = useState('');
  const [timeLabel, setTimeLabel] = useState('');
  const [group, setGroup] = useState<RoutineGroup>('morning');
  const [microVersion, setMicroVersion] = useState('');

  const consistency = calculateDailyConsistency(
    currentLog,
    state.routineItems.length,
    state.worstDayChecklist.length
  );

  const todayISO = getLocalDateISO();
  const heatmapDates = Array.from({ length: 28 }, (_, i) =>
    shiftDateISO(todayISO, i - 27)
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addRoutineItem({
      title: title.trim(),
      timeLabel: timeLabel.trim() || undefined,
      group,
      microVersion: microVersion.trim() || `Quick 2-min version of: ${title.trim()}`,
    });
    setTitle('');
    setTimeLabel('');
    setMicroVersion('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            Daily Routine Checklist (5:00 AM – 10:00 PM)
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            {state.routineItems.length} customizable items · Aim for 80% consistency, not perfection.
          </p>
        </div>

        <button
          onClick={onToggleEyeTimer}
          className={`px-3 py-2 rounded-lg text-xs font-semibold border flex items-center gap-2 cursor-pointer ${
            eyeTimerActive
              ? 'bg-sky-500/15 text-sky-500 border-sky-500/30'
              : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <Eye className="w-4 h-4" />
          <span>
            {eyeTimerActive
              ? `20-20-20 Active (${eyeTimerLabel})`
              : 'Start 20-20-20 Eye Rule Timer'}
          </span>
        </button>
      </div>

      {/* Add Custom Routine Item */}
      <form
        onSubmit={handleAdd}
        className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 grid sm:grid-cols-2 lg:grid-cols-5 gap-2"
      >
        <input
          type="text"
          placeholder="Add custom routine habit..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 lg:col-span-2"
        />
        <input
          type="text"
          placeholder="Time (e.g. 6:15 AM)"
          value={timeLabel}
          onChange={(e) => setTimeLabel(e.target.value)}
          className="px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
        />
        <select
          value={group}
          onChange={(e) => setGroup(e.target.value as RoutineGroup)}
          className="px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
        >
          <option value="morning">Morning</option>
          <option value="work">Work / Study</option>
          <option value="evening">Evening</option>
          <option value="night">Night</option>
        </select>
        <button
          type="submit"
          className="py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Habit
        </button>
      </form>

      {/* Consistency bar + 28-day heatmap */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold">
              {currentLog.worstDayMode ? 'Worst-Day Micro Progress' : 'Routine Progress'}
            </span>
            <span
              className={`font-bold ${
                consistency.meetsTarget ? 'text-emerald-500' : 'text-zinc-500'
              }`}
            >
              {consistency.percent}% ({consistency.completed}/{consistency.total})
            </span>
          </div>
          <div className="relative h-2.5 w-full rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                consistency.meetsTarget ? 'bg-emerald-500' : 'bg-sky-500'
              }`}
              style={{ width: `${Math.min(100, consistency.percent)}%` }}
            />
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-amber-400"
              style={{ left: '80%' }}
              title="80% consistency target"
            />
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Post-gym tip: If 8:00–8:30 PM gym runs longer, borrow 15 minutes from 7:00–8:00 PM free time.
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold">28-Day Consistency Heatmap</span>
            <span className="text-[11px] text-zinc-500">Green = ≥80%</span>
          </div>
          <div className="grid grid-cols-14 gap-1">
            {heatmapDates.map((iso) => {
              const c = calculateDailyConsistency(
                state.dailyLogs[iso],
                state.routineItems.length,
                state.worstDayChecklist.length
              );
              let tone = 'bg-zinc-200 dark:bg-zinc-800';
              if (c.percent >= 80) tone = 'bg-emerald-500';
              else if (c.percent >= 50) tone = 'bg-emerald-500/50';
              else if (c.percent > 0) tone = 'bg-amber-500/50';
              return (
                <div
                  key={iso}
                  className={`h-5 rounded-sm ${tone}`}
                  title={`${iso}: ${c.percent}% (${c.completed}/${c.total})`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Grouped Routine Lists */}
      <div className="grid lg:grid-cols-2 gap-4">
        {GROUP_META.map((grp) => {
          const Icon = grp.icon;
          const items = state.routineItems.filter((r) => r.group === grp.id);
          const doneCount = items.filter((r) =>
            currentLog.completedRoutineIds.includes(r.id)
          ).length;

          return (
            <section
              key={grp.id}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/70 dark:bg-zinc-900">
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-emerald-500" />
                  <div>
                    <h3 className="text-sm font-semibold">{grp.title}</h3>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      {grp.range}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono font-semibold text-zinc-500">
                  {doneCount}/{items.length}
                </span>
              </div>

              <div className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                {items.map((item) => {
                  const checked = currentLog.completedRoutineIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className="px-4 py-3 flex items-start gap-2.5 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors"
                    >
                      <button
                        onClick={() => toggleRoutineItem(item.id)}
                        className="flex-1 flex items-start gap-3 text-left cursor-pointer min-w-0"
                      >
                        {checked ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            {item.timeLabel && (
                              <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                                {item.timeLabel}
                              </span>
                            )}
                            <span
                              className={`text-xs font-medium ${
                                checked
                                  ? 'line-through text-zinc-400 dark:text-zinc-500'
                                  : ''
                              }`}
                            >
                              {item.title}
                            </span>
                          </div>
                          {currentLog.worstDayMode && (
                            <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400">
                              <Flame className="w-3 h-3" />
                              Micro: {item.microVersion}
                            </div>
                          )}
                          {item.note && !currentLog.worstDayMode && (
                            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                              {item.note}
                            </p>
                          )}
                        </div>
                      </button>
                      <button
                        onClick={() => deleteRoutineItem(item.id)}
                        className="p-1 text-zinc-400 hover:text-rose-500 shrink-0 cursor-pointer"
                        title="Remove habit"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
