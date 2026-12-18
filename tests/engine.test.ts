import { describe, it, expect } from 'vitest';
import { runPython } from '../src/engine/pyinterp';
import { grade, parseNumber, exprEquivalent } from '../src/engine/check';
import { questionXP, levelFromXP, starsFor } from '../src/engine/scoring';
import { updateMastery, suggestedDifficulty, masteryLevel } from '../src/engine/mastery';
import { makeRng } from '../src/engine/rng';

const py = (s: string, inputs: string[] = []) => runPython(s, { inputs });

describe('python interpreter', () => {
  it('prints and arithmetic', () => {
    expect(py('print(7/2, 7//2, 7%3, 2**10, 6/2)').output).toBe('3.5 3 1 1024 3.0\n');
  });
  it('loops, lists, functions', () => {
    const r = py(`def f(n):\n    t = 0\n    for i in range(1, n+1):\n        t += i\n    return t\nprint(f(10))\nL=[3,1,2]\nL.sort()\nprint(L, len(L))\nx = 0\nwhile x < 3:\n    x += 1\nprint(x)`);
    expect(r.output).toBe('55\n[1, 2, 3] 3\n3\n');
  });
  it('f-strings, input, slicing', () => {
    const r = py(`n = int(input())\nprint(f"{n*2} {3.14159:.2f}")\ns="hello"\nprint(s[1:3], s[::-1], s.upper())`, ['21']);
    expect(r.output).toBe('42 3.14\nel olleh HELLO\n');
  });
  it('errors are Python-like', () => {
    expect(py('print(x)').error).toContain("NameError: name 'x' is not defined");
    expect(py('print(1/0)').error).toContain('ZeroDivisionError');
    expect(py('while True:\n    pass').error).toContain('too long');
    expect(py('int("abc")').error).toContain('ValueError');
  });
  it('turtle records segments', () => {
    const r = py('import turtle\nt = turtle.Turtle()\nfor i in range(4):\n    t.forward(100)\n    t.left(90)');
    expect(r.turtle.length).toBe(4);
  });
  it('bitwise and conditionals', () => {
    expect(py('print(5 & 3, 5 | 3, 5 ^ 3, 1 << 3)\nif 3 > 2 and not False:\n    print("y")\nelse:\n    print("n")').output).toBe('1 7 6 8\ny\n');
  });
});

describe('answer checking', () => {
  it('parses scientific notation', () => {
    expect(parseNumber('3.2e4')).toBe(32000);
    expect(parseNumber('3.2x10^4')).toBe(32000);
    expect(parseNumber('1/4')).toBe(0.25);
  });
  it('numeric tolerance', () => {
    const q: any = { type: 'num', answer: 9.8, tol: 0.01 };
    expect(grade(q, '9.8').correct).toBe(true);
    expect(grade(q, '9.85').correct).toBe(true);
    expect(grade(q, '10.5').correct).toBe(false);
  });
  it('expression equivalence', () => {
    expect(exprEquivalent('(x+1)^2', 'x^2+2x+1')).toBe(true);
    expect(exprEquivalent('x/2', '0.5*x')).toBe(true);
    expect(exprEquivalent('x^2', 'x^3')).toBe(false);
    expect(exprEquivalent('y = 2x+1', '2*x+1')).toBe(true);
    expect(exprEquivalent('3+4i', '4i+3', [])).toBe(true);
    expect(exprEquivalent('1/2', '0.5', [])).toBe(true);
  });
  it('set answers are order-insensitive', () => {
    const q: any = { type: 'set', answers: [2, 3] };
    expect(grade(q, '3, 2').correct).toBe(true);
    expect(grade(q, '2').correct).toBe(false);
  });
});

describe('scoring and progression', () => {
  it('hints and retries reduce XP but never below effort XP', () => {
    const full = questionXP({ diff: 2, score: 1, hints: 0, attempts: 1, streak: 1 });
    const hinted = questionXP({ diff: 2, score: 1, hints: 2, attempts: 1, streak: 1 });
    const retry = questionXP({ diff: 2, score: 1, hints: 0, attempts: 2, streak: 1 });
    expect(full).toBe(15);
    expect(hinted).toBeLessThan(full);
    expect(retry).toBeLessThan(full);
    expect(questionXP({ diff: 4, score: 0, hints: 0, attempts: 1, streak: 0 })).toBeGreaterThan(0);
  });
  it('level curve is monotonic', () => {
    expect(levelFromXP(0).level).toBe(1);
    expect(levelFromXP(100).level).toBe(2);
    expect(levelFromXP(300).level).toBe(3);
    expect(levelFromXP(299).level).toBe(2);
  });
  it('stars thresholds', () => {
    expect(starsFor([1, 1, 1, 1, 1])).toBe(3);
    expect(starsFor([1, 0.8, 0.7, 0.5, 0.5])).toBe(2);
    expect(starsFor([0, 0, 0])).toBe(0);
  });
  it('mastery rises with success and falls with failure; adaptive difficulty follows', () => {
    let s = updateMastery(undefined, 1, 2);
    for (let i = 0; i < 6; i++) s = updateMastery(s, 1, 3);
    expect(s.m).toBeGreaterThan(0.6);
    expect(suggestedDifficulty(s)).toBeGreaterThanOrEqual(3);
    const hi = s.m;
    s = updateMastery(s, 0, 1);
    expect(s.m).toBeLessThan(hi);
    expect(masteryLevel(undefined)).toBe('new');
  });
  it('rng is deterministic', () => {
    expect(makeRng(5).int(0, 1000)).toBe(makeRng(5).int(0, 1000));
  });
});
