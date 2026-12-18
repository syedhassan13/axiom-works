'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useGame } from '../core/GameShell';
import { Md, Sheet, starsFor } from '../core/gui';
import { LEVELS, countLines, parseGrid, simulate, solved, type Level, type SimResult } from './robot';

const CELL = 84;
function Board({ lvl, grid, res, k, label }: { lvl: Level; grid: string[]; res: SimResult | null; k: number; label: string }) {
  const M = useMemo(() => parseGrid(grid), [grid]); const cell = Math.min(CELL, Math.floor(700 / M.w), Math.floor(400 / M.h)); const W = M.w * cell, H = M.h * cell;
  const act = res ? res.acts[Math.min(k, res.acts.length - 1)] : { x: M.sx, y: M.sy, d: M.d, k: 'start' as const, coins: M.coins.size };
  const picked = new Set<string>(); if (res) res.acts.slice(0, Math.min(k, res.acts.length - 1) + 1).forEach((a) => a.k === 'pick' && picked.add(`${a.x},${a.y}`));
  const rot = act.d * 90; const crash = act.k === 'crash';
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block mx-auto" style={{ width: W, maxWidth: '100%' }} role="img" aria-label={label}>
      {Array.from({ length: M.h }, (_, y) => Array.from({ length: M.w }, (_, x) => { const wall = M.walls.has(`${x},${y}`); return <rect key={`${x}-${y}`} x={x * cell} y={y * cell} width={cell} height={cell} fill={wall ? '#1c2b26' : '#233630'} stroke={wall ? '#16221e' : '#2a403a'} />; }))}
      {[...M.coins].map((c) => { const [x, y] = c.split(',').map(Number); return !picked.has(c) && <g key={c}><circle cx={x * cell + cell / 2} cy={y * cell + cell / 2} r={cell * 0.2} fill="#f0b44c" stroke="#8a5f12" strokeWidth="2" /><text x={x * cell + cell / 2} y={y * cell + cell / 2 + 4} textAnchor="middle" fontSize={cell * 0.22} fill="#8a5f12" fontFamily="monospace">1</text></g>; })}
      <g transform={`translate(${M.gx * cell},${M.gy * cell})`}><line x1={cell * 0.3} y1={cell * 0.85} x2={cell * 0.3} y2={cell * 0.15} stroke="#cbd3da" strokeWidth="3" /><path d={`M${cell * 0.3} ${cell * 0.18} L${cell * 0.8} ${cell * 0.35} L${cell * 0.3} ${cell * 0.52} Z`} fill="#6ed68c" /></g>
      <g style={{ transform: `translate(${act.x * cell + cell / 2}px,${act.y * cell + cell / 2}px) rotate(${rot}deg)`, transition: 'transform .13s linear' }} data-testid="robot" data-x={act.x} data-y={act.y}>
        <rect x={-cell * 0.34} y={-cell * 0.28} width={cell * 0.68} height={cell * 0.56} rx={cell * 0.1} fill={crash ? '#ee6a4a' : '#4cc9e0'} stroke="#0d2a30" strokeWidth="2" />
        <rect x={-cell * 0.3} y={-cell * 0.4} width={cell * 0.18} height={cell * 0.12} fill="#222" /><rect x={-cell * 0.3} y={cell * 0.28} width={cell * 0.18} height={cell * 0.12} fill="#222" /><rect x={cell * 0.12} y={-cell * 0.4} width={cell * 0.18} height={cell * 0.12} fill="#222" /><rect x={cell * 0.12} y={cell * 0.28} width={cell * 0.18} height={cell * 0.12} fill="#222" />
        <circle cx={cell * 0.18} cy="0" r={cell * 0.1} fill="#0d2a30" /><path d={`M${cell * 0.34} 0 l${-cell * 0.08} ${-cell * 0.08} v${cell * 0.16} z`} fill="#fff" />
      </g>
    </svg>
  );
}

export function RobotMission({ levelIds }: { levelIds: string[] }) {
  const g = useGame(); const levels = useMemo(() => LEVELS.filter((l) => levelIds.includes(l.id)), [levelIds]);
  const [li, setLi] = useState(0); const lvl = levels[li]; const [codes, setCodes] = useState<Record<string, string>>(() => Object.fromEntries(levels.map((l) => [l.id, l.starter])));
  const code = codes[lvl.id]; const [res, setRes] = useState<{ vis: SimResult; hid: SimResult[]; ok: boolean; why: string } | null>(null);
  const [k, setK] = useState(0); const [playing, setPlaying] = useState(false); const [fails, setFails] = useState(0); const [hint, setHint] = useState(false); const [passed, setPassed] = useState(false);
  const lines = countLines(code); const over = lvl.maxLines != null && lines > lvl.maxLines; const taRef = useRef<HTMLTextAreaElement>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  useEffect(() => { setRes(null); setK(0); setPlaying(false); setHint(false); setPassed(false); }, [li]);
  const run = () => {
    if (timer.current) clearInterval(timer.current);
    const vis = simulate(code, lvl.grid); const hid = lvl.hidden.map((h) => simulate(code, h));
    let why = ''; let ok = solved(vis, lvl) && hid.every((h) => solved(h, lvl)) && !over;
    if (vis.error) why = vis.error; else if (!solved(vis, lvl)) why = vis.reached ? `The robot reached the flag but left ${vis.coinsLeft} coin(s) behind.` : 'The program ended before the robot reached the flag.';
    else if (over) why = `Your program is ${lines} lines but the memory chip holds only ${lvl.maxLines}. Use a loop.`;
    else { const bad = hid.findIndex((h) => !solved(h, lvl)); if (bad >= 0) why = `It works on this map — but on unseen map ${bad + 1} it ${hid[bad].error ? 'failed: ' + hid[bad].error : hid[bad].reached ? 'missed a coin' : 'did not reach the flag'}. Your program must work for any hallway, not just this one.`; }
    setRes({ vis, hid, ok, why }); setK(0); setPlaying(true); setPassed(false);
    let i = 0; timer.current = setInterval(() => {
      i++; setK(i);
      if (i >= vis.acts.length - 1) {
        if (timer.current) clearInterval(timer.current); setPlaying(false);
        if (ok) { setPassed(true); g.tick(lvl.id); g.say(`${lvl.title}: solved with ${lines} line${lines > 1 ? 's' : ''}${lvl.hidden.length ? ' — and it worked on ' + lvl.hidden.length + ' unseen maps' : ''}!`, 'good'); g.log(`${lvl.title}: ${lines} lines (par ${lvl.par})`); }
        else { setFails((n) => n + 1); g.say(why || 'Not quite — read the message and try again.', 'bad'); }
      }
    }, 140);
  };
  const next = () => { if (li < levels.length - 1) setLi(li + 1); else g.finish({ stars: starsFor(fails, 1, 4), discoveries: DISC[levelIds.join()] ?? DISC.basics }); };
  const last = li === levels.length - 1; const act = res?.vis.acts[Math.min(k, res.vis.acts.length - 1)];
  return (
    <div className="h-full overflow-y-auto">
      <div className="grid xl:grid-cols-[minmax(0,1fr)_minmax(380px,520px)] gap-3 p-3 max-w-[1500px] mx-auto">
        <div className="grid gap-3 content-start min-w-0">
          <div className="tray p-3" data-testid="scene"><Board lvl={lvl} grid={lvl.grid} res={res?.vis ?? null} k={k} label={`Robot grid, level ${li + 1}: ${lvl.title}`} />
            <div className="text-xs mono mt-2 text-center opacity-80" data-testid="robot-status">{act ? `robot at column ${act.x}, row ${act.y} · ${['east', 'south', 'west', 'north'][act.d]} · ${res!.vis.acts.length - 1} commands` : 'ready'}</div></div>
          {lvl.hidden.length > 0 && <div className="tray p-3"><div className="tray-title mb-2">Unseen test maps — your program runs on these too</div>
            <div className="flex gap-4 flex-wrap">{lvl.hidden.map((h, i) => <div key={i} className="text-center"><div className="w-[150px] border border-line rounded opacity-90"><Board lvl={lvl} grid={h} res={res?.hid[i] ?? null} k={res ? 999 : 0} label={`Unseen map ${i + 1}`} /></div>
              <div className="text-xs mt-1" data-testid={`hidden-${i}`}>{res ? (solved(res.hid[i], lvl) ? '✓ reached the flag' : '✗ failed') : 'not run yet'}</div></div>)}</div></div>}
        </div>
        <div className="grid gap-3 content-start min-w-0">
          <Sheet title={`Level ${li + 1} of ${levels.length} · ${lvl.title}`}><Md>{lvl.story}</Md>
            <div className="text-xs mt-2 opacity-80 flex flex-wrap gap-1 items-center">Commands: {lvl.allow.map((a) => <code key={a} className="mono bg-black/30 px-1 rounded">{a}</code>)}</div></Sheet>
          <div className="tray p-2"><div className="flex justify-between items-center px-1 pb-1"><span className="tray-title">program.py</span><span className={`text-xs mono ${over ? 'text-[rgb(var(--sig-bad))]' : ''}`} data-testid="line-count">{lines}{lvl.maxLines ? ` / ${lvl.maxLines}` : ''} lines</span></div>
            <textarea ref={taRef} data-testid="code" className="gfield mono w-full !text-[15px] leading-6" rows={11} spellCheck={false} autoCapitalize="off" value={code} aria-label="Python program"
              onChange={(e) => setCodes({ ...codes, [lvl.id]: e.target.value })}
              onKeyDown={(e) => { if (e.key === 'Tab') { e.preventDefault(); const t = e.currentTarget, s = t.selectionStart; const v = t.value.slice(0, s) + '    ' + t.value.slice(t.selectionEnd); setCodes({ ...codes, [lvl.id]: v }); requestAnimationFrame(() => t.setSelectionRange(s + 4, s + 4)); } }} />
            <div className="flex gap-2 flex-wrap mt-2">
              <button className="gbtn primary" onClick={run} disabled={playing} data-testid="run-code">▶ Run program</button>
              <button className="gbtn" onClick={() => { setCodes({ ...codes, [lvl.id]: lvl.starter }); setRes(null); setK(0); }} data-testid="reset-code">Reset</button>
              <button className={`gbtn ${hint ? 'sel' : ''}`} onClick={() => setHint(!hint)} data-testid="hint-code">Hint</button>
              {passed && <button className="gbtn ok" onClick={next} data-testid={last ? 'finish-level' : 'next-level'}>{last ? 'Finish mission' : 'Next level →'}</button>}
            </div></div>
          {hint && <Sheet title="Hint"><pre className="mono text-sm whitespace-pre-wrap">{lvl.hint}</pre></Sheet>}
          <div className="tray p-2 min-h-[64px]" aria-live="polite" data-testid="run-output"><div className="tray-title mb-1">Console</div>
            <div className="text-sm mono">{!res ? 'Write a program, then press Run.' : !playing && res.vis.error ? <span style={{ color: 'rgb(var(--sig-bad))' }}>{res.vis.error}</span> : !playing && res.ok ? <span style={{ color: 'rgb(var(--sig-ok))' }}>✓ Level solved — {res.vis.acts.length - 1} commands, {lines} lines (par {lvl.par}).</span> : !playing ? <span style={{ color: 'rgb(var(--sig-bad))' }}>{res.why}</span> : 'running…'}</div></div>
        </div>
      </div>
    </div>
  );
}
const DISC: Record<string, string[]> = {
  basics: ['A program is a sequence of instructions run **in order**; the computer does exactly what the code says.', 'A **for loop** repeats a block a fixed number of times — shorter code, fewer mistakes.', 'Break a task into straight runs and turns: **decomposition**.'],
  'l4,l5': ['**Sensors + while + if** let one program handle situations it has never seen — that is **generalisation**.', 'A **while** loop repeats until a condition becomes true; **if / elif / else** chooses between actions.', 'Always **test on unseen inputs**: a program that works on one example may only be memorising it.'],
};
