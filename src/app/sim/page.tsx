'use client';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { SIM_TITLES } from '@/sims/registry';
import { SIM_COMPONENTS } from '@/sims/components';
import { SimCtx } from '@/sims/kit';
import { useStore } from '@/store/useStore';
import { SUBJECTS, getChapter } from '@/content';
import { Empty, hueVar } from '@/components/ui';
import type { SubjectId } from '@/engine/types';

function Inner() {
  const sp = useSearchParams();
  const id = sp.get('id'); const cid = sp.get('c') ?? undefined; const sub = (sp.get('s') ?? '') as SubjectId | '';
  const markSim = useStore((s) => s.markSim); const touchStreak = useStore((s) => s.touchStreak);
  const [used, setUsed] = useState(false);
  useEffect(() => { setUsed(false); }, [id]);
  const touch = () => {
    if (used) return; setUsed(true); touchStreak();
    const chapter = cid ?? Object.keys(useStore.getState().progress)[0] ?? 'misc';
    if (id) markSim(chapter, id);
  };
  if (!id) {
    const list = Object.entries(SIM_TITLES).filter(([, m]) => !sub || m.subject === sub);
    return (
      <div>
        <h1 className="font-display font-black text-3xl mb-1">🧪 Simulation Mode</h1>
        <p className="text-mute mb-4">Free exploration. Every lab has hands-on missions — no pressure, just curiosity.</p>
        <div className="flex gap-2 mb-4 flex-wrap"><Link className={`chip ${!sub ? '!border-[rgb(var(--brand))]' : ''}`} href="/sim/">All</Link>{SUBJECTS.map((s) => <Link key={s.id} href={`/sim/?s=${s.id}`} className={`chip ${sub === s.id ? '!border-[rgb(var(--brand))]' : ''}`}>{s.icon} {s.name}</Link>)}</div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{list.map(([k, m]) => (
          <Link key={k} href={`/sim/?id=${k}`} className="card card-hover p-4 flex gap-3 items-center"><span className="text-3xl">{m.icon}</span><div><div className="font-bold" style={{ color: hueVar(m.subject) }}>{m.title}</div><div className="text-xs text-mute">{m.blurb}</div></div></Link>))}</div>
      </div>
    );
  }
  const meta = SIM_TITLES[id]; const Comp = SIM_COMPONENTS[id];
  const ch = cid ? getChapter(cid) : undefined;
  if (!meta || !Comp) return <Empty title="Simulation not found"><Link className="btn btn-primary" href="/sim/">All simulations</Link></Empty>;
  return (
    <SimCtx.Provider value={{ touch, chapter: cid }}>
      <div>
        <Link href={ch ? `/chapter/?c=${ch.id}` : '/sim/'} className="text-xs font-bold text-mute hover:underline">← {ch ? ch.title : 'All simulations'}</Link>
        <h1 className="font-display font-black text-2xl sm:text-3xl mt-1 mb-4">{meta.icon} {meta.title}</h1>
        <Comp />
      </div>
    </SimCtx.Provider>
  );
}
export default function SimPage() { return <Suspense><Inner /></Suspense>; }
