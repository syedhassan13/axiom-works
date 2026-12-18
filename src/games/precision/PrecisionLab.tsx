'use client';
import { useEffect, useMemo, useState } from 'react';
import { makeRng } from '@/engine/rng';
import { useGame } from '../core/GameShell';
import { Md, NumField, Sheet, near, num, starsFor, useWrong } from '../core/gui';
import { INST, MeasureStation, type Inst, type Logged } from './MeasureStation';
import type { Obj } from './Vernier';
import { Balance, PendulumRig } from './Instruments';
import * as M from './measure';
import { RichText } from '@/components/RichText';

const Page = ({ left, right }: { left: React.ReactNode; right: React.ReactNode }) => (
  <div className="h-full overflow-y-auto">
    <div className="grid xl:grid-cols-[minmax(0,1fr)_380px] gap-3 p-3 max-w-[1500px] mx-auto">
      <div className="tray bench-wood p-3 min-w-0">{left}</div>
      <div className="grid gap-3 content-start min-w-0">{right}</div>
    </div>
  </div>
);
const fmt = (x: number, dp: number) => x.toFixed(dp);

/* ===================================================================== 1. VERNIER */
function VernierMission() {
  const g = useGame(); const wrong = useWrong();
  const spec = useMemo(() => { const r = makeRng(g.seed); return { zero: r.pick([0.1, 0.2, 0.3, -0.1, -0.2]), d: r.float(9, 17, 2) }; }, [g.seed]);
  const [stage, setStage] = useState(0);
  const [lcTxt, setLcTxt] = useState(''); const [zTxt, setZTxt] = useState(''); const [hint, setHint] = useState(false);
  const [zMeasured, setZMeasured] = useState<number | null>(null); const [picked, setPicked] = useState(false);
  const [obs, setObs] = useState<number | null>(null); const [dTxt, setDTxt] = useState(''); const [uTxt, setUTxt] = useState(''); const [pTxt, setPTxt] = useState('');
  const ball: Obj = { kind: 'ball', mm: spec.d };
  const fail = (m: string) => { wrong.bump(); g.say(m, 'bad'); };

  const checkLC = () => {
    const v = num(lcTxt);
    if (near(v, 0.1, 0, 0.004)) { g.tick('lc'); g.say('Right: 1 main division (1 mm) − 1 vernier division (0.9 mm) = **0.1 mm**. Smaller least count, finer instrument. Now close the jaws and look at the zero marks.', 'good'); setStage(1); }
    else if (near(v, 0.9, 0, 0.01)) fail('0.9 mm is the length of one vernier division. The least count is the *difference* between one main-scale division and one vernier division.');
    else if (near(v, 1, 0, 0.01)) fail('1 mm is just the main-scale spacing. LC = 1 MSD − 1 VSD, where 10 VSD = 9 MSD.');
    else fail('Work it out: 10 vernier divisions fit exactly 9 mm, so one vernier division is 0.9 mm. LC = 1 mm − 0.9 mm.');
  };
  const onZero = (l: Logged) => {
    if (near(l.reading, spec.zero, 0, 0.001)) {
      setZMeasured(l.reading); g.tick('zero');
      g.say(l.reading === 0 ? 'No zero error — the instrument is true.' : l.reading > 0 ? `Closed jaws read **+${fmt(l.reading, 1)} mm**: positive zero error, so every reading is too big. Subtract it.` : `Closed jaws read **${fmt(l.reading, 1)} mm**: negative zero error — every reading is too small, so *add* ${fmt(-l.reading, 1)} mm.`, 'good'); setStage(2);
    }
  };
  const onMeasure = (l: Logged) => { setObs(l.reading); g.tick('measure'); g.say(`Observed ${fmt(l.reading, 1)} mm. This includes the zero error — the true diameter is observed − (zero error). Enter it with its uncertainty.`, 'good'); setStage(3); };
  const submit = () => {
    const d = num(dTxt), u = num(uTxt), p = num(pTxt); const dTrue = (obs ?? 0) - (zMeasured ?? 0);
    if (!near(d, dTrue, 0, 0.051)) return fail(`Check the correction: ${fmt(obs ?? 0, 1)} − (${fmt(zMeasured ?? 0, 1)}) = ?`);
    if (!near(u, 0.1, 0, 0.011)) return fail('For one reading the absolute uncertainty equals the least count of the instrument: Δd = 0.1 mm.');
    if (!near(p, (u / d) * 100, 0.06, 0.02)) return fail(`Percentage uncertainty = Δd / d × 100 = ${fmt(u, 1)} / ${fmt(d, 1)} × 100.`);
    g.tick('report');
    g.say(`Report accepted: d = ${fmt(d, 1)} ± ${fmt(u, 1)} mm (${fmt(p, 1)} %).`, 'good');
    g.log(`Ball bearing: d = ${fmt(d, 1)} ± ${fmt(u, 1)} mm (${fmt(p, 1)} %), zero error ${fmt(zMeasured ?? 0, 1)} mm`);
    setStage(4);
    g.finish({ stars: hint ? Math.min(2, starsFor(wrong.n)) as 1 | 2 | 3 : starsFor(wrong.n), discoveries: [
      'Least count = 1 MSD − 1 VSD = $1 - 0.9 = 0.1$ mm.',
      `Zero error was $${fmt(zMeasured ?? 0, 1)}$ mm, so true length = reading − zero error.`,
      `A single reading has absolute uncertainty = LC: $d = ${fmt(d, 1)} \\pm ${fmt(u, 1)}$ mm, i.e. ${fmt(p, 1)} % uncertainty.`] });
  };
  return (
    <Page
      left={<MeasureStation inst="vern10" object={stage >= 2 && picked ? ball : null} zeroError={spec.zero} hint={hint} zeroMode={stage === 1} bare={stage === 0 || stage === 3 || stage === 4} onLog={stage === 1 ? onZero : stage === 2 ? onMeasure : undefined} />}
      right={<>
        <Sheet title="1 · Least count">
          <p className="text-sm mb-2">On this caliper <b>10 vernier divisions</b> span exactly <b>9 main-scale divisions</b> (1 mm each). What is the least count?</p>
          <NumField label="Least count" unit="mm" value={lcTxt} set={setLcTxt} testid="lc-input" disabled={stage > 0} />
          {stage === 0 && <button className="gbtn primary mt-2" onClick={checkLC} data-testid="lc-check">Check</button>}
        </Sheet>
        {stage >= 1 && <Sheet title="2 · Zero error" tone={stage > 1 ? 'ok' : undefined}>
          <Md>{stage === 1 ? 'Press **Close jaws**, then read the scales as if measuring nothing. Where does the vernier zero sit relative to the main zero? Type that reading (negative if the vernier zero is left of the main zero).' : `Zero error: ${fmt(zMeasured ?? 0, 1)} mm ✓`}</Md>
          <RichText text={stage === 1 ? '' : ''} />
        </Sheet>}
        {stage >= 2 && <Sheet title="3 · Measure the bearing" tone={stage > 2 ? 'ok' : undefined}>
          {!picked ? <button className="gbtn primary" onClick={() => { setPicked(true); g.say('Slide the movable jaw until both jaws lightly grip the ball. Use the magnifier to find the vernier line that lines up with a main-scale line.', 'info'); }} data-testid="pickup">Pick up the ball bearing</button>
            : stage === 2 ? <Md>Close the jaws on the bearing, find the **coincident vernier line** with the magnifier, then log your reading.</Md> : <p className="text-sm">Observed reading: {fmt(obs ?? 0, 1)} mm ✓</p>}
          {stage === 2 && picked && <button className={`gbtn mt-2 ${hint ? 'sel' : ''}`} onClick={() => { setHint(true); g.say('Hint on: the matching vernier line is marked red. (Using it costs a star — you can still earn 2.)'); }} data-testid="hint">Show coincident line (hint)</button>}
        </Sheet>}
        {stage >= 3 && <Sheet title="4 · Lab report" tone={stage > 3 ? 'ok' : undefined}>
          <div className="grid gap-2">
            <NumField label="True diameter d (after correcting zero error)" unit="mm" value={dTxt} set={setDTxt} testid="d-input" disabled={stage > 3} />
            <NumField label="Absolute uncertainty Δd" unit="mm" value={uTxt} set={setUTxt} testid="u-input" disabled={stage > 3} />
            <NumField label="Percentage uncertainty (Δd/d × 100)" unit="%" value={pTxt} set={setPTxt} testid="p-input" disabled={stage > 3} />
            {stage === 3 && <button className="gbtn ok" onClick={submit} data-testid="submit-report">Submit report</button>}
          </div>
        </Sheet>}
      </>} />
  );
}

/* ===================================================================== 2. MICROMETER */
function MicrometerMission() {
  const g = useGame(); const wrong = useWrong();
  const spec = useMemo(() => {
    const r = makeRng(g.seed); const d0 = r.float(0.5, 0.9, 2);
    const dev = r.shuffle([-0.01, 0, 0.01]);
    return { zero: r.pick([0.02, 0.03, -0.02, -0.03, 0.01]), spots: dev.map((x) => +(d0 + x).toFixed(3)) };
  }, [g.seed]);
  const [stage, setStage] = useState(0); const [lcTxt, setLcTxt] = useState(''); const [zeroM, setZeroM] = useState(0);
  const [spot, setSpot] = useState(0); const [readings, setReadings] = useState<(number | null)[]>([null, null, null]);
  const [mTxt, setMTxt] = useState(''); const [uTxt, setUTxt] = useState(''); const [die, setDie] = useState<number | null>(null);
  const [outcome, setOutcome] = useState<null | 'jam' | 'snug' | 'loose'>(null); const [mean, setMean] = useState<M.Val | null>(null);
  const dies = [0.52, 0.56, 0.60, 0.64, 0.68, 0.72, 0.76, 0.80, 0.84, 0.88, 0.92, 0.96];
  const fail = (m: string) => { wrong.bump(); g.say(m, 'bad'); };
  const corrected = readings.map((r) => (r == null ? null : +(r - zeroM).toFixed(3)));
  const checkLC = () => {
    const v = num(lcTxt);
    if (near(v, 0.01, 0, 0.0004)) { g.tick('lc'); g.say('Yes: one turn advances the spindle 0.5 mm and the thimble has 50 divisions, so LC = 0.5 / 50 = **0.01 mm**. Close the spindle and read its zero error.', 'good'); setStage(1); }
    else if (near(v, 0.5, 0, 0.01)) fail('0.5 mm is the *pitch* (advance per turn). Divide it by the number of thimble divisions.');
    else if (near(v, 0.02, 0, 0.0005)) fail('Close — that would be 1 mm / 50. The pitch of this gauge is 0.5 mm per turn.');
    else fail('LC = pitch ÷ number of thimble divisions = 0.5 mm ÷ 50.');
  };
  const onZero = (l: Logged) => { if (near(l.reading, spec.zero, 0, 0.0005)) { setZeroM(l.reading); g.tick('zero'); g.say(`Zero error ${l.reading >= 0 ? '+' : ''}${fmt(l.reading, 2)} mm noted. Subtract it from every reading. Now measure the wire at three spots.`, 'good'); setStage(2); } };
  const onLog = (l: Logged) => {
    const n = [...readings]; n[spot] = l.reading; setReadings(n);
    if (n.every((x) => x != null)) { g.tick('three'); setStage(3); g.say('All three readings logged. Now find the mean and the uncertainty: use the larger of the **mean deviation** and the least count.', 'good'); }
    g.log(`Wire spot ${'ABC'[spot]}: observed ${fmt(l.reading, 2)} mm`);
  };
  const submitMean = () => {
    const v = corrected as number[]; const mv = M.meanDev(v); const uExp = Math.max(0.01, mv.u);
    const m = num(mTxt), u = num(uTxt);
    if (!near(m, mv.v, 0, 0.0051)) return fail(`Average the three *corrected* readings (observed − zero error): ${v.map((x) => fmt(x, 2)).join(', ')}.`);
    if (!(u >= uExp * 0.7 - 1e-9 && u <= uExp * 1.5 + 1e-9)) return fail(`Mean deviation = average of |reading − mean| = ${fmt(mv.u, 4)} mm. Use the larger of that and the LC (0.01 mm).`);
    g.tick('mean'); setMean({ v: m, u }); g.say(`Wire diameter = ${fmt(m, 3)} ± ${fmt(u, 3)} mm. The wire could be as thick as ${fmt(m + u, 3)} mm. Pick a die that lets it through without leaving it loose.`, 'good'); setStage(4);
    g.log(`Mean diameter ${fmt(m, 3)} ± ${fmt(u, 3)} mm`);
  };
  const draw = () => {
    if (die == null) return;
    const maxTrue = Math.max(...spec.spots); const best = dies.find((x) => x >= maxTrue - 1e-9)!;
    if (die < maxTrue - 1e-9) { setOutcome('jam'); g.say(`The die (${die} mm) is smaller than the thickest part of the wire (${fmt(maxTrue, 3)} mm). It jams. Add the uncertainty to the mean: d + Δd.`, 'bad'); wrong.bump(); return; }
    if (die > best + 1e-9) { setOutcome('loose'); g.say('It passes but the die is far too loose — the wire will not be sized. Pick the smallest die that is still ≥ d + Δd.', 'bad'); wrong.bump(); return; }
    setOutcome('snug'); g.tick('die'); g.say('A perfect draw! The wire passes the die with no slack.', 'good');
    g.finish({ stars: starsFor(wrong.n, 1, 4), discoveries: [
      'LC = pitch / divisions = $0.5/50 = 0.01$ mm.',
      `Repeated readings: mean ${fmt(mean?.v ?? 0, 3)} mm, uncertainty = max(mean deviation, LC) = ${fmt(mean?.u ?? 0, 3)} mm.`,
      'Design with the *worst case* d + Δd — the uncertainty is not decoration, it decides which die fits.'] });
  };
  const wire: Obj = { kind: 'rod', mm: spec.spots[spot] };
  return (
    <Page
      left={<MeasureStation inst="mic" object={stage >= 2 && stage < 4 ? wire : null} zeroError={spec.zero} zeroMode={stage === 1} bare={stage === 0 || stage >= 3} onLog={stage === 1 ? onZero : stage === 2 ? onLog : undefined} resetKey={spot} />}
      right={<>
        <Sheet title="1 · Least count"><Md className="mb-2">Pitch **0.5 mm** per turn, **50** thimble divisions. Least count?</Md>
          <NumField label="Least count" unit="mm" value={lcTxt} set={setLcTxt} testid="lc-input" disabled={stage > 0} />{stage === 0 && <button className="gbtn primary mt-2" onClick={checkLC} data-testid="lc-check">Check</button>}</Sheet>
        {stage >= 1 && <Sheet title="2 · Zero error" tone={stage > 1 ? 'ok' : undefined}><p className="text-sm">{stage === 1 ? 'Close the spindle (ratchet until it clicks) and read it as if it were a measurement. Enter the reading — negative if the thimble stops before zero.' : `Zero error: ${zeroM >= 0 ? '+' : ''}${fmt(zeroM, 2)} mm ✓`}</p></Sheet>}
        {stage >= 2 && <Sheet title="3 · Wire at three spots" tone={stage > 2 ? 'ok' : undefined}>
          <div className="flex gap-1.5 mb-2">{[0, 1, 2].map((i) => <button key={i} className={`gbtn ${spot === i ? 'sel' : ''}`} onClick={() => setSpot(i)} disabled={stage > 2} data-testid={`spot-${i}`}>Spot {'ABC'[i]}{readings[i] != null ? ' ✓' : ''}</button>)}</div>
          <table className="w-full text-sm mono"><thead><tr className="text-[rgb(var(--steel))] text-left"><th>spot</th><th>observed</th><th>corrected</th></tr></thead><tbody>{[0, 1, 2].map((i) => <tr key={i}><td>{'ABC'[i]}</td><td>{readings[i] != null ? fmt(readings[i]!, 2) : '—'}</td><td>{corrected[i] != null ? fmt(corrected[i]!, 2) : '—'}</td></tr>)}</tbody></table>
        </Sheet>}
        {stage >= 3 && <Sheet title="4 · Mean ± uncertainty" tone={stage > 3 ? 'ok' : undefined}>
          <div className="grid gap-2"><NumField label="Mean diameter" unit="mm" value={mTxt} set={setMTxt} testid="mean-input" disabled={stage > 3} /><NumField label="Uncertainty (larger of mean deviation, LC)" unit="mm" value={uTxt} set={setUTxt} testid="unc-input" disabled={stage > 3} />
            {stage === 3 && <button className="gbtn ok" onClick={submitMean} data-testid="submit-mean">Submit</button>}</div></Sheet>}
        {stage >= 4 && <Sheet title="5 · Choose the drawing die">
          <svg viewBox="0 0 360 120" className="w-full mb-2" role="img" aria-label="Die plate"><rect x="4" y="10" width="352" height="100" rx="6" fill="#59636e" stroke="#222" />{dies.map((dsz, i) => { const cx = 28 + (i % 6) * 60, cy = 36 + Math.floor(i / 6) * 50; return <g key={dsz} onClick={() => { setDie(dsz); setOutcome(null); }} style={{ cursor: 'pointer' }}><circle cx={cx} cy={cy} r={6 + dsz * 8} fill={die === dsz ? '#4cc9e0' : '#1b2127'} stroke="#cbd3da" /><text x={cx} y={cy + 28} textAnchor="middle" fontSize="10" fill="#e8edf2">{dsz.toFixed(2)}</text></g>; })}</svg>
          <div className="flex items-center gap-2"><button className="gbtn primary" disabled={die == null} onClick={draw} data-testid="draw-wire">Draw wire through {die?.toFixed(2) ?? '…'} mm die</button>
            <span className={`text-sm font-bold ${outcome === 'snug' ? 'text-[rgb(var(--sig-ok))]' : 'text-[rgb(var(--sig-bad))]'} ${outcome === 'jam' ? 'shake' : ''}`}>{outcome === 'jam' ? '✗ JAMMED' : outcome === 'loose' ? '△ too loose' : outcome === 'snug' ? '✓ snug fit' : ''}</span></div>
        </Sheet>}
      </>} />
  );
}

/* ===================================================================== 3. QUALITY GATE */
function GateMission() {
  const g = useGame(); const wrong = useWrong();
  const NOM = 12, TOL = 0.05;
  const parts = useMemo(() => {
    const r = makeRng(g.seed);
    const t = [12 + r.pick([-0.01, 0, 0.01]), r.pick([12.04, 11.96]), r.pick([12.07, 11.93]), r.pick([12.2, 11.8, 12.3]), r.pick([11.99, 12.01, 12.02, 11.98])];
    return r.shuffle(t.map((v, i) => ({ v, i }))).map((p, k) => ({ id: 'ABCDE'[k], mm: p.v }));
  }, [g.seed]);
  const [sel, setSel] = useState('A'); const [inst, setInst] = useState<Inst>('vern50');
  const [logs, setLogs] = useState<Record<string, Logged[]>>({}); const [dec, setDec] = useState<Record<string, 'pass' | 'fail'>>({});
  const [installed, setInstalled] = useState<null | { id: string; ok: boolean }>(null); const [measured, setMeasured] = useState(0);
  const part = parts.find((p) => p.id === sel)!; const last = (logs[sel] ?? []).at(-1);
  const inBand = (v: number) => v >= NOM - TOL - 1e-9 && v <= NOM + TOL + 1e-9;
  const expected = (l: Logged) => (M.certifiedWithin(l.reading, l.lc, NOM, TOL) ? 'pass' : l.reading + l.lc < NOM - TOL - 1e-9 || l.reading - l.lc > NOM + TOL + 1e-9 ? 'fail' : 'retest');
  const onLog = (l: Logged) => {
    setLogs((x) => ({ ...x, [sel]: [...(x[sel] ?? []), l] })); setMeasured((m) => m + 1);
    g.log(`Shaft ${sel}: ${l.reading.toFixed(l.lc < 0.1 ? 2 : 1)} ± ${l.lc} mm (${INST[l.inst].name})`);
    if (Object.keys({ ...logs, [sel]: 1 }).length >= 5) g.tick('try');
  };
  const decide = (d: 'pass' | 'fail' | 'retest') => {
    if (!last) return g.say('Measure the shaft first, then decide.', 'bad');
    const e = expected(last);
    if (d !== e) {
      wrong.bump();
      if (d === 'pass') g.say(`Not safe: your reading ${last.reading} ± ${last.lc} covers [${M.fmtSig(last.reading - last.lc, 4)}, ${M.fmtSig(last.reading + last.lc, 4)}] — ${e === 'fail' ? 'that is entirely outside' : 'part of that range lies outside'} the 11.95–12.05 mm window.`, 'bad');
      else if (d === 'fail') g.say(e === 'pass' ? `Careful — the whole range [${M.fmtSig(last.reading - last.lc, 4)}, ${M.fmtSig(last.reading + last.lc, 4)}] is inside tolerance; rejecting wastes a good shaft.` : `You cannot reject yet: the range [${M.fmtSig(last.reading - last.lc, 4)}, ${M.fmtSig(last.reading + last.lc, 4)}] still overlaps the allowed window. Measure with a finer instrument.`, 'bad');
      else g.say(`This instrument is already decisive: ${e === 'pass' ? 'the whole range is inside tolerance' : 'the whole range is outside tolerance'}.`, 'bad');
      return;
    }
    if (d === 'retest') { g.say(`Right — with least count ${last.lc} mm you cannot tell. Try a finer instrument on this shaft.`, 'good'); return; }
    setDec((x) => ({ ...x, [sel]: d })); g.say(d === 'pass' ? `Shaft ${sel} certified: the entire uncertainty range sits inside 12.00 ± 0.05 mm.` : `Shaft ${sel} rejected: it is certainly out of tolerance.`, 'good');
    if (Object.keys({ ...dec, [sel]: d }).length === 5) g.tick('judge');
  };
  const install = () => {
    if (dec[sel] !== 'pass') return g.say('Only certified shafts can be installed.', 'bad');
    const ok = inBand(part.mm); setInstalled({ id: sel, ok });
    if (ok) { g.tick('install'); g.say('The gearbox spins up smoothly. 🔧 Shipped!', 'good'); }
    else { wrong.bump(); g.say('Jam! That shaft was out of tolerance after all.', 'bad'); }
  };
  const done = Object.keys(dec).length === 5 && installed?.ok;
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => g.finish({ stars: starsFor(wrong.n, 0, 3), discoveries: [
      'A reading is only trustworthy to ± one least count: certify a part only if the *whole* range [reading − LC, reading + LC] lies inside the tolerance band.',
      'A coarser instrument can never certify a tight tolerance — the ruler (±1 mm) cannot even tell 12 from 12.9 mm.',
      'Reject only when the whole range lies outside; when the range straddles the limit, you must measure with a finer instrument.'] }), 700);
    return () => clearTimeout(t);
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Page
      left={<>
        <div className="flex gap-1.5 flex-wrap mb-2" role="tablist" aria-label="Instrument">{(['ruler', 'vern10', 'vern50', 'mic'] as Inst[]).map((k) => <button key={k} role="tab" aria-selected={inst === k} className={`gbtn ${inst === k ? 'sel' : ''}`} onClick={() => setInst(k)} data-testid={`inst-${k}`}>{INST[k].name} <span className="opacity-70 text-xs">LC {INST[k].lc}</span></button>)}</div>
        <MeasureStation inst={inst} object={{ kind: 'rod', mm: part.mm }} onLog={onLog} resetKey={sel} />
      </>}
      right={<>
        <Sheet title="Belt · spec 12.00 ± 0.05 mm">
          <div className="grid grid-cols-5 gap-1.5">{parts.map((p) => <button key={p.id} onClick={() => setSel(p.id)} data-testid={`part-${p.id}`} className={`gbtn !flex-col !min-h-[58px] ${sel === p.id ? 'sel' : ''}`}><b>{p.id}</b><span className="text-[11px]">{dec[p.id] === 'pass' ? '✓ pass' : dec[p.id] === 'fail' ? '✗ reject' : logs[p.id] ? 'measured' : '—'}</span></button>)}</div>
        </Sheet>
        <Sheet title={`Shaft ${sel} · inspection`}>
          {last ? <p className="text-sm mb-2 mono">Latest: {last.reading.toFixed(last.lc < 0.1 ? 2 : 1)} ± {last.lc} mm <span className="opacity-60">({INST[last.inst].name})</span></p> : <p className="text-sm mb-2 opacity-70">Choose an instrument, measure the shaft, log your reading.</p>}
          <RangeBar last={last} />
          <div className="grid grid-cols-3 gap-1.5 mt-2"><button className="gbtn ok" onClick={() => decide('pass')} data-testid="decide-pass">✓ Certify</button><button className="gbtn" style={{ background: 'rgb(var(--sig-bad))', color: '#2a0d06' }} onClick={() => decide('fail')} data-testid="decide-fail">✗ Reject</button><button className="gbtn warn" onClick={() => decide('retest')} data-testid="decide-retest">⟳ Can’t tell</button></div>
        </Sheet>
        <Sheet title="Gearbox"><Gearbox state={installed} />
          <button className="gbtn primary mt-2" onClick={install} disabled={dec[sel] !== 'pass'} data-testid="install">Install shaft {sel}</button></Sheet>
      </>} />
  );
}
function RangeBar({ last }: { last?: Logged }) {
  const lo = 11.8, hi = 12.2, X = (v: number) => ((v - lo) / (hi - lo)) * 320 + 10;
  return (
    <svg viewBox="0 0 340 62" className="w-full" role="img" aria-label="Measurement range against tolerance window">
      <rect x="10" y="26" width="320" height="10" fill="#1b2127" stroke="#4a5864" />
      <rect x={X(11.95)} y="20" width={X(12.05) - X(11.95)} height="22" fill="rgba(95,211,141,.28)" stroke="rgb(95,211,141)" />
      {last && <g><rect x={Math.max(10, X(last.reading - last.lc))} y="28" width={Math.max(2, Math.min(330, X(last.reading + last.lc)) - Math.max(10, X(last.reading - last.lc)))} height="6" fill="#4cc9e0" /><circle cx={Math.min(330, Math.max(10, X(last.reading)))} cy="31" r="3" fill="#fff" /></g>}
      {[11.8, 11.9, 12, 12.1, 12.2].map((v) => <g key={v}><line x1={X(v)} x2={X(v)} y1="36" y2="42" stroke="#9aa7b3" /><text x={X(v)} y="55" textAnchor="middle" fontSize="9" fill="#9aa7b3">{v.toFixed(1)}</text></g>)}
      <text x={X(12)} y="14" textAnchor="middle" fontSize="9" fill="rgb(95,211,141)">tolerance window</text>
    </svg>
  );
}
function Gearbox({ state }: { state: null | { id: string; ok: boolean } }) {
  const spin = state?.ok;
  return (
    <svg viewBox="0 0 320 120" className={`w-full ${state && !state.ok ? 'shake' : ''}`} role="img" aria-label={state ? (state.ok ? 'Gearbox running' : 'Gearbox jammed') : 'Empty gearbox'}>
      <rect x="6" y="8" width="308" height="104" rx="8" fill="#2c353d" stroke="#59636e" />
      {[[90, 60, 34], [168, 60, 24], [236, 60, 30]].map(([cx, cy, r], i) => (
        <g key={i} style={{ transformOrigin: `${cx}px ${cy}px`, animation: spin ? `spin ${i % 2 ? 1.2 : -1.6}s linear infinite` : undefined }}>
          <circle cx={cx} cy={cy} r={r} fill="#6a7681" stroke="#9aa7b3" />
          {Array.from({ length: 10 }, (_, k) => <rect key={k} x={cx - 3} y={cy - r - 5} width="6" height="9" fill="#9aa7b3" transform={`rotate(${k * 36} ${cx} ${cy})`} />)}
          <circle cx={cx} cy={cy} r="7" fill={state ? (state.ok ? '#5fd38d' : '#ee6a4a') : '#1b2127'} />
        </g>))}
      <text x="160" y="108" textAnchor="middle" fontSize="11" fill="#cbd3da">{state ? (state.ok ? `Shaft ${state.id}: runs smoothly` : `Shaft ${state.id}: JAMMED`) : 'no shaft installed'}</text>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </svg>
  );
}

/* ===================================================================== 4. PENDULUM */
function PendulumMission() {
  const g = useGame(); const wrong = useWrong();
  const L = useMemo(() => makeRng(g.seed).float(0.6, 1.2, 3), [g.seed]);
  const dL = 0.001; const LC = 0.1;
  const [speed, setSpeed] = useState(4); const [pending, setPending] = useState<null | { t: number; sw: number }>(null);
  const [log, setLog] = useState<{ n: number; t: number }[]>([]);
  const [tTxt, setTTxt] = useState(''); const [dTTxt, setDTTxt] = useState(''); const [gTxt, setGTxt] = useState(''); const [dgTxt, setDgTxt] = useState('');
  const [stage, setStage] = useState(0); const [T, setT] = useState<M.Val | null>(null);
  const onTiming = (t: number, sw: number) => setPending({ t, sw });
  const accept = () => {
    if (!pending) return; const n = Math.round(pending.sw);
    if (n < 1 || Math.abs(pending.sw - n) > 0.3) { wrong.bump(); g.say(`You stopped after ${pending.sw.toFixed(1)} swings — stop exactly as the bob completes a whole number of swings (use the swing counter).`, 'bad'); setPending(null); return; }
    const nl = [...log, { n, t: pending.t }]; setLog(nl);
    if (nl.filter((x) => x.n <= 2).length >= 3) g.tick('one'); if (nl.filter((x) => x.n >= 10).length >= 3) g.tick('many');
    g.log(`${n} swing(s) in ${pending.t.toFixed(1)} s → T = ${(pending.t / n).toFixed(3)} ± ${(LC / n).toFixed(3)} s`); setPending(null);
  };
  const few = log.filter((x) => x.n <= 2), many = log.filter((x) => x.n >= 10);
  const spread = (xs: { n: number; t: number }[]) => (xs.length < 2 ? null : Math.max(...xs.map((x) => x.t / x.n)) - Math.min(...xs.map((x) => x.t / x.n)));
  const nBest = log.length ? Math.max(...log.map((x) => x.n)) : 1;
  const Ttrue = 2 * Math.PI * Math.sqrt(L / 9.81);
  const submitT = () => {
    const Tv = num(tTxt), u = num(dTTxt);
    const best = log.filter((x) => x.n === nBest); const mean = best.reduce((s, x) => s + x.t / x.n, 0) / best.length;
    if (nBest < 10) return (wrong.bump(), g.say('Time at least 10 swings first — a single swing is too uncertain.', 'bad'));
    if (!near(Tv, mean, 0.02, 0.01)) return (wrong.bump(), g.say(`Divide the total time by the number of swings and average your ${nBest}-swing runs (mean ≈ ${mean.toFixed(3)} s).`, 'bad'));
    if (!near(u, LC / nBest, 0.12, 0.0005)) return (wrong.bump(), g.say(`Uncertainty in the period is the stopwatch's least count divided by the number of swings: ΔT = ${LC}/${nBest}.`, 'bad'));
    if (u / Tv > 0.01) return (wrong.bump(), g.say(`That is ${(100 * u / Tv).toFixed(1)} % — the mission needs the period within 1 %. Time more swings.`, 'bad'));
    setT({ v: Tv, u }); g.tick('period'); setStage(1); g.say(`T = ${Tv.toFixed(3)} ± ${u.toFixed(3)} s (${(100 * u / Tv).toFixed(2)} %). Now g = 4π²L / T².`, 'good');
  };
  const submitG = () => {
    if (!T) return; const gv = num(gTxt), dg = num(dgTxt);
    const gExp = 4 * Math.PI ** 2 * L / T.v ** 2; const dgExp = gExp * (dL / L + 2 * T.u / T.v);
    if (!near(gv, gExp, 0.01)) return (wrong.bump(), g.say(`Use g = 4π²L/T² with L = ${L} m and your T = ${T.v.toFixed(3)} s.`, 'bad'));
    if (!near(dg, dgExp, 0.15, 0.003)) return (wrong.bump(), g.say(`Percent uncertainties add: Δg/g = ΔL/L + 2·ΔT/T (T is squared, so its fraction counts twice).`, 'bad'));
    g.tick('g'); g.say(`g = ${gv.toFixed(2)} ± ${dg.toFixed(2)} m/s². The accepted 9.81 ${Math.abs(9.81 - gv) <= dg ? 'lies within' : 'lies outside'} your range.`, 'good');
    g.finish({ stars: starsFor(wrong.n, 1, 4), discoveries: [
      `Timing 1 swing is uncertain by $LC/1$ = 0.1 s (~${(100 * 0.1 / Ttrue).toFixed(0)} % of T); timing ${nBest} swings cuts that to $LC/${nBest}$.`,
      'Spread in single swings shows random error from reaction time; timing many swings divides it down.',
      `Uncertainty in g: $\\Delta g/g = \\Delta L/L + 2\\,\\Delta T/T$ — the squared period dominates.`] });
  };
  const sp1 = spread(few), sp2 = spread(many);
  return (
    <Page
      left={<><PendulumRig lengthM={L} lc={LC} onTiming={onTiming} speed={speed} setSpeed={setSpeed} />
        <p className="text-xs mt-2 text-[rgb(var(--steel))]">Pendulum length measured with a metre rule: L = {L.toFixed(3)} ± {dL} m. Human reaction delay (~0.15 s, random) is built in at start and stop. Time exactly the number of swings you choose, counting at the centre line.</p></>}
      right={<>
        <Sheet title="Timing runs">
          {pending ? <div className="mb-2"><div className="text-sm mono mb-1">Stopwatch: {pending.t.toFixed(1)} s · counted {pending.sw.toFixed(1)} swings</div><button className="gbtn primary" onClick={accept} data-testid="log-run">Log this run</button> <button className="gbtn" onClick={() => setPending(null)}>Discard</button></div> : <p className="text-sm opacity-70 mb-2">Press Start, then Stop after a whole number of swings.</p>}
          <TimingPlot log={log} />
          <ul className="text-xs mono mt-1 max-h-24 overflow-auto">{log.map((x, i) => <li key={i}>n={x.n}: {x.t.toFixed(1)} s → T={(x.t / x.n).toFixed(3)} ± {(LC / x.n).toFixed(3)}</li>)}</ul>
          {sp1 != null && <p className="text-xs mt-1">Spread of single-swing estimates: {sp1.toFixed(2)} s{sp2 != null ? ` · of 10+-swing estimates: ${sp2.toFixed(3)} s` : ''}</p>}
        </Sheet>
        <Sheet title="Period T ± ΔT" tone={stage > 0 ? 'ok' : undefined}>
          <div className="grid gap-2"><NumField label="T (s)" value={tTxt} set={setTTxt} testid="T-input" disabled={stage > 0} /><NumField label="ΔT (s)" value={dTTxt} set={setDTTxt} testid="dT-input" disabled={stage > 0} />
            {stage === 0 && <button className="gbtn ok" onClick={submitT} data-testid="submit-T">Submit period</button>}</div></Sheet>
        {stage > 0 && <Sheet title="g = 4π²L / T²"><div className="grid gap-2"><NumField label="g (m/s²)" value={gTxt} set={setGTxt} testid="g-input" /><NumField label="Δg (m/s²)" value={dgTxt} set={setDgTxt} testid="dg-input" /><button className="gbtn ok" onClick={submitG} data-testid="submit-g">Submit g</button></div></Sheet>}
      </>} />
  );
}
function TimingPlot({ log }: { log: { n: number; t: number }[] }) {
  const ns = [1, 2, 5, 10, 15, 20]; const xs = (n: number) => 20 + (ns.indexOf(Math.min(...ns.filter((k) => k >= n))) / (ns.length - 1)) * 290;
  const pts = log.map((l) => ({ x: xs(l.n), T: l.t / l.n, u: LC_ / l.n }));
  const all = pts.map((p) => p.T); const lo = all.length ? Math.min(...all) - 0.25 : 1.4, hi = all.length ? Math.max(...all) + 0.25 : 2.2; const Y = (v: number) => 90 - ((v - lo) / (hi - lo)) * 74;
  return (
    <svg viewBox="0 0 330 112" className="w-full" role="img" aria-label="Period estimates versus swings timed">
      <line x1="16" x2="320" y1="92" y2="92" stroke="#59636e" />
      {ns.map((n) => <text key={n} x={xs(n)} y="106" fontSize="9" textAnchor="middle" fill="#9aa7b3">{n}</text>)}
      {pts.map((p, i) => <g key={i}><line x1={p.x} x2={p.x} y1={Y(p.T - p.u)} y2={Y(p.T + p.u)} stroke="#4cc9e0" strokeWidth="2" /><circle cx={p.x} cy={Y(p.T)} r="3" fill="#fff" /></g>)}
      <text x="4" y="10" fontSize="9" fill="#9aa7b3">T estimate (s) vs swings timed — bars = ΔT</text>
    </svg>
  );
}
const LC_ = 0.1;

/* ===================================================================== 5. PANEL */
function PanelMission() {
  const g = useGame(); const wrong = useWrong();
  const spec = useMemo(() => {
    const r = makeRng(g.seed); const L0 = r.float(42, 62, 1), W0 = r.float(26, 38, 1); const k = r.pick([0.002, 0.008, 0.016, -0.016]);
    const f = Math.sqrt(1 + k); return { L0, W0, A0: L0 * W0, L: +(L0 * f).toFixed(3), W: +(W0 * f).toFixed(3) };
  }, [g.seed]);
  const BAND = 0.012; const lo = spec.A0 * (1 - BAND), hi = spec.A0 * (1 + BAND);
  const [dim, setDim] = useState<'L' | 'W'>('L'); const [inst, setInst] = useState<Inst>('vern10');
  const [rd, setRd] = useState<{ L?: Logged; W?: Logged }>({}); const [aTxt, setATxt] = useState(''); const [dATxt, setDATxt] = useState(''); const [calc, setCalc] = useState<M.Val | null>(null);
  const [verdictDone, setVerdictDone] = useState(false);
  const Lv = rd.L ? { v: rd.L.reading, u: rd.L.lc } : null, Wv = rd.W ? { v: rd.W.reading, u: rd.W.lc } : null;
  const onLog = (l: Logged) => { setRd((x) => ({ ...x, [dim]: l })); g.tick(dim === 'L' ? 'len' : 'wid'); setCalc(null); g.log(`${dim === 'L' ? 'Length' : 'Width'} = ${l.reading.toFixed(l.lc < 0.1 ? 2 : 1)} ± ${l.lc} mm (${INST[l.inst].name})`); };
  const A = Lv && Wv ? M.mul(Lv, Wv) : null;
  const submitA = () => {
    if (!A) return; const a = num(aTxt), da = num(dATxt);
    if (!near(a, A.v, 0.005)) return (wrong.bump(), g.say(`Area = length × width = ${Lv!.v} × ${Wv!.v}.`, 'bad'));
    if (!near(da, A.u, 0.12, 0.5)) return (wrong.bump(), g.say(`For a product, add the *percentage* uncertainties: %ΔL = ${M.pct(Lv!).toFixed(2)} %, %ΔW = ${M.pct(Wv!).toFixed(2)} %, so %ΔA = ${(M.pct(Lv!) + M.pct(Wv!)).toFixed(2)} % of ${A.v.toFixed(1)}.`, 'bad'));
    setCalc({ v: a, u: da }); g.tick('area'); g.say('Your area range is drawn on the certification scale. Decide: does the *whole* range sit inside the spec band?', 'good');
  };
  const verdict = (d: 'in' | 'out' | 'cant') => {
    if (!calc) return; const l = calc.v - calc.u, h = calc.v + calc.u;
    const e = l >= lo && h <= hi ? 'in' : h < lo || l > hi ? 'out' : 'cant';
    if (d !== e) { wrong.bump(); return g.say(e === 'cant' ? `The range ${l.toFixed(1)}–${h.toFixed(1)} mm² straddles a spec limit — you can't be sure either way. Re-measure with a finer instrument.` : e === 'in' ? 'The whole range is inside the band: the panel is certified.' : 'The whole range is outside the band: reject.', 'bad'); }
    if (e === 'cant') { g.say('Correct: inconclusive. Choose a finer instrument and measure again.', 'good'); setRd({}); setCalc(null); setATxt(''); setDATxt(''); return; }
    setVerdictDone(true); g.tick('verdict'); const trueIn = spec.L * spec.W >= lo && spec.L * spec.W <= hi;
    g.say(`${e === 'in' ? 'Certified' : 'Rejected'} — and the true area (${(spec.L * spec.W).toFixed(1)} mm²) is indeed ${trueIn ? 'within' : 'outside'} the band.`, 'good');
    g.finish({ stars: starsFor(wrong.n, 0, 3), discoveries: [
      'For $A = L\\times W$ the percentage uncertainties add: $\\%\\Delta A = \\%\\Delta L + \\%\\Delta W$.',
      `With the ${INST[rd.L!.inst].name.split(' (')[0].toLowerCase()} the area is uncertain by ±${(M.pct(Lv!) + M.pct(Wv!)).toFixed(2)} % — the verdict is only safe when that range clears the spec limits.`,
      'The uncertainty rectangle at the corner is where the true corner may lie; the area interval comes from its extreme corners.'] });
  };
  const obj: Obj = { kind: 'block', mm: dim === 'L' ? spec.L : spec.W, color: '#8cb7c4' };
  return (
    <Page
      left={<>
        <div className="flex gap-1.5 flex-wrap mb-2">
          {(['L', 'W'] as const).map((d) => <button key={d} className={`gbtn ${dim === d ? 'sel' : ''}`} onClick={() => setDim(d)} data-testid={`dim-${d}`}>{d === 'L' ? 'Length' : 'Width'}{rd[d] ? ' ✓' : ''}</button>)}
          <span className="mx-1" />
          {(['ruler', 'vern10', 'vern50'] as Inst[]).map((k) => <button key={k} className={`gbtn ${inst === k ? 'sel' : ''}`} onClick={() => setInst(k)} data-testid={`inst-${k}`}>{INST[k].name} <span className="opacity-70 text-xs">LC {INST[k].lc}</span></button>)}
        </div>
        <MeasureStation inst={inst} object={obj} onLog={onLog} resetKey={dim} />
      </>}
      right={<>
        <Sheet title="Copper heat-sink plate"><PlateView L={spec.L} W={spec.W} Lv={Lv} Wv={Wv} /></Sheet>
        {A && <Sheet title="Area ± uncertainty" tone={calc ? 'ok' : undefined}>
          <p className="text-xs mb-2 opacity-80">L = {Lv!.v} ± {Lv!.u} mm, W = {Wv!.v} ± {Wv!.u} mm. Spec: area within ±{(BAND * 100).toFixed(1)} % of {spec.A0.toFixed(1)} mm² ({lo.toFixed(1)} – {hi.toFixed(1)}).</p>
          <div className="grid gap-2"><NumField label="A (mm²)" value={aTxt} set={setATxt} testid="A-input" disabled={!!calc} /><NumField label="ΔA (mm²)" value={dATxt} set={setDATxt} testid="dA-input" disabled={!!calc} />{!calc && <button className="gbtn ok" onClick={submitA} data-testid="submit-area">Check area</button>}</div>
        </Sheet>}
        {calc && <Sheet title="Certification"><AreaScale lo={lo} hi={hi} a={calc} />
          <div className="grid grid-cols-3 gap-1.5 mt-2"><button className="gbtn ok" onClick={() => verdict('in')} disabled={verdictDone} data-testid="v-in">✓ Certify</button><button className="gbtn" style={{ background: 'rgb(var(--sig-bad))', color: '#2a0d06' }} onClick={() => verdict('out')} disabled={verdictDone} data-testid="v-out">✗ Reject</button><button className="gbtn warn" onClick={() => verdict('cant')} disabled={verdictDone} data-testid="v-cant">⟳ Can’t tell</button></div></Sheet>}
      </>} />
  );
}
function PlateView({ L, W, Lv, Wv }: { L: number; W: number; Lv: M.Val | null; Wv: M.Val | null }) {
  const s = 2.9; const w = L * s, h = W * s; const x0 = 12, y0 = 10;
  const big = Lv && Wv ? Math.max(Lv.u, Wv.u) : 1; const k = 22 / big; // magnification of the corner inset so the uncertainty box is visible
  const bw = Lv ? Lv.u * 2 * k : 0, bh = Wv ? Wv.u * 2 * k : 0;
  return (
    <svg viewBox="0 0 340 170" className="w-full" role="img" aria-label="Plate with magnified uncertainty corner">
      <rect x={x0} y={y0} width={w} height={h} fill="#c77d4e" stroke="#7a4524" /><rect x={x0} y={y0} width={w} height="7" fill="rgba(255,255,255,.25)" />
      <text x={x0 + w / 2} y={y0 + h / 2 + 4} textAnchor="middle" fontSize="11" fill="rgba(0,0,0,.45)">copper plate</text>
      <text x={x0} y={y0 + h + 14} fontSize="10" fill="#9aa7b3">{Lv ? `L = ${Lv.v} ± ${Lv.u} mm` : 'L = ?'}</text>
      <text x={x0} y={y0 + h + 28} fontSize="10" fill="#9aa7b3">{Wv ? `W = ${Wv.v} ± ${Wv.u} mm` : 'W = ?'}</text>
      {Lv && Wv && <>
        <circle cx={x0 + w} cy={y0 + h} r="16" fill="none" stroke="#4cc9e0" strokeDasharray="3 3" />
        <line x1={x0 + w + 12} y1={y0 + h - 10} x2="238" y2="60" stroke="#4cc9e0" strokeDasharray="3 3" />
        <g transform="translate(238,22)"><rect x="0" y="0" width="94" height="84" fill="#161c21" stroke="#4cc9e0" />
          <line x1="47" x2="47" y1="4" y2="80" stroke="#59636e" strokeDasharray="2 3" /><line x1="4" x2="90" y1="42" y2="42" stroke="#59636e" strokeDasharray="2 3" />
          <rect x={47 - bw / 2} y={42 - bh / 2} width={bw} height={bh} fill="rgba(76,201,224,.35)" stroke="#4cc9e0" /><circle cx="47" cy="42" r="2.5" fill="#fff" />
          <text x="47" y="98" textAnchor="middle" fontSize="8.5" fill="#9aa7b3">true corner lies in this box (magnified ×{k.toFixed(0)})</text></g></>}
    </svg>
  );
}
function AreaScale({ lo, hi, a }: { lo: number; hi: number; a: M.Val }) {
  const mid = (lo + hi) / 2, span = (hi - lo) * 1.9; const X = (v: number) => 170 + ((v - mid) / span) * 320;
  return (
    <svg viewBox="0 0 340 74" className="w-full" role="img" aria-label="Measured area interval against specification band">
      <rect x={X(lo)} y="14" width={X(hi) - X(lo)} height="20" fill="rgba(95,211,141,.25)" stroke="rgb(95,211,141)" /><text x={X(mid)} y="10" fontSize="9" fill="rgb(95,211,141)" textAnchor="middle">spec band</text>
      <rect x={X(a.v - a.u)} y="40" width={Math.max(2, X(a.v + a.u) - X(a.v - a.u))} height="10" fill="#4cc9e0" /><circle cx={X(a.v)} cy="45" r="3.5" fill="#fff" />
      <text x={X(a.v)} y="66" fontSize="9" textAnchor="middle" fill="#9aa7b3">your A ± ΔA = {a.v.toFixed(1)} ± {a.u.toFixed(1)} mm²</text>
    </svg>
  );
}

/* ===================================================================== 6. DENSITY */
function DensityMission() {
  const g = useGame(); const wrong = useWrong();
  const samples = useMemo(() => {
    const r = makeRng(g.seed); const easy = r.pick(['al', 'ti', 'pb', 'st']); const hard = r.pick(['br', 'cu']);
    return [easy, hard].map((id) => { const mat = M.MATERIALS.find((m) => m.id === id)!; const hardOne = id === hard; const d = hardOne ? r.float(8, 12, 2) : r.float(15, 22, 2), L = hardOne ? r.float(20, 30, 2) : r.float(30, 46, 2); const V = (Math.PI * d * d * L) / 4000; return { mat, d, L, m: mat.rho * V }; });
  }, [g.seed]);
  const [si, setSi] = useState(0); const s = samples[si];
  const [dInst, setDInst] = useState<Inst>('vern10'); const [lInst, setLInst] = useState<Inst>('vern10'); const [mLc, setMLc] = useState(0.1);
  type Rec = { d?: Logged; L?: Logged; m?: { reading: number; lc: number } };
  const [recs, setRecs] = useState<Rec[]>([{}, {}]); const [what, setWhat] = useState<'d' | 'L' | 'm'>('d');
  const [mTxt, setMTxt] = useState(''); const [rTxt, setRTxt] = useState(''); const [uTxt, setUTxt] = useState(''); const [calced, setCalced] = useState<(M.Val | null)[]>([null, null]);
  const [ids, setIds] = useState<(string | null)[]>([null, null]); const [pick, setPick] = useState('');
  const rec = recs[si];
  const setRec = (patch: Partial<Rec>) => setRecs((r) => r.map((x, i) => (i === si ? { ...x, ...patch } : x)));
  const rho = (): M.Val | null => { if (!rec.d || !rec.L || !rec.m) return null; return M.density({ v: rec.m.reading, u: rec.m.lc }, M.cylinderVolume({ v: rec.d.reading / 10, u: rec.d.lc / 10 }, { v: rec.L.reading / 10, u: rec.L.lc / 10 })); };
  const exp = rho();
  const logMass = () => {
    const v = num(mTxt); const shown = M.roundTo(s.m, mLc);
    if (!near(v, shown, 0, mLc * 0.51)) return (g.say('Read the balance display exactly, in grams.', 'bad'));
    setRec({ m: { reading: M.roundTo(v, mLc / 10), lc: mLc } }); setMTxt(''); g.say(`Mass ${v} g logged (±${mLc} g).`, 'good'); g.log(`Sample ${'AB'[si]} mass ${v} ± ${mLc} g`);
  };
  const submitRho = () => {
    if (!exp) return; const r = num(rTxt), u = num(uTxt);
    if (!near(r, exp.v, 0.01, 0.005)) return (wrong.bump(), g.say(`ρ = m / V, with V = π d² L / 4 in cm³ (convert mm → cm). Check units.`, 'bad'));
    if (!near(u, exp.u, 0.2, 0.01)) return (wrong.bump(), g.say(`Fractional uncertainties add: Δρ/ρ = Δm/m + 2Δd/d + ΔL/L (the diameter is squared, so its fraction counts twice). Expected Δρ ≈ ${M.fmtSig(exp.u, 2)}.`, 'bad'));
    setCalced((c) => c.map((x, i) => (i === si ? { v: r, u } : x))); g.tick('rho'); g.say(`ρ = ${r.toFixed(2)} ± ${u.toFixed(2)} g/cm³. Compare it with the reference table below.`, 'good'); g.log(`Sample ${'AB'[si]}: ρ = ${r.toFixed(2)} ± ${u.toFixed(2)} g/cm³`);
  };
  const c = calced[si];
  const matches = c ? M.MATERIALS.filter((m) => m.rho >= c.v - c.u && m.rho <= c.v + c.u) : [];
  const identify = () => {
    if (!c) return; const exp2 = matches.length === 1 ? matches[0].id : matches.length === 0 ? 'none' : 'cant';
    if (pick !== exp2) { wrong.bump(); return g.say(exp2 === 'cant' ? `Your range ${(c.v - c.u).toFixed(2)}–${(c.v + c.u).toFixed(2)} g/cm³ contains ${matches.map((m) => m.name).join(' and ')}. You can't tell yet — measure more precisely.` : exp2 === 'none' ? 'No reference material falls in your range — recheck your numbers.' : `Only ${matches[0].name} lies in your range — that is the identification.`, 'bad'); }
    if (pick === 'cant') { g.say('Good — honest uncertainty. Re-measure with finer instruments (vernier 50-div, 0.01 g balance, micrometer).', 'good'); setRecs((r) => r.map((x, i) => (i === si ? {} : x))); setCalced((cc) => cc.map((x, i) => (i === si ? null : x))); setRTxt(''); setUTxt(''); setPick(''); setWhat('d'); return; }
    const truth = s.mat.id === pick; if (!truth) { wrong.bump(); return g.say('Your numbers pointed there, but the sample was another metal — a measurement mistake somewhere.', 'bad'); }
    const nid = ids.map((x, i) => (i === si ? pick : x)); setIds(nid); g.tick('id'); g.say(`Sample ${'AB'[si]} is ${s.mat.name}!`, 'good');
    if (nid.every(Boolean)) { g.tick('both'); g.finish({ stars: starsFor(wrong.n, 1, 4), discoveries: [
      'Density uncertainty: $\\dfrac{\\Delta\\rho}{\\rho} = \\dfrac{\\Delta m}{m} + 2\\dfrac{\\Delta d}{d} + \\dfrac{\\Delta L}{L}$.',
      'Brass (8.50) and copper (8.96) differ by only ~5 % — you need Δρ/ρ well below that to tell them apart.',
      'Saying “can’t tell yet” is a valid scientific result; finer instruments turn it into an answer.'] }); }
  };
  const objD: Obj = { kind: 'rod', mm: s.d, color: s.mat.color }; const objL: Obj = { kind: 'block', mm: s.L, color: s.mat.color };
  const cur: Inst = what === 'd' ? dInst : lInst;
  return (
    <Page
      left={<>
        <div className="flex gap-1.5 mb-2 flex-wrap">{samples.map((_, i) => <button key={i} className={`gbtn ${si === i ? 'sel' : ''}`} onClick={() => { setSi(i); setPick(''); setRTxt(''); setUTxt(''); }} data-testid={`sample-${'AB'[i]}`}>Sample {'AB'[i]}{ids[i] ? ' ✓' : ''}</button>)}
          <span className="mx-1" />{(['d', 'L', 'm'] as const).map((k) => <button key={k} className={`gbtn ${what === k ? 'sel' : ''}`} onClick={() => setWhat(k)} data-testid={`what-${k}`}>{k === 'd' ? 'Diameter' : k === 'L' ? 'Length' : 'Mass'}{rec[k] ? ' ✓' : ''}</button>)}</div>
        {what !== 'm' && <>
          <div className="flex gap-1.5 flex-wrap mb-2">{(what === 'd' ? ['ruler', 'vern10', 'vern50', 'mic'] : ['ruler', 'vern10', 'vern50'] as Inst[]).map((k) => <button key={k} className={`gbtn ${cur === k ? 'sel' : ''}`} onClick={() => (what === 'd' ? setDInst(k as Inst) : setLInst(k as Inst))} data-testid={`inst-${k}`}>{INST[k as Inst].name.replace('Vernier caliper', 'Vernier')} <span className="opacity-70 text-xs">LC {INST[k as Inst].lc}</span></button>)}</div>
          <MeasureStation inst={cur} object={what === 'd' ? objD : objL} resetKey={`${si}${what}`} onLog={(l) => { setRec({ [what]: l }); g.log(`Sample ${'AB'[si]} ${what === 'd' ? 'diameter' : 'length'} ${l.reading} ± ${l.lc} mm`); }} /></>}
        {what === 'm' && <div><div className="flex gap-1.5 mb-2">{[0.1, 0.01].map((lc) => <button key={lc} className={`gbtn ${mLc === lc ? 'sel' : ''}`} onClick={() => setMLc(lc)} data-testid={`bal-${lc}`}>Balance LC {lc} g</button>)}</div>
          <Balance massG={s.m} lc={mLc} loaded /><div className="flex gap-2 mt-2 items-end max-w-xs"><NumField label="Display reading (g)" value={mTxt} set={setMTxt} testid="mass-input" /><button className="gbtn primary" onClick={logMass} data-testid="log-mass">Log</button></div></div>}
      </>}
      right={<>
        <Sheet title={`Sample ${'AB'[si]} · data`}><ul className="text-sm mono"><li>d = {rec.d ? `${rec.d.reading} ± ${rec.d.lc} mm` : '—'}</li><li>L = {rec.L ? `${rec.L.reading} ± ${rec.L.lc} mm` : '—'}</li><li>m = {rec.m ? `${rec.m.reading} ± ${rec.m.lc} g` : '—'}</li></ul></Sheet>
        {exp && <Sheet title="Density ρ = 4m / (π d² L)" tone={c ? 'ok' : undefined}><div className="grid gap-2"><NumField label="ρ (g/cm³)" value={rTxt} set={setRTxt} testid="rho-input" disabled={!!c} /><NumField label="Δρ (g/cm³)" value={uTxt} set={setUTxt} testid="drho-input" disabled={!!c} />{!c && <button className="gbtn ok" onClick={submitRho} data-testid="submit-rho">Check</button>}</div></Sheet>}
        {c && <Sheet title="Which metal?"><DensityChart c={c} />
          <div className="flex gap-1.5 mt-2 flex-wrap items-center"><select className="gfield !w-auto" value={pick} onChange={(e) => setPick(e.target.value)} aria-label="Material" data-testid="material-select"><option value="">choose…</option>{M.MATERIALS.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.rho})</option>)}<option value="cant">Can’t tell yet</option></select>
            <button className="gbtn primary" onClick={identify} disabled={!pick || !!ids[si]} data-testid="identify">Identify</button></div></Sheet>}
      </>} />
  );
}
function DensityChart({ c }: { c: M.Val }) {
  const lo = 2, hi = 12; const X = (v: number) => 14 + ((v - lo) / (hi - lo)) * 312;
  return (
    <svg viewBox="0 0 340 92" className="w-full" role="img" aria-label="Density reference materials against measured range">
      <line x1="14" x2="326" y1="56" y2="56" stroke="#59636e" />
      {M.MATERIALS.map((m) => <g key={m.id}><line x1={X(m.rho)} x2={X(m.rho)} y1="40" y2="62" stroke={m.color} strokeWidth="3" /><text x={X(m.rho)} y={m.id === 'br' ? 32 : m.id === 'cu' ? 72 : 32} fontSize="8.5" textAnchor="middle" fill="#cbd3da">{m.name}</text></g>)}
      <rect x={Math.max(14, X(c.v - c.u))} y="48" width={Math.max(2, X(c.v + c.u) - X(c.v - c.u))} height="16" fill="rgba(76,201,224,.45)" stroke="#4cc9e0" />
      {[2, 4, 6, 8, 10, 12].map((v) => <text key={v} x={X(v)} y="88" fontSize="8" textAnchor="middle" fill="#9aa7b3">{v}</text>)}
    </svg>
  );
}

export const PrecisionScenes: Record<string, React.ComponentType> = { vernier: VernierMission, micrometer: MicrometerMission, gate: GateMission, pendulum: PendulumMission, panel: PanelMission, density: DensityMission };
