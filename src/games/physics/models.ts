/** Pure physics models for the Physics-World games. SI unless stated. Each is unit-tested in tests/physicsModels.test.ts. */
export const g = 9.81;

// ---- Unit 5: energy & work ----
/** Frictionless loop-the-loop of radius r entered after a drop from height h. Returns the first failing angle (deg from the bottom) or null. */
export function loopFailAngle(h: number, r: number): number | null {
  for (let deg = 0; deg <= 180; deg += 0.5) {
    const phi = (deg * Math.PI) / 180; const y = r * (1 - Math.cos(phi)); const v2 = 2 * g * (h - y);
    if (v2 < 0) return deg; // cannot even climb this high
    if (v2 / r + g * Math.cos(phi) < -1e-9) return deg; // normal force would be negative → leaves track
  }
  return null;
}
export const minLoopHeight = (r: number) => 2.5 * r;
export const speedAtDrop = (h: number) => Math.sqrt(2 * g * h);
/** Frictionless ramp of height h onto a rough floor μ: stopping distance = h/μ */
export const slideStopDistance = (h: number, mu: number) => h / mu;
export const workByForce = (F: number, d: number, deg: number) => F * d * Math.cos((deg * Math.PI) / 180);

// ---- Unit 6: Archimedes ----
export const RHO = { fresh: 1000, sea: 1025, brine: 1100 };
/** Rectangular barge: draft (m) when total mass m floats in water of density rho */
export const draft = (m: number, rho: number, width: number, length: number) => m / (rho * width * length);
export const upthrust = (rho: number, vSub: number) => rho * g * vSub;
/** max cargo so the draft does not exceed dMax */
export const maxCargo = (dMax: number, rho: number, width: number, length: number, hullMass: number) => rho * width * length * dMax - hullMass;

// ---- Unit 9: waves ----
export const intensity = (P: number, r: number) => P / (4 * Math.PI * r * r);
export const decibel = (I: number) => 10 * Math.log10(I / 1e-12);
export const dopplerApproach = (f: number, v: number, vs: number) => (f * v) / (v - vs);
export const dopplerRecede = (f: number, v: number, vs: number) => (f * v) / (v + vs);
export const sourceSpeedFromApproach = (f: number, fObs: number, v: number) => v * (1 - f / fObs);

// ---- Unit 10: electrostatics ----
export const COULOMB_K = 8.9875e9; export const E_CHARGE = 1.602e-19;
export const coulomb = (q1: number, q2: number, r: number) => (COULOMB_K * q1 * q2) / (r * r);
/** deflection of a charge q (mass m) entering plates (length Lp, separation d, voltage V) at speed vx */
export const plateDeflection = (q: number, m: number, V: number, d: number, Lp: number, vx: number) => 0.5 * ((q * V) / (m * d)) * (Lp / vx) ** 2;

// ---- Unit 11: circuits ----
export const series = (...r: number[]) => r.reduce((a, b) => a + b, 0);
export const parallel = (...r: number[]) => 1 / r.reduce((a, b) => a + 1 / b, 0);
export const bulbR = (Vr: number, Pr: number) => (Vr * Vr) / Pr;
/** battery V (internal resistance rint) → series resistor Rs → bulb(s) in parallel; returns current and bulb power each */
export function seriesBulbs(V: number, rint: number, Rs: number, bulb: number, nParallel: number) {
  const Rb = bulb / nParallel; const I = V / (rint + Rs + Rb); const Vb = I * Rb; const Pb = (Vb * Vb) / bulb; return { I, Vb, Pb, Rtot: rint + Rs + Rb };
}
export function bridge(V: number, R1: number, R2: number, R3: number, R4: number) {
  const Va = (V * R2) / (R1 + R2), Vb = (V * R4) / (R3 + R4); return { Va, Vb, Vg: Va - Vb };
}
export const balancedR4 = (R1: number, R2: number, R3: number) => (R3 * R2) / R1;

// ---- Unit 12: magnetism ----
export const AMU = 1.66054e-27;
/** singly-charged ion of mass number A accelerated through V then bent by B (tesla): radius */
export const ionRadius = (A: number, V: number, B: number) => Math.sqrt((2 * A * AMU * V) / E_CHARGE) / B;
export const fieldForRadius = (A: number, V: number, r: number) => Math.sqrt((2 * A * AMU * V) / E_CHARGE) / r;

// ---- Unit 4: orbits ----
export const GM = 3.986004418e14; export const R_EARTH = 6.371e6;
export const circularSpeed = (r: number) => Math.sqrt(GM / r);
export const orbitPeriod = (r: number) => 2 * Math.PI * Math.sqrt((r ** 3) / GM);
export const geoRadius = (T = 86164) => Math.cbrt((GM * T * T) / (4 * Math.PI * Math.PI));
/** Integrate a launch from radius r0 with tangential speed v0 (m/s); returns sampled path and the min/max radius. Velocity-Verlet. */
export function orbit(r0: number, v0: number, tMax: number, dt = 5) {
  let x = r0, y = 0, vx = 0, vy = v0; const pts: { x: number; y: number; t: number }[] = []; let rmin = r0, rmax = r0; let crashed = false;
  const acc = (px: number, py: number) => { const r2 = px * px + py * py; const r3 = r2 * Math.sqrt(r2); return { ax: (-GM * px) / r3, ay: (-GM * py) / r3 }; };
  let a = acc(x, y);
  for (let t = 0; t <= tMax; t += dt) {
    if (Math.round(t / dt) % 6 === 0) pts.push({ x, y, t });
    vx += 0.5 * a.ax * dt; vy += 0.5 * a.ay * dt; x += vx * dt; y += vy * dt; a = acc(x, y); vx += 0.5 * a.ax * dt; vy += 0.5 * a.ay * dt;
    const r = Math.hypot(x, y); rmin = Math.min(rmin, r); rmax = Math.max(rmax, r); if (r < R_EARTH) { crashed = true; pts.push({ x, y, t }); break; }
  }
  return { pts, rmin, rmax, crashed };
}

// ---- Unit 7: solids ----
export const MATERIALS = [
  { id: 'steel', name: 'Steel', Y: 200e9, yield: 250e6, rho: 7850 },
  { id: 'copper', name: 'Copper', Y: 120e9, yield: 70e6, rho: 8960 },
  { id: 'aluminium', name: 'Aluminium', Y: 70e9, yield: 95e6, rho: 2700 },
  { id: 'titanium', name: 'Titanium', Y: 116e9, yield: 880e6, rho: 4510 },
];
export const stress = (F: number, d: number) => F / (Math.PI * (d / 2) ** 2);
export const extension = (F: number, L: number, d: number, Y: number) => (F * L) / (Math.PI * (d / 2) ** 2 * Y);

// ---- Unit 8: heat ----
export const C_WATER = 4186;
export const mixTemp = (m1: number, c1: number, T1: number, m2: number, c2: number, T2: number) => (m1 * c1 * T1 + m2 * c2 * T2) / (m1 * c1 + m2 * c2);
export const waterMassFor = (mMetal: number, cMetal: number, TMetal: number, TWater: number, Tf: number) => (mMetal * cMetal * (TMetal - Tf)) / (C_WATER * (Tf - TWater));

// ---- Unit 13: relativity ----
export const gamma = (beta: number) => 1 / Math.sqrt(1 - beta * beta);
/** trip of d light-years at speed βc: Earth time and traveller (proper) time, in years */
export const trip = (d: number, beta: number) => ({ earth: d / beta, traveller: (d / beta) / gamma(beta) });
export const betaForProperTime = (d: number, tau: number) => d / Math.sqrt(d * d + tau * tau); // τ = d√(1−β²)/β ⇒ β = d/√(d²+τ²)
export const contracted = (L0: number, beta: number) => L0 / gamma(beta);

// ---- Unit 14: particle physics ----
export const QUARKS: Record<string, { q: number; B: number; S: number; name: string }> = {
  u: { q: 2 / 3, B: 1 / 3, S: 0, name: 'up' }, d: { q: -1 / 3, B: 1 / 3, S: 0, name: 'down' }, s: { q: -1 / 3, B: 1 / 3, S: -1, name: 'strange' },
  U: { q: -2 / 3, B: -1 / 3, S: 0, name: 'anti-up' }, D: { q: 1 / 3, B: -1 / 3, S: 0, name: 'anti-down' }, S: { q: 1 / 3, B: -1 / 3, S: 1, name: 'anti-strange' },
};
export function hadron(combo: string[]) {
  const q = combo.reduce((a, c) => a + QUARKS[c].q, 0), B = combo.reduce((a, c) => a + QUARKS[c].B, 0), S = combo.reduce((a, c) => a + QUARKS[c].S, 0);
  const anti = combo.filter((c) => c === c.toUpperCase()).length; const kind = combo.length === 3 && anti === 0 ? 'baryon' : combo.length === 3 && anti === 3 ? 'antibaryon' : combo.length === 2 && anti === 1 ? 'meson' : 'invalid';
  return { q: Math.round(q * 3) / 3, B: Math.round(B * 3) / 3, S, kind };
}
