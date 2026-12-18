/** Pure kinematics for the Vehicle Lab. SI units. Source: Physics HSSC-I Unit 3 (equations of motion, projectile motion). */
export const G = 9.81;

export interface BrakePlan { u: number; xb: number; tr: number; a: number }
export interface BrakeRun { x: (t: number) => number; v: (t: number) => number; tStop: number; xStop: number; tBrake: number }
/** Cruise at u until the front reaches xb, keep going for the reaction time tr, then decelerate uniformly at a. */
export function brakeRun({ u, xb, tr, a }: BrakePlan): BrakeRun {
  const t1 = xb / u, t2 = t1 + tr, tStop = t2 + u / a;
  const x = (t: number) => (t <= t2 ? u * t : u * t2 + u * Math.min(t - t2, u / a) - 0.5 * a * Math.min(t - t2, u / a) ** 2);
  const v = (t: number) => (t <= t2 ? u : Math.max(0, u - a * (t - t2)));
  return { x, v, tStop, xStop: xb + u * tr + (u * u) / (2 * a), tBrake: t2 };
}
/** v² = u² + 2as  →  stopping distance */
export const stopDistance = (u: number, a: number) => (u * u) / (2 * a);
export const brakeAccel = (pedal: number, mu: number) => pedal * mu * G; // friction-limited: independent of mass

export type BrakeOutcome = { kind: 'ok'; margin: number } | { kind: 'crash'; vImpact: number; t: number } | { kind: 'short'; gap: number };
export function judgeBrake(plan: BrakePlan, D: number, zone = 8): BrakeOutcome {
  const run = brakeRun(plan);
  if (run.xStop >= D) {
    // find impact time (x(t) = D)
    let lo = 0, hi = run.tStop; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (run.x(mid) < D) lo = mid; else hi = mid; }
    return { kind: 'crash', vImpact: run.v(hi), t: hi };
  }
  const gap = D - run.xStop;
  return gap > zone ? { kind: 'short', gap } : { kind: 'ok', margin: gap };
}
/** Brake point that stops exactly `margin` metres before the barrier. */
export const idealBrakePoint = (u: number, a: number, tr: number, D: number, margin: number) => D - margin - u * tr - stopDistance(u, a);

// ---- chase: truck at constant speed with a head start; car from rest with constant acceleration ----
export interface Chase { g0: number; vt: number; a: number }
export const truckX = (c: Chase, t: number) => c.g0 + c.vt * t;
export const carX = (c: Chase, t: number) => 0.5 * c.a * t * t;
/** time at which the car passes a line at X */
export const carTimeAt = (c: Chase, X: number) => Math.sqrt((2 * X) / c.a);
export const truckTimeAt = (c: Chase, X: number) => (X - c.g0) / c.vt;
/** acceleration needed so car and truck reach the gate X together */
export const accelToMeetAt = (g0: number, vt: number, X: number) => { const t = (X - g0) / vt; return (2 * X) / (t * t); };

// ---- projectile ----
export interface Shot { v: number; deg: number; y0: number }
export const shotPos = (s: Shot, t: number) => { const th = (s.deg * Math.PI) / 180; return { x: s.v * Math.cos(th) * t, y: s.y0 + s.v * Math.sin(th) * t - 0.5 * G * t * t }; };
/** x where the flight crosses height yTarget on the way down (null if it never reaches) */
export function landingX(s: Shot, yTarget: number): { x: number; t: number } | null {
  const th = (s.deg * Math.PI) / 180, vy = s.v * Math.sin(th), vx = s.v * Math.cos(th);
  const disc = vy * vy + 2 * G * (s.y0 - yTarget); if (disc < 0) return null;
  const t = (vy + Math.sqrt(disc)) / G; return { x: vx * t, t };
}
export const rangeFlat = (v: number, deg: number) => (v * v * Math.sin((2 * deg * Math.PI) / 180)) / G;

// ---- 1-D collisions ----
export const inelastic = (m1: number, u1: number, m2: number, u2: number) => (m1 * u1 + m2 * u2) / (m1 + m2);
export function elastic(m1: number, u1: number, m2: number, u2: number) {
  return { v1: ((m1 - m2) * u1 + 2 * m2 * u2) / (m1 + m2), v2: ((m2 - m1) * u2 + 2 * m1 * u1) / (m1 + m2) };
}
