'use client';
import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { useStore } from '@/store/useStore';
import { chaptersOf, subjectMeta, totalQuestions } from '@/content';
import type { SubjectId } from '@/engine/types';
import { Bar, Stars, hueVar } from '@/components/ui';
import { MAX_STARS, chMastery, chapterStars, chapterDone } from '@/lib/stats';

function Inner() {
  const sp = useSearchParams();
  const sid = (sp.get('s') ?? 'physics') as SubjectId;
  const meta = subjectMeta(sid);
  const s = useStore();
  const chs = chaptersOf(sid);
  const col = hueVar(sid);
  return (
    <div>
      <div className={`card p-5 mb-6 glow-${meta.hue} flex flex-wrap items-center gap-4`}>
        <div className="text-5xl">{meta.icon}</div>
        <div className="flex-1"><h1 className="font-display font-black text-3xl" style={{ color: col }}>{meta.name}</h1><p className="text-mute">{meta.world} · {meta.tagline}</p></div>
        <div className="flex gap-2 flex-wrap"><Link className="btn btn-ghost" href={`/play/?m=exam&s=${sid}`}>📝 Subject exam</Link><Link className="btn btn-ghost" href={`/play/?m=weakness&s=${sid}`}>🎯 Weakness training</Link><Link className="btn btn-ghost" href={`/sim/?s=${sid}`}>🧪 Simulation lab</Link></div>
      </div>
      <p className="text-sm text-mute mb-3">Choose <b>any</b> chapter — nothing is locked. The map shows your journey; the glowing node is where you left off.</p>
      <div className="relative">
        <div className="hidden md:block absolute left-1/2 top-4 bottom-4 w-1 rounded-full" style={{ background: `linear-gradient(${col}, transparent)`, opacity: 0.25 }} aria-hidden />
        <ol className="grid gap-4">
          {chs.map((ch, i) => {
            const stars = chapterStars(s, ch); const mast = chMastery(s, ch) * 100; const done = chapterDone(s, ch); const last = s.progress[ch.id]?.lastPlayed;
            return (
              <motion.li key={ch.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className={`md:w-[calc(50%-1.5rem)] ${i % 2 ? 'md:ml-auto' : ''}`}>
                <Link href={`/chapter/?c=${ch.id}`} className={`card card-hover p-4 flex gap-4 items-center ${last && Date.now() - last < 36e5 ? 'pulse-ring' : ''}`} style={done ? { borderColor: col } : undefined}>
                  <div className="w-16 h-16 rounded-2xl grid place-items-center text-3xl shrink-0 relative" style={{ background: `rgb(var(--${meta.hue}) / .15)`, border: `2px solid ${col}` }}>{ch.icon}{done && <span className="absolute -top-2 -right-2 text-lg">👑</span>}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-mute">{meta.short} · UNIT {ch.num}</div>
                    <h2 className="font-extrabold leading-tight">{ch.title}</h2>
                    <div className="mt-1.5"><Bar pct={mast} color={col} label="mastery" /></div>
                    <div className="flex justify-between text-xs text-mute mt-1"><span>{Math.round(mast)}% mastery · {totalQuestions(ch)} challenges</span><span>⭐ {stars}/{MAX_STARS}</span></div>
                  </div>
                </Link>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
export default function SubjectPage() { return <Suspense><Inner /></Suspense>; }
