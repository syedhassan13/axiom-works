'use client';
import { useEffect, useMemo, useState } from 'react';
import { motion, Reorder, AnimatePresence } from 'framer-motion';
import type { Question } from '@/engine/types';
import { grade, correctAnswer, checkStep, runCodeTests, math, type Answer, type Grade } from '@/engine/check';
import { runPython } from '@/engine/pyinterp';
import { hashString, makeRng } from '@/engine/rng';
import { RichText } from './RichText';
import { VisualView } from './Visuals';
import { CodeEditor } from './CodeEditor';
import { sfx } from '@/lib/sound';

export interface Resolution { grade: Grade; hints: number; attempts: number; revealed: boolean }
interface Props {
  q: Question;
  exam?: boolean; // no hints, no feedback, single attempt
  maxAttempts?: number;
  onResolve: (r: Resolution) => void;
  nextLabel?: string;
}

const LETTERS = 'ABCDEFGH';
const shuffledOnce = (n: number, seed: string) => {
  const idx = Array.from({ length: n }, (_, i) => i);
  let perm = makeRng(hashString(seed)).shuffle(idx);
  if (n > 1 && perm.every((v, i) => v === i)) perm = [...perm.slice(1), perm[0]];
  return perm;
};

export function QuestionView({ q, exam = false, maxAttempts = 2, onResolve, nextLabel = 'Continue' }: Props) {
  const [ans, setAns] = useState<Answer | undefined>(undefined);
  const [hints, setHints] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [result, setResult] = useState<Grade | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [shake, setShake] = useState(false);
  const [msg, setMsg] = useState('');
  const done = !!result && (result.correct || revealed || attempts >= maxAttempts || exam);

  useEffect(() => { setAns(undefined); setHints(0); setAttempts(0); setResult(null); setRevealed(false); setMsg(''); }, [q.id]);

  const ready = useMemo(() => isReady(q, ans), [q, ans]);

  const submit = () => {
    if (!ready || done) return;
    const g = grade(q, ans as Answer);
    const n = attempts + 1;
    setAttempts(n);
    setResult(g);
    setMsg(g.detail ?? '');
    if (!exam) { if (g.correct) sfx.correct(); else { sfx.wrong(); setShake(true); setTimeout(() => setShake(false), 450); } }
  };
  const retry = () => { setResult(null); };
  const reveal = () => { setRevealed(true); setAns(correctAnswer(q) as Answer); setResult({ correct: false, score: 0 }); };
  const finish = () => onResolve({ grade: result ?? { correct: false, score: 0 }, hints, attempts: Math.max(1, attempts), revealed });

  const locked = (!!result && !exam && (result.correct || revealed || attempts >= maxAttempts)) || (exam && !!result);
  const showFeedback = !!result && !exam;
  const canRetry = !!result && !result.correct && !locked && !exam;
  const hintList = q.hints ?? [];

  return (
    <div className={`${shake ? 'shake' : ''}`}>
      {q.type !== 'fill' && <RichText text={q.prompt} className="text-lg font-semibold" />}
      <VisualView v={q.visual} />
      {q.type === 'predict' && <><pre className="mono text-sm bg-bg/70 border border-line rounded-xl p-3 my-3 overflow-x-auto leading-6">{q.code}</pre>{q.inputs && <p className="text-xs text-mute">Input given: {q.inputs.map((i) => `"${i}"`).join(', ')}</p>}</>}
      <div className="mt-3">
        <Answerer q={q} ans={ans} setAns={setAns} locked={locked} result={showFeedback ? result : null} onEnter={submit} />
      </div>

      {!exam && hintList.length > 0 && !locked && (
        <div className="mt-3 space-y-2">
          {hintList.slice(0, hints).map((h, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="text-sm rounded-xl border border-gold/40 bg-gold/10 px-3 py-2"><b className="text-gold">💡 Hint {i + 1}:</b> <RichText inline text={h} /></motion.div>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {!done && !canRetry && <button className="btn btn-primary" disabled={!ready} onClick={submit}>{exam ? 'Lock answer' : 'Check'}</button>}
        {canRetry && <button className="btn btn-primary" onClick={retry}>Try again</button>}
        {!exam && !locked && hints < hintList.length && <button className="btn btn-ghost" onClick={() => { setHints(hints + 1); sfx.click(); }}>💡 Hint ({hintList.length - hints} left · −XP)</button>}
        {!exam && !locked && attempts >= 1 && <button className="btn btn-ghost" onClick={reveal}>Show solution</button>}
        {(locked || exam && !!result) && <button className="btn btn-good ml-auto" onClick={finish} autoFocus>{nextLabel} →</button>}
        {exam && !result && <span className="text-xs text-mute ml-auto">Exam mode: no hints, no feedback until the end.</span>}
      </div>
      {msg && !result?.correct && <p className="text-sm text-bad mt-2">{msg}</p>}

      <AnimatePresence>
        {showFeedback && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`mt-4 rounded-2xl border-2 p-4 ${result!.correct ? 'border-good/60 bg-good/10' : 'border-bad/50 bg-bad/10'}`} role="status" aria-live="polite">
            <div className="font-extrabold text-lg">{result!.correct ? '✅ Correct!' : revealed ? '📖 Worked solution' : result!.score > 0 ? '🟡 Partly right' : '❌ Not quite'}</div>
            {!result!.correct && !revealed && q.misconception && <p className="text-sm mt-1"><b>Watch out:</b> {q.misconception}</p>}
            {(result!.correct || locked) && <RichText text={q.explain} className="text-sm mt-1" />}
            {!result!.correct && !locked && <p className="text-sm mt-1 text-mute">Look again — use a hint if you like, then try again.</p>}
            {q.ref && (result!.correct || locked) && <p className="text-xs text-mute mt-2">📘 {q.ref}{q.source ? ` · ${q.source}` : ''}</p>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function isReady(q: Question, ans: Answer | undefined): boolean {
  if (ans === undefined) return q.type === 'order' || q.type === 'match' ? false : false;
  switch (q.type) {
    case 'mcq': case 'tf': return ans !== undefined;
    case 'multi': return (ans as number[]).length > 0;
    case 'fill': return (ans as string[]).length === q.answers.length && (ans as string[]).every((x) => x && x.trim());
    case 'num': case 'expr': case 'set': case 'predict': return String(ans).trim().length > 0;
    case 'matrix': return (ans as number[][]).every((r) => r.every((v) => v !== undefined && !Number.isNaN(v)));
    case 'order': return true;
    case 'match': return (ans as number[]).filter((x) => x >= 0).length === q.pairs.length;
    case 'sort': return (ans as number[]).filter((x) => x >= 0).length === q.items.length;
    case 'build': return (ans as string[]).length > 0;
    case 'label': return (ans as string[]).filter(Boolean).length === q.pins.length;
    case 'steps': return (ans as (number | string)[]).filter((x) => x !== undefined && x !== '').length === q.steps.length;
    case 'code': return String(ans).trim().length > 0;
  }
}

function Answerer({ q, ans, setAns, locked, result, onEnter }: { q: Question; ans: Answer | undefined; setAns: (a: Answer) => void; locked: boolean; result: Grade | null; onEnter: () => void }) {
  const correct = result?.correct;
  const enter = (e: React.KeyboardEvent) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onEnter(); } };

  switch (q.type) {
    case 'mcq':
      return (
        <div className="grid gap-2" role="radiogroup">
          {q.options.map((o, i) => {
            const cls = result && locked ? (i === q.answer ? 'right' : ans === i ? 'wrong' : '') : result && ans === i ? (correct ? 'right' : 'wrong') : ans === i ? 'sel' : '';
            return <button key={i} role="radio" aria-checked={ans === i} disabled={locked} className={`opt ${cls}`} onClick={() => { setAns(i); sfx.click(); }}><b className="text-mute mr-2">{LETTERS[i]}</b><RichText inline text={o} /></button>;
          })}
        </div>
      );
    case 'multi': {
      const sel = (ans as number[]) ?? [];
      return (
        <div className="grid gap-2">
          <p className="text-xs text-mute">Select all that apply.</p>
          {q.options.map((o, i) => {
            const on = sel.includes(i);
            const cls = result && locked ? (q.answers.includes(i) ? 'right' : on ? 'wrong' : '') : on ? 'sel' : '';
            return <button key={i} role="checkbox" aria-checked={on} disabled={locked} className={`opt ${cls}`} onClick={() => setAns(on ? sel.filter((x) => x !== i) : [...sel, i])}><span className="mr-2">{on ? '☑' : '☐'}</span><RichText inline text={o} /></button>;
          })}
        </div>
      );
    }
    case 'tf':
      return (
        <div className="grid grid-cols-2 gap-3">
          {[true, false].map((v) => {
            const cls = result && locked ? (v === q.answer ? 'right' : ans === v ? 'wrong' : '') : ans === v ? 'sel' : '';
            return <button key={String(v)} disabled={locked} className={`opt text-center text-lg ${cls}`} onClick={() => { setAns(v); sfx.click(); }}>{v ? '✔ True' : '✘ False'}</button>;
          })}
        </div>
      );
    case 'fill': {
      const parts = q.prompt.split('___');
      const vals = (ans as string[]) ?? [];
      const set = (i: number, v: string) => { const n = [...vals]; for (let k = 0; k < q.answers.length; k++) n[k] = n[k] ?? ''; n[i] = v; setAns(n); };
      return (
        <div>
          <div className="text-lg font-semibold leading-10">
            {parts.map((p, i) => (
              <span key={i}><RichText inline text={p} />{i < parts.length - 1 && (
                <input aria-label={`blank ${i + 1}`} disabled={locked} value={vals[i] ?? ''} onChange={(e) => set(i, e.target.value)} onKeyDown={enter}
                  className={`field !w-40 !inline-block mx-1 !py-1 text-center ${result && locked ? (q.answers[i].some((a) => a.toLowerCase().replace(/\s/g, '') === (vals[i] ?? '').toLowerCase().replace(/\s/g, '')) ? '!border-good' : '!border-bad') : ''}`} />
              )}</span>
            ))}
          </div>
          {q.bank && <div className="flex flex-wrap gap-2 mt-3">{q.bank.map((b) => <button key={b} disabled={locked} className="chip hover:border-[rgb(var(--brand))]" onClick={() => { const i = vals.findIndex((v) => !v); set(i < 0 ? 0 : i, b); }}>{b}</button>)}</div>}
          {locked && !correct && <p className="text-sm mt-2">Answer: {q.answers.map((a) => a[0]).join(', ')}</p>}
        </div>
      );
    }
    case 'num':
      return (
        <div className="flex items-center gap-2 max-w-md">
          <input className="field" inputMode="decimal" disabled={locked} placeholder="Type your answer…" aria-label="Numeric answer" value={(ans as string) ?? ''} onChange={(e) => setAns(e.target.value)} onKeyDown={enter} />
          {q.unit && <span className="chip whitespace-nowrap">{q.unit}</span>}
          {locked && !correct && <span className="text-sm whitespace-nowrap">= {Number(q.answer.toPrecision(4))}</span>}
        </div>
      );
    case 'expr': case 'set': {
      const v = (ans as string) ?? '';
      let tex = '';
      if (q.type === 'expr' && v.trim()) { try { tex = (math.parse(v.replace(/²/g, '^2').replace(/π/g, 'pi')) as any).toTex({ parenthesis: 'keep' }); } catch { tex = ''; } }
      return (
        <div className="max-w-xl">
          <input className="field mono" disabled={locked} placeholder={q.placeholder ?? (q.type === 'set' ? 'e.g. 2, -3' : 'e.g. 2x^2 + 3x - 1 or 3/4')} aria-label="Math answer" value={v} onChange={(e) => setAns(e.target.value)} onKeyDown={enter} autoCapitalize="off" autoCorrect="off" />
          {tex && <div className="mt-2 text-sm text-mute">Preview: <RichText inline text={`$${tex}$`} /></div>}
          <p className="text-xs text-mute mt-1">Use ^ for powers, * or implicit multiplication, / for fractions, sqrt(x), pi, i for √−1.</p>
          {locked && !correct && <p className="text-sm mt-2">Answer: <span className="mono">{q.type === 'set' ? q.answers.join(', ') : q.answer}</span></p>}
        </div>
      );
    }
    case 'matrix': {
      const rows = q.answer.length, cols = q.answer[0].length;
      const m: any[][] = (ans as any[][]) ?? Array.from({ length: rows }, () => Array(cols).fill(NaN));
      return (
        <div className="inline-grid gap-2 p-3 rounded-2xl border border-line bg-bg/40" style={{ gridTemplateColumns: `repeat(${cols}, 4.5rem)` }}>
          {m.map((r, i) => r.map((v, j) => (
            <input key={`${i}-${j}`} disabled={locked} className="field !px-1 text-center" inputMode="decimal" aria-label={`row ${i + 1} col ${j + 1}`} value={Number.isNaN(v) ? '' : String(v)}
              onChange={(e) => { const n = m.map((x) => [...x]); n[i][j] = e.target.value === '' ? NaN : (e.target.value === '-' ? NaN : Number(e.target.value)); setAns(n); }} />
          )))}
        </div>
      );
    }
    case 'order': return <OrderAnswer q={q} setAns={setAns} locked={locked} showResult={!!result} />;
    case 'match': return <MatchAnswer q={q} ans={ans as number[] | undefined} setAns={setAns} locked={locked} showResult={!!result} />;
    case 'sort': return <SortAnswer q={q} ans={ans as number[] | undefined} setAns={setAns} locked={locked} showResult={!!result} />;
    case 'build': return <BuildAnswer q={q} ans={(ans as string[]) ?? []} setAns={setAns} locked={locked} showResult={!!result} />;
    case 'label': return <LabelAnswer q={q} ans={(ans as string[]) ?? []} setAns={setAns} locked={locked} showResult={!!result} />;
    case 'steps': return <StepsAnswer q={q} ans={(ans as (number | string)[]) ?? []} setAns={setAns} locked={locked} />;
    case 'predict':
      return <textarea className="field mono" rows={4} disabled={locked} placeholder="Type exactly what the program prints (one line per print)…" aria-label="Predicted output" value={(ans as string) ?? ''} onChange={(e) => setAns(e.target.value)} />;
    case 'code': return <CodeAnswer q={q} ans={(ans as string) ?? q.starter} setAns={setAns} locked={locked} />;
  }
}

function OrderAnswer({ q, setAns, locked, showResult }: { q: Extract<Question, { type: 'order' }>; setAns: (a: Answer) => void; locked: boolean; showResult: boolean }) {
  const [items, setItems] = useState<number[]>(() => shuffledOnce(q.items.length, q.id));
  useEffect(() => { setItems(shuffledOnce(q.items.length, q.id)); }, [q.id, q.items.length]);
  useEffect(() => { setAns(items); }, [items]); // eslint-disable-line
  const move = (i: number, d: number) => { const n = [...items]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; setItems(n); sfx.click(); };
  return (
    <div>
      <p className="text-xs text-mute mb-2">Drag the cards (or use the arrows) into the correct order, first → last.</p>
      <Reorder.Group axis="y" values={items} onReorder={locked ? () => {} : setItems} className="grid gap-2">
        {items.map((it, i) => (
          <Reorder.Item key={it} value={it} drag={locked ? false : 'y'} className={`opt flex items-center gap-3 cursor-grab ${showResult && locked ? (it === i ? 'right' : 'wrong') : ''}`}>
            <span className="chip">{i + 1}</span><span className="flex-1"><RichText inline text={q.items[it]} /></span>
            {!locked && <span className="flex gap-1"><button aria-label="move up" className="chip" onClick={() => move(i, -1)}>▲</button><button aria-label="move down" className="chip" onClick={() => move(i, 1)}>▼</button></span>}
          </Reorder.Item>
        ))}
      </Reorder.Group>
    </div>
  );
}

function MatchAnswer({ q, ans, setAns, locked, showResult }: { q: Extract<Question, { type: 'match' }>; ans?: number[]; setAns: (a: Answer) => void; locked: boolean; showResult: boolean }) {
  const n = q.pairs.length;
  const right = useMemo(() => shuffledOnce(n, q.id + 'm'), [q.id, n]);
  const [pick, setPick] = useState<number | null>(null);
  const cur = ans ?? Array(n).fill(-1);
  const used = new Set(cur.filter((x) => x >= 0));
  const hues = ['var(--phy)', 'var(--mat)', 'var(--cs)', 'var(--brand)', 'var(--gold)', 'var(--bad)', 'var(--good)', '200 200 200'];
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-2">
      <div className="grid gap-2">{q.pairs.map((p, i) => (
        <button key={i} disabled={locked} onClick={() => { setPick(i); sfx.click(); if (cur[i] >= 0) { const c = [...cur]; c[i] = -1; setAns(c); } }}
          className={`opt ${pick === i ? 'sel' : ''} ${showResult && locked ? (cur[i] === i ? 'right' : 'wrong') : ''}`} style={cur[i] >= 0 ? { borderColor: `rgb(${hues[i % 8]})` } : undefined}><RichText inline text={p[0]} /></button>))}</div>
      <div className="grid gap-2">{right.map((ri) => {
        const owner = cur.findIndex((x) => x === ri);
        return <button key={ri} disabled={locked || used.has(ri)} onClick={() => { if (pick === null) return; const c = [...cur]; c[pick] = ri; setAns(c); setPick(null); sfx.click(); }}
          className="opt" style={owner >= 0 ? { borderColor: `rgb(${hues[owner % 8]})`, background: `rgb(${hues[owner % 8]} / .15)` } : undefined}><RichText inline text={q.pairs[ri][1]} /></button>;
      })}</div>
      <p className="col-span-2 text-xs text-mute">Tap a card on the left, then its partner on the right.</p>
    </div>
  );
}

function SortAnswer({ q, ans, setAns, locked, showResult }: { q: Extract<Question, { type: 'sort' }>; ans?: number[]; setAns: (a: Answer) => void; locked: boolean; showResult: boolean }) {
  const n = q.items.length;
  const cur = ans ?? Array(n).fill(-1);
  const [pick, setPick] = useState<number | null>(null);
  const order = useMemo(() => shuffledOnce(n, q.id + 's'), [q.id, n]);
  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-3 min-h-[2.5rem]">
        {order.filter((i) => cur[i] < 0).map((i) => <button key={i} disabled={locked} onClick={() => { setPick(i); sfx.click(); }} className={`chip !text-sm !px-3 !py-1.5 ${pick === i ? '!border-[rgb(var(--brand))] bg-brand/30' : ''}`}><RichText inline text={q.items[i].t} /></button>)}
        {order.every((i) => cur[i] >= 0) && <span className="text-xs text-mute">All sorted — check your answer.</span>}
      </div>
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${Math.min(q.bins.length, 3)}, minmax(0, 1fr))` }}>
        {q.bins.map((b, bi) => (
          <button key={bi} disabled={locked || pick === null} onClick={() => { if (pick === null) return; const c = [...cur]; c[pick] = bi; setAns(c); setPick(null); sfx.click(); }} className="rounded-2xl border-2 border-dashed border-line p-3 min-h-[7rem] text-left hover:border-[rgb(var(--brand))] bg-panel2/30">
            <div className="font-bold text-sm mb-2"><RichText inline text={b} /></div>
            <div className="flex flex-wrap gap-1.5">{q.items.map((it, i) => cur[i] === bi && (
              <span key={i} onClick={(e) => { if (locked) return; e.stopPropagation(); const c = [...cur]; c[i] = -1; setAns(c); }} className={`chip cursor-pointer ${showResult && locked ? (it.bin === bi ? '!border-good' : '!border-bad') : ''}`}><RichText inline text={it.t} /></span>))}</div>
          </button>
        ))}
      </div>
      <p className="text-xs text-mute mt-2">Tap a card, then tap the group it belongs to. Tap a placed card to take it back.</p>
    </div>
  );
}

function BuildAnswer({ q, ans, setAns, locked, showResult }: { q: Extract<Question, { type: 'build' }>; ans: string[]; setAns: (a: Answer) => void; locked: boolean; showResult: boolean }) {
  const bank = useMemo(() => makeRng(hashString(q.id)).shuffle([...q.tokens, ...(q.extra ?? [])]), [q]);
  const usedCount = (t: string) => ans.filter((x) => x === t).length;
  const totalCount = (t: string) => bank.filter((x) => x === t).length;
  const ok = showResult && locked && q.answer.some((a) => a.join('|') === ans.join('|'));
  return (
    <div>
      <div className={`min-h-[4rem] rounded-2xl border-2 border-dashed px-4 py-3 flex flex-wrap items-center gap-1 text-xl ${showResult && locked ? (ok ? 'border-good' : 'border-bad') : 'border-line'}`} aria-label="Your formula">
        {ans.length === 0 ? <span className="text-sm text-mute">Tap the pieces below to build the formula…</span> : ans.map((t, i) => <button key={i} disabled={locked} onClick={() => setAns(ans.filter((_, j) => j !== i))} className="px-1.5 py-0.5 rounded-lg hover:bg-bad/20" aria-label={`remove ${t}`}><RichText inline text={`$${t}$`} /></button>)}
      </div>
      <div className="flex flex-wrap gap-2 mt-3">
        {bank.map((t, i) => (bank.indexOf(t) === i) && <button key={i} disabled={locked || usedCount(t) >= totalCount(t)} onClick={() => { setAns([...ans, t]); sfx.click(); }} className="opt !w-auto !py-2 !px-3 text-lg text-center"><RichText inline text={`$${t}$`} /></button>)}
        {!locked && ans.length > 0 && <button className="chip" onClick={() => setAns([])}>⟲ clear</button>}
      </div>
      {locked && !ok && <p className="text-sm mt-2">Correct: <RichText inline text={`$${q.answer[0].join(' ')}$`} /></p>}
    </div>
  );
}

function LabelAnswer({ q, ans, setAns, locked, showResult }: { q: Extract<Question, { type: 'label' }>; ans: string[]; setAns: (a: Answer) => void; locked: boolean; showResult: boolean }) {
  return (
    <div className="grid md:grid-cols-2 gap-4 items-start">
      <div className="rounded-xl border border-line bg-bg/40 p-2 [&_svg]:w-full [&_svg]:h-auto" dangerouslySetInnerHTML={{ __html: q.svg }} />
      <div className="grid gap-2">{q.pins.map((p, i) => (
        <label key={p.id} className="flex items-center gap-2"><span className="chip !bg-brand/30 w-8 justify-center">{p.id}</span>
          <select disabled={locked} className={`field ${showResult && locked ? (ans[i] === p.correct ? '!border-good' : '!border-bad') : ''}`} value={ans[i] ?? ''} onChange={(e) => { const n = [...ans]; for (let k = 0; k < q.pins.length; k++) n[k] = n[k] ?? ''; n[i] = e.target.value; setAns(n); }}>
            <option value="">Choose label…</option>{q.options.map((o) => <option key={o}>{o}</option>)}
          </select></label>))}</div>
    </div>
  );
}

function StepsAnswer({ q, ans, setAns, locked }: { q: Extract<Question, { type: 'steps' }>; ans: (number | string)[]; setAns: (a: Answer) => void; locked: boolean }) {
  const [open, setOpen] = useState(0);
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  useEffect(() => { setOpen(0); setChecked({}); }, [q.id]);
  const set = (i: number, v: number | string) => { const n = [...ans]; n[i] = v; setAns(n as Answer); };
  return (
    <ol className="grid gap-3">
      {q.steps.map((s, i) => {
        const active = i <= open || locked;
        const val = ans[i];
        const ok = val !== undefined && val !== '' && checkStep(s, val);
        return (
          <li key={i} className={`rounded-2xl border-2 p-3 ${!active ? 'opacity-40 pointer-events-none border-line' : checked[i] ? (ok ? 'border-good/60 bg-good/5' : 'border-bad/50 bg-bad/5') : 'border-line bg-panel2/30'}`}>
            <div className="text-xs font-bold text-mute mb-1">STEP {i + 1} · {s.title}</div>
            <RichText text={s.prompt} className="font-semibold" />
            {s.kind === 'choice' ? (
              <div className="grid gap-2 mt-2">{s.options!.map((o, k) => <button key={k} disabled={locked || checked[i]} className={`opt ${val === k ? 'sel' : ''} ${checked[i] ? (k === s.answer ? 'right' : val === k ? 'wrong' : '') : ''}`} onClick={() => set(i, k)}><RichText inline text={o} /></button>)}</div>
            ) : (
              <div className="flex items-center gap-2 mt-2 max-w-sm"><input className="field" inputMode="decimal" disabled={locked || checked[i]} value={String(val ?? '')} onChange={(e) => set(i, e.target.value)} aria-label={`step ${i + 1} answer`} />{s.unit && <span className="chip">{s.unit}</span>}</div>
            )}
            {!locked && !checked[i] && <button className="btn btn-ghost mt-2 !py-1.5" disabled={val === undefined || val === ''} onClick={() => { setChecked({ ...checked, [i]: true }); (checkStep(s, val as any) ? sfx.correct : sfx.wrong)(); setOpen(Math.max(open, i + 1)); }}>Check step</button>}
            {checked[i] && <RichText text={(ok ? '✅ ' : `❌ (answer: ${s.kind === 'choice' ? '' : Number(s.answer.toPrecision(4))}) `) + s.explain} className="text-sm mt-2" />}
          </li>
        );
      })}
    </ol>
  );
}

function CodeAnswer({ q, ans, setAns, locked }: { q: Extract<Question, { type: 'code' }>; ans: string; setAns: (a: Answer) => void; locked: boolean }) {
  const [out, setOut] = useState<string>('');
  useEffect(() => { setAns(q.starter); setOut(''); }, [q.id]); // eslint-disable-line
  const run = () => { const r = runCodeTests(q, ans); setOut(r.message + `\n(${r.passed}/${r.total} tests passed)`); };
  return (
    <div>
      <CodeEditor value={ans} onChange={setAns} readOnly={locked} rows={8} />
      <div className="flex gap-2 mt-2 items-center"><button className="btn btn-ghost" onClick={run} disabled={locked}>▶ Run tests</button><span className="text-xs text-mute">Runs safely in a sandboxed Python interpreter in your browser.</span></div>
      {out && <pre className="mono text-sm mt-2 p-3 rounded-xl bg-bg/70 border border-line whitespace-pre-wrap">{out}</pre>}
      <details className="mt-2 text-xs text-mute"><summary>Test cases</summary><ul className="mt-1">{q.tests.map((t, i) => <li key={i} className="mono">{t.call ?? (t.input ? `input: ${t.input.join(' , ')}` : 'run')} → {t.expected.replace(/\n/g, ' ⏎ ')}</li>)}</ul></details>
    </div>
  );
}
