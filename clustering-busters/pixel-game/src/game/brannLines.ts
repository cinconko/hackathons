/**
 * Everything Sergeant Brann says outside the intro, each line with its recording key
 * (public/media/audio/sfx/<key>.mp3). The training (src/game/tutorial.ts) and his village talk
 * (src/game/npcs.ts) take their words from here, and tools/voice.mjs reads the same list to record
 * them with ElevenLabs, so a line and its recording can never drift apart.
 */
export const BRANN_LINES = {
  voice_brann_train_1: 'Recruit! Before you face Mossback, show me you can fight.',
  voice_brann_train_2: 'Fists won\'t beat Mossback. The merchant sells weapons, armor and specials, for rings.',
  voice_brann_train_3: 'In the fight, Q switches weapons and 1-8 cast the specials you own.',
  voice_brann_train_4: 'When you are ready, the catapult in the east throws you into his lair. Get that key!',
  voice_brann_yard: 'Training ground is through the gate, recruit. The dummy doesn\'t hit back.',
  voice_brann_tip_1: 'Every blade on the merchant\'s chart hits about as hard over time. Fast and small, or slow and big: your choice.',
  voice_brann_tip_2: 'Ranged weapons hit softer, but from safety. Know when to keep your distance.',
  voice_brann_tip_3: 'The spear reaches further than any other blade. Use that.',
  voice_brann_tip_4: 'Specials are on your number keys. The shield blocks everything for five seconds.',
  voice_brann_armor: 'No armor? Even leather takes the edge off. The merchant sells it.',
} as const;

export type BrannVoice = keyof typeof BRANN_LINES;

/** How the recordings say some lines aloud, where the written text would be read oddly ("1-8"). */
export const BRANN_SPOKEN: Partial<Record<BrannVoice, string>> = {
  voice_brann_train_3: 'In the fight, Q switches weapons, and the number keys one to eight cast the specials you own.',
};

const BY_TEXT = new Map<string, BrannVoice>(Object.entries(BRANN_LINES).map(([k, t]) => [t, k as BrannVoice]));

/** The recording for a line of Brann's, if it is one of his. */
export const brannVoice = (text: string): BrannVoice | undefined => BY_TEXT.get(text);
