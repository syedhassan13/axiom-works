import type { ReactNode } from 'react';

/** Small shared SVG art helpers for the physics scenes (workshop palette; flat, no glow). */
export const VW = 1000;
export const Mono = ({ x, y, children, fill = '#cbd3da', size = 12, anchor = 'start' }: { x: number; y: number; children: ReactNode; fill?: string; size?: number; anchor?: 'start' | 'middle' | 'end' }) => (
  <text x={x} y={y} fill={fill} fontSize={size} textAnchor={anchor} fontFamily="Consolas, ui-monospace, monospace">{children}</text>
);
export const Water = ({ y, h, w = VW }: { y: number; h: number; w?: number }) => <g><rect x="0" y={y} width={w} height={h} fill="#2f7fa8" opacity=".82" /><rect x="0" y={y} width={w} height="5" fill="#8fc7e6" opacity=".7" /></g>;
export const Backdrop = ({ h, ground }: { h: number; ground?: number }) => (
  <g><rect width={VW} height={h} fill="#16222b" />{Array.from({ length: Math.floor(h / 40) }, (_, i) => <line key={i} x1="0" x2={VW} y1={20 + i * 40} y2={20 + i * 40} stroke="#1d2e3a" />)}
    {ground != null && <g><rect y={ground} width={VW} height={h - ground} fill="#2b343c" /><rect y={ground} width={VW} height="3" fill="#59636e" /></g>}</g>
);
/** Resistor zig-zag between (x1,y) and (x2,y). */
export const ResistorSym = ({ x1, x2, y, label, color = '#cbd3da' }: { x1: number; x2: number; y: number; label?: string; color?: string }) => {
  const n = 6, w = (x2 - x1 - 20) / n; let d = `M${x1} ${y} L${x1 + 10} ${y}`;
  for (let i = 0; i < n; i++) d += ` L${x1 + 10 + w * (i + 0.5)} ${y + (i % 2 ? 9 : -9)}`;
  d += ` L${x2 - 10} ${y} L${x2} ${y}`;
  return <g><path d={d} fill="none" stroke={color} strokeWidth="2.2" strokeLinejoin="round" />{label && <Mono x={(x1 + x2) / 2} y={y - 16} anchor="middle" size={12} fill={color}>{label}</Mono>}</g>;
};

/** Fixed pseudo-random star field (stable between renders). */
const STARS = (() => { let a = 12345; const r = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return Array.from({ length: 46 }, () => ({ x: r() * VW, y: r(), r: 0.6 + r() * 1.2, o: 0.3 + r() * 0.5 })); })();
export const Stars = ({ h }: { h: number }) => <g>{STARS.map((s, i) => <circle key={i} cx={s.x} cy={s.y * h} r={s.r} fill="#aab6c4" opacity={s.o} />)}</g>;
