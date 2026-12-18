'use client';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CHAPTERS, SUBJECTS, chaptersOf, resolveQuestion } from '@/content';
import { useStore } from '@/store/useStore';
import { RichText } from '@/components/RichText';
import { Empty, hueVar } from '@/components/ui';

function Inner() {
  const sp = useSearchParams();
  const s = useStore();
  const [tab, setTab] = useState(sp.get('t') === 'mistakes' ? 2 : 0);
  const [cid, setCid] = useState(sp.get('c') ?? CHAPTERS[0].id);
  const ch = CHAPTERS.find((c) => c.id === cid) ?? CHAPTERS[0];
  const wrong = Object.values(s.wrong).sort((a, b) => b.at - a.at).map((w) => ({ w, r: resolveQuestion(w.qid) })).filter((x) => x.r);
  return (
    <div>
      <h1 className="font-display font-black text-3xl mb-1">📇 Revision hub</h1>
      <p className="text-mute mb-4">Formulas, definitions and your mistake notebook — everything for last-minute revision.</p>
      <div className="flex gap-2 mb-4 flex-wrap">{['Formula sheet', 'Concept summaries', `Mistake notebook (${wrong.length})`].map((t, i) => <button key={t} className={`chip !px-4 !py-2 ${tab === i ? '!border-[rgb(var(--brand))] !bg-brand/25' : ''}`} onClick={() => setTab(i)}>{t}</button>)}
        {wrong.length > 0 && <Link className="btn btn-primary !py-1.5 ml-auto" href="/play/?m=revision">▶ Start revision mission</Link>}</div>
      {tab < 2 && (
        <div className="grid md:grid-cols-[240px_1fr] gap-4">
          <div className="card p-2 max-h-[70vh] overflow-auto">{SUBJECTS.map((sub) => <div key={sub.id}><div className="text-xs font-black px-2 pt-2" style={{ color: hueVar(sub.id) }}>{sub.name}</div>{chaptersOf(sub.id).map((c) => <button key={c.id} onClick={() => setCid(c.id)} className={`block w-full text-left text-sm rounded-lg px-2 py-1.5 ${c.id === cid ? 'bg-panel2 font-bold' : 'hover:bg-panel2/60'}`}>{c.icon} {c.num}. {c.title}</button>)}</div>)}</div>
          <div className="grid gap-3 content-start">
            <h2 className="font-extrabold text-xl">{ch.icon} {ch.title}</h2>
            {tab === 0 ? (ch.formulas.length ? ch.formulas.map((f) => <div key={f.id} className="card p-3"><div className="text-xs text-mute font-bold">{f.name}</div><RichText text={`$$${f.tex}$$`} />{f.note && <div className="text-xs text-mute">{f.note}</div>}</div>) : <Empty title="No formulas in this chapter" />) :
              ch.concepts.map((c) => <details key={c.id} className="card p-4" open><summary className="font-bold cursor-pointer">{c.title}</summary><RichText text={c.body} className="mt-2 text-sm" />{c.mistakes?.length ? <p className="text-xs mt-2 text-bad"><b>Traps:</b> {c.mistakes.join(' · ')}</p> : null}</details>)}
          </div>
        </div>
      )}
      {tab === 2 && (wrong.length === 0 ? <Empty icon="🎉" title="Your mistake notebook is empty" hint="Missed questions are saved here automatically so you can fix them later." /> :
        <div className="grid gap-3">{wrong.map(({ w, r }) => <details key={w.qid} className="card p-4"><summary className="cursor-pointer"><span className="chip mr-2">{r!.chapter.icon} {r!.chapter.title}</span>missed {w.times}× · <RichText inline text={r!.q.prompt.replace(/___/g, '…').slice(0, 120)} /></summary><RichText text={r!.q.explain} className="text-sm mt-2" />{r!.q.misconception && <p className="text-sm mt-1"><b>Trap:</b> {r!.q.misconception}</p>}</details>)}</div>)}
    </div>
  );
}
export default function RevisePage() { return <Suspense><Inner /></Suspense>; }
