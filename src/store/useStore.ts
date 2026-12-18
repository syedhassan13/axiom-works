'use client';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Difficulty, SubjectId } from '@/engine/types';
import { updateMastery, mkey, type MasteryMap } from '@/engine/mastery';
import { levelFromXP, coinsFor } from '@/engine/scoring';
import { dayKey } from '@/engine/rng';

export interface HistoryEntry { t: number; qid: string; ch: string; concept: string; ok: boolean; diff: Difficulty; subject: SubjectId; mode: string; hints: number }
export interface ChapterProgress {
  stars: Record<string, number>; // 'L1'..'L4','boss','exam' => 0..3
  learned: string[]; // concept ids read
  plays: number;
  lastPlayed: number;
  bestExam?: number; // percent
  simsUsed: string[];
}
export interface SessionResult { mode: string; ch: string; correct: number; total: number; xp: number; stars: number; at: number }

export interface Cosmetic { id: string; name: string; kind: 'avatar' | 'theme' | 'frame'; price: number; value: string }

export interface State {
  hydrated: boolean;
  profile: { name: string; avatar: string; created: number } | null;
  settings: { sound: boolean; theme: 'dark' | 'light'; reduceMotion: boolean; bigText: boolean };
  xp: number;
  coins: number;
  streak: { count: number; best: number; last: string; freezes: number };
  progress: Record<string, ChapterProgress>;
  mastery: MasteryMap;
  history: HistoryEntry[];
  wrong: Record<string, { qid: string; ch: string; concept: string; at: number; times: number }>; // keyed by qid
  achievements: Record<string, number>;
  missions: Record<string, { stars: number; best: number; plays: number; done: number; notes?: string }>; // game missions keyed 'game:mission'
  daily: Record<string, { done: boolean; score: number }>;
  results: SessionResult[];
  inventory: string[];
  equipped: { avatar?: string; theme?: string; frame?: string };
  records: { bestStreakAnswers: number; bestSessionXP: number; fastestBoss?: number };
  stats: Record<SubjectId, { answered: number; correct: number }>;

  setProfile: (name: string, avatar: string) => void;
  setSetting: <K extends keyof State['settings']>(k: K, v: State['settings'][K]) => void;
  recordAnswer: (e: Omit<HistoryEntry, 't'>, quality: number, xp: number) => void;
  addXP: (xp: number) => void;
  completeMission: (key: string, stars: number, xp: number, score?: number) => { firstTime: boolean; xpGained: number };
  finishSession: (r: SessionResult, progressKey?: string) => void;
  markLearned: (ch: string, concept: string) => void;
  markSim: (ch: string, sim: string) => void;
  touchStreak: () => void;
  unlock: (id: string) => boolean;
  clearWrong: (qid: string) => void;
  completeDaily: (score: number) => void;
  buy: (c: Cosmetic) => boolean;
  equip: (kind: Cosmetic['kind'], id?: string) => void;
  resetAll: () => void;
  importData: (json: string) => boolean;
}

const emptyStats = (): State['stats'] => ({ physics: { answered: 0, correct: 0 }, math: { answered: 0, correct: 0 }, cs: { answered: 0, correct: 0 } });
const initial = () => ({
  profile: null, settings: { sound: true, theme: 'light' as const, reduceMotion: false, bigText: false }, xp: 0, coins: 0,
  streak: { count: 0, best: 0, last: '', freezes: 1 }, progress: {}, mastery: {}, history: [], wrong: {}, achievements: {}, missions: {}, daily: {}, results: [],
  inventory: [], equipped: {}, records: { bestStreakAnswers: 0, bestSessionXP: 0 }, stats: emptyStats(),
});

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      hydrated: false,
      ...initial(),
      setProfile: (name, avatar) => set({ profile: { name, avatar, created: Date.now() } }),
      setSetting: (k, v) => set((s) => ({ settings: { ...s.settings, [k]: v } })),
      addXP: (xp) => set((s) => ({ xp: s.xp + xp, coins: s.coins + coinsFor(xp) })),
      completeMission: (key, stars, xp, score = 0) => {
        const cur = get().missions[key]; const firstTime = !cur;
        // replay pays only the improvement in stars (plus a small practice reward) so grinding is pointless but replay is never punished
        const gain = firstTime ? xp : Math.max(0, stars - cur.stars) * Math.round(xp / 3) + 2;
        set((s) => ({
          xp: s.xp + gain, coins: s.coins + coinsFor(gain),
          missions: { ...s.missions, [key]: { stars: Math.max(stars, cur?.stars ?? 0), best: Math.max(score, cur?.best ?? 0), plays: (cur?.plays ?? 0) + 1, done: Date.now() } },
        }));
        return { firstTime, xpGained: gain };
      },
      recordAnswer: (e, quality, xp) =>
        set((s) => {
          const key = mkey(e.ch, e.concept);
          const mastery = { ...s.mastery, [key]: updateMastery(s.mastery[key], quality, e.diff) };
          const history = [...s.history, { ...e, t: Date.now() }].slice(-1500);
          const wrong = { ...s.wrong };
          if (!e.ok) wrong[e.qid] = { qid: e.qid, ch: e.ch, concept: e.concept, at: Date.now(), times: (wrong[e.qid]?.times ?? 0) + 1 };
          const st = { ...s.stats, [e.subject]: { answered: s.stats[e.subject].answered + 1, correct: s.stats[e.subject].correct + (e.ok ? 1 : 0) } };
          return { mastery, history, wrong, stats: st, xp: s.xp + xp, coins: s.coins + coinsFor(xp) };
        }),
      finishSession: (r, pk) =>
        set((s) => {
          const cur = s.progress[r.ch] ?? { stars: {}, learned: [], plays: 0, lastPlayed: 0, simsUsed: [] };
          const stars = { ...cur.stars };
          if (pk) stars[pk] = Math.max(stars[pk] ?? 0, r.stars);
          const best = r.mode === 'exam' ? Math.max(cur.bestExam ?? 0, Math.round((r.correct / Math.max(1, r.total)) * 100)) : cur.bestExam;
          return {
            progress: { ...s.progress, [r.ch]: { ...cur, stars, plays: cur.plays + 1, lastPlayed: Date.now(), bestExam: best } },
            results: [...s.results, r].slice(-300),
            records: { ...s.records, bestSessionXP: Math.max(s.records.bestSessionXP, r.xp) },
          };
        }),
      markLearned: (ch, concept) =>
        set((s) => {
          const cur = s.progress[ch] ?? { stars: {}, learned: [], plays: 0, lastPlayed: 0, simsUsed: [] };
          if (cur.learned.includes(concept)) return {};
          return { progress: { ...s.progress, [ch]: { ...cur, learned: [...cur.learned, concept], lastPlayed: Date.now() } }, xp: s.xp + 5, coins: s.coins + 1 };
        }),
      markSim: (ch, sim) =>
        set((s) => {
          const cur = s.progress[ch] ?? { stars: {}, learned: [], plays: 0, lastPlayed: 0, simsUsed: [] };
          if (cur.simsUsed.includes(sim)) return {};
          return { progress: { ...s.progress, [ch]: { ...cur, simsUsed: [...cur.simsUsed, sim], lastPlayed: Date.now() } }, xp: s.xp + 8, coins: s.coins + 2 };
        }),
      touchStreak: () =>
        set((s) => {
          const today = dayKey();
          if (s.streak.last === today) return {};
          const y = new Date(); y.setDate(y.getDate() - 1);
          const yk = dayKey(y);
          let count = 1; let freezes = s.streak.freezes;
          if (s.streak.last === yk) count = s.streak.count + 1;
          else if (s.streak.last) {
            const gap = Math.round((new Date(today).getTime() - new Date(s.streak.last).getTime()) / 864e5);
            if (gap === 2 && freezes > 0) { count = s.streak.count + 1; freezes -= 1; } // a streak freeze covers one missed day
          }
          return { streak: { count, best: Math.max(s.streak.best, count), last: today, freezes: count % 7 === 0 ? Math.min(2, freezes + 1) : freezes } };
        }),
      unlock: (id) => {
        if (get().achievements[id]) return false;
        set((s) => ({ achievements: { ...s.achievements, [id]: Date.now() }, xp: s.xp + 25, coins: s.coins + 10 }));
        return true;
      },
      clearWrong: (qid) => set((s) => { const w = { ...s.wrong }; delete w[qid]; return { wrong: w }; }),
      completeDaily: (score) => set((s) => ({ daily: { ...s.daily, [dayKey()]: { done: true, score } } })),
      buy: (c) => {
        const s = get();
        if (s.inventory.includes(c.id) || s.coins < c.price) return false;
        set({ coins: s.coins - c.price, inventory: [...s.inventory, c.id] });
        return true;
      },
      equip: (kind, id) => set((s) => ({ equipped: { ...s.equipped, [kind]: id } })),
      resetAll: () => set({ ...initial() }),
      importData: (json) => {
        try { const d = JSON.parse(json); if (typeof d !== 'object' || !('xp' in d)) return false; set({ ...initial(), ...d, hydrated: true }); return true; } catch { return false; }
      },
    }),
    {
      name: 'axiom-quest-v1',
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => Object.fromEntries(Object.entries(s).filter(([, v]) => typeof v !== 'function' && true)) as any,
      onRehydrateStorage: () => (state) => { if (state) state.hydrated = true; useStore.setState({ hydrated: true }); },
    },
  ),
);

export const useLevel = () => levelFromXP(useStore((s) => s.xp));
