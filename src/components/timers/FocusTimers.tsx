import { useEffect, useState } from 'react';
import { Mic, Pause, Play, RotateCcw } from 'lucide-react';
import { SPEAKING_DRILL_STAGES } from '../../data/seedData';

export function formatMMSS(totalSeconds: number): string {
  const s = Math.max(0, totalSeconds);
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function BlockCountdownTimer({
  durationMinutes,
  label,
}: {
  durationMinutes: number;
  label: string;
}) {
  const [secondsLeft, setSecondsLeft] = useState(durationMinutes * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setSecondsLeft(durationMinutes * 60);
    setRunning(false);
  }, [durationMinutes]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  return (
    <div className="flex items-center gap-2">
      <span
        className={`font-mono text-xs px-2 py-1 rounded-md border ${
          secondsLeft === 0
            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
            : 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800'
        }`}
        aria-label={`${label} timer`}
      >
        {formatMMSS(secondsLeft)}
      </span>
      <button
        onClick={() => setRunning((r) => !r)}
        className="p-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
        title={running ? 'Pause timer' : 'Start timer'}
      >
        {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
      </button>
      <button
        onClick={() => {
          setRunning(false);
          setSecondsLeft(durationMinutes * 60);
        }}
        className="p-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
        title="Reset timer"
      >
        <RotateCcw className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export function SpeakingDrillTimer({
  completed,
  onToggleComplete,
}: {
  completed: boolean;
  onToggleComplete: () => void;
}) {
  const [stageIdx, setStageIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(SPEAKING_DRILL_STAGES[0].minutes * 60);
  const [running, setRunning] = useState(false);

  const stage = SPEAKING_DRILL_STAGES[stageIdx];

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (stageIdx < SPEAKING_DRILL_STAGES.length - 1) {
            const next = stageIdx + 1;
            setStageIdx(next);
            return SPEAKING_DRILL_STAGES[next].minutes * 60;
          }
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, stageIdx]);

  const selectStage = (idx: number) => {
    setRunning(false);
    setStageIdx(idx);
    setSecondsLeft(SPEAKING_DRILL_STAGES[idx].minutes * 60);
  };

  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-violet-500/15 text-violet-500">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-sm">Daily 15-Minute Speaking Drill</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Structure: What → Why → How → Example → Limitations
            </p>
          </div>
        </div>
        <button
          onClick={onToggleComplete}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
            completed
              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-700'
          }`}
        >
          {completed ? 'Drill Logged ✓' : 'Mark Drill Done'}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
        {SPEAKING_DRILL_STAGES.map((s, i) => (
          <button
            key={s.label}
            onClick={() => selectStage(i)}
            className={`text-left p-2.5 rounded-lg border text-xs transition-colors cursor-pointer ${
              i === stageIdx
                ? 'border-violet-500/50 bg-violet-500/10 text-violet-600 dark:text-violet-300'
                : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
            }`}
          >
            <div className="font-semibold">
              {i + 1}. {s.label}
            </div>
            <div className="text-[11px] opacity-75">{s.minutes} min</div>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-4">
        <div className="space-y-1 max-w-md">
          <div className="text-xs font-semibold text-violet-500 uppercase tracking-wide">
            Stage {stageIdx + 1}: {stage.label}
          </div>
          <p className="text-sm text-zinc-700 dark:text-zinc-300">{stage.prompt}</p>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-2xl font-bold tracking-tight">
            {formatMMSS(secondsLeft)}
          </span>
          <button
            onClick={() => setRunning((r) => !r)}
            className="px-3 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {running ? 'Pause' : 'Start'}
          </button>
          <button
            onClick={() => selectStage(0)}
            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            title="Reset drill"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
