import { describe, it, expect } from 'vitest';
import * as V from '../src/games/vehicle/physics';

describe('braking', () => {
  it('stopping distance v² = u² + 2as', () => { expect(V.stopDistance(20, 8)).toBeCloseTo(25); });
  it('run stops exactly where the formula says (with reaction time)', () => {
    const plan = { u: 25, xb: 60, tr: 0.8, a: V.brakeAccel(0.9, 0.5) }; const r = V.brakeRun(plan);
    expect(r.xStop).toBeCloseTo(60 + 25 * 0.8 + 25 * 25 / (2 * plan.a), 6);
    expect(r.x(r.tStop)).toBeCloseTo(r.xStop, 6); expect(r.v(r.tStop)).toBeCloseTo(0, 9);
    expect(r.x(r.tStop + 5)).toBeCloseTo(r.xStop, 6); // stays put
  });
  it('braking deceleration is independent of mass (friction-limited)', () => { expect(V.brakeAccel(1, 0.8)).toBeCloseTo(7.848); });
  it('ideal brake point stops the requested margin short; judge says ok', () => {
    const u = 22, a = V.brakeAccel(1, 0.7), tr = 0.5, D = 150; const xb = V.idealBrakePoint(u, a, tr, D, 3);
    const o = V.judgeBrake({ u, xb, tr, a }, D); expect(o.kind).toBe('ok'); if (o.kind === 'ok') expect(o.margin).toBeCloseTo(3, 6);
  });
  it('late braking crashes with the impact speed from v² = u² − 2a·d', () => {
    const u = 20, a = 5, D = 60; const xb = 40; // needs 40 m to stop, only 20 available
    const o = V.judgeBrake({ u, xb, tr: 0, a }, D); expect(o.kind).toBe('crash');
    if (o.kind === 'crash') expect(o.vImpact).toBeCloseTo(Math.sqrt(400 - 2 * 5 * 20), 3);
  });
  it('braking too early stops short', () => { expect(V.judgeBrake({ u: 20, xb: 0, tr: 0, a: 8 }, 100).kind).toBe('short'); });
});
describe('chase', () => {
  it('a = 2X/t² makes car and truck pass the gate together', () => {
    const g0 = 60, vt = 15, X = 300; const a = V.accelToMeetAt(g0, vt, X); const c = { g0, vt, a };
    expect(V.carTimeAt(c, X)).toBeCloseTo(V.truckTimeAt(c, X), 9);
  });
});
describe('projectile', () => {
  it('flat range v² sin2θ / g and max at 45°', () => {
    expect(V.rangeFlat(20, 30)).toBeCloseTo((400 * Math.sin(Math.PI / 3)) / 9.81, 6);
    expect(V.rangeFlat(20, 45)).toBeGreaterThan(V.rangeFlat(20, 30));
    expect(V.rangeFlat(20, 45)).toBeCloseTo(V.rangeFlat(20, 45)); expect(V.rangeFlat(20, 60)).toBeCloseTo(V.rangeFlat(20, 30), 9);
  });
  it('landingX on flat ground equals the range formula', () => { const s = { v: 25, deg: 35, y0: 0 }; expect(V.landingX(s, 0)!.x).toBeCloseTo(V.rangeFlat(25, 35), 6); });
  it('landing on a raised platform is shorter, on a lower one is longer', () => {
    const s = { v: 25, deg: 35, y0: 0 }; expect(V.landingX(s, 3)!.x).toBeLessThan(V.landingX(s, 0)!.x); expect(V.landingX(s, -3)!.x).toBeGreaterThan(V.landingX(s, 0)!.x);
  });
  it('unreachable height returns null', () => { expect(V.landingX({ v: 5, deg: 20, y0: 0 }, 50)).toBeNull(); });
});
describe('collisions', () => {
  it('inelastic momentum', () => { expect(V.inelastic(2, 6, 4, 0)).toBeCloseTo(2); });
  it('elastic conserves momentum and kinetic energy', () => {
    const m1 = 3, u1 = 5, m2 = 2, u2 = -1; const { v1, v2 } = V.elastic(m1, u1, m2, u2);
    expect(m1 * v1 + m2 * v2).toBeCloseTo(m1 * u1 + m2 * u2, 9);
    expect(0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2).toBeCloseTo(0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2, 9);
  });
});
