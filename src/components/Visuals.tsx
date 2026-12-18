'use client';
import { useMemo } from 'react';
import { math } from '@/engine/check';
import type { Visual } from '@/engine/types';
import { RichText } from './RichText';

export function PlotView({ v }: { v: Extract<Visual, { kind: 'plot' }> }) {
  const W = 420, H = 260, pad = 30;
  const sx = (x: number) => pad + ((x - v.xr[0]) / (v.xr[1] - v.xr[0])) * (W - 2 * pad);
  const sy = (y: number) => H - pad - ((y - v.yr[0]) / (v.yr[1] - v.yr[0])) * (H - 2 * pad);
  const paths = useMemo(() => v.fns.map((f) => {
    let d = ''; let pen = false;
    try {
      const c = math.compile(f.expr);
      for (let i = 0; i <= 240; i++) {
        const x = v.xr[0] + ((v.xr[1] - v.xr[0]) * i) / 240;
        const y = c.evaluate({ x }) as number;
        if (typeof y !== 'number' || !isFinite(y) || Math.abs(y) > 1e3) { pen = false; continue; }
        d += `${pen ? 'L' : 'M'}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`; pen = true;
      }
    } catch { /* ignore bad expr */ }
    return d;
  }), [v]); // eslint-disable-line
  const colors = ['rgb(var(--phy))', 'rgb(var(--mat))', 'rgb(var(--cs))'];
  const ticks = (a: number, b: number) => { const out: number[] = []; const step = (b - a) / 8; const nice = Math.pow(10, Math.floor(Math.log10(step))); const s = [1, 2, 5, 10].map((m) => m * nice).find((m) => m >= step) ?? step; for (let t = Math.ceil(a / s) * s; t <= b + 1e-9; t += s) out.push(Math.round(t * 1e6) / 1e6); return out; };
  return (
    <figure className="my-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[520px] rounded-xl bg-bg/50 border border-line" role="img" aria-label={v.caption ?? 'graph'}>
        {ticks(v.xr[0], v.xr[1]).map((t) => (<g key={'x' + t}><line x1={sx(t)} x2={sx(t)} y1={pad} y2={H - pad} stroke="rgb(var(--line))" strokeOpacity=".5" /><text x={sx(t)} y={H - pad + 13} fontSize="9" textAnchor="middle" fill="rgb(var(--mute))">{t}</text></g>))}
        {ticks(v.yr[0], v.yr[1]).map((t) => (<g key={'y' + t}><line y1={sy(t)} y2={sy(t)} x1={pad} x2={W - pad} stroke="rgb(var(--line))" strokeOpacity=".5" /><text y={sy(t) + 3} x={pad - 4} fontSize="9" textAnchor="end" fill="rgb(var(--mute))">{t}</text></g>))}
        {v.xr[0] <= 0 && v.xr[1] >= 0 && <line x1={sx(0)} x2={sx(0)} y1={pad} y2={H - pad} stroke="rgb(var(--ink))" strokeOpacity=".6" />}
        {v.yr[0] <= 0 && v.yr[1] >= 0 && <line y1={sy(0)} y2={sy(0)} x1={pad} x2={W - pad} stroke="rgb(var(--ink))" strokeOpacity=".6" />}
        {paths.map((d, i) => <path key={i} d={d} fill="none" stroke={v.fns[i].color ?? colors[i % 3]} strokeWidth="2.4" />)}
        {v.points?.map(([x, y], i) => <circle key={i} cx={sx(x)} cy={sy(y)} r="4" fill="rgb(var(--gold))" />)}
      </svg>
      {(v.caption || v.fns.some((f) => f.label)) && <figcaption className="text-xs text-mute mt-1">{v.caption} {v.fns.map((f, i) => f.label && <span key={i} className="mr-2" style={{ color: f.color ?? colors[i % 3] }}>● {f.label}</span>)}</figcaption>}
    </figure>
  );
}

export function VisualView({ v }: { v?: Visual }) {
  if (!v) return null;
  if (v.kind === 'svg') return (
    <figure className="my-3"><div className="max-w-[520px] rounded-xl border border-line bg-bg/40 p-2 [&_svg]:w-full [&_svg]:h-auto" dangerouslySetInnerHTML={{ __html: v.svg }} />{v.caption && <figcaption className="text-xs text-mute mt-1">{v.caption}</figcaption>}</figure>
  );
  if (v.kind === 'plot') return <PlotView v={v} />;
  if (v.kind === 'code') return <pre className="mono text-sm bg-bg/70 border border-line rounded-xl p-3 my-3 overflow-x-auto leading-6">{v.code}</pre>;
  if (v.kind === 'table') return (
    <div className="overflow-x-auto my-3"><table className="text-sm border border-line rounded-xl overflow-hidden">
      <thead><tr>{v.head.map((h, i) => <th key={i} className="px-3 py-1.5 bg-panel2 text-left"><RichText inline text={h} /></th>)}</tr></thead>
      <tbody>{v.rows.map((r, i) => <tr key={i} className="border-t border-line">{r.map((c, j) => <td key={j} className="px-3 py-1.5"><RichText inline text={String(c)} /></td>)}</tr>)}</tbody>
    </table></div>
  );
  return null;
}
