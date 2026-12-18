'use client';
export function MiniBars({ data, color = 'rgb(var(--brand))' }: { data: { label: string; a: number; b?: number }[]; color?: string }) {
  const max = Math.max(1, ...data.map((d) => d.a));
  return (
    <div className="flex items-end gap-1.5 h-32" role="img" aria-label="Questions answered per day">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center justify-end h-full" title={`${d.label}: ${d.a} answered${d.b !== undefined ? `, ${d.b} correct` : ''}`}>
          <div className="w-full rounded-t-md relative overflow-hidden" style={{ height: `${(d.a / max) * 100}%`, minHeight: d.a ? 4 : 2, background: 'rgb(var(--panel2))' }}>
            {d.b !== undefined && <div className="absolute bottom-0 inset-x-0" style={{ height: `${d.a ? (d.b / d.a) * 100 : 0}%`, background: color }} />}
          </div>
          <span className="text-[9px] text-mute mt-1">{d.label.slice(8)}</span>
        </div>
      ))}
    </div>
  );
}
export function Donut({ pct, size = 84, color = 'rgb(var(--brand))', label }: { pct: number; size?: number; color?: string; label?: string }) {
  const r = size / 2 - 8, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} role="img" aria-label={`${Math.round(pct)}% ${label ?? ''}`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--panel2))" strokeWidth="9" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(Math.min(100, pct) / 100) * c} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dasharray .8s' }} />
      <text x="50%" y="52%" textAnchor="middle" dominantBaseline="middle" fontWeight="900" fontSize={size / 4.2} fill="rgb(var(--ink))">{Math.round(pct)}%</text>
    </svg>
  );
}
