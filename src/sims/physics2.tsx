'use client';
import { useState, type ReactNode } from 'react';
import { Mission, Panel, Readout, SimFrame, Slider, Toggle, fmt, rad } from './kit';

type Sim = () => ReactNode;
export const PHYSICS_SIMS_2: Record<string, Sim> = {};
const G = 9.8;
const SVG = 'w-full rounded-xl bg-bg/50 border border-line';
const col = { phy: 'rgb(var(--phy))', brand: 'rgb(var(--brand))', gold: 'rgb(var(--gold))', mute: 'rgb(var(--mute))', bad: 'rgb(var(--bad))', good: 'rgb(var(--good))' };

/* ───────── Vector Lab (shared by physics & maths) ───────── */
export function VectorLab() {
  const [A, setA] = useState(5), [ta, setTa] = useState(20), [B, setB] = useState(4), [tb, setTb] = useState(110);
  const ax = A * Math.cos(rad(ta)), ay = A * Math.sin(rad(ta)), bx = B * Math.cos(rad(tb)), by = B * Math.sin(rad(tb));
  const rx = ax + bx, ry = ay + by, dot = ax * bx + ay * by, cross = ax * by - ay * bx;
  const R = Math.hypot(rx, ry), ang = (Math.atan2(ry, rx) * 180) / Math.PI;
  const s = 22, o = { x: 120, y: 150 }; const P = (x: number, y: number) => `${o.x + x * s},${o.y - y * s}`;
  const arrow = (x1: number, y1: number, x2: number, y2: number, c: string, w = 3) => <line x1={o.x + x1 * s} y1={o.y - y1 * s} x2={o.x + x2 * s} y2={o.y - y2 * s} stroke={c} strokeWidth={w} markerEnd="url(#ah)" />;
  return (
    <SimFrame side={<>
      <Panel title="Vectors"><Slider label="|A|" value={A} set={setA} min={1} max={8} step={0.5} /><Slider label="θ of A" value={ta} set={setTa} min={0} max={360} step={5} unit="°" />
        <Slider label="|B|" value={B} set={setB} min={1} max={8} step={0.5} /><Slider label="θ of B" value={tb} set={setTb} min={0} max={360} step={5} unit="°" /></Panel>
      <Readout items={[{ k: 'A components', v: `(${fmt(ax)}, ${fmt(ay)})` }, { k: 'B components', v: `(${fmt(bx)}, ${fmt(by)})` }, { k: 'R = A + B', v: `${fmt(R)} @ ${fmt(ang, 1)}°`, hot: true }, { k: 'A · B', v: fmt(dot) }, { k: '|A × B|', v: fmt(Math.abs(cross)) }, { k: 'Angle between', v: fmt(Math.abs(ta - tb) % 360 > 180 ? 360 - (Math.abs(ta - tb) % 360) : Math.abs(ta - tb) % 360, 0) + '°' }]} />
      <Mission id="vec-perp" task="Make **A · B = 0** (perpendicular vectors). Then check." check={() => ({ ok: Math.abs(dot) < 0.3, msg: Math.abs(dot) < 0.3 ? 'Dot product ≈ 0 means the vectors are perpendicular — cos 90° = 0.' : `A·B = ${fmt(dot)}. Adjust the angle so they are 90° apart.` })} />
    </>}>
      <svg viewBox="0 0 440 300" className={SVG}>
        <defs><marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="context-stroke" /></marker></defs>
        <line x1="0" x2="440" y1={o.y} y2={o.y} stroke={col.mute} opacity=".4" /><line x1={o.x} x2={o.x} y1="0" y2="300" stroke={col.mute} opacity=".4" />
        {arrow(0, 0, ax, ay, col.phy)}<text x={o.x + ax * s + 4} y={o.y - ay * s - 4} fill={col.phy} fontWeight="800">A</text>
        {arrow(ax, ay, rx, ry, col.brand, 2)}{arrow(0, 0, bx, by, col.brand)}<text x={o.x + bx * s + 4} y={o.y - by * s - 4} fill={col.brand} fontWeight="800">B</text>
        {arrow(0, 0, rx, ry, col.gold, 4)}<text x={o.x + rx * s + 6} y={o.y - ry * s + 14} fill={col.gold} fontWeight="900">R</text>
        <polyline points={`${P(0, 0)} ${P(ax, 0)} ${P(ax, ay)}`} fill="none" stroke={col.phy} strokeDasharray="3 3" opacity=".6" />
      </svg>
      <p className="text-xs text-mute mt-2">Tip-to-tail addition: slide B to the tip of A. The gold arrow is the resultant. Dot product is the projection of one onto the other; the cross product magnitude is the area of the parallelogram.</p>
    </SimFrame>
  );
}
PHYSICS_SIMS_2['vector-lab'] = VectorLab;

/* ───────── Motion graph ───────── */
PHYSICS_SIMS_2['motion-graph'] = function MotionGraph() {
  const [u, setU] = useState(0), [a, setA] = useState(2), [T, setT] = useState(8);
  const v = (t: number) => u + a * t, s = (t: number) => u * t + 0.5 * a * t * t;
  const W = 440, H = 220, vmax = Math.max(10, Math.abs(v(T)), Math.abs(u)) * 1.1;
  const X = (t: number) => 30 + (t / 10) * (W - 50), Y = (val: number) => H / 2 - (val / vmax) * (H / 2 - 15);
  const pts = Array.from({ length: 41 }, (_, i) => (i / 40) * T).map((t) => `${X(t)},${Y(v(t))}`).join(' ');
  return (
    <SimFrame side={<>
      <Panel title="Motion"><Slider label="Initial velocity $u$" value={u} set={setU} min={-10} max={20} unit="m/s" /><Slider label="Acceleration $a$" value={a} set={setA} min={-5} max={5} step={0.5} unit="m/s²" /><Slider label="Time $t$" value={T} set={setT} min={1} max={10} step={0.5} unit="s" /></Panel>
      <Readout items={[{ k: 'Final velocity $v$', v: `${fmt(v(T))} m/s` }, { k: 'Displacement (area)', v: `${fmt(s(T))} m`, hot: true }, { k: 'Slope = $a$', v: `${fmt(a)} m/s²` }, { k: 'Average velocity', v: `${fmt(s(T) / T)} m/s` }]} />
      <Mission id="mg-area" task="Set up motion so the object travels **exactly 100 m** in **10 s** starting from rest ($u=0$)." check={() => { const ok = T === 10 && u === 0 && Math.abs(s(10) - 100) < 1; return { ok, msg: ok ? 'Area under the v–t triangle = ½·20·10 = 100 m with a = 2.' : `Your displacement is ${fmt(s(T))} m in ${T} s. Use $s=\\tfrac12at^2$ → $a=2s/t^2$.` }; }} />
    </>}>
      <svg viewBox={`0 0 ${W} ${H}`} className={SVG}>
        <line x1="30" x2={W - 10} y1={Y(0)} y2={Y(0)} stroke={col.mute} /><line x1="30" x2="30" y1="5" y2={H - 5} stroke={col.mute} />
        <polygon points={`${X(0)},${Y(0)} ${pts} ${X(T)},${Y(0)}`} fill={col.phy} opacity=".25" /><polyline points={pts} fill="none" stroke={col.phy} strokeWidth="3" />
        <text x={W - 70} y={Y(0) - 6} fill={col.mute} fontSize="11">t (s)</text><text x="34" y="14" fill={col.mute} fontSize="11">v (m/s)</text>
      </svg>
      <p className="text-xs text-mute mt-2">The shaded <b>area</b> under the v–t graph is the displacement; the <b>slope</b> is the acceleration.</p>
    </SimFrame>
  );
};

/* ───────── Projectile ───────── */
PHYSICS_SIMS_2['projectile-lab'] = function ProjectileLab() {
  const [v0, setV] = useState(30), [th, setTh] = useState(45), [t, setT] = useState(100), [h0] = useState(0);
  const vx = v0 * Math.cos(rad(th)), vy = v0 * Math.sin(rad(th)), T = (2 * vy) / G, H = (vy * vy) / (2 * G), R = vx * T;
  const tt = (t / 100) * T, px = vx * tt, py = vy * tt - 0.5 * G * tt * tt;
  const sc = 360 / Math.max(R, 40), W = 440;
  const traj = Array.from({ length: 41 }, (_, i) => { const x = (i / 40) * R; const y = x * Math.tan(rad(th)) - (G * x * x) / (2 * vx * vx); return `${20 + x * sc},${190 - y * sc}`; }).join(' ');
  return (
    <SimFrame side={<>
      <Panel title="Launch"><Slider label="Speed $v_0$" value={v0} set={setV} min={5} max={50} unit="m/s" /><Slider label="Angle $\theta$" value={th} set={setTh} min={5} max={85} unit="°" /><Slider label="Flight progress" value={t} set={setT} min={0} max={100} unit="%" /></Panel>
      <Readout items={[{ k: 'Time of flight', v: `${fmt(T)} s` }, { k: 'Max height', v: `${fmt(H)} m` }, { k: 'Range', v: `${fmt(R)} m`, hot: true }, { k: 'Now: x, y', v: `${fmt(px, 1)}, ${fmt(py, 1)}` }]} />
      <Mission id="proj-range" task="Land the projectile at **100 m ± 3 m** using speed **≤ 35 m/s**. Which angle gives maximum range for a given speed?" check={() => { const ok = Math.abs(R - 100) <= 3 && v0 <= 35; return { ok, msg: ok ? `Range ${fmt(R, 1)} m. Complementary angles (θ and 90°−θ) give the same range.` : `Range is ${fmt(R, 1)} m (speed ${v0} m/s). Use $R=v_0^2\\sin2\\theta/g$.` }; }} />
    </>}>
      <svg viewBox={`0 0 ${W} 210`} className={SVG}>
        <line x1="10" x2={W - 10} y1="190" y2="190" stroke={col.mute} /><polyline points={traj} fill="none" stroke={col.phy} strokeWidth="2" strokeDasharray="5 4" />
        <circle cx={20 + px * sc} cy={190 - py * sc} r="8" fill={col.gold} /><line x1={20 + px * sc} y1={190 - py * sc} x2={20 + px * sc + (vx * sc) / 4} y2={190 - py * sc - ((vy - G * tt) * sc) / 4} stroke={col.brand} strokeWidth="2" />
      </svg>
      <p className="text-xs text-mute mt-2">Horizontal velocity is constant; vertical velocity changes at $g$. The gold line is the instantaneous velocity.</p>
    </SimFrame>
  );
};

/* ───────── Collision ───────── */
PHYSICS_SIMS_2['collision-lab'] = function CollisionLab() {
  const [m1, setM1] = useState(2), [m2, setM2] = useState(3), [u1, setU1] = useState(6), [u2, setU2] = useState(-2), [e, setE] = useState(1);
  const v1 = ((m1 - e * m2) * u1 + (1 + e) * m2 * u2) / (m1 + m2), v2 = ((m2 - e * m1) * u2 + (1 + e) * m1 * u1) / (m1 + m2);
  const p0 = m1 * u1 + m2 * u2, p1 = m1 * v1 + m2 * v2, k0 = 0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2, k1 = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2;
  const box = (x: number, m: number, c: string, v: number, y: number) => <g><rect x={x} y={y} width={20 + m * 8} height={20 + m * 8} fill={c} rx="6" opacity=".85" /><text x={x + 10} y={y + 24} fontWeight="800" fill="#fff">{m}kg</text><text x={x} y={y - 6} fontSize="11" fill={col.mute}>{fmt(v, 1)} m/s</text></g>;
  return (
    <SimFrame side={<>
      <Panel title="Before collision"><Slider label="$m_1$" value={m1} set={setM1} min={1} max={6} unit="kg" /><Slider label="$u_1$" value={u1} set={setU1} min={-8} max={8} unit="m/s" /><Slider label="$m_2$" value={m2} set={setM2} min={1} max={6} unit="kg" /><Slider label="$u_2$" value={u2} set={setU2} min={-8} max={8} unit="m/s" />
        <Toggle options={['Elastic (e=1)', 'Inelastic (e=0.5)', 'Perfectly inelastic (e=0)']} value={e === 1 ? 0 : e === 0.5 ? 1 : 2} set={(i) => setE([1, 0.5, 0][i])} /></Panel>
      <Readout items={[{ k: 'Momentum before', v: fmt(p0) }, { k: 'Momentum after', v: fmt(p1), hot: true }, { k: 'KE before', v: fmt(k0) + ' J' }, { k: 'KE after', v: fmt(k1) + ' J', hot: true }]} />
      <Mission id="coll-newton" task="Choose an **elastic** collision of equal masses with $u_2=0$. Both bodies swap velocities. Set $m_1=m_2$, $u_2=0$, $e=1$." check={() => { const ok = m1 === m2 && u2 === 0 && e === 1 && u1 !== 0; return { ok, msg: ok ? `After: v₁=${fmt(v1)}, v₂=${fmt(v2)} — a perfect velocity swap (Newton's cradle).` : 'Make the masses equal, set the second body at rest, e = 1, and give body 1 a speed.' }; }} />
    </>}>
      <svg viewBox="0 0 440 240" className={SVG}>
        <text x="10" y="18" fill={col.mute} fontSize="12" fontWeight="700">BEFORE</text>{box(60, m1, col.phy, u1, 50)}{box(300 - m2 * 4, m2, col.brand, u2, 50)}
        <text x="10" y="138" fill={col.mute} fontSize="12" fontWeight="700">AFTER</text>{box(60, m1, col.phy, v1, 170)}{box(300 - m2 * 4, m2, col.brand, v2, 170)}
      </svg>
      <p className="text-xs text-mute mt-2">Momentum is conserved in every collision. Kinetic energy is conserved only when e = 1.</p>
    </SimFrame>
  );
};

/* ───────── Circular motion ───────── */
PHYSICS_SIMS_2['circular-lab'] = function CircularLab() {
  const [m, setM] = useState(1), [v, setV] = useState(6), [r, setR] = useState(3);
  const F = (m * v * v) / r, w = v / r, T = (2 * Math.PI * r) / v, a = (v * v) / r;
  return (
    <SimFrame side={<>
      <Panel title="Orbit"><Slider label="Mass $m$" value={m} set={setM} min={0.5} max={5} step={0.5} unit="kg" /><Slider label="Speed $v$" value={v} set={setV} min={1} max={15} unit="m/s" /><Slider label="Radius $r$" value={r} set={setR} min={1} max={6} step={0.5} unit="m" /></Panel>
      <Readout items={[{ k: 'Centripetal force', v: `${fmt(F)} N`, hot: true }, { k: 'Acceleration $v^2/r$', v: `${fmt(a)} m/s²` }, { k: 'Angular speed $\\omega$', v: `${fmt(w)} rad/s` }, { k: 'Period', v: `${fmt(T)} s` }]} />
      <Mission id="circ-double" task="With $m=2$ kg, $v=6$ m/s, $r=3$ m (F = 24 N), change **only the speed** so the force becomes **four times** bigger (96 N)." check={() => { const ok = m === 2 && r === 3 && Math.abs(F - 96) < 1; return { ok, msg: ok ? 'F ∝ v², so doubling v quadruples F.' : `F = ${fmt(F)} N. Keep m = 2 kg and r = 3 m, then change v.` }; }} />
    </>}>
      <svg viewBox="0 0 440 260" className={SVG}>
        <circle cx="220" cy="130" r={r * 20} fill="none" stroke={col.mute} strokeDasharray="4 4" /><circle cx="220" cy="130" r="4" fill={col.mute} />
        <circle cx={220 + r * 20} cy="130" r={6 + m * 2} fill={col.phy} /><line x1={220 + r * 20} y1="130" x2="220" y2="130" stroke={col.bad} strokeWidth={1 + F / 20} />
        <line x1={220 + r * 20} y1="130" x2={220 + r * 20} y2={130 - v * 8} stroke={col.gold} strokeWidth="3" />
        <text x={228 + r * 20} y={130 - v * 4} fill={col.gold} fontSize="12">v</text><text x="226" y="124" fill={col.bad} fontSize="12">F</text>
      </svg>
      <p className="text-xs text-mute mt-2">The force (red) points to the centre and is perpendicular to the velocity (gold): it changes direction, not speed.</p>
    </SimFrame>
  );
};

/* ───────── Work-energy ramp ───────── */
PHYSICS_SIMS_2['energy-ramp'] = function EnergyRamp() {
  const [F, setF] = useState(60), [th, setTh] = useState(30), [mu, setMu] = useState(0.2), [d, setD] = useState(5), m = 5;
  const W = F * d, Wg = -m * G * Math.sin(rad(th)) * d, Wf = -mu * m * G * Math.cos(rad(th)) * d, net = W + Wg + Wf, v2 = Math.max(0, (2 * net) / m);
  return (
    <SimFrame side={<>
      <Panel title="Push a 5 kg block up the ramp"><Slider label="Push force $F$" value={F} set={setF} min={0} max={120} unit="N" /><Slider label="Slope angle" value={th} set={setTh} min={0} max={60} unit="°" /><Slider label="Friction $\mu$" value={mu} set={setMu} min={0} max={0.8} step={0.05} /><Slider label="Distance $d$" value={d} set={setD} min={1} max={10} unit="m" /></Panel>
      <Readout items={[{ k: 'Work by push', v: `${fmt(W)} J` }, { k: 'Work by gravity', v: `${fmt(Wg)} J` }, { k: 'Work by friction', v: `${fmt(Wf)} J` }, { k: 'Net work = ΔKE', v: `${fmt(net)} J`, hot: true }, { k: 'Final speed', v: net > 0 ? `${fmt(Math.sqrt(v2))} m/s` : 'stalls' }]} />
      <Mission id="ramp-ke" task="Choose settings so the block arrives with **kinetic energy between 40 J and 60 J** (net work in that range)." check={() => { const ok = net >= 40 && net <= 60; return { ok, msg: ok ? `Net work ${fmt(net)} J = ΔKE (work–energy theorem).` : `Net work is ${fmt(net)} J. Change F, angle or μ.` }; }} />
    </>}>
      <svg viewBox="0 0 440 230" className={SVG}>
        <polygon points={`20,200 ${20 + 380 * Math.cos(rad(th))},200 ${20 + 380 * Math.cos(rad(th))},${200 - 380 * Math.sin(rad(th))}`} fill="rgb(var(--panel2))" stroke={col.mute} />
        <g transform={`translate(${20 + (d / 10) * 300 * Math.cos(rad(th))},${200 - (d / 10) * 300 * Math.sin(rad(th))}) rotate(${-th})`}><rect x="-18" y="-30" width="36" height="30" fill={col.phy} rx="4" /><line x1="-18" y1="-15" x2="-18 " y2="-15" /><line x1="-50" y1="-15" x2="-20" y2="-15" stroke={col.gold} strokeWidth="4" /></g>
      </svg>
      <p className="text-xs text-mute mt-2">Work = force × distance along the force × cos(angle). Gravity and friction do negative work.</p>
    </SimFrame>
  );
};

/* ───────── Fluid lab ───────── */
PHYSICS_SIMS_2['fluid-lab'] = function FluidLab() {
  const [A1, setA1] = useState(20), [A2, setA2] = useState(5), [v1, setV1] = useState(2), [h, setH] = useState(0), rho = 1000, P1 = 200000;
  const v2 = (A1 * v1) / A2, P2 = P1 + 0.5 * rho * (v1 * v1 - v2 * v2) - rho * G * h;
  const [mode, setMode] = useState(0); const [vol, setVol] = useState(50), [dens, setDens] = useState(600);
  const Fb = 1000 * G * (vol / 1e6) * 1, Wt = dens * G * (vol / 1e6), frac = Math.min(1, dens / 1000);
  return (
    <SimFrame side={<>
      <Toggle options={['Pipe (Bernoulli)', 'Floating (Archimedes)']} value={mode} set={setMode} />
      {mode === 0 ? <><Panel title="Pipe"><Slider label="Wide area $A_1$" value={A1} set={setA1} min={5} max={40} unit="cm²" /><Slider label="Narrow area $A_2$" value={A2} set={setA2} min={2} max={20} unit="cm²" /><Slider label="Speed in wide $v_1$" value={v1} set={setV1} min={0.5} max={5} step={0.5} unit="m/s" /><Slider label="Height rise $h$" value={h} set={setH} min={0} max={3} step={0.5} unit="m" /></Panel>
        <Readout items={[{ k: 'Speed in narrow $v_2$', v: `${fmt(v2)} m/s`, hot: true }, { k: 'Pressure wide', v: `${fmt(P1 / 1000, 1)} kPa` }, { k: 'Pressure narrow', v: `${fmt(P2 / 1000, 1)} kPa`, hot: true }, { k: 'Flow rate $Av$', v: `${fmt(A1 * v1)} cm²·m/s` }]} /></>
        : <><Panel title="Object in water"><Slider label="Volume" value={vol} set={setVol} min={10} max={200} unit="cm³" /><Slider label="Density" value={dens} set={setDens} min={100} max={2000} step={50} unit="kg/m³" /></Panel>
          <Readout items={[{ k: 'Weight', v: `${fmt(Wt, 3)} N` }, { k: 'Max buoyancy', v: `${fmt(Fb, 3)} N` }, { k: 'Submerged fraction', v: `${fmt(frac * 100, 0)} %`, hot: true }, { k: 'Result', v: dens < 1000 ? 'floats' : dens === 1000 ? 'neutral' : 'sinks' }]} /></>}
      <Mission id="fluid-m" task={mode === 0 ? 'Make the pressure in the narrow section **drop below 190 kPa** with no height change.' : 'Make the object **float with exactly 80% submerged** (density 800 kg/m³).'} check={() => mode === 0 ? { ok: P2 < 190000, msg: P2 < 190000 ? 'Faster flow → lower pressure (Bernoulli).' : `P₂ = ${fmt(P2 / 1000, 1)} kPa — narrow the pipe or speed the flow up.` } : { ok: dens === 800, msg: dens === 800 ? 'Fraction submerged = ρ_object/ρ_fluid.' : 'Set density to 800 kg/m³.' }} />
    </>}>
      {mode === 0 ? <svg viewBox="0 0 440 200" className={SVG}><polygon points={`20,${100 - A1 * 1.8} 200,${100 - A1 * 1.8} 260,${100 - A2 * 1.8} 420,${100 - A2 * 1.8} 420,${100 + A2 * 1.8} 260,${100 + A2 * 1.8} 200,${100 + A1 * 1.8} 20,${100 + A1 * 1.8}`} fill={col.phy} opacity=".3" stroke={col.phy} />
        <text x="60" y="104" fill={col.gold} fontWeight="800">→ {fmt(v1)} m/s</text><text x="300" y="104" fill={col.gold} fontWeight="800">→ {fmt(v2)} m/s</text></svg>
        : <svg viewBox="0 0 440 200" className={SVG}><rect x="120" y="60" width="200" height="130" fill={col.phy} opacity=".25" /><rect x="190" y={60 + 2 - 40 + (1 - frac) * 40 + (dens > 1000 ? 100 : 0)} width="60" height="40" fill={col.gold} rx="4" /><text x="140" y="50" fill={col.mute} fontSize="12">water 1000 kg/m³</text></svg>}
    </SimFrame>
  );
};

/* ───────── Stress–strain ───────── */
PHYSICS_SIMS_2['stress-strain-lab'] = function StressStrain() {
  const [load, setLoad] = useState(40); const E = 200, yld = 250, uts = 400, fr = 0.28;
  const strain = load <= 62.5 ? load / 400 * 0.2 : 0; // simplistic piecewise below
  const stress = Math.min(uts, load * 4); const eps = stress <= yld ? stress / E / 1000 * 1000 : 1.25 + (stress - yld) / 150 * 5 + (load > 95 ? (load - 95) * 4 : 0);
  const state = load < 62.5 ? 'Elastic: returns to length' : load < 95 ? 'Plastic: permanent set' : load < 100 ? 'Necking' : 'FRACTURE';
  const pt = (l: number) => { const s = Math.min(uts, l * 4); const e = s <= yld ? s / E : 1.25 + (s - yld) / 150 * 5 + (l > 95 ? (l - 95) * 4 : 0); return [30 + e * 12, 200 - s * 0.45]; };
  const curve = Array.from({ length: 101 }, (_, i) => pt(i)).map(([x, y]) => `${x},${y}`).join(' ');
  const [cx, cy] = pt(load);
  void strain;
  return (
    <SimFrame side={<>
      <Panel title="Load on the wire"><Slider label="Load" value={load} set={setLoad} min={0} max={100} unit="%" /></Panel>
      <Readout items={[{ k: 'Stress', v: `${fmt(stress, 0)} MPa` }, { k: 'Strain', v: `${fmt(eps, 2)} ×10⁻³` }, { k: 'State', v: state, hot: true }, { k: 'Young’s modulus (slope)', v: `${E} GPa` }]} />
      <Mission id="ss-plastic" task="Stretch the wire into the **plastic region** (permanent deformation) **without** letting it fracture." check={() => { const ok = load >= 62.5 && load < 100; return { ok, msg: ok ? 'Past the elastic limit, the wire will not return to its original length.' : load >= 100 ? 'It fractured! Back off the load.' : 'Still elastic — increase the load.' }; }} />
    </>}>
      <svg viewBox="0 0 440 220" className={SVG}><line x1="30" x2="430" y1="200" y2="200" stroke={col.mute} /><line x1="30" x2="30" y1="10" y2="200" stroke={col.mute} /><polyline points={curve} fill="none" stroke={col.phy} strokeWidth="3" /><circle cx={cx} cy={cy} r="7" fill={col.gold} />
        <text x="40" y="20" fill={col.mute} fontSize="11">stress</text><text x="380" y="214" fill={col.mute} fontSize="11">strain</text>
        <text x={pt(62.5)[0] + 6} y={pt(62.5)[1] + 16} fill={col.mute} fontSize="10">elastic limit</text></svg>
    </SimFrame>
  );
};

/* ───────── Gas lab ───────── */
PHYSICS_SIMS_2['gas-lab'] = function GasLab() {
  const [T, setT] = useState(300), [V, setV] = useState(2), [n] = useState(0.1), [proc, setProc] = useState(0);
  const P = (n * 8.314 * T) / (V / 1000) / 1000;
  const lines = [0, 1, 2].map((k) => Array.from({ length: 30 }, (_, i) => { const v = 1 + (i / 29) * 4; const t = [300, 400, 500][k]; return `${40 + ((v - 1) / 4) * 360},${200 - (((n * 8.314 * t) / (v / 1000) / 1000) / 160) * 180}`; }).join(' '));
  void proc; void setProc;
  return (
    <SimFrame side={<>
      <Panel title="0.1 mol of ideal gas"><Slider label="Temperature $T$" value={T} set={setT} min={200} max={600} step={10} unit="K" /><Slider label="Volume $V$" value={V} set={setV} min={1} max={5} step={0.1} unit="L" /></Panel>
      <Readout items={[{ k: 'Pressure $P=nRT/V$', v: `${fmt(P, 1)} kPa`, hot: true }, { k: '$PV$', v: `${fmt(P * V, 0)} J` }, { k: 'Mean KE / molecule', v: `${fmt(1.5 * 1.38e-23 * T * 1e21, 2)} ×10⁻²¹ J` }, { k: 'rms speed (N₂)', v: `${fmt(Math.sqrt((3 * 8.314 * T) / 0.028), 0)} m/s` }]} />
      <Mission id="gas-boyle" task="Starting at 300 K, 2 L, raise the temperature to **400 K** and adjust $V$ so the **pressure stays the same** (Charles' law)." check={() => { const p0 = (0.1 * 8.314 * 300) / 0.002 / 1000; const ok = T === 400 && Math.abs(P - p0) < 3; return { ok, msg: ok ? 'At constant P, V ∝ T: 2 L × 400/300 = 2.67 L.' : `T=${T}, P=${fmt(P, 1)} kPa (target ${fmt(p0, 1)}).` }; }} />
    </>}>
      <svg viewBox="0 0 440 220" className={SVG}><line x1="40" x2="420" y1="200" y2="200" stroke={col.mute} /><line x1="40" x2="40" y1="10" y2="200" stroke={col.mute} />
        {lines.map((l, i) => <polyline key={i} points={l} fill="none" stroke={[col.phy, col.gold, col.bad][i]} strokeWidth="1.5" opacity=".7" />)}
        <circle cx={40 + ((V - 1) / 4) * 360} cy={200 - (P / 160) * 180} r="7" fill={col.brand} /><text x="360" y="214" fill={col.mute} fontSize="11">V →</text><text x="46" y="18" fill={col.mute} fontSize="11">P (isotherms 300/400/500 K)</text></svg>
    </SimFrame>
  );
};

/* ───────── Carnot ───────── */
PHYSICS_SIMS_2['carnot-lab'] = function CarnotLab() {
  const [Th, setTh] = useState(600), [Tc, setTc] = useState(300), [Qh, setQh] = useState(1000);
  const eta = 1 - Tc / Th, W = eta * Qh, Qc = Qh - W, dS = Qh / Th - Qc / Tc;
  return (
    <SimFrame side={<>
      <Panel title="Reservoirs"><Slider label="Hot $T_H$" value={Th} set={setTh} min={350} max={1000} step={10} unit="K" /><Slider label="Cold $T_C$" value={Tc} set={setTc} min={200} max={340} step={10} unit="K" /><Slider label="Heat in $Q_H$" value={Qh} set={setQh} min={200} max={2000} step={100} unit="J" /></Panel>
      <Readout items={[{ k: 'Efficiency $1-T_C/T_H$', v: `${fmt(eta * 100, 1)} %`, hot: true }, { k: 'Work out', v: `${fmt(W, 0)} J` }, { k: 'Heat rejected', v: `${fmt(Qc, 0)} J` }, { k: 'Net entropy change', v: `${fmt(dS, 3)} J/K` }]} />
      <Mission id="carnot-50" task="Reach a Carnot efficiency of **at least 60 %** while keeping $T_C \\ge 300$ K." check={() => { const ok = eta >= 0.6 && Tc >= 300; return { ok, msg: ok ? 'No engine can beat Carnot efficiency between the same reservoirs.' : `η = ${fmt(eta * 100, 1)} %. Raise T_H (cold temps need absolute zero for 100 %).` }; }} />
    </>}>
      <svg viewBox="0 0 440 240" className={SVG}><rect x="150" y="10" width="140" height="40" rx="8" fill={col.bad} opacity=".7" /><text x="220" y="36" textAnchor="middle" fontWeight="800" fill="#fff">Hot {Th} K</text>
        <rect x="150" y="190" width="140" height="40" rx="8" fill={col.phy} opacity=".7" /><text x="220" y="216" textAnchor="middle" fontWeight="800" fill="#fff">Cold {Tc} K</text>
        <rect x="185" y="85" width="70" height="70" rx="10" fill="rgb(var(--panel2))" stroke={col.brand} strokeWidth="3" /><text x="220" y="125" textAnchor="middle" fontWeight="900" fill={col.brand}>Engine</text>
        <line x1="220" x2="220" y1="50" y2="85" stroke={col.bad} strokeWidth={2 + Qh / 200} /><line x1="220" x2="220" y1="155" y2="190" stroke={col.phy} strokeWidth={2 + Qc / 200} /><line x1="255" x2="340" y1="120" y2="120" stroke={col.gold} strokeWidth={2 + W / 200} />
        <text x="345" y="124" fill={col.gold} fontWeight="800">W={fmt(W, 0)} J</text></svg>
    </SimFrame>
  );
};

/* ───────── Wave lab ───────── */
PHYSICS_SIMS_2['wave-lab'] = function WaveLab() {
  const [f1, setF1] = useState(5), [f2, setF2] = useState(6), [a2, setA2] = useState(1);
  const fb = Math.abs(f1 - f2);
  const pts = Array.from({ length: 200 }, (_, i) => { const t = i / 200; return `${10 + i * 2},${100 - 35 * (Math.sin(2 * Math.PI * f1 * t) + a2 * Math.sin(2 * Math.PI * f2 * t)) / (1 + a2) * 2}`; }).join(' ');
  const [L, setL] = useState(1), [pipe, setPipe] = useState(0), [n, setN] = useState(1);
  const fn = pipe === 0 ? (n * 340) / (2 * L) : ((2 * n - 1) * 340) / (4 * L);
  return (
    <SimFrame side={<>
      <Panel title="Beats (two tones)"><Slider label="Frequency 1" value={f1} set={setF1} min={2} max={12} unit="Hz" /><Slider label="Frequency 2" value={f2} set={setF2} min={2} max={12} unit="Hz" /><Slider label="Amplitude 2" value={a2} set={setA2} min={0} max={1} step={0.1} /></Panel>
      <Panel title="Air column"><Toggle options={['Open pipe', 'Closed pipe']} value={pipe} set={setPipe} /><Slider label="Length" value={L} set={setL} min={0.2} max={2} step={0.1} unit="m" /><Slider label="Harmonic number" value={n} set={setN} min={1} max={4} /></Panel>
      <Readout items={[{ k: 'Beat frequency', v: `${fb} Hz`, hot: true }, { k: 'Pipe frequency (v=340)', v: `${fmt(fn, 0)} Hz`, hot: true }]} />
      <Mission id="wave-beat" task="Produce **exactly 3 beats per second** with the two tones." check={() => ({ ok: fb === 3, msg: fb === 3 ? 'Beat frequency = |f₁ − f₂|.' : `You have ${fb} beats/s. Make the frequencies differ by 3 Hz.` })} />
    </>}>
      <svg viewBox="0 0 420 200" className={SVG}><line x1="10" x2="410" y1="100" y2="100" stroke={col.mute} opacity=".4" /><polyline points={pts} fill="none" stroke={col.phy} strokeWidth="2" />
        <text x="14" y="16" fontSize="11" fill={col.mute}>superposition over 1 s</text></svg>
      <p className="text-xs text-mute mt-2">Where the envelope swells and shrinks you hear beats. Open pipes support all harmonics; closed pipes only odd ones.</p>
    </SimFrame>
  );
};

/* ───────── Electric field ───────── */
PHYSICS_SIMS_2['field-lab'] = function FieldLab() {
  const [q1, setQ1] = useState(4), [q2, setQ2] = useState(-4), [d, setD] = useState(0.3);
  const k = 8.99e9, F = (k * Math.abs(q1 * q2) * 1e-12) / (d * d), Ef = (k * Math.abs(q1) * 1e-6) / (d * d), Vm = k * (q1 * 1e-6) / d;
  const x1 = 220 - d * 250, x2 = 220 + d * 250;
  return (
    <SimFrame side={<>
      <Panel title="Two point charges"><Slider label="$q_1$" value={q1} set={setQ1} min={-8} max={8} unit="µC" /><Slider label="$q_2$" value={q2} set={setQ2} min={-8} max={8} unit="µC" /><Slider label="Separation $r$" value={d} set={setD} min={0.1} max={0.5} step={0.05} unit="m" /></Panel>
      <Readout items={[{ k: 'Coulomb force', v: `${fmt(F)} N`, hot: true }, { k: 'Nature', v: q1 * q2 > 0 ? 'repulsive' : q1 * q2 < 0 ? 'attractive' : 'none' }, { k: 'Field of $q_1$ at $q_2$', v: `${fmt(Ef / 1000, 1)} kN/C` }, { k: 'Potential of $q_1$ at $q_2$', v: `${fmt(Vm / 1000, 1)} kV` }]} />
      <Mission id="field-quad" task="Find the separation that gives a force of about **1 N** for charges of 4 µC and −4 µC (hint: $r=\\sqrt{kq_1q_2/F}$)." check={() => { const ok = Math.abs(q1) === 4 && Math.abs(q2) === 4 && Math.abs(F - 1) < 0.5; return { ok, msg: ok ? 'Force falls with the square of distance.' : `F = ${fmt(F)} N. Use ±4 µC and tune r.` }; }} />
    </>}>
      <svg viewBox="0 0 440 200" className={SVG}>
        {[-60, -30, 0, 30, 60].map((dy) => <path key={dy} d={`M ${x1} 100 Q 220 ${100 + dy * 1.6} ${x2} 100`} fill="none" stroke={col.gold} opacity=".6" strokeDasharray={q1 * q2 > 0 ? '3 5' : undefined} />)}
        <circle cx={x1} cy="100" r={8 + Math.abs(q1)} fill={q1 >= 0 ? col.bad : col.phy} /><text x={x1} y="104" textAnchor="middle" fill="#fff" fontWeight="900">{q1 >= 0 ? '+' : '−'}</text>
        <circle cx={x2} cy="100" r={8 + Math.abs(q2)} fill={q2 >= 0 ? col.bad : col.phy} /><text x={x2} y="104" textAnchor="middle" fill="#fff" fontWeight="900">{q2 >= 0 ? '+' : '−'}</text></svg>
    </SimFrame>
  );
};

/* ───────── Circuit builder ───────── */
PHYSICS_SIMS_2['circuit-lab'] = function CircuitLab() {
  const [V, setV] = useState(12), [r1, setR1] = useState(6), [r2, setR2] = useState(12), [mode, setMode] = useState(0);
  const Rt = mode === 0 ? r1 + r2 : (r1 * r2) / (r1 + r2), I = V / Rt;
  const i1 = mode === 0 ? I : V / r1, i2 = mode === 0 ? I : V / r2, v1 = mode === 0 ? i1 * r1 : V, v2 = mode === 0 ? i2 * r2 : V;
  return (
    <SimFrame side={<>
      <Panel title="Circuit"><Toggle options={['Series', 'Parallel']} value={mode} set={setMode} /><Slider label="Battery $V$" value={V} set={setV} min={3} max={24} unit="V" /><Slider label="$R_1$" value={r1} set={setR1} min={1} max={20} unit="Ω" /><Slider label="$R_2$" value={r2} set={setR2} min={1} max={20} unit="Ω" /></Panel>
      <Readout items={[{ k: 'Total resistance', v: `${fmt(Rt)} Ω`, hot: true }, { k: 'Total current', v: `${fmt(I)} A`, hot: true }, { k: '$R_1$: V, I', v: `${fmt(v1)} V, ${fmt(i1)} A` }, { k: '$R_2$: V, I', v: `${fmt(v2)} V, ${fmt(i2)} A` }, { k: 'Power total', v: `${fmt(V * I)} W` }]} />
      <Mission id="circ-2A" task="Using a 12 V battery, choose a **series** circuit with total current of **exactly 1 A** (e.g. total 12 Ω)." check={() => { const ok = mode === 0 && V === 12 && Math.abs(I - 1) < 0.02; return { ok, msg: ok ? 'V = IR with R = R₁ + R₂.' : `Now I = ${fmt(I)} A (mode: ${mode === 0 ? 'series' : 'parallel'}).` }; }} />
    </>}>
      <svg viewBox="0 0 440 220" className={SVG}><rect x="60" y="40" width="320" height="140" fill="none" stroke={col.mute} strokeWidth="3" rx="10" />
        <rect x="40" y="95" width="40" height="30" fill="rgb(var(--panel))" stroke={col.gold} strokeWidth="3" /><text x="60" y="115" textAnchor="middle" fill={col.gold} fontWeight="900" fontSize="12">{V}V</text>
        {mode === 0 ? <><rect x="150" y="28" width="60" height="24" fill="rgb(var(--panel))" stroke={col.phy} strokeWidth="3" /><text x="180" y="45" textAnchor="middle" fill={col.phy} fontSize="12" fontWeight="800">{r1}Ω</text>
          <rect x="250" y="28" width="60" height="24" fill="rgb(var(--panel))" stroke={col.brand} strokeWidth="3" /><text x="280" y="45" textAnchor="middle" fill={col.brand} fontSize="12" fontWeight="800">{r2}Ω</text></>
          : <><line x1="200" x2="200" y1="40" y2="180" stroke={col.mute} strokeWidth="3" /><line x1="300" x2="300" y1="40" y2="180" stroke={col.mute} strokeWidth="3" />
            <rect x="170" y="85" width="60" height="30" fill="rgb(var(--panel))" stroke={col.phy} strokeWidth="3" /><text x="200" y="105" textAnchor="middle" fill={col.phy} fontSize="12" fontWeight="800">{r1}Ω</text>
            <rect x="270" y="85" width="60" height="30" fill="rgb(var(--panel))" stroke={col.brand} strokeWidth="3" /><text x="300" y="105" textAnchor="middle" fill={col.brand} fontSize="12" fontWeight="800">{r2}Ω</text></>}</svg>
    </SimFrame>
  );
};

/* ───────── Magnetic force lab ───────── */
PHYSICS_SIMS_2['magnet-lab'] = function MagnetLab() {
  const [v, setV] = useState(1e6), [B, setB] = useState(0.05), [m, setM] = useState(1), [q, setQ] = useState(1);
  const mp = 1.67e-27, e = 1.6e-19, r = (m * mp * v) / (q * e * B), T = (2 * Math.PI * m * mp) / (q * e * B), F = q * e * v * B;
  const R = Math.min(90, Math.max(12, r * 1000)) ;
  return (
    <SimFrame side={<>
      <Panel title="Particle (proton-like)"><Slider label="Speed $v$" value={v / 1e5} set={(x) => setV(x * 1e5)} min={1} max={30} unit="×10⁵ m/s" /><Slider label="Field $B$" value={B} set={setB} min={0.01} max={0.2} step={0.01} unit="T" /><Slider label="Mass (×proton)" value={m} set={setM} min={1} max={4} /><Slider label="Charge (×e)" value={q} set={setQ} min={1} max={3} /></Panel>
      <Readout items={[{ k: 'Force $qvB$', v: `${fmt(F * 1e15, 2)} ×10⁻¹⁵ N` }, { k: 'Radius $mv/qB$', v: `${fmt(r * 100, 2)} cm`, hot: true }, { k: 'Period $2\\pi m/qB$', v: `${fmt(T * 1e6, 3)} µs` }]} />
      <Mission id="mag-radius" task="Choose $v$ and $B$ for a **radius of about 10 cm** with a proton (m = 1, q = 1)." check={() => { const ok = m === 1 && q === 1 && Math.abs(r * 100 - 10) < 1.5; return { ok, msg: ok ? 'Period is independent of speed: faster particles go on bigger circles.' : `r = ${fmt(r * 100, 1)} cm. Use r = mv/(qB).` }; }} />
    </>}>
      <svg viewBox="0 0 440 240" className={SVG}>{Array.from({ length: 40 }, (_, i) => <text key={i} x={25 + (i % 10) * 42} y={30 + Math.floor(i / 10) * 55} fill={col.mute} opacity=".4">×</text>)}
        <circle cx="220" cy="120" r={R} fill="none" stroke={col.gold} strokeWidth="3" /><circle cx={220 + R} cy="120" r="7" fill={col.bad} /><line x1={220 + R} y1="120" x2={220 + R} y2="85" stroke={col.phy} strokeWidth="3" /><line x1={220 + R} y1="120" x2={220 + R - 30} y2="120" stroke={col.brand} strokeWidth="3" /></svg>
      <p className="text-xs text-mute mt-2">B points into the page (×). The magnetic force (brand colour) is always perpendicular to velocity, so it bends the path and does no work.</p>
    </SimFrame>
  );
};

/* ───────── Relativity ───────── */
PHYSICS_SIMS_2['relativity-lab'] = function RelativityLab() {
  const [b, setB] = useState(0.6), [t0, setT0] = useState(10), [L0, setL0] = useState(100), [m, setM] = useState(1);
  const g = 1 / Math.sqrt(1 - b * b);
  return (
    <SimFrame side={<>
      <Panel title="Spaceship"><Slider label="Speed $v/c$" value={b} set={setB} min={0} max={0.99} step={0.01} dp={2} /><Slider label="Proper time" value={t0} set={setT0} min={1} max={20} unit="yr" /><Slider label="Proper length" value={L0} set={setL0} min={10} max={200} unit="m" /><Slider label="Rest mass" value={m} set={setM} min={1} max={10} unit="kg" /></Panel>
      <Readout items={[{ k: 'Gamma $\\gamma$', v: fmt(g, 3), hot: true }, { k: 'Dilated time', v: `${fmt(g * t0)} yr` }, { k: 'Contracted length', v: `${fmt(L0 / g)} m` }, { k: 'Rest energy $mc^2$', v: `${fmt((m * 9e16) / 1e16, 2)} ×10¹⁶ J` }, { k: 'Total energy', v: `${fmt((g * m * 9e16) / 1e16, 2)} ×10¹⁶ J` }]} />
      <Mission id="rel-gamma2" task="Find the speed where **γ = 2** (time doubles). Aim for $v/c≈0.87$." check={() => { const ok = Math.abs(g - 2) < 0.12; return { ok, msg: ok ? 'γ = 2 at v = c√3/2 ≈ 0.866c.' : `γ = ${fmt(g, 3)}. Adjust v/c.` }; }} />
    </>}>
      <svg viewBox="0 0 440 200" className={SVG}><rect x="30" y="40" width="380" height="30" rx="8" fill={col.mute} opacity=".3" /><text x="34" y="35" fontSize="11" fill={col.mute}>proper length {L0} m</text>
        <rect x="30" y="110" width={Math.max(8, 380 / g)} height="30" rx="8" fill={col.phy} /><text x="34" y="105" fontSize="11" fill={col.mute}>as seen at v = {fmt(b, 2)}c: {fmt(L0 / g)} m</text>
        <text x="30" y="175" fill={col.gold} fontWeight="800">Clock runs {fmt(g, 2)}× slower</text></svg>
    </SimFrame>
  );
};

/* ───────── Nuclear decay balancer ───────── */
const DECAYS = [
  { name: 'Uranium-238 α-decay', p: [238, 92], kind: 'alpha', d: ['Th', 234, 90] }, { name: 'Carbon-14 β⁻ decay', p: [14, 6], kind: 'beta', d: ['N', 14, 7] },
  { name: 'Radium-226 α-decay', p: [226, 88], kind: 'alpha', d: ['Rn', 222, 86] }, { name: 'Thorium-234 β⁻ decay', p: [234, 90], kind: 'beta', d: ['Pa', 234, 91] },
  { name: 'Polonium-210 α-decay', p: [210, 84], kind: 'alpha', d: ['Pb', 206, 82] }, { name: 'Sodium-24 β⁻ decay', p: [24, 11], kind: 'beta', d: ['Mg', 24, 12] },
] as const;
PHYSICS_SIMS_2['nuclear-lab'] = function NuclearLab() {
  const [i, setI] = useState(0), [A, setA] = useState(0), [Z, setZ] = useState(0), [msg, setMsg] = useState(''), [score, setScore] = useState(0);
  const d = DECAYS[i];
  const check = () => { const ok = A === d.d[1] && Z === d.d[2]; setMsg(ok ? `✅ ${d.d[0]}-${d.d[1]}: A and Z are both conserved.` : `❌ Check: total A and total Z must match on both sides${d.kind === 'alpha' ? ' (α = ⁴₂He)' : ' (β⁻ = e⁻ and an antineutrino, Z increases by 1)'}.`); if (ok) setScore((s) => s + 1); };
  return (
    <SimFrame side={<>
      <Panel title="Balance the daughter nucleus"><Slider label="Daughter mass number A" value={A} set={setA} min={0} max={240} /><Slider label="Daughter atomic number Z" value={Z} set={setZ} min={0} max={95} />
        <div className="flex gap-2"><button className="btn btn-primary flex-1" onClick={check}>Check</button><button className="btn btn-ghost" onClick={() => { setI((i + 1) % DECAYS.length); setMsg(''); setA(0); setZ(0); }}>Next decay</button></div>{msg && <p className="mt-2 text-sm font-bold">{msg}</p>}</Panel>
      <Readout items={[{ k: 'Solved', v: String(score) }, { k: 'Rule', v: 'A, Z conserved', hot: true }]} />
      <Mission id="nuc-alpha" task="Solve an **α-decay**: the daughter loses 4 in A and 2 in Z. Pick the decay marked α and balance it, then press Check in the panel above, then here." check={() => ({ ok: score >= 1, msg: score >= 1 ? 'You balanced a nuclear equation.' : 'Solve one equation first with the Check button.' })} />
    </>}>
      <div className="text-center py-8 text-2xl font-black mono"><div className="text-sm text-mute mb-3">{d.name}</div>
        <sup>{d.p[0]}</sup><sub>{d.p[1]}</sub> → <sup>{A || '?'}</sup><sub>{Z || '?'}</sub>X + {d.kind === 'alpha' ? <><sup>4</sup><sub>2</sub>He</> : <>e⁻ + ν̄</>}</div>
      <p className="text-xs text-mute">Total nucleon number (A) and total charge (Z) must be the same before and after.</p>
    </SimFrame>
  );
};
