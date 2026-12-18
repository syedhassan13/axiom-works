'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { makeRng } from '@/engine/rng';
import { useGame } from '../core/GameShell';
import { Md, Sheet, starsFor, useWrong } from '../core/gui';
import { Graph, useClock } from '../core/sim';
import * as V from './physics';

const Page = ({ stage, side }: { stage: React.ReactNode; side: React.ReactNode }) => (
  <div className="h-full overflow-y-auto"><div className="grid xl:grid-cols-[minmax(0,1fr)_360px] gap-3 p-3 max-w-[1500px] mx-auto"><div className="min-w-0 grid gap-3 content-start">{stage}</div><div className="grid gap-3 content-start min-w-0">{side}</div></div></div>
);
const Range = ({ label, value, set, min, max, step, unit, testid, disabled }: { label: string; value: number; set: (v: number) => void; min: number; max: number; step: number; unit: string; testid: string; disabled?: boolean }) => (
  <label className="block mb-2"><div className="flex justify-between text-sm"><span>{label}</span><span className="mono font-bold">{value.toFixed(step < 1 ? (step < 0.1 ? 2 : 1) : 0)} {unit}</span></div>
    <input type="range" className="w-full" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} data-testid={testid} aria-label={label} disabled={disabled} /></label>
);

/* ---------- vector art ---------- */
function Car({ x, y, s, rot = 0, color = '#e0462a', wheel = 0 }: { x: number; y: number; s: number; rot?: number; color?: string; wheel?: number }) {
  // x = front bumper (px), y = road surface (px). length 4.5 m
  const L = 4.5 * s, H = 1.45 * s; const w = 0.34 * s;
  return (
    <g transform={`rotate(${rot} ${x - L / 2} ${y})`}>
      <ellipse cx={x - L / 2} cy={y + 1} rx={L * 0.52} ry={s * 0.18} fill="rgba(0,0,0,.28)" />
      <path d={`M${x - L} ${y - w * 1.25} L${x - L} ${y - H * 0.55} Q${x - L} ${y - H * 0.7} ${x - L * 0.9} ${y - H * 0.72} L${x - L * 0.68} ${y - H * 0.76} Q${x - L * 0.58} ${y - H * 1.12} ${x - L * 0.45} ${y - H * 1.12} L${x - L * 0.3} ${y - H * 1.12} Q${x - L * 0.2} ${y - H * 1.1} ${x - L * 0.12} ${y - H * 0.78} L${x - L * 0.03} ${y - H * 0.7} Q${x} ${y - H * 0.6} ${x} ${y - H * 0.4} L${x} ${y - w * 1.25} Z`} fill={color} stroke="#222" strokeWidth="1" />
      <path d={`M${x - L * 0.64} ${y - H * 0.78} Q${x - L * 0.56} ${y - H * 1.06} ${x - L * 0.45} ${y - H * 1.06} L${x - L * 0.33} ${y - H * 1.06} L${x - L * 0.33} ${y - H * 0.78} Z`} fill="#bfe3f0" />
      <path d={`M${x - L * 0.3} ${y - H * 1.06} Q${x - L * 0.2} ${y - H * 1.04} ${x - L * 0.14} ${y - H * 0.78} L${x - L * 0.3} ${y - H * 0.78} Z`} fill="#bfe3f0" />
      <rect x={x - 3} y={y - H * 0.55} width="3" height={H * 0.12} fill="#ffe27a" />
      {[x - L * 0.78, x - L * 0.2].map((cx, i) => <g key={i} transform={`rotate(${wheel} ${cx} ${y - w})`}><circle cx={cx} cy={y - w} r={w} fill="#1d2126" stroke="#000" /><circle cx={cx} cy={y - w} r={w * 0.5} fill="#9aa5b0" /><line x1={cx - w * 0.5} x2={cx + w * 0.5} y1={y - w} y2={y - w} stroke="#444" strokeWidth="1.5" /></g>)}
    </g>
  );
}
function Truck({ x, y, s, wheel = 0 }: { x: number; y: number; s: number; wheel?: number }) {
  const L = 8 * s, H = 2.6 * s, w = 0.45 * s;
  return (
    <g>
      <ellipse cx={x - L / 2} cy={y + 1} rx={L * 0.55} ry={s * 0.2} fill="rgba(0,0,0,.28)" />
      <rect x={x - L} y={y - H - w * 0.6} width={L * 0.72} height={H} fill="#d9dee3" stroke="#222" /><rect x={x - L} y={y - H - w * 0.6} width={L * 0.72} height={s * 0.35} fill="#4cc9e0" />
      <path d={`M${x - L * 0.26} ${y - w * 1.6} L${x - L * 0.26} ${y - H * 0.95} L${x - L * 0.1} ${y - H * 0.95} L${x} ${y - H * 0.55} L${x} ${y - w * 1.6} Z`} fill="#2f7d95" stroke="#222" />
      <rect x={x - L * 0.2} y={y - H * 0.88} width={L * 0.08} height={H * 0.32} fill="#bfe3f0" />
      {[x - L * 0.85, x - L * 0.68, x - L * 0.12].map((cx, i) => <g key={i} transform={`rotate(${wheel} ${cx} ${y - w})`}><circle cx={cx} cy={y - w} r={w} fill="#1d2126" stroke="#000" /><circle cx={cx} cy={y - w} r={w * 0.5} fill="#9aa5b0" /><line x1={cx - w * 0.5} x2={cx + w * 0.5} y1={y - w} y2={y - w} stroke="#444" strokeWidth="1.5" /></g>)}
    </g>
  );
}
function Backdrop({ W, H, roadY }: { W: number; H: number; roadY: number }) {
  return (
    <g>
      <rect width={W} height={H} fill="#9cc7e0" /><rect y={roadY - 90} width={W} height="90" fill="#bcd9e8" />
      <path d={`M0 ${roadY - 36} Q ${W * 0.15} ${roadY - 84} ${W * 0.3} ${roadY - 44} T ${W * 0.62} ${roadY - 56} T ${W} ${roadY - 38} L ${W} ${roadY} L 0 ${roadY} Z`} fill="#7fa7a0" />
      <path d={`M0 ${roadY - 18} Q ${W * 0.2} ${roadY - 44} ${W * 0.42} ${roadY - 20} T ${W} ${roadY - 24} L ${W} ${roadY} L 0 ${roadY} Z`} fill="#5d8a66" />
      <rect y={roadY} width={W} height={H - roadY} fill="#4a4f55" /><rect y={roadY} width={W} height="3" fill="#d8d8d0" />
    </g>
  );
}
const Marks = ({ W, roadY, s, max, step = 20 }: { W: number; roadY: number; s: number; max: number; step?: number }) => (
  <g>{Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step).map((m) => <g key={m}><line x1={20 + m * s} x2={20 + m * s} y1={roadY + 3} y2={roadY + 12} stroke="#e8edf2" /><text x={20 + m * s} y={roadY + 24} textAnchor="middle" fontSize="11" fill="#e8edf2">{m}</text></g>)}<text x={W - 8} y={roadY + 38} textAnchor="end" fontSize="10" fill="#9aa7b3">metres from start</text></g>
);

/* ===================================================================== 1. BRAKE */
function BrakeMission() {
  const g = useGame(); const wrong = useWrong();
  const rounds = useMemo(() => {
    const r = makeRng(g.seed);
    const mk = (u: number, mu: number, tr: number) => { const xb0 = r.int(40, 90); const a = V.brakeAccel(1, mu); const D = Math.round(xb0 + u * tr + V.stopDistance(u, a) + 4); return { u, mu, tr, D, road: mu > 0.7 ? 'dry' : 'wet' }; };
    return [mk(r.pick([16, 20]), 0.8, 0), mk(r.pick([22, 25]), 0.5, 0), mk(r.pick([25, 30]), 0.5, 0.7)];
  }, [g.seed]);
  const [ri, setRi] = useState(0); const R = rounds[ri];
  const [pedal, setPedal] = useState(50); const [xb, setXb] = useState(20); const [cargo, setCargo] = useState(1500);
  const [phase, setPhase] = useState<'plan' | 'run' | 'done'>('plan'); const [tries, setTries] = useState(0); const [totalTries, setTotalTries] = useState(0);
  const [formula, setFormula] = useState(false); const [out, setOut] = useState<V.BrakeOutcome | null>(null);
  const a = V.brakeAccel(pedal / 100, R.mu); const plan = { u: R.u, xb, tr: R.tr, a };
  const run = useMemo(() => V.brakeRun(plan), [R.u, xb, R.tr, a]); // eslint-disable-line react-hooks/exhaustive-deps
  const outcome = useMemo(() => V.judgeBrake(plan, R.D), [R.u, xb, R.tr, a, R.D]); // eslint-disable-line react-hooks/exhaustive-deps
  const endT = outcome.kind === 'crash' ? outcome.t + 0.6 : run.tStop + 0.5;
  const clock = useClock(phase === 'run', 1, endT);
  const t = clock.t; const xNow = Math.min(run.x(t), outcome.kind === 'crash' ? R.D : 1e9);
  const W = 1000, H = 230, roadY = 120, lane = 188; const s = 940 / (R.D + 30);
  useEffect(() => {
    if (phase !== 'run' || t < endT - 1e-6) return;
    setPhase('done'); setOut(outcome);
    if (outcome.kind === 'ok') { g.say(`Perfect — stopped ${outcome.margin.toFixed(1)} m before the barrier.${R.tr > 0 ? ' Your reaction-time allowance paid off.' : ''}`, 'good'); }
    else if (outcome.kind === 'crash') { g.say(`CRASH at ${(outcome.vImpact * 3.6).toFixed(0)} km/h. You needed ${V.stopDistance(R.u, a).toFixed(1)} m to stop at this pedal setting — brake earlier or harder.`, 'bad'); wrong.bump(); }
    else { g.say(`You stopped ${outcome.gap.toFixed(1)} m short of the barrier — the car must stop within 8 m of it. Delay the brake point or ease the pedal.`, 'bad'); wrong.bump(); }
    g.log(`Round ${ri + 1}: u=${R.u} m/s, μ=${R.mu}, a=${a.toFixed(2)} m/s², brake at ${xb} m → ${outcome.kind}`);
  }, [t >= endT - 1e-6 && phase === 'run']); // eslint-disable-line react-hooks/exhaustive-deps
  const go = () => { clock.reset(); setPhase('run'); setTries((n) => n + 1); setTotalTries((n) => n + 1); setOut(null); };
  const next = () => {
    if (ri < 2) { setRi(ri + 1); setPhase('plan'); setTries(0); setOut(null); setXb(20); clock.reset(); g.tick('r' + (ri + 1)); g.say(`Round ${ri + 2}: ${rounds[ri + 1].road} road${rounds[ri + 1].tr ? ', with driver reaction time' : ''}. Plan your stop.`); }
    else { g.tick('r3'); g.finish({ stars: starsFor(Math.max(0, totalTries - 3), 1, 5), discoveries: [
      'Stopping distance $s = u^2 / 2a$ — double the speed and you need **four times** the distance.',
      '$a = \\mu g$ for friction-limited braking: a heavier load needs more brake *force* ($F = ma$) but the same deceleration, so the same distance.',
      'Reaction time adds a blind distance $u\\,t_r$ before braking even starts — on the highway it is the biggest part.'] }); }
  };
  const doneOk = out?.kind === 'ok';
  const vp = (tt: number) => run.v(tt); const pts = (f: (t: number) => number) => Array.from({ length: 61 }, (_, i) => { const tt = (i / 60) * run.tStop; return { x: tt, y: f(tt) }; });
  const live = (f: (t: number) => number) => Array.from({ length: Math.max(2, Math.floor(Math.min(t, run.tStop) * 20)) }, (_, i) => { const tt = Math.min(t, run.tStop) * (i / Math.max(1, Math.floor(Math.min(t, run.tStop) * 20) - 1)); return { x: tt, y: f(tt) }; });
  return (
    <Page
      stage={<>
        <div className="tray overflow-hidden" data-testid="road">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full block" role="img" aria-label="Car approaching a barrier on the road">
            <Backdrop W={W} H={H} roadY={roadY} />
            {Array.from({ length: Math.floor(R.D / 10) }, (_, i) => <rect key={i} x={20 + (i * 10 + 2) * s} y={roadY + 82} width={5 * s} height="3" fill="#d8d8d0" />)}
            <Marks W={W} roadY={roadY} s={s} max={R.D + 20} />
            <rect x={20 + (R.D - 8) * s} y={roadY + 40} width={7.5 * s} height="46" fill="rgba(95,211,141,.28)" stroke="#5fd38d" strokeDasharray="4 3" /><text x={20 + (R.D - 4) * s} y={roadY + 34} textAnchor="middle" fontSize="10" fill="#5fd38d">stop zone</text>
            {phase === 'plan' && <g><line x1={20 + xb * s} x2={20 + xb * s} y1={roadY - 50} y2={roadY + 90} stroke="#f0b44c" strokeWidth="2" /><path d={`M${20 + xb * s} ${roadY - 50} l22 7 l-22 7 z`} fill="#f0b44c" /><text x={20 + xb * s + 4} y={roadY - 56} fontSize="10" fill="#f0b44c">BRAKE {xb} m</text></g>}
            <g><rect x={20 + R.D * s} y={lane - 62} width="18" height="66" fill="#e8edf2" stroke="#222" />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={20 + R.D * s} y={lane - 62 + i * 11} width="18" height="5.5" fill={out?.kind === 'crash' ? '#ee6a4a' : '#e0b030'} />)}</g>
            <Car x={20 + (phase === 'plan' ? 0 : xNow) * s + 60} y={lane} s={13} wheel={(xNow * 60) % 360} color="#e0462a" />
            {phase === 'run' && t >= run.tBrake && vp(t) > 0.05 && <g>{[0, 1, 2].map((i) => <circle key={i} cx={20 + xNow * s - 8 - i * 12} cy={lane - 6 - (i % 2) * 4} r={2 + i} fill="rgba(220,220,220,.35)" />)}</g>}
            {out?.kind === 'crash' && <g>{Array.from({ length: 9 }, (_, i) => <circle key={i} cx={20 + R.D * s - 6 + Math.cos(i) * 24} cy={lane - 30 + Math.sin(i * 2) * 22} r={3 + (i % 3)} fill={i % 2 ? '#ffb347' : '#ee6a4a'} />)}</g>}
          </svg>
        </div>
        <div className="grid md:grid-cols-2 gap-3">
          <Sheet title="Speed v against time t"><Graph xMax={Math.max(4, run.tStop)} yMax={Math.max(35, R.u + 5)} xLabel="t (s)" yLabel="v (m/s)" cursor={phase === 'plan' ? undefined : t}
            series={[{ name: 'plan', color: '#59636e', dash: true, pts: pts(run.v) }, { name: 'run', color: '#4cc9e0', pts: phase === 'plan' ? [] : live(run.v) }]} /></Sheet>
          <Sheet title="Distance x against time t"><Graph xMax={Math.max(4, run.tStop)} yMax={Math.ceil((R.D + 10) / 20) * 20} xLabel="t (s)" yLabel="x (m)" cursor={phase === 'plan' ? undefined : t}
            series={[{ name: 'barrier', color: '#ee6a4a', dash: true, pts: [{ x: 0, y: R.D }, { x: 100, y: R.D }] }, { name: 'plan', color: '#59636e', dash: true, pts: pts(run.x) }, { name: 'run', color: '#f0b44c', pts: phase === 'plan' ? [] : live(run.x) }]} /></Sheet>
        </div>
      </>}
      side={<>
        <Sheet title={`Round ${ri + 1} of 3 · ${R.road} road`}>
          <ul className="text-sm mono grid gap-0.5 mb-2"><li>speed u = {R.u} m/s ({(R.u * 3.6).toFixed(0)} km/h)</li><li>tyre grip μ = {R.mu}</li><li>reaction time = {R.tr} s</li><li>barrier at {R.D} m</li></ul>
          <Md className="opacity-80">Stop the car within **8 m before** the barrier. Choose when to brake and how hard.</Md>
        </Sheet>
        <Sheet title="Controls">
          <Range label="Brake point" value={xb} set={(v) => { setXb(v); setPhase('plan'); }} min={0} max={R.D} step={1} unit="m" testid="xb" disabled={phase === 'run'} />
          <Range label="Pedal pressure" value={pedal} set={setPedal} min={10} max={100} step={1} unit="%" testid="pedal" disabled={phase === 'run'} />
          <div className="mb-2"><div className="tray-title mb-1">Cargo (vehicle mass)</div><div className="flex gap-1.5">{[1200, 1800, 2600].map((m) => <button key={m} className={`gbtn !min-h-[34px] !px-2 ${cargo === m ? 'sel' : ''}`} onClick={() => setCargo(m)} disabled={phase === 'run'} data-testid={`cargo-${m}`}>{m} kg</button>)}</div></div>
          <div className="text-sm mono tray px-2 py-1.5 mb-2" data-testid="readout">deceleration a = {a.toFixed(2)} m/s² · brake force = {(cargo * a / 1000).toFixed(1)} kN</div>
          <div className="flex gap-2 flex-wrap">
            {phase !== 'done' && <button className="gbtn primary" onClick={go} disabled={phase === 'run'} data-testid="go">▶ Run test</button>}
            {phase === 'done' && !doneOk && <button className="gbtn primary" onClick={() => { setPhase('plan'); clock.reset(); setOut(null); }} data-testid="retry">Try again</button>}
            {doneOk && <button className="gbtn ok" onClick={next} data-testid="next-round">{ri < 2 ? 'Next round →' : 'Finish'}</button>}
            <button className={`gbtn ${formula ? 'sel' : ''}`} onClick={() => setFormula(!formula)}>Engineer’s formulas</button>
          </div>
          <p className="text-xs mt-2 opacity-70">Trial runs are free. Finishing a round in fewer tries earns stars.</p>
        </Sheet>
        {formula && <Sheet title="Engineer’s formulas"><Md>{'$v^2 = u^2 + 2as$ with final $v = 0$ ⇒ $s = \\dfrac{u^2}{2a}$\n\n$a = \\mu g$ at full pedal (g = 9.81 m/s²)\n\nTotal stop = brake point + reaction distance ($u\\,t_r$) + $s$.'}</Md></Sheet>}
      </>} />
  );
}

/* ===================================================================== 2. CHASE */
function ChaseMission() {
  const g = useGame(); const wrong = useWrong();
  const spec = useMemo(() => { const r = makeRng(g.seed); const vt = r.pick([12, 15, 18]); const g0 = r.pick([40, 60, 80]); const X = r.pick([260, 300, 340]); return { vt, g0, X }; }, [g.seed]);
  const [a, setA] = useState(2); const [phase, setPhase] = useState<'plan' | 'run' | 'done'>('plan'); const [res, setRes] = useState<null | { dt: number; ok: boolean }>(null); const [tries, setTries] = useState(0);
  const [formula, setFormula] = useState(false);
  const c = { g0: spec.g0, vt: spec.vt, a };
  const tTruck = V.truckTimeAt(c, spec.X), tCar = V.carTimeAt(c, spec.X); const end = Math.max(tTruck, tCar) + 1.2;
  const clock = useClock(phase === 'run', 4, end); const t = clock.t;
  const W = 1000, H = 240, roadY = 100, s = 940 / (spec.X + 40);
  useEffect(() => {
    if (phase !== 'run' || t < end - 1e-6) return; setPhase('done'); const dt = tCar - tTruck; const ok = Math.abs(dt) <= 0.6; setRes({ dt, ok });
    if (ok) { g.say(`Rendezvous! The car crossed the gate ${Math.abs(dt).toFixed(2)} s ${dt < 0 ? 'before' : 'after'} the truck.`, 'good'); }
    else { wrong.bump(); g.say(dt < 0 ? `Too early — the car reached the gate ${(-dt).toFixed(1)} s ahead of the truck. Use a smaller acceleration.` : `Too late — the car arrived ${dt.toFixed(1)} s after the truck. It needs a bigger acceleration.`, 'bad'); }
    g.log(`a = ${a.toFixed(2)} m/s² → car at gate t=${tCar.toFixed(1)} s, truck t=${tTruck.toFixed(1)} s`);
  }, [t >= end - 1e-6 && phase === 'run']); // eslint-disable-line react-hooks/exhaustive-deps
  const go = () => { clock.reset(); setPhase('run'); setRes(null); setTries((n) => n + 1); };
  const tx = Math.min(V.truckX(c, t), 1e9), cx = V.carX(c, t); const tmax = Math.max(tTruck, tCar) + 1;
  const series = (f: (tt: number) => number, upto: number) => Array.from({ length: 50 }, (_, i) => { const tt = (i / 49) * upto; return { x: tt, y: f(tt) }; });
  const finish = () => { g.tick('meet'); g.finish({ stars: starsFor(tries - 1, 1, 4), discoveries: [
    'Uniform velocity: $x = x_0 + vt$ (a straight line on an x–t graph). Uniform acceleration from rest: $x = \\tfrac12 a t^2$ (a parabola).',
    `Meeting at the gate means equal times: $\\tfrac12 a t^2 = X$ with $t = (X - x_0)/v$, so $a = 2X/t^2$ = ${V.accelToMeetAt(spec.g0, spec.vt, spec.X).toFixed(2)} m/s² here.`,
    'Where the two curves cross on the x–t graph is where the vehicles are side by side.'] }); };
  return (
    <Page
      stage={<>
        <div className="tray overflow-hidden"><svg viewBox={`0 0 ${W} ${H}`} className="w-full block" role="img" aria-label="Car chasing a truck to a toll gate">
          <Backdrop W={W} H={H} roadY={roadY} /><Marks W={W} roadY={roadY} s={s} max={spec.X + 20} step={40} />
          <g transform={`translate(${20 + spec.X * s},0)`}><rect x="-4" y={roadY - 78} width="8" height="170" fill="#59636e" /><rect x="-40" y={roadY - 80} width="80" height="18" fill="#f0b44c" /><text x="0" y={roadY - 67} fontSize="10" fontWeight="700" fill="#2a1c02" textAnchor="middle">TOLL GATE</text>
            <circle cx="-12" cy={roadY - 48} r="6" fill={t >= tTruck && phase !== 'plan' ? '#4cc9e0' : '#394552'} /><circle cx="12" cy={roadY - 48} r="6" fill={t >= tCar && phase !== 'plan' ? '#ee6a4a' : '#394552'} /></g>
          <Truck x={20 + (phase === 'plan' ? spec.g0 : tx) * s + 90} y={roadY + 62} s={11} wheel={(tx * 40) % 360} />
          <Car x={20 + (phase === 'plan' ? 0 : cx) * s + 60} y={roadY + 100} s={13} wheel={(cx * 60) % 360} color="#e0462a" />
        </svg></div>
        <Sheet title="Position x against time t"><Graph height={150} xMax={Math.ceil(tmax)} yMax={Math.ceil((spec.X + 20) / 50) * 50} xLabel="t (s)" yLabel="x (m)" cursor={phase === 'plan' ? undefined : t}
          series={[{ name: 'truck', color: '#4cc9e0', pts: series((tt) => V.truckX(c, tt), Math.min(tmax, phase === 'plan' ? tmax : Math.max(t, 0.01))) }, { name: 'car', color: '#ee6a4a', pts: series((tt) => V.carX(c, tt), Math.min(tmax, phase === 'plan' ? tmax : Math.max(t, 0.01))) }, { name: 'gate', color: '#f0b44c', dash: true, pts: [{ x: 0, y: spec.X }, { x: 1000, y: spec.X }] }]} /></Sheet>
      </>}
      side={<>
        <Sheet title="Briefing"><Md>{`The truck is **${spec.g0} m** ahead doing a steady **${spec.vt} m/s**. The car starts from rest. Both must pass the toll gate at **${spec.X} m** within 0.6 s of each other.`}</Md></Sheet>
        <Sheet title="Car engine">
          <Range label="Acceleration a" value={a} set={(v) => { setA(v); if (phase === 'done') { setPhase('plan'); clock.reset(); } }} min={0.3} max={6} step={0.05} unit="m/s²" testid="acc" disabled={phase === 'run'} />
          <div className="text-sm mono tray px-2 py-1.5 mb-2">car reaches the gate at {tCar.toFixed(1)} s · top speed {(a * tCar).toFixed(0)} m/s</div>
          <div className="flex gap-2 flex-wrap">{!res?.ok && <button className="gbtn primary" onClick={go} disabled={phase === 'run'} data-testid="go">▶ Run</button>}{res?.ok && <button className="gbtn ok" onClick={finish} data-testid="finish-chase">Finish</button>}
            <button className={`gbtn ${formula ? 'sel' : ''}`} onClick={() => setFormula(!formula)}>Engineer’s formulas</button></div>
          {res && !res.ok && <p className="text-sm mt-2 text-[rgb(var(--sig-bad))]">Δt = {res.dt.toFixed(2)} s</p>}
        </Sheet>
        {formula && <Sheet title="Formulas"><Md>{'Truck: $x = x_0 + vt$ → reaches X at $t = (X - x_0)/v$.\n\nCar from rest: $x = \\tfrac12 a t^2$ → reaches X at $t = \\sqrt{2X/a}$.\n\nSet the times equal and solve for $a$.'}</Md></Sheet>}
      </>} />
  );
}

/* ===================================================================== 3. RAMP */
function RampMission() {
  const g = useGame(); const wrong = useWrong();
  const rounds = useMemo(() => { const r = makeRng(g.seed); return [{ R: r.int(28, 45), y: 0, w: 10 }, { R: r.int(30, 48), y: 3, w: 9 }, { R: r.int(34, 52), y: -4, w: 9 }]; }, [g.seed]);
  const [ri, setRi] = useState(0); const P = rounds[ri];
  const [v, setV] = useState(18); const [deg, setDeg] = useState(30); const [phase, setPhase] = useState<'plan' | 'run' | 'done'>('plan'); const [res, setRes] = useState<null | { x: number; ok: boolean }>(null); const [tries, setTries] = useState(0); const [formula, setFormula] = useState(false);
  const shot = { v, deg, y0: 0 }; const land = V.landingX(shot, P.y); const T = land?.t ?? 3;
  const clock = useClock(phase === 'run', 1, T + 0.6); const t = clock.t;
  const th = (deg * Math.PI) / 180, vx = v * Math.cos(th), vy = v * Math.sin(th);
  const W = 1000, H = 300, ground = 235; const xmax = 70; const s = 920 / xmax; const px = (x: number) => 50 + x * s; const py = (y: number) => ground - y * s;
  useEffect(() => {
    if (phase !== 'run' || t < T + 0.6 - 1e-6) return; setPhase('done');
    const x = land ? land.x : 0; const ok = !!land && x >= P.R && x <= P.R + P.w; setRes({ x, ok });
    if (ok) g.say(`Landed on the platform at ${x.toFixed(1)} m — flight time ${T.toFixed(2)} s.`, 'good');
    else { wrong.bump(); g.say(!land ? 'The car never reached the platform height.' : x < P.R ? `Splash! You landed ${(P.R - x).toFixed(1)} m short. More speed, or a better angle.` : `Overshot by ${(x - P.R - P.w).toFixed(1)} m — you flew past the platform.`, 'bad'); }
    g.log(`Round ${ri + 1}: v=${v} m/s at ${deg}° → landed x=${x.toFixed(1)} m (platform ${P.R}–${P.R + P.w} m at y=${P.y} m)`);
  }, [t >= T + 0.6 - 1e-6 && phase === 'run']); // eslint-disable-line react-hooks/exhaustive-deps
  const pos = V.shotPos(shot, Math.min(t, T)); const trail = Array.from({ length: 40 }, (_, i) => V.shotPos(shot, (i / 39) * T));
  const go = () => { clock.reset(); setPhase('run'); setRes(null); setTries((n) => n + 1); };
  const next = () => { if (ri < 2) { setRi(ri + 1); setPhase('plan'); setRes(null); setTries(0); clock.reset(); g.tick('r' + (ri + 1)); g.say(`Round ${ri + 2}: the platform is ${P.y === 0 ? 'raised 3 m' : 'lowered 4 m'}.`); } else { g.tick('r3'); g.finish({ stars: starsFor(Math.max(0, tries - 1) + 0, 2, 6), discoveries: [
    'Split the launch into $v_x = v\\cos\\theta$ (constant) and $v_y = v\\sin\\theta$ (slowed by gravity). The two motions are independent.',
    'Flat-ground range: $R = v^2\\sin 2\\theta / g$ — maximum at 45°, and complementary angles (30°, 60°) give the same range.',
    'A raised platform shortens the flight, a lower one lengthens it — solve $y = v_y t - \\tfrac12 g t^2$ for the time first.'] }); } };
  return (
    <Page
      stage={<div className="tray overflow-hidden"><svg viewBox={`0 0 ${W} ${H}`} className="w-full block" role="img" aria-label="Stunt car launching from a ramp over a river">
        <Backdrop W={W} H={H} roadY={ground} />
        <rect x={px(2)} y={ground} width={px(P.R) - px(2)} height={H - ground} fill="#3d7ea6" /><rect x={px(2)} y={ground} width={px(P.R) - px(2)} height="6" fill="#8fc7e6" opacity=".6" />
        <path d={`M${px(-1)} ${ground} L${px(0)} ${ground} L${px(2)} ${ground} L${px(0)} ${py(0.0) - 1} Z`} fill="#8a6d3b" />
        <path d={`M${px(-6)} ${ground} L${px(2)} ${ground} L${px(2)} ${py(0)} Z`} fill="#9a7b45" stroke="#5a4520" />
        <rect x={px(P.R)} y={py(P.y)} width={P.w * s} height={H - py(P.y)} fill="#6b7480" stroke="#2f363d" /><rect x={px(P.R)} y={py(P.y)} width={P.w * s} height="7" fill="#e0b030" />
        <text x={px(P.R + P.w / 2)} y={py(P.y) - 8} textAnchor="middle" fontSize="11" fill="#2a1c02">platform {P.R}–{P.R + P.w} m{P.y ? `, ${P.y > 0 ? '+' : ''}${P.y} m` : ''}</text>
        {phase !== 'plan' && <polyline fill="none" stroke="#fff" strokeDasharray="4 4" strokeWidth="1.5" points={trail.filter((q) => q.y > P.y - 1).map((q) => `${px(q.x)},${py(q.y)}`).join(' ')} />}
        {phase === 'plan' && <g><line x1={px(0)} y1={py(0)} x2={px(0) + vx * 2.2} y2={py(0) - vy * 2.2} stroke="#4cc9e0" strokeWidth="3" /><line x1={px(0)} y1={py(0)} x2={px(0) + vx * 2.2} y2={py(0)} stroke="#f0b44c" strokeWidth="2" /><line x1={px(0) + vx * 2.2} y1={py(0)} x2={px(0) + vx * 2.2} y2={py(0) - vy * 2.2} stroke="#ee6a4a" strokeWidth="2" /><text x={px(0) + vx * 1.1} y={py(0) + 14} fontSize="10" fill="#f0b44c" textAnchor="middle">vₓ = {vx.toFixed(1)}</text><text x={px(0) + vx * 2.2 + 6} y={py(0) - vy * 1.1} fontSize="10" fill="#ee6a4a">v_y = {vy.toFixed(1)}</text></g>}
        {(phase === 'plan' ? <Car x={px(0) + 4.5 * s * 0.8} y={py(0)} s={s * 0.8} rot={-deg} /> : <Car x={px(pos.x) + 4.5 * s * 0.8} y={py(Math.max(pos.y, Math.min(P.y, 0)))} s={s * 0.8} rot={-(Math.atan2(vy - 9.81 * Math.min(t, T), vx) * 180) / Math.PI} />)}
      </svg></div>}
      side={<>
        <Sheet title={`Round ${ri + 1} of 3`}><Md>{`Land the car on the platform. Gap starts at the ramp end (x = 0). ${P.y > 0 ? 'The platform is **higher** than the ramp.' : P.y < 0 ? 'The platform is **lower** than the ramp.' : 'The platform is level with the ramp.'}`}</Md></Sheet>
        <Sheet title="Launch controls">
          <Range label="Launch speed v" value={v} set={(x) => { setV(x); if (phase === 'done') { setPhase('plan'); clock.reset(); } }} min={8} max={40} step={0.5} unit="m/s" testid="v" disabled={phase === 'run'} />
          <Range label="Ramp angle θ" value={deg} set={(x) => { setDeg(x); if (phase === 'done') { setPhase('plan'); clock.reset(); } }} min={10} max={70} step={1} unit="°" testid="deg" disabled={phase === 'run'} />
          <div className="text-sm mono tray px-2 py-1.5 mb-2">vₓ = {vx.toFixed(1)} · v_y = {vy.toFixed(1)} m/s</div>
          <div className="flex gap-2 flex-wrap">{!res?.ok && <button className="gbtn primary" onClick={go} disabled={phase === 'run'} data-testid="go">▶ Launch</button>}{res?.ok && <button className="gbtn ok" onClick={next} data-testid="next-round">{ri < 2 ? 'Next round →' : 'Finish'}</button>}<button className={`gbtn ${formula ? 'sel' : ''}`} onClick={() => setFormula(!formula)}>Engineer’s formulas</button></div>
          {res && !res.ok && <p className="text-sm mt-2">Landed at {res.x.toFixed(1)} m.</p>}
        </Sheet>
        {formula && <Sheet title="Formulas"><Md>{'$x = v\\cos\\theta\\, t$\n\n$y = v\\sin\\theta\\, t - \\tfrac12 g t^2$\n\nFlat ground: $R = \\dfrac{v^2 \\sin 2\\theta}{g}$'}</Md></Sheet>}
      </>} />
  );
}

export const VehicleScenes: Record<string, React.ComponentType> = { brake: BrakeMission, chase: ChaseMission, ramp: RampMission };
