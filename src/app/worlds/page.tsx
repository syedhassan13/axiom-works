'use client';
import Link from 'next/link';
import { useStore } from '@/store/useStore';
import { SUBJECTS, chaptersOf } from '@/content';
import { GAMES } from '@/games/registry';
import { Cover } from '@/components/Covers';
import {useState,useEffect} from 'react';
import { SubjectIcon, IcoStar, IcoPlay } from '@/components/Icons';
import type { SubjectId } from '@/engine/types';

const TITLES: Record<SubjectId, string> = { physics: 'Physics World', math: 'Mathematics World', cs: 'Computer Science World' };

export default function Worlds() {
  const [filter,setFilter]=useState('');
  useEffect(()=>{const id=new URLSearchParams(location.search).get('subject'); if(id&&SUBJECTS.some(s=>s.id===id))setFilter(id)},[]);
  const missions = useStore((s) => s.missions);
  const totalDone = Object.keys(missions).length; const totalStars = Object.values(missions).reduce((a, m) => a + m.stars, 0);
  const totalMissions = GAMES.reduce((a, g) => a + g.missions.length, 0);
  return (
    <div className="atlas">
      <div className="pb-5 flex flex-wrap items-end justify-between gap-2 border-b border-line">
        <div><h1 className="font-black text-2xl tracking-tight">Worlds</h1><p className="text-sm text-mute">Pick any chapter to start. All missions are unlocked.</p></div>
        <div className="text-sm text-mute"><b className="text-ink">{totalDone}</b> / {totalMissions} missions · <IcoStar size={14} filled className="inline text-gold -mt-0.5" /> {totalStars}</div>
      </div>
      <div className="flex flex-wrap gap-2 my-5">{[{id:'',name:'All worlds'},...SUBJECTS].map(x=><button key={x.id} aria-pressed={filter===x.id} className={'btn '+(filter===x.id?'btn-primary':'btn-ghost')} onClick={()=>{setFilter(x.id);history.replaceState(null,'',x.id?'?subject='+x.id:'/worlds/')}}>{x.name}</button>)}</div>
      <div className={filter?'single':'grid lg:grid-cols-3 gap-5 items-start'}>
        {SUBJECTS.filter(sub=>!filter||sub.id===filter).map((sub) => {
          const chs = chaptersOf(sub.id); const gs = GAMES.filter((g) => g.subject === sub.id);
          const gameOf = (cid: string) => gs.find((g) => g.chapters.includes(cid));
          const done = gs.reduce((a, g) => a + g.missions.filter((m) => missions[`${g.id}:${m.id}`]).length, 0); const tot = gs.reduce((a, g) => a + g.missions.length, 0);
          return (
            <section key={sub.id} className="card overflow-hidden" aria-labelledby={`w-${sub.id}`}>
              <div className={'banner '+sub.id}><div><small>{sub.world}</small><h2 id={`w-${sub.id}`}>{sub.name}</h2>{done}/{tot} missions</div><Cover id={sub.id}/></div>
              <ol className="relative p-4 pl-9">
                <span className="absolute left-[27px] top-6 bottom-8 w-px" style={{ background: `rgb(var(--${sub.hue}) / .5)` }} aria-hidden />
                {chs.map((ch) => {
                  const g = gameOf(ch.id); const md = g ? g.missions.filter((m) => missions[`${g.id}:${m.id}`]).length : 0;
                  return (
                    <li key={ch.id} className="relative pb-3 last:pb-0">
                      <span className="absolute -left-[22px] top-2.5 w-3.5 h-3.5 rounded-full border-2" style={{ borderColor: `rgb(var(--${sub.hue}))`, background: g ? `rgb(var(--${sub.hue}))` : 'rgb(var(--bg))' }} aria-hidden />
                      {g ? (
                        <Link href={`/location/?g=${g.id}`} className="block rounded px-3 py-2 -mx-1 hover:bg-panel2 transition-colors" data-testid={`loc-${g.id}`}>
                          <div className="text-[11px] font-bold tracking-wide text-mute">UNIT {ch.num} · {g.place.toUpperCase()}</div>
                          <div className="font-bold leading-snug">{g.title}</div>
                          <div className="text-xs text-mute mt-0.5 flex items-center gap-2"><IcoPlay size={11} />{md}/{g.missions.length} missions · {ch.title}</div>
                        </Link>
                      ) : (
                        <Link href={`/chapter/?c=${ch.id}`} className="block rounded px-3 py-1.5 -mx-1 hover:bg-panel2 transition-colors">
                          <div className="text-[11px] font-bold tracking-wide text-mute">UNIT {ch.num} · SIM LAB</div>
                          <div className="text-sm font-semibold leading-snug">{ch.title}</div>
                          <div className="text-[11px] text-mute">Simulations and practice</div>
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}
