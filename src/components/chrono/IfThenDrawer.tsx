import { useState } from 'react';
import { Plus, ShieldAlert, Trash2, X } from 'lucide-react';
import { useDashboard } from '../../store/useDashboardStore';

export function IfThenDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { state, addIfThenRule, deleteIfThenRule } = useDashboard();
  const [scenario, setScenario] = useState('');
  const [action, setAction] = useState('');

  if (!open) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scenario.trim() || !action.trim()) return;
    addIfThenRule(scenario.trim(), action.trim());
    setScenario('');
    setAction('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        onClick={onClose}
      />
      <aside className="relative z-10 w-full max-w-md bg-white dark:bg-zinc-950 border-l border-zinc-200 dark:border-zinc-800 h-full flex flex-col shadow-2xl">
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-violet-500" />
            <div>
              <h2 className="font-semibold text-sm">If–Then Rescue Playbook</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Pre-mortem rules for friction &amp; low-energy moments
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2.5">
              Quarterly Pre-Mortem Rules
            </h3>
            <div className="space-y-2">
              {state.quarterPlans.map((q) => (
                <div
                  key={q.id}
                  className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      {q.id} · {q.label}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">
                    Risk: {q.failureRisk}
                  </p>
                  <p className="text-xs font-medium">{q.ifThenRule}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2.5">
              General Rescue Rules
            </h3>
            <div className="space-y-2">
              {state.customIfThenRules.map((rule) => (
                <div
                  key={rule.id}
                  className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 flex items-start justify-between gap-2"
                >
                  <div className="text-xs space-y-1">
                    <p className="text-zinc-500 dark:text-zinc-400">
                      <span className="font-semibold text-amber-500">IF:</span>{' '}
                      {rule.scenario}
                    </p>
                    <p className="font-medium">
                      <span className="font-semibold text-emerald-500">THEN:</span>{' '}
                      {rule.action}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteIfThenRule(rule.id)}
                    className="p-1 text-zinc-400 hover:text-rose-500 cursor-pointer shrink-0"
                    title="Delete rule"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleAdd}
            className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 space-y-2.5"
          >
            <h4 className="text-xs font-semibold">Add Custom If–Then Rule</h4>
            <input
              type="text"
              placeholder="If (obstacle / trigger)..."
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
            />
            <input
              type="text"
              placeholder="Then (exact backup action)..."
              value={action}
              onChange={(e) => setAction(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
            />
            <button
              type="submit"
              className="w-full py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Rule
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
