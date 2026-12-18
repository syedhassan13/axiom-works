'use client';
import { createContext, useContext, useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '@/store/useStore';
import { RichText } from '@/components/RichText';
import { sfx } from '@/lib/sound';

export const SimCtx = createContext<{ touch: () => void; chapter?: string }>({ touch: () => {} });
export const useSim = () => useContext(SimCtx);

export function SimFrame({ children, side }: { children: React.ReactNode; side?: React.ReactNode }) {
  return <div className="grid lg:grid-cols-[1fr_320px] gap-4 items-start"><div className="card p-4 min-w-0">{children}</div><div className="grid gap-3">{side}</div></div>;
}
export function Panel({ title, children }: { title?: string; children: React.ReactNode }) {
  return <div className="card p-4">{title && <h3 className="font-extrabold text-sm mb-2">{title}</h3>}{children}</div>;
}
export function Slider({ label, value, set, min, max, step = 1, unit = '', dp }: { label: string; value: number; set: (v: number) => void; min: number; max: number; step?: number; unit?: string; dp?: number }) {
  const { touch } = useSim();
  const d = dp ?? (step < 1 ? Math.max(1, Math.ceil(-Math.log10(step))) : 0);
  return (
    <label className="block mb-2">
      <div className="flex justify-between text-sm font-bold"><span><RichText inline text={label} /></span><span className="mono">{value.toFixed(d)} {unit}</span></div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => { set(Number(e.target.value)); touch(); }} aria-label={label.replace(/\$/g, '')} />
    </label>
  );
}
export function Readout({ items }: { items: { k: string; v: string; hot?: boolean }[] }) {
  return <div className="grid grid-cols-2 gap-2">{items.map((i) => <div key={i.k} className={`rounded-xl px-3 py-2 ${i.hot ? 'bg-brand/20 border border-brand/50' : 'bg-panel2'}`}><div className="text-[11px] text-mute font-bold"><RichText inline text={i.k} /></div><div className="mono font-black">{i.v}</div></div>)}</div>;
}
export function Toggle({ options, value, set }: { options: string[]; value: number; set: (i: number) => void }) {
  return <div className="flex flex-wrap gap-1.5 mb-2" role="tablist">{options.map((o, i) => <button key={o} role="tab" aria-selected={value === i} onClick={() => set(i)} className={`chip !px-3 !py-1.5 ${value === i ? '!bg-brand/30 !border-[rgb(var(--brand))]' : ''}`}>{o}</button>)}</div>;
}

/** A "mission": the student must configure the sim to meet a goal, earns XP the first time they succeed. */
export function Mission({ id, task, check, reset }: { id: string; task: string; check: () => { ok: boolean; msg: string }; reset?: () => void }) {
  const [res, setRes] = useState<{ ok: boolean; msg: string } | null>(null);
  const [won, setWon] = useState(false);
  const addXP = useStore((s) => s.addXP);
  const { touch } = useSim();
  const run = () => {
    const r = check(); setRes(r); touch();
    if (r.ok) { sfx.correct(); if (!won) { setWon(true); addXP(12); } } else sfx.wrong();
  };
  return (
    <div className="card p-4 !border-gold/50 !bg-gold/5" data-mission={id}>
      <div className="text-xs font-black text-gold">🎯 MISSION</div>
      <RichText text={task} className="text-sm font-semibold" />
      <div className="flex gap-2 mt-2">
        <button className="btn btn-primary !py-2" onClick={run}>Check my setup</button>
        {reset && <button className="btn btn-ghost !py-2" onClick={() => { reset(); setRes(null); setWon(false); }}>New mission</button>}
      </div>
      {res && <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className={`text-sm mt-2 font-bold ${res.ok ? 'text-good' : 'text-bad'}`}>{res.ok ? '✅ ' : '❌ '}<RichText inline text={res.msg} />{res.ok && !won ? '' : ''}{res.ok && <span className="text-gold"> +12 XP</span>}</motion.p>}
    </div>
  );
}
export const fmt = (x: number, d = 2) => (Math.abs(x) >= 1e5 || (Math.abs(x) < 1e-3 && x !== 0) ? x.toExponential(2) : x.toFixed(d));
export const rad = (d: number) => (d * Math.PI) / 180;
