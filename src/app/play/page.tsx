'use client';
import { Suspense, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useStore } from '@/store/useStore';
import { CHAPTERS, chaptersOf, getChapter } from '@/content';
import type { SubjectId } from '@/engine/types';
import { buildBoss, buildDaily, buildExam, buildLevel, buildPractice, buildRevision, buildWeakness } from '@/lib/builder';
import { Session, type SessionMode } from '@/components/Session';
import { Empty } from '@/components/ui';
import { DIFF_NAMES } from '@/engine/types';
import { hashString, dayKey } from '@/engine/rng';
import { chapterPool } from '@/content';
import Link from 'next/link';

function Inner() {
  const sp = useSearchParams(); const router = useRouter();
  const mode = (sp.get('m') ?? 'practice') as SessionMode;
  const cid = sp.get('c'); const sub = sp.get('s') as SubjectId | null; const level = Number(sp.get('l') ?? 1); const concept = sp.get('k') ?? undefined;
  const [round, setRound] = useState(0);
  const store = useStore;
  const ch = cid ? getChapter(cid) : undefined;

  const built = useMemo(() => {
    const s = store.getState();
    const seed = (Date.now() % 1e7) + round * 101;
    const chs = ch ? [ch] : sub ? chaptersOf(sub) : CHAPTERS;
    const poolOf = (c = ch) => (c ? chapterPool(c, seed + 3) : []);
    switch (mode) {
      case 'level': return ch ? { qs: buildLevel(ch, level, seed), title: ch.title, subtitle: `Level ${level} · ${DIFF_NAMES[level]}`, pk: `L${level}`, pool: poolOf() } : null;
      case 'boss': return ch ? { qs: buildBoss(ch, seed), title: ch.title, subtitle: 'Boss battle', pk: 'boss', pool: poolOf(), boss: ch.boss } : null;
      case 'practice': { const qs = buildPractice(chs, s.mastery, seed, 10, concept); return { qs, title: ch ? ch.title : 'Mixed practice', subtitle: 'Adaptive practice', pool: chs.flatMap((c) => chapterPool(c, seed + 3)) }; }
      case 'exam': { const n = ch ? 12 : 25; return { qs: buildExam(chs, seed, n), title: ch ? ch.title : `${sub ?? 'All'} exam`, subtitle: 'Exam mode' }; }
      case 'daily': return { qs: buildDaily(hashString(dayKey()) + (round ? round * 17 : 0)), title: 'Daily Challenge', subtitle: dayKey() };
      case 'revision': return { qs: buildRevision(s.wrong, 10), title: 'Revision mission', subtitle: 'Fix your past mistakes' };
      case 'weakness': { const w = buildWeakness(s.mastery, seed, sub ?? undefined, 10); return { qs: w.qs, title: 'Weakness training', subtitle: 'Easier-first, targeted', pool: chs.flatMap((c) => chapterPool(c, seed + 3)) }; }
      case 'challenge': { const pool = chs.flatMap((c) => chapterPool(c, seed)).filter((q) => q.diff >= 2); const qs = pool.sort(() => Math.random() - 0.5).slice(0, 8); return { qs, title: ch ? ch.title : 'Challenge', subtitle: 'Timed challenge', secs: 90 }; }
    }
  }, [mode, cid, sub, level, concept, round]); // eslint-disable-line

  if (!built || built.qs.length === 0) {
    return <Empty icon={mode === 'revision' ? '🎉' : mode === 'weakness' ? '🧭' : '🤔'} title={mode === 'revision' ? 'Nothing to revise!' : mode === 'weakness' ? 'Not enough data yet' : 'No questions here yet'} hint={mode === 'revision' ? 'You have no saved mistakes. Play some levels and any misses will show up here.' : mode === 'weakness' ? 'Answer some questions first and we will find the concepts that need work.' : 'This mode needs a chapter.'}><Link href="/home/" className="btn btn-primary">Back home</Link></Empty>;
  }
  const next = mode === 'level' && ch && level < 4 ? () => router.push(`/play/?c=${ch.id}&m=level&l=${level + 1}`) : mode === 'level' && ch ? () => router.push(`/play/?c=${ch.id}&m=boss`) : undefined;
  const back = () => router.push(ch ? `/chapter/?c=${ch.id}` : sub ? `/subject/?s=${sub}` : '/home/');
  return (
    <Session key={`${mode}-${cid}-${level}-${round}-${concept}`} title={built.title} subtitle={built.subtitle} mode={mode} questions={built.qs} pool={(built as any).pool} progressKey={(built as any).pk} boss={(built as any).boss}
      secondsPerQ={(built as any).secs} onExit={back} onRetry={() => setRound((r) => r + 1)} onNext={next} nextLabel={level < 4 ? `Level ${level + 1}` : 'Boss battle'} />
  );
}
export default function PlayPage() { return <Suspense><Inner /></Suspense>; }
