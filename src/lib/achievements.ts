import type { State } from '@/store/useStore';
import { levelFromXP } from '@/engine/scoring';

export interface Achievement { id: string; name: string; desc: string; icon: string; check: (s: State) => boolean }
const stars = (s: State) => Object.values(s.progress).reduce((t, p) => t + Object.values(p.stars).reduce((a, b) => a + b, 0), 0);
const bosses = (s: State, sub?: string) => Object.entries(s.progress).filter(([k, p]) => (!sub || k.startsWith(sub)) && (p.stars.boss ?? 0) > 0).length;
const answered = (s: State) => s.stats.physics.answered + s.stats.math.answered + s.stats.cs.answered;

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-steps', name: 'First Steps', desc: 'Answer your first question.', icon: '👣', check: (s) => answered(s) >= 1 },
  { id: 'warm-up', name: 'Warming Up', desc: 'Answer 25 questions.', icon: '🔥', check: (s) => answered(s) >= 25 },
  { id: 'centurion', name: 'Centurion', desc: 'Answer 100 questions.', icon: '💯', check: (s) => answered(s) >= 100 },
  { id: 'grind', name: 'Question Machine', desc: 'Answer 500 questions.', icon: '⚙️', check: (s) => answered(s) >= 500 },
  { id: 'streak-3', name: 'On a Roll', desc: 'Reach a 3-day streak.', icon: '📆', check: (s) => s.streak.best >= 3 },
  { id: 'streak-7', name: 'Week Warrior', desc: 'Reach a 7-day streak.', icon: '🗓️', check: (s) => s.streak.best >= 7 },
  { id: 'streak-30', name: 'Unstoppable', desc: 'Reach a 30-day streak.', icon: '🚀', check: (s) => s.streak.best >= 30 },
  { id: 'lvl-5', name: 'Level 5', desc: 'Reach student level 5.', icon: '⭐', check: (s) => levelFromXP(s.xp).level >= 5 },
  { id: 'lvl-10', name: 'Level 10', desc: 'Reach student level 10.', icon: '🌟', check: (s) => levelFromXP(s.xp).level >= 10 },
  { id: 'star-10', name: 'Star Collector', desc: 'Earn 10 stars.', icon: '✨', check: (s) => stars(s) >= 10 },
  { id: 'star-50', name: 'Constellation', desc: 'Earn 50 stars.', icon: '🌌', check: (s) => stars(s) >= 50 },
  { id: 'boss-1', name: 'Boss Slayer', desc: 'Defeat your first chapter boss.', icon: '⚔️', check: (s) => bosses(s) >= 1 },
  { id: 'boss-5', name: 'Dragon Hunter', desc: 'Defeat 5 chapter bosses.', icon: '🐉', check: (s) => bosses(s) >= 5 },
  { id: 'boss-phy', name: 'Physics Champion', desc: 'Defeat 5 Physics bosses.', icon: '⚛️', check: (s) => bosses(s, 'phy') >= 5 },
  { id: 'boss-mat', name: 'Math Champion', desc: 'Defeat 4 Mathematics bosses.', icon: '∑', check: (s) => bosses(s, 'mat') >= 4 },
  { id: 'boss-cs', name: 'CS Champion', desc: 'Defeat 4 Computer Science bosses.', icon: '💻', check: (s) => bosses(s, 'cs') >= 4 },
  { id: 'all-subjects', name: 'Triple Threat', desc: 'Answer correctly in all three subjects.', icon: '🔱', check: (s) => s.stats.physics.correct > 0 && s.stats.math.correct > 0 && s.stats.cs.correct > 0 },
  { id: 'perfect', name: 'Flawless', desc: 'Finish a session with 3 stars and 100% accuracy.', icon: '💎', check: (s) => s.results.some((r) => r.stars === 3 && r.correct === r.total && r.total >= 5) },
  { id: 'exam-80', name: 'Exam Ace', desc: 'Score 80%+ in an exam.', icon: '🎓', check: (s) => s.results.some((r) => r.mode === 'exam' && r.correct / Math.max(1, r.total) >= 0.8) },
  { id: 'daily-1', name: 'Daily Dose', desc: 'Complete a Daily Challenge.', icon: '🎯', check: (s) => Object.keys(s.daily).length >= 1 },
  { id: 'daily-7', name: 'Daily Devotee', desc: 'Complete 7 Daily Challenges.', icon: '🏅', check: (s) => Object.keys(s.daily).length >= 7 },
  { id: 'learner', name: 'Curious Mind', desc: 'Read 10 concept lessons.', icon: '📚', check: (s) => Object.values(s.progress).reduce((t, p) => t + p.learned.length, 0) >= 10 },
  { id: 'lab-rat', name: 'Lab Rat', desc: 'Try 5 simulations.', icon: '🧪', check: (s) => Object.values(s.progress).reduce((t, p) => t + p.simsUsed.length, 0) >= 5 },
  { id: 'comeback', name: 'Comeback Kid', desc: 'Clear a mistake from your Revision list.', icon: '🔁', check: (s) => s.history.some((h, i) => h.ok && s.history.slice(0, i).some((p) => p.qid === h.qid && !p.ok)) },
  { id: 'master', name: 'Concept Master', desc: 'Master any concept (85%+ over 4+ attempts).', icon: '🧠', check: (s) => Object.values(s.mastery).some((m) => m.m >= 0.85 && m.n >= 4) },
];
export function evaluate(s: State): Achievement[] {
  return ACHIEVEMENTS.filter((a) => !s.achievements[a.id] && a.check(s));
}
