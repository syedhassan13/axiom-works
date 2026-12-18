'use client';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { coincidentLine, vernierRead } from './measure';
import { sfx } from '@/lib/sound';

export type ObjKind = 'ball' | 'block' | 'rod' | 'pipe';
export interface Obj { kind: ObjKind; mm: number; label?: string; color?: string }

const VBW = 1000, VBH = 285, X0 = 70, S = 9, BASE = 100, MAXOPEN = 88;
const q = (x: number) => Math.round(x * 200) / 200; // 0.005 mm quantisation of the hand

/** Gradient + metal defs shared by instrument SVGs */
export function MetalDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-steel`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f7fa" /><stop offset=".45" stopColor="#c3ccd6" /><stop offset=".55" stopColor="#aab4bf" /><stop offset="1" stopColor="#dfe5ea" /></linearGradient>
      <linearGradient id={`${id}-steel2`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e3e8ed" /><stop offset=".5" stopColor="#b7c0ca" /><stop offset="1" stopColor="#8f9aa6" /></linearGradient>
      <linearGradient id={`${id}-dark`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#59636e" /><stop offset="1" stopColor="#2f363d" /></linearGradient>
      <radialGradient id={`${id}-ball`} cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#ffffff" /><stop offset=".35" stopColor="#bcc6d1" /><stop offset="1" stopColor="#59636e" /></radialGradient>
      <linearGradient id={`${id}-rod`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6e7a86" /><stop offset=".3" stopColor="#e9eef2" /><stop offset=".7" stopColor="#aab4bf" /><stop offset="1" stopColor="#4d5761" /></linearGradient>
      <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6e2a3" /><stop offset=".5" stopColor="#c9a24a" /><stop offset="1" stopColor="#8a6d2a" /></linearGradient>
    </defs>
  );
}

/** The object being measured, drawn with its true size at scale S px/mm, centred vertically on cy. */
export function ObjectShape({ o, x, cy, s, gid }: { o: Obj; x: number; cy: number; s: number; gid: string }) {
  const w = o.mm * s;
  if (o.kind === 'ball') return <g><circle cx={x + w / 2} cy={cy} r={w / 2} fill={`url(#${gid}-ball)`} stroke="#3c444c" strokeWidth=".8" /><ellipse cx={x + w / 2} cy={cy + w / 2 + 3} rx={w / 2.4} ry="2.4" fill="rgba(0,0,0,.35)" /></g>;
  if (o.kind === 'rod') return <g><rect x={x} y={cy - 38} width={w} height="76" rx="1" fill={`url(#${gid}-rod)`} stroke="#3c444c" strokeWidth=".8" /></g>;
  if (o.kind === 'pipe') return <g><rect x={x} y={cy - 38} width={w} height="76" fill={o.color ?? '#b9753d'} stroke="#3c444c" strokeWidth=".8" /><rect x={x + w * 0.22} y={cy - 38} width={w * 0.56} height="76" fill="rgba(20,24,28,.55)" /></g>;
  return <g><rect x={x} y={cy - 36} width={w} height="72" fill={o.color ?? '#9aa7b3'} stroke="#3c444c" strokeWidth=".8" /><rect x={x} y={cy - 36} width={w} height="10" fill="rgba(255,255,255,.28)" /></g>;
}

function MainTicks({ x0, x1, sc, ox, base, labelEvery, labelMm }: { x0: number; x1: number; sc: number; ox: number; base: number; labelEvery: number; labelMm?: boolean }) {
  const els: React.ReactNode[] = [];
  for (let m = Math.max(0, Math.floor(x0)); m <= Math.ceil(x1); m++) {
    const x = ox + m * sc; const big = m % 10 === 0, mid = m % 5 === 0;
    const len = big ? 22 : mid ? 16 : 11;
    els.push(<line key={`m${m}`} x1={x} x2={x} y1={base} y2={base - len} stroke="#1c2228" strokeWidth={big ? 1.5 : 1.1} />);
    if (m % labelEvery === 0) els.push(<text key={`t${m}`} x={x} y={base - len - 4} fontSize={labelMm ? 12 : 13} textAnchor="middle" fill="#1c2228" fontWeight="700">{labelMm ? m : m / 10}</text>);
  }
  return <>{els}</>;
}
function VernierTicks({ p, n, sc, ox, base, hl, from, to }: { p: number; n: number; sc: number; ox: number; base: number; hl?: number | null; from: number; to: number }) {
  const els: React.ReactNode[] = [];
  const lab = n === 10 ? 1 : n === 20 ? 5 : 10;
  for (let j = 0; j <= n; j++) {
    const x = ox + (p + (j * (n - 1)) / n) * sc;
    if (x < from - 20 || x > to + 20) continue;
    const big = j % lab === 0; const isHl = hl === j;
    els.push(<line key={`v${j}`} x1={x} x2={x} y1={base} y2={base + (big ? 22 : 14)} stroke={isHl ? '#e0462a' : '#1c2228'} strokeWidth={isHl ? 2.2 : big ? 1.5 : 1.1} />);
    if (big) els.push(<text key={`vt${j}`} x={x} y={base + 36} fontSize="12" textAnchor="middle" fill="#1c2228" fontWeight="700">{j}</text>);
  }
  return <>{els}</>;
}

export interface VernierProps {
  n: number; zeroError: number; opening: number; setOpening: (v: number) => void;
  object?: Obj | null; hint?: boolean; lensZoom?: number; className?: string;
}
/** Functional vernier caliper: draggable jaw, magnifier lens, hidden zero error, object contact. */
export function VernierCaliper({ n, zeroError, opening, setOpening, object, hint, className }: VernierProps) {
  const id = useId().replace(/:/g, ''); const svgRef = useRef<SVGSVGElement>(null); const lensRef = useRef<SVGSVGElement>(null);
  const minOpen = object ? object.mm : 0;
  const open = Math.max(minOpen, Math.min(MAXOPEN, opening));
  const r = vernierRead(open, zeroError, n);
  const lc = 1 / n;
  const [zoom, setZoom] = useState(n >= 50 ? 12 : n >= 20 ? 9 : 6);
  const [lensC, setLensC] = useState(2); // lens centre, mm from vernier zero along the vernier (can be panned)
  const hlLine = hint ? coincidentLine(r.p, n) : null;
  const clickT = useRef(0);
  const jHit = coincidentLine(r.p, n);
  useEffect(() => { if (hint) setLensC((jHit * (n - 1)) / n); }, [hint, jHit, n]);

  const move = useCallback((v: number) => {
    const lo = object ? object.mm : -0.0001; const nv = Math.max(lo, Math.min(MAXOPEN, q(v)));
    if (object && v < object.mm - 0.02 && Date.now() - clickT.current > 220) { clickT.current = Date.now(); sfx.click(); }
    setOpening(Math.max(0, nv));
  }, [object, setOpening]);

  const toSvgX = (clientX: number, el: SVGSVGElement, vbw: number) => { const b = el.getBoundingClientRect(); return ((clientX - b.left) / b.width) * vbw; };
  const grab = useRef(0);
  const onDown = (e: React.PointerEvent) => { e.currentTarget.setPointerCapture(e.pointerId); grab.current = toSvgX(e.clientX, svgRef.current!, VBW) - (X0 + open * S); };
  const onMove = (e: React.PointerEvent) => { if (!e.currentTarget.hasPointerCapture(e.pointerId)) return; move((toSvgX(e.clientX, svgRef.current!, VBW) - grab.current - X0) / S); };
  const onKey = (e: React.KeyboardEvent) => {
    const st = e.shiftKey ? 1 : lc; if (e.key === 'ArrowRight') { move(open + st); e.preventDefault(); } if (e.key === 'ArrowLeft') { move(open - st); e.preventDefault(); }
  };

  // lens: shows scales around main-scale position c (mm) = p + lensC
  const LW = 640, LH = 150, SL = 9 * zoom; const c = r.p + lensC; const lx0 = c - LW / 2 / SL, lx1 = c + LW / 2 / SL;
  const lensOx = LW / 2 - c * SL;
  const lg = useRef<{ x: number; c: number } | null>(null);
  const lensDown = (e: React.PointerEvent) => { e.currentTarget.setPointerCapture(e.pointerId); lg.current = { x: e.clientX, c: lensC }; };
  const lensMove = (e: React.PointerEvent) => { if (!lg.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return; const b = lensRef.current!.getBoundingClientRect(); const dxMm = ((e.clientX - lg.current.x) / b.width) * LW / SL; setLensC(Math.max(-3, Math.min(n - 1 + 3, lg.current.c - dxMm))); };
  const lensUp = () => { lg.current = null; };
  const lensPx = X0 + (r.p + lensC) * S;

  const xj = X0 + open * S; // jaw face
  const objX = X0; // fixed jaw face
  const vLen = (n - 1) * S; const sliderX1 = Math.max(xj + vLen + 36, xj + 120);

  return (
    <div className={className} data-testid="vernier" data-reading={r.reading.toFixed(3)} data-opening={open.toFixed(3)} data-zero-error={zeroError}>
      <svg ref={svgRef} viewBox={`0 0 ${VBW} ${VBH}`} className="w-full select-none touch-none" role="img" aria-label={`Vernier caliper, least count ${lc.toFixed(2)} mm`}>
        <MetalDefs id={id} />
        {/* beam */}
        <rect x="30" y="58" width="945" height="72" rx="3" fill={`url(#${id}-steel)`} stroke="#4a545e" strokeWidth="1.2" />
        <rect x="30" y={BASE - 1} width="945" height="1.4" fill="#4a545e" opacity=".7" />
        <MainTicks x0={0} x1={(975 - X0) / S} sc={S} ox={X0} base={BASE} labelEvery={10} />
        <text x="948" y="82" fontSize="12" fill="#1c2228" fontWeight="700" textAnchor="end">cm</text>
        {/* fixed jaw */}
        <path d={`M${X0 - 26} 130 L${X0} 130 L${X0} 268 Q${X0} 276 ${X0 - 8} 276 L${X0 - 26} 276 Z`} fill={`url(#${id}-steel2)`} stroke="#4a545e" strokeWidth="1.2" />
        <path d={`M${X0 - 26} 58 L${X0 - 26} 130 L${X0 - 10} 130 L${X0 - 10} 58Z`} fill={`url(#${id}-steel2)`} stroke="#4a545e" strokeWidth="1" />
        {/* object between jaws */}
        {object && <ObjectShape o={object} x={objX} cy={210} s={S} gid={id} />}
        {/* movable jaw + slider (drag handle) */}
        <g onPointerDown={onDown} onPointerMove={onMove} onKeyDown={onKey} tabIndex={0} role="slider" aria-label="Movable jaw" aria-valuemin={0} aria-valuemax={MAXOPEN} aria-valuenow={Number(open.toFixed(2))} style={{ cursor: 'ew-resize', outline: 'none' }} data-testid="vernier-jaw">
          <path d={`M${xj} 150 L${xj} 268 Q${xj} 276 ${xj + 8} 276 L${xj + 28} 276 L${xj + 28} 150Z`} fill={`url(#${id}-steel2)`} stroke="#4a545e" strokeWidth="1.2" />
          <rect x={xj - 2} y={BASE} width={sliderX1 - xj} height="56" rx="3" fill={`url(#${id}-steel)`} stroke="#4a545e" strokeWidth="1.2" />
          <rect x={xj - 2} y={BASE - 1} width={sliderX1 - xj} height="1.5" fill="#4a545e" />
          <VernierTicks p={r.p} n={n} sc={S} ox={X0} base={BASE} hl={hlLine} from={xj} to={sliderX1} />
          <rect x={sliderX1 - 70} y={BASE + 44} width="60" height="7" rx="3" fill="#59636e" opacity=".5" />
          <circle cx={sliderX1 - 18} cy={BASE + 28} r="9" fill={`url(#${id}-dark)`} stroke="#222" strokeWidth="1" />
          <rect x={xj - 2} y={BASE} width={sliderX1 - xj} height="56" rx="3" fill="transparent" />
        </g>
        {/* lens marker on the overview */}
        <rect x={lensPx - (LW / 2 / SL) * S} y={BASE - 28} width={(LW / SL) * S} height="92" rx="3" fill="none" stroke="#e0462a" strokeWidth="1.6" strokeDasharray="5 3" pointerEvents="none" />
        <text x={VBW / 2} y="280" textAnchor="middle" fontSize="12" fill="#9aa7b3">Drag the jaw · ← → keys move one least count · drag the magnifier to scan the vernier</text>
      </svg>

      <div className="mt-2 tray p-2">
        <div className="flex items-center justify-between mb-1 flex-wrap gap-1">
          <span className="tray-title">Magnifier ({zoom}×)</span>
          <label className="flex items-center gap-2 text-xs">Zoom <input type="range" min={3} max={20} step={1} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} aria-label="Magnifier zoom" /></label>
          <button className="gbtn !min-h-[30px] !py-0.5 text-xs" onClick={() => setLensC(2)}>⟲ back to zero</button>
        </div>
        <svg ref={lensRef} viewBox={`0 0 ${LW} ${LH}`} className="w-full select-none touch-none rounded cursor-grab" role="img" aria-label="Magnified view of main and vernier scales" onPointerDown={lensDown} onPointerMove={lensMove} onPointerUp={lensUp} data-testid="vernier-lens">
          <rect width={LW} height={80} fill="#d4dbe2" /><rect y={80} width={LW} height={LH - 80} fill="#e9edf1" />
          <rect y={79} width={LW} height="2" fill="#4a545e" />
          <MainTicks x0={lx0} x1={lx1} sc={SL} ox={lensOx} base={80} labelEvery={SL >= 40 ? 1 : 5} labelMm />
          <VernierTicks p={r.p} n={n} sc={SL} ox={lensOx} base={80} hl={hlLine} from={0} to={LW} />
          <text x="8" y={LH - 6} fontSize="10" fill="#4a545e">main scale: mm (above) · vernier: {n} divisions (below)</text>
        </svg>
      </div>

      <div className="flex gap-1.5 mt-2 flex-wrap items-center">
        <button className="gbtn" onClick={() => move(open - 1)} aria-label="Close jaw 1 millimetre">« 1 mm</button>
        <button className="gbtn" onClick={() => move(open - lc)} aria-label="Close jaw one least count" data-testid="jaw-minus">‹ {lc.toFixed(lc < 0.1 ? 2 : 1)}</button>
        <button className="gbtn" onClick={() => move(open + lc)} aria-label="Open jaw one least count" data-testid="jaw-plus">{lc.toFixed(lc < 0.1 ? 2 : 1)} ›</button>
        <button className="gbtn" onClick={() => move(open + 1)} aria-label="Open jaw 1 millimetre">1 mm »</button>
        <button className="gbtn" onClick={() => move(0)} data-testid="close-jaws">Close jaws</button>
      </div>
    </div>
  );
}

export function useVernierState(init = 18) { const [o, setO] = useState(init); return [o, setO] as const; }
export const _vernierInternals = { X0, S };
export function useMemoObj<T>(f: () => T, deps: unknown[]) { return useMemo(f, deps); } // eslint-disable-line react-hooks/exhaustive-deps
