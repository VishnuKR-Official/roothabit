import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createDefaultState } from '../data/seedData';
import type {
  DailyLog,
  DashboardState,
  GeneralIfThenRule,
  GoalCard,
  GroceryItem,
  HairCareItem,
  MealSlot,
  MealStatus,
  MicroDayItem,
  MonthlyHabit,
  MonthlyOutcome,
  ProductivityBlock,
  ProofTrackerItem,
  RoutineItem,
  WeeklyReview,
} from '../types/chrono';
import { cacheManager } from '../utils/browserStorage';
import { createEmptyDailyLog, getLocalDateISO } from '../utils/metrics';
import { localStorageAdapter } from './storage';

interface DashboardContextValue {
  userId: string;
  state: DashboardState;
  selectedDate: string;
  setSelectedDate: (dateISO: string) => void;
  currentLog: DailyLog;
  toggleTheme: () => void;
  setTargetYear: (year: number) => void;
  toggleWorstDayMode: () => void;
  toggleRoutineItem: (id: string) => void;
  addRoutineItem: (item: Omit<RoutineItem, 'id' | 'order'>) => void;
  deleteRoutineItem: (id: string) => void;
  toggleMicroItem: (id: string) => void;
  addMicroItem: (label: string, detail: string) => void;
  deleteMicroItem: (id: string) => void;
  toggleHairItem: (id: string) => void;
  addHairItem: (item: Omit<HairCareItem, 'id'>) => void;
  deleteHairItem: (id: string) => void;
  toggleBlockItem: (id: string) => void;
  addProductivityBlock: (block: Omit<ProductivityBlock, 'id' | 'order'>) => void;
  deleteProductivityBlock: (id: string) => void;
  setMealStatus: (slotId: MealSlot['id'], status: MealStatus) => void;
  setMealOption: (slotId: MealSlot['id'], option: string) => void;
  addMealOption: (slotId: MealSlot['id'], option: string) => void;
  deleteMealOption: (slotId: MealSlot['id'], option: string) => void;
  addGroceryItem: (item: Omit<GroceryItem, 'id'>) => void;
  deleteGroceryItem: (id: string) => void;
  adjustWater: (delta: number) => void;
  toggleVitaminD: () => void;
  toggleKeystoneHabit: () => void;
  toggleSpeakingDrill: () => void;
  updateDailyText: (field: 'dailyWin' | 'dailyAdjustment' | 'learningNote', value: string) => void;
  toggleGrocery: (id: string) => void;
  toggleProofTracker: (id: string) => void;
  addProofTrackerItem: (item: Omit<ProofTrackerItem, 'id'>) => void;
  deleteProofTrackerItem: (id: string) => void;
  updateVaultNote: (id: string, notes: string) => void;
  updateGoalCard: (id: string, patch: Partial<GoalCard>) => void;
  updateQuarterRule: (id: 'Q1' | 'Q2' | 'Q3' | 'Q4', failureRisk: string, ifThenRule: string) => void;
  addIfThenRule: (scenario: string, action: string) => void;
  deleteIfThenRule: (id: string) => void;
  setActiveMonthIndex: (idx: number) => void;
  updateMonthlyOutcome: (monthIndex: number, outcome: MonthlyOutcome) => void;
  updateMonthlyHabit: (monthIndex: number, patch: Partial<MonthlyHabit>) => void;
  saveWeeklyReview: (review: WeeklyReview) => void;
  clearUserCache: () => void;
  exportData: () => string;
  importData: (rawJSON: string) => void;
  resetAllData: () => void;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

function toggleInList(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

export function DashboardProvider({
  userId,
  children,
}: {
  userId: string;
  children: React.ReactNode;
}) {
  const [state, setState] = useState<DashboardState>(() =>
    localStorageAdapter.load(userId)
  );
  const [selectedDate, setSelectedDate] = useState<string>(() => getLocalDateISO());

  // Reload isolated state if the logged-in user changes
  useEffect(() => {
    setState(localStorageAdapter.load(userId));
  }, [userId]);

  useEffect(() => {
    localStorageAdapter.save(state, userId);
  }, [state, userId]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const currentLog = useMemo(() => {
    return state.dailyLogs[selectedDate] ?? createEmptyDailyLog(selectedDate);
  }, [state.dailyLogs, selectedDate]);

  const updateCurrentLog = (updater: (log: DailyLog) => DailyLog) => {
    setState((prev) => {
      const existing = prev.dailyLogs[selectedDate] ?? createEmptyDailyLog(selectedDate);
      return {
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [selectedDate]: updater(existing),
        },
      };
    });
  };

  const value: DashboardContextValue = {
    userId,
    state,
    selectedDate,
    setSelectedDate,
    currentLog,
    toggleTheme: () =>
      setState((prev) => ({
        ...prev,
        theme: prev.theme === 'dark' ? 'light' : 'dark',
      })),
    setTargetYear: (year) => {
      const clamped = Math.max(2020, Math.min(2100, Math.round(year)));
      setState((prev) => ({ ...prev, targetYear: clamped }));
    },
    toggleWorstDayMode: () =>
      updateCurrentLog((log) => ({ ...log, worstDayMode: !log.worstDayMode })),
    toggleRoutineItem: (id) =>
      updateCurrentLog((log) => ({
        ...log,
        completedRoutineIds: toggleInList(log.completedRoutineIds, id),
      })),
    addRoutineItem: (item) =>
      setState((prev) => {
        const next: RoutineItem = {
          ...item,
          id: `r-${Date.now()}`,
          order: prev.routineItems.length + 1,
        };
        return { ...prev, routineItems: [...prev.routineItems, next] };
      }),
    deleteRoutineItem: (id) =>
      setState((prev) => ({
        ...prev,
        routineItems: prev.routineItems.filter((r) => r.id !== id),
      })),
    toggleMicroItem: (id) =>
      updateCurrentLog((log) => ({
        ...log,
        completedMicroIds: toggleInList(log.completedMicroIds, id),
      })),
    addMicroItem: (label, detail) =>
      setState((prev) => {
        const next: MicroDayItem = {
          id: `m-${Date.now()}`,
          label,
          detail,
        };
        return { ...prev, worstDayChecklist: [...prev.worstDayChecklist, next] };
      }),
    deleteMicroItem: (id) =>
      setState((prev) => ({
        ...prev,
        worstDayChecklist: prev.worstDayChecklist.filter((m) => m.id !== id),
      })),
    toggleHairItem: (id) =>
      updateCurrentLog((log) => ({
        ...log,
        completedHairIds: toggleInList(log.completedHairIds, id),
      })),
    addHairItem: (item) =>
      setState((prev) => {
        const next: HairCareItem = { ...item, id: `h-${Date.now()}` };
        return { ...prev, hairCareItems: [...prev.hairCareItems, next] };
      }),
    deleteHairItem: (id) =>
      setState((prev) => ({
        ...prev,
        hairCareItems: prev.hairCareItems.filter((h) => h.id !== id),
      })),
    toggleBlockItem: (id) =>
      updateCurrentLog((log) => ({
        ...log,
        completedBlockIds: toggleInList(log.completedBlockIds, id),
      })),
    addProductivityBlock: (block) =>
      setState((prev) => {
        const next: ProductivityBlock = {
          ...block,
          id: `pb-${Date.now()}`,
          order: prev.productivityBlocks.length + 1,
        };
        return { ...prev, productivityBlocks: [...prev.productivityBlocks, next] };
      }),
    deleteProductivityBlock: (id) =>
      setState((prev) => ({
        ...prev,
        productivityBlocks: prev.productivityBlocks.filter((b) => b.id !== id),
      })),
    setMealStatus: (slotId, status) =>
      updateCurrentLog((log) => ({
        ...log,
        meals: {
          ...log.meals,
          [slotId]: {
            ...log.meals[slotId],
            status,
          },
        },
      })),
    setMealOption: (slotId, option) =>
      updateCurrentLog((log) => ({
        ...log,
        meals: {
          ...log.meals,
          [slotId]: {
            ...log.meals[slotId],
            selectedOption: option,
          },
        },
      })),
    addMealOption: (slotId, option) =>
      setState((prev) => ({
        ...prev,
        mealSlots: prev.mealSlots.map((slot) =>
          slot.id === slotId && !slot.options.includes(option)
            ? { ...slot, options: [...slot.options, option] }
            : slot
        ),
      })),
    deleteMealOption: (slotId, option) =>
      setState((prev) => ({
        ...prev,
        mealSlots: prev.mealSlots.map((slot) =>
          slot.id === slotId
            ? { ...slot, options: slot.options.filter((o) => o !== option) }
            : slot
        ),
      })),
    addGroceryItem: (item) =>
      setState((prev) => ({
        ...prev,
        groceryItems: [...prev.groceryItems, { ...item, id: `g-${Date.now()}` }],
      })),
    deleteGroceryItem: (id) =>
      setState((prev) => ({
        ...prev,
        groceryItems: prev.groceryItems.filter((g) => g.id !== id),
      })),
    adjustWater: (delta) =>
      updateCurrentLog((log) => ({
        ...log,
        waterGlasses: Math.max(0, Math.min(20, log.waterGlasses + delta)),
      })),
    toggleVitaminD: () =>
      updateCurrentLog((log) => ({ ...log, vitaminD: !log.vitaminD })),
    toggleKeystoneHabit: () =>
      updateCurrentLog((log) => ({ ...log, keystoneHabitDone: !log.keystoneHabitDone })),
    toggleSpeakingDrill: () =>
      updateCurrentLog((log) => ({ ...log, speakingDrillDone: !log.speakingDrillDone })),
    updateDailyText: (field, val) =>
      updateCurrentLog((log) => ({ ...log, [field]: val })),
    toggleGrocery: (id) =>
      setState((prev) => ({
        ...prev,
        groceryCheckedIds: toggleInList(prev.groceryCheckedIds, id),
      })),
    toggleProofTracker: (id) =>
      setState((prev) => ({
        ...prev,
        proofTrackerCompletedIds: toggleInList(prev.proofTrackerCompletedIds, id),
      })),
    addProofTrackerItem: (item) =>
      setState((prev) => ({
        ...prev,
        proofTrackerItems: [
          ...prev.proofTrackerItems,
          { ...item, id: `pt-${Date.now()}` },
        ],
      })),
    deleteProofTrackerItem: (id) =>
      setState((prev) => ({
        ...prev,
        proofTrackerItems: prev.proofTrackerItems.filter((p) => p.id !== id),
      })),
    updateVaultNote: (id, notes) =>
      setState((prev) => ({
        ...prev,
        vaultItems: prev.vaultItems.map((item) =>
          item.id === id ? { ...item, notes } : item
        ),
      })),
    updateGoalCard: (id, patch) =>
      setState((prev) => ({
        ...prev,
        goalCards: prev.goalCards.map((g) => (g.id === id ? { ...g, ...patch } : g)),
      })),
    updateQuarterRule: (id, failureRisk, ifThenRule) =>
      setState((prev) => ({
        ...prev,
        quarterPlans: prev.quarterPlans.map((q) =>
          q.id === id ? { ...q, failureRisk, ifThenRule } : q
        ),
      })),
    addIfThenRule: (scenario, action) =>
      setState((prev) => {
        const rule: GeneralIfThenRule = {
          id: `it-${Date.now()}`,
          scenario,
          action,
        };
        return {
          ...prev,
          customIfThenRules: [...prev.customIfThenRules, rule],
        };
      }),
    deleteIfThenRule: (id) =>
      setState((prev) => ({
        ...prev,
        customIfThenRules: prev.customIfThenRules.filter((r) => r.id !== id),
      })),
    setActiveMonthIndex: (idx) =>
      setState((prev) => ({ ...prev, activeMonthIndex: idx })),
    updateMonthlyOutcome: (monthIndex, outcome) =>
      setState((prev) => ({
        ...prev,
        monthlyHabits: prev.monthlyHabits.map((m) =>
          m.monthIndex === monthIndex ? { ...m, outcome } : m
        ),
      })),
    updateMonthlyHabit: (monthIndex, patch) =>
      setState((prev) => ({
        ...prev,
        monthlyHabits: prev.monthlyHabits.map((m) =>
          m.monthIndex === monthIndex ? { ...m, ...patch } : m
        ),
      })),
    saveWeeklyReview: (review) =>
      setState((prev) => ({
        ...prev,
        weeklyReviews: {
          ...prev.weeklyReviews,
          [review.weekStartISO]: review,
        },
      })),
    clearUserCache: () => {
      cacheManager.invalidate(`five_chrono_data_v2_${userId}`);
      setState(localStorageAdapter.load(userId));
    },
    exportData: () => localStorageAdapter.exportJSON(state),
    importData: (rawJSON) => {
      const parsed = localStorageAdapter.parseImportJSON(rawJSON);
      setState(parsed);
    },
    resetAllData: () => {
      setState(createDefaultState());
      setSelectedDate(getLocalDateISO());
    },
  };

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard(): DashboardContextValue {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error('useDashboard must be used within DashboardProvider');
  }
  return ctx;
}
