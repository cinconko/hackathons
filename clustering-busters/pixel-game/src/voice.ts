import Phaser from 'phaser';
import { brannVoice } from './game/brannLines';
import { music } from './music';

/**
 * Spoken lines in the village's dialogue boxes (the training and talking to Brann). One voice at a time:
 * a new line, or closing the box, cuts the last one off. The music ducks under the voice, as in the
 * cutscenes. A line without a recording (or before its file exists) stays silent.
 */
let current: Phaser.Sound.BaseSound | null = null;

export function stopVoice() {
  if (!current) return;
  current.stop();
  current.destroy();
  current = null;
  music.duck(false);
}

export function sayLine(scene: Phaser.Scene, text: string) {
  stopVoice();
  const key = brannVoice(text);
  if (!key || !scene.cache.audio.exists(`sfx_${key}`)) return;
  const v = scene.sound.add(`sfx_${key}`, { volume: 1.2 });
  v.once('complete', () => {
    if (current !== v) return;
    current = null;
    v.destroy();
    music.duck(false);
  });
  music.duck(true);
  v.play();
  current = v;
}
