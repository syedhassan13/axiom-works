'use client';
import { RoundsMission, type RoundsCfg, type SceneProps } from '../core/Rounds';
import * as P from './models';
import { Backdrop, Mono, ResistorSym, Stars, VW } from './art';

/* ====================================================== Circuit Bench — bulb budget */
interface BulbR { V: number; rint: number; n: number }
const BULB = 12; // ohms (6 V / 3 W lamp)
function BulbScene({ R, p, t, phase }: SceneProps<BulbR>) {
  const r = P.seriesBulbs(R.V, R.rint, p.Rs, BULB, R.n); const ratio = r.Pb / 3; const burnt = ratio > 1.5 && phase !== 'plan';
  const lit = phase === 'plan' ? 0 : Math.min(1, t / 0.5);
  const glow = burnt ? 0 : Math.min(1, ratio) * lit; const flow = (t * 60) % 40;
  return (
    <svg viewBox="0 0 1000 340" className="w-full block" role="img" aria-label="Series resistor with parallel lamps">
      <Backdrop h={340} />
      <path d="M130 90 H300 M440 90 H760 V260 H130 V200" fill="none" stroke="#9aa7b3" strokeWidth="3" />
      <ResistorSym x1={300} x2={440} y={90} label={`Rs = ${p.Rs.toFixed(1)} Ω`} color="#f0b44c" />
      <g><rect x="90" y="130" width="80" height="70" fill="#10161b" stroke="#59636e" /><line x1="110" x2="150" y1="150" y2="150" stroke="#cbd3da" strokeWidth="3" /><line x1="120" x2="140" y1="165" y2="165" stroke="#cbd3da" strokeWidth="6" /><Mono x={130} y={190} anchor="middle" size={11}>{R.V} V</Mono><Mono x={130} y={222} anchor="middle" size={10} fill="#8a95a1">r = {R.rint} Ω</Mono></g>
      <path d="M130 130 V90" stroke="#9aa7b3" strokeWidth="3" />
      {Array.from({ length: R.n }, (_, i) => { const x = 560 + i * 80; return (
        <g key={i}><path d={`M${x} 90 V130 M${x} 220 V260`} stroke="#9aa7b3" strokeWidth="3" /><circle cx={x} cy="175" r="40" fill="#1d2a33" stroke="#9aa7b3" strokeWidth="3" />
          <circle cx={x} cy="175" r="38" fill="#ffd45e" opacity={glow * 0.95} />
          <path d={`M${x - 14} 195 Q${x - 8} 165 ${x} 180 Q${x + 8} 165 ${x + 14} 195`} fill="none" stroke={burnt ? '#ee6a4a' : glow > 0.15 ? '#fff6d6' : '#6b7480'} strokeWidth="2.5" strokeDasharray={burnt ? '4 6' : ''} />
          {burnt && <text x={x} y={238} textAnchor="middle" fill="#ee6a4a" fontSize="12" fontFamily="Consolas, monospace">burnt out</text>}</g>); })}
      <path d="M130 90 H300" stroke="#4cc9e0" strokeWidth="3" strokeDasharray="6 14" strokeDashoffset={-flow} opacity={phase === 'plan' ? 0 : 0.9} />
      <g transform="translate(240,260)"><circle r="20" fill="#10161b" stroke="#9aa7b3" strokeWidth="2" /><Mono x={0} y={5} anchor="middle" size={14}>A</Mono></g>
      <Mono x={20} y={34} size={14} fill="#4cc9e0">current I = {r.I.toFixed(2)} A</Mono><Mono x={20} y={58} size={14} fill="#f0b44c">voltage across each lamp = {r.Vb.toFixed(2)} V (rated 6 V)</Mono>
      <Mono x={600} y={34} size={14}>{R.n} lamp{R.n > 1 ? 's' : ''} in parallel · each 6 V / 3 W → {BULB} Ω</Mono>
      <rect x="600" y="296" width="300" height="12" fill="#10161b" stroke="#394552" /><rect x="600" y="296" width={Math.min(300, ratio * 150)} height="12" fill={ratio > 1.1 ? '#ee6a4a' : ratio >= 0.9 ? '#5fd38d' : '#4cc9e0'} /><line x1={600 + 150} x2={600 + 150} y1="290" y2="314" stroke="#cbd3da" /><Mono x={600} y={326} size={10} fill="#8a95a1">lamp power {r.Pb.toFixed(2)} W of 3 W rated</Mono>
    </svg>
  );
}
export const bulbCfg: RoundsCfg<BulbR> = {
  rounds: () => [{ V: 12, rint: 0.5, n: 1 }, { V: 12, rint: 0.5, n: 2 }, { V: 12, rint: 0.5, n: 3 }],
  roundTitle: (R) => `${R.n} lamp${R.n > 1 ? 's' : ''}`,
  params: () => [{ id: 'Rs', label: 'Series resistor Rs', min: 0, max: 30, step: 0.1, unit: 'Ω', init: 2 }],
  info: (R) => `A **${R.V} V** battery (internal resistance ${R.rint} Ω) must light **${R.n} identical 6 V / 3 W lamp${R.n > 1 ? 's' : ''}** wired in parallel. Choose the series resistor that gives each lamp its rated voltage (±5 %). Too little and the filament burns out.`,
  readout: (R, p) => { const r = P.seriesBulbs(R.V, R.rint, p.Rs, BULB, R.n); return `R_total = ${r.Rtot.toFixed(2)} Ω · I = ${r.I.toFixed(2)} A · V_lamp = ${r.Vb.toFixed(2)} V`; },
  evaluate: (R, p) => { const r = P.seriesBulbs(R.V, R.rint, p.Rs, BULB, R.n); const ok = Math.abs(r.Vb - 6) <= 0.3; return { ok, T: 2, msg: ok ? `Each lamp gets ${r.Vb.toFixed(2)} V — perfect. The resistor drops the extra ${(R.V - r.Vb - r.I * R.rint).toFixed(1)} V while carrying the full ${r.I.toFixed(2)} A.` : r.Pb / 3 > 1.5 ? `${r.Vb.toFixed(2)} V across each lamp — they burn out! Add more series resistance.` : r.Vb > 6 ? `${r.Vb.toFixed(2)} V — a little too bright; increase Rs.` : `${r.Vb.toFixed(2)} V — too dim; reduce Rs.` } },
  Scene: BulbScene,
  formulas: 'Parallel lamps: $\\dfrac{1}{R_p} = \\sum \\dfrac{1}{R_i}$ ⇒ $R_p = 12/n$\n\nCurrent: $I = \\dfrac{\\mathcal{E}}{r + R_s + R_p}$, lamp voltage $V = I R_p$\n\nSolve $V = 6$ for $R_s$: $R_s = \\dfrac{\\mathcal{E} R_p}{6} - r - R_p$',
  discoveries: ['Resistors in series add: $R = R_1 + R_2$; in parallel $1/R = 1/R_1 + 1/R_2$.', 'A battery with internal resistance $r$ drives $I = \\mathcal{E}/(R_{ext} + r)$; the terminal voltage drops when more current is drawn.', 'A series resistor shares the battery voltage (potential divider) — more lamps in parallel need a smaller $R_s$.'],
};
export const BulbMission = () => <RoundsMission cfg={bulbCfg} />;

/* ====================================================== Circuit Bench — Wheatstone bridge */
interface BrR { V: number; R1: number; R2: number; R3: number }
function BridgeScene({ R, p, t, phase }: SceneProps<BrR>) {
  const b = P.bridge(R.V, R.R1, R.R2, R.R3, p.R4); const ang = Math.max(-60, Math.min(60, (b.Vg / R.V) * 400)); const n = phase === 'plan' ? ang : ang * Math.min(1, t / 0.8);
  return (
    <svg viewBox="0 0 1000 380" className="w-full block" role="img" aria-label="Wheatstone bridge with galvanometer">
      <Backdrop h={380} />
      <path d="M500 40 L300 190 L500 340 L700 190 Z" fill="none" stroke="#9aa7b3" strokeWidth="3" /><path d="M300 190 H700" stroke="#9aa7b3" strokeWidth="3" />
      <g><rect x="440" y="10" width="120" height="30" fill="#10161b" stroke="#59636e" /><Mono x={500} y={31} anchor="middle" size={13} fill="#f0b44c">{R.V} V cell</Mono></g>
      {[[400, 115, R.R1, 'R₁', 'R₁'], [400, 265, R.R2, 'R₂'], [600, 115, R.R3, 'R₃'], [600, 265, p.R4, 'R₄']].map(([x, y, v, l], i) => <g key={i}><rect x={(x as number) - 44} y={(y as number) - 15} width="88" height="30" fill="#1d2a33" stroke={i === 3 ? '#4cc9e0' : '#59636e'} strokeWidth={i === 3 ? 2.5 : 1.5} /><Mono x={x as number} y={(y as number) + 5} anchor="middle" size={13} fill={i === 3 ? '#4cc9e0' : '#cbd3da'}>{l as string} = {(v as number).toFixed(i === 3 ? 1 : 0)} Ω</Mono></g>)}
      <g transform="translate(500,190)"><circle r="46" fill="#e8e2cd" stroke="#2a2a2a" strokeWidth="3" />{[-50, -25, 0, 25, 50].map((a) => <line key={a} x1="0" y1="-34" x2="0" y2="-40" stroke="#222" transform={`rotate(${a})`} />)}<line x1="0" y1="14" x2="0" y2="-36" stroke="#c0392b" strokeWidth="2.5" transform={`rotate(${n})`} /><circle r="4" fill="#222" /><Mono x={0} y={30} anchor="middle" size={10} fill="#222">G</Mono></g>
      <Mono x={20} y={36} size={14}>V_G = {b.Vg.toFixed(3)} V</Mono><Mono x={20} y={60} size={14} fill={Math.abs(b.Vg) < 0.02 * R.V ? '#5fd38d' : '#cbd3da'}>{Math.abs(b.Vg) < 0.02 * R.V ? 'balanced ✓' : b.Vg > 0 ? 'needle right' : 'needle left'}</Mono>
    </svg>
  );
}
export const bridgeCfg: RoundsCfg<BrR> = {
  rounds: (r) => [{ V: 6, R1: r.pick([100, 200]), R2: r.pick([150, 300]), R3: 100 }, { V: 6, R1: r.pick([40, 60]), R2: r.pick([120, 180]), R3: r.pick([30, 50]) }, { V: 9, R1: r.pick([470, 330]), R2: r.pick([100, 220]), R3: r.pick([680, 1000]) }],
  roundTitle: (R, i) => `bridge ${i + 1}`,
  params: (R) => [{ id: 'R4', label: 'Rheostat R₄', min: 1, max: Math.round(R.R3 * R.R2 / R.R1 * 2.2 / 5) * 5 + 5, step: 0.5, unit: 'Ω', init: Math.round(R.R3 * R.R2 / R.R1 * 0.5) }],
  info: (R) => `A Wheatstone bridge: R₁ = **${R.R1} Ω**, R₂ = **${R.R2} Ω**, R₃ = **${R.R3} Ω**. Turn the rheostat R₄ until the galvanometer reads zero — the bridge is **balanced** (within 2 %).`,
  readout: (R, p) => `V_G = ${P.bridge(R.V, R.R1, R.R2, R.R3, p.R4).Vg.toFixed(3)} V`,
  evaluate: (R, p) => { const ans = P.balancedR4(R.R1, R.R2, R.R3); const ok = Math.abs(p.R4 - ans) / ans <= 0.02; return { ok, T: 1.4, msg: ok ? `Balanced at R₄ = ${p.R4.toFixed(1)} Ω. At balance no current flows through G, and R₁/R₂ = R₃/R₄ — so an unknown resistance can be found from three known ones.` : p.R4 < ans ? 'The needle deflects — R₄ is too small; turn it up.' : 'The needle deflects — R₄ is too large; turn it down.' } },
  Scene: BridgeScene,
  formulas: 'Potentials of the two mid-points: $V_A = V\\dfrac{R_2}{R_1 + R_2}$, $V_B = V\\dfrac{R_4}{R_3 + R_4}$\n\nBalance ($V_A = V_B$): $\\dfrac{R_1}{R_2} = \\dfrac{R_3}{R_4}$ ⇒ $R_4 = \\dfrac{R_2 R_3}{R_1}$',
  discoveries: ['Two potential dividers in parallel have equal mid-point voltages when their resistance ratios match.', 'At balance no current flows through the galvanometer: $R_1/R_2 = R_3/R_4$.', 'The bridge measures an unknown resistance without needing an accurate voltmeter or ammeter.'],
};
export const BridgeMission = () => <RoundsMission cfg={bridgeCfg} />;

/* ====================================================== Mass spectrometer */
interface MsR { mode: 'B' | 'V'; A: number; V: number; B: number; target: number; name: string }
function MsScene({ R, p, t, phase }: SceneProps<MsR>) {
  const V = R.mode === 'V' ? p.V : R.V; const B = R.mode === 'B' ? p.B : R.B; const r = P.ionRadius(R.A, V, B); const px = 1000; const cx0 = 200, y0 = 320;
  const rr = Math.min(r * px, 330); const prog = phase === 'plan' ? 0 : Math.min(1, t / 2.2); const ang = Math.PI * prog; const bx = cx0 + rr - rr * Math.cos(ang); const by = y0 - rr * Math.sin(ang);
  const tgtX = cx0 + 2 * R.target * px; const hit = Math.abs(r - R.target) / R.target <= 0.03;
  return (
    <svg viewBox="0 0 1000 380" className="w-full block" role="img" aria-label="Mass spectrometer: ion path in a magnetic field">
      <Backdrop h={380} />
      <rect x="60" y="20" width="900" height={y0 - 20} fill="#1b2b38" />{Array.from({ length: 6 }, (_, i) => Array.from({ length: 16 }, (_, j) => <g key={`${i}-${j}`} stroke="#35566b" strokeWidth="1.3"><line x1={90 + j * 55} y1={50 + i * 50} x2={98 + j * 55} y2={58 + i * 50} /><line x1={98 + j * 55} y1={50 + i * 50} x2={90 + j * 55} y2={58 + i * 50} /></g>))}
      <Mono x={72} y={36} size={11} fill="#6aa5c4">B into the page (×)</Mono>
      <rect x="60" y={y0} width="900" height="12" fill="#59636e" /><rect x={tgtX - 10 * 1.5} y={y0 - 3} width="30" height="18" fill={hit && phase === 'done' ? '#5fd38d' : '#f0b44c'} opacity=".85" /><Mono x={tgtX} y={y0 + 34} anchor="middle" size={11} fill="#f0b44c">detector slot</Mono>
      <rect x={cx0 - 40} y={y0} width="40" height="12" fill="#10161b" /><Mono x={cx0 - 52} y={y0 + 34} size={11}>source ({R.name})</Mono>
      <path d={`M${cx0} ${y0} A${rr} ${rr} 0 0 1 ${cx0 + 2 * rr} ${y0}`} fill="none" stroke="#4cc9e0" strokeWidth="2" strokeDasharray="4 4" opacity=".7" />
      <circle cx={bx} cy={by} r="6" fill="#fff" stroke="#4cc9e0" strokeWidth="2" />
      <Mono x={600} y={30} size={14}>V = {V.toFixed(0)} V · B = {B.toFixed(3)} T · A = {R.A}</Mono><Mono x={600} y={52} size={14} fill="#f0b44c">orbit radius r = {(r * 100).toFixed(1)} cm (target {(R.target * 100).toFixed(1)} cm)</Mono>
    </svg>
  );
}
export const msCfg: RoundsCfg<MsR> = {
  rounds: () => [{ mode: 'B', A: 12, V: 1000, B: 0, target: 0.15, name: 'carbon-12' }, { mode: 'B', A: 35, V: 2000, B: 0, target: 0.2, name: 'chlorine-35' }, { mode: 'V', A: 12, V: 0, B: 0.2, target: 0.12, name: 'carbon-12' }],
  roundTitle: (R) => R.name,
  params: (R) => R.mode === 'B' ? [{ id: 'B', label: 'Magnetic field B', min: 0.02, max: 0.6, step: 0.001, unit: 'T', init: 0.3 }] : [{ id: 'V', label: 'Accelerating voltage V', min: 100, max: 5000, step: 10, unit: 'V', init: 1000 }],
  info: (R) => R.mode === 'B' ? `Singly charged **${R.name}** ions (A = ${R.A}) are accelerated through **${R.V} V** and enter a magnetic field. Tune **B** so the ions land in the slot, at orbit radius **${(R.target * 100).toFixed(0)} cm** (±3 %).` : `Carbon-12 ions enter a fixed **${R.B} T** field. Tune the **accelerating voltage** so the orbit radius is **${(R.target * 100).toFixed(0)} cm** (±3 %).`,
  readout: (R, p) => { const V = R.mode === 'V' ? p.V : R.V, B = R.mode === 'B' ? p.B : R.B; const v = Math.sqrt((2 * P.E_CHARGE * V) / (R.A * P.AMU)); return `v = ${(v / 1000).toFixed(0)} km/s · r = ${(P.ionRadius(R.A, V, B) * 100).toFixed(1)} cm`; },
  evaluate: (R, p) => { const V = R.mode === 'V' ? p.V : R.V, B = R.mode === 'B' ? p.B : R.B; const r = P.ionRadius(R.A, V, B); const ok = Math.abs(r - R.target) / R.target <= 0.03; return { ok, T: 2.4, msg: ok ? `On target: r = ${(r * 100).toFixed(1)} cm. Magnetic force provides the centripetal force, $qvB = mv^2/r$.` : r > R.target ? `The ions swing too wide (${(r * 100).toFixed(1)} cm). ${R.mode === 'B' ? 'Strengthen the field.' : 'Lower the voltage — slower ions bend more tightly.'}` : `The ions bend too tightly (${(r * 100).toFixed(1)} cm). ${R.mode === 'B' ? 'Weaken the field.' : 'Raise the voltage.'}` } },
  Scene: MsScene,
  formulas: 'Acceleration: $qV = \\tfrac12 m v^2$ ⇒ $v = \\sqrt{2qV/m}$\n\nMagnetic force = centripetal force: $qvB = \\dfrac{mv^2}{r}$ ⇒ $r = \\dfrac{mv}{qB} = \\dfrac{1}{B}\\sqrt{\\dfrac{2mV}{q}}$',
  discoveries: ['A magnetic force $qvB$ is always perpendicular to the velocity, so it bends the path into a circle without changing speed.', 'Equating to centripetal force gives $r = mv/(qB)$ — heavier ions land farther out.', 'The radius scales as $\\sqrt{V}/B$: that is how a mass spectrometer separates isotopes.'],
};
export const MassSpecMission = () => <RoundsMission cfg={msCfg} />;

/* ====================================================== Orbit control */
interface OrR { kind: 'circle' | 'ellipse' | 'geo'; alt: number; apo?: number; view: number; title: string }
function OrbitScene({ R, p, t, phase }: SceneProps<OrR>) {
  const sc = 180 / R.view; const cx = 500, cy = 210; const RE = P.R_EARTH;
  let pts: { x: number; y: number }[] = []; let sat = { x: RE + R.alt * 1e3, y: 0 }; let note = ''; let T = 1;
  if (R.kind === 'geo') {
    const r = p.r * 1e3; T = P.orbitPeriod(r); const th = (2 * Math.PI * (phase === 'plan' ? 0 : t * 14400)) / T; sat = { x: r * Math.cos(th), y: r * Math.sin(th) };
    pts = Array.from({ length: 90 }, (_, i) => ({ x: r * Math.cos((i / 90) * 2 * Math.PI), y: r * Math.sin((i / 90) * 2 * Math.PI) })); note = `period ${(T / 3600).toFixed(2)} h`;
  } else {
    const o = P.orbit(RE + R.alt * 1e3, p.v * 1000, R.kind === 'ellipse' ? 9500 : 6200, 5); pts = o.pts;
    const k = phase === 'plan' ? 0 : Math.min(pts.length - 1, Math.floor((pts.length - 1) * Math.min(1, t / 3))); sat = pts[k]; note = o.crashed ? 'crashes into the planet' : `lowest ${((o.rmin - RE) / 1e3).toFixed(0)} km · highest ${((o.rmax - RE) / 1e3).toFixed(0)} km`;
  }
  const X = (m: number) => cx + m * sc, Y = (m: number) => cy - m * sc;
  return (
    <svg viewBox="0 0 1000 420" className="w-full block" role="img" aria-label="Satellite orbit around Earth">
      <Backdrop h={420} /><Stars h={420} />
      <circle cx={cx} cy={cy} r={RE * sc} fill="#2f7fa8" stroke="#8fc7e6" /><path d={`M${cx - RE * sc * 0.5} ${cy - RE * sc * 0.4} q${RE * sc * 0.3} -${RE * sc * 0.3} ${RE * sc * 0.6} ${RE * sc * 0.1} q-${RE * sc * 0.1} ${RE * sc * 0.4} -${RE * sc * 0.4} ${RE * sc * 0.45} z`} fill="#4c8a52" opacity=".9" />
      {R.kind !== 'geo' && <circle cx={cx} cy={cy} r={(RE + 100e3) * sc} fill="none" stroke="#394552" strokeDasharray="3 5" />}
      <polyline points={pts.map((q) => `${X(q.x)},${Y(q.y)}`).join(' ')} fill="none" stroke="#4cc9e0" strokeWidth="2" opacity=".75" strokeDasharray="5 4" />
      {R.kind === 'ellipse' && R.apo && <g><circle cx={X(-(RE + R.apo * 1e3))} cy={cy} r="5" fill="none" stroke="#f0b44c" /><Mono x={X(-(RE + R.apo * 1e3))} y={cy - 12} anchor="middle" size={11} fill="#f0b44c">target apogee {R.apo.toLocaleString()} km</Mono></g>}
      <g transform={`translate(${X(sat.x)},${Y(sat.y)})`}><rect x="-8" y="-4" width="16" height="8" fill="#d9dee3" stroke="#222" /><rect x="-20" y="-2" width="10" height="4" fill="#4cc9e0" /><rect x="10" y="-2" width="10" height="4" fill="#4cc9e0" /></g>
      <Mono x={20} y={30} size={14}>{R.kind === 'geo' ? `orbit radius ${(p.r).toLocaleString()} km · altitude ${(p.r - 6371).toLocaleString()} km` : `launch altitude ${R.alt} km · speed ${p.v.toFixed(2)} km/s`}</Mono><Mono x={20} y={52} size={14} fill="#f0b44c">{note}</Mono>
    </svg>
  );
}
export const orbitCfg: RoundsCfg<OrR> = {
  rounds: () => [{ kind: 'circle', alt: 400, view: 7.4e6, title: 'Low orbit' }, { kind: 'ellipse', alt: 300, apo: 12000, view: 1.35e7, title: 'Elliptical transfer' }, { kind: 'geo', alt: 0, view: 4.8e7, title: 'Geostationary' }],
  roundTitle: (R) => R.title,
  params: (R) => R.kind === 'geo' ? [{ id: 'r', label: 'Orbit radius (from Earth’s centre)', min: 7000, max: 60000, step: 10, unit: 'km', init: 20000 }] : [{ id: 'v', label: 'Launch speed (horizontal)', min: 5, max: 12, step: 0.01, unit: 'km/s', init: 6.5 }],
  info: (R) => R.kind === 'circle' ? `The rocket releases the satellite **400 km** above Earth, moving horizontally. Choose the speed that puts it in a **circular** orbit (distance stays within 3 %).` : R.kind === 'ellipse' ? `Released at **300 km** altitude, the satellite should climb to an **apogee of 12 000 km** (±4 %) without hitting the planet.` : `A communications satellite must stay above the same spot on the equator. Choose its **orbital radius** so the period equals one sidereal day (86 164 s), within 1 %.`,
  readout: (R, p) => R.kind === 'geo' ? `period = ${(P.orbitPeriod(p.r * 1e3) / 3600).toFixed(2)} h` : `v_circ(here) = ${(P.circularSpeed(P.R_EARTH + R.alt * 1e3) / 1000).toFixed(2)} km/s`,
  evaluate: (R, p) => {
    if (R.kind === 'geo') { const T = P.orbitPeriod(p.r * 1e3); const ok = Math.abs(T - 86164) / 86164 <= 0.01; return { ok, T: 4, msg: ok ? `Period ${(T / 3600).toFixed(2)} h — it matches Earth’s rotation, so the satellite hangs over one spot. Kepler: $T^2 \\propto r^3$.` : T < 86164 ? `Period ${(T / 3600).toFixed(2)} h is shorter than a day — move out.` : `Period ${(T / 3600).toFixed(2)} h is longer than a day — move in.` }; }
    const o = P.orbit(P.R_EARTH + R.alt * 1e3, p.v * 1000, R.kind === 'ellipse' ? 9500 : 6200, 5);
    if (o.crashed) return { ok: false, T: 3, msg: 'The satellite falls back and hits the planet — too slow to stay up.' };
    if (R.kind === 'circle') { const ok = o.rmax / o.rmin <= 1.03; return { ok, T: 3, msg: ok ? 'A near-circular orbit! Gravity supplies exactly the centripetal force: $mv^2/r = GMm/r^2$.' : o.rmax > (P.R_EARTH + 400e3) * 1.1 ? 'Too fast — it swings out into a big ellipse. Slow down.' : 'Too slow — it dips towards the atmosphere. Speed up.' }; }
    const apo = (o.rmax - P.R_EARTH) / 1e3; const ok = Math.abs(apo - 12000) / 12000 <= 0.04; return { ok, T: 3, msg: ok ? `Apogee ${apo.toFixed(0)} km. Faster than circular speed gives an ellipse; energy and angular momentum are conserved.` : apo < 12000 ? `Apogee only ${apo.toFixed(0)} km — launch faster.` : `Apogee ${apo.toFixed(0)} km — too high; launch slower.` };
  },
  Scene: OrbitScene,
  formulas: 'Gravity supplies the centripetal force: $\\dfrac{GMm}{r^2} = \\dfrac{mv^2}{r}$ ⇒ $v = \\sqrt{GM/r}$\n\nPeriod: $T = 2\\pi\\sqrt{r^3/GM}$ ($T^2 \\propto r^3$, Kepler III)\n\nElliptical orbit: vis-viva $v^2 = GM\\left(\\dfrac{2}{r} - \\dfrac{1}{a}\\right)$',
  discoveries: ['Orbiting is falling around the planet: gravity provides the centripetal force, so $v = \\sqrt{GM/r}$.', 'Faster than circular speed → ellipse (apogee rises); too slow → the path hits the planet.', 'Kepler III: $T^2 \\propto r^3$ — a geostationary satellite has $T = 24$ h at $r \\approx 42\\,164$ km.'],
};
export const OrbitMission = () => <RoundsMission cfg={orbitCfg} />;

/* ====================================================== Solids — cable engineer */
interface CabR { F: number; L: number; maxExt: number; title: string }
const SAFETY = 2;
function CableScene({ R, p, t, phase }: SceneProps<CabR>) {
  const mat = P.MATERIALS.find((m) => m.id === ['steel', 'copper', 'aluminium', 'titanium'][p.mat])!; const d = p.d / 1000; const e = P.extension(R.F, R.L, d, mat.Y); const s = P.stress(R.F, d); const snaps = s > mat.yield; const k = phase === 'plan' ? 0 : Math.min(1, t / 1.8);
  const stretchPx = Math.min(70, e * 1000 * 10) * k; const top = 40, len = 190;
  return (
    <svg viewBox="0 0 1000 380" className="w-full block" role="img" aria-label="Crane cable carrying a load">
      <Backdrop h={380} ground={340} />
      <rect x="300" y="20" width="400" height="22" fill="#59636e" /><rect x="330" y="30" width="16" height="320" fill="#3a444e" />
      <line x1="500" x2="500" y1={top + 2} y2={top + len + stretchPx} stroke={snaps && k > 0.5 ? '#ee6a4a' : '#b8c1ca'} strokeWidth={Math.max(2, p.d * 1.1)} strokeDasharray={snaps && k > 0.7 ? '6 10' : ''} />
      <g transform={`translate(0,${top + len + stretchPx})`}><rect x="455" y="0" width="90" height="70" fill="#c9a24a" stroke="#6b5420" /><Mono x={500} y={42} anchor="middle" size={13} fill="#2a1f08">{(R.F / 9.81 / 1000).toFixed(1)} t</Mono></g>
      <line x1="560" x2="560" y1={top + len} y2={top + len + stretchPx} stroke="#f0b44c" strokeDasharray="3 3" /><Mono x={572} y={top + len + 10} size={11} fill="#f0b44c">stretch {(e * 1000).toFixed(1)} mm</Mono>
      <Mono x={20} y={34} size={14}>{mat.name} · d = {p.d.toFixed(1)} mm · L = {R.L} m</Mono>
      <Mono x={20} y={58} size={14} fill={s * SAFETY > mat.yield ? '#ee6a4a' : '#5fd38d'}>stress = {(s / 1e6).toFixed(0)} MPa  (yield {(mat.yield / 1e6).toFixed(0)} MPa, safety ×{SAFETY})</Mono>
      <Mono x={20} y={82} size={14} fill={e * 1000 > R.maxExt ? '#ee6a4a' : '#5fd38d'}>extension = {(e * 1000).toFixed(1)} mm (limit {R.maxExt} mm)</Mono>
      <Mono x={20} y={106} size={14} fill="#cbd3da">cable mass = {(mat.rho * Math.PI * (d / 2) ** 2 * R.L).toFixed(1)} kg</Mono>
    </svg>
  );
}
const bestMass = (R: CabR) => Math.min(...P.MATERIALS.map((m) => { const dY = Math.sqrt((4 * R.F * SAFETY) / (Math.PI * m.yield)); const dE = Math.sqrt((4 * R.F * R.L) / (Math.PI * m.Y * (R.maxExt / 1000))); const d = Math.max(dY, dE); return m.rho * Math.PI * (d / 2) ** 2 * R.L; }));
export const cableCfg: RoundsCfg<CabR> = {
  rounds: () => [{ F: 8e4, L: 12, maxExt: 8, title: 'Light hoist' }, { F: 3e5, L: 20, maxExt: 10, title: 'Container crane' }, { F: 5e5, L: 24, maxExt: 16, title: 'Heavy lift' }],
  roundTitle: (R) => R.title,
  params: () => [{ id: 'mat', label: 'Material', init: 0, options: P.MATERIALS.map((m, i) => ({ v: i, label: m.name })) }, { id: 'd', label: 'Cable diameter', min: 4, max: 150, step: 0.5, unit: 'mm', init: 20 }],
  info: (R) => `Lift **${(R.F / 9.81 / 1000).toFixed(1)} tonnes** on a **${R.L} m** cable. It must not exceed **half its yield stress** (safety factor 2) and must stretch less than **${R.maxExt} mm**. Pick the material and diameter — and keep the cable **light** (within 40 % of the lightest possible design).`,
  readout: (R, p) => { const m = P.MATERIALS[p.mat]; const d = p.d / 1000; return `σ = ${(P.stress(R.F, d) / 1e6).toFixed(0)} MPa · Δl = ${(P.extension(R.F, R.L, d, m.Y) * 1000).toFixed(1)} mm`; },
  evaluate: (R, p) => { const m = P.MATERIALS[p.mat]; const d = p.d / 1000; const s = P.stress(R.F, d), e = P.extension(R.F, R.L, d, m.Y), mass = m.rho * Math.PI * (d / 2) ** 2 * R.L; const best = bestMass(R); const ok = s * SAFETY <= m.yield && e * 1000 <= R.maxExt && mass <= best * 1.4;
    return { ok, T: 2, msg: ok ? `Safe (${(s / 1e6).toFixed(0)} MPa), stretches ${(e * 1000).toFixed(1)} mm, ${mass.toFixed(0)} kg. Young’s modulus decides stretch; yield stress decides strength — they are different properties.` : s * SAFETY > m.yield ? `Stress ${(s / 1e6).toFixed(0)} MPa is over half the yield stress of ${m.name} — it could be permanently deformed. Thicker, or a stronger material.` : e * 1000 > R.maxExt ? `It stretches ${(e * 1000).toFixed(1)} mm > ${R.maxExt} mm. A stiffer material or thicker cable is needed.` : `Safe but heavy: ${mass.toFixed(0)} kg vs a lightest design near ${best.toFixed(0)} kg. Try another material or a thinner cable.` }; },
  Scene: CableScene,
  formulas: 'Stress $\\sigma = F/A$, strain $\\varepsilon = \\Delta l/l$, Young’s modulus $Y = \\sigma/\\varepsilon$\n\nExtension $\\Delta l = \\dfrac{F\\,l}{A\\,Y}$ with $A = \\pi d^2/4$\n\nSafe stress: $\\sigma \\le \\sigma_{yield}/2$',
  discoveries: ['Stress $F/A$ and strain $\\Delta l/l$ are ratios independent of the sample size; their ratio is Young’s modulus $Y$.', 'Stiffness (Y) and strength (yield stress) are different: titanium is strong but only about as stiff as copper.', 'Engineering is a trade-off: thicker cables are safer and stretch less but cost mass.'],
};
export const CableMission = () => <RoundsMission cfg={cableCfg} />;

/* ====================================================== Heat — calorimeter */
interface CalR { metal: string; c: number; m: number; Tm: number; Tw: number; Tf: number }
function CalScene({ R, p, t, phase }: SceneProps<CalR>) {
  const Tf = P.mixTemp(R.m, R.c, R.Tm, p.mw, P.C_WATER, R.Tw); const k = phase === 'plan' ? 0 : Math.min(1, t / 2.2); const e = 1 - Math.exp(-4 * k);
  const Tmetal = R.Tm + (Tf - R.Tm) * e, Tw = R.Tw + (Tf - R.Tw) * e; const h = 60 + p.mw * 45; const top = 330 - h;
  const therm = (x: number, T: number, label: string, col: string) => <g transform={`translate(${x},60)`}><rect width="16" height="240" rx="8" fill="#10161b" stroke="#59636e" /><rect x="4" y={240 - (T / 220) * 232} width="8" height={(T / 220) * 232} fill={col} /><Mono x={8} y={-10} anchor="middle" size={12}>{T.toFixed(1)} °C</Mono><Mono x={8} y={262} anchor="middle" size={10} fill="#8a95a1">{label}</Mono></g>;
  return (
    <svg viewBox="0 0 1000 380" className="w-full block" role="img" aria-label="Calorimeter with hot metal block in water">
      <Backdrop h={380} ground={340} />
      <path d="M380 130 V330 H620 V130" fill="none" stroke="#9aa7b3" strokeWidth="5" /><rect x="383" y={top} width="234" height={h - 3} fill="#2f7fa8" opacity=".85" /><rect x="383" y={top} width="234" height="4" fill="#8fc7e6" />
      <g transform={`translate(0,${phase === 'plan' ? 0 : 0})`}><rect x="470" y={phase === 'plan' ? 40 : Math.min(300, 40 + k * 20 + (top + 30 - 40) * Math.min(1, k * 6))} width="60" height="50" fill={`hsl(${Math.max(0, Math.min(25, (Tmetal - 20) / 8))},85%,${Math.max(35, 62 - (Tmetal - 20) / 5)}%)`} stroke="#222" /><Mono x={500} y={(phase === 'plan' ? 40 : Math.min(300, 40 + k * 20 + (top + 30 - 40) * Math.min(1, k * 6))) + 30} anchor="middle" size={11} fill="#111">{R.metal}</Mono></g>
      {therm(150, phase === 'plan' ? R.Tm : Tmetal, 'metal', '#ee6a4a')}{therm(250, phase === 'plan' ? R.Tw : Tw, 'water', '#4cc9e0')}
      <Mono x={700} y={60} size={14}>{R.metal} block {R.m} kg at {R.Tm} °C</Mono><Mono x={700} y={84} size={14}>water {p.mw.toFixed(2)} kg at {R.Tw} °C</Mono><Mono x={700} y={116} size={14} fill="#f0b44c">final temperature {phase === 'plan' ? '—' : Tf.toFixed(1) + ' °C'}</Mono><Mono x={700} y={140} size={13} fill="#5fd38d">target {R.Tf} °C ± 1</Mono>
    </svg>
  );
}
export const calCfg: RoundsCfg<CalR> = {
  rounds: () => [{ metal: 'copper', c: 385, m: 0.5, Tm: 200, Tw: 20, Tf: 35 }, { metal: 'aluminium', c: 900, m: 0.4, Tm: 180, Tw: 15, Tf: 40 }, { metal: 'iron', c: 450, m: 1.2, Tm: 300, Tw: 20, Tf: 50 }],
  roundTitle: (R) => `${R.metal} block`,
  params: () => [{ id: 'mw', label: 'Water mass', min: 0.05, max: 6, step: 0.01, unit: 'kg', init: 1 }],
  info: (R) => `A **${R.m} kg ${R.metal}** block (c = ${R.c} J kg⁻¹ K⁻¹) at **${R.Tm} °C** is dropped into water at **${R.Tw} °C**. Choose the **mass of water** so the final temperature is **${R.Tf} °C ± 1** (calorimeter loses no heat).`,
  readout: (R, p) => `T_final = ${P.mixTemp(R.m, R.c, R.Tm, p.mw, P.C_WATER, R.Tw).toFixed(1)} °C`,
  evaluate: (R, p) => { const T = P.mixTemp(R.m, R.c, R.Tm, p.mw, P.C_WATER, R.Tw); const ok = Math.abs(T - R.Tf) <= 1; return { ok, T: 2.6, msg: ok ? `Final temperature ${T.toFixed(1)} °C. Heat lost by the metal = heat gained by the water: $m_1c_1\\Delta T_1 = m_2c_2\\Delta T_2$.` : T > R.Tf ? `Ends at ${T.toFixed(1)} °C — too hot; more water spreads the heat further.` : `Ends at ${T.toFixed(1)} °C — too cool; use less water.` } },
  Scene: CalScene,
  formulas: 'Heat lost = heat gained: $m_1c_1(T_1 - T_f) = m_2c_2(T_f - T_2)$\n\n⇒ $T_f = \\dfrac{m_1c_1T_1 + m_2c_2T_2}{m_1c_1 + m_2c_2}$, water $c = 4186\\,\\text{J kg}^{-1}\\text{K}^{-1}$',
  discoveries: ['Specific heat capacity $c$ is the heat to raise 1 kg by 1 K: $Q = mc\\Delta T$.', 'In an isolated mixture, heat lost by the hot body equals heat gained by the cold one.', 'The final temperature is a weighted average of the two starting temperatures, weighted by $mc$.'],
};
export const CalorimeterMission = () => <RoundsMission cfg={calCfg} />;

/* ====================================================== Relativity — starship */
interface RelR { kind: 'trip' | 'bay'; d: number; tau: number; L0: number; Lb: number; name: string }
const beta = (pct: number) => pct / 100;
function ShipRelScene({ R, p, t, phase }: SceneProps<RelR>) {
  const b = beta(p.b);
  if (R.kind === 'bay') {
    const L = P.contracted(R.L0, b); const sc = 6; const bx = 220;
    return (
      <svg viewBox="0 0 1000 300" className="w-full block" role="img" aria-label="Length contraction: ship entering a docking bay">
        <Backdrop h={300} ground={230} />
        <rect x={bx} y="120" width={R.Lb * sc} height="110" fill="none" stroke="#f0b44c" strokeWidth="3" strokeDasharray="8 5" /><Mono x={bx + (R.Lb * sc) / 2} y={110} anchor="middle" size={12} fill="#f0b44c">dock {R.Lb} m (station frame)</Mono>
        <g transform={`translate(${bx + (R.Lb * sc - L * sc) / 2},170)`}><rect width={L * sc} height="44" rx="10" fill="#d9dee3" stroke="#222" /><rect x={L * sc - 22} y="8" width="14" height="14" fill="#4cc9e0" /><path d={`M${-18} 8 L0 14 L0 30 L-18 36 Z`} fill="#ee6a4a" /></g>
        <rect x={bx + R.L0 * sc * 0 + 0} y="250" width={R.L0 * sc} height="8" fill="#5fd38d" opacity=".4" /><Mono x={bx} y={276} size={11} fill="#5fd38d">proper length {R.L0} m (ship at rest)</Mono>
        <Mono x={20} y={30} size={14}>β = {b.toFixed(3)} · γ = {P.gamma(b).toFixed(3)}</Mono><Mono x={20} y={52} size={14} fill={L <= R.Lb ? '#5fd38d' : '#ee6a4a'}>length seen by the station = {L.toFixed(1)} m</Mono>
      </svg>
    );
  }
  const tr = P.trip(R.d, b); const prog = phase === 'plan' ? 0 : Math.min(1, t / 3.2); const earthYr = tr.earth * prog, shipYr = tr.traveller * prog;
  const clock = (x: number, yr: number, label: string, col: string) => <g transform={`translate(${x},120)`}><circle r="52" fill="#10161b" stroke={col} strokeWidth="3" />{Array.from({ length: 12 }, (_, i) => <line key={i} x1="0" y1="-44" x2="0" y2="-50" stroke="#59636e" transform={`rotate(${i * 30})`} />)}<line x1="0" y1="0" x2="0" y2="-40" stroke={col} strokeWidth="3" transform={`rotate(${(yr % 1) * 360})`} /><Mono x={0} y={78} anchor="middle" size={14} fill={col}>{yr.toFixed(2)} yr</Mono><Mono x={0} y={98} anchor="middle" size={11} fill="#8a95a1">{label}</Mono></g>;
  return (
    <svg viewBox="0 0 1000 340" className="w-full block" role="img" aria-label="Starship journey with two clocks">
      <Backdrop h={340} /><Stars h={340} />
      <circle cx="140" cy="260" r="16" fill="#2f7fa8" /><Mono x={140} y={296} anchor="middle" size={11}>Earth</Mono><circle cx="860" cy="260" r="12" fill="#c9a24a" /><Mono x={860} y={296} anchor="middle" size={11}>{R.name} · {R.d} ly</Mono>
      <line x1="160" x2="846" y1="260" y2="260" stroke="#394552" strokeDasharray="3 6" /><g transform={`translate(${160 + 686 * prog},260)`}><path d="M-14 -6 L10 0 L-14 6 Z" fill="#d9dee3" stroke="#222" /></g>
      {clock(330, earthYr, 'clock on Earth', '#4cc9e0')}{clock(670, shipYr, 'clock on the ship', '#f0b44c')}
      <Mono x={20} y={28} size={14}>speed = {(b * 100).toFixed(2)} % of c · γ = {P.gamma(b).toFixed(2)}</Mono>
    </svg>
  );
}
export const relCfg: RoundsCfg<RelR> = {
  rounds: () => [{ kind: 'trip', d: 4.4, tau: 2, L0: 0, Lb: 0, name: 'Proxima' }, { kind: 'trip', d: 12, tau: 3, L0: 0, Lb: 0, name: 'Tau Ceti' }, { kind: 'trip', d: 25, tau: 4, L0: 0, Lb: 0, name: 'Vega' }],
  roundTitle: (R) => R.name,
  params: () => [{ id: 'b', label: 'Speed (% of c)', min: 10, max: 99.99, step: 0.01, unit: '% c', init: 50 }],
  info: (R) => `The star **${R.name}** is **${R.d} light-years** away. The crew can only stand **${R.tau} years** of ship time. Choose a speed so the crew’s own clock reads **${R.tau} years ±4 %** on arrival. Earth’s clock will read something else.`,
  readout: (R, p) => { const x = P.trip(R.d, beta(p.b)); return `ship clock ${x.traveller.toFixed(2)} yr · Earth clock ${x.earth.toFixed(2)} yr`; },
  evaluate: (R, p) => { const x = P.trip(R.d, beta(p.b)); const ok = Math.abs(x.traveller - R.tau) / R.tau <= 0.04; return { ok, T: 3.4, msg: ok ? `The crew age ${x.traveller.toFixed(2)} years while ${x.earth.toFixed(1)} years pass on Earth. Moving clocks run slow by the factor $1/\\gamma$.` : x.traveller > R.tau ? `The crew age ${x.traveller.toFixed(2)} years — too long. Go faster.` : `The crew age only ${x.traveller.toFixed(2)} years — you’re faster than needed; slow down a little.` } },
  Scene: ShipRelScene,
  formulas: 'Lorentz factor $\\gamma = \\dfrac{1}{\\sqrt{1 - v^2/c^2}}$\n\nEarth-frame time $t = d/v$; proper (ship) time $\\tau = t/\\gamma = \\dfrac{d}{v}\\sqrt{1-\\beta^2}$\n\n⇒ $\\beta = \\dfrac{d}{\\sqrt{d^2 + \\tau^2}}$ (distance in light-years, time in years)',
  discoveries: ['Time dilation: a moving clock ticks slower, $\\tau = t/\\gamma$.', 'At 99 % of c, $\\gamma \\approx 7$ — a 25-light-year trip takes about 3.6 years of ship time.', 'Nothing reaches $c$: $\\gamma$ grows without bound as $v \\to c$.'],
};
export const RelativityMission = () => <RoundsMission cfg={relCfg} />;
export const bayCfg: RoundsCfg<RelR> = {
  ...relCfg,
  rounds: () => [{ kind: 'bay', d: 0, tau: 0, L0: 100, Lb: 60, name: 'ship' }, { kind: 'bay', d: 0, tau: 0, L0: 200, Lb: 80, name: 'freighter' }, { kind: 'bay', d: 0, tau: 0, L0: 50, Lb: 45, name: 'shuttle' }],
  roundTitle: (R) => `${R.L0} m ${R.name}`,
  info: (R) => `A ${R.name} is **${R.L0} m long at rest**. The station’s docking bay is only **${R.Lb} m** long. At what speed does the station see the ship contracted so that it **just fits** (within 5 %)?`,
  readout: (R, p) => `seen length = ${P.contracted(R.L0, beta(p.b)).toFixed(1)} m`,
  evaluate: (R, p) => { const L = P.contracted(R.L0, beta(p.b)); const ok = L <= R.Lb && L >= R.Lb * 0.95; return { ok, T: 1.6, msg: ok ? `It fits: contracted to ${L.toFixed(1)} m. Lengths along the motion shrink by $1/\\gamma$ (only for observers who see it moving).` : L > R.Lb ? `Still ${L.toFixed(1)} m — too long; go faster.` : `Contracted to ${L.toFixed(1)} m — fits with room to spare, but get within 5 % of the bay length.` } },
  formulas: 'Length contraction: $L = \\dfrac{L_0}{\\gamma} = L_0\\sqrt{1-\\beta^2}$\n\nFor $L = L_b$: $\\beta = \\sqrt{1 - (L_b/L_0)^2}$',
  discoveries: ['Length contraction: $L = L_0/\\gamma$ along the direction of motion.', 'Proper length $L_0$ is measured in the object’s rest frame — it is the longest length anyone measures.', 'Time dilation and length contraction are two faces of the same Lorentz factor $\\gamma$.'],
};
export const BayMission = () => <RoundsMission cfg={bayCfg} />;

/* ====================================================== Particle physics — quark assembly */
interface QkR { name: string; q: number; B: number; S: number; kind: string }
const QOPT = [{ v: 0, label: '—' }, { v: 1, label: 'u' }, { v: 2, label: 'd' }, { v: 3, label: 's' }, { v: 4, label: 'ū' }, { v: 5, label: 'd̄' }, { v: 6, label: 's̄' }];
const QKEY = ['', 'u', 'd', 's', 'U', 'D', 'S'];
const QCOL: Record<string, string> = { u: '#ee6a4a', d: '#4cc9e0', s: '#5fd38d', U: '#b0412a', D: '#2f8aa0', S: '#3f9a63' };
const comboOf = (p: Record<string, number>) => [p.a, p.b, p.c].map((i) => QKEY[i]).filter(Boolean);
function QuarkScene({ R, p, phase }: SceneProps<QkR>) {
  const combo = comboOf(p); const h = combo.length ? P.hadron(combo) : null; const valid = h && h.kind !== 'invalid';
  const pos = combo.length === 3 ? [[500, 120], [450, 200], [550, 200]] : combo.length === 2 ? [[455, 160], [545, 160]] : [[500, 160]];
  return (
    <svg viewBox="0 0 1000 320" className="w-full block" role="img" aria-label="Quarks combined into a hadron">
      <Backdrop h={320} />
      <circle cx="500" cy="160" r="110" fill="#1d2a33" stroke={valid ? '#5fd38d' : '#59636e'} strokeWidth="3" strokeDasharray={valid ? '' : '6 6'} />
      {combo.map((c, i) => <g key={i}><circle cx={pos[i][0]} cy={pos[i][1]} r="30" fill={QCOL[c]} stroke="#111" strokeWidth="2" /><text x={pos[i][0]} y={pos[i][1] + 7} textAnchor="middle" fontSize="24" fontWeight="700" fill="#10161b" fontFamily="Georgia, serif">{c === c.toUpperCase() ? c.toLowerCase() + '\u0304' : c}</text></g>)}
      <Mono x={20} y={34} size={14}>target: {R.name}</Mono><Mono x={20} y={58} size={13} fill="#f0b44c">needs charge {R.q > 0 ? '+' : ''}{+R.q.toFixed(2)} e · baryon no. {+R.B.toFixed(2)} · strangeness {R.S}</Mono>
      <Mono x={20} y={290} size={13} fill={valid ? '#cbd3da' : '#ee6a4a'}>{h ? `you have: charge ${h.q > 0 ? '+' : ''}${+h.q.toFixed(2)} e · B = ${+h.B.toFixed(2)} · S = ${h.S} · ${h.kind}` : 'choose quarks for the three slots'}</Mono>
      {phase === 'done' && <Mono x={500} y={300} anchor="middle" size={14} fill="#5fd38d">{R.name}</Mono>}
    </svg>
  );
}
export const quarkCfg: RoundsCfg<QkR> = {
  rounds: () => [{ name: 'proton', q: 1, B: 1, S: 0, kind: 'baryon' }, { name: 'neutron', q: 0, B: 1, S: 0, kind: 'baryon' }, { name: 'lambda-0 (Λ⁰)', q: 0, B: 1, S: -1, kind: 'baryon' }].map((x, i) => (i === 2 ? x : x)),
  roundTitle: (R) => R.name,
  params: () => ['a', 'b', 'c'].map((id, i) => ({ id, label: `Slot ${i + 1}`, init: 0, options: QOPT })),
  info: (R) => `Assemble the **${R.name}**: charge **${R.q > 0 ? '+' : ''}${+R.q.toFixed(2)} e**, baryon number **${+R.B.toFixed(2)}**, strangeness **${R.S}**. Quark charges: u = +⅔, d = s = −⅓ (anti-quarks have opposite quantum numbers). Strange quarks carry strangeness −1.`,
  evaluate: (R, p) => { const c = comboOf(p); const h = c.length ? P.hadron(c) : null; const ok = !!h && h.kind === R.kind && Math.abs(h.q - R.q) < 0.01 && Math.abs(h.B - R.B) < 0.01 && h.S === R.S; return { ok, T: 0.6, msg: ok ? `${R.name}: ${c.join('')} — charge, baryon number and strangeness all match. Every conserved quantity is just a sum over the quarks.` : !h ? 'Choose some quarks first.' : h.kind === 'invalid' ? 'A hadron needs three quarks (baryon), three anti-quarks, or one quark plus one anti-quark (meson).' : Math.abs(h.q - R.q) >= 0.01 ? `Charge is ${+h.q.toFixed(2)} e — need ${+R.q.toFixed(2)} e. Swap a quark.` : h.S !== R.S ? `Strangeness is ${h.S}, need ${R.S}. Strange quark s has S = −1.` : `Baryon number is ${+h.B.toFixed(2)}, need ${+R.B.toFixed(2)}.` } },
  Scene: QuarkScene,
  formulas: 'Quark charges: $u = +\\tfrac23 e$, $d = s = -\\tfrac13 e$; anti-quarks reverse every sign.\n\nBaryon = 3 quarks ($B = 1$) · meson = quark + anti-quark ($B = 0$).\n\nProton $= uud$: $\\tfrac23+\\tfrac23-\\tfrac13 = +1$.',
  discoveries: ['Hadrons are made of quarks: baryons of three quarks, mesons of a quark and an anti-quark.', 'Charge, baryon number and strangeness are additive over the constituents.', 'Proton = uud, neutron = udd, Λ⁰ = uds (strangeness −1).'],
};
export const QuarkMission = () => <RoundsMission cfg={quarkCfg} />;
void VW; void Mono;
