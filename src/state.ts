// Salima's progress state. In this standalone deployable version it is stored
// locally in the browser (localStorage, one versioned JSON document) with
// export/import — there is no backend. Content lives in content.ts with
// stable IDs, so future ILES modules can be added without losing any of this.

import type { Accent } from "./content";

export interface ErrorEntry {
  qid: string;
  prompt: string;
  chosen: string;
  correct: string;
  explain: string;
  skill: string;
  at: string;
}

export interface ExamRecord {
  id: string;
  level: string;
  kind: "level" | "mini";
  score: number;
  total: number;
  at: string;
  durationSec: number;
}

export interface Certificate {
  level: string;
  score: number;
  total: number;
  date: string;
  certId: string;
}

export interface Note {
  id: string;
  title: string;
  body: string;
  at: string;
}

export interface SrsEntry {
  due: number; // epoch ms
  intervalDays: number;
  reps: number;
  mastered: boolean;
}

export interface ProgressState {
  version: number;
  xp: number;
  completed: Record<string, { score?: number; total?: number; at: string }>;
  unlockedIndex: number; // highest unlocked level index in LEVELS
  currentLevel: string;
  placementDone: boolean;
  placementLevel: string | null;
  accent: Accent;
  theme: "auto" | "light" | "dark";
  avatar: string;
  focusMode: boolean;
  dailyGoalXp: number;
  srs: Record<string, SrsEntry>;
  errors: ErrorEntry[];
  favorites: string[];
  notes: Note[];
  examHistory: ExamRecord[];
  certificates: Certificate[];
  activity: Record<string, number>; // yyyy-mm-dd -> xp earned
  recent: { label: string; at: string }[];
  writingDrafts: Record<string, string>;
  examDraft: { level: string; answers: Record<string, number>; startedAt: number } | null;
}

export const STATE_VERSION = 1;

export function defaultState(): ProgressState {
  return {
    version: STATE_VERSION,
    xp: 0,
    completed: {},
    unlockedIndex: 0,
    currentLevel: "A1",
    placementDone: false,
    placementLevel: null,
    accent: "en-GB",
    theme: "auto",
    avatar: "rose",
    focusMode: false,
    dailyGoalXp: 50,
    srs: {},
    errors: [],
    favorites: [],
    notes: [],
    examHistory: [],
    certificates: [],
    activity: {},
    recent: [],
    writingDrafts: {},
    examDraft: null,
  };
}

export function parseState(raw: string | null | undefined): ProgressState {
  const base = defaultState();
  if (!raw) return base;
  try {
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    if (typeof parsed !== "object" || parsed === null) return base;
    return { ...base, ...parsed, version: STATE_VERSION };
  } catch {
    return base;
  }
}

export function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function computeStreak(activity: Record<string, number>): number {
  let streak = 0;
  const d = new Date();
  // Today counts if active; otherwise start from yesterday so the streak
  // is not shown as broken before she has had a chance to study today.
  if (!activity[todayKey(d)]) d.setDate(d.getDate() - 1);
  while (activity[todayKey(d)]) {
    streak += 1;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}
