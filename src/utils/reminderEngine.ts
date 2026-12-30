import type { DailyLog, DashboardState, MonthlyHabit } from '../types/chrono';

export interface ScheduledReminder {
  id: string;
  time24: string; // HH:MM
  label: string;
  pillar: 'routine' | 'diet' | 'hair' | 'productivity' | 'chrono';
  trigger: string;
  warning: string;
  reward: string;
  isCompleted: (log: DailyLog) => boolean;
}

export interface EvaluatedReminder extends ScheduledReminder {
  targetDate: Date;
  secondsUntil: number; // negative when past due
  status: 'upcoming' | 'due-soon' | 'active' | 'overdue' | 'completed';
  countdownText: string;
}

export function formatCountdownHMS(totalSeconds: number): string {
  const abs = Math.abs(Math.floor(totalSeconds));
  const hrs = Math.floor(abs / 3600);
  const mins = Math.floor((abs % 3600) / 60);
  const secs = abs % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function buildDailyReminders(
  activeMonth: MonthlyHabit | undefined
): ScheduledReminder[] {
  const monthReward = activeMonth?.reward || 'Favorite playlist / coffee break';
  const monthTrigger = activeMonth?.trigger || 'After 8:00 AM breakfast';

  return [
    {
      id: 'rem-wake',
      time24: '05:00',
      label: '5:00 AM Wake Up & Restart',
      pillar: 'routine',
      trigger: 'Alarm stops — feet on floor immediately (no snooze)',
      warning: 'Snoozing triggers morning inertia and steals your deep work calm.',
      reward: '5 min peaceful water walk + fresh morning air',
      isCompleted: (log) => log.completedRoutineIds.includes('r1'),
    },
    {
      id: 'rem-yoga',
      time24: '06:00',
      label: 'Meditation & Flexibility Yoga',
      pillar: 'routine',
      trigger: 'After making bed & clearing workspace',
      warning: 'Skipping morning mobility increases afternoon desk fatigue.',
      reward: 'Warm sunlight bath (Vitamin D) & plant care',
      isCompleted: (log) =>
        log.completedRoutineIds.includes('r5') && log.completedRoutineIds.includes('r6'),
    },
    {
      id: 'rem-breakfast',
      time24: '08:00',
      label: '8:00 AM High-Calorie Breakfast',
      pillar: 'diet',
      trigger: 'After morning sunlight bath & compost check',
      warning: 'Low-calorie breakfast causes mid-morning focus crashes.',
      reward: 'Puttu/Idli/Appam with your favorite morning music',
      isCompleted: (log) => log.meals.breakfast?.status !== 'pending',
    },
    {
      id: 'rem-deepwork',
      time24: '08:45',
      label: '90m Deep Work Block (Priority #1)',
      pillar: 'productivity',
      trigger: monthTrigger,
      warning: 'Avoid opening social media or tutorials before coding.',
      reward: monthReward,
      isCompleted: (log) =>
        log.completedRoutineIds.includes('r10') || log.completedBlockIds.includes('pb1'),
    },
    {
      id: 'rem-lunch',
      time24: '12:30',
      label: '12:30 PM Light Kerala Lunch',
      pillar: 'diet',
      trigger: 'Midday timer chimes — close laptop lid',
      warning: 'Heavy lunch causes drowsiness in the 1:00–5:30 PM block.',
      reward: '15-minute guilt-free screen-free break',
      isCompleted: (log) => log.meals.lunch?.status !== 'pending',
    },
    {
      id: 'rem-dsa',
      time24: '14:30',
      label: 'DSA & Focused Skill Building',
      pillar: 'productivity',
      trigger: 'After your 15-min screen-free reset',
      warning: 'Never confuse passive watching with active problem solving.',
      reward: 'Log 1 solved problem + 5-min stretch walk',
      isCompleted: (log) =>
        log.completedBlockIds.includes('pb3') || log.completedRoutineIds.includes('r15'),
    },
    {
      id: 'rem-comm',
      time24: '16:15',
      label: '15-Min Speaking Drill',
      pillar: 'productivity',
      trigger: 'After finishing main coding block',
      warning: 'Uncommunicated skill stays underpriced — speak aloud today.',
      reward: 'Evening break knowing your voice rep is banked',
      isCompleted: (log) =>
        log.speakingDrillDone || log.completedBlockIds.includes('pb4'),
    },
    {
      id: 'rem-pickup',
      time24: '17:30',
      label: '5:30 PM Pick Up Mother',
      pillar: 'routine',
      trigger: 'Workday hard stop — close VS Code & browser tabs',
      warning: 'Running late breaks evening recovery rhythm.',
      reward: 'Clean work-to-family transition & mental reset',
      isCompleted: (log) => log.completedRoutineIds.includes('r16'),
    },
    {
      id: 'rem-tea',
      time24: '18:30',
      label: '6:30 PM Pre-Gym Tea & Snack',
      pillar: 'diet',
      trigger: 'After arriving home & washing face',
      warning: 'Skipping pre-gym calories weakens evening workout energy.',
      reward: 'Warm tea + boiled peanuts / steamed Nendran banana',
      isCompleted: (log) => log.meals.tea?.status !== 'pending',
    },
    {
      id: 'rem-read',
      time24: '19:00',
      label: '7:00 PM Reading Books',
      pillar: 'routine',
      trigger: 'Finish tea cup → open book (even 1 page)',
      warning: 'Don’t trade reading hour for doomscrolling.',
      reward: 'Relaxed 7:00–8:00 PM free time guilt-free',
      isCompleted: (log) => log.completedRoutineIds.includes('r18'),
    },
    {
      id: 'rem-gym',
      time24: '20:00',
      label: '8:00 PM Gym Workout',
      pillar: 'routine',
      trigger: 'Free time ends — shoes on immediately',
      warning: 'On tired days, shrink to 10m movement — never skip twice.',
      reward: 'Refreshing evening bath & endorphin boost',
      isCompleted: (log) =>
        log.completedRoutineIds.includes('r20') || log.completedMicroIds.includes('m5'),
    },
    {
      id: 'rem-hair',
      time24: '20:30',
      label: '8:30 PM Bath & Scalp Sweat Rinse',
      pillar: 'hair',
      trigger: 'Immediately after returning from gym',
      warning: 'Never sleep with dried gym sweat on scalp; avoid overnight oil.',
      reward: 'Fresh cool scalp + soft cotton towel dry',
      isCompleted: (log) =>
        log.completedHairIds.includes('h3') || log.completedRoutineIds.includes('r21'),
    },
    {
      id: 'rem-dinner',
      time24: '21:00',
      label: '9:00 PM No Screens & Light Dinner',
      pillar: 'diet',
      trigger: 'Phone placed across room on charger',
      warning: 'Blue light & heavy meals after 9 PM ruin deep sleep.',
      reward: 'Calm kanji/ragi bowl + tidy desk reset',
      isCompleted: (log) =>
        log.meals.dinner?.status !== 'pending' &&
        log.completedRoutineIds.includes('r22'),
    },
    {
      id: 'rem-review',
      time24: '21:30',
      label: '9:30 PM Daily Review & Brush Teeth',
      pillar: 'chrono',
      trigger: 'After desk reset — write 1 Win + 1 Adjustment',
      warning: 'Going to bed without closing the loop invites drift tomorrow.',
      reward: 'Check off your 80% ring & earn deep rest',
      isCompleted: (log) =>
        Boolean(log.dailyWin.trim()) || log.completedRoutineIds.includes('r25'),
    },
    {
      id: 'rem-sleep',
      time24: '22:00',
      label: '10:00 PM Lights Out & Sleep',
      pillar: 'routine',
      trigger: '9:30 PM brush done — room dark & cool',
      warning: 'Never sacrifice sleep consistently to study or scroll.',
      reward: 'Full 7 hours recovery for a sharp 5:00 AM restart',
      isCompleted: (log) => log.completedRoutineIds.includes('r27'),
    },
  ];
}

export function evaluateReminders(
  state: DashboardState,
  currentLog: DailyLog,
  now: Date = new Date()
): {
  all: EvaluatedReminder[];
  nextUpcoming: EvaluatedReminder | null;
  overdue: EvaluatedReminder[];
  dueSoon: EvaluatedReminder[];
} {
  const activeMonth = state.monthlyHabits[state.activeMonthIndex];
  const baseReminders = buildDailyReminders(activeMonth);

  const all: EvaluatedReminder[] = baseReminders.map((rem) => {
    const [hh, mm] = rem.time24.split(':').map(Number);
    const targetDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      hh,
      mm,
      0,
      0
    );
    const secondsUntil = Math.floor((targetDate.getTime() - now.getTime()) / 1000);
    const done = rem.isCompleted(currentLog);

    let status: EvaluatedReminder['status'] = 'upcoming';
    if (done) status = 'completed';
    else if (secondsUntil < -15 * 60) status = 'overdue';
    else if (secondsUntil <= 0) status = 'active';
    else if (secondsUntil <= 30 * 60) status = 'due-soon';

    return {
      ...rem,
      targetDate,
      secondsUntil,
      status,
      countdownText: formatCountdownHMS(secondsUntil),
    };
  });

  const pendingFuture = all
    .filter((r) => r.status !== 'completed' && r.secondsUntil >= -15 * 60)
    .sort((a, b) => a.secondsUntil - b.secondsUntil);

  const overdue = all.filter((r) => r.status === 'overdue');
  const dueSoon = all.filter((r) => r.status === 'due-soon' || r.status === 'active');

  return {
    all,
    nextUpcoming: pendingFuture[0] ?? null,
    overdue,
    dueSoon,
  };
}

export function playSoftChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
    osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.18); // E5
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.46);
  } catch {
    // Ignore autoplay restrictions gracefully
  }
}

export function sendBrowserNotification(title: string, body: string): void {
  try {
    if (typeof Notification === 'undefined') return;
    if (Notification.permission === 'granted') {
      new Notification(title, { body });
    }
  } catch {
    // Ignore
  }
}
