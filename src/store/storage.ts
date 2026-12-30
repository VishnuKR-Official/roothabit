import { createDefaultState, STORAGE_KEY } from '../data/seedData';
import type { DashboardState } from '../types/chrono';
import { cacheManager, recordErrorLog } from '../utils/browserStorage';

export interface StorageAdapter {
  load(userId?: string): DashboardState;
  save(state: DashboardState, userId?: string): void;
  exportJSON(state: DashboardState): string;
  parseImportJSON(raw: string): DashboardState;
}

function keyForUser(userId?: string): string {
  return userId ? `five_chrono_data_v2_${userId}` : STORAGE_KEY;
}

function hydrateState(parsed: Partial<DashboardState>): DashboardState {
  const fallback = createDefaultState();
  return {
    ...fallback,
    ...parsed,
    targetYear:
      typeof parsed.targetYear === 'number' && parsed.targetYear >= 2020 && parsed.targetYear <= 2100
        ? parsed.targetYear
        : fallback.targetYear,
    dailyLogs: parsed.dailyLogs ?? {},
    routineItems: parsed.routineItems?.length ? parsed.routineItems : fallback.routineItems,
    mealSlots: parsed.mealSlots?.length ? parsed.mealSlots : fallback.mealSlots,
    groceryItems: parsed.groceryItems?.length ? parsed.groceryItems : fallback.groceryItems,
    hairCareItems: parsed.hairCareItems?.length ? parsed.hairCareItems : fallback.hairCareItems,
    productivityBlocks: parsed.productivityBlocks?.length
      ? parsed.productivityBlocks
      : fallback.productivityBlocks,
    proofTrackerItems: parsed.proofTrackerItems?.length
      ? parsed.proofTrackerItems
      : fallback.proofTrackerItems,
    groceryCheckedIds: parsed.groceryCheckedIds ?? [],
    proofTrackerCompletedIds: parsed.proofTrackerCompletedIds ?? [],
    vaultItems: parsed.vaultItems?.length ? parsed.vaultItems : fallback.vaultItems,
    goalCards: parsed.goalCards?.length ? parsed.goalCards : fallback.goalCards,
    quarterPlans: parsed.quarterPlans?.length ? parsed.quarterPlans : fallback.quarterPlans,
    monthlyHabits: parsed.monthlyHabits?.length ? parsed.monthlyHabits : fallback.monthlyHabits,
    weeklyReviews: parsed.weeklyReviews ?? {},
    customIfThenRules: parsed.customIfThenRules?.length
      ? parsed.customIfThenRules
      : fallback.customIfThenRules,
    worstDayChecklist: parsed.worstDayChecklist?.length
      ? parsed.worstDayChecklist
      : fallback.worstDayChecklist,
  };
}

export const localStorageAdapter: StorageAdapter = {
  load(userId?: string): DashboardState {
    const storageKey = keyForUser(userId);
    const cached = cacheManager.get<DashboardState>(storageKey);
    if (cached) return cached;

    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) {
        // Migrate legacy v1 data for the default admin account on first load
        if (userId === 'user-admin') {
          const legacyRaw = window.localStorage.getItem(STORAGE_KEY);
          if (legacyRaw) {
            const migrated = hydrateState(JSON.parse(legacyRaw));
            cacheManager.set(storageKey, migrated);
            return migrated;
          }
        }
        const def = createDefaultState();
        cacheManager.set(storageKey, def);
        return def;
      }
      const parsed = JSON.parse(raw) as Partial<DashboardState>;
      const hydrated = hydrateState(parsed);
      cacheManager.set(storageKey, hydrated);
      return hydrated;
    } catch (err) {
      recordErrorLog('error', 'storage.load', `Failed to load state: ${String(err)}`);
      return createDefaultState();
    }
  },

  save(state: DashboardState, userId?: string): void {
    const storageKey = keyForUser(userId);
    cacheManager.set(storageKey, state);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state));
    } catch (err) {
      recordErrorLog('error', 'storage.save', `Failed to persist state: ${String(err)}`);
    }
  },

  exportJSON(state: DashboardState): string {
    return JSON.stringify(state, null, 2);
  },

  parseImportJSON(raw: string): DashboardState {
    const parsed = JSON.parse(raw) as Partial<DashboardState>;
    if (typeof parsed !== 'object' || parsed === null) {
      throw new Error('Invalid JSON format.');
    }
    return hydrateState(parsed);
  },
};
