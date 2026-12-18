/**
 * Pure measurement physics for the Precision Lab (no React, fully unit-tested).
 * Units: millimetres unless stated. Source: FBISE HSSC-I Physics Unit 1 §1.4–1.5
 * (least count, precision, absolute/fractional/percentage uncertainty, propagation).
 */

// ---------- Vernier caliper ----------
export interface VernierSpec { n: number } // n vernier divisions span (n-1) main divisions of 1 mm
export const vernierLC = (n: number) => 1 / n; // mm  (10 → 0.1, 20 → 0.05, 50 → 0.02)

export interface VernierReading {
  p: number;      // true position of the vernier zero relative to main-scale zero (mm) = opening + zero error
  main: number;   // main-scale reading just left of the vernier zero (whole mm)
  k: number;      // index of the vernier line that best coincides with a main-scale line
  lc: number;
  reading: number; // main + k*LC
}
/** What the instrument shows when the true jaw opening is `opening` and it has `zeroError` mm. */
export function vernierRead(opening: number, zeroError: number, n: number): VernierReading {
  const p = opening + zeroError;
  let main = Math.floor(p + 1e-9);
  let k = Math.round((p - main) * n);
  if (k >= n) { k = 0; main += 1; }
  return { p, main, k, lc: 1 / n, reading: main + k / n };
}
/** Position (mm, main-scale coordinate) of vernier line j. Line j has spacing (n-1)/n mm. */
export const vernierLinePos = (p: number, j: number, n: number) => p + (j * (n - 1)) / n;
/** Which vernier line coincides with a main-scale line (used by the zoom lens highlight). */
export function coincidentLine(p: number, n: number): number {
  let best = 0; let bestD = Infinity;
  for (let j = 0; j <= n; j++) {
    const x = vernierLinePos(p, j, n);
    const d = Math.abs(x - Math.round(x));
    if (d < bestD - 1e-9) { bestD = d; best = j; }
  }
  return best;
}

// ---------- Micrometer screw gauge ----------
export const MIC_PITCH = 0.5; // mm per revolution
export const MIC_DIV = 50;    // thimble divisions → LC = 0.01 mm
export interface MicReading { p: number; sleeve: number; thimble: number; lc: number; reading: number }
export function micRead(opening: number, zeroError: number): MicReading {
  const p = opening + zeroError;
  let sleeve = Math.floor(p / MIC_PITCH + 1e-9) * MIC_PITCH;
  let thimble = Math.round((p - sleeve) / (MIC_PITCH / MIC_DIV));
  if (thimble >= MIC_DIV) { thimble = 0; sleeve += MIC_PITCH; }
  return { p, sleeve, thimble, lc: 0.01, reading: sleeve + (thimble * MIC_PITCH) / MIC_DIV };
}

// ---------- Ruler / stopwatch / balance: simple resolution models ----------
export const roundTo = (x: number, step: number) => Math.round(x / step + 1e-9) * step;
export const dpOf = (step: number) => Math.max(0, Math.ceil(-Math.log10(step) - 1e-9));

// ---------- Uncertainty arithmetic (textbook rules) ----------
export interface Val { v: number; u: number } // value ± absolute uncertainty
export const frac = (a: Val) => a.u / a.v;
export const pct = (a: Val) => (a.u / Math.abs(a.v)) * 100;
export const add = (a: Val, b: Val): Val => ({ v: a.v + b.v, u: a.u + b.u });
export const sub = (a: Val, b: Val): Val => ({ v: a.v - b.v, u: a.u + b.u });
export const mul = (a: Val, b: Val): Val => { const v = a.v * b.v; return { v, u: Math.abs(v) * (frac(a) + frac(b)) }; };
export const div = (a: Val, b: Val): Val => { const v = a.v / b.v; return { v, u: Math.abs(v) * (frac(a) + frac(b)) }; };
export const pow = (a: Val, n: number): Val => { const v = Math.pow(a.v, n); return { v, u: Math.abs(v) * Math.abs(n) * frac(a) }; };
export const scale = (a: Val, c: number): Val => ({ v: a.v * c, u: Math.abs(a.u * c) });
export const range = (a: Val) => ({ lo: a.v - a.u, hi: a.v + a.u });

/** Mean and "mean deviation" uncertainty from repeated readings (textbook method). */
export function meanDev(xs: number[]): Val {
  const m = xs.reduce((s, x) => s + x, 0) / xs.length;
  return { v: m, u: xs.reduce((s, x) => s + Math.abs(x - m), 0) / xs.length };
}
/** Uncertainty in the period from timing n oscillations with least count lc: ΔT = LC/n. */
export const periodFromTiming = (t: number, n: number, lc: number): Val => ({ v: t / n, u: lc / n });

// ---------- Geometry / materials ----------
export const cylinderVolume = (d: Val, L: Val): Val => mul(scale(pow(d, 2), Math.PI / 4), L); // πd²L/4
export const density = (m: Val, V: Val): Val => div(m, V);

/** Densities in g/cm³ (typical values; textbook-level data). */
export const MATERIALS: { id: string; name: string; rho: number; color: string }[] = [
  { id: 'al', name: 'Aluminium', rho: 2.70, color: '#c9d1d9' },
  { id: 'ti', name: 'Titanium', rho: 4.51, color: '#a7b0bd' },
  { id: 'st', name: 'Steel', rho: 7.85, color: '#8d99a6' },
  { id: 'br', name: 'Brass', rho: 8.50, color: '#d9b45a' },
  { id: 'cu', name: 'Copper', rho: 8.96, color: '#c77d4e' },
  { id: 'pb', name: 'Lead', rho: 11.34, color: '#6e7782' },
];

/** Does a certified measurement interval [reading ± u] lie wholly inside a tolerance band? */
export function certifiedWithin(reading: number, u: number, nominal: number, tol: number): boolean {
  return reading - u >= nominal - tol - 1e-9 && reading + u <= nominal + tol + 1e-9;
}
/** Could the part be out of tolerance given this reading? (interval overlaps outside the band) */
export function possiblyOut(reading: number, u: number, nominal: number, tol: number): boolean {
  return !certifiedWithin(reading, u, nominal, tol);
}

/** Round to a given number of significant figures. */
export function sig(x: number, n: number): number {
  if (x === 0 || !isFinite(x)) return x;
  const d = Math.ceil(Math.log10(Math.abs(x)));
  const f = Math.pow(10, n - d);
  return Math.round(x * f) / f;
}
/** Format x with n significant figures keeping trailing zeros. */
export function fmtSig(x: number, n: number): string {
  if (x === 0) return '0';
  const d = Math.floor(Math.log10(Math.abs(x)));
  const dp = Math.max(0, n - 1 - d);
  return x.toFixed(Math.min(dp, 12));
}

/** Gaussian noise helper for human-reaction timing (Box–Muller, from a [0,1) source). */
export function gauss(next: () => number, sd: number): number {
  const u = Math.max(1e-9, next()); const v = next();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) * sd;
}
