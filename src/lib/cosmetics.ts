import type { Cosmetic } from '@/store/useStore';
export const COSMETICS: Cosmetic[] = [
  { id: 'av-fox', name: 'Fox', kind: 'avatar', price: 0, value: '🦊' }, { id: 'av-owl', name: 'Owl', kind: 'avatar', price: 0, value: '🦉' },
  { id: 'av-robot', name: 'Robot', kind: 'avatar', price: 0, value: '🤖' }, { id: 'av-cat', name: 'Cat', kind: 'avatar', price: 0, value: '🐱' },
  { id: 'av-astro', name: 'Astronaut', kind: 'avatar', price: 60, value: '🧑‍🚀' }, { id: 'av-wiz', name: 'Wizard', kind: 'avatar', price: 80, value: '🧙' },
  { id: 'av-dragon', name: 'Dragon', kind: 'avatar', price: 150, value: '🐉' }, { id: 'av-unicorn', name: 'Unicorn', kind: 'avatar', price: 200, value: '🦄' },
  { id: 'fr-gold', name: 'Golden frame', kind: 'frame', price: 50, value: 'ring-gold' }, { id: 'fr-neon', name: 'Neon frame', kind: 'frame', price: 90, value: 'ring-neon' },
  { id: 'fr-fire', name: 'Flame frame', kind: 'frame', price: 140, value: 'ring-fire' },
  { id: 'th-aurora', name: 'Aurora theme', kind: 'theme', price: 120, value: 'aurora' }, { id: 'th-sunset', name: 'Sunset theme', kind: 'theme', price: 120, value: 'sunset' },
  { id: 'th-matrix', name: 'Matrix theme', kind: 'theme', price: 180, value: 'matrix' },
];
export const FREE_AVATARS = COSMETICS.filter((c) => c.price === 0);
export const avatarOf = (equipped?: string, fallback = '🦊') => COSMETICS.find((c) => c.id === equipped)?.value ?? fallback;
