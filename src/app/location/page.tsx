'use client';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useStore } from '@/store/useStore';
import { getGame } from '@/games/registry';
import { getChapter } from '@/content';
import { Cover } from '@/components/Covers';
import { IcoStar, IcoPlay } from '@/components/Icons';
import { Mentor } from '@/games/core/Mentor';
import { RichText } from '@/components/RichText';

function Inner() {
  const sp = useSearchParams(); const game = getGame(sp.get('g') ?? '');
  const missions = useStore((s) => s.missions); const [sel, setSel] = useState(0);
  if (!game) return <p className="text-mute">Location not found. <Link className="underline" href="/worlds/">Back to the worlds</Link></p>;
  const hue = game.subject === 'physics' ? 'phy' : game.subject === 'math' ? 'mat' : 'cs';
  const rec = (i: number) => missions[`${game.id}:${game.missions[i].id}`];
  const m = game.missions[sel];
  const ch = game.chapters.map((c) => getChapter(c)).filter(Boolean);
  const n = game.missions.length; const W = 760, H = 160;
  const pts = game.missions.map((_, i) => ({ x: 60 + (i * (W - 120)) / Math.max(1, n - 1), y: 80 + (i % 2 ? 30 : -30) }));
  const d = pts.map((p, i) => (i === 0 ? `M${p.x} ${p.y}` : `C${(pts[i - 1].x + p.x) / 2} ${pts[i - 1].y} ${(pts[i - 1].x + p.x) / 2} ${p.y} ${p.x} ${p.y}`)).join(' ');
  return (
    <div>
      <div className={'banner location '+game.subject}>
        <div><Link href={'/worlds/?subject='+game.subject} className="font-bold underline">← Worlds</Link>
        <h1>{game.place}</h1><p>{game.title} · {game.tagline}</p></div>
        <Cover id={game.subject}/>
      </div>
      <div className="max-w-6xl mx-auto px-4 py-5 grid lg:grid-cols-[1fr_340px] gap-6">
        <div>
          <h2 className="text-xs font-bold tracking-widest text-mute mb-1">MISSION TRAIL</h2>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-3xl" role="group" aria-label="Mission trail">
            <path d={d} fill="none" stroke={`rgb(var(--${hue}) / .4)`} strokeWidth="5" strokeLinecap="round" strokeDasharray="1 11" />
            {pts.map((p, i) => {
              const r = rec(i); const active = sel === i; const above = i % 2 === 0;
              return (
                <g key={i} onClick={() => setSel(i)} style={{ cursor: 'pointer' }} role="button" aria-label={`Mission ${i + 1}: ${game.missions[i].title}`} aria-pressed={active} tabIndex={0} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSel(i)} data-testid={`node-${i}`}>
                  <circle cx={p.x} cy={p.y} r={active ? 26 : 22} fill={r ? `rgb(var(--${hue}))` : 'rgb(var(--panel))'} stroke={`rgb(var(--${hue}))`} strokeWidth={active ? 4 : 2.5} />
                  <text x={p.x} y={p.y + 6} textAnchor="middle" fontSize="18" fontWeight="800" fill={r ? '#06222a' : `rgb(var(--${hue}))`}>{i + 1}</text>
                  <text x={p.x} y={p.y + (above ? -36 : 48)} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="rgb(var(--ink))">{game.missions[i].title}</text>
                  {r && <text x={p.x} y={p.y + (above ? -50 : 62)} textAnchor="middle" fontSize="11" fill="rgb(var(--gold))">{'★'.repeat(r.stars)}{'☆'.repeat(3 - r.stars)}</text>}
                </g>
              );
            })}
          </svg>
          <section className="mt-4 max-w-2xl" aria-live="polite">
            <div className="text-xs font-bold tracking-widest text-mute">MISSION {sel + 1} · ABOUT {m.mins} MIN</div>
            <h3 className="font-black text-2xl mt-0.5">{m.title}</h3>
            <RichText text={m.brief} className="rich mt-2 text-[15px]" />
            <ul className="mt-3 grid gap-1">{m.objectives.map((o) => <li key={o.id} className="text-sm text-mute flex gap-2"><span style={{ color: `rgb(var(--${hue}))` }}>▸</span>{o.text}</li>)}</ul>
            <p className="text-sm mt-3"><b>You will discover:</b> <span className="text-mute">{m.teaches}</span></p>
            <div className="mt-4 flex items-center gap-3">
              <Link href={`/game/?g=${game.id}&m=${m.id}`} className="btn btn-primary" data-testid="play-mission"><IcoPlay size={16} /> {rec(sel) ? 'Play again' : 'Start mission'}</Link>
              {rec(sel) && <span className="text-sm text-gold flex items-center gap-1"><IcoStar size={16} filled />{rec(sel).stars}/3 best</span>}
            </div>
          </section>
        </div>
        <aside className="grid gap-4 content-start">
          <div className="flex gap-3 items-center border border-line rounded-lg p-3"><Mentor game={game} /><div><div className="font-bold leading-tight">{game.mentor.name}</div><div className="text-xs text-mute">{game.mentor.role} — your guide here</div></div></div>
          <div className="border border-line rounded-lg p-3">
            <h3 className="text-xs font-bold tracking-widest text-mute mb-1.5">TEXTBOOK</h3>
            <ul className="text-sm grid gap-1">{game.refs.map((r) => <li key={r}>{r}</li>)}</ul>
            {ch.map((c) => c && <Link key={c.id} href={`/chapter/?c=${c.id}`} className="text-sm underline mt-2 block" style={{ color: `rgb(var(--${hue}))` }}>Notes, simulations &amp; practice for Unit {c.num} →</Link>)}
          </div>
        </aside>
      </div>
    </div>
  );
}
export default function LocationPage() { return <Suspense><Inner /></Suspense>; }
