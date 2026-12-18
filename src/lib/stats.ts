import type { Chapter, SubjectId } from '@/engine/types';
import { CHAPTERS, chaptersOf } from '@/content';
import { chapterMastery, mkey, masteryLevel } from '@/engine/mastery';
import type { State } from '@/store/useStore';
import { dayKey } from '@/engine/rng';

export const LEVEL_KEYS = ['L1', 'L2', 'L3', 'L4', 'boss'];
export function chapterStars(s: State, ch: Chapter) {
  const p = s.progress[ch.id];
  return LEVEL_KEYS.reduce((t, k) => t + (p?.stars[k] ?? 0), 0);
}
export const MAX_STARS = LEVEL_KEYS.length * 3;
export function chMastery(s: State, ch: Chapter) { return chapterMastery(ch.id, ch.concepts.map((c) => c.id), s.mastery); }
export function subjectMastery(s: State, sub: SubjectId) {
  const chs = chaptersOf(sub);
  if (!chs.length) return 0;
  return chs.reduce((t, c) => t + chMastery(s, c), 0) / chs.length;
}
export function chapterDone(s: State, ch: Chapter) { return (s.progress[ch.id]?.stars.boss ?? 0) > 0; }
export function conceptRows(s: State, sub?: SubjectId) {
  return CHAPTERS.filter((c) => !sub || c.subject === sub).flatMap((c) => c.concepts.map((k) => {
    const m = s.mastery[mkey(c.id, k.id)];
    return { ch: c, concept: k, m, level: masteryLevel(m) };
  }));
}
export function strongWeak(s: State) {
  const rows = conceptRows(s).filter((r) => r.m && r.m.n >= 2);
  const sorted = [...rows].sort((a, b) => b.m!.m - a.m!.m);
  return { strong: sorted.slice(0, 5), weak: [...sorted].reverse().filter((r) => r.m!.m < 0.65).slice(0, 5) };
}
export function lastDays(s: State, n = 14) {
  const out: { day: string; answered: number; correct: number }[] = [];
  for (let i = n - 1; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); out.push({ day: dayKey(d), answered: 0, correct: 0 }); }
  const idx = new Map(out.map((o, i) => [o.day, i]));
  for (const h of s.history) { const k = dayKey(new Date(h.t)); const i = idx.get(k); if (i !== undefined) { out[i].answered++; if (h.ok) out[i].correct++; } }
  return out;
}
export function recommend(s: State): { title: string; why: string; href: string; icon: string }[] {
  const recs: { title: string; why: string; href: string; icon: string }[] = [];
  const wrongN = Object.keys(s.wrong).length;
  const { weak } = strongWeak(s);
  if (weak[0]) recs.push({ title: `Strengthen: ${weak[0].concept.title}`, why: `${weak[0].ch.title} · mastery ${Math.round(weak[0].m!.m * 100)}%`, href: `/play/?c=${weak[0].ch.id}&m=practice&k=${weak[0].concept.id}`, icon: '🎯' });
  if (wrongN > 0) recs.push({ title: `Revise ${wrongN} missed question${wrongN > 1 ? 's' : ''}`, why: 'Turn old mistakes into points', href: '/play/?m=revision', icon: '🔁' });
  const last = Object.entries(s.progress).sort((a, b) => b[1].lastPlayed - a[1].lastPlayed)[0];
  if (last) {
    const ch = CHAPTERS.find((c) => c.id === last[0]);
    if (ch) { const nextLvl = ['L1', 'L2', 'L3', 'L4'].find((k) => !(last[1].stars[k] > 0)); recs.push(nextLvl ? { title: `Continue ${ch.title}`, why: `Next up: level ${nextLvl.slice(1)}`, href: `/play/?c=${ch.id}&m=level&l=${nextLvl.slice(1)}`, icon: '▶️' } : { title: `Boss battle: ${ch.boss.name}`, why: ch.title, href: `/play/?c=${ch.id}&m=boss`, icon: ch.boss.emoji }); }
  }
  const fresh = CHAPTERS.find((c) => !s.progress[c.id]);
  if (fresh) recs.push({ title: `Discover: ${fresh.title}`, why: 'A chapter you have not started', href: `/chapter/?c=${fresh.id}`, icon: fresh.icon });
  return recs.slice(0, 4);
}
