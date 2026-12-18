'use client';
import { useState } from 'react';
import { RichText } from '@/components/RichText';

export function Sheet({ title, children, tone }: { title: string; children: React.ReactNode; tone?: 'ok' | 'warn' }) {
  return <section className="tray p-3" style={tone === 'ok' ? { borderColor: 'rgb(var(--sig-ok))' } : undefined}><h3 className="tray-title mb-2">{title}</h3>{children}</section>;
}
export function NumField({ label, unit, value, set, testid, placeholder, disabled }: { label: string; unit?: string; value: string; set: (v: string) => void; testid?: string; placeholder?: string; disabled?: boolean }) {
  return (
    <label className="block">
      <span className="text-xs text-[rgb(var(--steel))] block mb-1">{label}</span>
      <span className="flex items-center gap-1.5"><input className="gfield" inputMode="decimal" value={value} disabled={disabled} onChange={(e) => set(e.target.value)} placeholder={placeholder} data-testid={testid} aria-label={label} />{unit && <span className="text-xs text-[rgb(var(--steel))] whitespace-nowrap">{unit}</span>}</span>
    </label>
  );
}
/** counts wrong submissions so stars can reflect carefulness without punishing exploration */
export function useWrong() { const [n, setN] = useState(0); return { n, bump: () => setN((x) => x + 1) }; }
export const starsFor = (wrong: number, a = 1, b = 4): 1 | 2 | 3 => (wrong <= a ? 3 : wrong <= b ? 2 : 1);
export const num = (s: string) => { const v = parseFloat(s.replace(',', '.')); return Number.isFinite(v) ? v : NaN; };
export const near = (a: number, b: number, relTol: number, abs = 0) => Math.abs(a - b) <= Math.max(Math.abs(b) * relTol, abs);
export function Md({ children, className = '' }: { children: string; className?: string }) { return <RichText text={children} className={`rich text-sm ${className}`} />; }
