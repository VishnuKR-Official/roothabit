import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { useDashboard } from '../../store/useDashboardStore';
import type { WeeklyScoreValues } from '../../types/chrono';
import {
  computeAutoWeeklyScores,
  getTotalWeeklyScore,
  getWeekStartISO,
} from '../../utils/metrics';

const SCORE_FIELDS: { key: keyof WeeklyScoreValues; label: string }[] = [
  { key: 'coding', label: 'Coding consistency' },
  { key: 'practical', label: 'Practical development' },
  { key: 'dsa', label: 'DSA practice' },
  { key: 'communication', label: 'Communication' },
  { key: 'health', label: 'Health and recovery' },
];

export function SundayReviewModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { state, selectedDate, saveWeeklyReview } = useDashboard();
  const weekStartISO = getWeekStartISO(selectedDate);
  const existing = state.weeklyReviews[weekStartISO];

  const [committed, setCommitted] = useState('');
  const [missedTwice, setMissedTwice] = useState('');
  const [adjustments, setAdjustments] = useState('');
  const [scores, setScores] = useState<WeeklyScoreValues>({
    coding: 0,
    practical: 0,
    dsa: 0,
    communication: 0,
    health: 0,
  });

  useEffect(() => {
    if (!open) return;
    if (existing) {
      setCommitted(existing.committed);
      setMissedTwice(existing.missedTwice);
      setAdjustments(existing.adjustments);
      setScores(existing.scores);
    } else {
      setCommitted('');
      setMissedTwice('');
      setAdjustments('');
      setScores(computeAutoWeeklyScores(weekStartISO, state.dailyLogs));
    }
  }, [open, existing, weekStartISO, state.dailyLogs]);

  if (!open) return null;

  const total = getTotalWeeklyScore(scores);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveWeeklyReview({
      weekStartISO,
      committed,
      missedTwice,
      adjustments,
      scores,
      savedAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-xs"
        onClick={onClose}
      />
      <form
        onSubmit={handleSave}
        className="relative z-10 w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xl"
      >
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-base">15-Minute Sunday Review</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Week starting {weekStartISO} · Protect momentum (Never Miss Twice)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold">
              1. What did I commit to this week?
            </label>
            <textarea
              rows={2}
              value={committed}
              onChange={(e) => setCommitted(e.target.value)}
              placeholder="e.g., 5 deep work blocks, 3 DSA solves, 2 hair washes..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold">
              2. What did I miss twice?
            </label>
            <textarea
              rows={2}
              value={missedTwice}
              onChange={(e) => setMissedTwice(e.target.value)}
              placeholder="Honest audit — no guilt, just data..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold">
              3. What needs to change? (overloaded vs. patience for slow results)
            </label>
            <textarea
              rows={2}
              value={adjustments}
              onChange={(e) => setAdjustments(e.target.value)}
              placeholder="One adjustment for next week..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>

          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold">Weekly Performance Scorecard</h3>
              <span className="text-xs font-bold text-emerald-500">
                {total} / 35
              </span>
            </div>
            {SCORE_FIELDS.map(({ key, label }) => (
              <div key={key} className="flex items-center justify-between gap-3">
                <span className="text-xs text-zinc-600 dark:text-zinc-300">
                  {label}
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={7}
                    value={scores[key]}
                    onChange={(e) =>
                      setScores((prev) => ({
                        ...prev,
                        [key]: Number(e.target.value),
                      }))
                    }
                    className="w-28 accent-emerald-500"
                  />
                  <span className="font-mono text-xs w-8 text-right">
                    {scores[key]}/7
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Save Weekly Review
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
