'use client';
import Link from 'next/link';
import { useStore, useLevel } from '@/store/useStore';
import { rankFor } from '@/engine/scoring';
import { GAMES } from '@/games/registry';
import { Bar } from '@/components/ui';
import { IcoFlame, IcoPlay, IcoStar } from '@/components/Icons';
import { dayKey } from '@/engine/rng';

export default function Base() {
  const s = useStore(); const lv = useLevel();
  const all = GAMES.flatMap((g) => g.missions.map((m) => ({ g, m, rec: s.missions[`${g.id}:${m.id}`] })));
  const recent = all.filter((x) => x.rec).sort((a, b) => b.rec!.done - a.rec!.done);
  const next = all.find((x) => !x.rec) ?? all[0];
  const resume = recent[0] ?? { g: next.g, m: next.m, rec: undefined };
  const stars = all.reduce((a, x) => a + (x.rec?.stars ?? 0), 0); const done = recent.length;
  const daily = s.daily[dayKey()];
  return (
    <div className="grid gap-8">
      <section className="flex flex-wrap items-end gap-x-8 gap-y-3 border-b border-line pb-5">
        <div className="min-w-[220px]"><div className="text-xs font-bold tracking-widest text-mute">WELCOME BACK</div><h1 className="font-black text-3xl leading-tight">{s.profile?.name}</h1>
          <div className="text-sm text-mute">Level {lv.level} · {rankFor(lv.level)}</div></div>
        <div className="grow max-w-md"><div className="flex justify-between text-xs text-mute mb-1"><span>{lv.into} / {lv.need} XP to level {lv.level + 1}</span><span>{s.xp} XP total</span></div><Bar pct={lv.pct * 100} color="rgb(var(--gold))" label="XP progress" /></div>
        <dl className="flex gap-6 text-sm"><div><dt className="text-mute text-xs">Streak</dt><dd className="font-black flex items-center gap-1"><IcoFlame size={15} />{s.streak.count} d</dd></div><div><dt className="text-mute text-xs">Missions</dt><dd className="font-black">{done}/{all.length}</dd></div><div><dt className="text-mute text-xs">Stars</dt><dd className="font-black flex items-center gap-1"><IcoStar size={15} filled className="text-gold" />{stars}</dd></div></dl>
      </section>

      <section aria-labelledby="cont" className="card p-5">
        <h2 id="cont" className="text-xs font-bold tracking-widest text-mute mb-2">{recent.length ? 'PICK UP WHERE YOU LEFT OFF' : 'START HERE'}</h2>
        <div className="flex flex-wrap items-center gap-4 border-l-4 pl-4" style={{ borderColor: `rgb(var(--${resume.g.subject === 'physics' ? 'phy' : resume.g.subject === 'math' ? 'mat' : 'cs'}))` }}>
          <div className="min-w-[240px] grow"><div className="text-xs text-mute">{resume.g.place}</div><div className="font-black text-xl">{recent.length ? resume.m.title : 'First Light: the Vernier caliper'}</div>
            <p className="text-sm text-mute max-w-xl">{recent.length ? `You earned ${resume.rec?.stars}/3 stars here. Replay for a better result or move on.` : 'Learn to read the instruments every other measurement in physics relies on.'}</p></div>
          <Link href={`/game/?g=${recent.length ? resume.g.id : next.g.id}&m=${recent.length ? resume.m.id : next.m.id}`} className="btn btn-primary" data-testid="resume"><IcoPlay size={16} /> {recent.length ? 'Replay' : 'Start mission'}</Link>
          {recent.length > 0 && next.rec === undefined && <Link href={`/game/?g=${next.g.id}&m=${next.m.id}`} className="btn btn-ghost">Next: {next.m.title}</Link>}
        </div>
      </section>

      <section aria-labelledby="loc"><h2 id="loc" className="text-xs font-bold tracking-widest text-mute mb-2">MISSION LIBRARY</h2>
        <ul className="grid md:grid-cols-2 gap-3">
          {GAMES.map((g) => { const d = g.missions.filter((m) => s.missions[`${g.id}:${m.id}`]).length; return (
            <li key={g.id} className="card card-hover px-3"><Link href={`/location/?g=${g.id}`} className="flex items-center gap-4 py-3 hover:bg-panel2 px-2 -mx-2 rounded transition-colors">
              <span className="w-1.5 h-9 rounded" style={{ background: `rgb(var(--${g.subject === 'physics' ? 'phy' : g.subject === 'math' ? 'mat' : 'cs'}))` }} aria-hidden />
              <div className="grow"><div className="font-bold leading-tight">{g.place} <span className="text-mute font-normal">· {g.title}</span></div><div className="text-xs text-mute">{g.tagline}</div></div>
              <div className="text-sm text-mute whitespace-nowrap">{d}/{g.missions.length}</div></Link></li>); })}
        </ul>
        <Link href="/worlds/" className="text-sm underline mt-2 inline-block">Open the world map →</Link>
      </section>

      <section aria-labelledby="prac" className=" card p-5"><h2 id="prac" className="text-xs font-bold tracking-widest text-mute mb-2">OPTIONAL PRACTICE</h2>
        <p className="text-sm text-mute max-w-2xl mb-2">Short question sets for exam revision. They are a check on what you learned in the missions — not the main way to learn.</p>
        <div className="flex flex-wrap gap-2"><Link href="/play/?m=daily" className="btn btn-ghost">{daily ? 'Daily set (done)' : 'Daily set'}</Link><Link href="/play/?m=weakness" className="btn btn-ghost">Weak spots</Link><Link href="/modes/" className="btn btn-ghost">All practice modes</Link></div>
      </section>
    </div>
  );
}
