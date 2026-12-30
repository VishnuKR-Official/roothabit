import { describe, expect, it } from 'vitest';
import { createDefaultState, ROUTINE_ITEMS } from '../data/seedData';
import { localStorageAdapter } from '../store/storage';
import {
  calculateDailyConsistency,
  computeAutoWeeklyScores,
  createEmptyDailyLog,
  getNeverMissTwiceAlerts,
  getTotalWeeklyScore,
  getWeekStartISO,
  shiftDateISO,
} from '../utils/metrics';

describe('5-Chrono Consistency Metrics', () => {
  it('calculates 80% consistency target accurately in normal mode', () => {
    const log = createEmptyDailyLog('2026-12-30');
    // 22 of 27 items ≈ 81% -> meets target
    log.completedRoutineIds = ROUTINE_ITEMS.slice(0, 22).map((i) => i.id);
    const result = calculateDailyConsistency(log, 27, 6);
    expect(result.percent).toBe(81);
    expect(result.meetsTarget).toBe(true);
    expect(result.mode).toBe('normal');

    // 21 of 27 items ≈ 78% -> below target
    log.completedRoutineIds = ROUTINE_ITEMS.slice(0, 21).map((i) => i.id);
    const below = calculateDailyConsistency(log, 27, 6);
    expect(below.percent).toBe(78);
    expect(below.meetsTarget).toBe(false);
  });

  it('switches denominator in Worst-Day Mode without erasing full-day list', () => {
    const log = createEmptyDailyLog('2026-12-30');
    log.completedRoutineIds = ['r1', 'r2'];
    log.worstDayMode = true;
    log.completedMicroIds = ['m1', 'm2', 'm3', 'm4', 'm5'];
    const result = calculateDailyConsistency(log, 27, 6);
    expect(result.mode).toBe('worst-day');
    expect(result.completed).toBe(5);
    expect(result.total).toBe(6);
    expect(result.percent).toBe(83);
    expect(result.meetsTarget).toBe(true);
    expect(log.completedRoutineIds).toEqual(['r1', 'r2']);
  });

  it('triggers Never Miss Twice alert when missed yesterday and not yet done today', () => {
    const todayISO = '2026-12-30';
    const yesterdayISO = shiftDateISO(todayISO, -1);
    const yesterday = createEmptyDailyLog(yesterdayISO);
    const today = createEmptyDailyLog(todayISO);

    const alerts = getNeverMissTwiceAlerts(todayISO, {
      [yesterdayISO]: yesterday,
      [todayISO]: today,
    });
    expect(alerts.some((a) => a.id === 'keystone-habit')).toBe(true);
    expect(alerts.some((a) => a.id === 'productivity-block')).toBe(true);

    // Completing keystone today clears that alert
    today.keystoneHabitDone = true;
    const afterAlerts = getNeverMissTwiceAlerts(todayISO, {
      [yesterdayISO]: yesterday,
      [todayISO]: today,
    });
    expect(afterAlerts.some((a) => a.id === 'keystone-habit')).toBe(false);
  });

  it('aggregates weekly 0/35 scorecard from daily logs', () => {
    const weekStart = getWeekStartISO('2026-12-30'); // Monday 2026-12-28
    const day1 = createEmptyDailyLog(weekStart);
    day1.completedBlockIds = ['pb1', 'pb2', 'pb3', 'pb4'];
    day1.completedRoutineIds = ['r20'];

    const scores = computeAutoWeeklyScores(weekStart, { [weekStart]: day1 });
    expect(scores.coding).toBe(1);
    expect(scores.practical).toBe(1);
    expect(scores.dsa).toBe(1);
    expect(scores.communication).toBe(1);
    expect(scores.health).toBe(1);
    expect(getTotalWeeklyScore(scores)).toBe(5);
  });

  it('round-trips JSON export/import cleanly', () => {
    const state = createDefaultState();
    state.groceryCheckedIds = ['g1', 'g2'];
    state.vaultItems[0].notes = 'Atomic Habits, Deep Work';
    const json = localStorageAdapter.exportJSON(state);
    const imported = localStorageAdapter.parseImportJSON(json);
    expect(imported.groceryCheckedIds).toEqual(['g1', 'g2']);
    expect(imported.vaultItems[0].notes).toBe('Atomic Habits, Deep Work');
    expect(imported.goalCards.length).toBe(5);
  });
});
