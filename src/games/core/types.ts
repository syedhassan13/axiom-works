import type { SubjectId } from '@/engine/types';

export interface MissionDef {
  id: string;
  title: string;
  /** one-line story hook shown on the briefing card */
  brief: string;
  /** objective ids shown as HUD checklist (text) */
  objectives: { id: string; text: string }[];
  /** concept the student discovers (for the curriculum map) */
  teaches: string;
  /** minutes, rough */
  mins: number;
}
export interface GameDef {
  id: string;
  subject: SubjectId;
  title: string;
  place: string;           // world location name
  tagline: string;
  chapters: string[];      // chapter ids covered
  refs: string[];          // textbook references
  mentor: { name: string; role: string; hue: string };
  missions: MissionDef[];
  /** Position on the world map (0–100) */
  at: { x: number; y: number };
}
export interface Finish { stars: 1 | 2 | 3; score?: number; discoveries: string[]; xp?: number }
