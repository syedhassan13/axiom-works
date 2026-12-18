'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Question, SubjectId } from '@/engine/types';
import { DIFF_NAMES } from '@/engine/types';
import { answerQuality, questionXP, starsFor, levelFromXP } from '@/engine/scoring';
import { mkey, masteryLevel, MASTERY_LABEL } from '@/engine/mastery';
import { useStore } from '@/store/useStore';
import { evaluate } from '@/lib/achievements';
import { getChapter } from '@/content';
import { sfx } from '@/lib/sound';
import { QuestionView, type Resolution } from './QuestionView';
import { Bar, Confetti, Mascot, Stars, hueVar } from './ui';
import { RichText } from './RichText';

export type SessionMode = 'level' | 'boss' | 'practice' | 'exam' | 'daily' | 'revision' | 'weakness' | 'challenge';
export const chapterIdOf = (q: Question) => q.id.split('~')[0].split('-').slice(0, 2).join('-');
export const subjectOf = (q: Question): SubjectId => (q.id.startsWith('phy') ? 'physics' : q.id.startsWith('mat') ? 'math' : 'cs');

interface Props {
  title: string; subtitle?: string; mode: SessionMode; questions: Question[]; pool?: Question[];
  progressKey?: string; boss?: { name: string; emoji: string; taunt: string }; secondsPerQ?: number;
  onExit: () => void; onRetry?: () => void; onNext?: () => void; nextLabel?: string;
}
interface Rec { q: Question; ok: boolean; score: number; hints: number; attempts: number; quality: number; revealed: boolean }

export function Session(p: Props) {
  const st = useStore;
  const [queue, setQueue] = useState<Question[]>(p.questions);
  const [idx, setIdx] = useState(0);
  const [recs, setRecs] = useState<Rec[]>([]);
  const [phase, setPhase] = useState<'intro' | 'play' | 'done'>(p.boss ? 'intro' : 'play');
  const [streak, setStreak] = useState(0);
  const [xpGain, setXpGain] = useState(0);
  const [shield, setShield] = useState(3);
  const [flash, setFlash] = useState<string | null>(null);
  const [summary, setSummary] = useState<{ stars: number; bonus: number; newAch: string[]; leveled: boolean; level: number } | null>(null);
  const [left, setLeft] = useState(p.secondsPerQ ?? 0);
  const levelBefore = useRef(levelFromXP(st.getState().xp).level);
  const exam = p.mode === 'exam';
  const used = useRef(new Set(p.questions.map((q) => q.id)));

  useEffect(() => { st.getState().touchStreak(); }, [st]);
  useEffect(() => { if (p.boss && phase === 'play') sfx.boss(); }, [phase]); // eslint-disable-line

  // challenge timer: per-question countdown; timing out simply skips (no mastery penalty)
  useEffect(() => {
    if (!p.secondsPerQ || phase !== 'play') return;
    setLeft(p.secondsPerQ);
    const t = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(t);
  }, [idx, phase, p.secondsPerQ]);
  useEffect(() => {
    if (p.secondsPerQ && left <= 0 && phase === 'play') {
      const q = queue[idx];
      const nr = [...recs, { q, ok: false, score: 0, hints: 0, attempts: 1, quality: 0, revealed: true } as Rec];
      setRecs(nr);
      if (idx + 1 >= queue.length) finishWith(nr); else setIdx(idx + 1);
    }
  }, [left]); // eslint-disable-line

  const q = queue[idx];

  const onResolve = (r: Resolution) => {
    const ok = r.grade.correct && !r.revealed;
    const quality = answerQuality(r.grade.score, r.hints, r.attempts);
    const nstreak = ok && r.attempts === 1 ? streak + 1 : 0;
    const xp = exam ? 0 : questionXP({ diff: q.diff, score: r.revealed ? 0 : r.grade.score, hints: r.hints, attempts: r.attempts, streak: nstreak });
    st.getState().recordAnswer({ qid: q.id, ch: chapterIdOf(q), concept: q.concept, ok, diff: q.diff, subject: subjectOf(q), mode: p.mode, hints: r.hints }, quality, xp);
    if (ok) st.getState().clearWrong(q.id);
    setXpGain((x) => x + xp);
    setStreak(nstreak);
    if (!ok) setShield((s) => Math.max(0, s - 1));
    const rec: Rec = { q, ok, score: r.grade.score, hints: r.hints, attempts: r.attempts, quality, revealed: r.revealed };
    const newRecs = [...recs, rec];
    setRecs(newRecs);
    // adaptive remediation: two misses in a row on a concept -> insert an easier question of the same concept
    if (!ok && !exam && p.pool) {
      const prev = recs[recs.length - 1];
      if (prev && !prev.ok && prev.q.concept === q.concept && chapterIdOf(prev.q) === chapterIdOf(q)) {
        const easier = p.pool.find((x) => !used.current.has(x.id) && x.concept === q.concept && x.diff < q.diff);
        if (easier) { used.current.add(easier.id); const nq = [...queue]; nq.splice(idx + 1, 0, easier); setQueue(nq); setFlash('🧭 Adaptive help: here is a gentler warm-up on the same idea.'); setIdx(idx + 1); return; }
      }
    }
    if (idx + 1 >= queue.length) finishWith(newRecs); else { setIdx(idx + 1); setFlash(null); }
  };

  const finishWith = (all: Rec[]) => {
    const correct = all.filter((r) => r.ok).length;
    const stars = starsFor(all.map((r) => r.quality));
    let bonus = 0;
    const s0 = st.getState();
    if (!exam) bonus = stars * 10 + (p.mode === 'boss' && stars > 0 ? 40 : 0);
    else bonus = Math.round(all.filter((r) => r.ok).reduce((t, r) => t + [0, 8, 12, 18, 26][r.q.diff], 0));
    if (bonus) s0.addXP(bonus);
    const total = xpGain + bonus;
    const chId = p.progressKey ? chapterIdOf(all[0]?.q ?? p.questions[0]) : chapterIdOf(p.questions[0]);
    s0.finishSession({ mode: p.mode, ch: chId, correct, total: all.length, xp: total, stars, at: Date.now() }, p.progressKey);
    if (p.mode === 'daily') s0.completeDaily(Math.round((correct / Math.max(1, all.length)) * 100));
    const newAch: string[] = [];
    for (const a of evaluate(st.getState())) { if (st.getState().unlock(a.id)) newAch.push(`${a.icon} ${a.name}`); }
    const lv = levelFromXP(st.getState().xp).level;
    const leveled = lv > levelBefore.current;
    if (leveled) sfx.levelUp(); else sfx.win();
    setSummary({ stars, bonus, newAch, leveled, level: lv });
    setXpGain(total);
    setPhase('done');
  };

  const correctSoFar = recs.filter((r) => r.ok).length;
  const hue = p.questions[0] ? hueVar(subjectOf(p.questions[0])) : 'rgb(var(--brand))';

  if (phase === 'intro' && p.boss) {
    return (
      <div className="max-w-xl mx-auto text-center py-10">
        <motion.div initial={{ scale: 0.3, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', bounce: 0.5 }} className="text-[7rem] leading-none">{p.boss.emoji}</motion.div>
        <h1 className="font-display text-3xl font-black mt-4">{p.boss.name}</h1>
        <p className="text-mute italic mt-2">“{p.boss.taunt}”</p>
        <div className="card p-4 mt-6 text-left text-sm space-y-1">
          <p>⚔️ <b>{p.questions.length}</b> mixed questions from every topic in this chapter.</p>
          <p>🛡️ Wrong answers crack your shield — but you can always keep fighting. Stars reflect accuracy and hints used.</p>
          <p>💡 Hints are allowed; they just lower the XP for that question.</p>
        </div>
        <div className="flex gap-3 justify-center mt-6"><button className="btn btn-ghost" onClick={p.onExit}>Retreat</button><button className="btn btn-primary" onClick={() => setPhase('play')}>⚔️ Fight!</button></div>
      </div>
    );
  }

  if (phase === 'done' && summary) {
    const correct = correctSoFar;
    const acc = Math.round((correct / Math.max(1, recs.length)) * 100);
    const wrong = recs.filter((r) => !r.ok);
    const touched = Array.from(new Set(recs.map((r) => mkey(chapterIdOf(r.q), r.q.concept))));
    const mastery = st.getState().mastery;
    return (
      <div className="max-w-2xl mx-auto py-6">
        {summary.stars >= 2 && <Confetti />}
        <div className="card p-6 text-center">
          <Mascot size={90} mood={summary.stars >= 2 ? 'wow' : 'happy'} />
          <h1 className="font-display text-3xl font-black mt-2">{p.mode === 'boss' ? (summary.stars > 0 ? 'Boss defeated!' : 'The boss survived…') : exam ? 'Exam finished' : summary.stars === 3 ? 'Perfect run!' : summary.stars > 0 ? 'Nice work!' : 'Good effort — keep going!'}</h1>
          {!exam && <div className="mt-2"><Stars n={summary.stars} size={38} /></div>}
          <div className="grid grid-cols-3 gap-3 mt-5">
            <div className="rounded-xl bg-panel2 p-3"><div className="text-2xl font-black">{acc}%</div><div className="text-xs text-mute">accuracy ({correct}/{recs.length})</div></div>
            <div className="rounded-xl bg-panel2 p-3"><div className="text-2xl font-black text-[rgb(var(--gold))]">+{xpGain}</div><div className="text-xs text-mute">XP earned</div></div>
            <div className="rounded-xl bg-panel2 p-3"><div className="text-2xl font-black">🪙 +{Math.floor(xpGain / 5)}</div><div className="text-xs text-mute">coins</div></div>
          </div>
          {summary.leveled && <div className="mt-4 rounded-xl border border-gold/50 bg-gold/10 p-3 font-bold">🎉 Level up! You are now level {summary.level}.</div>}
          {summary.newAch.length > 0 && <div className="mt-3 rounded-xl border border-brand/50 bg-brand/10 p-3 text-sm"><b>New achievements:</b> {summary.newAch.join(' · ')} <span className="text-mute">(+25 XP each)</span></div>}
          {exam && <p className="text-sm text-mute mt-3">Exam mode gives XP only for correct answers and shows your full review below.</p>}
        </div>
        {touched.length > 0 && (
          <div className="card p-4 mt-4"><h2 className="font-extrabold mb-2">Concept mastery</h2>
            <div className="grid gap-2">{touched.slice(0, 8).map((k) => { const [c, ...rest] = k.split(':'); const ch = getChapter(c); const con = ch?.concepts.find((x) => x.id === rest.join(':')); const m = mastery[k]; return (
              <div key={k}><div className="flex justify-between text-sm"><span>{con?.title ?? k}</span><span className="text-mute">{MASTERY_LABEL[masteryLevel(m)]}</span></div><Bar pct={(m?.m ?? 0) * 100} color={hue} /></div>); })}</div>
          </div>
        )}
        {wrong.length > 0 && (
          <div className="card p-4 mt-4"><h2 className="font-extrabold mb-2">Review your {wrong.length} miss{wrong.length > 1 ? 'es' : ''}</h2>
            <div className="grid gap-3">{wrong.map((r, i) => (
              <details key={i} className="rounded-xl border border-line p-3 bg-panel2/40"><summary className="cursor-pointer font-semibold"><RichText inline text={r.q.prompt.replace(/___/g, '…').slice(0, 140)} /></summary>
                <RichText text={r.q.explain} className="text-sm mt-2" />{r.q.misconception && <p className="text-sm mt-1"><b>Common trap:</b> {r.q.misconception}</p>}</details>))}</div>
            <p className="text-xs text-mute mt-2">These are saved in Revision so you can fix them later.</p>
          </div>
        )}
        <div className="flex flex-wrap gap-3 justify-center mt-6">
          <button className="btn btn-ghost" onClick={p.onExit}>← Back</button>
          {p.onRetry && <button className="btn btn-ghost" onClick={p.onRetry}>↻ Play again (new numbers)</button>}
          {p.onNext && <button className="btn btn-primary" onClick={p.onNext}>{p.nextLabel ?? 'Next'} →</button>}
        </div>
      </div>
    );
  }

  const total = queue.length;
  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-3">
        <button className="btn btn-ghost !px-3 !py-2" onClick={() => { if (confirm('Leave this session? Your answered questions are already saved.')) p.onExit(); }} aria-label="Exit">✕</button>
        <div className="flex-1"><div className="text-xs font-bold text-mute flex justify-between"><span>{p.title}{p.subtitle ? ` · ${p.subtitle}` : ''}</span><span>{Math.min(idx + 1, total)}/{total}</span></div>
          <Bar pct={(idx / total) * 100} color={hue} label="Session progress" /></div>
        {streak >= 2 && <span className="chip !border-gold/60">🔥 ×{streak}</span>}
        {p.secondsPerQ ? <span className={`chip ${left <= 10 ? '!border-bad text-bad' : ''}`}>⏱ {Math.max(0, left)}s</span> : null}
      </div>
      {p.boss && (
        <div className="card p-3 mb-3 flex items-center gap-3">
          <motion.span key={correctSoFar} animate={{ x: [0, -6, 6, 0] }} className="text-4xl">{p.boss.emoji}</motion.span>
          <div className="flex-1"><div className="text-xs font-bold text-mute">{p.boss.name} · HP</div><Bar pct={100 - (correctSoFar / total) * 100} color="rgb(var(--bad))" label="Boss health" /></div>
          <div className="text-sm font-bold" aria-label={`${shield} shield left`}>{'🛡️'.repeat(shield)}{'▫️'.repeat(3 - shield)}</div>
        </div>
      )}
      <div className="card p-5 sm:p-6">
        <div className="flex gap-2 mb-3 flex-wrap items-center">
          <span className="chip" style={{ borderColor: hue }}>{DIFF_NAMES[q.diff]}</span>
          {!exam && <span className="chip">{getChapter(chapterIdOf(q))?.concepts.find((c) => c.id === q.concept)?.title ?? q.concept}</span>}
          {q.source && !exam && <span className="chip !border-gold/50">📜 {q.source}</span>}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={q.id + ':' + idx} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.2 }}>
            {flash && <div className="mb-3 text-sm rounded-xl border border-brand/40 bg-brand/10 px-3 py-2">{flash}</div>}
            <QuestionView q={q} exam={exam} onResolve={onResolve} nextLabel={idx + 1 >= total ? 'Finish' : 'Next'} />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
