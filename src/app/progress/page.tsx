'use client';
import Link from 'next/link';
import { useStore } from '@/store/useStore';
import { CHAPTERS, SUBJECTS, chaptersOf } from '@/content';
import { Bar, hueVar } from '@/components/ui';
import { Donut, MiniBars } from '@/components/Charts';
import { MAX_STARS, chMastery, chapterStars, conceptRows, lastDays, subjectMastery } from '@/lib/stats';
import { MASTERY_LABEL } from '@/engine/mastery';

export default function Progress() {
  const s = useStore();
  const days = lastDays(s, 14);
  const hist = s.history;
  const acc = (sub: string) => { const st = (s.stats as any)[sub]; return st.answered ? Math.round((st.correct / st.answered) * 100) : 0; };
  const rows = conceptRows(s).filter((r) => r.m);
  return (
    <div className="grid gap-6">
      <h1 className="font-display font-black text-3xl">📊 My progress</h1>
      <div className="grid md:grid-cols-3 gap-4">{SUBJECTS.map((sub) => (
        <div key={sub.id} className="card p-4 flex items-center gap-4"><Donut pct={subjectMastery(s, sub.id) * 100} color={hueVar(sub.id)} /><div><div className="font-black" style={{ color: hueVar(sub.id) }}>{sub.name}</div><div className="text-sm text-mute">{(s.stats as any)[sub.id].answered} answered · {acc(sub.id)}% accuracy</div></div></div>))}</div>
      <div className="card p-5"><h2 className="font-extrabold mb-2">Activity — last 14 days</h2><MiniBars data={days.map((d) => ({ label: d.day, a: d.answered, b: d.correct }))} /></div>
      <div className="card p-5 overflow-x-auto"><h2 className="font-extrabold mb-2">Chapter-by-chapter</h2>
        <table className="w-full text-sm"><thead><tr className="text-left text-mute text-xs"><th className="py-1">Chapter</th><th>Mastery</th><th>Stars</th><th>Best exam</th><th>Learned</th></tr></thead><tbody>
          {SUBJECTS.flatMap((sub) => chaptersOf(sub.id)).map((c) => { const p = s.progress[c.id]; return (
            <tr key={c.id} className="border-t border-line"><td className="py-2"><Link className="hover:underline font-bold" href={`/chapter/?c=${c.id}`}>{c.icon} {c.title}</Link></td><td className="w-40"><Bar pct={chMastery(s, c) * 100} color={hueVar(c.subject)} /></td><td>⭐ {chapterStars(s, c)}/{MAX_STARS}</td><td>{p?.bestExam !== undefined ? p.bestExam + '%' : '–'}</td><td>{p?.learned.length ?? 0}/{c.concepts.length}</td></tr>); })}</tbody></table></div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card p-5"><h2 className="font-extrabold mb-2">Concept mastery</h2>{rows.length === 0 ? <p className="text-sm text-mute">No data yet — play a level!</p> : <div className="grid gap-2 max-h-96 overflow-auto pr-2">{rows.sort((a, b) => a.m!.m - b.m!.m).map((r) => <div key={r.ch.id + r.concept.id}><div className="flex justify-between text-xs"><span>{r.concept.title} <span className="text-mute">· {r.ch.title}</span></span><span className="text-mute">{MASTERY_LABEL[r.level]} · {r.m!.correct}/{r.m!.n}</span></div><Bar pct={r.m!.m * 100} color={hueVar(r.ch.subject)} /></div>)}</div>}</div>
        <div className="card p-5"><h2 className="font-extrabold mb-2">Recent sessions</h2>{s.results.length === 0 ? <p className="text-sm text-mute">No sessions yet.</p> : <ul className="grid gap-1.5 text-sm max-h-96 overflow-auto">{[...s.results].reverse().slice(0, 30).map((r, i) => <li key={i} className="flex justify-between gap-2 rounded-lg bg-panel2 px-3 py-1.5"><span>{CHAPTERS.find((c) => c.id === r.ch)?.icon} {r.mode}</span><span className="text-mute">{r.correct}/{r.total} · +{r.xp} XP · {'⭐'.repeat(r.stars)}</span></li>)}</ul>}</div>
      </div>
      <div className="card p-5"><div className="flex justify-between items-center"><h2 className="font-extrabold">Incorrect answer history</h2><Link href="/revise/?t=mistakes" className="btn btn-ghost !py-1.5">Open mistake notebook</Link></div><p className="text-sm text-mute mt-1">{hist.filter((h) => !h.ok).length} incorrect of {hist.length} recorded answers · {Object.keys(s.wrong).length} still to fix.</p></div>
    </div>
  );
}
