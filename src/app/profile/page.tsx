'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import { useStore, useLevel } from '@/store/useStore';
import { ACHIEVEMENTS } from '@/lib/achievements';
import { COSMETICS, avatarOf } from '@/lib/cosmetics';
import { Bar } from '@/components/ui';
import { rankFor } from '@/engine/scoring';
import { sfx } from '@/lib/sound';

export default function Profile() {
  const s = useStore(); const lv = useLevel(); const fileRef = useRef<HTMLInputElement>(null); const [msg, setMsg] = useState('');
  const unlocked = Object.keys(s.achievements).length;
  const exportData = () => {
    const data = JSON.stringify({ ...s, hydrated: undefined }, (_k, v) => (typeof v === 'function' ? undefined : v));
    const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'axiom-quest-backup.json'; a.click(); URL.revokeObjectURL(url);
  };
  const importData = async (f?: File) => { if (!f) return; setMsg(s.importData(await f.text()) ? '✅ Progress restored.' : '❌ That file is not a valid backup.'); };
  return (
    <div className="grid gap-6">
      <div className="card p-5 flex flex-wrap items-center gap-5">
        <div className={`text-6xl w-24 h-24 grid place-items-center rounded-full bg-panel2 border-4 ${s.equipped.frame ? 'border-[rgb(var(--gold))]' : 'border-line'}`}>{avatarOf(s.equipped.avatar, s.profile?.avatar)}</div>
        <div className="flex-1 min-w-[200px]"><h1 className="font-display font-black text-3xl">{s.profile?.name}</h1><p className="text-mute">Level {lv.level} · {rankFor(lv.level)} · {s.xp} XP total</p><div className="max-w-sm mt-2"><Bar pct={lv.pct * 100} color="rgb(var(--gold))" /></div></div>
        <div className="grid grid-cols-3 gap-2 text-center"><div className="rounded-xl bg-panel2 p-3"><b className="text-xl">🔥 {s.streak.best}</b><div className="text-xs text-mute">best streak</div></div><div className="rounded-xl bg-panel2 p-3"><b className="text-xl">🏆 {unlocked}</b><div className="text-xs text-mute">badges</div></div><div className="rounded-xl bg-panel2 p-3"><b className="text-xl">🪙 {s.coins}</b><div className="text-xs text-mute">coins</div></div></div>
      </div>

      <section><h2 className="font-extrabold text-lg mb-3">🏆 Achievements ({unlocked}/{ACHIEVEMENTS.length})</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{ACHIEVEMENTS.map((a) => { const got = s.achievements[a.id]; return (
          <div key={a.id} className={`card p-3 flex items-center gap-3 ${got ? '!border-gold/60' : 'opacity-55'}`}><div className="text-3xl" style={{ filter: got ? 'none' : 'grayscale(1)' }}>{a.icon}</div><div><div className="font-bold leading-tight">{a.name}</div><div className="text-xs text-mute">{a.desc}</div>{got && <div className="text-[10px] text-gold mt-0.5">Unlocked {new Date(got).toLocaleDateString()}</div>}</div></div>); })}</div></section>

      <section><h2 className="font-extrabold text-lg mb-1">🛍️ Reward shop</h2><p className="text-sm text-mute mb-3">Spend coins earned from XP on cosmetic rewards. Purely for fun — they never change scoring.</p>
        <div className="grid sm:grid-cols-3 lg:grid-cols-4 gap-3">{COSMETICS.filter((c) => c.price > 0).map((c) => { const own = s.inventory.includes(c.id); const eq = s.equipped[c.kind] === c.id; return (
          <div key={c.id} className="card p-3 text-center"><div className="text-4xl h-12">{c.kind === 'avatar' ? c.value : c.kind === 'frame' ? '🖼️' : '🎨'}</div><div className="font-bold text-sm">{c.name}</div><div className="text-xs text-mute">{c.kind}</div>
            {own ? <button className={`btn mt-2 !py-1.5 w-full ${eq ? 'btn-good' : 'btn-ghost'}`} onClick={() => s.equip(c.kind, eq ? undefined : c.id)}>{eq ? 'Equipped' : 'Equip'}</button> : <button className="btn btn-primary mt-2 !py-1.5 w-full" disabled={s.coins < c.price} onClick={() => { if (s.buy(c)) sfx.star(); }}>🪙 {c.price}</button>}</div>); })}</div></section>

      <section className="card p-5"><h2 className="font-extrabold text-lg mb-3">⚙️ Settings & data</h2>
        <div className="grid sm:grid-cols-2 gap-3 text-sm">
          {([['sound', '🔊 Sound effects'], ['reduceMotion', '🐢 Reduce motion'], ['bigText', '🔠 Larger text']] as const).map(([k, l]) => <label key={k} className="flex items-center justify-between rounded-xl bg-panel2 px-4 py-3 font-bold"><span>{l}</span><input type="checkbox" className="w-5 h-5" checked={s.settings[k]} onChange={(e) => s.setSetting(k, e.target.checked)} /></label>)}
          <div className="flex items-center justify-between rounded-xl bg-panel2 px-4 py-3 font-bold"><span>🌗 Theme</span><div className="flex gap-1">{(['dark', 'light'] as const).map((t) => <button key={t} className={`chip ${s.settings.theme === t ? '!border-[rgb(var(--brand))]' : ''}`} onClick={() => s.setSetting('theme', t)}>{t}</button>)}</div></div>
        </div>
        <div className="flex flex-wrap gap-2 mt-4"><button className="btn btn-ghost" onClick={exportData}>⬇ Export backup</button><button className="btn btn-ghost" onClick={() => fileRef.current?.click()}>⬆ Import backup</button><input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => importData(e.target.files?.[0])} />
          <Link className="btn btn-ghost" href="/progress/">📊 Detailed progress</Link><button className="btn btn-ghost !text-bad" onClick={() => { if (confirm('Erase ALL progress on this device? This cannot be undone.')) s.resetAll(); }}>🗑 Reset everything</button></div>
        {msg && <p className="text-sm mt-2">{msg}</p>}
      </section>
    </div>
  );
}
