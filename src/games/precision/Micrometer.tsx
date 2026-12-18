'use client';
import { useId, useRef } from 'react';
import { MIC_DIV, MIC_PITCH, micRead } from './measure';
import { MetalDefs, type Obj } from './Vernier';
import { sfx } from '@/lib/sound';

const XA = 150, S = 11, YS = 165; // anvil face x, px/mm, datum line y
const XSZ = XA + 25 * S + 30;     // sleeve zero (closed thimble edge): the frame gap equals the 25 mm range
const MAXOPEN = 24.5;
const q = (x: number) => Math.round(x * 1000) / 1000;

/** Micrometer screw gauge: thimble with 50 foreshortened divisions on a cylinder, 0.5 mm sleeve scale, ratchet clicks. */
export function Micrometer({ zeroError, opening, setOpening, object }: { zeroError: number; opening: number; setOpening: (v: number) => void; object?: Obj | null }) {
  const id = useId().replace(/:/g, '');
  const minOpen = object ? object.mm : 0;
  const open = Math.max(minOpen, Math.min(MAXOPEN, opening));
  const r = micRead(open, zeroError);
  const lastClick = useRef(0);
  const move = (v: number) => {
    const lo = object ? object.mm : 0;
    if (object && v < lo - 0.004 && Date.now() - lastClick.current > 120) { lastClick.current = Date.now(); sfx.click(); } // ratchet slips: click-click
    setOpening(Math.max(lo, Math.min(MAXOPEN, q(v))));
  };
  const drag = useRef<{ y: number; o: number } | null>(null);
  const onDown = (e: React.PointerEvent) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { y: e.clientY, o: open }; };
  const onMove = (e: React.PointerEvent) => { if (!drag.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return; move(drag.current.o + ((drag.current.y - e.clientY) / 80) * MIC_PITCH); };
  const onUp = () => { drag.current = null; };
  const onKey = (e: React.KeyboardEvent) => { const st = e.shiftKey ? MIC_PITCH : 0.01; if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { move(open + st); e.preventDefault(); } if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { move(open - st); e.preventDefault(); } };

  const edge = XSZ + r.p * S; // thimble edge x; zero error shifts the edge relative to the jaws
  const tCont = (((r.p % MIC_PITCH) + MIC_PITCH) % MIC_PITCH) / (MIC_PITCH / MIC_DIV);
  const R = 62;
  const tickEls: React.ReactNode[] = [];
  for (let k = -14; k <= 14; k++) {
    const idx = Math.round(tCont) + k;
    const th = (((idx - tCont) * 360) / MIC_DIV) * (Math.PI / 180);
    if (Math.abs(th) > 1.45) continue;
    const y = YS + R * Math.sin(th); const num = ((idx % MIC_DIV) + MIC_DIV) % MIC_DIV; const big = num % 5 === 0;
    tickEls.push(<line key={`t${idx}`} x1={edge + 5} x2={edge + (big ? 27 : 17)} y1={y} y2={y} stroke="#1c2228" strokeWidth={big ? 1.6 : 1.1} />);
    if (big) tickEls.push(<text key={`n${idx}`} x={edge + 32} y={y + 4} fontSize="11" fontWeight="700" fill="#1c2228">{num}</text>);
  }
  const sleeve: React.ReactNode[] = [];
  for (let h = 0; h <= 50; h++) {
    const mm = h * 0.5; const x = XSZ + mm * S; if (x > edge + 1) break; // hidden under the thimble beyond its edge
    const whole = h % 2 === 0;
    sleeve.push(<line key={`s${h}`} x1={x} x2={x} y1={whole ? YS - 20 : YS + 1} y2={whole ? YS - 1 : YS + 15} stroke="#1c2228" strokeWidth={whole ? 1.5 : 1.3} />);
    if (whole && mm % 5 === 0) sleeve.push(<text key={`st${h}`} x={x} y={YS - 25} fontSize="13" fontWeight="800" textAnchor="middle" fill="#1c2228">{mm}</text>);
  }
  const scene = (
    <>
      <MetalDefs id={id} />
      <path d={`M${XA - 20} ${YS + 14} L${XA - 20} ${YS - 62} Q${XA - 20} ${YS - 100} ${XA + 14} ${YS - 100} L${XSZ - 28} ${YS - 100} Q${XSZ - 14} ${YS - 100} ${XSZ - 14} ${YS - 70} L${XSZ - 14} ${YS - 30}`} fill="none" stroke="#3a444e" strokeWidth="26" strokeLinejoin="round" />
      <path d={`M${XA - 20} ${YS + 10} L${XA - 20} ${YS - 62} Q${XA - 20} ${YS - 100} ${XA + 14} ${YS - 100} L${XSZ - 28} ${YS - 100}`} fill="none" stroke="#6b7783" strokeWidth="3" opacity=".7" />
      <rect x={XA - 32} y={YS - 14} width="32" height="28" fill={`url(#${id}-steel)`} stroke="#4a545e" />
      {object && (object.kind === 'ball'
        ? <circle cx={XA + (object.mm * S) / 2} cy={YS} r={(object.mm * S) / 2} fill={`url(#${id}-ball)`} stroke="#3c444c" />
        : <rect x={XA} y={YS - 30} width={object.mm * S} height="60" rx="1" fill={`url(#${id}-rod)`} stroke="#3c444c" />)}
      <rect x={XA + open * S} y={YS - 8} width={Math.max(0, XSZ - 14 - (XA + open * S))} height="16" fill={`url(#${id}-steel)`} stroke="#4a545e" />
      <rect x={XSZ - 14} y={YS - 31} width={25 * S + 40} height="62" rx="2" fill={`url(#${id}-steel)`} stroke="#4a545e" strokeWidth="1.2" />
      <line x1={XSZ - 14} x2={XSZ + 25 * S + 26} y1={YS} y2={YS} stroke="#1c2228" strokeWidth="1.6" />
      {sleeve}
      <g onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onKeyDown={onKey} tabIndex={0} role="slider" aria-label="Thimble" aria-valuenow={Number(open.toFixed(2))} aria-valuemin={0} aria-valuemax={MAXOPEN} style={{ cursor: 'ns-resize', outline: 'none' }} data-testid="mic-thimble">
        <path d={`M${edge} ${YS - 66} L${edge + 4} ${YS - 70} L${edge + 130} ${YS - 70} L${edge + 130} ${YS + 70} L${edge + 4} ${YS + 70} L${edge} ${YS + 66} Z`} fill={`url(#${id}-steel)`} stroke="#4a545e" strokeWidth="1.2" />
        <path d={`M${edge + 4} ${YS - 70} L${edge + 4} ${YS + 70}`} stroke="#4a545e" />
        {tickEls}
        <rect x={edge + 130} y={YS - 52} width="46" height="104" rx="6" fill={`url(#${id}-dark)`} stroke="#222" />
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1={edge + 134 + i * 4.8} x2={edge + 134 + i * 4.8} y1={YS - 48} y2={YS + 48} stroke="#8a95a1" strokeWidth="1.4" />)}
        <rect x={edge} y={YS - 70} width="176" height="140" fill="transparent" />
      </g>
    </>
  );
  return (
    <div data-testid="micrometer" data-reading={r.reading.toFixed(3)} data-opening={open.toFixed(3)} data-zero-error={zeroError}>
      <svg viewBox="70 52 860 200" className="w-full select-none touch-none" role="img" aria-label="Micrometer screw gauge, least count 0.01 mm">{scene}</svg>
      <div className="tray p-2 mt-2">
        <div className="tray-title mb-1">Scale view (zoomed on sleeve and thimble)</div>
        <svg viewBox={`${edge - 150} ${YS - 78} 400 156`} className="w-full select-none touch-none rounded" style={{ background: '#2b3238', maxHeight: 250 }} role="img" aria-label="Zoomed micrometer scales">{scene}</svg>
      </div>
      <div className="flex gap-1.5 mt-2 flex-wrap items-center">
        <button className="gbtn" onClick={() => move(open - 0.5)} aria-label="Back off one turn">« 1 turn</button>
        <button className="gbtn" onClick={() => move(open - 0.01)} data-testid="mic-minus" aria-label="Turn back one division">‹ 0.01</button>
        <button className="gbtn" onClick={() => move(open + 0.01)} data-testid="mic-plus" aria-label="Turn forward one division">0.01 ›</button>
        <button className="gbtn" onClick={() => move(open + 0.5)} aria-label="Advance one turn">1 turn »</button>
        <button className="gbtn" onClick={() => move(0)} data-testid="mic-close">Close spindle</button>
        <span className="text-xs text-[rgb(var(--steel))]">Drag a thimble up/down to turn it · ↑ ↓ keys = 0.01 mm</span>
      </div>
    </div>
  );
}
