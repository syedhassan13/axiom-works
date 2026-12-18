'use client';
import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useStore } from '@/store/useStore';
import { getChapter, subjectMeta, totalQuestions } from '@/content';
import { Bar, Empty, Stars, hueVar } from '@/components/ui';
import { RichText } from '@/components/RichText';
import { mkey, masteryLevel, MASTERY_LABEL } from '@/engine/mastery';
import { DIFF_NAMES } from '@/engine/types';
import { SIM_TITLES } from '@/sims/registry';

function Inner() {
  const sp = useSearchParams();
  const ch = getChapter(sp.get('c') ?? '');
  const s = useStore();
  if (!ch) return <Empty title="Chapter not found" hint="Head back to a subject map."><Link className="btn btn-primary" href="/home/">Home</Link></Empty>;
  const meta = subjectMeta(ch.subject);
  const col = hueVar(ch.subject);
  const prog = s.progress[ch.id];
  const learnedN = prog?.learned.length ?? 0;
  const lvlStars = (k: string) => prog?.stars[k] ?? 0;
  const base = `/play/?c=${ch.id}`;
  const levels = [1, 2, 3, 4];
  const allLevels = levels.every((l) => lvlStars('L' + l) > 0);
  return (
    <div className="grid gap-6">
      <div className={`card p-5 glow-${meta.hue}`}>
        <Link href={`/subject/?s=${ch.subject}`} className="text-xs font-bold text-mute hover:underline">← {meta.name} map</Link>
        <div className="flex gap-4 items-center mt-2 flex-wrap">
          <div className="text-6xl">{ch.icon}</div>
          <div className="flex-1 min-w-[220px]"><div className="text-xs font-bold" style={{ color: col }}>{meta.short} · UNIT {ch.num}</div><h1 className="font-display font-black text-3xl leading-tight">{ch.title}</h1><p className="text-mute mt-1">{ch.blurb}</p></div>
        </div>
        <div className="flex flex-wrap gap-2 mt-3">{ch.topics.map((t) => <span key={t.id} className="chip" title={t.ref}>{t.title}</span>)}</div>
        {ch.past && <p className="text-xs mt-3 rounded-xl border border-gold/40 bg-gold/10 px-3 py-2">📜 <b>Past-paper radar:</b> {ch.past}</p>}
      </div>

      <section>
        <h2 className="font-extrabold text-lg mb-3">1 · Learn <span className="text-mute text-sm font-normal">({learnedN}/{ch.concepts.length} concepts read)</span></h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {ch.concepts.map((c, i) => {
            const m = s.mastery[mkey(ch.id, c.id)]; const read = prog?.learned.includes(c.id);
            return (
              <div key={c.id} className="card p-4">
                <Link href={`/learn/?c=${ch.id}&k=${c.id}`} className="font-bold hover:underline">{read ? '✅' : '📖'} {i + 1}. {c.title}</Link>
                <div className="flex items-center gap-2 mt-2"><div className="flex-1"><Bar pct={(m?.m ?? 0) * 100} color={col} /></div><span className="text-[11px] text-mute w-20 text-right">{MASTERY_LABEL[masteryLevel(m)]}</span></div>
                <div className="flex gap-2 mt-2"><Link className="chip hover:border-[rgb(var(--brand))]" href={`/learn/?c=${ch.id}&k=${c.id}`}>Learn</Link><Link className="chip hover:border-[rgb(var(--brand))]" href={`${base}&m=practice&k=${c.id}`}>Practise</Link></div>
              </div>
            );
          })}
        </div>
      </section>

      {(ch.sims.length > 0 || ch.games.length > 0) && (
        <section>
          <h2 className="font-extrabold text-lg mb-3">2 · Explore & play</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[...ch.sims, ...ch.games].map((id) => (
              <Link key={id} href={`/sim/?id=${id}&c=${ch.id}`} className="card card-hover p-4 flex items-center gap-3">
                <span className="text-3xl">{SIM_TITLES[id]?.icon ?? '🧪'}</span>
                <div><div className="font-bold leading-tight">{SIM_TITLES[id]?.title ?? id}</div><div className="text-xs text-mute">{SIM_TITLES[id]?.blurb}</div></div>
                {prog?.simsUsed.includes(id) && <span className="ml-auto">✅</span>}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="font-extrabold text-lg mb-3">3 · Level up <span className="text-mute text-sm font-normal">— difficulty rises, numbers change every replay</span></h2>
        <div className="grid sm:grid-cols-4 gap-3">
          {levels.map((l) => (
            <Link key={l} href={`${base}&m=level&l=${l}`} className="card card-hover p-4 text-center">
              <div className="text-xs font-bold text-mute">LEVEL {l}</div><div className="font-black text-lg" style={{ color: col }}>{DIFF_NAMES[l]}</div>
              <div className="mt-2"><Stars n={lvlStars('L' + l)} size={22} /></div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-extrabold text-lg mb-3">4 · Chapter boss</h2>
        <Link href={`${base}&m=boss`} className={`card card-hover p-5 flex items-center gap-4 ${allLevels && !lvlStars('boss') ? 'pulse-ring' : ''}`} style={{ borderColor: 'rgb(var(--bad) / .6)' }}>
          <div className="text-6xl">{ch.boss.emoji}</div>
          <div className="flex-1"><div className="font-black text-xl">{ch.boss.name}</div><p className="text-sm text-mute italic">“{ch.boss.taunt}”</p><p className="text-xs text-mute mt-1">10 mixed questions · always open (no need to clear levels first)</p></div>
          <div className="text-right"><Stars n={lvlStars('boss')} size={26} />{lvlStars('boss') > 0 && <div className="text-xs font-bold text-good mt-1">DEFEATED 👑</div>}</div>
        </Link>
      </section>

      <section>
        <h2 className="font-extrabold text-lg mb-3">More ways to play</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Link href={`${base}&m=practice`} className="card card-hover p-4"><div className="text-2xl">🏋️</div><b>Practice</b><p className="text-xs text-mute">Adaptive, unlimited, friendly feedback.</p></Link>
          <Link href={`${base}&m=challenge`} className="card card-hover p-4"><div className="text-2xl">⏱️</div><b>Challenge</b><p className="text-xs text-mute">Timed hard round — bonus coins.</p></Link>
          <Link href={`${base}&m=exam`} className="card card-hover p-4"><div className="text-2xl">📝</div><b>Chapter exam</b><p className="text-xs text-mute">No hints. Review at the end.{prog?.bestExam !== undefined && ` Best: ${prog.bestExam}%`}</p></Link>
          <Link href={`/revise/?c=${ch.id}`} className="card card-hover p-4"><div className="text-2xl">📇</div><b>Formula & revision sheet</b><p className="text-xs text-mute">All formulas, traps and tips.</p></Link>
        </div>
        <p className="text-xs text-mute mt-3">{totalQuestions(ch)} validated challenges in this chapter ({ch.questions.length} hand-written + {ch.generators.length} parameterised generators).</p>
      </section>
    </div>
  );
}
export default function ChapterPage() { return <Suspense><Inner /></Suspense>; }
