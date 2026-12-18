import { describe, it, expect } from 'vitest';
import { CHAPTERS, SUBJECTS, chapterPool } from '../src/content';
import { grade, correctAnswer, runCodeTests } from '../src/engine/check';
import { runPython } from '../src/engine/pyinterp';
import { makeRng } from '../src/engine/rng';
import { SIM_TITLES } from '../src/sims/registry';
import { SIM_COMPONENTS } from '../src/sims/components';
import type { Question } from '../src/engine/types';

const SEEDS = Array.from({ length: 60 }, (_, i) => 1000 + i * 37);

function checkQuestion(q: Question, where: string, chConcepts: Set<string>) {
  const errs: string[] = [];
  const e = (m: string) => errs.push(`${where}: ${m}`);
  if (!q.prompt?.trim()) e('empty prompt');
  if (!q.explain?.trim()) e('empty explanation');
  if (![1, 2, 3, 4].includes(q.diff)) e('bad difficulty');
  if (!chConcepts.has(q.concept)) e(`unknown concept ${q.concept}`);
  if ((q.hints?.length ?? 0) > 3) e('too many hints');
  switch (q.type) {
    case 'mcq': {
      if (q.options.length < 2 || q.options.length > 6) e('mcq option count');
      if (!(q.answer >= 0 && q.answer < q.options.length)) e('mcq answer out of range');
      if (new Set(q.options).size !== q.options.length) e('duplicate options');
      break;
    }
    case 'multi': if (q.answers.some((a) => a < 0 || a >= q.options.length) || q.answers.length < 1) e('multi answers invalid'); break;
    case 'num': if (!isFinite(q.answer)) e('num answer not finite'); break;
    case 'fill': if ((q.prompt.match(/___/g) ?? []).length !== q.answers.length) e('blank count mismatch'); break;
    case 'order': if (q.items.length < 2) e('order too short'); break;
    case 'match': if (q.pairs.length < 2) e('match too short'); if (new Set(q.pairs.map((p) => p[1])).size !== q.pairs.length) e('duplicate match targets'); break;
    case 'sort': if (q.items.some((i) => i.bin < 0 || i.bin >= q.bins.length)) e('sort bin invalid'); break;
    case 'steps': if (!q.steps.length) e('no steps'); break;
    case 'predict': {
      const r = runPython(q.code, { inputs: q.inputs });
      if (r.error) e('predict code error: ' + r.error);
      else if (r.output.trim() !== q.answer.trim()) e(`predict answer mismatch: program prints ${JSON.stringify(r.output)} but answer is ${JSON.stringify(q.answer)}`);
      break;
    }
    case 'code': {
      const sol = runCodeTests(q, q.solution);
      if (!sol.pass) e('reference solution fails its tests: ' + sol.message);
      if (q.starter.trim() === q.solution.trim()) e('starter equals solution');
      const starter = runCodeTests(q, q.starter);
      if (starter.pass) e('starter already passes tests');
      break;
    }
  }
  // the canonical answer must be accepted
  const g = grade(q, correctAnswer(q));
  if (!g.correct) e(`canonical answer rejected (${JSON.stringify(correctAnswer(q))}) ${g.detail ?? ''}`);
  // obviously wrong answers must be rejected
  if (q.type === 'mcq') { const w = (q.answer + 1) % q.options.length; if (grade(q, w).correct) e('wrong mcq accepted'); }
  if (q.type === 'tf') if (grade(q, !q.answer).correct) e('wrong tf accepted');
  if (q.type === 'num' && q.answer !== 0) { let w = q.answer * 1.5 + 1; if (Math.abs(w - q.answer) < 0.5 + Math.abs(q.answer) * 0.1) w = q.answer * 2 + 7.3; if (grade(q, String(w)).correct) e('wrong num accepted'); }
  return errs;
}

describe('curriculum structure', () => {
  it('registers 14 physics, 9 maths and 8 CS chapters', () => {
    expect(CHAPTERS.filter((c) => c.subject === 'physics').length).toBe(14);
    expect(CHAPTERS.filter((c) => c.subject === 'math').length).toBe(9);
    expect(CHAPTERS.filter((c) => c.subject === 'cs').length).toBe(8);
  });
  it('has unique chapter ids and nums per subject', () => {
    expect(new Set(CHAPTERS.map((c) => c.id)).size).toBe(CHAPTERS.length);
    for (const s of SUBJECTS) { const nums = CHAPTERS.filter((c) => c.subject === s.id).map((c) => c.num).sort((a, b) => a - b); nums.forEach((n, i) => expect(n).toBe(i + 1)); }
  });
});

for (const ch of CHAPTERS) {
  describe(`${ch.id} ${ch.title}`, () => {
    const concepts = new Set(ch.concepts.map((c) => c.id));
    it('has well-formed metadata', () => {
      expect(ch.topics.length).toBeGreaterThan(0);
      expect(ch.concepts.length).toBeGreaterThanOrEqual(3);
      const topicIds = new Set(ch.topics.map((t) => t.id));
      ch.concepts.forEach((c) => { expect(topicIds.has(c.topic), `${c.id} topic`).toBe(true); (c.formulas ?? []).forEach((f) => expect(ch.formulas.some((x) => x.id === f), `${c.id} formula ${f}`).toBe(true)); });
      [...ch.sims, ...ch.games].forEach((s) => { expect(SIM_TITLES[s], `meta ${s}`).toBeTruthy(); expect(SIM_COMPONENTS[s], `component ${s}`).toBeTruthy(); });
      expect(new Set(ch.questions.map((q) => q.id)).size).toBe(ch.questions.length);
    });
    it('covers every concept with at least one question', () => {
      for (const c of ch.concepts) expect([...ch.questions, ...ch.generators].some((q) => q.concept === c.id), `concept ${c.id} has no question`).toBe(true);
    });
    it('has enough variety and all four difficulty levels', () => {
      const all = [...ch.questions.map((q) => q.diff), ...ch.generators.map((g) => g.diff)];
      for (const d of [1, 2, 3, 4]) expect(all.filter((x) => x === d).length, `difficulty ${d} count`).toBeGreaterThanOrEqual(1);
      expect(ch.questions.length + ch.generators.length).toBeGreaterThanOrEqual(18);
      expect(new Set(ch.questions.map((q) => q.type)).size).toBeGreaterThanOrEqual(4);
    });
    it('static questions are valid and their answers are accepted', () => {
      const errs = ch.questions.flatMap((q) => checkQuestion(q, q.id, concepts));
      expect(errs).toEqual([]);
    });
    it('generators produce valid questions for many seeds', () => {
      const errs: string[] = [];
      for (const g of ch.generators) {
        const seen = new Set<string>();
        for (const s of SEEDS) {
          const q = g.make(makeRng(s));
          errs.push(...checkQuestion({ ...q, id: g.id } as Question, `${g.id}@${s}`, concepts));
          seen.add(q.prompt + ((q as any).code ?? ''));
        }
        if (seen.size < 5) errs.push(`${g.id}: generator is not producing varied questions (${seen.size} distinct)`);
      }
      expect(errs.slice(0, 15)).toEqual([]);
    });
    it('level pools can be built at every difficulty', () => {
      for (const d of [1, 2, 3, 4]) expect(chapterPool(ch, 1, d).length, `pool d${d}`).toBeGreaterThanOrEqual(1);
    });
  });
}
