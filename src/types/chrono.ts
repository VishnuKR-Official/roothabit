export type RouteId =
  | 'today'
  | 'routine'
  | 'diet'
  | 'hair'
  | 'productivity'
  | 'chrono'
  | 'analytics'
  | 'admin';

export type RoutineGroup = 'morning' | 'work' | 'evening' | 'night';

export interface RoutineItem {
  id: string;
  order: number;
  timeLabel?: string;
  title: string;
  group: RoutineGroup;
  microVersion: string;
  note?: string;
  isNonNegotiable?: boolean;
}

export interface MealSlot {
  id: 'breakfast' | 'lunch' | 'tea' | 'dinner';
  label: string;
  timeLabel: string;
  goal: string;
  whyItFits: string;
  options: string[];
}

export interface GroceryItem {
  id: string;
  name: string;
  category: 'bulk' | 'greens';
  note: string;
}

export type HairFrequency = 'daily' | '2-3x-week' | 'weekly' | 'remedy';

export interface HairCareItem {
  id: string;
  title: string;
  frequency: HairFrequency;
  frequencyLabel: string;
  note?: string;
}

export interface ProductivityBlock {
  id: string;
  order: number;
  title: string;
  durationMinutes: number;
  stackAndOutput: string;
  deliverable: string;
}

export interface ProofTrackerItem {
  id: string;
  title: string;
  category: 'stack' | 'projects' | 'community' | 'content';
  targetNote?: string;
}

export interface VaultItem {
  id: string;
  code: string;
  label: string;
  purpose: string;
  urlHint: string;
  notes: string;
}

export type Difficulty = 'Easy' | 'Hard' | 'Impossible';

export interface GoalCard {
  id: string;
  number: string;
  title: string;
  what: string;
  difficulty: Difficulty;
  why: string;
  feeling: string;
}

export interface QuarterPlan {
  id: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  label: string;
  theme: string;
  failureRisk: string;
  ifThenRule: string;
  targets: string[];
}

export interface GeneralIfThenRule {
  id: string;
  scenario: string;
  action: string;
}

export type MonthlyOutcome = 'Pending' | 'Keep' | 'Adjust' | 'Replace';

export interface MonthlyHabit {
  monthIndex: number; // 0 = Jan, 11 = Dec
  monthName: string;
  habit: string;
  trigger: string;
  minimum: string;
  reward: string;
  outcome: MonthlyOutcome;
}

export interface WeeklyScheduleDay {
  dayIndex: number; // 0 = Sun, 1 = Mon ... 6 = Sat
  dayShort: string;
  dayName: string;
  focus: string;
}

export interface WeeklyScoreValues {
  coding: number;
  practical: number;
  dsa: number;
  communication: number;
  health: number;
}

export interface WeeklyReview {
  weekStartISO: string;
  committed: string;
  missedTwice: string;
  adjustments: string;
  scores: WeeklyScoreValues;
  savedAt: string;
}

export type MealStatus = 'pending' | 'on-plan' | 'swapped';

export interface DailyMealLog {
  status: MealStatus;
  selectedOption: string;
}

export interface MicroDayItem {
  id: string;
  label: string;
  detail: string;
}

export interface DailyLog {
  dateISO: string;
  worstDayMode: boolean;
  completedRoutineIds: string[];
  completedMicroIds: string[];
  completedHairIds: string[];
  completedBlockIds: string[];
  meals: Record<MealSlot['id'], DailyMealLog>;
  waterGlasses: number;
  vitaminD: boolean;
  keystoneHabitDone: boolean;
  speakingDrillDone: boolean;
  dailyWin: string;
  dailyAdjustment: string;
  learningNote: string;
}

export interface DashboardState {
  version: number;
  theme: 'dark' | 'light';
  targetYear: number;
  activeMonthIndex: number; // 0..11
  dailyLogs: Record<string, DailyLog>;
  routineItems: RoutineItem[];
  mealSlots: MealSlot[];
  groceryItems: GroceryItem[];
  hairCareItems: HairCareItem[];
  productivityBlocks: ProductivityBlock[];
  proofTrackerItems: ProofTrackerItem[];
  groceryCheckedIds: string[];
  proofTrackerCompletedIds: string[];
  vaultItems: VaultItem[];
  goalCards: GoalCard[];
  quarterPlans: QuarterPlan[];
  monthlyHabits: MonthlyHabit[];
  weeklyReviews: Record<string, WeeklyReview>;
  customIfThenRules: GeneralIfThenRule[];
  worstDayChecklist: MicroDayItem[];
}
