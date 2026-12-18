'use client';
import { Cover } from '@/components/Covers';
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import Link from 'next/link';
import { evaluate } from 'mathjs';
import { useStore } from '@/store/useStore';
import { sfx } from '@/lib/sound';
import { RichText } from '@/components/RichText';
import type { Finish, GameDef, MissionDef } from './types';
import { Mentor } from './Mentor';
import { IcoCalc, IcoClose, IcoMute, IcoNotebook, IcoSound } from '@/components/Icons';

export interface GameApi {
  game: GameDef; mission: MissionDef;
  done: Record<string, boolean>;
  tick: (objId: string) => void;
  say: (text: string, tone?: 'info' | 'good' | 'bad') => void;
  log: (line: string) => void;
  finish: (f: Finish) => void;
  seed: number;
  attempt: number;
}
const Ctx = createContext<GameApi | null>(null);
export const useGame = () => { const c = useContext(Ctx); if (!c) throw new Error('useGame outside GameShell'); return c; };

/** The shared game frame: slim HUD, objective checklist, mentor line, field notebook, calculator, results. */
export function GameShell({ game, mission, nextHref, worldHref, children, onRestart }: {
  game: GameDef; mission: MissionDef; nextHref?: string; worldHref: string; children: React.ReactNode; onRestart: () => void;
}) {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [msg, setMsg] = useState<{ text: string; tone: 'info' | 'good' | 'bad'; k: number }>({ text: mission.brief, tone: 'info', k: 0 });
  const [notes, setNotes] = useState<string[]>([]);
  const [panel, setPanel] = useState<null | 'notebook' | 'calc'>(null);
  const [result, setResult] = useState<null | (Finish & { xpGained: number; firstTime: boolean })>(null);
  const [briefing, setBriefing] = useState(true);
  const sound = useStore((s) => s.settings.sound); const setSetting = useStore((s) => s.setSetting);
  const complete = useStore((s) => s.completeMission); const touchStreak = useStore((s) => s.touchStreak);
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9)); const [attempt, setAttempt] = useState(1);
  const key = `${game.id}:${mission.id}`;

  const say = useCallback((text: string, tone: 'info' | 'good' | 'bad' = 'info') => setMsg((m) => ({ text, tone, k: m.k + 1 })), []);
  const tick = useCallback((id: string) => setDone((d) => (d[id] ? d : (sfx.star(), { ...d, [id]: true }))), []);
  const log = useCallback((line: string) => setNotes((n) => [...n, line]), []);
  const finish = useCallback((f: Finish) => {
    touchStreak();
    const xp = f.xp ?? 40 + 15 * mission.objectives.length;
    const r = complete(key, f.stars, xp + f.stars * 10, f.score ?? 0);
    sfx.win(); setResult({ ...f, ...r });
  }, [complete, key, mission.objectives.length, touchStreak]);
  const api = useMemo<GameApi>(() => ({ game, mission, done, tick, say, log, finish, seed, attempt }), [game, mission, done, tick, say, log, finish, seed, attempt]);

  const restart = () => { setSeed(Math.floor(Math.random() * 1e9)); setAttempt((a) => a + 1); setDone({}); setNotes([]); setResult(null); setMsg({ text: mission.brief, tone: 'info', k: 0 }); onRestart(); };

  return (
    <Ctx.Provider value={api}>
      <div className="game-root" data-game={game.id} data-mission={mission.id}>
        <header className="hud-bar flex items-center gap-3 px-3 h-12 shrink-0">
          <Link href={worldHref} className="gbtn !min-h-[34px] !px-2.5" aria-label="Leave mission"><IcoClose size={16} /> <span className="hidden sm:inline">Leave</span></Link>
          <div className="min-w-0">
            <div className="tray-title truncate">{game.place} · {game.title}</div>
            <div className="font-bold text-sm leading-tight truncate">{mission.title}</div>
          </div>
          <ul className="hidden md:flex gap-1.5 ml-3 flex-wrap" aria-label="Objectives">
            {mission.objectives.map((o) => <li key={o.id} className={`obj-chip ${done[o.id] ? 'done' : ''}`} data-obj={o.id} data-done={!!done[o.id]}><span aria-hidden>{done[o.id] ? '✓' : '○'}</span>{o.text}</li>)}
          </ul>
          <div className="ml-auto flex gap-1.5">
            <button className={`gbtn !min-h-[34px] !px-2.5 ${panel === 'notebook' ? 'sel' : ''}`} onClick={() => setPanel(panel === 'notebook' ? null : 'notebook')} aria-label="Field notebook"><IcoNotebook size={17} /><span className="hidden sm:inline"> Notebook{notes.length ? ` (${notes.length})` : ''}</span></button>
            <button className={`gbtn !min-h-[34px] !px-2.5 ${panel === 'calc' ? 'sel' : ''}`} onClick={() => setPanel(panel === 'calc' ? null : 'calc')} aria-label="Calculator"><IcoCalc size={17} /><span className="hidden sm:inline"> Calculator</span></button>
            <button className="gbtn !min-h-[34px] !px-2.5" onClick={() => setSetting('sound', !sound)} aria-label={sound ? 'Mute sound' : 'Unmute sound'} aria-pressed={!sound}>{sound ? <IcoSound size={17} /> : <IcoMute size={17} />}</button>
          </div>
        </header>
        <ul className="md:hidden flex gap-1.5 px-3 py-1.5 overflow-x-auto shrink-0 hud-bar" aria-label="Objectives">
          {mission.objectives.map((o) => <li key={o.id} className={`obj-chip whitespace-nowrap ${done[o.id] ? 'done' : ''}`} data-obj={o.id} data-done={!!done[o.id]}>{done[o.id] ? '✓' : '○'} {o.text}</li>)}
        </ul>

        <div className="relative flex-1 min-h-0 flex">
          <main className="flex-1 min-w-0 min-h-0 relative" key={attempt}>{children}</main>
          {panel && (
            <aside className="w-[min(340px,92vw)] shrink-0 hud-bar !border-b-0 border-l border-[rgb(var(--rule)/.6)] p-3 overflow-y-auto absolute md:static right-0 inset-y-0 z-20" aria-label={panel === 'notebook' ? 'Field notebook' : 'Calculator'}>
              {panel === 'notebook' ? <Notebook notes={notes} /> : <Calc onSave={(l) => log(l)} />}
            </aside>
          )}
        </div>

        <footer className="hud-bar !border-b-0 border-t border-[rgb(var(--rule)/.6)] shrink-0 px-3 py-2 flex gap-3 items-start min-h-[64px]">
          <Mentor game={game} tone={msg.tone} />
          <div key={msg.k} className="flex-1 text-sm leading-snug pt-0.5 max-h-[4.5rem] overflow-y-auto" role="status" aria-live="polite" data-testid="mentor-msg">
            <div className={`tray-title ${msg.tone === 'good' ? '!text-[rgb(var(--sig-ok))]' : msg.tone === 'bad' ? '!text-[rgb(var(--sig-bad))]' : ''}`}>{game.mentor.name}</div>
            <RichText text={msg.text} className="rich" />
          </div>
        </footer>

        {briefing && (
          <div className="absolute inset-0 z-40 grid place-items-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-label="Mission briefing">
            <div className="tray max-w-lg w-full p-5 max-h-full overflow-auto">
              <div className={'banner -mx-5 -mt-5 mb-5 '+game.subject}>
                <div><small>Mission briefing · {game.place}</small>
                <h2 className="text-2xl font-black">{mission.title}</h2></div>
                <Cover id={game.subject}/>
              </div>
              <RichText text={mission.brief} className="rich text-[15px] mb-3" />
              <ul className="mb-4 grid gap-1">{mission.objectives.map((o) => <li key={o.id} className="text-sm flex gap-2"><span className="text-[rgb(var(--sig-cyan))]">▸</span>{o.text}</li>)}</ul>
              <div className="flex gap-2 justify-end"><button className="gbtn primary" autoFocus onClick={() => setBriefing(false)} data-testid="start-mission">Start mission</button></div>
            </div>
          </div>
        )}
        {result && (
          <div className="absolute inset-0 z-50 grid place-items-center bg-black/75 p-4" role="dialog" aria-modal="true" aria-label="Mission complete">
            <div className="tray max-w-lg w-full p-5" data-testid="mission-result">
              <div className="tray-title">Mission complete</div>
              <h2 className="text-2xl font-black mb-1">{mission.title}</h2>
              <div className="text-3xl my-2" aria-label={`${result.stars} of 3 stars`}>{[1, 2, 3].map((i) => <span key={i} style={{ color: i <= result.stars ? 'rgb(var(--brass))' : 'rgb(var(--rule))' }}>★</span>)}</div>
              <div className="text-sm mb-3"><span className="font-bold text-[rgb(var(--sig-ok))]">+{result.xpGained} XP</span>{!result.firstTime && <span className="text-[rgb(var(--steel))]"> · replay (only improvements pay out)</span>}</div>
              <div className="tray-title mb-1">What you discovered</div>
              <ul className="grid gap-1.5 mb-4">{result.discoveries.map((d, i) => <li key={i} className="text-sm paper px-3 py-1.5"><RichText inline text={d} /></li>)}</ul>
              <div className="flex gap-2 justify-end flex-wrap">
                <button className="gbtn" onClick={restart} data-testid="replay">Replay with new numbers</button>
                <Link className="gbtn" href={worldHref}>Back to map</Link>
                {nextHref && <Link className="gbtn primary" href={nextHref} data-testid="next-mission">Next mission →</Link>}
              </div>
            </div>
          </div>
        )}
      </div>
    </Ctx.Provider>
  );
}

function Notebook({ notes }: { notes: string[] }) {
  return (
    <div>
      <div className="tray-title mb-2">Field notebook</div>
      <div className="paper p-3 min-h-[140px] text-sm leading-relaxed">
        {notes.length === 0 ? <p className="opacity-60">Readings and calculations you log appear here. Use “Record” on instruments.</p> : <ol className="list-decimal ml-4 grid gap-1">{notes.map((n, i) => <li key={i}><RichText inline text={n} /></li>)}</ol>}
      </div>
    </div>
  );
}

function Calc({ onSave }: { onSave: (l: string) => void }) {
  const [expr, setExpr] = useState(''); const [hist, setHist] = useState<{ e: string; r: string }[]>([]);
  const run = () => {
    if (!expr.trim()) return;
    try {
      const v = evaluate(expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/π/g, 'pi').replace(/\^/g, '^'));
      const n = typeof v === 'number' ? v : Number(v?.toString?.() ?? NaN);
      const r = typeof v === 'number' ? (Math.abs(n) >= 1e6 || (Math.abs(n) < 1e-3 && n !== 0) ? n.toExponential(5) : String(Math.round(n * 1e9) / 1e9)) : String(v);
      setHist((h) => [{ e: expr, r }, ...h].slice(0, 8)); setExpr('');
    } catch { setHist((h) => [{ e: expr, r: '⚠ check the expression' }, ...h].slice(0, 8)); }
  };
  const keys = ['7', '8', '9', '/', '(', '4', '5', '6', '*', ')', '1', '2', '3', '-', '^', '0', '.', 'pi', '+', 'sqrt('];
  return (
    <div>
      <div className="tray-title mb-2">Scientific calculator</div>
      <input className="gfield mb-2" value={expr} onChange={(e) => setExpr(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && run()} placeholder="e.g. 4*12.3/(pi*2.1^2)" aria-label="Expression" data-testid="calc-input" />
      <div className="grid grid-cols-5 gap-1 mb-2">{keys.map((k) => <button key={k} className="gbtn !min-h-[34px] !px-1" onClick={() => setExpr((e) => e + k)}>{k}</button>)}</div>
      <div className="flex gap-1 mb-3"><button className="gbtn primary flex-1" onClick={run}>=</button><button className="gbtn" onClick={() => setExpr('')}>C</button></div>
      <ul className="grid gap-1">{hist.map((h, i) => <li key={i} className="flex justify-between gap-2 text-sm mono tray px-2 py-1"><span className="truncate opacity-70">{h.e}</span><button className="font-bold" title="Save to notebook" onClick={() => onSave(`${h.e} = ${h.r}`)}>{h.r}</button></li>)}</ul>
      {hist.length > 0 && <p className="text-[11px] text-[rgb(var(--steel))] mt-1">Tap a result to save it in your notebook.</p>}
    </div>
  );
}
