import type { Chapter, Question, SubjectId } from '@/engine/types';
import { CHAPTERS, chaptersOf, chapterPool, resolveQuestion } from '@/content';
import { makeRng, hashString, dayKey } from '@/engine/rng';
import { pickAdaptive, mkey, type MasteryMap } from '@/engine/mastery';

/** Level pools: all questions at the level's difficulty (static + generated). Borrows neighbours if too few. */
export function buildLevel(ch: Chapter, level: number, seed: number, n = 6): Question[] {
  const rng = makeRng(seed);
  let pool = chapterPool(ch, seed, level);
  for (const d of [level - 1, level + 1, level - 2, level + 2]) { if (pool.length >= n) break; if (d >= 1 && d <= 4) pool = pool.concat(chapterPool(ch, seed + d, d).filter((q) => !pool.some((x) => x.id === q.id))); }
  return rng.shuffle(pool).slice(0, n);
}

/** Boss: stratified across difficulties 1..4 to test the whole chapter. */
export function buildBoss(ch: Chapter, seed: number, n = 10): Question[] {
  const rng = makeRng(seed);
  const want = [2, 3, 3, 2];
  const out: Question[] = [];
  const used = new Set<string>();
  const concepts = new Map<string, number>();
  [1, 2, 3, 4].forEach((d, i) => {
    const pool = rng.shuffle(chapterPool(ch, seed + d, d));
    // prefer concepts not yet represented for coverage
    pool.sort((a, b) => (concepts.get(a.concept) ?? 0) - (concepts.get(b.concept) ?? 0));
    for (const q of pool) { if (out.filter((x) => x.diff === d).length >= want[i]) break; if (used.has(q.id)) continue; out.push(q); used.add(q.id); concepts.set(q.concept, (concepts.get(q.concept) ?? 0) + 1); }
  });
  const all = rng.shuffle(chapterPool(ch, seed + 9).filter((q) => !used.has(q.id)));
  while (out.length < n && all.length) out.push(all.pop()!);
  return out.sort((a, b) => a.diff - b.diff).slice(0, n);
}

export function buildPractice(chs: Chapter[], mastery: MasteryMap, seed: number, n = 10, concept?: string, recent: Set<string> = new Set()): Question[] {
  const rng = makeRng(seed);
  const cands = chs.flatMap((c) => chapterPool(c, seed).filter((q) => !concept || q.concept === concept).map((q) => ({ q, chapter: c.id })));
  return pickAdaptive(cands, mastery, rng, n, recent).map((c) => c.q).sort((a, b) => a.diff - b.diff);
}

export function buildExam(chs: Chapter[], seed: number, n: number): Question[] {
  const rng = makeRng(seed);
  const pool = chs.flatMap((c) => chapterPool(c, seed));
  // FBISE style: mostly objective + a few computed/structured items. Weight difficulties 1-3.
  const weighted = rng.shuffle(pool);
  const out: Question[] = [];
  const quota: Record<number, number> = { 1: Math.ceil(n * 0.25), 2: Math.ceil(n * 0.4), 3: Math.ceil(n * 0.25), 4: Math.max(1, Math.floor(n * 0.1)) };
  for (const d of [1, 2, 3, 4]) { for (const q of weighted) { if (out.filter((x) => x.diff === d).length >= quota[d] || out.length >= n) break; if (q.diff === d && !out.includes(q)) out.push(q); } }
  for (const q of weighted) { if (out.length >= n) break; if (!out.includes(q)) out.push(q); }
  return out.slice(0, n);
}

export function buildDaily(seed?: number): Question[] {
  const key = seed ?? hashString(dayKey());
  const rng = makeRng(key);
  const out: Question[] = [];
  (['physics', 'math', 'cs'] as SubjectId[]).forEach((s, i) => {
    const pool = chaptersOf(s).flatMap((c) => chapterPool(c, key + i).filter((q) => q.diff >= 2));
    out.push(...rng.shuffle(pool).slice(0, 2));
  });
  return rng.shuffle(out);
}

export function buildRevision(wrong: Record<string, { qid: string; at: number }>, n = 10): Question[] {
  return Object.values(wrong).sort((a, b) => a.at - b.at).map((w) => resolveQuestion(w.qid)?.q).filter(Boolean).slice(0, n) as Question[];
}

/** Weakness training: lowest-mastery concepts among those the student has attempted (or all if new). */
export function buildWeakness(mastery: MasteryMap, seed: number, subject?: SubjectId, n = 10): { qs: Question[]; focus: { ch: string; concept: string; m: number }[] } {
  const rng = makeRng(seed);
  const chs = CHAPTERS.filter((c) => !subject || c.subject === subject);
  const rows = chs.flatMap((c) => c.concepts.map((k) => ({ ch: c.id, concept: k.id, m: mastery[mkey(c.id, k.id)] }))).filter((r) => r.m && r.m.n > 0);
  rows.sort((a, b) => a.m!.m - b.m!.m);
  const focus = rows.slice(0, 4).map((r) => ({ ch: r.ch, concept: r.concept, m: r.m!.m }));
  const qs: Question[] = [];
  for (const f of focus) {
    const ch = CHAPTERS.find((c) => c.id === f.ch)!;
    const pool = rng.shuffle(chapterPool(ch, seed).filter((q) => q.concept === f.concept));
    // start easier than the learner's level
    pool.sort((a, b) => a.diff - b.diff);
    qs.push(...pool.slice(0, Math.ceil(n / Math.max(1, focus.length))));
  }
  return { qs: qs.slice(0, n), focus };
}

export function chapterConceptIds(ch: Chapter) { return ch.concepts.map((c) => c.id); }
