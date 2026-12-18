import { describe, it, expect } from 'vitest';
import * as M from '../src/games/maths/models';

describe('complex numbers', () => {
  it('multiplies moduli and adds arguments', () => {
    const a = M.polar(2, 30), b = M.polar(3, 45); const p = M.cmul(a, b);
    expect(M.cabs(p)).toBeCloseTo(6, 9); expect((M.carg(p) * 180) / Math.PI).toBeCloseTo(75, 9);
  });
  it('i rotates by 90 degrees', () => { const r = M.cmul(M.cx(2, 0), M.cx(0, 1)); expect(r.re).toBeCloseTo(0, 12); expect(r.im).toBeCloseTo(2, 12); });
  it('division is the inverse of multiplication', () => { const z = M.cx(3, 1), w = M.cx(1, 1); const q = M.cdiv(z, w); const back = M.cmul(q, w); expect(back.re).toBeCloseTo(3, 12); expect(back.im).toBeCloseTo(1, 12); expect(q.re).toBeCloseTo(2, 12); expect(q.im).toBeCloseTo(-1, 12); });
});
describe('matrices', () => {
  it('columns are the images of i and j', () => { const m: M.M2 = [2, -1, 3, 4]; expect(M.apply(m, [1, 0])).toEqual([2, 3]); expect(M.apply(m, [0, 1])).toEqual([-1, 4]); });
  it('determinant scales area, rotation has det 1', () => { expect(M.det2([2, 0, 0, 0.5])).toBeCloseTo(1, 12); expect(M.det2(M.rotation(37))).toBeCloseTo(1, 12); expect(M.det2([1, 1, 0, -1])).toBe(-1); });
  it('rotation by 90 deg maps (1,0) to (0,1)', () => { const r = M.apply(M.rotation(90), [1, 0]); expect(r[0]).toBeCloseTo(0, 12); expect(r[1]).toBeCloseTo(1, 12); });
  it('vertex error is zero for the same matrix and positive otherwise', () => { expect(M.maxVertexError([1, 0, 0, 1], [1, 0, 0, 1])).toBe(0); expect(M.maxVertexError([1, 0, 0, 1], [1.2, 0, 0, 1])).toBeGreaterThan(0.1); });
});
describe('vectors / drone', () => {
  it('solves the heading and airspeed needed against the wind', () => {
    const sol = M.droneSolution([140, 40], [6, -4], 10); const land = M.droneLanding(sol.speed, sol.heading, [6, -4], 10);
    expect(land[0]).toBeCloseTo(140, 6); expect(land[1]).toBeCloseTo(40, 6);
  });
  it('no wind: heading is atan2', () => { const s = M.droneSolution([120, 90], [0, 0], 10); expect(s.speed).toBeCloseTo(15, 9); expect(s.heading).toBeCloseTo((Math.atan2(90, 120) * 180) / Math.PI, 9); });
  it('dot product', () => { expect(M.dot([1, 2], [3, 4])).toBe(11); });
});
describe('sequences', () => {
  it('AP sum', () => { expect(M.apSum(3, 2, 15)).toBe(255); expect(M.apTerm(3, 2, 15)).toBe(31); });
  it('GP sum and infinite sum', () => { expect(M.gpSum(2, 3, 6)).toBe(728); expect(M.gpInf(8, 0.6)).toBeCloseTo(20, 12); expect(M.gpInf(1, 1.5)).toBe(Infinity); });
});
describe('polynomials', () => {
  it('evaluates and divides synthetically', () => {
    const c = [1, -3, 1, 2]; expect(M.polyEval(c, 2)).toBe(0); const d = M.synth(c, 2); expect(d.rem).toBe(0); expect(d.q).toEqual([1, -1, -1]);
  });
  it('remainder theorem: remainder equals p(a)', () => { const c = [2, 1, 2, -1]; expect(M.synth(c, -1).rem).toBe(M.polyEval(c, -1)); expect(M.polyEval(c, -1)).toBe(-4); });
  it('(x+1)^2 (x-3) has factor x-3', () => { expect(M.polyEval([1, -1, -5, -3], 3)).toBe(0); });
});
describe('counting', () => {
  it('permutations and combinations', () => { expect(M.nPr(10, 4)).toBe(5040); expect(M.nPr(10, 3)).toBe(720); expect(M.nCr(12, 6)).toBe(924); expect(M.nCr(5, 6)).toBe(0); });
  it('C(12,k) peaks at k = 6', () => { const v = Array.from({ length: 13 }, (_, k) => M.nCr(12, k)); expect(v.indexOf(Math.max(...v))).toBe(6); });
  it('P(two reds) with 6 reds in 10 is 1/3', () => { expect(M.probTwoRed(6, 10)).toBeCloseTo(1 / 3, 12); });
});
describe('binomial', () => {
  it('Pascal identity', () => { for (let n = 2; n < 12; n++) for (let k = 1; k < n; k++) expect(M.nCr(n, k)).toBe(M.nCr(n - 1, k - 1) + M.nCr(n - 1, k)); });
  it('terms of (2+3x)^5', () => { expect(M.binomTerm(5, 2, 2, 3)).toBe(720); expect(Array.from({ length: 6 }, (_, k) => M.binomTerm(5, k, 2, 3)).reduce((a, b) => a + b, 0)).toBe(5 ** 5); });
});
describe('trigonometry', () => {
  it('arc length and sector area', () => { expect(M.arcLength(5, 2.5)).toBe(12.5); expect(M.sectorArea(6, 5 / 3)).toBeCloseTo(30, 9); });
  it('degrees to radians', () => { expect(M.toRad(180)).toBeCloseTo(Math.PI, 12); expect(M.toRad(135)).toBeCloseTo((3 * Math.PI) / 4, 12); });
  it('wave error is zero for identical waves and treats phase 90 as cosine', () => {
    expect(M.waveError([2, 1, 0], [2, 1, 0])).toBe(0); expect(M.waveError([2, 1, 360], [2, 1, 0])).toBeLessThan(1e-9); expect(M.wave(1, 1, 90, 0)).toBeCloseTo(1, 12);
    expect(M.waveError([2, 1, 0], [1.5, 1, 0])).toBeGreaterThan(0.1);
  });
});
