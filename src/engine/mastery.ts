import type { Difficulty, Question, Rng } from './types';

export interface ConceptStat { m: number; n: number; correct: number; last: number }
export type MasteryMap = Record<string, ConceptStat>; // key = `${chapterId}:${conceptId}`

export const mkey = (chapter: string, concept: string) => `${chapter}:${concept}`;

/** Concept-level mastery update (exponential moving average, weighted by difficulty).
 *  Easy mistakes cost more than hard mistakes; hard successes gain more than easy ones. */
export function updateMastery(prev: ConceptStat | undefined, quality: number, diff: Difficulty, now = Date.now()): ConceptStat {
  const p = prev ?? { m: 0.15, n: 0, correct: 0, last: 0 };
  const success = quality >= 0.5;
  const w = success ? 0.14 + 0.05 * diff : 0.34 - 0.05 * diff;
  const target = success ? Math.max(quality, 0.75) : quality * 0.4;
  const m = Math.max(0, Math.min(1, p.m + w * (target - p.m) * (success ? 1.2 : 1)));
  return { m, n: p.n + 1, correct: p.correct + (success ? 1 : 0), last: now };
}

export type MasteryLevel = 'new' | 'learning' | 'practising' | 'proficient' | 'mastered';
export function masteryLevel(s?: ConceptStat): MasteryLevel {
  if (!s || s.n === 0) return 'new';
  if (s.m >= 0.85 && s.n >= 4) return 'mastered';
  if (s.m >= 0.65) return 'proficient';
  if (s.m >= 0.4) return 'practising';
  return 'learning';
}
export const MASTERY_LABEL: Record<MasteryLevel, string> = { new: 'Not started', learning: 'Learning', practising: 'Practising', proficient: 'Proficient', mastered: 'Mastered' };

/** Difficulty to serve for a concept given current mastery: adaptive up/down. */
export function suggestedDifficulty(s?: ConceptStat): Difficulty {
  if (!s || s.n === 0) return 1;
  if (s.m < 0.35) return 1;
  if (s.m < 0.6) return 2;
  if (s.m < 0.8) return 3;
  return 4;
}

export interface Candidate { q: Question; chapter: string }

/** Weighted adaptive selection: weaker concepts and difficulty near the suggested level are favoured. */
export function pickAdaptive(pool: Candidate[], mastery: MasteryMap, rng: Rng, n: number, recent: Set<string> = new Set()): Candidate[] {
  const chosen: Candidate[] = [];
  const left = [...pool];
  while (chosen.length < n && left.length) {
    const weights = left.map((c) => {
      const st = mastery[mkey(c.chapter, c.q.concept)];
      const want = suggestedDifficulty(st);
      const dd = Math.abs(want - c.q.diff);
      const weak = 1.2 - (st?.m ?? 0.15);
      const fresh = recent.has(c.q.id) ? 0.25 : 1;
      return Math.max(0.02, (dd === 0 ? 1 : dd === 1 ? 0.5 : 0.15) * weak * fresh);
    });
    const total = weights.reduce((s, x) => s + x, 0);
    let r = rng.next() * total;
    let idx = 0;
    for (; idx < weights.length - 1; idx++) { r -= weights[idx]; if (r <= 0) break; }
    chosen.push(left[idx]);
    left.splice(idx, 1);
  }
  return chosen;
}

/** Chapter mastery in [0,1]: mean concept mastery, counting unseen concepts as 0. */
export function chapterMastery(chapter: string, conceptIds: string[], mastery: MasteryMap): number {
  if (!conceptIds.length) return 0;
  const sum = conceptIds.reduce((s, c) => s + (mastery[mkey(chapter, c)]?.m ?? 0), 0);
  return sum / conceptIds.length;
}
