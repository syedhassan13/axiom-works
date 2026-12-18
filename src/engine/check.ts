import { create, all, type MathJsInstance } from 'mathjs';
import type { Question, StepDef } from './types';
import { runPython } from './pyinterp';

const math: MathJsInstance = create(all, {});

/** Result of grading an answer. `score` is 0..1 (partial credit for multi/match/order/steps). */
export interface Grade { correct: boolean; score: number; detail?: string }

export type Answer =
  | number // mcq index
  | boolean // tf
  | string // num / expr / predict / code
  | number[] // multi / label-order / order perm
  | string[] // fill / build / label
  | number[][] // matrix
  | (number | string)[]; // steps / sort / match (indexes)

// ---------- number parsing ----------
export function parseNumber(raw: string): number | null {
  if (raw == null) return null;
  let s = String(raw).trim().replace(/,/g, '').replace(/×/g, '*').replace(/−/g, '-').replace(/\s+/g, '');
  if (!s) return null;
  // allow "3.2x10^4", "3.2e4", "3.2*10^4", "3.2×10^-4"
  s = s.replace(/x10\^?/i, '*10^').replace(/\*10\^\{?(-?\d+)\}?/i, 'e$1');
  s = s.replace(/\^/g, '^');
  try {
    const v = math.evaluate(s.replace(/%$/, '/100'));
    if (typeof v === 'number' && isFinite(v)) return v;
    return null;
  } catch {
    return null;
  }
}

export function approxEqual(user: number, ans: number, tol = 0.01, abs = 0): boolean {
  if (ans === 0) return Math.abs(user) <= Math.max(abs, 1e-9);
  return Math.abs(user - ans) <= Math.max(Math.abs(ans) * tol, abs);
}

/** Strip leading "x =" style assignments and unit text from a typed math answer. */
function cleanExpr(s: string): string {
  let t = s.trim().replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/π/g, 'pi').replace(/√\(?([^)\s]+)\)?/g, 'sqrt($1)');
  t = t.replace(/\bln\b/g, 'log');
  const eq = t.indexOf('=');
  if (eq > 0 && t.indexOf('=', eq + 1) < 0) {
    const lhs = t.slice(0, eq).trim();
    if (/^[a-zA-Z_][a-zA-Z0-9_]*(\([a-z]\))?$/.test(lhs)) t = t.slice(eq + 1);
  }
  return t.trim();
}

/** Equivalence by sampling both expressions at several points (handles x/2 vs 0.5x, (x+1)^2 vs x^2+2x+1 ...). */
export function exprEquivalent(user: string, answer: string, vars: string[] = ['x']): boolean {
  const u = cleanExpr(user);
  const a = cleanExpr(answer);
  if (!u) return false;
  try {
    const un = math.parse(u);
    const an = math.parse(a);
    const names = new Set<string>(vars);
    an.traverse((n) => { if ((n as any).isSymbolNode && !(n as any).name.match(/^(pi|e|i|sin|cos|tan|sqrt|log|exp|abs)$/) && !(math as any)[(n as any).name]) names.add((n as any).name); });
    const samples = names.size ? [0.7, 1.3, 2.1, -1.4, 3.7, -2.9] : [0];
    let ok = true;
    for (let k = 0; k < samples.length; k++) {
      const scope: Record<string, number> = {};
      let idx = 0;
      names.forEach((nm) => { scope[nm] = samples[(k + idx++ * 2) % samples.length] + idx * 0.13; });
      const av = an.evaluate({ ...scope });
      const uv = un.evaluate({ ...scope });
      if (!sameValue(av, uv)) { ok = false; break; }
    }
    return ok;
  } catch {
    return false;
  }
}

function sameValue(a: any, b: any): boolean {
  if (typeof a === 'number' && typeof b === 'number') {
    if (!isFinite(a) || !isFinite(b)) return a === b;
    return Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(a), Math.abs(b));
  }
  try {
    const ca = math.complex(a), cb = math.complex(b);
    return Math.abs(ca.re - cb.re) < 1e-7 * Math.max(1, Math.abs(ca.re)) && Math.abs(ca.im - cb.im) < 1e-7 * Math.max(1, Math.abs(ca.im));
  } catch {
    return false;
  }
}

export function normText(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9.+\-*/^<>=&|!~%]/g, '');
}

export function normOutput(s: string): string {
  return s.replace(/\r/g, '').split('\n').map((l) => l.trimEnd()).join('\n').trim();
}

export function checkStep(step: StepDef, ans: number | string): boolean {
  if (step.kind === 'choice') return Number(ans) === step.answer;
  const v = typeof ans === 'number' ? ans : parseNumber(String(ans));
  return v !== null && approxEqual(v, step.answer, step.tol ?? 0.01);
}

export function grade(q: Question, a: Answer): Grade {
  switch (q.type) {
    case 'mcq': return b(a === q.answer);
    case 'tf': return b(a === q.answer);
    case 'multi': {
      const sel = new Set(a as number[]);
      const right = q.answers.filter((x) => sel.has(x)).length;
      const wrong = [...sel].filter((x) => !q.answers.includes(x)).length;
      const full = right === q.answers.length && wrong === 0;
      return { correct: full, score: full ? 1 : Math.max(0, (right - wrong) / q.answers.length) * 0.6 };
    }
    case 'fill': {
      const arr = a as string[];
      let ok = 0;
      q.answers.forEach((accept, i) => { if (accept.some((x) => normText(x) === normText(arr[i] ?? ''))) ok++; });
      return { correct: ok === q.answers.length, score: ok / q.answers.length };
    }
    case 'num': {
      const v = parseNumber(String(a));
      if (v === null) return { correct: false, score: 0, detail: 'Enter a number (e.g. 12.5 or 3.2e4).' };
      const good = approxEqual(v, q.answer, q.tol ?? 0.01, q.abs ?? 0);
      return b(good);
    }
    case 'expr': return b(exprEquivalent(String(a), q.answer, q.vars));
    case 'set': {
      const parts = String(a).split(/[,;\s]+(?![^()]*\))/).map((x) => x.trim()).filter(Boolean);
      const vals = parts.map(parseNumber);
      if (vals.some((v) => v === null)) return { correct: false, score: 0, detail: 'Separate numbers with commas.' };
      const user = (vals as number[]).sort((x, y) => x - y);
      const want = [...q.answers].sort((x, y) => x - y);
      const good = user.length === want.length && want.every((w, i) => approxEqual(user[i], w, 0.005, 1e-9));
      return b(good);
    }
    case 'matrix': {
      const m = a as number[][];
      let ok = true;
      q.answer.forEach((row, i) => row.forEach((v, j) => { if (!approxEqual(Number(m[i]?.[j]), v, 0.005, 1e-9)) ok = false; }));
      return b(ok);
    }
    case 'order': {
      const user = a as number[]; // user's ordering as indexes into q.items (correct order = 0..n-1)
      let right = 0;
      user.forEach((v, i) => { if (v === i) right++; });
      const full = right === q.items.length;
      return { correct: full, score: full ? 1 : (right / q.items.length) * 0.6 };
    }
    case 'match': {
      const user = a as number[]; // user[i] = index of right-hand item matched to left i
      let right = 0;
      user.forEach((v, i) => { if (v === i) right++; });
      const full = right === q.pairs.length;
      return { correct: full, score: right / q.pairs.length };
    }
    case 'sort': {
      const user = a as number[]; // user[i]=bin chosen for item i
      let right = 0;
      q.items.forEach((it, i) => { if (user[i] === it.bin) right++; });
      const full = right === q.items.length;
      return { correct: full, score: right / q.items.length };
    }
    case 'build': {
      const user = (a as string[]).join('\u0001');
      return b(q.answer.some((s) => s.join('\u0001') === user));
    }
    case 'label': {
      const user = a as string[];
      let right = 0;
      q.pins.forEach((p, i) => { if (user[i] === p.correct) right++; });
      return { correct: right === q.pins.length, score: right / q.pins.length };
    }
    case 'steps': {
      const arr = a as (number | string)[];
      let right = 0;
      q.steps.forEach((s, i) => { if (arr[i] !== undefined && checkStep(s, arr[i])) right++; });
      return { correct: right === q.steps.length, score: right / q.steps.length };
    }
    case 'predict': return b(normOutput(String(a)) === normOutput(q.answer));
    case 'code': {
      const res = runCodeTests(q, String(a));
      return { correct: res.pass, score: res.passed / Math.max(1, res.total), detail: res.message };
    }
  }
}

function b(ok: boolean): Grade { return { correct: ok, score: ok ? 1 : 0 }; }

export function runCodeTests(q: Extract<Question, { type: 'code' }>, code: string): { pass: boolean; passed: number; total: number; message: string } {
  let passed = 0;
  let message = '';
  for (const t of q.tests) {
    const src = q.fn && t.call ? `${code}\nprint(${t.call})` : code;
    const r = runPython(src, { inputs: t.input ?? [] });
    if (r.error) { message = r.error; continue; }
    if (normOutput(r.output) === normOutput(t.expected)) passed++;
    else if (!message) message = `Test ${q.tests.indexOf(t) + 1}: expected "${normOutput(t.expected)}" but got "${normOutput(r.output)}"`;
  }
  return { pass: passed === q.tests.length, passed, total: q.tests.length, message: passed === q.tests.length ? 'All tests passed!' : message };
}

/** Build the canonical correct Answer for a question (used by tests and "show solution"). */
export function correctAnswer(q: Question): Answer {
  switch (q.type) {
    case 'mcq': return q.answer;
    case 'tf': return q.answer;
    case 'multi': return q.answers;
    case 'fill': return q.answers.map((a) => a[0]);
    case 'num': return String(q.answer);
    case 'expr': return q.answer;
    case 'set': return q.answers.join(',');
    case 'matrix': return q.answer;
    case 'order': return q.items.map((_, i) => i);
    case 'match': return q.pairs.map((_, i) => i);
    case 'sort': return q.items.map((it) => it.bin);
    case 'build': return q.answer[0];
    case 'label': return q.pins.map((p) => p.correct);
    case 'steps': return q.steps.map((s) => s.answer);
    case 'predict': return q.answer;
    case 'code': return q.solution;
  }
}

export { math };
