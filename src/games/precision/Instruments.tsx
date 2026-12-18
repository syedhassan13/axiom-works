'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { MetalDefs, ObjectShape, type Obj } from './Vernier';
import { dpOf, gauss, roundTo } from './measure';

/** Metre rule (LC 1 mm) with the part lying against the zero end. Reading is by eye. */
export function Ruler({ object, lc = 1 }: { object: Obj | null; lc?: number }) {
  const id = useId().replace(/:/g, ''); const S = 15, X0 = 40;
  const ticks: React.ReactNode[] = [];
  for (let m = 0; m <= 60; m++) {
    const big = m % 10 === 0, mid = m % 5 === 0; const x = X0 + m * S;
    ticks.push(<line key={m} x1={x} x2={x} y1="104" y2={104 + (big ? 30 : mid ? 22 : 15)} stroke="#2a2f35" strokeWidth={big ? 1.6 : 1.1} />);
    if (big) ticks.push(<text key={`t${m}`} x={x} y="158" textAnchor="middle" fontSize="14" fontWeight="800" fill="#2a2f35">{m / 10}</text>);
  }
  return (
    <div data-testid="ruler" data-reading={object ? roundTo(object.mm, lc).toFixed(1) : ''}>
      <svg viewBox="0 0 1000 220" className="w-full select-none" role="img" aria-label="Metre rule with millimetre divisions">
        <MetalDefs id={id} />
        <rect x="0" y="100" width="1000" height="82" fill="#e4c98a" stroke="#8a6d2a" />
        <rect x="0" y="100" width="1000" height="82" fill="rgba(255,255,255,.08)" />
        {ticks}
        <text x="990" y="176" textAnchor="end" fontSize="12" fill="#2a2f35" fontWeight="700">cm</text>
        {object && <ObjectShape o={{ ...object, kind: object.kind === 'ball' ? 'ball' : 'rod' }} x={X0} cy={object.kind === 'ball' ? 100 - (object.mm * S) / 2 : 62} s={S} gid={id} />}
        <line x1={X0} x2={X0} y1="14" y2="104" stroke="#e0462a" strokeWidth="1" strokeDasharray="3 3" />
        <text x={X0 + 4} y="16" fontSize="11" fill="#9aa7b3">align the left end with 0</text>
      </svg>
      <p className="text-xs text-[rgb(var(--steel))] mt-1">Least count of this rule: {lc} mm. Read the right-hand edge.</p>
    </div>
  );
}

/** Digital balance with pan, tare and a display rounded to its least count. */
export function Balance({ massG, lc, loaded, zero = 0 }: { massG: number | null; lc: number; loaded: boolean; zero?: number }) {
  const v = (loaded && massG != null ? massG : 0) + zero; const dp = dpOf(lc);
  return (
    <div data-testid="balance" data-reading={roundTo(v, lc).toFixed(dp)} className="w-full">
      <svg viewBox="0 0 400 190" className="w-full max-w-md" role="img" aria-label={`Digital balance reading ${roundTo(v, lc).toFixed(dp)} grams`}>
        <rect x="40" y="110" width="320" height="64" rx="10" fill="#323b44" stroke="#12161a" />
        <rect x="70" y="124" width="190" height="38" rx="4" fill="#9fb59a" stroke="#12161a" />
        <text x="250" y="154" textAnchor="end" fontSize="30" className="mono" fontFamily="Consolas, monospace" fill="#1b2a1b" fontWeight="700">{roundTo(v, lc).toFixed(dp)}</text>
        <text x="256" y="154" fontSize="14" fill="#1b2a1b" fontWeight="700"> g</text>
        <circle cx="300" cy="143" r="10" fill="#59636e" stroke="#12161a" /><text x="300" y="165" textAnchor="middle" fontSize="9" fill="#cbd3da">TARE</text>
        <rect x="190" y="96" width="20" height="16" fill="#59636e" />
        <ellipse cx="200" cy="94" rx="84" ry="10" fill="#cdd5dc" stroke="#4a545e" />
        {loaded && <g><rect x="170" y="54" width="60" height="38" rx="3" fill="#aab4bf" stroke="#3c444c" /><rect x="170" y="54" width="60" height="8" fill="rgba(255,255,255,.35)" /></g>}
      </svg>
      <p className="text-xs text-[rgb(var(--steel))]">Least count {lc} g</p>
    </div>
  );
}

/** Pendulum + stopwatch. Human reaction delay is modelled at start and stop; display is rounded to the stopwatch LC. */
export function PendulumRig({ lengthM, lc, onTiming, speed, setSpeed }: { lengthM: number; lc: number; onTiming: (t: number, swings: number) => void; speed: number; setSpeed: (s: number) => void }) {
  const g = 9.81; const T = 2 * Math.PI * Math.sqrt(lengthM / g);
  const [state, setState] = useState<'idle' | 'run' | 'stop'>('idle');
  const [simT, setSimT] = useState(0); const tRef = useRef(0); const t0 = useRef<number | null>(null); const last = useRef(0);
  const [shown, setShown] = useState<number | null>(null);
  const rngState = useRef(Math.random);
  useEffect(() => {
    let raf = 0;
    const loop = (now: number) => { const dt = Math.min(0.05, (now - last.current) / 1000); last.current = now; tRef.current += dt * speed; setSimT(tRef.current); raf = requestAnimationFrame(loop); };
    last.current = performance.now(); raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf);
  }, [speed]);
  const amp = 0.34; const theta = amp * Math.cos((2 * Math.PI * simT) / T);
  const swings = state === 'run' ? Math.floor((simT - (t0.current ?? 0)) / T + 1e-9) : shown != null ? Math.round((shown) / T) : 0; const atCentre = Math.abs(theta) < 0.06;
  const press = () => {
    if (state === 'idle' || state === 'stop') { t0.current = tRef.current; setState('run'); setShown(null); return; }
    const raw = tRef.current - (t0.current ?? 0); const react = Math.max(0, gauss(rngState.current, 0.05) + 0.15); const react2 = Math.max(0, gauss(rngState.current, 0.05) + 0.15);
    const meas = Math.max(lc, raw + react2 - react); const disp = roundTo(meas, lc);
    setShown(disp); setState('stop'); onTiming(disp, Math.round(raw / T * 10) / 10);
  };
  const live = state === 'run' ? roundTo(tRef.current - (t0.current ?? 0), lc) : shown ?? 0;
  const L = 190; const px = 250 + L * Math.sin(theta), py = 40 + L * Math.cos(theta);
  return (
    <div data-testid="pendulum" data-period={T.toFixed(4)}>
      <svg viewBox="0 0 500 280" className="w-full" role="img" aria-label="Simple pendulum swinging and a stopwatch">
        <rect x="170" y="14" width="160" height="14" rx="3" fill="#59636e" /><rect x="244" y="26" width="12" height="14" fill="#8a95a1" />
        <line x1="250" y1="40" x2={px} y2={py} stroke="#cbd3da" strokeWidth="1.6" />
        <circle cx={px} cy={py} r="15" fill="#c9a24a" stroke="#6b5420" strokeWidth="1.2" /><circle cx={px - 5} cy={py - 5} r="4" fill="rgba(255,255,255,.55)" />
        <line x1="250" y1="190" x2="250" y2="252" stroke={atCentre ? '#5fd38d' : '#e0462a'} strokeWidth={atCentre ? 3 : 1.5} strokeDasharray={atCentre ? undefined : '3 3'} /><text x="250" y="266" textAnchor="middle" fontSize="11" fill={atCentre ? '#5fd38d' : '#9aa7b3'}>start / stop as the bob crosses the centre mark</text>
        <g transform="translate(24,70)"><circle cx="50" cy="50" r="46" fill="#e9edf1" stroke="#3c444c" strokeWidth="3" /><rect x="42" y="-6" width="16" height="9" fill="#59636e" />
          <text x="50" y="42" textAnchor="middle" fontSize="9" fill="#4a545e">STOPWATCH</text>
          <text x="50" y="66" textAnchor="middle" fontSize="20" fontWeight="700" fontFamily="Consolas, monospace" fill="#1c2228">{live.toFixed(dpOf(lc))}</text>
          <text x="50" y="80" textAnchor="middle" fontSize="9" fill="#4a545e">s · LC {lc} s</text></g>
        <text x="430" y="110" textAnchor="middle" fontSize="11" fill="#9aa7b3">swings</text><text x="430" y="140" textAnchor="middle" fontSize="28" fontWeight="700" fill="#e8edf2">{swings}</text>
      </svg>
      <div className="flex gap-2 flex-wrap items-center">
        <button className={`gbtn ${state === 'run' ? 'warn' : 'primary'}`} onClick={press} data-testid="sw-button">{state === 'run' ? '■ Stop' : '▶ Start'}</button>
        <span className="tray-title ml-2">Speed</span>
        {[1, 2, 4, 8].map((s) => <button key={s} className={`gbtn !min-h-[34px] !px-2.5 ${speed === s ? 'sel' : ''}`} onClick={() => setSpeed(s)}>{s}×</button>)}
      </div>
    </div>
  );
}
