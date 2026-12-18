import type { Difficulty } from './types';

/** Scoring philosophy: reward understanding (accuracy, first-try success, few hints), consistency (streak bonus)
 *  and improvement. Speed is never rewarded in learning modes; mistakes are never punished with XP loss. */
export const BASE_XP: Record<Difficulty, number> = { 1: 10, 2: 15, 3: 22, 4: 32 };

export interface AttemptInfo { diff: Difficulty; score: number; hints: number; attempts: number; streak: number }

export function hintFactor(hints: number): number { return Math.max(0.4, 1 - 0.2 * hints); }
export function attemptFactor(attempts: number): number { return attempts <= 1 ? 1 : attempts === 2 ? 0.6 : 0.3; }

/** XP for one question. Wrong answers still earn small "effort XP" so students are never zeroed out. */
export function questionXP(a: AttemptInfo): number {
  const base = BASE_XP[a.diff];
  if (a.score <= 0) return Math.min(3, 1 + a.diff);
  const consistency = 1 + Math.min(0.3, 0.1 * Math.max(0, a.streak - 1));
  return Math.round(base * a.score * hintFactor(a.hints) * attemptFactor(a.attempts) * consistency);
}

/** Quality of a single answer in [0,1] used for stars and mastery. */
export function answerQuality(score: number, hints: number, attempts: number): number {
  return Math.max(0, Math.min(1, score * (1 - 0.12 * hints) * (attempts <= 1 ? 1 : attempts === 2 ? 0.7 : 0.4)));
}

export function starsFor(qualities: number[]): 0 | 1 | 2 | 3 {
  if (!qualities.length) return 0;
  const acc = qualities.reduce((s, x) => s + x, 0) / qualities.length;
  return acc >= 0.88 ? 3 : acc >= 0.68 ? 2 : acc >= 0.45 ? 1 : 0;
}

export const xpForLevel = (level: number) => 50 * level * (level - 1);
export function levelFromXP(xp: number): { level: number; into: number; need: number; pct: number } {
  const level = Math.max(1, Math.floor((1 + Math.sqrt(1 + (4 * xp) / 50)) / 2));
  const lo = xpForLevel(level), hi = xpForLevel(level + 1);
  return { level, into: xp - lo, need: hi - lo, pct: (xp - lo) / (hi - lo) };
}
export const RANKS = ['Novice', 'Apprentice', 'Explorer', 'Scholar', 'Adept', 'Expert', 'Master', 'Grandmaster', 'Legend'];
export function rankFor(level: number): string { return RANKS[Math.min(RANKS.length - 1, Math.floor((level - 1) / 3))]; }
export const coinsFor = (xp: number) => Math.floor(xp / 5);
