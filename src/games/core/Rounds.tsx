'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { makeRng } from '@/engine/rng';
import type { Rng } from '@/engine/types';
import { useGame } from './GameShell';
import { Md, Sheet, starsFor } from './gui';
import { useClock } from './sim';

export type ParamDef =
  | { id: string; label: string; min: number; max: number; step: number; unit: string; init: number; hidden?: boolean }
  | { id: string; label: string; options: { v: number; label: string }[]; init: number; hidden?: boolean };
export interface Eval { ok: boolean; msg: string; T: number; data?: unknown }
export type Phase = 'plan' | 'run' | 'done';
export interface SceneProps<R> { R: R; p: Record<string, number>; t: number; phase: Phase; res: Eval | null; /** lets an interactive scene change a parameter (e.g. click a switch) */ set?: (id: string, v: number) => void }

export interface RoundsCfg<R> {
  rounds: (rng: Rng) => R[];
  roundTitle?: (R: R, i: number) => string;
  params: (R: R) => ParamDef[];
  info: (R: R) => string;                       // markdown: the givens of this round
  evaluate: (R: R, p: Record<string, number>) => Eval;
  Scene: (props: SceneProps<R>) => ReactNode;
  readout?: (R: R, p: Record<string, number>) => string;
  extra?: (props: SceneProps<R>) => ReactNode;  // graphs etc. shown under the scene
  formulas?: string;
  discoveries: string[];
  runLabel?: string;
  /** objective ids ticked after each round; default r1.. */
  objectiveIds?: string[];
  tolerance?: string;
  /** extra tries allowed per round for full stars */
  freeTries?: number;
}

/** A reusable "predict → run → see the consequence" game loop with rounds. Every mission built on it supplies a model and a scene. */
export function RoundsMission<R>({ cfg }: { cfg: RoundsCfg<R> }) {
  const g = useGame();
  const rounds = useMemo(() => cfg.rounds(makeRng(g.seed)), [g.seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [ri, setRi] = useState(0); const R = rounds[ri];
  const defs = useMemo(() => cfg.params(R), [R]); // eslint-disable-line react-hooks/exhaustive-deps
  const initP = (ds: ParamDef[]) => Object.fromEntries(ds.map((d) => [d.id, d.init]));
  const [pRaw, setP] = useState<Record<string, number>>(() => initP(defs));
  const p = useMemo(() => ({ ...initP(defs), ...pRaw }), [defs, pRaw]); // defaults fill any param a new round adds before the reset effect runs
  const [phase, setPhase] = useState<Phase>('plan'); const [res, setRes] = useState<Eval | null>(null);
  const [tries, setTries] = useState(0); const [hist, setHist] = useState<{ n: number; round: number; p: string; ok: boolean; note: string }[]>([]); const [extraTries, setExtraTries] = useState(0); const [formula, setFormula] = useState(false);
  const ev = useMemo(() => cfg.evaluate(R, p), [R, p]); // eslint-disable-line react-hooks/exhaustive-deps
  const clock = useClock(phase === 'run', 1, ev.T);
  const t = clock.t; const doneRef = useRef(false);
  useEffect(() => { setP(initP(cfg.params(R))); setPhase('plan'); setRes(null); setTries(0); clock.reset(); doneRef.current = false; }, [ri]); // eslint-disable-line react-hooks/exhaustive-deps
  const finished = phase === 'run' && t >= ev.T - 1e-6;
  useEffect(() => {
    if (!finished || doneRef.current) return; doneRef.current = true; setPhase('done'); setRes(ev);
    g.say(ev.msg, ev.ok ? 'good' : 'bad'); g.log(`Round ${ri + 1}: ${Object.entries(p).map(([k, v]) => `${k}=${+v.toFixed(3)}`).join(', ')} → ${ev.ok ? 'success' : 'not yet'}`);
    if (!ev.ok) setExtraTries((n) => n + 1);
    setHist((h) => [{ n: (h[0]?.n ?? 0) + 1, round: ri + 1, p: Object.entries(p).filter(([k]) => !defs.find((d) => d.id === k)?.hidden).map(([k, v]) => { const d = defs.find((x) => x.id === k); const o = d && 'options' in d ? d.options.find((q) => q.v === v) : null; return o ? `${d!.label}: ${o.label}` : `${k} = ${+v.toFixed(3)}`; }).join(', ') || 'configured', ok: ev.ok, note: ev.msg.replace(/\$[^$]*\$/g, '').slice(0, 70) }, ...h].slice(0, 12));
  }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps
  const setParam = (id: string, v: number) => { setP((x) => ({ ...x, [id]: v })); if (phase === 'done') { setPhase('plan'); setRes(null); clock.reset(); doneRef.current = false; } };
  const run = () => { clock.reset(); doneRef.current = false; setPhase('run'); setRes(null); setTries((n) => n + 1); };
  const last = ri === rounds.length - 1; const ids = cfg.objectiveIds ?? rounds.map((_, i) => 'r' + (i + 1));
  const next = () => {
    g.tick(ids[ri]);
    if (!last) { setRi(ri + 1); g.say(`Round ${ri + 2}. ${cfg.roundTitle?.(rounds[ri + 1], ri + 1) ?? ''}`); }
    else g.finish({ stars: starsFor(Math.max(0, extraTries - (cfg.freeTries ?? 2) * rounds.length) , 0, 4), discoveries: cfg.discoveries });
  };
  const sp: SceneProps<R> = { R, p, t, phase, res, set: setParam };
  return (
    <div className="h-full overflow-y-auto">
      <div className="grid xl:grid-cols-[minmax(0,1fr)_360px] gap-3 p-3 max-w-[1500px] mx-auto">
        <div className="min-w-0 grid gap-3 content-start">
          <div className="tray overflow-hidden" data-testid="scene">{cfg.Scene(sp)}</div>
          {cfg.extra?.(sp)}
          {hist.length > 0 && <Sheet title={`Trial log · ${hist[0].n} run${hist[0].n > 1 ? 's' : ''}`}><ol className="text-sm mono grid gap-1" data-testid="trial-log">{hist.slice(0, 6).map((h) => <li key={h.n} className="flex gap-2 items-baseline"><span className="opacity-60 w-6 text-right shrink-0">#{h.n}</span><span className="shrink-0" style={{ color: h.ok ? 'rgb(var(--sig-ok))' : 'rgb(var(--sig-bad))' }} aria-label={h.ok ? 'success' : 'not yet'}>{h.ok ? '✓' : '✗'}</span><span className="min-w-0 truncate"><span className="opacity-60">R{h.round}</span> {h.p}</span></li>)}</ol></Sheet>}
        </div>
        <div className="grid gap-3 content-start min-w-0">
          <Sheet title={`Round ${ri + 1} of ${rounds.length}${cfg.roundTitle ? ' · ' + cfg.roundTitle(R, ri) : ''}`}><Md>{cfg.info(R)}</Md></Sheet>
          <Sheet title="Controls">
            {defs.filter((d) => !d.hidden).map((d) => 'options' in d ? (
              <div key={d.id} className="mb-2"><div className="tray-title mb-1">{d.label}</div><div className="flex gap-1.5 flex-wrap">{d.options.map((o) => <button key={o.v} className={`gbtn !min-h-[34px] !px-2.5 ${p[d.id] === o.v ? 'sel' : ''}`} disabled={phase === 'run'} onClick={() => setParam(d.id, o.v)} data-testid={`${d.id}-${o.v}`}>{o.label}</button>)}</div></div>
            ) : (
              <label key={d.id} className="block mb-2"><div className="flex justify-between text-sm"><span>{d.label}</span><span className="mono font-bold">{(p[d.id] ?? d.init).toFixed(d.step < 1 ? Math.min(3, Math.max(1, Math.ceil(-Math.log10(d.step)))) : 0)} {d.unit}</span></div>
                <input type="range" className="w-full" min={d.min} max={d.max} step={d.step} value={p[d.id] ?? d.init} disabled={phase === 'run'} onChange={(e) => setParam(d.id, Number(e.target.value))} data-testid={d.id} aria-label={d.label} /></label>
            ))}
            {cfg.readout && <div className="text-sm mono tray px-2 py-1.5 mb-2" data-testid="readout">{cfg.readout(R, p)}</div>}
            <div className="flex gap-2 flex-wrap">
              {!res?.ok && <button className="gbtn primary" onClick={run} disabled={phase === 'run'} data-testid="go">▶ {cfg.runLabel ?? 'Run'}</button>}
              {res?.ok && <button className="gbtn ok" onClick={next} data-testid="next-round">{last ? 'Finish mission' : 'Next round →'}</button>}
              {cfg.formulas && <button className={`gbtn ${formula ? 'sel' : ''}`} onClick={() => setFormula(!formula)} data-testid="formulas">Engineer’s formulas</button>}
            </div>
            <p className="text-xs mt-2 opacity-70">Trial runs are free — experiment. {cfg.tolerance ?? ''}</p>
          </Sheet>
          {formula && cfg.formulas && <Sheet title="Formulas"><Md>{cfg.formulas}</Md></Sheet>}
        </div>
      </div>
    </div>
  );
}
