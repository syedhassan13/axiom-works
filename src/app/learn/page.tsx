'use client';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useStore } from '@/store/useStore';
import { getChapter, subjectMeta } from '@/content';
import { RichText } from '@/components/RichText';
import { Empty, Pop, hueVar } from '@/components/ui';
import { QuestionView } from '@/components/QuestionView';
import { answerQuality, questionXP } from '@/engine/scoring';
import { SIM_TITLES } from '@/sims/registry';
import { sfx } from '@/lib/sound';

function Inner() {
  const sp = useSearchParams(); const router = useRouter();
  const ch = getChapter(sp.get('c') ?? '');
  const s = useStore();
  const [checked, setChecked] = useState(false);
  const kid = sp.get('k');
  useEffect(() => { setChecked(false); }, [kid]);
  if (!ch) return <Empty title="Lesson not found"><Link className="btn btn-primary" href="/home/">Home</Link></Empty>;
  const idx = Math.max(0, ch.concepts.findIndex((c) => c.id === kid));
  const con = ch.concepts[idx];
  const topic = ch.topics.find((t) => t.id === con.topic);
  const meta = subjectMeta(ch.subject);
  const check = ch.questions.filter((q) => q.concept === con.id).sort((a, b) => a.diff - b.diff)[0];
  const forms = (con.formulas ?? []).map((id) => ch.formulas.find((f) => f.id === id)).filter(Boolean);
  const next = ch.concepts[idx + 1];
  const read = s.progress[ch.id]?.learned.includes(con.id);
  const go = () => { if (next) router.push(`/learn/?c=${ch.id}&k=${next.id}`); else router.push(`/chapter/?c=${ch.id}`); };

  return (
    <div className="max-w-3xl mx-auto">
      <Link href={`/chapter/?c=${ch.id}`} className="text-xs font-bold text-mute hover:underline">← {ch.title}</Link>
      <div className="flex gap-1 my-3">{ch.concepts.map((c, i) => <Link key={c.id} href={`/learn/?c=${ch.id}&k=${c.id}`} aria-label={c.title} className="h-2 flex-1 rounded-full" style={{ background: i === idx ? hueVar(ch.subject) : s.progress[ch.id]?.learned.includes(c.id) ? 'rgb(var(--good))' : 'rgb(var(--panel2))' }} />)}</div>
      <Pop>
        <article className="card p-6">
          <div className="text-xs font-bold" style={{ color: hueVar(ch.subject) }}>{topic?.title} · concept {idx + 1}/{ch.concepts.length}</div>
          <h1 className="font-display font-black text-3xl mt-1">{con.title}</h1>
          <RichText text={con.body} className="mt-3 text-[1.02rem]" />
          {forms.length > 0 && <div className="mt-4 grid gap-2">{forms.map((f) => <div key={f!.id} className="rounded-xl border border-line bg-panel2/50 px-4 py-3"><div className="text-xs text-mute font-bold">{f!.name}</div><RichText text={`$$${f!.tex}$$`} />{f!.note && <div className="text-xs text-mute">{f!.note}</div>}</div>)}</div>}
          {con.mistakes && con.mistakes.length > 0 && <div className="mt-4 rounded-xl border border-bad/40 bg-bad/10 px-4 py-3"><b>⚠️ Common traps</b><ul className="list-disc ml-5 text-sm mt-1">{con.mistakes.map((m, i) => <li key={i}><RichText inline text={m} /></li>)}</ul></div>}
          {con.tip && <div className="mt-3 rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-sm">💡 <RichText inline text={con.tip} /></div>}
          <div className="flex flex-wrap gap-2 mt-5">
            {(con.sim ? [con.sim] : ch.sims.slice(0, 1)).map((id) => <Link key={id} className="btn btn-ghost" href={`/sim/?id=${id}&c=${ch.id}`}>{SIM_TITLES[id]?.icon ?? '🧪'} Explore: {SIM_TITLES[id]?.title ?? id}</Link>)}
            <Link className="btn btn-ghost" href={`/play/?c=${ch.id}&m=practice&k=${con.id}`}>🏋️ Practise this concept</Link>
          </div>
        </article>
      </Pop>
      {check && (
        <div className="card p-6 mt-4">
          <h2 className="font-extrabold mb-2">🧠 Quick check {read && <span className="chip ml-2">✅ read</span>}</h2>
          {!checked ? (
            <QuestionView key={check.id} q={check} nextLabel="Done" onResolve={(r) => {
              const ok = r.grade.correct && !r.revealed;
              s.recordAnswer({ qid: check.id, ch: ch.id, concept: check.concept, ok, diff: check.diff, subject: ch.subject, mode: 'learn', hints: r.hints }, answerQuality(r.grade.score, r.hints, r.attempts), questionXP({ diff: check.diff, score: r.revealed ? 0 : r.grade.score, hints: r.hints, attempts: r.attempts, streak: 1 }));
              s.markLearned(ch.id, con.id); s.touchStreak(); sfx.star(); setChecked(true);
            }} />
          ) : <p className="text-good font-bold">✅ Concept saved! +5 XP</p>}
        </div>
      )}
      <div className="flex justify-between mt-4">
        {idx > 0 ? <Link className="btn btn-ghost" href={`/learn/?c=${ch.id}&k=${ch.concepts[idx - 1].id}`}>← Previous</Link> : <span />}
        <button className="btn btn-primary" onClick={() => { if (!read && !check) s.markLearned(ch.id, con.id); go(); }}>{next ? 'Next concept →' : 'Finish lesson ✓'}</button>
      </div>
    </div>
  );
}
export default function LearnPage() { return <Suspense><Inner /></Suspense>; }
