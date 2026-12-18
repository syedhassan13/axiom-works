'use client';
import { Suspense, useEffect, useState } from 'react';
import type { ComponentType } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { getGame } from '@/games/registry';
import { SCENE_LOADERS } from '@/games/components';
import { GameShell } from '@/games/core/GameShell';

function Loading({ text }: { text: string }) {
  return (
    <div className="game-root flex flex-col" role="status" aria-live="polite" aria-label={text}>
      <div className="hud-bar flex items-center gap-3 animate-pulse"><div className="h-9 w-20 rounded bg-[rgb(var(--bench3))]" /><div className="h-4 w-48 rounded bg-[rgb(var(--bench3))]" /><div className="ml-auto h-9 w-28 rounded bg-[rgb(var(--bench3))]" /></div>
      <div className="grid xl:grid-cols-[1fr_360px] gap-3 p-3 flex-1 animate-pulse"><div className="tray min-h-[280px]" /><div className="grid gap-3 content-start"><div className="tray h-28" /><div className="tray h-44" /></div></div>
      <span className="sr-only">{text}</span>
    </div>
  );
}

function Inner() {
  const sp = useSearchParams(); const gid = sp.get('g') ?? ''; const mid = sp.get('m') ?? '';
  const game = getGame(gid); const mission = game?.missions.find((m) => m.id === mid);
  const [Scene, setScene] = useState<ComponentType | null>(null); const [err, setErr] = useState(false);
  useEffect(() => {
    setScene(null); setErr(false);
    const load = SCENE_LOADERS[gid]; if (!load) return;
    let live = true; load().then((m) => { if (live) { const C = m[mid]; if (C) setScene(() => C); else setErr(true); } }).catch(() => live && setErr(true));
    return () => { live = false; };
  }, [gid, mid]);
  if (!game || !mission || err) return <div className="game-root grid place-items-center"><div className="tray p-5 text-center"><p className="mb-3">That mission isn’t available.</p><Link className="gbtn primary" href="/worlds/">Back to the worlds map</Link></div></div>;
  if (!Scene) return <Loading text={`Preparing ${game.place}…`} />;
  const idx = game.missions.findIndex((m) => m.id === mid); const next = game.missions[idx + 1];
  return <GameShell game={game} mission={mission} worldHref={`/worlds/?s=${game.subject}`} nextHref={next ? `/game/?g=${game.id}&m=${next.id}` : undefined} onRestart={() => {}}><Scene /></GameShell>;
}
export default function GamePage() { return <Suspense fallback={<Loading text="Loading…" />}><Inner /></Suspense>; }
