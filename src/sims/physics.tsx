'use client';
import { useMemo, useState, useEffect, useRef, type ReactNode } from 'react';
import { RichText } from '@/components/RichText';
import { Mission, Panel, Readout, SimFrame, Slider, Toggle, fmt, rad, useSim } from './kit';
import { useStore } from '@/store/useStore';
import { sfx } from '@/lib/sound';

type Sim = () => ReactNode;
export const PHYSICS_SIMS: Record<string, Sim> = {};

/* ───────────── Unit 1: Uncertainty Lab ───────────── */
function gauss(n = 3) { let s = 0; for (let i = 0; i < n; i++) s += Math.random() - 0.5; return s * Math.sqrt(12 / n); }
PHYSICS_SIMS['uncertainty-lab'] = function UncertaintyLab() {
  const TRUE = 12.5;
  const [inst, setInst] = useState(0); // 0 ruler(LC 0.1cm) 1 vernier (LC 0.01cm)
  const [zero, setZero] = useState(0); // systematic zero error (cm)
  const [reads, setReads] = useState<number[]>([]);
  const { touch } = useSim();
  const lc = inst === 0 ? 0.1 : 0.01;
  const take = () => { const raw = TRUE + zero + gauss() * lc * 1.2; setReads((r) => [...r, Math.round(raw / lc) * lc]); touch(); sfx.click(); };
  const n = reads.length; const mean = n ? reads.reduce((a, b) => a + b, 0) / n : 0;
  const md = n ? reads.reduce((a, b) => a + Math.abs(b - mean), 0) / n : 0;
  const err = Math.abs(mean - TRUE);
  const W = 520, lo = 11.5, hi = 13.5; const X = (v: number) => 20 + ((v - lo) / (hi - lo)) * (W - 40);
  return (
    <SimFrame side={<>
      <Panel title="Instrument"><Toggle options={['Metre rule (L.C. 0.1 cm)', 'Vernier (L.C. 0.01 cm)']} value={inst} set={(i) => { setInst(i); setReads([]); }} />
        <Slider label="Zero error (systematic)" value={zero} set={(v) => { setZero(v); setReads([]); }} min={-0.5} max={0.5} step={0.05} unit="cm" />
        <div className="flex gap-2"><button className="btn btn-primary flex-1" onClick={take}>📏 Take reading</button><button className="btn btn-ghost" onClick={() => setReads([])}>Reset</button></div></Panel>
      <Readout items={[{ k: 'Readings', v: String(n) }, { k: 'Mean', v: n ? fmt(mean, 3) + ' cm' : '–' }, { k: 'Mean deviation (±)', v: n ? fmt(md, 3) + ' cm' : '–', hot: true }, { k: 'Error vs true', v: n ? fmt(err, 3) + ' cm' : '–' }]} />
      <Mission id="prec-not-acc" task="Collect **at least 6 readings** that are **precise but NOT accurate**: mean deviation below 0.04 cm, yet the mean is more than 0.2 cm from the true length (hint: a zero error does this)." check={() => n < 6 ? { ok: false, msg: 'Take at least 6 readings first.' } : md < 0.04 && err > 0.2 ? { ok: true, msg: 'Yes — readings agree with each other (precise) but a systematic zero error shifts them away from the true value (inaccurate).' } : { ok: false, msg: `Mean deviation ${fmt(md, 3)} cm, error ${fmt(err, 3)} cm. Try the vernier with a bigger zero error.` }} reset={() => { setReads([]); }} />
    </>}>
      <p className="text-sm text-mute mb-2">The true length of the object is hidden from you (it is 12.50 cm, shown as the gold line). Take readings and compare <b>precision</b> (spread) with <b>accuracy</b> (closeness to true).</p>
      <svg viewBox={`0 0 ${W} 150`} className="w-full rounded-xl bg-bg/50 border border-line">
        {Array.from({ length: 21 }, (_, i) => lo + i * 0.1).map((v, i) => <g key={i}><line x1={X(v)} x2={X(v)} y1="100" y2={i % 5 === 0 ? 118 : 108} stroke="rgb(var(--mute))" />{i % 5 === 0 && <text x={X(v)} y="132" fontSize="10" textAnchor="middle" fill="rgb(var(--mute))">{v.toFixed(1)}</text>}</g>)}
        <line x1="20" x2={W - 20} y1="100" y2="100" stroke="rgb(var(--mute))" />
        <line x1={X(TRUE)} x2={X(TRUE)} y1="20" y2="100" stroke="rgb(var(--gold))" strokeWidth="2" strokeDasharray="4 3" /><text x={X(TRUE)} y="14" fontSize="10" textAnchor="middle" fill="rgb(var(--gold))">true</text>
        {reads.map((r, i) => <circle key={i} cx={X(r)} cy={92 - (i % 5) * 9} r="5" fill="rgb(var(--phy))" opacity=".85" />)}
        {n > 0 && <><line x1={X(mean)} x2={X(mean)} y1="30" y2="100" stroke="rgb(var(--brand))" strokeWidth="2" /><rect x={X(mean - md)} y="98" width={Math.max(1, X(mean + md) - X(mean - md))} height="5" fill="rgb(var(--brand))" opacity=".6" /></>}
      </svg>
      <div className="mt-3 grid sm:grid-cols-2 gap-2 text-sm">
        <div className="rounded-xl bg-panel2 p-3"><b>Precision</b> ↔ small mean deviation / small least count: <span className="mono">{n ? `±${fmt(md, 3)} cm` : '–'}</span></div>
        <div className="rounded-xl bg-panel2 p-3"><b>Accuracy</b> ↔ small fractional error: <span className="mono">{n ? `${fmt((err / TRUE) * 100, 2)} %` : '–'}</span></div>
      </div>
    </SimFrame>
  );
};

/* ───────────── Unit 1: Dimension Forge ───────────── */
const QUANTITIES: { name: string; d: [number, number, number, number]; }[] = [
  { name: 'Velocity', d: [0, 1, -1, 0] }, { name: 'Acceleration', d: [0, 1, -2, 0] }, { name: 'Force', d: [1, 1, -2, 0] }, { name: 'Momentum', d: [1, 1, -1, 0] },
  { name: 'Work / Energy', d: [1, 2, -2, 0] }, { name: 'Power', d: [1, 2, -3, 0] }, { name: 'Pressure', d: [1, -1, -2, 0] }, { name: 'Density', d: [1, -3, 0, 0] },
  { name: 'Frequency', d: [0, 0, -1, 0] }, { name: 'Angular momentum', d: [1, 2, -1, 0] }, { name: 'Torque', d: [1, 2, -2, 0] }, { name: 'Surface tension', d: [1, 0, -2, 0] },
  { name: 'Impulse', d: [1, 1, -1, 0] }, { name: 'Electric charge', d: [0, 0, 1, 1] }, { name: 'Potential difference (voltage)', d: [1, 2, -3, -1] },
  { name: 'Resistance', d: [1, 2, -3, -2] }, { name: 'Planck’s constant h', d: [1, 2, -1, 0] }, { name: 'Gravitational constant G', d: [-1, 3, -2, 0] }, { name: 'Young’s modulus', d: [1, -1, -2, 0] }, { name: 'Coulomb constant k', d: [1, 3, -4, -2] },
];
const dimTex = (d: number[]) => ['M', 'L', 'T', 'A'].map((s, i) => (d[i] === 0 ? '' : d[i] === 1 ? s : `${s}^{${d[i]}}`)).join('') || '1';
PHYSICS_SIMS['dim-forge'] = function DimForge() {
  const [i, setI] = useState(0); const [d, setD] = useState<number[]>([0, 0, 0, 0]); const [score, setScore] = useState(0); const [tries, setTries] = useState(0); const [msg, setMsg] = useState('');
  const order = useMemo(() => [...QUANTITIES].sort(() => Math.random() - 0.5), []);
  const cur = order[i % order.length];
  const { touch } = useSim(); const addXP = useStore((s) => s.addXP);
  const step = (k: number, dv: number) => { const n = [...d]; n[k] = Math.max(-4, Math.min(4, n[k] + dv)); setD(n); touch(); };
  const check = () => {
    const ok = d.every((v, k) => v === cur.d[k]); setTries((t) => t + 1);
    if (ok) { setScore((s) => s + 1); addXP(3); sfx.correct(); setMsg('✅ Forged!'); setTimeout(() => { setI(i + 1); setD([0, 0, 0, 0]); setMsg(''); }, 700); }
    else { sfx.wrong(); setMsg(`❌ Not yet. Hint: think of its defining formula — then check units like kg, m, s, A.`); }
  };
  return (
    <SimFrame side={<Readout items={[{ k: 'Forged', v: String(score), hot: true }, { k: 'Attempts', v: String(tries) }]} />}>
      <p className="text-sm text-mute mb-3">Forge the dimensional formula of each quantity using the base dimensions M (mass), L (length), T (time) and A (current). Dimensions behave like algebra!</p>
      <div className="text-center my-4"><div className="text-xs text-mute font-bold">QUANTITY #{i + 1}</div><div className="font-display font-black text-3xl">{cur.name}</div></div>
      <div className="grid grid-cols-4 gap-3 max-w-md mx-auto">{['M', 'L', 'T', 'A'].map((s, k) => (
        <div key={s} className="card p-2 text-center"><div className="font-black text-xl">{s}</div><button className="btn btn-ghost !p-1 !min-h-0 w-full" onClick={() => step(k, 1)} aria-label={`increase ${s}`}>▲</button><div className="mono text-2xl font-black py-1">{d[k]}</div><button className="btn btn-ghost !p-1 !min-h-0 w-full" onClick={() => step(k, -1)} aria-label={`decrease ${s}`}>▼</button></div>))}</div>
      <div className="text-center text-3xl my-5"><RichText inline text={`$[${dimTex(d)}]$`} /></div>
      <div className="flex justify-center gap-2"><button className="btn btn-primary" onClick={check}>Forge it</button><button className="btn btn-ghost" onClick={() => { setI(i + 1); setD([0, 0, 0, 0]); setMsg(''); }}>Skip</button></div>
      {msg && <p className="text-center font-bold mt-3">{msg}</p>}
    </SimFrame>
  );
};
