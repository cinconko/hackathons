import type { MusicKey } from './media';

// Scenes without their own track borrow one, so the menu -> intro move keeps the same song playing.
export const MUSIC_FALLBACK: Readonly<Partial<Record<MusicKey, MusicKey>>> = { intro: 'menu', treasury: 'village', victory: 'menu' };

/** The URL a scene's music streams from: its own file, else its fallback's; the first the browser can play. */
export function musicUrl(key: MusicKey, music: Readonly<Record<string, readonly string[]>>, canPlay: (url: string) => boolean): string | null {
  const urls = music[key] ?? (MUSIC_FALLBACK[key] ? music[MUSIC_FALLBACK[key]!] : undefined);
  return urls?.find(canPlay) ?? null;
}

const VOLUME = 0.5;
/** While someone in a cutscene speaks, the music sinks to this so the voice is easy to follow. */
const DUCKED = 0.12;
const DUCK_MS = 300;
const FADE_IN_MS = 800;
const FADE_OUT_MS = 600;

/** Music streamed with <audio> (no preload, no decoded PCM in memory), crossfaded, obeying mute and pauses. */
class MusicPlayer {
  private current: { url: string; el: HTMLAudioElement } | null = null;
  private muted = false;
  private pausedByGame = false;
  private waitingForGesture = false;
  private ducked = false;

  private get level() { return this.ducked ? DUCKED : VOLUME; }

  /** Quieter under a spoken line (true), back to normal after it (false). */
  duck(on: boolean) {
    if (this.ducked === on) return;
    this.ducked = on;
    const el = this.current?.el;
    if (el && !el.paused) fade(el, this.level, on ? DUCK_MS : FADE_IN_MS);
  }

  play(url: string | null) {
    if (this.current?.url === url) return;
    if (this.current) this.fadeOut(this.current.el);
    this.current = null;
    if (!url) return;
    // new Audio(url) means preload="auto": the whole song would download before anyone clicks.
    const el = new Audio();
    el.preload = 'none';
    el.src = url;
    el.loop = true;
    el.volume = 0;
    el.muted = this.muted;
    this.current = { url, el };
    this.start();
  }

  setMuted(m: boolean) { this.muted = m; if (this.current) this.current.el.muted = m; }
  pauseGame() { this.pausedByGame = true; this.current?.el.pause(); }
  resumeGame() { this.pausedByGame = false; this.start(); }
  onVisibility(hidden: boolean) { if (hidden) this.current?.el.pause(); else this.start(); }

  private start() {
    const cur = this.current;
    if (!cur || this.pausedByGame || document.hidden) return;
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return this.afterGesture();
    cur.el.play().then(() => fade(cur.el, this.level, FADE_IN_MS), () => this.afterGesture());
  }

  // Browsers block sound until the player clicks or presses a key: try again then.
  private afterGesture() {
    if (this.waitingForGesture) return;
    this.waitingForGesture = true;
    // A touch only counts as a gesture on pointerup; a mouse already on pointerdown.
    const events = ['pointerdown', 'pointerup', 'keydown'] as const;
    const go = () => {
      this.waitingForGesture = false;
      for (const e of events) window.removeEventListener(e, go, true);
      this.start();
    };
    for (const e of events) window.addEventListener(e, go, true);
  }

  private fadeOut(el: HTMLAudioElement) {
    fade(el, 0, FADE_OUT_MS, () => { el.pause(); el.removeAttribute('src'); el.load(); });
  }
}

const fades = new WeakMap<HTMLAudioElement, number>();

function fade(el: HTMLAudioElement, to: number, ms: number, done?: () => void) {
  const from = el.volume;
  const t0 = performance.now();
  const id = (fades.get(el) ?? 0) + 1;
  fades.set(el, id);
  const step = (now: number) => {
    if (fades.get(el) !== id) return;
    // rAF's time is the frame's start, which can be before t0: k would go negative.
    const k = Math.max(0, Math.min(1, (now - t0) / ms));
    el.volume = Math.max(0, Math.min(1, from + (to - from) * k));
    if (k < 1) requestAnimationFrame(step); else done?.();
  };
  requestAnimationFrame(step);
}

export const music = new MusicPlayer();
let attached = false;

/** Hook the player to the game's sound manager (M mutes; the page's pauseAll/resumeAll) and to hidden tabs. */
export function attachMusic(sound: Phaser.Sound.BaseSoundManager) {
  if (attached) return;
  attached = true;
  music.setMuted(sound.mute);
  sound.on('mute', (_: unknown, m: boolean) => music.setMuted(m));
  sound.on('pauseall', () => music.pauseGame());
  sound.on('resumeall', () => music.resumeGame());
  document.addEventListener('visibilitychange', () => music.onVisibility(document.hidden));
}
