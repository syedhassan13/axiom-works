/** Pure mathematical models for the Mathematics games (no UI; unit-tested). */

// ---- Unit 1: complex numbers ----
export type C = { re: number; im: number };
export const cx = (re: number, im = 0): C => ({ re, im });
export const cmul = (a: C, b: C): C => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re });
export const cdiv = (a: C, b: C): C => { const d = b.re * b.re + b.im * b.im; return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }; };
export const cabs = (a: C) => Math.hypot(a.re, a.im);
export const carg = (a: C) => Math.atan2(a.im, a.re);
export const polar = (r: number, deg: number): C => ({ re: r * Math.cos((deg * Math.PI) / 180), im: r * Math.sin((deg * Math.PI) / 180) });
export const cdist = (a: C, b: C) => Math.hypot(a.re - b.re, a.im - b.im);

// ---- Unit 2: matrices ----
export type M2 = [number, number, number, number]; // a b / c d
export const apply = (m: M2, p: [number, number]): [number, number] => [m[0] * p[0] + m[1] * p[1], m[2] * p[0] + m[3] * p[1]];
export const det2 = (m: M2) => m[0] * m[3] - m[1] * m[2];
export const rotation = (deg: number): M2 => { const t = (deg * Math.PI) / 180; return [Math.cos(t), -Math.sin(t), Math.sin(t), Math.cos(t)]; };
export const HOUSE: [number, number][] = [[0, 0], [1, 0], [1, 1], [0.5, 1.6], [0, 1]];
export const maxVertexError = (m: M2, target: M2, shape = HOUSE) => Math.max(...shape.map((p) => { const a = apply(m, p), b = apply(target, p); return Math.hypot(a[0] - b[0], a[1] - b[1]); }));

// ---- Unit 3: vectors ----
export type V2 = [number, number];
export const vadd = (a: V2, b: V2): V2 => [a[0] + b[0], a[1] + b[1]];
export const vsub = (a: V2, b: V2): V2 => [a[0] - b[0], a[1] - b[1]];
export const vscale = (a: V2, k: number): V2 => [a[0] * k, a[1] * k];
export const vmag = (a: V2) => Math.hypot(a[0], a[1]);
export const vdir = (a: V2) => (Math.atan2(a[1], a[0]) * 180) / Math.PI;
export const vfrom = (mag: number, deg: number): V2 => [mag * Math.cos((deg * Math.PI) / 180), mag * Math.sin((deg * Math.PI) / 180)];
export const dot = (a: V2, b: V2) => a[0] * b[0] + a[1] * b[1];
/** Ground velocity = air velocity + wind; drone ends at ground × time. */
export const droneLanding = (speed: number, headingDeg: number, wind: V2, t: number): V2 => vscale(vadd(vfrom(speed, headingDeg), wind), t);
export const droneSolution = (pad: V2, wind: V2, t: number) => { const air = vsub(vscale(pad, 1 / t), wind); return { speed: vmag(air), heading: ((vdir(air) % 360) + 360) % 360 }; };

// ---- Unit 4: sequences & series ----
export const apTerm = (a: number, d: number, n: number) => a + (n - 1) * d;
export const apSum = (a: number, d: number, n: number) => (n / 2) * (2 * a + (n - 1) * d);
export const gpTerm = (a: number, r: number, n: number) => a * r ** (n - 1);
export const gpSum = (a: number, r: number, n: number) => (Math.abs(r - 1) < 1e-12 ? a * n : (a * (r ** n - 1)) / (r - 1));
export const gpInf = (a: number, r: number) => (Math.abs(r) < 1 ? a / (1 - r) : Infinity);

// ---- Unit 5: polynomials ----
export const polyEval = (c: number[], x: number) => c.reduce((acc, k) => acc * x + k, 0); // c highest power first
/** Synthetic division by (x − a): returns quotient (highest first) and remainder. */
export function synth(c: number[], a: number) {
  const q: number[] = []; let carry = 0;
  c.forEach((k, i) => { carry = i === 0 ? k : k + carry * a; q.push(carry); });
  const rem = q.pop() as number; return { q, rem };
}

// ---- Unit 6: counting & probability ----
export const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
export const nPr = (n: number, r: number) => (r > n || r < 0 ? 0 : fact(n) / fact(n - r));
export const nCr = (n: number, r: number) => { if (r < 0 || r > n) return 0; let x = 1; for (let i = 1; i <= r; i++) x = (x * (n - r + i)) / i; return Math.round(x); };
export const probTwoRed = (red: number, total: number) => nCr(red, 2) / nCr(total, 2);

// ---- Unit 7: binomial theorem ----
/** coefficient of the (k+1)-th term in (a + b x)^n : C(n,k) a^(n−k) b^k */
export const binomTerm = (n: number, k: number, a: number, b: number) => nCr(n, k) * a ** (n - k) * b ** k;

// ---- Units 8–9: trigonometry ----
export const arcLength = (r: number, theta: number) => r * theta;
export const sectorArea = (r: number, theta: number) => 0.5 * r * r * theta;
export const toRad = (deg: number) => (deg * Math.PI) / 180;
export const wave = (A: number, B: number, phaseDeg: number, x: number) => A * Math.sin(B * x + toRad(phaseDeg));
/** mean absolute difference of two waves over [0, 2π·2] */
export function waveError(a: [number, number, number], b: [number, number, number]) {
  let s = 0; const n = 200; for (let i = 0; i <= n; i++) { const x = (i / n) * 4 * Math.PI; s += Math.abs(wave(a[0], a[1], a[2], x) - wave(b[0], b[1], b[2], x)); } return s / (n + 1);
}
