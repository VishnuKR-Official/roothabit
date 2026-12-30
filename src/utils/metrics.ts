import type { DailyLog, MealSlot, WeeklyScoreValues } from '../types/chrono';
import { MEAL_SLOTS, ROUTINE_ITEMS } from '../data/seedData';

export const CONSISTENCY_TARGET_PERCENT = 80;

export function getLocalDateISO(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function shiftDateISO(dateISO: string, deltaDays: number): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return getLocalDateISO(dt);
}

/** Returns Monday ISO date for the week containing dateISO */
export function getWeekStartISO(dateISO: string): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const day = dt.getDay(); // 0=Sun..6=Sat
  const diff = day === 0 ? -6 : 1 - day;
  dt.setDate(dt.getDate() + diff);
  return getLocalDateISO(dt);
}

export function getWeekDatesISO(weekStartISO: string): string[] {
  return Array.from({ length: 7 }, (_, i) => shiftDateISO(weekStartISO, i));
}

export function createEmptyDailyLog(dateISO: string): DailyLog {
  const meals = MEAL_SLOTS.reduce(
    (acc, slot) => {
      acc[slot.id] = { status: 'pending', selectedOption: slot.options[0] ?? '' };
      return acc;
    },
    {} as Record<MealSlot['id'], DailyLog['meals'][MealSlot['id']]>
  );

  return {
    dateISO,
    worstDayMode: false,
    completedRoutineIds: [],
    completedMicroIds: [],
    completedHairIds: [],
    completedBlockIds: [],
    meals,
    waterGlasses: 0,
    vitaminD: false,
    keystoneHabitDone: false,
    speakingDrillDone: false,
    dailyWin: '',
    dailyAdjustment: '',
    learningNote: '',
  };
}

export interface ConsistencySummary {
  completed: number;
  total: number;
  percent: number;
  meetsTarget: boolean;
  mode: 'normal' | 'worst-day';
}

export function calculateDailyConsistency(
  log: DailyLog | undefined,
  totalRoutine: number = ROUTINE_ITEMS.length,
  totalMicro: number = 6
): ConsistencySummary {
  if (!log) {
    return {
      completed: 0,
      total: totalRoutine,
      percent: 0,
      meetsTarget: false,
      mode: 'normal',
    };
  }

  if (log.worstDayMode) {
    const completed = log.completedMicroIds.length;
    const total = Math.max(1, totalMicro);
    const percent = Math.round((completed / total) * 100);
    return {
      completed,
      total,
      percent,
      meetsTarget: percent >= CONSISTENCY_TARGET_PERCENT,
      mode: 'worst-day',
    };
  }

  const completed = log.completedRoutineIds.length;
  const total = Math.max(1, totalRoutine);
  const percent = Math.round((completed / total) * 100);
  return {
    completed,
    total,
    percent,
    meetsTarget: percent >= CONSISTENCY_TARGET_PERCENT,
    mode: 'normal',
  };
}

export interface NeverMissTwiceAlert {
  id: string;
  label: string;
  message: string;
  severity: 'warning' | 'urgent';
}

/**
 * Checks yesterday's log vs today's log to enforce the "Never Miss Twice" rule.
 * A single miss yesterday becomes a gentle amber nudge today until completed.
 */
export function getNeverMissTwiceAlerts(
  dateISO: string,
  dailyLogs: Record<string, DailyLog>
): NeverMissTwiceAlert[] {
  const yesterdayISO = shiftDateISO(dateISO, -1);
  const yesterday = dailyLogs[yesterdayISO];
  const today = dailyLogs[dateISO];

  if (!yesterday) return [];

  const alerts: NeverMissTwiceAlert[] = [];

  const yConsistency = calculateDailyConsistency(yesterday);
  const tConsistency = calculateDailyConsistency(today);
  if (!yConsistency.meetsTarget && !tConsistency.meetsTarget) {
    alerts.push({
      id: 'routine-consistency',
      label: 'Daily Routine (<80% yesterday)',
      message:
        'Hit 80% today — or switch to Worst-Day Micro-Version to protect momentum.',
      severity: 'warning',
    });
  }

  if (!yesterday.keystoneHabitDone && !today?.keystoneHabitDone) {
    alerts.push({
      id: 'keystone-habit',
      label: 'Monthly Keystone Habit',
      message: 'Missed yesterday — do just the minimum version today so you never miss twice.',
      severity: 'urgent',
    });
  }

  const yMealsDone = MEAL_SLOTS.filter((s) => yesterday.meals[s.id]?.status !== 'pending').length;
  const tMealsDone = today
    ? MEAL_SLOTS.filter((s) => today.meals[s.id]?.status !== 'pending').length
    : 0;
  if (yMealsDone < 3 && tMealsDone < 3) {
    alerts.push({
      id: 'diet-adherence',
      label: 'Kerala Meal Plan',
      message: 'Fewer than 3 meals logged yesterday — log at least 3 on-plan meals today.',
      severity: 'warning',
    });
  }

  if (yesterday.completedBlockIds.length === 0 && (today?.completedBlockIds.length ?? 0) === 0) {
    alerts.push({
      id: 'productivity-block',
      label: 'Productivity Execution',
      message: 'No deep work block logged yesterday — complete even 15m of Block 1 today.',
      severity: 'urgent',
    });
  }

  return alerts;
}

export function getWeeklyHairCount(
  dateISO: string,
  dailyLogs: Record<string, DailyLog>,
  hairItemId: string
): number {
  const weekDates = getWeekDatesISO(getWeekStartISO(dateISO));
  return weekDates.reduce((count, iso) => {
    return count + (dailyLogs[iso]?.completedHairIds.includes(hairItemId) ? 1 : 0);
  }, 0);
}

export function getTotalWeeklyScore(scores: WeeklyScoreValues): number {
  return (
    scores.coding +
    scores.practical +
    scores.dsa +
    scores.communication +
    scores.health
  );
}

/** Auto-estimates 0–7 weekly scores from logged daily activity */
export function computeAutoWeeklyScores(
  weekStartISO: string,
  dailyLogs: Record<string, DailyLog>
): WeeklyScoreValues {
  const dates = getWeekDatesISO(weekStartISO);
  let coding = 0;
  let practical = 0;
  let dsa = 0;
  let communication = 0;
  let health = 0;

  for (const iso of dates) {
    const log = dailyLogs[iso];
    if (!log) continue;
    if (log.completedBlockIds.includes('pb1') || log.completedMicroIds.includes('m1')) coding += 1;
    if (log.completedBlockIds.includes('pb2')) practical += 1;
    if (log.completedBlockIds.includes('pb3') || log.completedMicroIds.includes('m2')) dsa += 1;
    if (
      log.completedBlockIds.includes('pb4') ||
      log.speakingDrillDone ||
      log.completedMicroIds.includes('m3')
    ) {
      communication += 1;
    }
    if (
      log.completedRoutineIds.includes('r20') ||
      log.completedRoutineIds.includes('r6') ||
      log.completedMicroIds.includes('m5')
    ) {
      health += 1;
    }
  }

  return { coding, practical, dsa, communication, health };
}

export function formatDisplayDate(dateISO: string): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
