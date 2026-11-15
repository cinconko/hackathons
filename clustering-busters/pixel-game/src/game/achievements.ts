import { DRINK_ORDER, type DrinkId } from './rules.ts';

export type AchievementId = 'tutorial' | 'merchant' | 'well' | 'bounced' | 'beers' | 'village' | 'boss';

export interface Achievement { id: AchievementId; name: string; desc: string }

export const ACHIEVEMENTS: readonly Achievement[] = [
  { id: 'tutorial', name: 'Drilled', desc: "Finish Sergeant Brann's training" },
  { id: 'merchant', name: 'First Deal', desc: 'Buy from the merchant' },
  { id: 'well', name: 'Splash!', desc: 'Fall into the village well' },
  { id: 'bounced', name: 'Bounced Back', desc: 'Lose and bounce back home' },
  { id: 'beers', name: 'Regular', desc: 'Order every tavern drink' },
  { id: 'village', name: 'Village Restored', desc: 'Grow the village to level 6' },
  { id: 'boss', name: 'Mossback Down', desc: 'Defeat Mossback' },
];

const IDS = new Set<string>(ACHIEVEMENTS.map((a) => a.id));

export function earn(have: readonly AchievementId[], id: AchievementId): AchievementId[] | null {
  return have.includes(id) ? null : [...have, id];
}

export function knownAchievements(list: unknown): AchievementId[] {
  return Array.isArray(list) ? [...new Set(list.filter((id): id is AchievementId => IDS.has(id)))] : [];
}

export function triedAll(tried: readonly DrinkId[]): boolean {
  return DRINK_ORDER.every((d) => tried.includes(d));
}
