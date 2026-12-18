/** Original vector skylines for the three worlds (flat colour, no gradients). */
export function Skyline({ subject, className = '' }: { subject: 'physics' | 'math' | 'cs'; className?: string }) {
  if (subject === 'physics') return (
    <svg viewBox="0 0 400 160" className={className} role="img" aria-label="Physics world: laboratory skyline" preserveAspectRatio="xMidYMax slice">
      <rect width="400" height="160" fill="#10303b" />
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1="0" x2="400" y1={18 + i * 16} y2={18 + i * 16} stroke="#164553" strokeWidth="1" />)}
      <circle cx="320" cy="44" r="22" fill="none" stroke="#4cc9e0" strokeWidth="1.5" opacity=".7" /><ellipse cx="320" cy="44" rx="34" ry="9" fill="none" stroke="#4cc9e0" strokeWidth="1.5" opacity=".7" /><ellipse cx="320" cy="44" rx="34" ry="9" fill="none" stroke="#4cc9e0" strokeWidth="1.5" opacity=".7" transform="rotate(60 320 44)" /><circle cx="320" cy="44" r="4" fill="#4cc9e0" />
      <path d="M0 150 L0 108 L38 108 L38 92 L96 92 L96 76 Q130 50 164 76 L164 96 L230 96 L230 118 L290 118 L290 100 L340 100 L340 120 L400 120 L400 160 L0 160Z" fill="#1c4a58" />
      <path d="M0 160 L0 130 L60 130 L60 118 L120 118 L120 136 L200 136 L200 124 L260 124 L260 140 L400 140 L400 160Z" fill="#14343f" />
      <rect x="246" y="48" width="3" height="52" fill="#9aa7b3" /><path d="M236 60 l24 0 M240 72 l16 0 M244 84 l8 0" stroke="#9aa7b3" strokeWidth="2" />
      <g stroke="#cbd3da" strokeWidth="1.5"><line x1="190" y1="30" x2="190" y2="76" /><line x1="190" y1="76" x2="172" y2="64" /></g><circle cx="172" cy="64" r="6" fill="#c9a24a" />
      {[104, 120, 136].map((x) => <rect key={x} x={x} y="98" width="8" height="12" fill="#f0e0a0" opacity=".9" />)}
    </svg>
  );
  if (subject === 'math') return (
    <svg viewBox="0 0 400 160" className={className} role="img" aria-label="Mathematics world: geometric terraces" preserveAspectRatio="xMidYMax slice">
      <rect width="400" height="160" fill="#3a2d12" />
      <path d="M0 60 Q 40 20 80 60 T 160 60 T 240 60 T 320 60 T 400 60" fill="none" stroke="#6b5420" strokeWidth="2" /><path d="M0 100 H400 M200 10 V160" stroke="#54421a" strokeWidth="1" />
      <polygon points="60,52 82,52 71,34" fill="#f0b44c" /><rect x="300" y="30" width="22" height="22" fill="none" stroke="#f0b44c" strokeWidth="2" transform="rotate(18 311 41)" /><circle cx="228" cy="34" r="11" fill="none" stroke="#f0b44c" strokeWidth="2" /><path d="M120 40 l14 -12 l14 12 l-14 12z" fill="none" stroke="#f0b44c" strokeWidth="2" />
      <path d="M0 160 L0 128 L70 128 L70 112 L130 112 L130 96 L200 96 L200 80 L270 80 L270 100 L330 100 L330 120 L400 120 L400 160Z" fill="#7a5c1c" />
      <path d="M0 160 L0 144 L100 144 L100 130 L180 130 L180 116 L300 116 L300 136 L400 136 L400 160Z" fill="#5a4414" />
      <g stroke="#f0b44c" strokeWidth="1.5" fill="none"><path d="M205 96 L235 62 L265 96" /><line x1="235" y1="62" x2="235" y2="96" /></g>
    </svg>
  );
  return (
    <svg viewBox="0 0 400 160" className={className} role="img" aria-label="Computer Science world: circuit city" preserveAspectRatio="xMidYMax slice">
      <rect width="400" height="160" fill="#0f2a1c" />
      {[[10, 70, 30], [46, 48, 36], [88, 82, 28], [122, 40, 40], [170, 66, 30], [206, 30, 34], [246, 74, 32], [284, 52, 36], [326, 78, 26], [358, 58, 34]].map(([x, y, w], i) => (
        <g key={i}><rect x={x} y={y} width={w} height={160 - y} fill={i % 2 ? '#1c4a30' : '#175a35'} />{Array.from({ length: 5 }, (_, k) => <rect key={k} x={x + 5 + (k % 2) * 12} y={y + 8 + Math.floor(k / 2) * 14} width="6" height="6" fill={(i + k) % 3 ? '#6ed68c' : '#0f2a1c'} />)}</g>))}
      <path d="M0 140 H60 V128 H120 V146 H200 V132 H260 V148 H330 V136 H400" fill="none" stroke="#6ed68c" strokeWidth="1.5" /><circle cx="60" cy="128" r="3" fill="#6ed68c" /><circle cx="200" cy="146" r="3" fill="#6ed68c" /><circle cx="330" cy="148" r="3" fill="#6ed68c" />
      <line x1="228" y1="30" x2="228" y2="12" stroke="#6ed68c" /><circle cx="228" cy="10" r="3" fill="#6ed68c" />
    </svg>
  );
}
