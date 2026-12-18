'use client';
import { RoundsMission, type RoundsCfg } from '../core/Rounds';
import * as P from './models';

const W = 1000;
const Water = ({ y, h, w = W }: { y: number; h: number; w?: number }) => <g><rect x="0" y={y} width={w} height={h} fill="#2f7fa8" opacity=".82" /><rect x="0" y={y} width={w} height="5" fill="#8fc7e6" opacity=".7" /></g>;
const Sky = ({ h, ground }: { h: number; ground: number }) => <g><rect width={W} height={h} fill="#16222b" />{Array.from({ length: 9 }, (_, i) => <line key={i} x1="0" x2={W} y1={20 + i * 40} y2={20 + i * 40} stroke="#1d2e3a" />)}<rect y={ground} width={W} height={h - ground} fill="#2b343c" /><rect y={ground} width={W} height="3" fill="#59636e" /></g>;
const Mono = ({ x, y, children, fill = '#cbd3da', size = 12, anchor = 'start' as const }: { x: number; y: number; children: React.ReactNode; fill?: string; size?: number; anchor?: 'start' | 'middle' | 'end' }) => <text x={x} y={y} fill={fill} fontSize={size} textAnchor={anchor} fontFamily="Consolas, monospace">{children}</text>;

/* ======================================================= Energy Works — loop */
interface LoopR { r: number }
function loopTrack(h: number, r: number) {
  // path in world metres: ramp (curved) from (0,h) to (8,0), flat to loop base, loop, exit run. returns samples with time
  const pts: { x: number; y: number; ph?: number }[] = [];
  const x0 = 0, xb = 9 + h * 0.3;
  for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push({ x: x0 + u * (xb - x0), y: h * (1 - u) * (1 - u) * (1 - u * 0.0) }); }
  const loopX = xb + 4; for (let i = 1; i <= 8; i++) pts.push({ x: xb + (loopX - xb) * (i / 8), y: 0 });
  const fail = P.loopFailAngle(h, r); const maxDeg = fail ?? 360;
  for (let d = 2; d <= Math.min(360, maxDeg); d += 4) { const ph = (d * Math.PI) / 180; pts.push({ x: loopX + r * Math.sin(ph) + 0.0, y: r * (1 - Math.cos(ph)), ph }); }
  if (fail == null) for (let i = 1; i <= 14; i++) pts.push({ x: loopX + i * 1.2, y: 0 });
  let tt = 0; const out = pts.map((p, i) => { if (i > 0) { const q = pts[i - 1]; const ds = Math.hypot(p.x - q.x, p.y - q.y); const v = Math.max(1.2, Math.sqrt(Math.max(0, 2 * P.g * (h - (p.y + q.y) / 2)))); tt += ds / v; } return { ...p, t: tt }; });
  return { pts: out, total: tt, fail, loopX, xb };
}
function LoopScene({ R, p, t, phase }: { R: LoopR; p: Record<string, number>; t: number; phase: string; res: unknown }) {
  const h = p.h; const tr = loopTrack(h, R.r); const s = Math.min(36, 340 / Math.max(h, 2 * R.r + 0.5), 900 / (tr.loopX + R.r + 9)); const gx = 40, gy = 400; const X = (x: number) => gx + x * s; const Y = (y: number) => gy - y * s;
  const cur = phase === 'plan' ? { x: 0, y: h } : (tr.pts.find((q) => q.t >= t) ?? tr.pts[tr.pts.length - 1]);
  const fell = tr.fail != null && t > tr.total; const fx = fell ? Math.min(t - tr.total, 1.6) : 0; const ball = fell ? { x: cur.x, y: Math.max(0, cur.y - 0.5 * P.g * fx * fx) } : cur;
  const v = Math.sqrt(Math.max(0, 2 * P.g * (h - ball.y)));
  return (
    <svg viewBox="0 0 1000 440" className="w-full block" role="img" aria-label="Roller-coaster ramp and vertical loop">
      <Sky h={440} ground={gy} />
      <path d={tr.pts.filter((q) => q.ph == null).map((q, i) => `${i ? 'L' : 'M'}${X(q.x)} ${Y(q.y)}`).join(' ')} fill="none" stroke="#8a95a1" strokeWidth="7" />
      <circle cx={X(tr.loopX)} cy={Y(R.r)} r={R.r * s} fill="none" stroke="#8a95a1" strokeWidth="7" opacity={0.95} />
      <path d={`M${X(tr.loopX)} ${Y(0)} L${X(tr.loopX + 20)} ${Y(0)}`} stroke="#8a95a1" strokeWidth="7" />
      <line x1={X(0)} x2={X(0)} y1={Y(0)} y2={Y(h)} stroke="#4cc9e0" strokeDasharray="4 4" /><Mono x={X(0) + 6} y={Y(h) + 4} fill="#4cc9e0">h = {h.toFixed(1)} m</Mono>
      <Mono x={X(tr.loopX) + R.r * s + 14} y={Y(R.r)} fill="#f0b44c">loop radius r = {R.r} m</Mono>
      <circle cx={X(ball.x)} cy={Y(ball.y) - 7} r="8" fill="#e0462a" stroke="#222" />
      <g transform="translate(620,24)"><rect width="340" height="66" fill="#10161b" stroke="#394552" /><Mono x={10} y={20}>kinetic</Mono><rect x="80" y="10" width={Math.min(250, v * v / (2 * P.g * h || 1) * 250)} height="10" fill="#f0b44c" /><Mono x={10} y={44}>potential</Mono><rect x="80" y="34" width={Math.max(0, Math.min(250, (ball.y / h) * 250))} height="10" fill="#4cc9e0" /><Mono x={10} y={60} size={10}>(ball speed {v.toFixed(1)} m/s)</Mono></g>
    </svg>
  );
}
export const loopCfg: RoundsCfg<LoopR> = {
  rounds: (r) => [{ r: r.pick([2, 2.5]) }, { r: r.pick([3, 3.5]) }, { r: r.pick([4, 4.5]) }],
  roundTitle: (R) => `loop radius ${R.r} m`,
  params: () => [{ id: 'h', label: 'Release height h', min: 1, max: 24, step: 0.1, unit: 'm', init: 4 }],
  info: (R) => `Release the ball from height **h** so it completes the **${R.r} m radius** loop without leaving the track (no friction). Too low and it falls off at the top; too high is wasteful.`,
  readout: (R, p) => `speed at bottom v = ${Math.sqrt(2 * P.g * p.h).toFixed(1)} m/s · KE at bottom = ${(0.5 * 1 * 2 * P.g * p.h).toFixed(1)} J per kg`,
  evaluate: (R, p) => { const tr = loopTrack(p.h, R.r); const ok = tr.fail == null && p.h <= P.minLoopHeight(R.r) + 3; return { ok, T: tr.total + (tr.fail != null ? 2.2 : 0.8), msg: tr.fail != null ? `The ball peeled off at ${tr.fail.toFixed(0)}° round the loop — at that point the track can no longer push on it. It needs more energy: raise h.` : ok ? 'Loop completed! Energy conservation: mgh = mg(2r) + ½mv² at the top — and the ball just needs v² ≥ g r there.' : `It completes the loop, but ${(p.h - P.minLoopHeight(R.r)).toFixed(1)} m of extra height is wasted as speed — try to get within 3 m of the minimum.` } },
  Scene: LoopScene as never,
  formulas: '$mgh = \\tfrac12 mv^2$ (no friction)\n\nAt the top of the loop the track force $N \\ge 0$ ⇒ $v^2 \\ge g r$.\n\nAt the top: $mgh = mg(2r) + \\tfrac12 m v^2$ ⇒ $h_{min} = 2.5\\,r$',
  discoveries: ['Energy is conserved: $mgh = \\tfrac12 mv^2$ — mass cancels, so every ball needs the same height.', 'To stay on the track at the top, $v^2 \\ge gr$; combined with energy conservation this gives $h_{min} = 2.5\\,r$.', 'Height is stored energy: more height than needed does not help — it only turns into extra speed.'],
};
export const LoopMission = () => <RoundsMission cfg={loopCfg} />;

/* ======================================================= Energy Works — rough floor */
interface SlideR { mu: number; D: number; surface: string }
function slideKin(h: number, mu: number) { const th = (30 * Math.PI) / 180; const L = h / Math.sin(th); const a = P.g * Math.sin(th); const t1 = Math.sqrt((2 * L) / a); const v = Math.sqrt(2 * P.g * h); const t2 = v / (mu * P.g); return { L, t1, v, t2, dStop: P.slideStopDistance(h, mu) }; }
const slideTs = (R: SlideR, h: number) => { const k = slideKin(h, R.mu); const nat = k.t1 + k.t2 + 0.6; return { T: Math.min(nat, 5.5), ts: nat / Math.min(nat, 5.5) }; };
function SlideScene({ R, p, t: t0 }: { R: SlideR; p: Record<string, number>; t: number; phase: string }) {
  const h = p.h; const k = slideKin(h, R.mu); const t = t0 * slideTs(R, h).ts; const s = 7; const gx = 70, gy = 360; const baseX = gx + 22 * s * 0 + 190;
  let x: number, y: number; // metres; ramp: along incline then floor
  const th = (30 * Math.PI) / 180;
  if (t < k.t1) { const d = 0.5 * P.g * Math.sin(th) * t * t; x = -(k.L - d) * Math.cos(th); y = (k.L - d) * Math.sin(th); } else { const tt = Math.min(t - k.t1, k.t2); x = k.v * tt - 0.5 * R.mu * P.g * tt * tt; y = 0; }
  const X = (m: number) => baseX + m * s; const Y = (m: number) => gy - m * s;
  return (
    <svg viewBox="0 0 1000 400" className="w-full block" role="img" aria-label="Crate sliding down a ramp onto a rough floor">
      <Sky h={400} ground={gy} />
      <path d={`M${X(-h / Math.tan(th))} ${gy} L${X(0)} ${gy} L${X(0)} ${Y(0)} L${X(-h / Math.tan(th))} ${Y(h)} Z`} fill="#3a4651" stroke="#59636e" /><path d={`M${X(-h / Math.tan(th))} ${Y(h)} L${X(0)} ${gy}`} stroke="#9aa7b3" strokeWidth="3" />
      <rect x={X(0)} y={gy} width={900 - X(0)} height="6" fill="#8a6d3b" />{Array.from({ length: 22 }, (_, i) => <line key={i} x1={X(0) + i * 32} x2={X(0) + i * 32 + 10} y1={gy + 12} y2={gy + 6} stroke="#8a6d3b" />)}
      <rect x={X(R.D - 1.5)} y={gy - 26} width={3 * s} height="26" fill="rgba(95,211,141,.25)" stroke="#5fd38d" strokeDasharray="4 3" /><Mono x={X(R.D)} y={gy - 32} anchor="middle" fill="#5fd38d" size={11}>stop zone {R.D - 1.5}–{R.D + 1.5} m</Mono>
      <g transform={t < k.t1 ? `rotate(-30 ${X(x)} ${Y(y)})` : ''}><rect x={X(x) - 14} y={Y(y) - 26} width="28" height="26" fill="#c9a24a" stroke="#6b5420" /><line x1={X(x) - 14} x2={X(x) + 14} y1={Y(y) - 13} y2={Y(y) - 13} stroke="#6b5420" /></g>
      <Mono x={X(-h / Math.tan(th)) + 4} y={Y(h) - 8} fill="#4cc9e0">h = {h.toFixed(1)} m</Mono>
      <Mono x={X(14)} y={gy + 30} fill="#cbd3da">{R.surface}  (μ = {R.mu})</Mono>
    </svg>
  );
}
export const slideCfg: RoundsCfg<SlideR> = {
  rounds: (r) => [{ mu: 0.5, D: r.int(14, 22), surface: 'dry concrete' }, { mu: 0.25, D: r.int(24, 34), surface: 'wet steel plate' }, { mu: 0.1, D: r.int(30, 45), surface: 'oiled floor' }],
  roundTitle: (R) => R.surface,
  params: () => [{ id: 'h', label: 'Starting height h', min: 0.5, max: 12, step: 0.1, unit: 'm', init: 3 }],
  info: (R) => `A crate slides down a smooth ramp and then along a rough floor (friction μ = **${R.mu}**). Choose the starting height so it stops inside the **${R.D} m ± 1.5 m** zone.`,
  readout: (R, p) => `speed at ramp bottom ${Math.sqrt(2 * P.g * p.h).toFixed(2)} m/s → stops after ${(p.h / R.mu).toFixed(1)} m`,
  evaluate: (R, p) => { const k = slideKin(p.h, R.mu); const ok = Math.abs(k.dStop - R.D) <= 1.5; return { ok, T: slideTs(R, p.h).T, msg: ok ? `It stopped at ${k.dStop.toFixed(1)} m. Work–energy: all the lost potential energy mgh was turned into heat by friction, μmg·d.` : k.dStop < R.D ? `It stopped ${(R.D - k.dStop).toFixed(1)} m short of the zone. Release it higher.` : `It slid ${(k.dStop - R.D).toFixed(1)} m too far. Release it lower.` } },
  Scene: SlideScene as never,
  formulas: 'Work–energy principle: $\\Delta KE = W_{net}$\n\nOn the rough floor: $0 - \\tfrac12 mv^2 = -\\mu m g\\, d$\n\nand $\\tfrac12 mv^2 = mgh$ at the bottom of the ramp ⇒ $d = h/\\mu$ (mass cancels)',
  discoveries: ['Work–energy principle: net work done = change in kinetic energy.', 'Friction does negative work $-\\mu m g d$; setting it equal to the kinetic energy gives the stopping distance $d = h/\\mu$.', 'The mass of the crate cancels — a heavy crate and a light one stop at the same place.'],
};
export const SlideMission = () => <RoundsMission cfg={slideCfg} />;

/* ======================================================= Harbour — Archimedes */
interface ShipR { load: 'sea' | 'fresh' | 'brine'; sail: 'sea' | 'fresh' | 'brine'; story: string }
const SHIP = { w: 8, L: 30, hull: 2e5, dMax: 4 };
const RHO_OF = (k: string) => (P.RHO as Record<string, number>)[k];
function ShipScene({ R, p, t, phase }: { R: ShipR; p: Record<string, number>; t: number; phase: string }) {
  const m = SHIP.hull + p.cargo * 1000; const sailing = phase !== 'plan' && t >= 1.2;
  const rho = sailing ? RHO_OF(R.sail) : RHO_OF(R.load); const d = P.draft(m, rho, SHIP.w, SHIP.L);
  const bob = phase === 'plan' ? 0 : Math.sin(t * 6) * Math.max(0, 1 - Math.max(0, t - 1.2) / 1.6) * 4;
  const s = 40, wl = 230 + bob, x0 = 260, wpx = 440, hullH = 5.2 * s, top = wl + d * s - hullH, crates = Math.round(p.cargo / 80);
  return (
    <svg viewBox="0 0 1000 380" className="w-full block" role="img" aria-label="Cargo barge floating at its draft">
      <rect width={W} height="380" fill="#16222b" />
      <path d={`M${x0} ${top} L${x0 + wpx} ${top} L${x0 + wpx - 34} ${top + hullH} L${x0 + 34} ${top + hullH} Z`} fill="#8a3b2a" stroke="#2a120c" />
      <rect x={x0} y={top} width={wpx} height="6" fill="#5c261a" />
      {Array.from({ length: Math.min(crates, 24) }, (_, i) => <rect key={i} x={x0 + 24 + (i % 8) * 38} y={top - 22 - Math.floor(i / 8) * 22} width="35" height="20" fill={['#e0462a', '#c9a24a', '#4cc9e0', '#5fd38d'][i % 4]} stroke="#222" />)}
      <rect x={x0 + wpx - 84} y={top - 64} width="56" height="58" fill="#d9dee3" stroke="#222" /><rect x={x0 + wpx - 76} y={top - 56} width="40" height="14" fill="#4cc9e0" />
      <Water y={230} h={150} />
      <path d={`M${x0 + 8} ${wl + 6} L${x0 + wpx - 8} ${wl + 6}`} stroke="#8fc7e6" opacity=".5" />
      <Mono x={20} y={32} fill="#cbd3da" size={14}>{sailing ? `Now sailing in ${R.sail} water (ρ = ${RHO_OF(R.sail)} kg/m³)` : `Loading in ${R.load} water (ρ = ${RHO_OF(R.load)} kg/m³)`}</Mono>
      <Mono x={20} y={58} fill="#4cc9e0" size={14}>draft = {d.toFixed(2)} m   (load line at {SHIP.dMax.toFixed(1)} m)</Mono>
      <Mono x={20} y={84} fill="#f0b44c" size={13}>weight = {((m * P.g) / 1e6).toFixed(2)} MN   upthrust = {(P.upthrust(rho, d * SHIP.w * SHIP.L) / 1e6).toFixed(2)} MN</Mono>
      <g transform="translate(900,120)"><rect x="-18" y="0" width="36" height={4.6 * s} fill="#10161b" stroke="#394552" /><rect x="-18" y="0" width="36" height={Math.min(4.6, d) * s} fill={d > SHIP.dMax ? '#ee6a4a' : 'rgba(76,201,224,.55)'} /><line x1="-24" x2="24" y1={SHIP.dMax * s} y2={SHIP.dMax * s} stroke="#ee6a4a" strokeWidth="2" /><line x1="-24" x2="24" y1={3.85 * s} y2={3.85 * s} stroke="#5fd38d" strokeWidth="2" /><Mono x={0} y={-8} anchor="middle" size={10}>draft gauge</Mono><Mono x={-30} y={SHIP.dMax * s + 4} anchor="end" size={10} fill="#ee6a4a">limit</Mono></g>
    </svg>
  );
}
export const shipCfg: RoundsCfg<ShipR> = {
  rounds: () => [
    { load: 'sea', sail: 'sea', story: 'Fill the barge in the **sea port** so the draft just reaches the load line.' },
    { load: 'fresh', sail: 'fresh', story: 'Now a **river port**: fresh water is less dense, so the barge sits lower for the same cargo.' },
    { load: 'brine', sail: 'brine', story: 'A **brine lake port** (ρ = 1100 kg/m³): even denser water. How much more can the barge carry?' },
  ],
  roundTitle: (R) => `${R.load} water`,
  params: () => [{ id: 'cargo', label: 'Cargo mass', min: 0, max: 1000, step: 5, unit: 't', init: 200 }],
  info: (R) => `Barge 30 m × 8 m, empty mass 200 t, **load line at 4.0 m draft**. ${R.story} Aim for a draft between **3.85 m and 4.00 m** in the water it ends up in.`,
  readout: (R, p) => `draft ${P.draft(SHIP.hull + p.cargo * 1000, RHO_OF(R.sail), SHIP.w, SHIP.L).toFixed(2)} m in ${R.sail} water`,
  evaluate: (R, p) => { const d = P.draft(SHIP.hull + p.cargo * 1000, RHO_OF(R.sail), SHIP.w, SHIP.L); const ok = d >= 3.85 && d <= 4.0; return { ok, T: 3.2, msg: d > 4.0 ? `Overloaded: draft ${d.toFixed(2)} m is past the load line — the ship would be unsafe. Remove cargo.` : d < 3.85 ? `Safe but only ${(d / 4 * 100).toFixed(0)} % utilised (${d.toFixed(2)} m). Add cargo until the draft is 3.85–4.00 m.` : `Draft ${d.toFixed(2)} m — fully loaded and safe. Floating means upthrust = weight: $ρ g V_{sub} = Mg$.` } },
  Scene: ShipScene as never,
  formulas: 'Floating: upthrust = weight\n\n$\\rho_{water}\\, g\\, (w L d) = (M_{hull} + M_{cargo})\\, g$\n\n⇒ draft $d = \\dfrac{M}{\\rho\\, w L}$',
  discoveries: ['Archimedes: a floating body displaces water whose weight equals its own weight (upthrust = weight).', 'Draft $d = M/(\\rho w L)$: denser water supports the same ship higher — that is why sea ships sit higher than in rivers.', 'Moving from sea to river raises the draft by about 2.5 %: load lines (Plimsoll marks) differ for each water.'],
};
export const ShipMission = () => <RoundsMission cfg={shipCfg} />;

/* ======================================================= Signal Station — intensity */
interface IntR { P: number; lo: number; hi: number; what: string }
function WaveRings({ cx, cy, t, speed, n, maxR, color }: { cx: number; cy: number; t: number; speed: number; n: number; maxR: number; color: string }) {
  return <g>{Array.from({ length: n }, (_, i) => { const r = ((t * speed + (i * maxR) / n) % maxR); return <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="2" opacity={1 - r / maxR} />; })}</g>;
}
function IntScene({ R, p, t }: { R: IntR; p: Record<string, number>; t: number; phase: string }) {
  const I = P.intensity(R.P, p.r); const s = 18; const x0 = 90; const lx = x0 + p.r * s;
  return (
    <svg viewBox="0 0 1000 300" className="w-full block" role="img" aria-label="Loudspeaker and a listener at distance r">
      <rect width={W} height="300" fill="#16222b" /><rect y="230" width={W} height="70" fill="#2b343c" />
      <WaveRings cx={x0} cy={150} t={t + 1} speed={90} n={7} maxR={Math.max(60, lx - x0 + 40)} color="#4cc9e0" />
      <rect x={x0 - 28} y="116" width="40" height="68" fill="#3a444e" stroke="#59636e" /><circle cx={x0 - 8} cy="150" r="14" fill="#1d2126" stroke="#9aa7b3" /><circle cx={x0 - 8} cy="150" r="5" fill="#9aa7b3" />
      <line x1={x0} x2={lx} y1="214" y2="214" stroke="#f0b44c" /><Mono x={(x0 + lx) / 2} y={206} anchor="middle" fill="#f0b44c">r = {p.r.toFixed(1)} m</Mono>
      <g transform={`translate(${lx},150)`}><circle cy="-34" r="12" fill="#e8b88d" /><rect x="-12" y="-20" width="24" height="46" rx="6" fill="#2f7d95" /></g>
      <Mono x={20} y={30} size={14} fill="#cbd3da">Speaker power P = {R.P} W</Mono><Mono x={20} y={54} size={14} fill="#4cc9e0">I = P / 4πr² = {I.toFixed(3)} W/m²   ({P.decibel(I).toFixed(0)} dB)</Mono>
      <rect x="20" y="70" width="320" height="12" fill="#10161b" stroke="#394552" /><rect x={20 + (R.lo / (R.hi * 2.2)) * 320} y="70" width={((R.hi - R.lo) / (R.hi * 2.2)) * 320} height="12" fill="rgba(95,211,141,.35)" stroke="#5fd38d" /><rect x="20" y="70" width={Math.min(320, (I / (R.hi * 2.2)) * 320)} height="12" fill="#4cc9e0" opacity=".85" />
    </svg>
  );
}
export const intCfg: RoundsCfg<IntR> = {
  rounds: (r) => [{ P: 40, lo: 0.1, hi: 0.2, what: 'a classroom speaker' }, { P: r.pick([100, 150]), lo: 0.05, hi: 0.08, what: 'a concert stage' }, { P: r.pick([300, 500]), lo: 0.02, hi: 0.03, what: 'a stadium' }],
  roundTitle: (R) => R.what,
  params: () => [{ id: 'r', label: 'Listener distance r', min: 0.5, max: 40, step: 0.1, unit: 'm', init: 3 }],
  info: (R) => `A speaker radiates **${R.P} W** equally in all directions. Place the listener so that the intensity is between **${R.lo} and ${R.hi} W/m²** — loud enough to hear, quiet enough to be safe.`,
  readout: (R, p) => `I = ${P.intensity(R.P, p.r).toFixed(4)} W/m²`,
  evaluate: (R, p) => { const I = P.intensity(R.P, p.r); const ok = I >= R.lo && I <= R.hi; return { ok, T: 2.5, msg: ok ? `Intensity ${I.toFixed(3)} W/m² is in the band. Notice: double the distance → a quarter of the intensity (inverse-square law).` : I > R.hi ? `Too loud (${I.toFixed(3)} W/m²). Move the listener away.` : `Too quiet (${I.toFixed(3)} W/m²). Move closer.` } },
  Scene: IntScene as never,
  formulas: 'Intensity = power per unit area: $I = \\dfrac{P}{A}$\n\nSpherical wave: $A = 4\\pi r^2$ ⇒ $I = \\dfrac{P}{4\\pi r^2}$ and $I \\propto \\dfrac{1}{r^2}$',
  discoveries: ['Intensity is power per unit area, $I = P/A$.', 'A point source spreads over a sphere of area $4\\pi r^2$, so $I \\propto 1/r^2$ — doubling the distance quarters the intensity.', 'To hit a target intensity: $r = \\sqrt{P/(4\\pi I)}$.'],
};
export const IntensityMission = () => <RoundsMission cfg={intCfg} />;

/* ======================================================= Signal Station — Doppler */
interface DopR { f: number; target: number; dir: 'approach' | 'recede'; v: number }
function DopScene({ R, p, t, phase }: { R: DopR; p: Record<string, number>; t: number; phase: string }) {
  const vs = p.vs; const sc = 2.2; const tt = phase === 'plan' ? 0 : t; const startX = R.dir === 'approach' ? 60 : 620; const dirn = R.dir === 'approach' ? 1 : -1;
  const srcX = startX + dirn * vs * sc * tt * 0.9; const waves: React.ReactNode[] = [];
  const emitEvery = 0.16; const nEmit = Math.floor(tt / emitEvery);
  for (let i = Math.max(0, nEmit - 26); i <= nEmit; i++) { const te = i * emitEvery; const cx = startX + dirn * vs * sc * te * 0.9; const r = R.v * sc * 0.9 * (tt - te) * 0.42; if (r > 0 && r < 900) waves.push(<circle key={i} cx={cx} cy="150" r={r} fill="none" stroke="#4cc9e0" strokeWidth="1.5" opacity=".75" />); }
  const obsX = R.dir === 'approach' ? 900 : 120;
  return (
    <svg viewBox="0 0 1000 300" className="w-full block" role="img" aria-label="Moving siren and its wavefronts">
      <rect width={W} height="300" fill="#16222b" /><rect y="190" width={W} height="110" fill="#2b343c" />{waves}
      <g transform={`translate(${srcX},152)`}><rect x="-34" y="-8" width="68" height="26" rx="4" fill="#d9dee3" stroke="#222" /><rect x="-34" y="-8" width="68" height="7" fill="#ee6a4a" /><circle cx="-18" cy="20" r="7" fill="#1d2126" /><circle cx="18" cy="20" r="7" fill="#1d2126" /><rect x="-6" y="-14" width="12" height="6" fill={Math.floor(tt * 6) % 2 ? '#ee6a4a' : '#4cc9e0'} /></g>
      <g transform={`translate(${obsX},150)`}><circle cy="-30" r="11" fill="#e8b88d" /><rect x="-11" y="-17" width="22" height="42" rx="6" fill="#2f7d95" /></g>
      <Mono x={20} y={30} size={14}>emitted f = {R.f} Hz · sound speed {R.v} m/s</Mono><Mono x={20} y={54} size={14} fill="#f0b44c">car speed = {vs.toFixed(1)} m/s ({(vs * 3.6).toFixed(0)} km/h) — {R.dir === 'approach' ? 'approaching you' : 'moving away from you'}</Mono>
    </svg>
  );
}
export const dopCfg: RoundsCfg<DopR> = {
  rounds: (r) => { const f = r.pick([400, 500, 600]); const f3 = r.pick([700, 800]); const v3 = r.pick([12, 24, 36]); return [
    { f, v: 340, dir: 'approach' as const, target: Math.round(P.dopplerApproach(f, 340, 20)) },
    { f, v: 340, dir: 'recede' as const, target: Math.round(P.dopplerRecede(f, 340, 30)) },
    { f: f3, v: 340, dir: 'approach' as const, target: Math.round(P.dopplerApproach(f3, 340, v3)) }]; },
  roundTitle: (R) => R.dir,
  params: () => [{ id: 'vs', label: 'Siren vehicle speed', min: 0, max: 60, step: 0.5, unit: 'm/s', init: 10 }],
  info: (R) => `A siren emits **${R.f} Hz**. Drive the vehicle ${R.dir === 'approach' ? 'towards' : 'away from'} the listener at the speed that makes them hear **${R.target} Hz** (±3 Hz). Wavefronts bunch up ahead of a moving source and stretch out behind it.`,
  readout: (R, p) => `listener hears ${(R.dir === 'approach' ? P.dopplerApproach(R.f, R.v, p.vs) : P.dopplerRecede(R.f, R.v, p.vs)).toFixed(1)} Hz`,
  evaluate: (R, p) => { const fo = R.dir === 'approach' ? P.dopplerApproach(R.f, R.v, p.vs) : P.dopplerRecede(R.f, R.v, p.vs); const ok = Math.abs(fo - R.target) <= 3; return { ok, T: 4, msg: ok ? `Heard ${fo.toFixed(0)} Hz — matches ${R.target}. Approaching raises the pitch, receding lowers it.` : fo > R.target ? `Heard ${fo.toFixed(0)} Hz — pitch too ${R.dir === 'approach' ? 'high, slow the car down' : 'high, drive faster away so it drops'}.` : `Heard ${fo.toFixed(0)} Hz — pitch too ${R.dir === 'approach' ? 'low, speed up' : 'low, slow down'}.` } },
  Scene: DopScene as never,
  formulas: 'Source moving at $v_s$, sound speed $v$:\n\nApproaching: $f_{obs} = f\\,\\dfrac{v}{v - v_s}$\n\nReceding: $f_{obs} = f\\,\\dfrac{v}{v + v_s}$',
  discoveries: ['Waves from a moving source are crowded in front (shorter wavelength → higher pitch) and spread behind.', 'Approaching: $f_{obs} = f\\,v/(v - v_s)$; receding: $f_{obs} = f\\,v/(v + v_s)$.', 'Inverting the formula gives the source speed from the pitch change — the principle of the police radar gun.'],
};
export const DopplerMission = () => <RoundsMission cfg={dopCfg} />;

/* ======================================================= Ion Lab — deflection */
interface DefR { vx: number; y: number; part: string }
const PL = { L: 0.05, d: 0.02 };
function DefScene({ R, p, t, phase }: { R: DefR; p: Record<string, number>; t: number; phase: string }) {
  const yEnd = P.plateDeflection(P.E_CHARGE, 9.109e-31, p.V, PL.d, PL.L, R.vx); const sy = 10000; const cy = 200; const x0 = 180, len = 440;
  const traj = (u: number) => cy + yEnd * u * u * sy; const slope = (2 * yEnd * sy) / len;
  const prog = phase === 'plan' ? 0 : Math.min(1, t / 2.4); let bx: number, by: number;
  if (prog < 0.2) { bx = 60 + (prog / 0.2) * (x0 - 60); by = cy; } else if (prog < 0.6) { const u = (prog - 0.2) / 0.4; bx = x0 + u * len; by = traj(u); } else { const k = (prog - 0.6) / 0.4; bx = x0 + len + k * 240; by = traj(1) + slope * k * 240; }
  const pts = Array.from({ length: 21 }, (_, i) => `${x0 + (i / 20) * len},${traj(i / 20)}`).join(' ');
  const slotY = cy + R.y * sy; const hit = Math.abs(yEnd - R.y) <= Math.max(0.04 * R.y, 0.00005); const gap = (PL.d * sy) / 2;
  return (
    <svg viewBox="0 0 1000 370" className="w-full block" role="img" aria-label="Charged particle deflected between parallel plates">
      <rect width={W} height="370" fill="#16222b" />
      <rect x="40" y={cy - 14} width="70" height="28" fill="#3a444e" stroke="#59636e" /><Mono x={75} y={cy - 22} anchor="middle" size={11}>{R.part} gun</Mono>
      <rect x={x0} y={cy - gap - 12} width={len} height="12" fill="#8a95a1" /><rect x={x0} y={cy + gap} width={len} height="12" fill="#8a95a1" />
      <Mono x={x0 + len / 2} y={cy - gap - 18} anchor="middle" size={12} fill="#ee6a4a">+ {p.V.toFixed(0)} V</Mono><Mono x={x0 + len / 2} y={cy + gap + 28} anchor="middle" size={12} fill="#4cc9e0">0 V</Mono>
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1={x0 + 25 + i * 48} x2={x0 + 25 + i * 48} y1={cy - gap} y2={cy + gap} stroke="#ee6a4a" opacity=".22" />)}
      <polyline points={pts} fill="none" stroke="#4cc9e0" strokeDasharray="3 3" opacity=".6" /><line x1={x0 + len} y1={traj(1)} x2={x0 + len + 240} y2={traj(1) + slope * 240} stroke="#4cc9e0" strokeDasharray="3 3" opacity=".6" />
      <rect x={x0 + len + 14} y="70" width="12" height="270" fill="#3a444e" /><rect x={x0 + len + 12} y={slotY - 5} width="16" height="10" fill={hit && phase === 'done' ? '#5fd38d' : '#10161b'} stroke="#f0b44c" /><Mono x={x0 + len + 34} y={slotY + 4} size={11} fill="#f0b44c">slot</Mono>
      <circle cx={bx} cy={by} r="5" fill="#fff" stroke="#4cc9e0" />
      <Mono x={20} y={30} size={14}>entry speed {(R.vx / 1e7).toFixed(1)}×10⁷ m/s · plates 5 cm long, 2 cm apart</Mono><Mono x={20} y={52} size={14} fill="#f0b44c">exit deflection y = {(yEnd * 1000).toFixed(2)} mm   (slot at {(R.y * 1000).toFixed(2)} mm)</Mono>
    </svg>
  );
}
export const defCfg: RoundsCfg<DefR> = {
  rounds: (r) => { const mk = (vx: number) => ({ vx, y: +(P.plateDeflection(P.E_CHARGE, 9.109e-31, r.pick([60, 90, 140, 200]), PL.d, PL.L, vx)).toFixed(5), part: 'electron' }); return [mk(2e7), mk(3e7), mk(1.5e7)]; },
  roundTitle: (R) => `v = ${(R.vx / 1e7).toFixed(1)}×10⁷ m/s`,
  params: () => [{ id: 'V', label: 'Plate voltage V', min: 0, max: 400, step: 1, unit: 'V', init: 50 }],
  info: (R) => `An electron beam enters the plates at **${(R.vx / 1e7).toFixed(1)}×10⁷ m/s**. Set the plate voltage so the beam exits exactly through the target slot, **${(R.y * 1000).toFixed(2)} mm** off-axis (within 4 %).`,
  readout: (R, p) => `E = V/d = ${(p.V / PL.d).toFixed(0)} V/m · a = ${((P.E_CHARGE * p.V) / (9.109e-31 * PL.d)).toExponential(2)} m/s²`,
  evaluate: (R, p) => { const y = P.plateDeflection(P.E_CHARGE, 9.109e-31, p.V, PL.d, PL.L, R.vx); const ok = Math.abs(y - R.y) <= Math.max(0.04 * R.y, 0.00005); return { ok, T: 2.6, msg: ok ? `Through the slot at ${(y * 1000).toFixed(2)} mm. The field gives a constant sideways acceleration while the forward speed stays constant — a parabola, exactly like projectile motion.` : y < R.y ? `Deflected ${(y * 1000).toFixed(2)} mm — not enough. Raise V.` : `Deflected ${(y * 1000).toFixed(2)} mm — too much. Lower V.` } },
  Scene: DefScene as never,
  formulas: 'Field between plates: $E = V/d$, force $F = qE$, acceleration $a = qE/m$.\n\nTime in the plates $t = L/v_x$, sideways $y = \\tfrac12 a t^2 = \\dfrac{qV}{2md}\\left(\\dfrac{L}{v_x}\\right)^2$',
  discoveries: ['In a uniform field $E = V/d$ a charge feels a constant force $qE$ — constant acceleration sideways.', 'The forward motion is unaffected, so the path is a parabola: $y = \\tfrac12 (qE/m)(L/v_x)^2$.', 'Deflection ∝ V and ∝ 1/v² — the working principle of the cathode-ray oscilloscope.'],
};
export const DeflectMission = () => <RoundsMission cfg={defCfg} />;

/* ======================================================= Ion Lab — Coulomb balance */
interface CouR { q1: number; q2: number; d: number }
function CouScene({ R, p, t, phase }: { R: CouR; p: Record<string, number>; t: number; phase: string }) {
  const x = p.x; const sc = 780 / R.d; const X = (m: number) => 110 + m * sc;
  const F1 = (P.COULOMB_K * R.q1 * 1e-12) / (x * x), F2 = (P.COULOMB_K * R.q2 * 1e-12) / ((R.d - x) ** 2);
  const mx = Math.max(F1, F2); const net = (F1 - F2) / mx; const run = phase === 'plan' ? 0 : Math.min(t, 2.2);
  const xt = Math.max(0.12, Math.min(R.d - 0.12, x + net * 0.35 * run * run)); const bx = X(xt);
  const arrow = (len: number, dir: number, y: number, c: string) => <g stroke={c} strokeWidth="3" fill="none"><line x1={bx} x2={bx + dir * len} y1={y} y2={y} /><path d={`M${bx + dir * len} ${y} l${-dir * 9} -5 M${bx + dir * len} ${y} l${-dir * 9} 5`} /></g>;
  return (
    <svg viewBox="0 0 1000 260" className="w-full block" role="img" aria-label="Test charge between two fixed charges">
      <rect width={W} height="260" fill="#16222b" /><line x1={X(0)} x2={X(R.d)} y1="170" y2="170" stroke="#394552" strokeWidth="3" />
      <circle cx={X(0)} cy="170" r={10 + R.q1 * 2} fill="#ee6a4a" /><Mono x={X(0)} y={175} anchor="middle" fill="#2a0d06" size={14}>+</Mono><Mono x={X(0)} y={215} anchor="middle" size={12}>q₁ = +{R.q1} µC</Mono>
      <circle cx={X(R.d)} cy="170" r={10 + R.q2 * 2} fill="#ee6a4a" /><Mono x={X(R.d)} y={175} anchor="middle" fill="#2a0d06" size={14}>+</Mono><Mono x={X(R.d)} y={215} anchor="middle" size={12}>q₂ = +{R.q2} µC</Mono>
      <circle cx={bx} cy="170" r="9" fill="#4cc9e0" /><Mono x={bx} y={175} anchor="middle" fill="#04222a" size={14}>+</Mono>
      {arrow(10 + (F1 / mx) * 80, 1, 128, '#f0b44c')}{arrow(10 + (F2 / mx) * 80, -1, 146, '#5fd38d')}
      <Mono x={20} y={28} size={14}>Test charge (+1 µC) at x = {x.toFixed(2)} m from q₁ · gap {R.d} m</Mono><Mono x={20} y={52} size={14} fill="#f0b44c">push from q₁ = {F1.toFixed(3)} N → · push from q₂ = {F2.toFixed(3)} N ← · net = {(F1 - F2).toFixed(3)} N</Mono>
    </svg>
  );
}
export const couCfg: RoundsCfg<CouR> = {
  rounds: (r) => [{ q1: 4, q2: 4, d: r.pick([1, 1.2]) }, { q1: 4, q2: 1, d: r.pick([1.2, 1.5]) }, { q1: 9, q2: 1, d: r.pick([1.6, 2]) }],
  roundTitle: (R) => `${R.q1} µC and ${R.q2} µC`,
  params: (R) => [{ id: 'x', label: 'Test-charge position x from q₁', min: 0.05, max: R.d - 0.05, step: 0.005, unit: 'm', init: R.d / 2 + 0.15 }],
  info: (R) => `Two fixed positive charges push on a third positive test charge from opposite sides. Find the **equilibrium position** where the two forces cancel (within 2 % of the gap).`,
  evaluate: (R, p) => { const eq = (R.d * Math.sqrt(R.q1)) / (Math.sqrt(R.q1) + Math.sqrt(R.q2)); const ok = Math.abs(p.x - eq) <= 0.02 * R.d; const F1 = R.q1 / (p.x * p.x), F2 = R.q2 / ((R.d - p.x) ** 2); return { ok, T: 2.4, msg: ok ? `Balanced! Equal forces: $kq_1q/x^2 = kq_2q/(d-x)^2$, so the test charge sits closer to the smaller charge.` : F1 > F2 ? 'q₁ pushes harder here, so the test charge slides towards q₂. Move it away from q₁ (to the right).' : 'q₂ pushes harder here, so the test charge slides towards q₁. Move it away from q₂ (to the left).' } },
  Scene: CouScene as never,
  formulas: 'Coulomb’s law: $F = k\\dfrac{q_1 q}{x^2}$ (repulsive for like charges)\n\nEquilibrium: $\\dfrac{q_1}{x^2} = \\dfrac{q_2}{(d - x)^2}$ ⇒ $x = \\dfrac{d\\sqrt{q_1}}{\\sqrt{q_1} + \\sqrt{q_2}}$',
  discoveries: ['Coulomb force falls as $1/r^2$; equal forces from two like charges cancel where $q_1/x^2 = q_2/(d-x)^2$.', 'The equilibrium point is nearer the **smaller** charge — the bigger charge pushes harder at the same distance.', 'It is an unstable equilibrium: nudge the charge and it runs away, as the release animation shows.'],
};
export const CoulombMission = () => <RoundsMission cfg={couCfg} />;
