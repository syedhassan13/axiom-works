// Core domain types. Educational content is pure data (src/content) and never imports UI.

export type SubjectId = 'physics' | 'math' | 'cs';
export type Difficulty = 1 | 2 | 3 | 4; // Beginner, Intermediate, Advanced, Expert
export const DIFF_NAMES = ['', 'Beginner', 'Intermediate', 'Advanced', 'Expert'] as const;

/** Optional visual attached to any question. */
export type Visual =
  | { kind: 'svg'; svg: string; caption?: string }
  | { kind: 'plot'; fns: { expr: string; label?: string; color?: string }[]; xr: [number, number]; yr: [number, number]; points?: [number, number][]; caption?: string }
  | { kind: 'code'; code: string; lang?: string }
  | { kind: 'table'; head: string[]; rows: (string | number)[][] };

interface Base {
  id: string;
  concept: string; // concept id inside the chapter
  diff: Difficulty;
  prompt: string; // RichText: plain text with $latex$ segments
  explain: string; // shown after answering
  hints?: string[]; // progressive hints (<=3)
  misconception?: string; // shown on wrong answers (plain-language)
  visual?: Visual;
  ref?: string; // textbook reference e.g. "Unit 3 §3.2, p.62"
  source?: string; // e.g. "FBISE 2023 pattern"
}

export type Question =
  | (Base & { type: 'mcq'; options: string[]; answer: number; wrongNotes?: (string | undefined)[] })
  | (Base & { type: 'multi'; options: string[]; answers: number[] })
  | (Base & { type: 'tf'; answer: boolean })
  | (Base & { type: 'fill'; answers: string[][]; bank?: string[] }) // prompt contains ___ for each blank
  | (Base & { type: 'num'; answer: number; tol?: number; abs?: number; unit?: string; sig?: number })
  | (Base & { type: 'expr'; answer: string; vars?: string[]; placeholder?: string })
  | (Base & { type: 'set'; answers: number[]; placeholder?: string })
  | (Base & { type: 'matrix'; answer: number[][] })
  | (Base & { type: 'order'; items: string[] }) // items in the correct order
  | (Base & { type: 'match'; pairs: [string, string][] })
  | (Base & { type: 'sort'; bins: string[]; items: { t: string; bin: number }[] })
  | (Base & { type: 'build'; tokens: string[]; answer: string[][]; extra?: string[] }) // formula builder, tokens are latex
  | (Base & { type: 'steps'; steps: StepDef[] })
  | (Base & { type: 'predict'; code: string; answer: string; inputs?: string[] })
  | (Base & { type: 'code'; starter: string; tests: CodeTest[]; solution: string; fn?: string })
  | (Base & { type: 'label'; svg: string; pins: { id: string; correct: string }[]; options: string[] });

export type QType = Question['type'];

export interface StepDef {
  title: string;
  prompt: string;
  kind: 'choice' | 'num';
  options?: string[];
  answer: number; // option index for choice, numeric value for num
  tol?: number;
  unit?: string;
  explain: string;
}

export interface CodeTest { input?: string[]; call?: string; expected: string }

export type QuestionMaker = Question | ((rng: Rng) => Question);

export interface Rng {
  next(): number; // [0,1)
  int(a: number, b: number): number; // inclusive
  pick<T>(arr: readonly T[]): T;
  shuffle<T>(arr: readonly T[]): T[];
  float(a: number, b: number, dp?: number): number;
}

export interface Generator {
  id: string;
  concept: string;
  diff: Difficulty;
  make: (rng: Rng) => Question;
}

export interface Formula { id: string; name: string; tex: string; note?: string; concept?: string }
export interface Concept {
  id: string;
  title: string;
  topic: string; // topic id
  body: string; // RichText, paragraphs separated by \n\n; lines starting with "- " are bullets
  formulas?: string[]; // formula ids
  mistakes?: string[]; // common misconceptions
  tip?: string;
  sim?: string; // sim id linked
}
export interface Topic { id: string; title: string; ref?: string; pages?: string }

export interface Chapter {
  id: string; // e.g. phy-03
  subject: SubjectId;
  num: number;
  title: string;
  icon: string; // emoji
  blurb: string;
  boss: { name: string; emoji: string; taunt: string };
  topics: Topic[];
  concepts: Concept[];
  formulas: Formula[];
  questions: Question[];
  generators: Generator[];
  sims: string[]; // sim ids available in this chapter
  games: string[]; // extra game ids ('logic-build', 'dim-forge', ...)
  past?: string; // note on FBISE past-paper emphasis
}

export interface SubjectMeta {
  id: SubjectId; name: string; short: string; tagline: string; icon: string; hue: string; world: string;
}
