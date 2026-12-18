'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useStore, useLevel } from '@/store/useStore';
import { Logo, Bar } from './ui';
import { setSoundEnabled } from '@/lib/sound';
import { rankFor } from '@/engine/scoring';
import { IcoBolt, IcoBook, IcoFlame, IcoHome, IcoMap, IcoUser } from './Icons';

const NAV = [
  { href: '/home/', label: 'Base', Ico: IcoHome },
  { href: '/worlds/', label: 'Worlds', Ico: IcoMap },
  { href: '/modes/', label: 'Practice', Ico: IcoBook },
  { href: '/progress/', label: 'Progress', Ico: IcoBolt },
  { href: '/profile/', label: 'Me', Ico: IcoUser },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const { settings, hydrated, profile, xp, streak, coins, equipped } = useStore();
  const lv = useLevel();
  const path = usePathname();
  const router = useRouter();

  useEffect(() => { useStore.persist.rehydrate(); }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.classList.toggle('bigtext', settings.bigText);
    document.documentElement.classList.toggle('reduce-motion', settings.reduceMotion);
    setSoundEnabled(settings.sound);
  }, [settings]);
  useEffect(() => { if (hydrated && !profile && path !== '/' ) router.replace('/'); }, [hydrated, profile, path, router]);

  if (!hydrated) return <div className="min-h-screen grid place-items-center bg-aura"><div className="text-mute animate-pulse">Loading your quest…</div></div>;
  if (path === '/' || path.startsWith('/game')) return <>{children}</>;

  const isActive = (n: (typeof NAV)[number]) => path.startsWith(n.href.split('?')[0]) || (n.href === '/worlds/' && (path.startsWith('/location') || path.startsWith('/subject') || path.startsWith('/chapter')));
  return (
    <div className="min-h-screen bg-aura pb-24 lg:pb-8">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-3 focus:bg-panel">Skip to content</a>
      <header className="sticky top-0 z-30 border-b border-line bg-bg">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-4">
          <Logo />
          <nav className="hidden lg:flex gap-1" aria-label="Main">
            {NAV.map((n) => <Link key={n.href} href={n.href} aria-current={isActive(n) ? 'page' : undefined} className={`px-3 py-2 rounded text-sm font-bold hover:bg-panel2 flex items-center gap-2 ${isActive(n) ? 'bg-panel2 text-ink' : 'text-mute'}`}><n.Ico size={17} /> {n.label}</Link>)}
          </nav>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <span className="chip" title="Daily streak"><IcoFlame size={14} /> {streak.count}</span>
            <span className="chip hidden xl:!inline-flex" title="Coins">{coins} coins</span>
            <Link href="/profile/" className="flex items-center gap-2" aria-label="Profile">
              <div className="hidden xl:block w-28"><div className="text-[10px] text-mute font-bold leading-none mb-1">LV {lv.level} · {rankFor(lv.level)}</div><Bar pct={lv.pct * 100} color="rgb(var(--gold))" label="Level progress" /></div>
              <span className={`w-9 h-9 grid place-items-center text-base font-black rounded bg-panel2 border border-line ${equipped.frame ? 'ring-2 ring-[rgb(var(--gold))]' : ''}`}>{(profile?.name ?? '?').slice(0, 1).toUpperCase()}</span>
            </Link>
          </div>
        </div>
      </header>
      <main id="main" className="max-w-6xl mx-auto px-4 py-6">{children}</main>
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-line bg-bg grid grid-cols-5" aria-label="Tabs">
        {NAV.map((n) => <Link key={n.href} href={n.href} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-bold ${isActive(n) ? 'text-[rgb(var(--brand))]' : 'text-mute'}`}><n.Ico size={20} />{n.label}</Link>)}
      </nav>
    </div>
  );
}
