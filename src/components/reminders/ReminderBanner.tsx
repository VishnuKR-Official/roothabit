import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BellOff,
  CheckCircle2,
  Clock,
  Gift,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { useDashboard } from '../../store/useDashboardStore';
import {
  evaluateReminders,
  playSoftChime,
  sendBrowserNotification,
} from '../../utils/reminderEngine';

export function ReminderBanner({
  onNotify,
}: {
  onNotify: (level: 'success' | 'error' | 'warning' | 'info', text: string) => void;
}) {
  const { state, currentLog } = useDashboard();
  const [now, setNow] = useState(() => new Date());
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [notifEnabled, setNotifEnabled] = useState(
    () => typeof Notification !== 'undefined' && Notification.permission === 'granted'
  );
  const [timelineOpen, setTimelineOpen] = useState(false);
  const firedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const evaluated = evaluateReminders(state, currentLog, now);

  // Fire timely trigger chime + toast + optional browser notification once per window
  useEffect(() => {
    for (const rem of evaluated.dueSoon) {
      if (rem.status === 'active' && !firedIdsRef.current.has(rem.id)) {
        firedIdsRef.current.add(rem.id);
        if (soundEnabled) playSoftChime();
        if (notifEnabled) {
          sendBrowserNotification(
            `⏰ ${rem.label}`,
            `Trigger: ${rem.trigger} | Reward: ${rem.reward}`
          );
        }
        onNotify('info', `Now due: ${rem.label} · Trigger: ${rem.trigger}`);
      }
    }
  }, [evaluated.dueSoon, notifEnabled, soundEnabled, onNotify]);

  const handleToggleBrowserNotif = async () => {
    if (typeof Notification === 'undefined') {
      onNotify('warning', 'Browser notifications are not supported here.');
      return;
    }
    if (notifEnabled) {
      setNotifEnabled(false);
      onNotify('info', 'Browser alert popups muted.');
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      setNotifEnabled(true);
      onNotify('success', 'Timely browser notifications enabled!');
      playSoftChime();
    } else {
      onNotify('warning', 'Notification permission was denied in browser settings.');
    }
  };

  const next = evaluated.nextUpcoming;

  return (
    <>
      <div className="mb-5 rounded-2xl border border-emerald-500/25 bg-white/80 dark:bg-zinc-900/75 glass-card p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Next Trigger + Live Countdown */}
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className="h-9 w-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500 animate-pulse-ring shrink-0">
            <Clock className="w-4 h-4" />
          </div>
          <div className="min-w-0 space-y-0.5">
            {next ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-500">
                    {next.status === 'active'
                      ? 'Active Now'
                      : next.status === 'due-soon'
                      ? 'Due Soon'
                      : 'Next Trigger'}
                  </span>
                  <span className="text-xs font-bold truncate">{next.label}</span>
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30">
                    {next.secondsUntil <= 0 ? 'NOW' : `in ${next.countdownText}`}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                  <span className="inline-flex items-center gap-1">
                    <Zap className="w-3 h-3 text-amber-500 shrink-0" />
                    <strong className="text-zinc-700 dark:text-zinc-300">Trigger:</strong>{' '}
                    {next.trigger}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Gift className="w-3 h-3 text-violet-500 shrink-0" />
                    <strong className="text-zinc-700 dark:text-zinc-300">Reward:</strong>{' '}
                    {next.reward}
                  </span>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-500">
                <Sparkles className="w-4 h-4" />
                All scheduled triggers for today are complete — enjoy your recovery!
              </div>
            )}
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {evaluated.overdue.length > 0 && (
            <button
              onClick={() => setTimelineOpen(true)}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30 flex items-center gap-1 cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              {evaluated.overdue.length} Warning{evaluated.overdue.length > 1 ? 's' : ''}
            </button>
          )}
          <button
            onClick={() => setTimelineOpen(true)}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            All Triggers ({evaluated.all.length})
          </button>
          <button
            onClick={() => setSoundEnabled((s) => !s)}
            className={`p-1.5 rounded-lg border cursor-pointer ${
              soundEnabled
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
                : 'border-zinc-200 dark:border-zinc-800 text-zinc-400'
            }`}
            title={soundEnabled ? 'Chime ON' : 'Chime OFF'}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={handleToggleBrowserNotif}
            className={`p-1.5 rounded-lg border cursor-pointer ${
              notifEnabled
                ? 'border-sky-500/30 bg-sky-500/10 text-sky-500'
                : 'border-zinc-200 dark:border-zinc-800 text-zinc-400'
            }`}
            title={notifEnabled ? 'Browser notifications ON' : 'Enable browser notifications'}
          >
            {notifEnabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Full Daily Triggers, Warnings & Rewards Modal */}
      {timelineOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setTimelineOpen(false)}
          />
          <div className="relative z-10 w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xl animate-page-in overflow-hidden">
            <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-base">
                  Timely Triggers, Countdowns, Warnings &amp; Rewards
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Live daily schedule across Routine, Kerala Diet, Hair Care, and Dev 2027.
                </p>
              </div>
              <button
                onClick={() => setTimelineOpen(false)}
                className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {evaluated.all.map((rem) => {
                const badge =
                  rem.status === 'completed'
                    ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
                    : rem.status === 'overdue'
                    ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                    : rem.status === 'active' || rem.status === 'due-soon'
                    ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border-zinc-200 dark:border-zinc-700';

                return (
                  <div
                    key={rem.id}
                    className={`p-3.5 rounded-xl border space-y-1.5 ${
                      rem.status === 'completed'
                        ? 'border-emerald-500/20 bg-emerald-500/5 opacity-80'
                        : rem.status === 'overdue'
                        ? 'border-rose-500/30 bg-rose-500/5'
                        : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800">
                          {rem.time24}
                        </span>
                        <span className="text-xs font-semibold flex items-center gap-1.5">
                          {rem.status === 'completed' && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          )}
                          {rem.label}
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border ${badge}`}
                      >
                        {rem.status === 'completed'
                          ? 'DONE'
                          : rem.status === 'overdue'
                          ? `OVERDUE ${rem.countdownText}`
                          : rem.status === 'active'
                          ? 'NOW'
                          : `in ${rem.countdownText}`}
                      </span>
                    </div>
                    <div className="grid sm:grid-cols-3 gap-2 text-[11px] pt-0.5">
                      <div className="text-zinc-600 dark:text-zinc-300">
                        <strong className="text-amber-500">Trigger:</strong> {rem.trigger}
                      </div>
                      <div className="text-zinc-600 dark:text-zinc-300">
                        <strong className="text-rose-400">Warning:</strong> {rem.warning}
                      </div>
                      <div className="text-zinc-600 dark:text-zinc-300">
                        <strong className="text-emerald-500">Reward:</strong> {rem.reward}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
