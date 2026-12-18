'use client';
import { useMemo, useState } from 'react';
import { makeRng } from '@/engine/rng';
import { useGame } from '../core/GameShell';
import { Md, Sheet, starsFor } from '../core/gui';
import { bubbleSwaps, candidates, inversions, isSorted, maxProbes, swapAt } from './algo';

const HI = '#6ed68c', AMB = '#f0b44c', BAD = '#ee6a4a';

/* ===================================================== Sorting belt */
export function SortMission() {
  const g = useGame(); const sizes = [6, 8, 9]; const [ri, setRi] = useState(0);
  const sets = useMemo(() => { const r = makeRng(g.seed); return sizes.map((n) => { let a: number[]; do { a = r.shuffle(Array.from({ length: n }, (_, i) => (i + 1) * 7 + r.int(0, 5))); } while (isSorted(a) || inversions(a) < n); return a; }); }, [g.seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const start = sets[ri]; const [arr, setArr] = useState(start); const [swaps, setSwaps] = useState(0); const [extra, setExtra] = useState(0); const [flash, setFlash] = useState<number | null>(null);
  const par = inversions(start); const inv = inversions(arr); const done = isSorted(arr); const mx = Math.max(...start);
  const swap = (i: number) => { if (done) return; const before = inversions(arr); const n = swapAt(arr, i); const after = inversions(n); setArr(n); setSwaps((s) => s + 1); setFlash(i); if (after > before) setExtra((e) => e + 1); if (isSorted(n)) g.say(`Sorted with ${swaps + 1} swaps (optimum ${par}).`, 'good'); };
  const reset = () => { setArr(start); setSwaps(0); setExtra(0); setFlash(null); };
  const [excess, setExcess] = useState(0);
  const next = () => {
    const ex = excess + Math.max(0, swaps - par); setExcess(ex); g.tick('r' + (ri + 1)); g.log(`Belt ${ri + 1}: ${swaps} swaps (optimum ${par})`);
    if (ri < sizes.length - 1) { setRi(ri + 1); setArr(sets[ri + 1]); setSwaps(0); setExtra(0); setFlash(null); g.say(`Next belt: ${sizes[ri + 1]} crates.`); }
    else g.finish({ stars: starsFor(ex, 1, 6), discoveries: ['Sorting is rearranging items into order; with **adjacent swaps only**, each swap can fix **at most one** out-of-order pair.', 'The minimum number of swaps equals the number of **inversions** (out-of-order pairs) — bubble sort achieves exactly that.', 'An algorithm is a precise, repeatable procedure: compare neighbours, swap if out of order, repeat.'] });
  };
  return (
    <div className="h-full overflow-y-auto"><div className="grid xl:grid-cols-[minmax(0,1fr)_360px] gap-3 p-3 max-w-[1500px] mx-auto">
      <div className="tray p-3 min-w-0" data-testid="scene">
        <div className="tray-title mb-2">Conveyor {ri + 1} of {sizes.length} — sort the crates smallest → largest using only <b>adjacent swaps</b></div>
        <div className="relative mx-auto" style={{ height: 300, maxWidth: 900 }} data-testid="belt" data-values={arr.join(',')}>
          {arr.map((v, i) => { const w = 100 / arr.length; return (
            <div key={v} className="absolute bottom-8 flex flex-col items-center justify-end transition-all duration-200" style={{ left: `${i * w}%`, width: `${w}%` }}>
              <div className="rounded-sm border-2 border-black/40 grid place-items-center font-bold mono text-[#10161b]" style={{ width: '82%', height: 40 + (v / mx) * 170, background: flash === i || flash === i - 1 ? '#8fe0a8' : '#c9a24a' }}>{v}</div></div>); })}
          {arr.slice(0, -1).map((_, i) => <button key={i} className="gbtn !min-h-[30px] !px-0 absolute bottom-0 !text-xs" data-testid={`swap-${i}`} aria-label={`Swap positions ${i + 1} and ${i + 2}`} style={{ left: `${(i + 1) * (100 / arr.length) - 3.2}%`, width: '6.4%' }} onClick={() => swap(i)} disabled={done}>⇄</button>)}
          <div className="absolute inset-x-0 bottom-6 h-1.5 bg-[#394552]" />
        </div>
      </div>
      <div className="grid gap-3 content-start">
        <Sheet title="Instrument panel"><div className="grid grid-cols-2 gap-2 text-center">
          <div className="tray p-2"><div className="tray-title">swaps used</div><div className="mono text-2xl font-bold" data-testid="swaps">{swaps}</div></div>
          <div className="tray p-2"><div className="tray-title">out-of-order pairs</div><div className="mono text-2xl font-bold" style={{ color: inv === 0 ? HI : AMB }} data-testid="inversions">{inv}</div></div></div>
          <div className="text-sm mt-2 opacity-80"><Md>{'Watch the **out-of-order pairs** counter as you swap. Can a single swap ever remove more than one?'}</Md></div>
          <div className="flex gap-2 mt-2 flex-wrap"><button className="gbtn" onClick={reset} data-testid="belt-reset">Reset belt</button>
            {done && <button className="gbtn ok" onClick={next} data-testid="belt-next">{ri === sizes.length - 1 ? 'Finish mission' : 'Next conveyor →'}</button>}</div>
          {done && <p className="text-sm mt-2" data-testid="belt-result" style={{ color: swaps === par ? HI : AMB }}>{swaps === par ? `Perfect: ${swaps} swaps is the minimum.` : `${swaps} swaps; the minimum was ${par}.`} {extra > 0 ? `${extra} swap(s) made things worse.` : ''}</p>}
        </Sheet>
      </div>
    </div></div>
  );
}

/* ===================================================== Binary search */
export function SearchMission() {
  const g = useGame(); const sizes = [15, 31, 63]; const [ri, setRi] = useState(0);
  const mk = (n: number, salt: number) => { const r = makeRng(g.seed + salt * 977); const vals: number[] = []; let v = r.int(10, 40); for (let i = 0; i < n; i++) { v += r.int(3, 17); vals.push(v); } return { vals, target: vals[r.int(1, n - 2)] }; };
  const [salt, setSalt] = useState(0); const data = useMemo(() => mk(sizes[ri], salt + ri * 31), [ri, salt, g.seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [probed, setProbed] = useState<number[]>([]); const [found, setFound] = useState(false); const [fails, setFails] = useState(0);
  const budget = maxProbes(sizes[ri]); const left = budget - probed.length; const [lo, hi] = candidates(data.vals, probed, data.target);
  const probe = (i: number) => {
    if (found || probed.includes(i) || left <= 0) return; const np = [...probed, i]; setProbed(np);
    if (data.vals[i] === data.target) { setFound(true); g.say(`Found in ${np.length} probe${np.length > 1 ? 's' : ''} (limit ${budget}).`, 'good'); g.log(`Shelf ${ri + 1}: ${np.length}/${budget} probes`); }
    else if (np.length >= budget) { setFails((f) => f + 1); g.say(`Out of probes. Halve the remaining range every time: probe the middle of what is left.`, 'bad'); }
    else g.say(`${data.vals[i]} is ${data.vals[i] < data.target ? 'too small — the parcel is to the right.' : 'too large — the parcel is to the left.'}`);
  };
  const retry = () => { setProbed([]); setFound(false); setSalt((s) => s + 1); };
  const next = () => { g.tick('r' + (ri + 1)); if (ri < sizes.length - 1) { setRi(ri + 1); setProbed([]); setFound(false); g.say(`Bigger warehouse: ${sizes[ri + 1]} shelves.`); } else g.finish({ stars: starsFor(fails, 1, 3), discoveries: ['**Binary search** needs a **sorted** list: look at the middle, discard the half that cannot contain the target, repeat.', 'Each probe halves the search space, so $n$ items need at most $\\lfloor\\log_2 n\\rfloor + 1$ probes — 63 shelves in 6 looks.', 'A linear search could need all $n$ probes: the right algorithm changes the cost, not just the speed of the machine.'] }); };
  const out = probed.length >= budget && !found;
  return (
    <div className="h-full overflow-y-auto"><div className="grid xl:grid-cols-[minmax(0,1fr)_360px] gap-3 p-3 max-w-[1500px] mx-auto">
      <div className="tray p-3 min-w-0" data-testid="scene" data-target={data.target}>
        <div className="tray-title mb-2">Warehouse {ri + 1} of {sizes.length} — parcels are sorted by number. Find parcel <b className="mono text-base" style={{ color: 'rgb(var(--sig-cyan))' }} data-testid="target">#{data.target}</b></div>
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${Math.min(16, sizes[ri] > 31 ? 16 : sizes[ri] > 15 ? 16 : 15)}, minmax(0,1fr))` }}>
          {data.vals.map((v, i) => { const opened = probed.includes(i); const alive = i >= lo && i <= hi; const hit = opened && v === data.target; return (
            <button key={i} data-testid={`box-${i}`} data-value={opened ? v : ''} aria-label={`Shelf ${i + 1}${opened ? `, parcel ${v}` : ', closed'}`} onClick={() => probe(i)} disabled={found || out}
              className="rounded-md border-2 py-2 text-center mono text-sm font-bold transition-colors" style={{ borderColor: hit ? HI : opened ? AMB : alive ? '#59636e' : '#2a343c', background: hit ? 'rgba(110,214,140,.25)' : opened ? 'rgba(240,180,76,.18)' : alive ? '#1d2830' : '#141b20', color: alive || opened ? '#e8edf2' : '#46525d' }}>
              <div className="text-[10px] opacity-70">{i + 1}</div><div>{opened ? v : '▢'}</div></button>); })}
        </div>
        <div className="mt-3 text-sm mono" data-testid="range">{found ? 'parcel found' : lo > hi ? 'no shelf left — impossible!' : `shelves still possible: ${lo + 1} – ${hi + 1} (${hi - lo + 1} left)`}</div>
      </div>
      <div className="grid gap-3 content-start">
        <Sheet title="Probe budget"><div className="tray p-2 text-center"><div className="tray-title">probes left</div><div className="mono text-3xl font-bold" style={{ color: left <= 1 && !found ? BAD : AMB }} data-testid="probes-left">{left}</div></div>
          <div className="text-sm mt-2 opacity-80"><Md>{`Opening a shelf shows its number, so you learn whether the parcel is **left or right** of it. The foreman allows **${budget} probes** for ${sizes[ri]} shelves. Which shelf should you open first?`}</Md></div>
          <div className="flex gap-2 mt-2 flex-wrap">{out && <button className="gbtn warn" onClick={retry} data-testid="search-retry">Try a new parcel</button>}{found && <button className="gbtn ok" onClick={next} data-testid="search-next">{ri === sizes.length - 1 ? 'Finish mission' : 'Next warehouse →'}</button>}</div></Sheet>
      </div>
    </div></div>
  );
}
