'use client';
import { useMemo, useState, type ReactNode } from 'react';
import { CodeEditor } from '@/components/CodeEditor';
import { runPython } from '@/engine/pyinterp';
import { RichText } from '@/components/RichText';
import { Mission, Panel, Readout, SimFrame, Slider, Toggle, fmt, useSim } from './kit';
import { sfx } from '@/lib/sound';

type Sim = () => ReactNode;
export const CS_SIMS: Record<string, Sim> = {};
const SVG = 'w-full rounded-xl bg-bg/50 border border-line';
const col = { cs: 'rgb(var(--cs))', brand: 'rgb(var(--brand))', gold: 'rgb(var(--gold))', mute: 'rgb(var(--mute))', bad: 'rgb(var(--bad))', good: 'rgb(var(--good))' };

/* ───────── Logic gates ───────── */
const GATES: Record<string, (a: number, b: number) => number> = {
  AND: (a, b) => a & b, OR: (a, b) => a | b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), XOR: (a, b) => a ^ b, XNOR: (a, b) => 1 - (a ^ b),
};
CS_SIMS['logic-lab'] = function LogicLab() {
  const [g1, setG1] = useState('AND'), [g2, setG2] = useState('OR'), [A, setA] = useState(1), [B, setB] = useState(0), [C, setC] = useState(1);
  const inv = (x: number) => 1 - x;
  const mid = GATES[g1](A, B), out = GATES[g2](mid, C);
  const rows = [0, 1].flatMap((a) => [0, 1].flatMap((b) => [0, 1].map((c) => ({ a, b, c, q: GATES[g2](GATES[g1](a, b), c) }))));
  const sel = (v: string, set: (s: string) => void) => <select value={v} onChange={(e) => set(e.target.value)} className="rounded-lg bg-bg border border-line px-2 py-1 font-bold" aria-label="gate type">{Object.keys(GATES).map((k) => <option key={k}>{k}</option>)}</select>;
  const sw = (v: number, set: (n: number) => void, l: string) => <button className={`btn !py-1.5 ${v ? 'btn-primary' : 'btn-ghost'}`} onClick={() => { set(inv(v)); sfx.click(); }} aria-pressed={v === 1}>{l} = {v}</button>;
  return (
    <SimFrame side={<>
      <Panel title="Circuit:  Q = (A g1 B) g2 C"><div className="flex items-center gap-2 mb-2">g1 {sel(g1, setG1)}</div><div className="flex items-center gap-2 mb-3">g2 {sel(g2, setG2)}</div><div className="flex flex-wrap gap-2">{sw(A, setA, 'A')}{sw(B, setB, 'B')}{sw(C, setC, 'C')}</div></Panel>
      <Readout items={[{ k: `A ${g1} B`, v: String(mid) }, { k: 'Output Q', v: String(out), hot: true }]} />
      <Mission id="logic-xor" task="Make the circuit behave as **A XOR B** whatever C is: choose g1 = XOR and g2 = OR, and set **C = 0**. Then **A=1, B=0** must give Q = 1." check={() => { const ok = g1 === 'XOR' && g2 === 'OR' && C === 0 && A !== B && out === 1; return { ok, msg: ok ? 'XOR outputs 1 only when the inputs differ.' : `Now Q = ${out}. Use g1 = XOR, g2 = OR, C = 0 and A ≠ B.` }; }} />
    </>}>
      <svg viewBox="0 0 420 150" className={SVG}>
        <text x="8" y="40" fontWeight="800" fill={A ? col.good : col.mute}>A={A}</text><text x="8" y="100" fontWeight="800" fill={B ? col.good : col.mute}>B={B}</text><text x="8" y="140" fontWeight="800" fill={C ? col.good : col.mute}>C={C}</text>
        <rect x="70" y="40" width="80" height="70" rx="14" fill="rgb(var(--panel2))" stroke={col.cs} strokeWidth="3" /><text x="110" y="82" textAnchor="middle" fontWeight="900" fill={col.cs}>{g1}</text>
        <line x1="48" x2="70" y1="36" y2="55" stroke={A ? col.good : col.mute} strokeWidth="3" /><line x1="48" x2="70" y1="96" y2="95" stroke={B ? col.good : col.mute} strokeWidth="3" />
        <line x1="150" x2="200" y1="75" y2="75" stroke={mid ? col.good : col.mute} strokeWidth="3" />
        <rect x="200" y="40" width="80" height="70" rx="14" fill="rgb(var(--panel2))" stroke={col.brand} strokeWidth="3" /><text x="240" y="82" textAnchor="middle" fontWeight="900" fill={col.brand}>{g2}</text>
        <line x1="48" x2="200" y1="136" y2="100" stroke={C ? col.good : col.mute} strokeWidth="3" />
        <line x1="280" x2="340" y1="75" y2="75" stroke={out ? col.good : col.mute} strokeWidth="3" /><circle cx="355" cy="75" r="15" fill={out ? col.good : 'rgb(var(--panel2))'} stroke={col.mute} /><text x="355" y="80" textAnchor="middle" fontWeight="900">{out}</text>
      </svg>
      <table className="mono text-sm mt-3"><thead><tr className="text-mute"><th className="px-3">A</th><th className="px-3">B</th><th className="px-3">C</th><th className="px-3">Q</th></tr></thead><tbody>{rows.map((r, i) => <tr key={i} className={r.a === A && r.b === B && r.c === C ? 'bg-brand/20 font-black' : ''}><td className="px-3 text-center">{r.a}</td><td className="px-3 text-center">{r.b}</td><td className="px-3 text-center">{r.c}</td><td className="px-3 text-center">{r.q}</td></tr>)}</tbody></table>
    </SimFrame>
  );
};

/* ───────── Number systems ───────── */
CS_SIMS['number-lab'] = function NumberLab() {
  const [n, setN] = useState(45); const [bits, setBits] = useState(8);
  const toggle = (i: number) => setN((v) => v ^ (1 << i));
  const b = n.toString(2).padStart(bits, '0');
  const tc = n >= 1 << (bits - 1) ? n - (1 << bits) : n;
  return (
    <SimFrame side={<>
      <Panel title="Value"><Slider label="Decimal" value={n} set={(v) => setN(Math.min(v, (1 << bits) - 1))} min={0} max={(1 << bits) - 1} /><Toggle options={['4 bits', '8 bits']} value={bits === 4 ? 0 : 1} set={(i) => { const nb = i === 0 ? 4 : 8; setBits(nb); setN((v) => v & ((1 << nb) - 1)); }} /></Panel>
      <Readout items={[{ k: 'Binary', v: b, hot: true }, { k: 'Octal', v: n.toString(8) }, { k: 'Hex', v: n.toString(16).toUpperCase(), hot: true }, { k: "Two's complement", v: String(tc) }]} />
      <Mission id="num-flip" task="Flip the bit switches to make the **8-bit** number **10110101** (decimal 181)." check={() => { const ok = bits === 8 && n === 181; return { ok, msg: ok ? '128 + 32 + 16 + 4 + 1 = 181 ✓' : `Currently ${b} = ${n} (${bits}-bit).` }; }} />
    </>}>
      <div className="flex gap-1.5 flex-wrap justify-center my-4">{Array.from({ length: bits }, (_, k) => bits - 1 - k).map((i) => <button key={i} onClick={() => { toggle(i); sfx.click(); }} aria-pressed={((n >> i) & 1) === 1} className={`w-12 rounded-xl p-2 border-2 ${(n >> i) & 1 ? 'bg-cs/30 border-[rgb(var(--cs))]' : 'bg-panel2 border-line'}`}><div className="text-2xl font-black mono">{(n >> i) & 1}</div><div className="text-[10px] text-mute">{1 << i}</div></button>)}</div>
      <p className="text-sm text-center mono">{Array.from({ length: bits }, (_, k) => bits - 1 - k).filter((i) => (n >> i) & 1).map((i) => 1 << i).join(' + ') || '0'} = <b>{n}</b></p>
      <p className="text-xs text-mute mt-3">Tap a bit to flip it. Each position is a power of two. One hex digit = 4 bits; in two's complement the top bit has negative weight.</p>
    </SimFrame>
  );
};

/* ───────── Topology ───────── */
CS_SIMS['topology-lab'] = function TopologyLab() {
  const [t, setT] = useState(0); const [broken, setBroken] = useState<number | null>(null);
  const N = 6; const pts = Array.from({ length: N }, (_, i) => ({ x: 210 + 100 * Math.cos((i / N) * 2 * Math.PI - Math.PI / 2), y: 115 + 80 * Math.sin((i / N) * 2 * Math.PI - Math.PI / 2) }));
  const edges: [number, number][] = useMemo(() => {
    if (t === 0) return pts.slice(0, -1).map((_, i) => [i, i + 1] as [number, number]); // bus (chain)
    if (t === 1) return pts.map((_, i) => [i, -1] as [number, number]).filter((e) => e[0] < N); // star (hub = -1)
    if (t === 2) return pts.map((_, i) => [i, (i + 1) % N] as [number, number]);
    const e: [number, number][] = []; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) e.push([i, j]); return e;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t]);
  const pos = (i: number) => (i === -1 ? { x: 210, y: 115 } : pts[i]);
  const nodes = t === 1 ? [...pts.keys(), -1] : [...pts.keys()];
  const alive = edges.filter((_, i) => i !== broken);
  // connectivity by BFS from node 0
  const adj = new Map<number, number[]>(); nodes.forEach((n) => adj.set(n, []));
  alive.forEach(([a, b]) => { adj.get(a)!.push(b); adj.get(b)!.push(a); });
  const seen = new Set<number>([0]); const q = [0]; while (q.length) { const x = q.shift()!; adj.get(x)!.forEach((y) => { if (!seen.has(y)) { seen.add(y); q.push(y); } }); }
  const connected = seen.size === nodes.length;
  const names = ['Bus', 'Star', 'Ring', 'Full mesh'];
  return (
    <SimFrame side={<>
      <Panel title="Topology"><Toggle options={names} value={t} set={(i) => { setT(i); setBroken(null); }} /><p className="text-xs text-mute">Click a link in the diagram to cut it, then see if every device can still talk.</p><button className="btn btn-ghost !py-1.5 mt-2" onClick={() => setBroken(null)}>Repair</button></Panel>
      <Readout items={[{ k: 'Devices', v: String(N) }, { k: 'Links', v: String(edges.length), hot: true }, { k: 'Network status', v: broken === null ? 'healthy' : connected ? 'still connected' : 'SPLIT / FAILED', hot: true }, { k: 'Reachable', v: `${seen.size}/${nodes.length}` }]} />
      <Mission id="topo-reliable" task="Find a topology where **cutting any single link** still leaves every device connected (try Ring and Full mesh; compare with Bus and Star)." check={() => { const ok = (t === 2 || t === 3) && broken !== null && connected; return { ok, msg: ok ? `${names[t]} survives a single cut — it has redundancy. (More links = more cost.)` : 'Select Ring or Mesh, cut one link and make sure the status says still connected.' }; }} />
    </>}>
      <svg viewBox="0 0 420 230" className={SVG}>
        {edges.map(([a, b], i) => { const p = pos(a), r = pos(b); return <g key={i} onClick={() => { setBroken(i); sfx.wrong(); }} className="cursor-pointer"><line x1={p.x} y1={p.y} x2={r.x} y2={r.y} stroke="transparent" strokeWidth="14" /><line x1={p.x} y1={p.y} x2={r.x} y2={r.y} stroke={i === broken ? col.bad : col.cs} strokeWidth={i === broken ? 2 : 3} strokeDasharray={i === broken ? '4 5' : undefined} /></g>; })}
        {nodes.map((n) => { const p = pos(n); return <g key={n}><circle cx={p.x} cy={p.y} r={n === -1 ? 17 : 13} fill={seen.has(n) ? 'rgb(var(--panel2))' : col.bad} stroke={n === -1 ? col.gold : col.brand} strokeWidth="3" /><text x={p.x} y={p.y + 4} textAnchor="middle" fontSize="11" fontWeight="800">{n === -1 ? 'SW' : n + 1}</text></g>; })}
      </svg>
    </SimFrame>
  );
};

/* ───────── Cipher ───────── */
const shift = (s: string, k: number) => s.replace(/[A-Za-z]/g, (c) => { const b = c <= 'Z' ? 65 : 97; return String.fromCharCode(((c.charCodeAt(0) - b + k + 26 * 10) % 26) + b); });
CS_SIMS['cipher-lab'] = function CipherLab() {
  const [txt, setTxt] = useState('HELLO WORLD'); const [k, setK] = useState(3);
  const enc = shift(txt, k);
  const [guess, setGuess] = useState(0);
  const secret = useMemo(() => shift('MEET AT NOON', 7), []);
  return (
    <SimFrame side={<>
      <Panel title="Caesar cipher (symmetric)"><label className="block text-sm font-bold mb-1" htmlFor="ptxt">Plaintext</label><input id="ptxt" value={txt} onChange={(e) => setTxt(e.target.value.toUpperCase().slice(0, 40))} className="w-full rounded-xl bg-bg border border-line px-3 py-2 mono mb-2" /><Slider label="Shift key" value={k} set={setK} min={1} max={25} /></Panel>
      <Readout items={[{ k: 'Ciphertext', v: enc, hot: true }, { k: 'Possible keys', v: '25 (easy to brute force)' }]} />
      <Panel title="Crack it!"><p className="text-sm mb-2 mono">{secret}</p><Slider label="Try shift back by" value={guess} set={setGuess} min={0} max={25} /><p className="mono text-sm">{shift(secret, -guess)}</p></Panel>
      <Mission id="cipher-crack" task="Decrypt the secret message above by trying shifts until it reads as English." check={() => { const ok = shift(secret, -guess) === 'MEET AT NOON'; return { ok, msg: ok ? 'You brute-forced the key — only 25 possibilities, so Caesar is weak. Modern ciphers use huge keys.' : 'Keep sliding the shift until the words make sense.' }; }} />
    </>}>
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="rounded-xl bg-panel2 p-4"><div className="text-xs font-black text-mute">PLAINTEXT</div><div className="mono text-lg break-words">{txt}</div></div>
        <div className="rounded-xl bg-cs/10 border border-[rgb(var(--cs))] p-4"><div className="text-xs font-black text-mute">CIPHERTEXT (shift {k})</div><div className="mono text-lg break-words">{enc}</div></div>
      </div>
      <div className="mt-3 overflow-x-auto"><div className="mono text-xs min-w-[520px]"><div>{'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').join(' ')}</div><div className="text-cs">{shift('ABCDEFGHIJKLMNOPQRSTUVWXYZ', k).split('').join(' ')}</div></div></div>
      <div className="mt-4 grid sm:grid-cols-2 gap-3 text-sm"><div className="rounded-xl bg-panel2 p-3"><b>Symmetric</b>: one shared secret key encrypts and decrypts. Fast, but the key must be shared safely.</div><div className="rounded-xl bg-panel2 p-3"><b>Asymmetric</b>: a public key encrypts, only the private key decrypts. Solves key sharing; slower.</div></div>
    </SimFrame>
  );
};

/* ───────── Sorting visualizer ───────── */
function sortSteps(kind: number, a0: number[]) {
  const a = [...a0]; const frames: { arr: number[]; hi: number[]; cmp: number; swp: number; note: string }[] = []; let cmp = 0, swp = 0;
  const push = (hi: number[], note: string) => frames.push({ arr: [...a], hi, cmp, swp, note });
  push([], 'start');
  if (kind === 0) { for (let i = 0; i < a.length - 1; i++) for (let j = 0; j < a.length - 1 - i; j++) { cmp++; if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; swp++; push([j, j + 1], `swap ${a[j + 1]} and ${a[j]}`); } else push([j, j + 1], 'in order'); } }
  else if (kind === 1) { for (let i = 0; i < a.length - 1; i++) { let m = i; for (let j = i + 1; j < a.length; j++) { cmp++; if (a[j] < a[m]) m = j; } if (m !== i) { [a[i], a[m]] = [a[m], a[i]]; swp++; } push([i, m], `place ${a[i]} at index ${i}`); } }
  else { for (let i = 1; i < a.length; i++) { const key = a[i]; let j = i - 1; while (j >= 0) { cmp++; if (a[j] > key) { a[j + 1] = a[j]; swp++; j--; } else break; } a[j + 1] = key; push([j + 1], `insert ${key}`); } }
  frames.push({ arr: [...a], hi: [], cmp, swp, note: 'sorted!' });
  return frames;
}
CS_SIMS['sort-viz'] = function SortViz() {
  const [kind, setKind] = useState(0); const [seed, setSeed] = useState(1); const [step, setStep] = useState(0);
  const data = useMemo(() => { let s = seed * 9301 + 49297; return Array.from({ length: 8 }, () => { s = (s * 9301 + 49297) % 233280; return 1 + Math.floor((s / 233280) * 9); }); }, [seed]);
  const frames = useMemo(() => sortSteps(kind, data), [kind, data]);
  const f = frames[Math.min(step, frames.length - 1)]; const { touch } = useSim();
  return (
    <SimFrame side={<>
      <Panel title="Algorithm"><Toggle options={['Bubble', 'Selection', 'Insertion']} value={kind} set={(i) => { setKind(i); setStep(0); }} />
        <div className="flex gap-2 flex-wrap"><button className="btn btn-primary !py-1.5" onClick={() => { setStep((s) => Math.min(s + 1, frames.length - 1)); touch(); }}>Step ▶</button><button className="btn btn-ghost !py-1.5" onClick={() => setStep(frames.length - 1)}>Finish</button><button className="btn btn-ghost !py-1.5" onClick={() => { setSeed((s) => s + 1); setStep(0); }}>New list</button></div></Panel>
      <Readout items={[{ k: 'Step', v: `${Math.min(step, frames.length - 1)} / ${frames.length - 1}` }, { k: 'Comparisons', v: String(f.cmp), hot: true }, { k: 'Swaps/moves', v: String(f.swp), hot: true }, { k: 'Last action', v: f.note }]} />
      <Mission id="sort-compare" task="Run **bubble sort** to the end on a list and note the number of comparisons; then run **insertion sort** on the same list. Which uses fewer? Press check once both have been finished." check={() => { const b = sortSteps(0, data).at(-1)!, i = sortSteps(2, data).at(-1)!; const done = step >= frames.length - 1; return { ok: done, msg: done ? `On this list bubble sort made ${b.cmp} comparisons, insertion sort ${i.cmp}. Insertion sort adapts to nearly-sorted data.` : 'Press Finish to complete the sort first.' }; }} />
    </>}>
      <svg viewBox="0 0 400 200" className={SVG}>{f.arr.map((v, i) => <g key={i}><rect x={20 + i * 46} y={180 - v * 16} width="36" height={v * 16} rx="5" fill={f.hi.includes(i) ? col.gold : col.cs} opacity={f.note === 'sorted!' ? 1 : 0.85} /><text x={38 + i * 46} y={175 - v * 16} textAnchor="middle" fontWeight="800" fontSize="13" fill="currentColor">{v}</text></g>)}</svg>
      <p className="text-xs text-mute mt-2">Original list: {data.join(', ')}</p>
    </SimFrame>
  );
};

/* ───────── Search visualizer ───────── */
CS_SIMS['search-viz'] = function SearchViz() {
  const arr = useMemo(() => Array.from({ length: 16 }, (_, i) => 3 + i * 4), []);
  const [target, setTarget] = useState(35); const [mode, setMode] = useState(1);
  const lin: number[] = []; for (let i = 0; i < arr.length; i++) { lin.push(i); if (arr[i] === target) break; }
  const bin: number[] = []; { let lo = 0, hi = arr.length - 1; while (lo <= hi) { const m = (lo + hi) >> 1; bin.push(m); if (arr[m] === target) break; if (arr[m] < target) lo = m + 1; else hi = m - 1; } }
  const path = mode === 0 ? lin : bin; const [k, setK] = useState(0);
  return (
    <SimFrame side={<>
      <Panel title="Search"><Toggle options={['Linear', 'Binary']} value={mode} set={(i) => { setMode(i); setK(0); }} /><label className="text-sm font-bold">Target</label><select value={target} onChange={(e) => { setTarget(Number(e.target.value)); setK(0); }} className="w-full rounded-xl bg-bg border border-line px-3 py-2 mono mt-1 mb-2">{[...arr, 10, 42].map((v) => <option key={v}>{v}</option>)}</select><button className="btn btn-primary !py-1.5" onClick={() => setK((x) => Math.min(x + 1, path.length))}>Next comparison ▶</button></Panel>
      <Readout items={[{ k: 'Linear comparisons', v: String(lin.length) }, { k: 'Binary comparisons', v: String(bin.length), hot: true }, { k: 'Max binary for 16 items', v: '5' }]} />
      <Mission id="search-best" task="Pick a **target** for which binary search needs **at most 2 comparisons** but linear search needs **more than 10**." check={() => { const ok = bin.length <= 2 && lin.length > 10; return { ok, msg: ok ? 'Binary search halves the list each time — huge win for large data.' : `Binary: ${bin.length}, linear: ${lin.length}. Try a target near the middle-right of the list.` }; }} />
    </>}>
      <div className="flex flex-wrap gap-1.5 justify-center">{arr.map((v, i) => { const idx = path.indexOf(i); const seen = idx >= 0 && idx < k; const cur = idx === k - 1; return <div key={i} className={`w-12 h-12 rounded-xl grid place-items-center font-black mono border-2 ${v === target && seen ? 'bg-good/30 border-good' : cur ? 'bg-gold/30 border-gold' : seen ? 'bg-panel2 border-bad/50 opacity-60' : 'bg-panel2 border-line'}`}>{v}</div>; })}</div>
      <p className="text-sm text-center mt-3">{k === 0 ? 'Press Next comparison.' : `Comparison ${k}: index ${path[k - 1]} (value ${arr[path[k - 1]]}) ${arr[path[k - 1]] === target ? '= target — found!' : arr[path[k - 1]] < target ? '< target' : '> target'}`}</p>
    </SimFrame>
  );
};

/* ───────── Python code lab ───────── */
CS_SIMS['code-lab'] = function CodeLab() {
  const [src, setSrc] = useState('# Write Python here\nfor i in range(1, 6):\n    print(i, i * i)\n'); const [out, setOut] = useState(''); const [err, setErr] = useState(''); const [ran, setRan] = useState(false);
  const run = () => { const r = runPython(src, { inputs: [] }); setOut(r.output); setErr(r.error ?? ''); setRan(true); sfx.click(); };
  return (
    <SimFrame side={<>
      <Panel title="Samples">{[['Loop', 'for i in range(1, 6):\n    print(i, i * i)\n'], ['Function', 'def square(n):\n    return n * n\n\nprint(square(7))\n'], ['List', 'nums = [4, 8, 15, 16]\nprint(sum(nums) / len(nums))\n'], ['Odd/even', 'for n in range(1, 8):\n    if n % 2 == 0:\n        print(n, "even")\n    else:\n        print(n, "odd")\n']].map(([n, c]) => <button key={n} className="chip !py-1 mr-1.5 mb-1.5" onClick={() => { setSrc(c); setOut(''); setErr(''); }}>{n}</button>)}</Panel>
      <Mission id="code-sum" task="Write a program that prints the **sum of the numbers 1 to 10** (the output must be `55`), then press Run and Check." check={() => { const r = runPython(src, { inputs: [] }); const ok = !r.error && r.output.trim().split('\n').pop() === '55'; return { ok, msg: ok ? 'Correct — 55!' : r.error ? `Error: ${r.error}` : `Your last output line was "${r.output.trim().split('\n').pop() ?? ''}"; expected 55.` }; }} />
    </>}>
      <CodeEditor value={src} onChange={setSrc} rows={10} />
      <button className="btn btn-primary mt-3" onClick={run}>▶ Run</button>
      {ran && <pre className="mt-3 rounded-xl bg-bg border border-line p-3 mono text-sm whitespace-pre-wrap min-h-[60px]" aria-live="polite">{out}{err && <span className="text-bad">{`\n${err}`}</span>}</pre>}
      <p className="text-xs text-mute mt-2">Runs in a safe, sandboxed Python subset: no files, network or imports beyond math/turtle/random.</p>
    </SimFrame>
  );
};

/* ───────── Turtle ───────── */
CS_SIMS['turtle-lab'] = function TurtleLab() {
  const [src, setSrc] = useState('import turtle\nfor i in range(4):\n    turtle.forward(100)\n    turtle.left(90)\n'); const [segs, setSegs] = useState(() => runPython('import turtle\nfor i in range(4):\n    turtle.forward(100)\n    turtle.left(90)\n').turtle); const [err, setErr] = useState('');
  const run = () => { const r = runPython(src); setSegs(r.turtle); setErr(r.error ?? ''); sfx.click(); };
  const ex = [['Square', 'import turtle\nfor i in range(4):\n    turtle.forward(100)\n    turtle.left(90)\n'], ['Hexagon', 'import turtle\nfor i in range(6):\n    turtle.forward(70)\n    turtle.left(60)\n'], ['Star', 'import turtle\nfor i in range(5):\n    turtle.forward(120)\n    turtle.right(144)\n'], ['Spiral', 'import turtle\nfor i in range(40):\n    turtle.forward(i * 4)\n    turtle.left(91)\n']];
  const sides = segs.length;
  return (
    <SimFrame side={<>
      <Panel title="Examples">{ex.map(([n, c]) => <button key={n} className="chip !py-1 mr-1.5 mb-1.5" onClick={() => { setSrc(c); const r = runPython(c); setSegs(r.turtle); setErr(r.error ?? ''); }}>{n}</button>)}</Panel>
      <Readout items={[{ k: 'Segments drawn', v: String(sides), hot: true }]} />
      <Mission id="turtle-tri" task="Draw an **equilateral triangle**: 3 equal sides, turning **120°** each time. Run it, then check." check={() => { const ok = !err && segs.length === 3 && Math.abs(Math.hypot(segs[0].x2 - segs[0].x1, segs[0].y2 - segs[0].y1) - Math.hypot(segs[1].x2 - segs[1].x1, segs[1].y2 - segs[1].y1)) < 1 && Math.abs(Math.hypot(segs[2].x2 - segs[2].x1, segs[2].y2 - segs[2].y1) - Math.hypot(segs[0].x2 - segs[0].x1, segs[0].y2 - segs[0].y1)) < 1; return { ok, msg: ok ? 'Exterior angle 360/3 = 120° ✓' : `Drew ${segs.length} segments. Need exactly 3 equal ones.` }; }} />
    </>}>
      <CodeEditor value={src} onChange={setSrc} rows={6} /><button className="btn btn-primary mt-2" onClick={run}>▶ Draw</button>{err && <p className="text-bad text-sm mt-1">{err}</p>}
      <svg viewBox="-200 -150 400 300" className={`${SVG} mt-3`}>{segs.map((s, i) => <line key={i} x1={s.x1} y1={-s.y1} x2={s.x2} y2={-s.y2} stroke={s.color === 'black' ? col.cs : s.color} strokeWidth={Math.max(2, s.width)} strokeLinecap="round" />)}</svg>
    </SimFrame>
  );
};

/* ───────── Data lab ───────── */
CS_SIMS['stats-lab'] = function StatsLab() {
  const [txt, setTxt] = useState('12, 15, 15, 18, 20, 22, 95');
  const d = txt.split(/[ ,]+/).map(Number).filter((x) => txt.trim() !== '' && Number.isFinite(x));
  const s = [...d].sort((a, b) => a - b), n = d.length; const mean = n ? d.reduce((a, b) => a + b, 0) / n : 0;
  const med = n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0;
  const cnt = new Map<number, number>(); d.forEach((x) => cnt.set(x, (cnt.get(x) ?? 0) + 1)); const mx = Math.max(0, ...cnt.values()); const modes = [...cnt.entries()].filter(([, c]) => c === mx).map(([v]) => v);
  const sd = n ? Math.sqrt(d.reduce((a, b) => a + (b - mean) ** 2, 0) / n) : 0; const range = n ? s[n - 1] - s[0] : 0;
  const max = Math.max(1, ...s);
  return (
    <SimFrame side={<>
      <Panel title="Your data (numbers separated by commas)"><textarea value={txt} onChange={(e) => setTxt(e.target.value)} rows={3} className="w-full rounded-xl bg-bg border border-line px-3 py-2 mono" aria-label="data" /></Panel>
      <Readout items={[{ k: 'n', v: String(n) }, { k: 'Mean', v: fmt(mean), hot: true }, { k: 'Median', v: fmt(med), hot: true }, { k: 'Mode', v: mx > 1 ? modes.join(', ') : 'none' }, { k: 'Range', v: fmt(range) }, { k: 'Std deviation', v: fmt(sd) }]} />
      <Mission id="stats-outlier" task="Change the data so that the **mean is more than 10 above the median** (add an outlier!)." check={() => { const ok = n >= 4 && mean - med > 10; return { ok, msg: ok ? 'A single large outlier drags the mean upward but barely moves the median.' : `Mean − median = ${fmt(mean - med)}. Add a big value.` }; }} />
    </>}>
      <svg viewBox="0 0 400 200" className={SVG}>{s.map((v, i) => <g key={i}><rect x={20 + i * (360 / Math.max(n, 1))} y={170 - (v / max) * 150} width={Math.max(6, 360 / Math.max(n, 1) - 6)} height={(v / max) * 150} fill={col.cs} rx="3" /></g>)}
        {n > 0 && <><line x1="10" x2="390" y1={170 - (mean / max) * 150} y2={170 - (mean / max) * 150} stroke={col.gold} strokeDasharray="5 4" strokeWidth="2" /><text x="14" y={165 - (mean / max) * 150} fontSize="11" fill={col.gold}>mean</text>
          <line x1="10" x2="390" y1={170 - (med / max) * 150} y2={170 - (med / max) * 150} stroke={col.good} strokeDasharray="2 3" strokeWidth="2" /><text x="350" y={165 - (med / max) * 150} fontSize="11" fill={col.good}>median</text></>}</svg>
    </SimFrame>
  );
};

/* ───────── Blockchain ───────── */
function hash(s: string) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(16).padStart(8, '0'); }
CS_SIMS['blockchain-lab'] = function BlockchainLab() {
  const [data, setData] = useState(['Ali pays Sara 50', 'Sara pays Omar 20', 'Omar pays Hina 5', 'Hina pays Ali 10']);
  const [orig] = useState(() => { const o: string[] = []; let prev = '00000000'; ['Ali pays Sara 50', 'Sara pays Omar 20', 'Omar pays Hina 5', 'Hina pays Ali 10'].forEach((d) => { const h = hash(prev + d); o.push(h); prev = h; }); return o; });
  const hashes: string[] = []; let prev = '00000000'; data.forEach((d) => { const h = hash(prev + d); hashes.push(h); prev = h; });
  const firstBad = hashes.findIndex((h, i) => h !== orig[i]);
  return (
    <SimFrame side={<>
      <Readout items={[{ k: 'Chain status', v: firstBad === -1 ? 'valid ✓' : `broken from block ${firstBad + 1}`, hot: true }]} />
      <button className="btn btn-ghost" onClick={() => setData(['Ali pays Sara 50', 'Sara pays Omar 20', 'Omar pays Hina 5', 'Hina pays Ali 10'])}>Reset chain</button>
      <Mission id="bc-tamper" task="**Tamper** with block 2 (edit its text) and watch which blocks become invalid. Then check." check={() => { const ok = firstBad === 1; return { ok, msg: ok ? 'Blocks 2, 3 and 4 are now invalid: each stores the previous block\'s hash.' : 'Edit the data of block 2 only.' }; }} />
    </>}>
      <div className="grid gap-2">{data.map((d, i) => <div key={i} className={`rounded-xl border-2 p-3 ${firstBad !== -1 && i >= firstBad ? 'border-bad bg-bad/10' : 'border-[rgb(var(--cs))] bg-cs/10'}`}>
        <div className="flex items-center justify-between text-xs font-black text-mute"><span>BLOCK {i + 1}</span><span className="mono">prev: {i === 0 ? '00000000' : hashes[i - 1]}</span></div>
        <input value={d} onChange={(e) => setData((p) => p.map((x, j) => (j === i ? e.target.value : x)))} className="w-full rounded-lg bg-bg border border-line px-2 py-1 my-1" aria-label={`block ${i + 1} data`} />
        <div className="mono text-xs">hash: <b className={hashes[i] === orig[i] ? 'text-good' : 'text-bad'}>{hashes[i]}</b></div></div>)}</div>
    </SimFrame>
  );
};

/* ───────── Source detective ───────── */
const SOURCES = [
  { t: 'WHO fact sheet on measles vaccination (2024), author listed with references', ok: true, why: 'Authoritative organisation, dated, cites evidence.' },
  { t: 'Anonymous post: "SHOCKING!!! Doctors HATE this one trick" with no sources', ok: false, why: 'No author, sensational language, no evidence.' },
  { t: 'Peer-reviewed journal article on climate data, cited by 300 papers', ok: true, why: 'Reviewed by experts and widely cited.' },
  { t: 'Advert page claiming "100% proven" for a pill the site sells', ok: false, why: 'Conflict of interest: it wants to sell to you.' },
  { t: 'University encyclopaedia entry updated this year with references', ok: true, why: 'Expert source, current and referenced.' },
  { t: 'Forwarded message: "Share before it is deleted!" with no origin', ok: false, why: 'Emotional pressure, unknown origin.' },
];
CS_SIMS['source-sorter'] = function SourceSorter() {
  const [ans, setAns] = useState<Record<number, boolean>>({});
  const score = SOURCES.filter((s, i) => ans[i] === s.ok).length; const done = Object.keys(ans).length === SOURCES.length;
  return (
    <SimFrame side={<>
      <Readout items={[{ k: 'Correct', v: `${score}/${Object.keys(ans).length}`, hot: true }]} />
      <Mission id="src-all" task="Judge all six sources and get **at least 5 correct**." check={() => ({ ok: done && score >= 5, msg: done && score >= 5 ? 'Great source evaluation! Check authority, evidence, date and purpose.' : done ? `Only ${score}/6. Review the reasons shown.` : 'Judge all six sources first.' })} />
    </>}>
      <div className="grid gap-2">{SOURCES.map((s, i) => <div key={i} className="rounded-xl bg-panel2 p-3"><p className="text-sm font-semibold mb-2">{s.t}</p>
        {ans[i] === undefined ? <div className="flex gap-2"><button className="btn btn-ghost !py-1" onClick={() => setAns((a) => ({ ...a, [i]: true }))}>✅ Reliable</button><button className="btn btn-ghost !py-1" onClick={() => setAns((a) => ({ ...a, [i]: false }))}>🚩 Unreliable</button></div>
          : <p className={`text-sm font-bold ${ans[i] === s.ok ? 'text-good' : 'text-bad'}`}>{ans[i] === s.ok ? '✓ Correct. ' : '✗ Not quite. '}<span className="font-normal text-mute">{s.why}</span></p>}</div>)}</div>
      <button className="btn btn-ghost mt-3 !py-1.5" onClick={() => setAns({})}>Try again</button>
    </SimFrame>
  );
};

/* ───────── Chart chooser ───────── */
const SCEN = [
  { q: 'Compare the number of students in five different clubs', a: 0 }, { q: 'Show what share of the school budget goes to each department', a: 1 },
  { q: 'Show how daily temperature changed over a month', a: 2 }, { q: 'See whether study hours relate to exam marks for 30 students', a: 3 },
  { q: 'Show how many students scored in the bands 0–10, 10–20, 20–30…', a: 4 },
];
const CHARTS = ['Bar chart', 'Pie chart', 'Line graph', 'Scatter plot', 'Histogram'];
CS_SIMS['survey-lab'] = function SurveyLab() {
  const [i, setI] = useState(0); const [score, setScore] = useState(0); const [res, setRes] = useState<boolean | null>(null);
  const sc = SCEN[i];
  const pick = (k: number) => { const ok = k === sc.a; setRes(ok); if (ok) { setScore((s) => s + 1); sfx.correct(); } else sfx.wrong(); };
  return (
    <SimFrame side={<>
      <Readout items={[{ k: 'Score', v: `${score}/${SCEN.length}`, hot: true }, { k: 'Scenario', v: `${i + 1}/${SCEN.length}` }]} />
      <Mission id="survey-4" task="Choose the correct chart type for **at least 4** of the 5 scenarios." check={() => ({ ok: score >= 4, msg: score >= 4 ? 'Matching chart to question is a key data-literacy skill.' : `Score so far: ${score}. Keep going!` })} />
    </>}>
      <div className="rounded-xl bg-panel2 p-4 mb-3"><div className="text-xs font-black text-mute">RESEARCH QUESTION</div><RichText text={sc.q} className="text-lg font-bold" /></div>
      <div className="grid sm:grid-cols-2 gap-2">{CHARTS.map((c, k) => <button key={c} className="btn btn-ghost" onClick={() => pick(k)} disabled={res !== null}>{c}</button>)}</div>
      {res !== null && <div className="mt-3"><p className={`font-bold ${res ? 'text-good' : 'text-bad'}`}>{res ? '✅ Correct!' : `❌ Best choice: ${CHARTS[sc.a]}.`}</p><button className="btn btn-primary mt-2 !py-1.5" onClick={() => { setRes(null); setI((x) => (x + 1) % SCEN.length); }}>Next</button></div>}
    </SimFrame>
  );
};

/* ───────── MVP planner ───────── */
const FEATS = [
  { n: 'Search for tutors', cost: 3, val: 9 }, { n: 'Book a lesson', cost: 4, val: 10 }, { n: 'Online payment', cost: 5, val: 8 }, { n: 'Video call built in', cost: 8, val: 6 },
  { n: 'Dark mode', cost: 2, val: 2 }, { n: 'Student badges', cost: 3, val: 3 }, { n: 'Reviews and ratings', cost: 3, val: 6 }, { n: 'AI study planner', cost: 9, val: 4 },
];
CS_SIMS['proto-lab'] = function ProtoLab() {
  const BUDGET = 12; const [sel, setSel] = useState<Set<number>>(new Set());
  const cost = [...sel].reduce((a, i) => a + FEATS[i].cost, 0), val = [...sel].reduce((a, i) => a + FEATS[i].val, 0);
  const toggle = (i: number) => setSel((s) => { const n = new Set(s); n.has(i) ? n.delete(i) : n.add(i); return n; });
  return (
    <SimFrame side={<>
      <Readout items={[{ k: 'Dev weeks used', v: `${cost} / ${BUDGET}`, hot: cost > BUDGET }, { k: 'User value', v: String(val), hot: true }]} />
      <Mission id="mvp-plan" task={`Build an MVP for a **tutoring app** within the ${BUDGET}-week budget with **user value ≥ 25**. Keep the must-haves: *search*, *booking* and *reviews* are valuable; skip the nice-to-haves.`} check={() => { const ok = cost <= BUDGET && val >= 25 && sel.has(0) && sel.has(1); return { ok, msg: ok ? 'A focused MVP delivers the core value fast — then you iterate with real feedback.' : cost > BUDGET ? 'Over budget — drop a low-value feature.' : `Value ${val}. Include Search and Booking plus the best value-per-week features.` }; }} />
    </>}>
      <div className="grid sm:grid-cols-2 gap-2">{FEATS.map((f, i) => <button key={f.n} onClick={() => { toggle(i); sfx.click(); }} aria-pressed={sel.has(i)} className={`text-left rounded-xl border-2 p-3 ${sel.has(i) ? 'bg-cs/20 border-[rgb(var(--cs))]' : 'bg-panel2 border-line'}`}><div className="font-bold">{f.n}</div><div className="text-xs text-mute">cost {f.cost} wk · value {f.val} · {fmt(f.val / f.cost, 1)} value/wk</div></button>)}</div>
    </SimFrame>
  );
};
