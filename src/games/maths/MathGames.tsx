'use client';
import { RoundsMission, type RoundsCfg, type SceneProps } from '../core/Rounds';
import * as M from './models';
import { Mono } from '../physics/art';

const INK = '#cbd3da', USER = '#f0b44c', TGT = '#4cc9e0', OK = '#5fd38d', BAD = '#ee6a4a', GRID = '#25344a', AXIS = '#5b6b82';
/** Graph-paper plane: maps math → svg coordinates. */
function plane(w: number, h: number, x0: number, x1: number, y0: number, y1: number, pad = 30) {
  const sx = (w - 2 * pad) / (x1 - x0), sy = (h - 2 * pad) / (y1 - y0);
  return { X: (x: number) => pad + (x - x0) * sx, Y: (y: number) => h - pad - (y - y0) * sy, sx, sy, x0, x1, y0, y1, w, h, pad };
}
type Pl = ReturnType<typeof plane>;
function Paper({ pl, step = 1, labels = true, xs = step, ys = step }: { pl: Pl; step?: number; labels?: boolean; xs?: number; ys?: number }) {
  const lines: React.ReactNode[] = [];
  for (let x = Math.ceil(pl.x0 / xs) * xs; x <= pl.x1 + 1e-9; x += xs) lines.push(<g key={'x' + x}><line x1={pl.X(x)} x2={pl.X(x)} y1={pl.Y(pl.y0)} y2={pl.Y(pl.y1)} stroke={Math.abs(x) < 1e-9 ? AXIS : GRID} strokeWidth={Math.abs(x) < 1e-9 ? 2 : 1} />{labels && Math.abs(x) > 1e-9 && <Mono x={pl.X(x)} y={Math.min(pl.h - 6, Math.max(pl.Y(0) + 14, 14))} anchor="middle" size={10} fill="#7a8aa2">{+x.toFixed(2)}</Mono>}</g>);
  for (let y = Math.ceil(pl.y0 / ys) * ys; y <= pl.y1 + 1e-9; y += ys) lines.push(<g key={'y' + y}><line x1={pl.X(pl.x0)} x2={pl.X(pl.x1)} y1={pl.Y(y)} y2={pl.Y(y)} stroke={Math.abs(y) < 1e-9 ? AXIS : GRID} strokeWidth={Math.abs(y) < 1e-9 ? 2 : 1} />{labels && Math.abs(y) > 1e-9 && <Mono x={Math.max(4, pl.X(0) - 6)} y={pl.Y(y) + 4} anchor="end" size={10} fill="#7a8aa2">{+y.toFixed(2)}</Mono>}</g>);
  return <g>{lines}</g>;
}
const Arrow = ({ x1, y1, x2, y2, c, w = 3 }: { x1: number; y1: number; x2: number; y2: number; c: string; w?: number }) => {
  const a = Math.atan2(y2 - y1, x2 - x1), s = 10; return <g stroke={c} strokeWidth={w} fill="none" strokeLinecap="round"><line x1={x1} y1={y1} x2={x2} y2={y2} /><path d={`M${x2} ${y2} l${-s * Math.cos(a - 0.4)} ${-s * Math.sin(a - 0.4)} M${x2} ${y2} l${-s * Math.cos(a + 0.4)} ${-s * Math.sin(a + 0.4)}`} /></g>;
};
const Board = ({ h, children, label }: { h: number; children: React.ReactNode; label: string }) => <svg viewBox={`0 0 1000 ${h}`} className="w-full block" role="img" aria-label={label}><rect width="1000" height={h} fill="#141c2a" />{children}</svg>;
const fx = (v: number, d = 2) => (Math.abs(v) < 1e-9 ? 0 : +v.toFixed(d)).toString();
const cstr = (c: M.C) => `${fx(c.re)} ${c.im < 0 ? '−' : '+'} ${fx(Math.abs(c.im))}i`;

/* ===================================================== Complex navigator */
interface ArR { z0: M.C; m: M.C; note: string }
function ArgandScene({ R, p, t, phase }: SceneProps<ArR>) {
  const pl = plane(1000, 420, -5, 5, -3.1, 3.1, 24); const mult = M.polar(p.r, p.th); const w = M.cmul(R.z0, mult); const target = M.cmul(R.z0, R.m);
  const k = phase === 'plan' ? 0 : Math.min(1, t / 1.6); const ang = M.carg(R.z0) + (M.carg(mult)) * k; const mod = M.cabs(R.z0) * (1 + (p.r - 1) * k); const cur = { re: mod * Math.cos(ang), im: mod * Math.sin(ang) };
  const pt = (c: M.C) => [pl.X(c.re), pl.Y(c.im)] as const; const [zx, zy] = pt(R.z0), [wx, wy] = pt(phase === 'plan' ? w : cur), [tx, ty] = pt(target);
  const hit = M.cdist(w, target) <= 0.25;
  return (
    <Board h={420} label="Argand diagram: complex plane with start, target and result">
      <Paper pl={pl} />
      <circle cx={pl.X(0)} cy={pl.Y(0)} r={M.cabs(R.z0) * pl.sx} fill="none" stroke="#3a4a63" strokeDasharray="4 5" />
      <circle cx={tx} cy={ty} r={0.25 * pl.sx} fill={hit && phase === 'done' ? 'rgba(95,211,141,.25)' : 'none'} stroke={TGT} strokeWidth="2.5" strokeDasharray="5 4" /><Mono x={tx + 14} y={ty - 12} size={12} fill={TGT}>target {cstr(target)}</Mono>
      <Arrow x1={pl.X(0)} y1={pl.Y(0)} x2={zx} y2={zy} c="#8aa0bd" /><Mono x={zx + 8} y={zy - 10} size={12} fill="#8aa0bd">z₀ = {cstr(R.z0)}</Mono>
      <Arrow x1={pl.X(0)} y1={pl.Y(0)} x2={wx} y2={wy} c={USER} w={4} /><circle cx={wx} cy={wy} r="6" fill={USER} />
      <Mono x={20} y={28} size={14} fill={USER}>multiplier m = {fx(p.r)} ∠ {fx(p.th, 0)}°  =  {cstr(mult)}</Mono><Mono x={20} y={50} size={14}>result z₀ × m = {cstr(w)}   (|w| = {fx(M.cabs(w))}, arg = {fx((M.carg(w) * 180) / Math.PI, 0)}°)</Mono>
    </Board>
  );
}
export const argandCfg: RoundsCfg<ArR> = {
  rounds: () => [{ z0: M.cx(2, 0), m: M.cx(0, 1), note: 'Rotate' }, { z0: M.cx(1, 1), m: M.polar(1.5, -60), note: 'Scale and turn' }, { z0: M.cx(3, 1), m: M.cdiv(M.cx(1, 0), M.cx(1, 1)), note: 'Divide' }],
  roundTitle: (R) => R.note,
  params: () => [{ id: 'r', label: 'Multiplier modulus |m|', min: 0.2, max: 3, step: 0.01, unit: '', init: 1 }, { id: 'th', label: 'Multiplier argument', min: -180, max: 180, step: 1, unit: '°', init: 0 }],
  info: (R) => { const tgt = M.cmul(R.z0, R.m); return R.note === 'Divide' ? `The ship is at **z₀ = ${cstr(R.z0)}**. The target port is at **${cstr(tgt)}**, which is exactly **z₀ ÷ (1 + i)**. Choose the multiplier **m** (modulus and angle) that moves you there.` : `The ship starts at **z₀ = ${cstr(R.z0)}**. Multiply it by a complex number **m** to reach the port at **${cstr(tgt)}** (within 0.25). Choose |m| and arg m.`; },
  readout: (R, p) => `|z₀·m| = ${fx(M.cabs(R.z0) * p.r)} · arg = ${fx((M.carg(R.z0) * 180) / Math.PI + p.th, 0)}°`,
  evaluate: (R, p) => { const w = M.cmul(R.z0, M.polar(p.r, p.th)); const d = M.cdist(w, M.cmul(R.z0, R.m)); const ok = d <= 0.25; return { ok, T: 1.9, msg: ok ? 'Docked! Multiplying complex numbers multiplies the moduli and adds the arguments: |zw| = |z||w|, arg(zw) = arg z + arg w.' : `You end ${fx(d)} units from the port. Think in polar form: how much must the modulus grow, and how far must you turn?` }; },
  Scene: ArgandScene,
  formulas: 'Polar form: $z = r(\\cos\\theta + i\\sin\\theta)$\n\n$|zw| = |z||w|$, $\\arg(zw) = \\arg z + \\arg w$\n\n$\\dfrac{z}{w}$: divide the moduli, subtract the arguments. Multiplying by $i$ turns you through $90^\\circ$.',
  discoveries: ['Multiplication by $m$ scales by $|m|$ and rotates by $\\arg m$ — complex numbers are rotations and zooms of the plane.', 'Multiplying by $i$ is a $90^\\circ$ rotation, which is why $i^2 = -1$.', 'Division is the inverse: divide moduli and subtract arguments.'],
};
export const ArgandMission = () => <RoundsMission cfg={argandCfg} />;

/* ===================================================== Matrix transformer */
interface MxR { m: M.M2; note: string }
function MatrixScene({ R, p, t, phase }: SceneProps<MxR>) {
  const pl = plane(1000, 440, -4, 4, -2.4, 2.4, 20); const cur: M.M2 = [p.a, p.b, p.c, p.d]; const k = phase === 'plan' ? 1 : Math.min(1, t / 1.2);
  const lerp: M.M2 = cur.map((v, i) => (i === 0 || i === 3 ? 1 + (v - 1) * k : v * k)) as M.M2; const poly = (m: M.M2) => M.HOUSE.map((q) => { const a = M.apply(m, q); return `${pl.X(a[0])},${pl.Y(a[1])}`; }).join(' ');
  const hit = M.maxVertexError(cur, R.m) <= 0.12;
  return (
    <Board h={440} label="Unit house transformed by a 2 by 2 matrix">
      <Paper pl={pl} labels={false} />
      <polygon points={poly(R.m)} fill="none" stroke={TGT} strokeWidth="3" strokeDasharray="7 5" /><Mono x={20} y={28} size={13} fill={TGT}>target shape (dashed)</Mono>
      <polygon points={poly([1, 0, 0, 1])} fill="rgba(138,160,189,.12)" stroke="#6b7c97" strokeWidth="1.5" />
      <polygon points={poly(lerp)} fill={hit && phase === 'done' ? 'rgba(95,211,141,.3)' : 'rgba(240,180,76,.28)'} stroke={USER} strokeWidth="3" />
      <Arrow x1={pl.X(0)} y1={pl.Y(0)} x2={pl.X(lerp[0])} y2={pl.Y(lerp[2])} c={BAD} w={3.5} /><Arrow x1={pl.X(0)} y1={pl.Y(0)} x2={pl.X(lerp[1])} y2={pl.Y(lerp[3])} c="#6ec3ff" w={3.5} />
      <Mono x={pl.X(lerp[0]) + 8} y={pl.Y(lerp[2]) + 14} size={12} fill={BAD}>î → ({fx(p.a)}, {fx(p.c)})</Mono><Mono x={pl.X(lerp[1]) + 8} y={pl.Y(lerp[3]) - 8} size={12} fill="#6ec3ff">ĵ → ({fx(p.b)}, {fx(p.d)})</Mono>
      <Mono x={760} y={28} size={14} fill={USER}>det = {fx(M.det2(cur))} (area ×{fx(Math.abs(M.det2(cur)))})</Mono>
    </Board>
  );
}
export const matrixCfg: RoundsCfg<MxR> = {
  rounds: () => [{ m: M.rotation(90), note: 'Quarter turn' }, { m: [2, 0, 0, 0.5], note: 'Stretch' }, { m: [1, 1, 0, -1], note: 'Shear and flip' }],
  roundTitle: (R) => R.note,
  params: () => (['a', 'b', 'c', 'd'] as const).map((id) => ({ id, label: { a: 'a (top-left)', b: 'b (top-right)', c: 'c (bottom-left)', d: 'd (bottom-right)' }[id], min: -2, max: 2, step: 0.05, unit: '', init: id === 'a' || id === 'd' ? 1 : 0 })),
  info: () => 'Set the four entries of the 2×2 matrix **[[a, b], [c, d]]** so the grey house is carried exactly onto the **dashed target** (every corner within 0.12). **Hint:** the columns of the matrix are where **î = (1, 0)** and **ĵ = (0, 1)** land.',
  readout: (_R, p) => `[[${fx(p.a)}, ${fx(p.b)}], [${fx(p.c)}, ${fx(p.d)}]] · det = ${fx(p.a * p.d - p.b * p.c)}`,
  evaluate: (R, p) => { const e = M.maxVertexError([p.a, p.b, p.c, p.d], R.m); const ok = e <= 0.12; return { ok, T: 1.5, msg: ok ? `It fits. The first column (${fx(p.a)}, ${fx(p.c)}) is where î lands and the second where ĵ lands; the determinant ${fx(M.det2([p.a, p.b, p.c, p.d]))} is the area scale factor (negative = flipped).` : `The furthest corner is ${fx(e)} off. Look at where the dashed house puts î and ĵ.` }; },
  Scene: MatrixScene,
  formulas: 'A matrix acts on a point: $\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}\\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\begin{pmatrix} ax + by \\\\ cx + dy \\end{pmatrix}$\n\nColumns are the images of $\\hat i$ and $\\hat j$. Area scales by $\\det = ad - bc$.',
  discoveries: ['A 2×2 matrix is a linear transformation; its columns are the images of the basis vectors.', 'The determinant $ad - bc$ is the factor by which areas change; a negative value means a reflection.', 'Rotations have $\\det = 1$; stretching by $(2, \\tfrac12)$ also has $\\det = 1$ — area preserved.'],
};
export const MatrixMission = () => <RoundsMission cfg={matrixCfg} />;

/* ===================================================== Drone dispatch */
interface DrR { pad: M.V2; wind: M.V2; T: number }
function DroneScene({ R, p, t, phase }: SceneProps<DrR>) {
  const pl = plane(1000, 440, -20, 180, -80, 120, 16); const air = M.vfrom(p.s, p.h); const gnd = M.vadd(air, R.wind); const land = M.vscale(gnd, R.T); const k = phase === 'plan' ? 0 : Math.min(1, t / 3);
  const pos: M.V2 = M.vscale(land, k); const P = (v: M.V2) => [pl.X(v[0]), pl.Y(v[1])] as const; const [lx, ly] = P(land); const [px, py] = P(R.pad); const hit = M.vmag(M.vsub(land, R.pad)) <= 6;
  const [ox, oy] = P([0, 0]); const sc = 6;
  return (
    <Board h={440} label="Top-down map: drone, wind and landing pad">
      <Paper pl={pl} step={20} labels={false} />
      <circle cx={px} cy={py} r={6 * pl.sx} fill={hit && phase === 'done' ? 'rgba(95,211,141,.28)' : 'rgba(76,201,224,.12)'} stroke={TGT} strokeWidth="2.5" strokeDasharray="5 4" /><Mono x={px} y={py - 6 * pl.sx - 8} anchor="middle" size={12} fill={TGT}>pad ({R.pad[0]} m, {R.pad[1]} m)</Mono>
      <line x1={ox} y1={oy} x2={lx} y2={ly} stroke="#3a4a63" strokeDasharray="5 5" />
      <g transform={`translate(${P(pos)[0]},${P(pos)[1]}) rotate(${-M.vdir(gnd)})`}><path d="M-10 -8 L12 0 L-10 8 L-5 0 Z" fill={USER} stroke="#1b1305" /></g>
      <g><Arrow x1={ox} y1={oy} x2={ox + air[0] * 3} y2={oy - air[1] * 3} c={USER} w={3} /><Arrow x1={ox + air[0] * 3} y1={oy - air[1] * 3} x2={ox + air[0] * 3 + R.wind[0] * 3} y2={oy - air[1] * 3 - R.wind[1] * 3} c={BAD} w={3} /><Arrow x1={ox} y1={oy} x2={ox + gnd[0] * 3} y2={oy - gnd[1] * 3} c={OK} w={3} /></g>
      <circle cx={ox} cy={oy} r="8" fill="#10161b" stroke={INK} strokeWidth="2" /><Mono x={ox + 12} y={oy + 20} size={11}>launch</Mono>
      <g transform="translate(700,340)"><rect width="270" height="86" fill="#0f1622" stroke="#2c3a52" /><Mono x={10} y={22} size={12} fill={USER}>● air velocity {fx(p.s, 1)} m/s @ {fx(p.h, 0)}°</Mono><Mono x={10} y={44} size={12} fill={BAD}>● wind ({R.wind[0]}, {R.wind[1]}) m/s</Mono><Mono x={10} y={66} size={12} fill={OK}>● ground = air + wind = {fx(M.vmag(gnd), 1)} m/s</Mono></g>
      <Mono x={20} y={28} size={14}>flight time fixed at {R.T} s · lands at ({fx(land[0], 0)}, {fx(land[1], 0)}) m</Mono>
    </Board>
  );
}
export const droneCfg: RoundsCfg<DrR> = {
  rounds: () => [{ pad: [120, 90], wind: [0, 0], T: 10 }, { pad: [140, 40], wind: [6, -4], T: 10 }, { pad: [60, 100], wind: [-10, 8], T: 8 }],
  roundTitle: (R) => (M.vmag(R.wind) === 0 ? 'no wind' : `wind ${fx(M.vmag(R.wind), 1)} m/s`),
  params: () => [{ id: 's', label: 'Airspeed', min: 0, max: 40, step: 0.1, unit: 'm/s', init: 10 }, { id: 'h', label: 'Heading (from east, anticlockwise)', min: 0, max: 359, step: 1, unit: '°', init: 0 }],
  info: (R) => `Fly for exactly **${R.T} s** and land on the pad at **(${R.pad[0]}, ${R.pad[1]}) m** (within 6 m). The wind blows at **(${R.wind[0]}, ${R.wind[1]}) m/s** and adds to your air velocity. Choose **airspeed** and **heading**.`,
  readout: (R, p) => { const l = M.droneLanding(p.s, p.h, R.wind, R.T); return `lands at (${fx(l[0], 1)}, ${fx(l[1], 1)}) m`; },
  evaluate: (R, p) => { const l = M.droneLanding(p.s, p.h, R.wind, R.T); const d = M.vmag(M.vsub(l, R.pad)); const ok = d <= 6; const sol = M.droneSolution(R.pad, R.wind, R.T); return { ok, T: 3.2, msg: ok ? `Landed ${fx(d, 1)} m from the centre. The ground velocity is the vector sum air + wind; the required air velocity is (pad ÷ time) − wind.` : `You land ${fx(d, 1)} m away at (${fx(l[0], 0)}, ${fx(l[1], 0)}). First work out the ground velocity you need: pad ÷ ${R.T} s = (${fx(R.pad[0] / R.T, 1)}, ${fx(R.pad[1] / R.T, 1)}) m/s. ${sol.speed > 40 ? 'That is beyond the drone’s limit!' : ''}` }; },
  Scene: DroneScene,
  formulas: 'Vectors add by components: $\\vec v_{ground} = \\vec v_{air} + \\vec w$\n\n$\\vec v_{air} = (s\\cos\\theta,\\ s\\sin\\theta)$\n\nNeeded: $\\vec v_{air} = \\dfrac{\\vec{pad}}{T} - \\vec w$, then $s = |\\vec v_{air}|$, $\\theta = \\tan^{-1}(v_y/v_x)$',
  discoveries: ['Velocity is a vector: ground velocity = air velocity + wind velocity (add components).', 'A vector is described by magnitude and direction, or by components $(s\\cos\\theta, s\\sin\\theta)$.', 'To compensate for wind you subtract it: $\\vec v_{air} = \\vec v_{ground} - \\vec w$.'],
};
export const DroneMission = () => <RoundsMission cfg={droneCfg} />;

/* ===================================================== Sequences — tower */
interface SqR { kind: 'ap' | 'gp' | 'inf'; a: number; n: number; target: number; title: string }
const sqSum = (R: SqR, v: number) => (R.kind === 'ap' ? M.apSum(R.a, v, R.n) : R.kind === 'gp' ? M.gpSum(R.a, v, R.n) : M.gpInf(R.a, v));
function SeqScene({ R, p, t, phase }: SceneProps<SqR>) {
  const v = p.v; const n = R.kind === 'inf' ? 14 : R.n; const terms = Array.from({ length: n }, (_, i) => (R.kind === 'ap' ? M.apTerm(R.a, v, i + 1) : M.gpTerm(R.a, v, i + 1)));
  const shown = phase === 'plan' ? n : Math.min(n, Math.floor((t / 2.2) * n) + 1); const mx = Math.max(R.kind === 'inf' ? R.a : 1, ...terms.map((x) => Math.abs(x)));
  const bw = Math.min(46, 820 / n); const base = 330; const S = sqSum(R, v); const tgt = R.target;
  const run = terms.slice(0, shown).reduce((a, b) => a + b, 0);
  return (
    <Board h={400} label="Bar chart of the terms of a sequence and their sum">
      <line x1="60" x2="940" y1={base} y2={base} stroke={AXIS} strokeWidth="2" />
      {terms.map((x, i) => i < shown && <g key={i}><rect x={80 + i * (bw + 4)} y={base - Math.max(0, (x / mx) * 250)} width={bw} height={Math.max(2, (Math.abs(x) / mx) * 250)} fill={R.kind === 'ap' ? '#c9a24a' : R.kind === 'gp' ? '#4a9fc9' : '#6fbf8c'} stroke="#111" /><Mono x={80 + i * (bw + 4) + bw / 2} y={base + 16} anchor="middle" size={bw < 30 ? 8 : 10} fill="#7a8aa2">{i + 1}</Mono></g>)}
      <Mono x={20} y={28} size={14} fill={USER}>{R.kind === 'ap' ? `a = ${R.a}, d = ${fx(v)}, n = ${R.n}` : R.kind === 'gp' ? `a = ${R.a}, r = ${fx(v)}, n = ${R.n}` : `a = ${R.a}, r = ${fx(v)}  (infinite series)`}</Mono>
      <Mono x={20} y={52} size={14}>{R.kind === 'inf' ? `sum to infinity = ${Number.isFinite(S) ? fx(S, 2) : 'diverges (|r| ≥ 1)'}   running: ${fx(run, 2)}` : `S${R.n} = ${fx(S, 1)}   running total: ${fx(run, 1)}`}</Mono><Mono x={20} y={76} size={14} fill={TGT}>target {R.kind === 'inf' ? 'S∞' : 'S' + R.n} = {R.target}</Mono>
      <g transform="translate(700,20)"><rect width="250" height="14" fill="#0f1622" stroke="#2c3a52" /><rect width={Number.isFinite(S) ? Math.max(0, Math.min(250, (S / (tgt * 1.6)) * 250)) : 250} height="14" fill={Math.abs(S - tgt) / tgt <= 0.01 ? OK : USER} /><line x1={(tgt / (tgt * 1.6)) * 250} x2={(tgt / (tgt * 1.6)) * 250} y1="-4" y2="18" stroke={TGT} strokeWidth="2" /></g>
    </Board>
  );
}
export const seqCfg: RoundsCfg<SqR> = {
  rounds: () => [{ kind: 'ap', a: 3, n: 15, target: 255, title: 'Stair tower (AP)' }, { kind: 'gp', a: 2, n: 6, target: 728, title: 'Doubling crates (GP)' }, { kind: 'inf', a: 8, n: 0, target: 20, title: 'Bouncing ball (infinite GP)' }],
  roundTitle: (R) => R.title,
  params: (R) => [R.kind === 'ap' ? { id: 'v', label: 'Common difference d', min: 0, max: 8, step: 0.1, unit: '', init: 1 } : R.kind === 'gp' ? { id: 'v', label: 'Common ratio r', min: 1.05, max: 4, step: 0.05, unit: '', init: 1.5 } : { id: 'v', label: 'Common ratio r', min: 0.05, max: 0.99, step: 0.01, unit: '', init: 0.3 }],
  info: (R) => R.kind === 'ap' ? `Build a stair tower of **${R.n} steps**. The first step is **${R.a} cm** high and each step is **d** cm higher than the last (an arithmetic progression). The tower must be **${R.target} cm** in total — choose **d**.` : R.kind === 'gp' ? `Stack **${R.n} rows** of crates. Row 1 has **${R.a}** crates and each row has **r** times as many as the one before (a geometric progression). You need **${R.target} crates** in total — choose **r**.` : `A ball’s first bounce rises **${R.a} m** and every later bounce rises **r** times the one before. Choose **r** so the **total of all the bounce heights** (to infinity) is **${R.target} m**.`,
  readout: (R, p) => { const S = sqSum(R, p.v); return `${R.kind === 'inf' ? 'S∞' : 'S' + R.n} = ${Number.isFinite(S) ? fx(S, 2) : '∞'}`; },
  evaluate: (R, p) => { const S = sqSum(R, p.v); const ok = Math.abs(S - R.target) / R.target <= 0.01; return { ok, T: 2.4, msg: ok ? (R.kind === 'ap' ? `Sum ${fx(S, 1)}: $S_n = \\tfrac n2[2a + (n-1)d]$ works because pairing the first and last terms always gives the same total.` : R.kind === 'gp' ? `Total ${fx(S, 1)} crates: $S_n = a(r^n-1)/(r-1)$.` : `Total ${fx(S, 2)} m: an infinite sum can be finite when $|r| < 1$: $S_\\infty = a/(1-r)$.`) : S > R.target ? `The sum is ${Number.isFinite(S) ? fx(S, 1) : '∞'} — too big.` : `The sum is only ${fx(S, 1)} — too small.` }; },
  Scene: SeqScene,
  formulas: 'AP: $a_n = a + (n-1)d$, $S_n = \\dfrac n2\\,[2a + (n-1)d]$\n\nGP: $a_n = ar^{n-1}$, $S_n = \\dfrac{a(r^n - 1)}{r - 1}$\n\nInfinite GP ($|r| < 1$): $S_\\infty = \\dfrac{a}{1 - r}$',
  discoveries: ['An arithmetic progression adds a constant $d$; its sum is $S_n = \\tfrac n2[2a+(n-1)d]$.', 'A geometric progression multiplies by $r$; its sum is $a(r^n-1)/(r-1)$.', 'If $|r| < 1$ the terms shrink fast enough that the infinite sum converges to $a/(1-r)$.'],
};
export const SeqMission = () => <RoundsMission cfg={seqCfg} />;

/* ===================================================== Polynomials — arch */
interface PoR { c: (k: number) => number[]; goal: 'factor' | 'remainder'; a: number; rem: number; title: string; show: string }
function ArchScene({ R, p, t, phase }: SceneProps<PoR>) {
  const co = R.c(p.k); const pl = plane(1000, 420, -4, 5, -12, 12, 24); const f = (x: number) => M.polyEval(co, x); const xs = Array.from({ length: 181 }, (_, i) => -4 + (i / 180) * 9); const rv = M.polyEval(co, R.a);
  const k = phase === 'plan' ? 1 : Math.min(1, t / 1.2); const pts = xs.filter((_, i) => i / 180 <= k).map((x) => `${pl.X(x)},${pl.Y(Math.max(-12, Math.min(12, f(x))))}`).join(' ');
  const q = M.synth(co, R.a);
  return (
    <Board h={420} label="Graph of the polynomial with the test point marked">
      <Paper pl={pl} xs={1} ys={4} />
      <line x1={pl.X(R.a)} x2={pl.X(R.a)} y1={pl.Y(-12)} y2={pl.Y(12)} stroke={TGT} strokeDasharray="5 5" strokeWidth="2" /><Mono x={pl.X(R.a) + 6} y={pl.Y(11)} size={12} fill={TGT}>x = {R.a}</Mono>
      <polyline points={pts} fill="none" stroke={USER} strokeWidth="3.5" strokeLinejoin="round" />
      <circle cx={pl.X(R.a)} cy={pl.Y(Math.max(-12, Math.min(12, rv)))} r="7" fill={Math.abs(rv - R.rem) < 0.05 ? OK : BAD} stroke="#111" strokeWidth="2" />
      <Mono x={20} y={28} size={14} fill={USER}>{R.show}</Mono><Mono x={20} y={52} size={14}>p({R.a}) = {fx(rv)} = remainder on dividing by (x {R.a < 0 ? '+' : '−'} {Math.abs(R.a)})</Mono>
      <Mono x={20} y={76} size={13} fill="#8a95a1">synthetic division: coefficients {co.map((x) => fx(x)).join(', ')} → quotient {q.q.map((x) => fx(x)).join(', ')} remainder {fx(q.rem)}</Mono>
    </Board>
  );
}
const archCfg: RoundsCfg<PoR> = {
  rounds: () => [
    { goal: 'factor', a: 2, rem: 0, c: (k) => [1, -3, k, 2], title: 'Factor theorem', show: 'p(x) = x³ − 3x² + kx + 2' },
    { goal: 'remainder', a: -1, rem: -4, c: (k) => [2, 1, k, -1], title: 'Remainder theorem', show: 'p(x) = 2x³ + x² + kx − 1' },
    { goal: 'factor', a: 3, rem: 0, c: (k) => [1, k, -5, -3], title: 'Two-way check', show: 'p(x) = x³ + kx² − 5x − 3' },
  ],
  roundTitle: (R) => R.title,
  params: () => [{ id: 'k', label: 'Coefficient k', min: -6, max: 6, step: 0.05, unit: '', init: 0 }],
  info: (R) => R.goal === 'factor' ? `The arch beam is the curve **${R.show}**. It must **touch the ground at x = ${R.a}** — equivalently, **(x ${R.a < 0 ? '+' : '−'} ${Math.abs(R.a)})** must be a **factor** of p(x). Choose k.` : `The arch curve is **${R.show}**. Choose k so that dividing p(x) by **(x + 1)** leaves **remainder ${R.rem}**.`,
  readout: (R, p) => `p(${R.a}) = ${fx(M.polyEval(R.c(p.k), R.a))}  (need ${R.rem})`,
  evaluate: (R, p) => { const v = M.polyEval(R.c(p.k), R.a); const ok = Math.abs(v - R.rem) <= 0.06; return { ok, T: 1.5, msg: ok ? (R.goal === 'factor' ? `p(${R.a}) = 0, so (x ${R.a < 0 ? '+' : '−'} ${Math.abs(R.a)}) divides p(x) exactly: the remainder is zero.` : `Remainder ${R.rem} — the remainder theorem: dividing p(x) by (x − a) leaves p(a).`) : `p(${R.a}) = ${fx(v)} but we need ${R.rem}. The remainder is the value of the polynomial at the test point.` }; },
  Scene: ArchScene,
  formulas: 'Remainder theorem: when $p(x)$ is divided by $(x - a)$ the remainder is $p(a)$.\n\nFactor theorem: $(x - a)$ is a factor of $p(x)$ iff $p(a) = 0$.',
  discoveries: ['Remainder theorem: the remainder of $p(x) \\div (x - a)$ is just $p(a)$ — no long division needed.', 'Factor theorem: $p(a) = 0$ means the curve crosses the axis at $x = a$ and $(x - a)$ divides evenly.', 'Synthetic division gives the quotient and remainder in one pass.'],
};
export const ArchMission = () => <RoundsMission cfg={archCfg} />;

/* ===================================================== Counting vault */
interface CtR { kind: 'perm' | 'comb' | 'prob'; title: string }
function VaultScene({ R, p, t, phase }: SceneProps<CtR>) {
  const v = Math.round(p.v);
  if (R.kind === 'perm') {
    const rows = Array.from({ length: 9 }, (_, i) => M.nPr(10, i + 1));
    return (
      <Board h={380} label="Vault dials and number of possible codes">
        {Array.from({ length: v }, (_, i) => <g key={i} transform={`translate(${80 + i * 100},120)`}><rect width="78" height="110" rx="10" fill="#1d2a3a" stroke="#5b6b82" strokeWidth="2" /><text x="39" y="72" textAnchor="middle" fill={USER} fontSize="46" fontFamily="Georgia,serif">{'ABCDEFGHIJ'[(i * 3 + Math.floor(t * 6 * (phase === 'run' ? 1 : 0))) % 10]}</text></g>)}
        <Mono x={20} y={34} size={14}>code: {v} different letters chosen from 10 (A–J), order matters</Mono><Mono x={20} y={58} size={14} fill={USER}>P(10, {v}) = {M.nPr(10, v).toLocaleString()} codes</Mono>
        {rows.map((x, i) => <g key={i}><rect x={80 + i * 90} y={330 - Math.min(80, (Math.log10(x) / 6) * 80)} width="70" height={Math.min(80, (Math.log10(x) / 6) * 80)} fill={i + 1 === v ? USER : '#34445c'} /><Mono x={115 + i * 90} y={346} anchor="middle" size={10} fill="#7a8aa2">r={i + 1}</Mono></g>)}
        <Mono x={640} y={300} size={11} fill="#7a8aa2">(bar height ∝ log of the number of codes)</Mono>
      </Board>
    );
  }
  if (R.kind === 'comb') {
    const cs = Array.from({ length: 13 }, (_, i) => M.nCr(12, i)); const mx = Math.max(...cs);
    return (
      <Board h={380} label="Committees of size k from 12 people">
        {Array.from({ length: 12 }, (_, i) => <g key={i} transform={`translate(${70 + i * 74},90)`}><circle cy="0" r="14" fill={i < v ? USER : '#34445c'} stroke="#111" /><rect x="-12" y="14" width="24" height="26" rx="8" fill={i < v ? '#c9871a' : '#2a384d'} /></g>)}
        <Mono x={20} y={34} size={14}>pick a committee of k from 12 people (order does not matter)</Mono><Mono x={20} y={58} size={14} fill={USER}>C(12, {v}) = {M.nCr(12, v).toLocaleString()} different committees</Mono>
        {cs.map((x, i) => <g key={i}><rect x={80 + i * 65} y={340 - (x / mx) * 180} width="48" height={(x / mx) * 180} fill={i === v ? USER : '#34445c'} /><Mono x={104 + i * 65} y={358} anchor="middle" size={10} fill="#7a8aa2">{i}</Mono></g>)}
      </Board>
    );
  }
  const pr = M.probTwoRed(v, 10);
  return (
    <Board h={380} label="Bag of ten balls, some red">
      <rect x="320" y="90" width="360" height="230" rx="30" fill="#1d2a3a" stroke="#5b6b82" strokeWidth="3" />
      {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={380 + (i % 5) * 60} cy={160 + Math.floor(i / 5) * 70} r="22" fill={i < v ? BAD : '#e4e9ee'} stroke="#111" strokeWidth="2" />)}
      <Mono x={20} y={34} size={14}>bag of 10 balls · {v} red · draw two without replacement</Mono><Mono x={20} y={58} size={14} fill={USER}>P(both red) = C({v},2)/C(10,2) = {M.nCr(v, 2)}/{M.nCr(10, 2)} = {fx(pr, 4)}</Mono><Mono x={20} y={82} size={14} fill={TGT}>target = 1/3 ≈ 0.3333</Mono>
    </Board>
  );
}
export const vaultCfg: RoundsCfg<CtR> = {
  rounds: () => [{ kind: 'perm', title: 'Vault lock' }, { kind: 'comb', title: 'Committee' }, { kind: 'prob', title: 'Prize draw' }],
  roundTitle: (R) => R.title,
  params: (R) => [{ id: 'v', label: R.kind === 'perm' ? 'Letters in the code r' : R.kind === 'comb' ? 'Committee size k' : 'Red balls in the bag', min: R.kind === 'comb' ? 0 : R.kind === 'prob' ? 0 : 1, max: R.kind === 'comb' ? 12 : 10, step: 1, unit: '', init: R.kind === 'prob' ? 2 : 2 }],
  info: (R) => R.kind === 'perm' ? 'The vault code is **r different letters** taken from A–J (10 letters) in a particular order. The security rule needs **at least 5 000 possible codes**. What is the **smallest r** that meets it?' : R.kind === 'comb' ? 'A committee of **k** is chosen from **12** people. For which **k** is the number of possible committees **greatest**? (This is the busiest day for the selection office.)' : 'A bag holds **10 balls**, some red. Draw **two without replacement**. How many red balls make the probability that **both are red** exactly **1/3**?',
  readout: (R, p) => R.kind === 'perm' ? `P(10, ${p.v}) = ${M.nPr(10, p.v).toLocaleString()}` : R.kind === 'comb' ? `C(12, ${p.v}) = ${M.nCr(12, p.v).toLocaleString()}` : `P(both red) = ${fx(M.probTwoRed(p.v, 10), 4)}`,
  evaluate: (R, p) => { const v = Math.round(p.v); let ok = false, msg = ''; if (R.kind === 'perm') { ok = M.nPr(10, v) >= 5000 && M.nPr(10, v - 1) < 5000; msg = ok ? `P(10,${v}) = ${M.nPr(10, v).toLocaleString()} ≥ 5000, while P(10,${v - 1}) = ${M.nPr(10, v - 1)} is too few. $P(n,r) = n!/(n-r)!$` : M.nPr(10, v) < 5000 ? `Only ${M.nPr(10, v).toLocaleString()} codes — not enough.` : `That works but is not the smallest r.`; } else if (R.kind === 'comb') { ok = v === 6; msg = ok ? 'C(12,6) = 924 is the maximum: $C(n,k) = C(n,n-k)$, so the counts are symmetric and peak in the middle.' : `C(12,${v}) = ${M.nCr(12, v)}. Try the value in the middle — choosing k people is the same as choosing the 12 − k who stay out.`; } else { ok = Math.abs(M.probTwoRed(v, 10) - 1 / 3) < 1e-9; msg = ok ? 'C(6,2)/C(10,2) = 15/45 = 1/3 ✓. Probability = favourable ÷ total, both counted with combinations.' : `P = ${fx(M.probTwoRed(v, 10), 4)}, not 1/3. Favourable ways = C(k, 2).`; } return { ok, T: 1.4, msg }; },
  Scene: VaultScene,
  formulas: 'Permutations (order matters): $P(n, r) = \\dfrac{n!}{(n - r)!}$\n\nCombinations (order does not matter): $C(n, r) = \\dfrac{n!}{r!\\,(n - r)!}$\n\nProbability $= \\dfrac{\\text{favourable}}{\\text{total}}$',
  discoveries: ['Ordered selections are permutations $P(n,r) = n!/(n-r)!$; unordered ones are combinations $C(n,r)$.', '$C(n,r) = C(n,n-r)$ — the counts are symmetric and largest in the middle.', 'Probability of a compound event = favourable combinations ÷ total combinations.'],
};
export const VaultMission = () => <RoundsMission cfg={vaultCfg} />;

/* ===================================================== Binomial — Pascal */
interface BnR { n: number | null; a: number; b: number; target: number; title: string; expr: string }
function PascalScene({ R, p }: SceneProps<BnR>) {
  const n = Math.round(R.n ?? p.n); const k = Math.min(n, Math.round(p.k)); const rows = Math.max(n, 5); const cw = Math.min(58, 900 / (rows + 1));
  return (
    <Board h={440} label="Pascal's triangle with the chosen term highlighted">
      {Array.from({ length: rows + 1 }, (_, i) => Array.from({ length: i + 1 }, (_, j) => { const x = 500 + (j - i / 2) * cw, y = 70 + i * 24; const sel = i === n && j === k; return <g key={`${i}-${j}`}><rect x={x - cw / 2 + 2} y={y - 12} width={cw - 4} height="20" rx="4" fill={sel ? USER : i === n ? '#2c3a52' : '#18212f'} /><Mono x={x} y={y + 3} anchor="middle" size={i > 12 ? 8 : 11} fill={sel ? '#1a1205' : '#aab6c8'}>{M.nCr(i, j)}</Mono></g>; }))}
      <Mono x={20} y={28} size={14}>{R.expr}</Mono><Mono x={20} y={52} size={14} fill={USER}>term k = {k} of row n = {n}: C({n},{k}) · {R.a}^{n - k} · {R.b}^{k} = {M.binomTerm(n, k, R.a, R.b).toLocaleString()}</Mono>
    </Board>
  );
}
export const pascalCfg: RoundsCfg<BnR> = {
  rounds: () => [{ n: null, a: 1, b: 1, target: 35, title: 'Pascal’s triangle', expr: 'coefficient C(n, k) in (1 + x)ⁿ' }, { n: 10, a: 1, b: 1, target: 252, title: 'The middle term', expr: 'terms of (1 + x)¹⁰' }, { n: 5, a: 2, b: 3, target: 720, title: 'Scaled terms', expr: 'terms of (2 + 3x)⁵' }],
  roundTitle: (R) => R.title,
  params: (R) => [...(R.n == null ? [{ id: 'n', label: 'Row n', min: 1, max: 12, step: 1, unit: '', init: 5 }] : []), { id: 'k', label: 'Term index k (power of x)', min: 0, max: R.n ?? 12, step: 1, unit: '', init: 1 }],
  info: (R) => R.n == null ? `Pick **row n** and **position k** in Pascal’s triangle so that the entry C(n, k) equals **${R.target}**. (More than one answer exists — why?)` : R.a === 1 ? `In the expansion of **(1 + x)^${R.n}** find the term (power **k** of x) whose coefficient is the **greatest**, **${R.target}**.` : `In the expansion of **(2 + 3x)^5**, which power **k** of x has coefficient **${R.target}**? (Each term is C(5,k) · 2^(5−k) · 3^k.)`,
  readout: (R, p) => { const n = Math.round(R.n ?? p.n), k = Math.min(n, Math.round(p.k)); return `coefficient = ${M.binomTerm(n, k, R.a, R.b).toLocaleString()}`; },
  evaluate: (R, p) => { const n = Math.round(R.n ?? p.n); const k = Math.round(p.k); const v = k <= n ? M.binomTerm(n, k, R.a, R.b) : 0; const ok = v === R.target; return { ok, T: 1.2, msg: ok ? `Coefficient ${v.toLocaleString()} ✓. The general term of $(a+bx)^n$ is $C(n,k)\\,a^{n-k}(bx)^k$; Pascal’s rows give the $C(n,k)$.` : `You get ${v.toLocaleString()} — need ${R.target.toLocaleString()}. ${R.n == null ? 'Each entry is the sum of the two above it.' : 'The terms rise to the middle and fall again.'}` }; },
  Scene: PascalScene,
  formulas: 'Binomial theorem: $(a + b)^n = \\sum_{k=0}^{n} \\binom{n}{k} a^{n-k} b^k$\n\n$\\binom nk = \\dfrac{n!}{k!(n-k)!}$ and Pascal: $\\binom nk = \\binom{n-1}{k-1} + \\binom{n-1}{k}$',
  discoveries: ['Each entry of Pascal’s triangle is the sum of the two above it, and equals $C(n,k)$.', 'The general term of $(a+bx)^n$ is $C(n,k)\\,a^{n-k}b^k x^k$.', 'Coefficients are symmetric and greatest in the middle.'],
};
export const PascalMission = () => <RoundsMission cfg={pascalCfg} />;

/* ===================================================== Trigonometry — radians */
interface RdR { kind: 'arc' | 'area' | 'conv'; r: number; target: number; title: string; deg?: number }
function SectorScene({ R, p, t, phase }: SceneProps<RdR>) {
  const th = p.th; const cx0 = 360, cy0 = 230, rr = 40 + R.r * 18; const k = phase === 'plan' ? 1 : Math.min(1, t / 1.2); const a = th * k; const ex = cx0 + rr * Math.cos(-a), ey = cy0 + rr * Math.sin(-a);
  const large = a > Math.PI ? 1 : 0; const arcLen = M.arcLength(R.r, th);
  return (
    <Board h={440} label="Circle sector with the chosen angle in radians">
      <circle cx={cx0} cy={cy0} r={rr} fill="none" stroke="#34445c" strokeWidth="2" /><line x1={cx0} y1={cy0} x2={cx0 + rr} y2={cy0} stroke={INK} strokeWidth="2" />
      <path d={`M${cx0} ${cy0} L${cx0 + rr} ${cy0} A${rr} ${rr} 0 ${large} 0 ${ex} ${ey} Z`} fill="rgba(240,180,76,.22)" /><path d={`M${cx0 + rr} ${cy0} A${rr} ${rr} 0 ${large} 0 ${ex} ${ey}`} fill="none" stroke={USER} strokeWidth="5" />
      <line x1={cx0} y1={cy0} x2={ex} y2={ey} stroke={USER} strokeWidth="2.5" /><Mono x={cx0 + 14} y={cy0 - 12} size={14} fill={USER}>θ = {fx(th, 3)} rad ({fx((th * 180) / Math.PI, 1)}°)</Mono><Mono x={cx0 + rr / 2} y={cy0 + 18} anchor="middle" size={12} fill={INK}>r = {R.r} m</Mono>
      <g transform="translate(680,70)"><rect width="290" height="150" fill="#0f1622" stroke="#2c3a52" /><Mono x={12} y={26} size={13}>arc length s = rθ = {fx(arcLen, 2)} m</Mono><Mono x={12} y={52} size={13}>sector area ½r²θ = {fx(M.sectorArea(R.r, th), 2)} m²</Mono><Mono x={12} y={90} size={13} fill={TGT}>{R.kind === 'arc' ? `target arc length ${R.target} m` : R.kind === 'area' ? `target area ${R.target} m²` : `target: ${R.deg}° in radians`}</Mono><Mono x={12} y={116} size={11} fill="#7a8aa2">1 rad = the angle whose arc equals the radius</Mono></g>
    </Board>
  );
}
export const radianCfg: RoundsCfg<RdR> = {
  rounds: () => [{ kind: 'arc', r: 5, target: 12.5, title: 'Arc length' }, { kind: 'area', r: 6, target: 30, title: 'Sector area' }, { kind: 'conv', r: 4, target: M.toRad(135), deg: 135, title: 'Degrees to radians' }],
  roundTitle: (R) => R.title,
  params: () => [{ id: 'th', label: 'Angle θ', min: 0.05, max: 6.2, step: 0.005, unit: 'rad', init: 1 }],
  info: (R) => R.kind === 'arc' ? `A wiper blade of length **${R.r} m** must sweep an arc of exactly **${R.target} m** at its tip. Set the sweep **angle in radians** (±1 %).` : R.kind === 'area' ? `A sprinkler of reach **${R.r} m** must water a **${R.target} m²** sector of lawn. Set the **angle in radians** (±1 %).` : `A turntable must turn through **${R.deg}°**. Set the angle **in radians** (±0.01 rad). Remember: **π rad = 180°**.`,
  readout: (R, p) => `θ = ${fx(p.th, 3)} rad = ${fx((p.th * 180) / Math.PI, 1)}°`,
  evaluate: (R, p) => { const v = R.kind === 'arc' ? M.arcLength(R.r, p.th) : R.kind === 'area' ? M.sectorArea(R.r, p.th) : p.th; const goal = R.kind === 'conv' ? R.target : R.target; const ok = R.kind === 'conv' ? Math.abs(p.th - goal) <= 0.01 : Math.abs(v - goal) / goal <= 0.01; return { ok, T: 1.5, msg: ok ? (R.kind === 'arc' ? `s = rθ = ${R.r} × ${fx(p.th, 3)} = ${fx(v, 2)} m: in radians the arc length is simply radius × angle.` : R.kind === 'area' ? `A = ½r²θ = ${fx(v, 2)} m².` : `${R.deg}° × π/180 = ${fx(goal, 3)} rad = 3π/4.`) : `You get ${fx(v, 3)}, need ${fx(goal, 3)}. ${R.kind === 'conv' ? 'Multiply degrees by π/180.' : R.kind === 'arc' ? 's = rθ ⇒ θ = s / r.' : 'A = ½r²θ ⇒ θ = 2A / r².'}` }; },
  Scene: SectorScene,
  formulas: '$\\theta = \\dfrac{s}{r}$ (radians) ⇒ $s = r\\theta$\n\nSector area $A = \\tfrac12 r^2\\theta$\n\n$180^\\circ = \\pi$ rad, so $\\theta_{rad} = \\theta_{deg}\\times\\dfrac{\\pi}{180}$',
  discoveries: ['A radian is the angle at the centre whose arc length equals the radius: $\\theta = s/r$.', 'With $\\theta$ in radians the formulas are clean: $s = r\\theta$ and $A = \\tfrac12 r^2\\theta$.', '$\\pi$ rad $= 180^\\circ$, so one radian is about $57.3^\\circ$.'],
};
export const RadianMission = () => <RoundsMission cfg={radianCfg} />;

/* ===================================================== Trigonometry — wave matching */
interface WvR { t: [number, number, number]; title: string }
function WaveScene({ R, p, t, phase }: SceneProps<WvR>) {
  const pl = plane(1000, 440, 0, 4 * Math.PI, -4, 4, 28); const mk = (w: [number, number, number], lim = 1) => Array.from({ length: 241 }, (_, i) => { const x = (i / 240) * 4 * Math.PI; return i / 240 <= lim ? `${pl.X(x)},${pl.Y(M.wave(w[0], w[1], w[2], x))}` : null; }).filter(Boolean).join(' ');
  const mine: [number, number, number] = [p.A, p.B, p.ph]; const err = M.waveError(mine, R.t); const k = phase === 'plan' ? 1 : Math.min(1, t / 1.2);
  const ticks = [0, 1, 2, 3, 4].map((m) => m * Math.PI);
  return (
    <Board h={440} label="Target wave and your wave">
      <Paper pl={{ ...pl, x0: 0, x1: 4 * Math.PI }} xs={Math.PI / 2} ys={1} labels={false} />
      {ticks.map((x, i) => <Mono key={i} x={pl.X(x)} y={pl.Y(0) + 16} anchor="middle" size={11} fill="#7a8aa2">{i ? `${i}π` : '0'}</Mono>)}
      <polyline points={mk(R.t)} fill="none" stroke={TGT} strokeWidth="3" strokeDasharray="8 6" />
      <polyline points={mk(mine, k)} fill="none" stroke={err < 0.1 ? OK : USER} strokeWidth="3.5" />
      <Mono x={20} y={28} size={14} fill={USER}>y = {fx(p.A)} sin({fx(p.B)}x {p.ph < 0 ? '−' : '+'} {fx(Math.abs(p.ph), 0)}°)</Mono><Mono x={20} y={52} size={14}>period = 2π/{fx(p.B)} = {fx((2 * Math.PI) / p.B, 2)} · amplitude {fx(p.A)}</Mono><Mono x={20} y={76} size={13} fill={TGT}>dashed = target wave</Mono>
    </Board>
  );
}
export const waveCfg: RoundsCfg<WvR> = {
  rounds: () => [{ t: [2, 1, 0], title: 'Amplitude' }, { t: [1.5, 2, 0], title: 'Period' }, { t: [2.5, 1.5, 90], title: 'Phase shift' }],
  roundTitle: (R) => R.title,
  params: () => [{ id: 'A', label: 'Amplitude A', min: 0.5, max: 4, step: 0.05, unit: '', init: 1 }, { id: 'B', label: 'Frequency B (period = 2π/B)', min: 0.5, max: 4, step: 0.05, unit: '', init: 1 }, { id: 'ph', label: 'Phase shift φ', min: -180, max: 180, step: 5, unit: '°', init: 0 }],
  info: () => 'Tune **A**, **B** and **φ** of **y = A sin(Bx + φ)** until your wave lies on the dashed target. (Sine and cosine are the same wave shifted by 90°.)',
  readout: (R, p) => `mean error = ${fx(M.waveError([p.A, p.B, p.ph], R.t), 3)}`,
  evaluate: (R, p) => { const e = M.waveError([p.A, p.B, p.ph], R.t); const ok = e <= 0.09; return { ok, T: 1.6, msg: ok ? `Matched (error ${fx(e, 3)}). A scales the height, B squeezes the period to 2π/B, and φ slides the wave sideways by −φ/B.` : `Not on the curve yet (error ${fx(e, 2)}). Match the height first, then count how many peaks fit in 4π, then slide.` }; },
  Scene: WaveScene,
  formulas: '$y = A\\sin(Bx + \\varphi)$\n\nAmplitude $|A|$, period $T = \\dfrac{2\\pi}{B}$, phase shift $-\\dfrac{\\varphi}{B}$.\n\n$\\cos x = \\sin(x + 90^\\circ)$',
  discoveries: ['In $y = A\\sin(Bx + \\varphi)$, $A$ sets the height, $B$ the number of cycles per $2\\pi$, and $\\varphi$ the sideways shift.', 'The period of $\\sin Bx$ is $2\\pi/B$.', 'Cosine is sine shifted by $90^\\circ$ ($\\pi/2$ radians).'],
};
export const WaveMission = () => <RoundsMission cfg={waveCfg} />;
