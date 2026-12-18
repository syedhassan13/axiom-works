import { describe, it, expect } from 'vitest';
import * as M from '../src/games/precision/measure';

describe('vernier caliper', () => {
  it('reads main + k*LC for every n and every opening on the LC grid', () => {
    for (const n of [10, 20, 50]) {
      for (let i = 0; i <= 600; i++) {
        const open = i / n; // exactly on the LC grid
        const r = M.vernierRead(open, 0, n);
        expect(r.reading).toBeCloseTo(open, 9);
      }
    }
  });
  it('the coincident vernier line is exactly k when reading main + k*LC', () => {
    const n = 10; const open = 23.7; const r = M.vernierRead(open, 0, n);
    expect(r.main).toBe(23); expect(r.k).toBe(7);
    expect(M.coincidentLine(r.p, n)).toBe(7);
  });
  it('vernier line j lines up with a main line exactly when j = k', () => {
    for (const n of [10, 20, 50]) {
      const p = 14 + 7 / n; const x = M.vernierLinePos(p, 7, n);
      expect(Math.abs(x - Math.round(x))).toBeLessThan(1e-9);
    }
  });
  it('zero error: closed jaws read +e; negative zero error reads -(n-k)*LC', () => {
    expect(M.vernierRead(0, 0.04, 50).reading).toBeCloseTo(0.04, 9);
    const r = M.vernierRead(0, -0.02, 50); expect(r.reading).toBeCloseTo(-0.02, 9);
    expect(r.main).toBe(-1); expect(r.k).toBe(49);
    expect(M.vernierRead(0, -0.3, 10).reading).toBeCloseTo(-0.3, 9);
  });
  it('corrected reading = reading - zero error recovers the true length within LC/2', () => {
    for (let i = 0; i < 300; i++) {
      const t = 3 + i * 0.137; const e = ((i % 7) - 3) * 0.02;
      const r = M.vernierRead(t, e, 50);
      expect(Math.abs(r.reading - e - t)).toBeLessThanOrEqual(0.01 + 1e-9);
    }
  });
});

describe('micrometer', () => {
  it('reads sleeve + thimble*0.01', () => {
    const r = M.micRead(5.78, 0); expect(r.sleeve).toBe(5.5); expect(r.thimble).toBe(28); expect(r.reading).toBeCloseTo(5.78, 9);
  });
  it('carries over at the half-millimetre boundary', () => {
    const r = M.micRead(2.4999999, 0); expect(r.reading).toBeCloseTo(2.5, 9); expect(r.thimble).toBe(0);
  });
  it('zero error shifts the reading', () => { expect(M.micRead(0, 0.03).reading).toBeCloseTo(0.03, 9); expect(M.micRead(4.1, -0.02).reading).toBeCloseTo(4.08, 9); });
});

describe('uncertainty rules (textbook)', () => {
  it('fractional and percentage uncertainty: 37.5 ± 0.1 cm', () => {
    const a = { v: 37.5, u: 0.1 }; expect(M.frac(a)).toBeCloseTo(0.002667, 5); expect(M.pct(a)).toBeCloseTo(0.2667, 3);
  });
  it('subtraction adds absolute uncertainties: (30.0±0.1) − (24.0±0.1) = 6.0 ± 0.2', () => {
    const d = M.sub({ v: 30, u: 0.1 }, { v: 24, u: 0.1 }); expect(d.v).toBeCloseTo(6); expect(d.u).toBeCloseTo(0.2);
  });
  it('product adds percentage uncertainties', () => {
    const A = M.mul({ v: 12, u: 0.1 }, { v: 5, u: 0.1 }); expect(A.v).toBe(60);
    expect(M.pct(A)).toBeCloseTo(M.pct({ v: 12, u: 0.1 }) + M.pct({ v: 5, u: 0.1 }), 9);
  });
  it('power: radius 2.25±0.01 → area ≈ 15.90 ± 0.14 (pi r^2, % doubles)', () => {
    const A = M.scale(M.pow({ v: 2.25, u: 0.01 }, 2), Math.PI); expect(A.v).toBeCloseTo(15.904, 2); expect(A.u).toBeCloseTo(0.1414, 3);
  });
  it('R = V/I example from the book: 7.3±0.1 V, 2.73±0.05 A', () => {
    const R = M.div({ v: 7.3, u: 0.1 }, { v: 2.73, u: 0.05 }); expect(R.v).toBeCloseTo(2.674, 3); expect(R.u).toBeCloseTo(0.0856, 3);
  });
  it('pendulum timing: ΔT = LC/n; 20 oscillations in 35.2 s with LC 0.1 s', () => {
    const T = M.periodFromTiming(35.2, 20, 0.1); expect(T.v).toBeCloseTo(1.76); expect(T.u).toBeCloseTo(0.005);
  });
  it('mean deviation', () => { const m = M.meanDev([1.20, 1.22, 1.18]); expect(m.v).toBeCloseTo(1.2); expect(m.u).toBeCloseTo(0.04 / 3, 6); });
  it('cylinder density and its propagated uncertainty', () => {
    const V = M.cylinderVolume({ v: 2.0, u: 0.01 }, { v: 5.0, u: 0.01 }); expect(V.v).toBeCloseTo(15.708, 3);
    expect(M.pct(V)).toBeCloseTo(2 * 0.5 + 0.2, 6);
    const rho = M.density({ v: 123.3, u: 0.1 }, V); expect(rho.v).toBeCloseTo(7.85, 1);
  });
});

describe('tolerance logic', () => {
  it('certified only if the whole ±LC interval fits in the band', () => {
    expect(M.certifiedWithin(12.00, 0.01, 12, 0.05)).toBe(true);
    expect(M.certifiedWithin(12.04, 0.02, 12, 0.05)).toBe(false);
    expect(M.certifiedWithin(12, 0.1, 12, 0.05)).toBe(false); // coarse instrument can never certify
  });
  it('significant figures', () => { expect(M.sig(0.0086437, 2)).toBeCloseTo(0.0086); expect(M.fmtSig(1.5, 3)).toBe('1.50'); expect(M.fmtSig(0.0123456, 2)).toBe('0.012'); });
});
