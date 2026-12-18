'use client';
import Link from 'next/link';
import { useStore } from '@/store/useStore';
import { Pop } from '@/components/ui';

const MODES = [
  { icon: '🗺️', name: 'Adventure', desc: 'Chapter maps, 4 levels and a boss in every unit.', href: '/subject/?s=physics', extra: [['Physics', '/subject/?s=physics'], ['Maths', '/subject/?s=math'], ['CS', '/subject/?s=cs']] },
  { icon: '📖', name: 'Learn', desc: 'Concept lessons with formulas, common traps and a quick check. Open any chapter → Learn.', href: '/subject/?s=physics' },
  { icon: '🏋️', name: 'Practice', desc: 'Adaptive and unlimited. Difficulty follows your mastery.', href: '/play/?m=practice' },
  { icon: '⏱️', name: 'Challenge', desc: 'Timed hard round. Timing out never hurts your mastery.', href: '/play/?m=challenge', extra: [['Physics', '/play/?m=challenge&s=physics'], ['Maths', '/play/?m=challenge&s=math'], ['CS', '/play/?m=challenge&s=cs']] },
  { icon: '📝', name: 'Exam', desc: 'FBISE-style assessment, no hints, full review at the end.', href: '/play/?m=exam', extra: [['Physics', '/play/?m=exam&s=physics'], ['Maths', '/play/?m=exam&s=math'], ['CS', '/play/?m=exam&s=cs']] },
  { icon: '🔁', name: 'Revision', desc: 'Formula sheets, concept summaries and your mistake notebook.', href: '/revise/' },
  { icon: '🎯', name: 'Weakness Training', desc: 'We find your weakest concepts and drill them, easiest first.', href: '/play/?m=weakness' },
  { icon: '🧪', name: 'Simulation Lab', desc: 'Free exploration of 30+ interactive labs and mini-games.', href: '/sim/' },
  { icon: '📅', name: 'Daily Challenge', desc: 'Six mixed questions, new every day. Protects your streak.', href: '/play/?m=daily' },
  { icon: '📊', name: 'My Progress', desc: 'Mastery, accuracy, history and recommendations.', href: '/progress/' },
] as { icon: string; name: string; desc: string; href: string; extra?: string[][] }[];

export default function Modes() {
  const wrong = Object.keys(useStore((s) => s.wrong)).length;
  return (
    <div>
      <h1 className="font-display font-black text-3xl mb-1">Practice arcade</h1>
      <p className="text-mute mb-5">Choose a mode to study, experiment or test yourself.</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {MODES.map((m, i) => (
          <Pop key={m.name} delay={i * 0.03}>
            <div className="card card-hover p-5 h-full flex flex-col">
              <Link href={m.href} className="block flex-1"><div className={'ticket '+['physics','math','cs'][i%3]}>MODE {String(i+1).padStart(2,'0')} ↗</div><h2 className="font-black text-xl mt-1">{m.name}{m.name === 'Revision' && wrong > 0 && <span className="chip ml-2 !border-bad/60">{wrong}</span>}</h2><p className="text-sm text-mute mt-1">{m.desc}</p></Link>
              {m.extra && <div className="flex gap-2 mt-3 flex-wrap">{m.extra.map(([l, h]) => <Link key={l} href={h} className="chip hover:border-[rgb(var(--brand))]">{l}</Link>)}</div>}
            </div>
          </Pop>
        ))}
      </div>
    </div>
  );
}
