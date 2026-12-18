'use client';
import { useEffect, useRef, useState } from 'react';

/** requestAnimationFrame clock: returns simulated seconds since start; stops at `until`. */
export function useClock(running: boolean, speed = 1, until = Infinity) {
  const [t, setT] = useState(0); const tRef = useRef(0); const last = useRef(0);
  useEffect(() => {
    if (!running) return; let raf = 0; last.current = performance.now();
    const loop = (now: number) => { const dt = Math.min(0.05, (now - last.current) / 1000); last.current = now; tRef.current = Math.min(until, tRef.current + dt * speed); setT(tRef.current); if (tRef.current < until) raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf);
  }, [running, speed, until]);
  const reset = () => { tRef.current = 0; setT(0); };
  return { t, reset, ref: tRef };
}

export interface Series { name: string; color: string; pts: { x: number; y: number }[]; dash?: boolean }
/** Small SVG line graph with axes; series drawn as polylines. */
export function Graph({ series, xMax, yMin = 0, yMax, xLabel, yLabel, cursor, height = 120 }: { series: Series[]; xMax: number; yMin?: number; yMax: number; xLabel: string; yLabel: string; cursor?: number; height?: number }) {
  const W = 300, H = height, L = 34, B = 18, T = 8, R = 6;
  const X = (x: number) => L + (x / xMax) * (W - L - R); const Y = (y: number) => H - B - ((y - yMin) / (yMax - yMin)) * (H - B - T);
  const ticks = (a: number, b: number, n = 4) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  const f = (v: number) => (Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 10 ? v.toFixed(0) : v.toFixed(1));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${yLabel} against ${xLabel}`}>
      {ticks(yMin, yMax).map((v) => <g key={`y${v}`}><line x1={L} x2={W - R} y1={Y(v)} y2={Y(v)} stroke="#394552" strokeWidth=".6" /><text x={L - 4} y={Y(v) + 3} textAnchor="end" fontSize="8" fill="#9aa7b3">{f(v)}</text></g>)}
      {ticks(0, xMax).map((v) => <g key={`x${v}`}><line x1={X(v)} x2={X(v)} y1={T} y2={H - B} stroke="#394552" strokeWidth=".6" /><text x={X(v)} y={H - 6} textAnchor="middle" fontSize="8" fill="#9aa7b3">{f(v)}</text></g>)}
      <line x1={L} x2={L} y1={T} y2={H - B} stroke="#7b8896" /><line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke="#7b8896" />
      {series.map((s) => <polyline key={s.name} fill="none" stroke={s.color} strokeWidth="2" strokeDasharray={s.dash ? '4 3' : undefined} points={s.pts.map((p) => `${X(Math.min(p.x, xMax))},${Y(Math.max(yMin, Math.min(yMax, p.y)))}`).join(' ')} />)}
      {cursor != null && <line x1={X(Math.min(cursor, xMax))} x2={X(Math.min(cursor, xMax))} y1={T} y2={H - B} stroke="#e8edf2" strokeWidth=".8" strokeDasharray="2 2" />}
      <text x={W - R} y={T + 8} textAnchor="end" fontSize="8.5" fill="#cbd3da">{yLabel}</text><text x={W - R} y={H - 1} textAnchor="end" fontSize="8" fill="#7b8896">{xLabel}</text>
      {series.length > 1 && series.map((s, i) => <text key={s.name} x={L + 6} y={T + 9 + i * 10} fontSize="8.5" fill={s.color}>{s.name}</text>)}
    </svg>
  );
}
