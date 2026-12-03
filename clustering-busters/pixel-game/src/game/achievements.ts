import { DRINK_ORDER, type DrinkId } from './rules.ts';

export type AchievementId = 'tutorial' | 'merchant' | 'well' | 'bounced' | 'beers' | 'village' | 'boss';

export interface Achievement { id: AchievementId; name: string; desc: string; how: string }

export const ACHIEVEMENTS: readonly Achievement[] = [
  { id: 'tutorial', name: 'Drilled', desc: "Finish Sergeant Brann's training",
    how: 'Talk to Sergeant Brann by the training yard. Walk in, hit the dummy 3 times, dodge 3 balls, then listen to the end. Skipping does not count.' },
  { id: 'merchant', name: 'First Deal', desc: 'Buy from the merchant',
    how: 'Walk to the ring merchant on the north path and press E. Pick any card you can pay for and buy it.' },
  { id: 'well', name: 'Splash!', desc: 'Fall into the village well',
    how: 'Walk straight into the well west of the road. You climb out soaked, sometimes with a ring from the bottom.' },
  { id: 'bounced', name: 'Bounced Back', desc: 'Lose and bounce back home',
    how: 'Lose a fight against Mossback. He throws you all the way home. Your rings are safe.' },
  { id: 'beers', name: 'Regular', desc: 'Order every tavern drink',
    how: 'At the Golden Tankard, order ale, mead and cider. One at a time is fine: it remembers what you tried.' },
  { id: 'village', name: 'Village Restored', desc: 'Grow the village to level 6',
    how: 'Spend rings in the village: gear, drinks, everything counts. At 2200 rings spent Ringfall becomes a city.' },
  { id: 'boss', name: 'Mossback Down', desc: 'Defeat Mossback',
    how: 'Beat his two hounds, his gang of three and all three stages of Mossback in his lair, take the key from his neck and bring the treasury home.' },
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
