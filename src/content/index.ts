import type { Chapter, Generator, Question, SubjectId, SubjectMeta } from '@/engine/types';
import { makeRng } from '@/engine/rng';
import phy01 from './physics/phy01';
import phy02 from './physics/phy02';
import phy03 from './physics/phy03';
import phy04 from './physics/phy04';
import phy05 from './physics/phy05';
import phy06 from './physics/phy06';
import phy07 from './physics/phy07';
import phy08 from './physics/phy08';
import phy09 from './physics/phy09';
import phy10 from './physics/phy10';
import phy11 from './physics/phy11';
import phy12 from './physics/phy12';
import phy13 from './physics/phy13';
import phy14 from './physics/phy14';
import mat01 from './math/mat01';
import mat02 from './math/mat02';
import mat03 from './math/mat03';
import mat04 from './math/mat04';
import mat05 from './math/mat05';
import mat06 from './math/mat06';
import mat07 from './math/mat07';
import mat08 from './math/mat08';
import mat09 from './math/mat09';
import cs01 from './cs/cs01';
import cs02 from './cs/cs02';
import cs03 from './cs/cs03';
import cs04 from './cs/cs04';
import cs05 from './cs/cs05';
import cs06 from './cs/cs06';
import cs07 from './cs/cs07';
import cs08 from './cs/cs08';

// Chapters are registered here. Adding a new chapter/subject = add a file + one line.
export const CHAPTERS: Chapter[] = [phy01, phy02, phy03, phy04, phy05, phy06, phy07, phy08, phy09, phy10, phy11, phy12, phy13, phy14, mat01, mat02, mat03, mat04, mat05, mat06, mat07, mat08, mat09, cs01, cs02, cs03, cs04, cs05, cs06, cs07, cs08];

export const SUBJECTS: SubjectMeta[] = [
  { id: 'physics', name: 'Physics', short: 'PHY', tagline: 'See the invisible forces. Break the laws — in simulation.', icon: '⚛️', hue: 'phy', world: 'The Quantum Lab' },
  { id: 'math', name: 'Mathematics', short: 'MAT', tagline: 'Solve, plot, prove. Every equation is a puzzle.', icon: '∑', hue: 'mat', world: 'The Arcane Library' },
  { id: 'cs', name: 'Computer Science', short: 'CS', tagline: 'Think in logic. Build, debug and ship.', icon: '💻', hue: 'cs', world: 'The Terminal City' },
];
export const subjectMeta = (id: SubjectId) => SUBJECTS.find((s) => s.id === id)!;
export const chaptersOf = (s: SubjectId) => CHAPTERS.filter((c) => c.subject === s).sort((a, b) => a.num - b.num);
export const getChapter = (id: string) => CHAPTERS.find((c) => c.id === id);

const GEN_SEP = '~';
/** Resolve a question id (static `phy-01-q3` or generated `phy-01-g2~12345`) to a concrete Question. */
export function resolveQuestion(id: string): { q: Question; chapter: Chapter } | undefined {
  const [base, seed] = id.split(GEN_SEP);
  const chId = base.split('-').slice(0, 2).join('-');
  const ch = getChapter(chId);
  if (!ch) return undefined;
  if (seed !== undefined) {
    const g = ch.generators.find((x) => x.id === base);
    if (!g) return undefined;
    return { q: { ...g.make(makeRng(Number(seed))), id } as Question, chapter: ch };
  }
  const q = ch.questions.find((x) => x.id === base);
  return q ? { q, chapter: ch } : undefined;
}

export function instantiate(g: Generator, seed: number): Question {
  return { ...g.make(makeRng(seed)), id: `${g.id}${GEN_SEP}${seed}` } as Question;
}

/** All questions available in a chapter at a difficulty: static ones plus a fresh instance of each matching generator. */
export function chapterPool(ch: Chapter, seedBase: number, diff?: number): Question[] {
  const build = (d?: number) => {
    const out: Question[] = ch.questions.filter((q) => !d || q.diff === d);
    ch.generators.filter((g) => !d || g.diff === d).forEach((g, i) => out.push(instantiate(g, seedBase + i * 7919)));
    return out;
  };
  const out = build(diff);
  if (out.length || !diff) return out;
  // Fall back to the nearest difficulty that has content.
  for (const d of [diff - 1, diff + 1, diff - 2, diff + 2]) { const o = build(d); if (o.length) return o; }
  return build();
}
export const totalQuestions = (ch: Chapter) => ch.questions.length + ch.generators.length;
