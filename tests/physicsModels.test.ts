import { describe, it, expect } from 'vitest';
import * as P from '../src/games/physics/models';

describe('energy', () => {
  it('loop needs h ≥ 2.5 r (frictionless)', () => {
    for (const r of [2, 3, 4.5]) { expect(P.loopFailAngle(P.minLoopHeight(r) + 0.01, r)).toBeNull(); expect(P.loopFailAngle(P.minLoopHeight(r) - 0.3, r)).not.toBeNull(); }
  });
  it('v at the bottom is √(2gh)', () => expect(P.speedAtDrop(5)).toBeCloseTo(9.905, 3));
  it('slide to rest on rough floor: d = h/μ', () => expect(P.slideStopDistance(6, 0.4)).toBeCloseTo(15));
  it('work of an angled pull', () => expect(P.workByForce(50, 10, 60)).toBeCloseTo(250));
});
describe('archimedes', () => {
  it('draft grows when moving from sea to fresh water (2.5 %)', () => { const m = 5e5; expect(P.draft(m, P.RHO.fresh, 8, 30) / P.draft(m, P.RHO.sea, 8, 30)).toBeCloseTo(1.025, 6); });
  it('max cargo gives exactly the max draft', () => { const c = P.maxCargo(3, 1025, 8, 30, 2e5); expect(P.draft(2e5 + c, 1025, 8, 30)).toBeCloseTo(3, 9); });
  it('floating ⇒ upthrust = weight', () => { const m = 3e5, w = 8, L = 30, d = P.draft(m, 1000, w, L); expect(P.upthrust(1000, d * w * L)).toBeCloseTo(m * P.g, 4); });
});
describe('waves', () => {
  it('inverse-square law', () => expect(P.intensity(1, 2) / P.intensity(1, 1)).toBeCloseTo(0.25, 9));
  it('0 dB threshold and +10 dB per decade', () => { expect(P.decibel(1e-12)).toBeCloseTo(0); expect(P.decibel(1e-6)).toBeCloseTo(60); });
  it('doppler approach/recede', () => { expect(P.dopplerApproach(500, 340, 34)).toBeCloseTo(555.56, 1); expect(P.dopplerRecede(500, 340, 34)).toBeCloseTo(454.55, 1); });
  it('source speed inverse', () => expect(P.sourceSpeedFromApproach(500, P.dopplerApproach(500, 340, 25), 340)).toBeCloseTo(25, 6));
});
describe('electrostatics', () => {
  it('coulomb', () => expect(P.coulomb(1e-6, 1e-6, 0.1)).toBeCloseTo(0.898, 2));
  it('plate deflection scales with V and 1/vx²', () => { const a = P.plateDeflection(P.E_CHARGE, 9.109e-31, 100, 0.02, 0.05, 2e7); expect(P.plateDeflection(P.E_CHARGE, 9.109e-31, 200, 0.02, 0.05, 2e7)).toBeCloseTo(2 * a, 9); expect(P.plateDeflection(P.E_CHARGE, 9.109e-31, 100, 0.02, 0.05, 4e7)).toBeCloseTo(a / 4, 9); });
});
describe('circuits', () => {
  it('series and parallel', () => { expect(P.series(1, 2, 3)).toBe(6); expect(P.parallel(6, 3)).toBeCloseTo(2); });
  it('series resistor to run a 6 V/3 W bulb from 12 V: R = 12 Ω', () => { const Rb = P.bulbR(6, 3); expect(Rb).toBeCloseTo(12); const r = P.seriesBulbs(12, 0, 12, Rb, 1); expect(r.Vb).toBeCloseTo(6); expect(r.Pb).toBeCloseTo(3); });
  it('two bulbs in parallel draw twice the current', () => { const Rb = 12; const a = P.seriesBulbs(6, 0, 0, Rb, 1); const b = P.seriesBulbs(6, 0, 0, Rb, 2); expect(b.I).toBeCloseTo(2 * a.I); });
  it('Wheatstone balance: Vg = 0 exactly when R1/R2 = R3/R4', () => { const R4 = P.balancedR4(100, 200, 300); expect(R4).toBeCloseTo(600); expect(P.bridge(10, 100, 200, 300, R4).Vg).toBeCloseTo(0, 12); expect(Math.abs(P.bridge(10, 100, 200, 300, 500).Vg)).toBeGreaterThan(0.1); });
});
describe('magnetism', () => {
  it('radius ∝ √A and 1/B; inverse function round-trips', () => { const r = P.ionRadius(12, 1000, 0.5); expect(P.ionRadius(48, 1000, 0.5)).toBeCloseTo(2 * r, 9); expect(P.ionRadius(12, 1000, 1)).toBeCloseTo(r / 2, 9); expect(P.fieldForRadius(12, 1000, r)).toBeCloseTo(0.5, 9); });
});
describe('orbits', () => {
  it('ISS-like circular speed ≈ 7.67 km/s at 400 km', () => expect(P.circularSpeed(P.R_EARTH + 4e5)).toBeCloseTo(7672.6, 0));
  it('geostationary radius ≈ 42,164 km', () => expect(P.geoRadius() / 1e3).toBeCloseTo(42164, -1));
  it('circular launch stays circular; slow launch crashes; fast one is elliptical', () => {
    const r0 = P.R_EARTH + 4e5; const T = P.orbitPeriod(r0);
    const c = P.orbit(r0, P.circularSpeed(r0), T); expect((c.rmax - c.rmin) / r0).toBeLessThan(0.005); expect(c.crashed).toBe(false);
    expect(P.orbit(r0, 0.8 * P.circularSpeed(r0), 2 * T).crashed).toBe(true);
    const e = P.orbit(r0, 1.2 * P.circularSpeed(r0), 3 * T); expect((e.rmax - e.rmin) / r0).toBeGreaterThan(0.2);
  });
  it('Kepler: period ∝ r^1.5', () => expect(P.orbitPeriod(4e7) / P.orbitPeriod(1e7)).toBeCloseTo(8, 6));
});
describe('solids', () => {
  it('stress and extension', () => { const F = 1e4, d = 0.01; expect(P.stress(F, d)).toBeCloseTo(1.273e8, -5); expect(P.extension(F, 2, d, 200e9)).toBeCloseTo(0.001273, 5); });
});
describe('heat', () => {
  it('mixture temperature and its inverse', () => { const Tf = P.mixTemp(0.5, 900, 200, 2, P.C_WATER, 20); const m = P.waterMassFor(0.5, 900, 200, 20, Tf); expect(m).toBeCloseTo(2, 9); expect(Tf).toBeGreaterThan(20); expect(Tf).toBeLessThan(200); });
});
describe('relativity', () => {
  it('γ at 0.6c is 1.25, at 0.8c is 5/3', () => { expect(P.gamma(0.6)).toBeCloseTo(1.25); expect(P.gamma(0.8)).toBeCloseTo(5 / 3); });
  it('4 ly at 0.8c: Earth 5 y, traveller 3 y', () => { const t = P.trip(4, 0.8); expect(t.earth).toBeCloseTo(5); expect(t.traveller).toBeCloseTo(3); });
  it('β for a desired proper time', () => { const b = P.betaForProperTime(4, 3); expect(b).toBeCloseTo(0.8); expect(P.trip(4, b).traveller).toBeCloseTo(3); });
  it('length contraction', () => expect(P.contracted(100, 0.6)).toBeCloseTo(80));
});
describe('quarks', () => {
  it('proton uud: charge +1, baryon 1, strangeness 0', () => { const h = P.hadron(['u', 'u', 'd']); expect(h.q).toBeCloseTo(1); expect(h.B).toBeCloseTo(1); expect(h.S).toBe(0); expect(h.kind).toBe('baryon'); });
  it('neutron udd neutral; pi+ = u d̄', () => { expect(P.hadron(['u', 'd', 'd']).q).toBeCloseTo(0); const pi = P.hadron(['u', 'D']); expect(pi.q).toBeCloseTo(1); expect(pi.B).toBeCloseTo(0); expect(pi.kind).toBe('meson'); });
  it('kaon K+ = u s̄ has strangeness +1', () => expect(P.hadron(['u', 'S']).S).toBe(1));
});
