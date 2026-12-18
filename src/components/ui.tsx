'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import type { SubjectId } from '@/engine/types';

export const HUE: Record<SubjectId, string> = { physics: 'phy', math: 'mat', cs: 'cs' };
export const hueVar = (s: SubjectId) => `rgb(var(--${HUE[s]}))`;

export function Bar({ pct, color = 'rgb(var(--brand))', label }: { pct: number; color?: string; label?: string }) {
  const p = Math.max(0, Math.min(100, pct));
  return <div className="pb" role="progressbar" aria-valuenow={Math.round(p)} aria-valuemin={0} aria-valuemax={100} aria-label={label}><i style={{ width: `${p}%`, background: color }} /></div>;
}
export function Stars({ n, size = 18, max = 3 }: { n: number; size?: number; max?: number }) {
  return <span aria-label={`${n} of ${max} stars`} className="inline-flex gap-0.5">{Array.from({ length: max }, (_, i) => <span key={i} style={{ fontSize: size, filter: i < n ? 'none' : 'grayscale(1) opacity(.35)' }}>⭐</span>)}</span>;
}
export function Mascot({ size = 96, mood = 'happy' }: { size?: number; mood?: 'happy' | 'wow' | 'think' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className="floaty" role="img" aria-label="Axi the quantum mascot">
      <defs><radialGradient id="mg" cx="35%" cy="30%"><stop offset="0" stopColor="#c4b5fd" /><stop offset="0.6" stopColor="#8b5cf6" /><stop offset="1" stopColor="#4c1d95" /></radialGradient></defs>
      <ellipse cx="50" cy="52" rx="44" ry="16" fill="none" stroke="rgb(var(--phy))" strokeWidth="2" opacity=".6" transform="rotate(-20 50 52)" />
      <circle cx="50" cy="50" r="32" fill="url(#mg)" />
      <ellipse cx="50" cy="52" rx="44" ry="16" fill="none" stroke="rgb(var(--mat))" strokeWidth="2" opacity=".6" transform="rotate(25 50 52)" strokeDasharray="60 200" />
      <circle cx="39" cy="46" r="7" fill="white" /><circle cx="61" cy="46" r="7" fill="white" />
      <circle cx={mood === 'think' ? 41 : 40} cy={mood === 'think' ? 43 : 47} r="3.4" fill="#1e1b4b" /><circle cx={mood === 'think' ? 63 : 62} cy={mood === 'think' ? 43 : 47} r="3.4" fill="#1e1b4b" />
      {mood === 'wow' ? <ellipse cx="50" cy="62" rx="5" ry="6" fill="#1e1b4b" /> : <path d="M40 60 Q50 70 60 60" stroke="#1e1b4b" strokeWidth="3" fill="none" strokeLinecap="round" />}
      <circle cx="33" cy="58" r="4" fill="#f9a8d4" opacity=".7" /><circle cx="67" cy="58" r="4" fill="#f9a8d4" opacity=".7" />
    </svg>
  );
}
export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" role="img" aria-label="Axiom Works" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square">
      <path d="M4 5v22M4 8h24M10 8v6M16 8v4M22 8v6" /><path d="M14 27h14" stroke="rgb(var(--brand))" /><path d="M21 27V15" stroke="rgb(var(--brand))" />
    </svg>
  );
}
export function Logo({ size = 28 }: { size?: number }) {
  return <Link href="/" className="wordmark"><img width={size+8} height={size+8} src="/icon.svg" alt=""/>Axiom Works</Link>;
}
export function Pop({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  return <motion.div className={className} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.35 }}>{children}</motion.div>;
}
export function Confetti({ n = 60 }: { n?: number }) {
  const cols = ['#8b5cf6', '#22d3ee', '#fbb040', '#4ade80', '#fb7185', '#facc15'];
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-50" aria-hidden>
      {Array.from({ length: n }, (_, i) => {
        const left = (i * 37) % 100; const d = 1.6 + ((i * 13) % 10) / 6; const dl = ((i * 7) % 10) / 12;
        return <motion.i key={i} initial={{ y: -20, x: 0, rotate: 0, opacity: 1 }} animate={{ y: '105vh', x: ((i % 7) - 3) * 40, rotate: 540 + i * 11, opacity: 0.9 }} transition={{ duration: d, delay: dl, ease: 'easeIn' }}
          style={{ position: 'absolute', left: `${left}%`, width: 9, height: 14, background: cols[i % cols.length], borderRadius: 2 }} />;
      })}
    </div>
  );
}
export function Empty({ icon = '🗺️', title, hint, children }: { icon?: string; title: string; hint?: string; children?: React.ReactNode }) {
  return <div className="card p-8 text-center"><div className="text-5xl mb-2">{icon}</div><h3 className="font-extrabold text-lg">{title}</h3>{hint && <p className="text-mute text-sm mt-1">{hint}</p>}<div className="mt-4">{children}</div></div>;
}
