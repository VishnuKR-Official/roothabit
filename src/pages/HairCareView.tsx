import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Clock,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { BlockCountdownTimer } from '../components/timers/FocusTimers';
import { HairBannerArt, PageHeroBanner } from '../components/visuals/VisualBanners';
import { useDashboard } from '../store/useDashboardStore';
import type { HairFrequency } from '../types/chrono';
import { getWeeklyHairCount } from '../utils/metrics';

const SECTIONS: { freq: HairFrequency; title: string; subtitle: string }[] = [
  { freq: 'daily', title: 'Daily Hygiene', subtitle: 'Gentle daily care & post-gym sweat rinse' },
  { freq: '2-3x-week', title: 'Oil & Shampoo (2–3× / Week)', subtitle: '30–60 min pre-bath oil massage, wash scalp only' },
  { freq: 'weekly', title: 'Weekly Maintenance', subtitle: 'Once a week reset' },
  { freq: 'remedy', title: 'Nadan Dandruff Remedies', subtitle: 'Rotate natural Kerala home remedies' },
];

export function HairCareView() {
  const {
    state,
    selectedDate,
    currentLog,
    toggleHairItem,
    addHairItem,
    deleteHairItem,
  } = useDashboard();
  const [title, setTitle] = useState('');
  const [frequency, setFrequency] = useState<HairFrequency>('remedy');
  const [note, setNote] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addHairItem({
      title: title.trim(),
      frequency,
      frequencyLabel:
        frequency === 'daily'
          ? 'Daily'
          : frequency === '2-3x-week'
          ? '2–3×/week'
          : frequency === 'weekly'
          ? 'Weekly'
          : 'Nadan remedy',
      note: note.trim() || undefined,
    });
    setTitle('');
    setNote('');
  };

  return (
    <div className="space-y-6">
      <PageHeroBanner
        badge="Care · Nadan Remedies"
        title="Hair Care & Dandruff Removal"
        subtitle={`${state.hairCareItems.length} customizable steps for daily hygiene, 2–3×/week washes, and natural Kerala remedies.`}
        art={<HairBannerArt />}
        rightSlot={
          <div className="flex items-center gap-3 px-4 py-2 rounded-xl border border-white/15 bg-black/40 backdrop-blur-md">
            <Clock className="w-4 h-4 text-sky-300" />
            <span className="text-xs font-medium">Pre-bath Oil (45m):</span>
            <BlockCountdownTimer durationMinutes={45} label="Pre-bath oil" />
          </div>
        }
      />

      {/* Add Custom Hair Care Item */}
      <form
        onSubmit={handleAdd}
        className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-2"
      >
        <input
          type="text"
          placeholder="Add hair care step or remedy..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
        />
        <select
          value={frequency}
          onChange={(e) => setFrequency(e.target.value as HairFrequency)}
          className="px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
        >
          <option value="daily">Daily Hygiene</option>
          <option value="2-3x-week">2–3×/Week Wash</option>
          <option value="weekly">Weekly Maintenance</option>
          <option value="remedy">Nadan Remedy</option>
        </select>
        <input
          type="text"
          placeholder="Optional note..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
        />
        <button
          type="submit"
          className="py-2 px-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Step
        </button>
      </form>

      {/* Dandruff Safety Alert */}
      <section className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <div className="font-semibold text-amber-700 dark:text-amber-300">
            Dandruff Safety Guidelines
          </div>
          <p className="text-zinc-700 dark:text-zinc-300">
            If dandruff is heavy or very itchy, <strong>avoid leaving coconut oil overnight</strong> (dandruff-causing fungi feed on oils left for long hours). Stick to a <strong>30–60 minute pre-bath oil massage</strong> and wash off thoroughly.
          </p>
          <p className="text-zinc-600 dark:text-zinc-400">
            <strong>Pharmacy fallback:</strong> If natural remedies do not clear it after a few weeks, use an affordable <strong>medicated ketoconazole shampoo twice a week</strong>.
          </p>
        </div>
      </section>

      {/* Sections */}
      <div className="grid md:grid-cols-2 gap-4">
        {SECTIONS.map((sec) => {
          const items = state.hairCareItems.filter((i) => i.frequency === sec.freq);
          return (
            <section
              key={sec.freq}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-500" />
                <div>
                  <h3 className="text-sm font-semibold">{sec.title}</h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {sec.subtitle}
                  </p>
                </div>
              </div>

              <div className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                {items.map((item) => {
                  const checked = currentLog.completedHairIds.includes(item.id);
                  const weeklyCount = getWeeklyHairCount(
                    selectedDate,
                    state.dailyLogs,
                    item.id
                  );
                  return (
                    <div
                      key={item.id}
                      className="px-4 py-3 flex items-start gap-2.5 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors"
                    >
                      <button
                        onClick={() => toggleHairItem(item.id)}
                        className="flex-1 flex items-start gap-3 text-left cursor-pointer min-w-0"
                      >
                        {checked ? (
                          <CheckCircle2 className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-xs font-medium ${
                                checked
                                  ? 'line-through text-zinc-400 dark:text-zinc-500'
                                  : ''
                              }`}
                            >
                              {item.title}
                            </span>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 shrink-0">
                              {weeklyCount}× wk
                            </span>
                          </div>
                          {item.note && (
                            <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5">
                              {item.note}
                            </p>
                          )}
                        </div>
                      </button>
                      <button
                        onClick={() => deleteHairItem(item.id)}
                        className="p-1 text-zinc-400 hover:text-rose-500 cursor-pointer shrink-0"
                        title="Remove item"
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
