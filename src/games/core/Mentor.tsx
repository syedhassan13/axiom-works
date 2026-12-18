'use client';
import type { GameDef } from './types';

/** Mentor portrait: simple vector character (hair, face, goggles/headset per world). */
export function Mentor({ game, tone = 'info' }: { game: GameDef; tone?: 'info' | 'good' | 'bad' }) {
  const hue = game.mentor.hue;
  const mouth = tone === 'good' ? 'M22 38 Q28 44 34 38' : tone === 'bad' ? 'M22 41 Q28 37 34 41' : 'M23 40 L33 40';
  return (
    <svg width="44" height="44" viewBox="0 0 56 56" role="img" aria-label={game.mentor.name} className="shrink-0 rounded-md" style={{ background: 'rgb(var(--bench3))' }}>
      <circle cx="28" cy="58" r="22" fill={hue} />
      <rect x="23" y="38" width="10" height="9" fill="#d9a77c" />
      <ellipse cx="28" cy="27" rx="13" ry="14.5" fill="#e8b88d" />
      {game.subject === 'physics' && <path d="M13 24 Q14 10 28 10 Q43 10 43 24 Q38 16 28 16 Q18 16 13 24Z" fill="#2b2020" />}
      {game.subject === 'math' && <path d="M14 26 Q12 9 28 9 Q44 9 42 26 Q40 17 28 15 Q16 17 14 26Z" fill="#6b4a2b" />}
      {game.subject === 'cs' && <path d="M13 25 Q15 10 28 10 Q41 10 43 25 Q35 15 28 17 Q21 15 13 25Z" fill="#1f2a3a" />}
      {game.subject === 'physics' && <g><rect x="16" y="21" width="24" height="8" rx="4" fill="rgba(160,220,240,.35)" stroke="#9ab" strokeWidth="1.6" /><line x1="28" y1="21" x2="28" y2="29" stroke="#9ab" strokeWidth="1.4" /></g>}
      {game.subject === 'math' && <g fill="none" stroke="#8a6d3b" strokeWidth="1.6"><circle cx="22" cy="26" r="4.5" /><circle cx="34" cy="26" r="4.5" /><line x1="26.5" y1="26" x2="29.5" y2="26" /></g>}
      {game.subject === 'cs' && <g fill="none" stroke="#7bd" strokeWidth="2"><path d="M14 27 Q14 12 28 12 Q42 12 42 27" /><rect x="11" y="24" width="5" height="9" rx="2" fill="#7bd" /><path d="M16 34 Q18 40 24 42" /></g>}
      {game.subject !== 'physics' && game.subject !== 'math' ? null : null}
      <circle cx="22.5" cy="26.5" r="1.7" fill="#222" /><circle cx="33.5" cy="26.5" r="1.7" fill="#222" />
      <path d={mouth} stroke="#7a3d2b" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  );
}
