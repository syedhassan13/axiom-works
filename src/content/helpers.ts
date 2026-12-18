import type { Chapter, Difficulty, Generator, Question, Rng, StepDef, CodeTest, Visual } from '@/engine/types';

type DistOmit<T, K extends keyof any> = T extends any ? Omit<T, K> : never;
export type Q = DistOmit<Question, 'id'>;
type Common = { hints?: string[]; mis?: string; visual?: Visual; ref?: string; src?: string };
const common = (o?: Common) => ({ hints: o?.hints, misconception: o?.mis, visual: o?.visual, ref: o?.ref, source: o?.src });
type D = Difficulty;

export const mcq = (concept: string, diff: D, prompt: string, options: string[], answer: number, explain: string, o?: Common): Q =>
  ({ type: 'mcq', concept, diff, prompt, options, answer, explain, ...common(o) });
export const multi = (concept: string, diff: D, prompt: string, options: string[], answers: number[], explain: string, o?: Common): Q =>
  ({ type: 'multi', concept, diff, prompt, options, answers, explain, ...common(o) });
export const tf = (concept: string, diff: D, prompt: string, answer: boolean, explain: string, o?: Common): Q =>
  ({ type: 'tf', concept, diff, prompt, answer, explain, ...common(o) });
export const fill = (concept: string, diff: D, prompt: string, answers: (string | string[])[], explain: string, o?: Common & { bank?: string[] }): Q =>
  ({ type: 'fill', concept, diff, prompt, answers: answers.map((a) => (Array.isArray(a) ? a : [a])), bank: o?.bank, explain, ...common(o) });
export const num = (concept: string, diff: D, prompt: string, answer: number, unit: string | undefined, explain: string, o?: Common & { tol?: number; abs?: number }): Q =>
  ({ type: 'num', concept, diff, prompt, answer, unit, tol: o?.tol, abs: o?.abs, explain, ...common(o) });
export const expr = (concept: string, diff: D, prompt: string, answer: string, explain: string, o?: Common & { vars?: string[]; ph?: string }): Q =>
  ({ type: 'expr', concept, diff, prompt, answer, vars: o?.vars, placeholder: o?.ph, explain, ...common(o) });
export const set = (concept: string, diff: D, prompt: string, answers: number[], explain: string, o?: Common & { ph?: string }): Q =>
  ({ type: 'set', concept, diff, prompt, answers, placeholder: o?.ph, explain, ...common(o) });
export const matrix = (concept: string, diff: D, prompt: string, answer: number[][], explain: string, o?: Common): Q =>
  ({ type: 'matrix', concept, diff, prompt, answer, explain, ...common(o) });
export const order = (concept: string, diff: D, prompt: string, items: string[], explain: string, o?: Common): Q =>
  ({ type: 'order', concept, diff, prompt, items, explain, ...common(o) });
export const match = (concept: string, diff: D, prompt: string, pairs: [string, string][], explain: string, o?: Common): Q =>
  ({ type: 'match', concept, diff, prompt, pairs, explain, ...common(o) });
export const sort = (concept: string, diff: D, prompt: string, bins: string[], items: [string, number][], explain: string, o?: Common): Q =>
  ({ type: 'sort', concept, diff, prompt, bins, items: items.map(([t, bin]) => ({ t, bin })), explain, ...common(o) });
export const build = (concept: string, diff: D, prompt: string, tokens: string[], answer: string[] | string[][], explain: string, o?: Common & { extra?: string[] }): Q =>
  ({ type: 'build', concept, diff, prompt, tokens, answer: Array.isArray(answer[0]) ? (answer as string[][]) : [answer as string[]], extra: o?.extra, explain, ...common(o) });
export const steps = (concept: string, diff: D, prompt: string, st: StepDef[], explain: string, o?: Common): Q =>
  ({ type: 'steps', concept, diff, prompt, steps: st, explain, ...common(o) });
export const predict = (concept: string, diff: D, prompt: string, code: string, answer: string, explain: string, o?: Common & { inputs?: string[] }): Q =>
  ({ type: 'predict', concept, diff, prompt, code, answer, inputs: o?.inputs, explain, ...common(o) });
export const code = (concept: string, diff: D, prompt: string, starter: string, tests: CodeTest[], solution: string, explain: string, o?: Common & { fn?: string }): Q =>
  ({ type: 'code', concept, diff, prompt, starter, tests, solution, fn: o?.fn, explain, ...common(o) });
export const label = (concept: string, diff: D, prompt: string, svg: string, pins: { id: string; correct: string }[], options: string[], explain: string, o?: Common): Q =>
  ({ type: 'label', concept, diff, prompt, svg, pins, options, explain, ...common(o) });

export const step = {
  choice: (title: string, prompt: string, options: string[], answer: number, explain: string): StepDef => ({ title, prompt, kind: 'choice', options, answer, explain }),
  num: (title: string, prompt: string, answer: number, unit: string | undefined, explain: string, tol = 0.01): StepDef => ({ title, prompt, kind: 'num', answer, unit, explain, tol }),
};

export const gen = (concept: string, diff: D, make: (r: Rng) => Q): { concept: string; diff: D; make: (r: Rng) => Q } => ({ concept, diff, make });

export type ChapterDef = Omit<Chapter, 'questions' | 'generators'> & {
  questions: Q[];
  generators?: { concept: string; diff: D; make: (r: Rng) => Q }[];
};

/** Assigns stable ids (chapter-qN / chapter-gN) and returns a finished Chapter. */
export function defineChapter(def: ChapterDef): Chapter {
  // Expert tier: multi-step (3+ steps) problems rated Advanced are Expert by construction.
  const questions = def.questions.map((q, i) => {
    const expert = q.type === 'steps' && q.diff === 3 && (q as any).steps?.length >= 3;
    return { ...q, diff: expert ? 4 : q.diff, id: `${def.id}-q${i + 1}` } as Question;
  });
  const gens = def.generators ?? [];
  const lastHard = gens.map((g) => g.diff).lastIndexOf(3);
  const needExpert = !questions.some((q) => q.diff === 4) && !gens.some((g) => g.diff === 4);
  const generators: Generator[] = gens.map((g, i) => {
    const gid = `${def.id}-g${i + 1}`;
    const diff = needExpert && i === lastHard ? (4 as D) : g.diff;
    return { id: gid, concept: g.concept, diff, make: (r: Rng) => ({ ...g.make(r), id: gid }) as Question };
  });
  return { ...def, questions, generators };
}

// ---------- number formatting helpers for generators ----------
export const r2 = (x: number) => Math.round(x * 100) / 100;
export const fx = (x: number, dp = 2) => {
  const v = Number(x.toFixed(dp));
  return String(v);
};
export function sigfig(x: number, n: number): number { return Number(x.toPrecision(n)); }
/** Shuffle options deterministically while tracking the right answer index. */
export function mcqShuffled(rng: Rng, concept: string, diff: D, prompt: string, right: string, wrong: string[], explain: string, o?: Common): Q {
  const opts = rng.shuffle([right, ...wrong]);
  return mcq(concept, diff, prompt, opts, opts.indexOf(right), explain, o);
}
