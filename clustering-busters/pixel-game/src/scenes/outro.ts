import Phaser from 'phaser';
import { PLAY, WIDTH } from '../config';
import { countRings, formatTime, type Rarity } from '../game/rules';
import { CutsceneScene, GROUND, type CutsceneEnd, type CutsceneLine, type Shot } from './cutscene';
import { heroLook } from '../player';
import { loadSave } from '../save';

/** The hero as he is now: in the armour he wears (the steel knight, the leather farmer...). */
const heroKey = (s: Phaser.Scene) => heroLook(s, loadSave().inventory.armor).down;

// The ending, after your first recovered treasury: Mossback beaten in his lair, the rings carried
// home, the feast under fireworks. Then the twist: that night Mossback sits by the campfire, Tobi
// gives him the rings he found in the well, and Mossback wants the rest back. Then THE END, your time, and
// back to the village (the game goes on). Skippable like the opening (Esc).
/** From the results of your first win (none when replayed from the menu). */
export interface OutroData { timeMs?: number; newBest?: boolean; found?: Rarity[]; worth?: number }

/** Mossback's eyes in boss_art.png pixels (the two pale pixels under his brow, two rows each). */
const BOSS_EYES: [number, number][] = [[15, 11], [15, 12], [18, 11], [18, 12]];
/** From this row down, boss_art.png is only legs (his right one is drawn short, mid-step). */
const LEG_FROM = 28;
/** The close up's rings: which ring sits on which of his claws (boss_art.png pixels, just over the claw). */
const RING_HANDS: [string, number, number][] = [
  ['ring_classic', 1.5, 7.5],     // far left claw
  ['ring_rare', 7, 16],           // lower left claw
  ['ring_classic', 26.5, 13],     // lower right claw
  ['ring_superRare', 29.5, 7.5],  // far right claw
];
const TOBI_COLOR = '#7ee07e';
const MOSSBACK_COLOR = '#8fd16a';

const FIREWORK_COLORS = [0xffcc44, 0xff5fa0, 0x6ad0ff, 0x8aff6a, 0xffffff];

export class OutroScene extends CutsceneScene {
  protected readonly music = 'victory' as const;
  private run: OutroData = {};

  constructor() { super('outro'); }

  init(data: OutroData) { this.run = data ?? {}; }

  protected readonly shots: Shot[] = [
    {
      voice: 'voice_outro_1',
      caption: 'Mossback lay still. The key was ours, and the locked room stood open.',
      build: (s) => {
        const o = s as OutroScene;
        // his lair, as in the opening: brick wall, cobbled floor, torches
        const wall = o.add.tileSprite(PLAY.x, PLAY.y, PLAY.width, PLAY.height, 'path_brick').setOrigin(0).setDepth(1);
        const floor = o.add.tileSprite(PLAY.x, PLAY.y + 112, PLAY.width, PLAY.height - 112, 'path_cobble').setOrigin(0).setDepth(2);
        const dark = o.add.rectangle(PLAY.x, PLAY.y, PLAY.width, PLAY.height, 0x07040c, 0.66).setOrigin(0).setDepth(20);
        const torches = [PLAY.x + 40, PLAY.x + PLAY.width - 40].flatMap((x) => o.torch(x, PLAY.y + 60));
        // the open door of the treasury room, gold light spilling out
        const door = o.add.graphics().setDepth(21);
        door.fillStyle(0x3a3a44).fillRect(WIDTH / 2 - 16, PLAY.y + 66, 32, 46).fillStyle(0xffcc44).fillRect(WIDTH / 2 - 12, PLAY.y + 72, 24, 40);
        const doorGlow = o.glow(WIDTH / 2, PLAY.y + 96, 30, 0xffcc44, 22);
        // Mossback on his back, stars circling his head
        const boss = o.add.image(WIDTH / 2 + 74, PLAY.y + 122, 'boss_nokey').setScale(1.6).setRotation(-Math.PI / 2).setDepth(24);
        const stars = [0, 1, 2].map(() => o.add.image(0, 0, 'sparkle').setDepth(25));
        const spin = { a: 0 };
        o.tweens.add({
          targets: spin, a: Math.PI * 2, duration: 1600, repeat: -1,
          onUpdate: () => stars.forEach((st, i) => {
            const a = spin.a + (i * Math.PI * 2) / 3;
            st.setPosition(boss.x - 30 + Math.cos(a) * 9, boss.y - 18 + Math.sin(a) * 3);
          }),
        });
        // the hero, the key held high
        // 2x like the key (whatever the hero sprite's size), feet on the floor; the key held just over his head
        const hero = o.add.image(WIDTH / 2 - 54, PLAY.y + 126, heroKey(o)).setOrigin(0.5, 1).setScale(2).setDepth(24);
        const key = o.add.image(hero.x + 4, hero.y - hero.displayHeight - 6, 'key').setScale(2).setDepth(25);
        o.tweens.add({ targets: key, y: key.y - 3, yoyo: true, repeat: -1, duration: 400 });
        const glint = o.add.image(key.x - 6, key.y - 3, 'sparkle').setDepth(26);
        o.tweens.add({ targets: glint, alpha: 0.2, yoyo: true, repeat: -1, duration: 300 });
        return [wall, floor, dark, ...torches, door, doorGlow, boss, ...stars, hero, key, glint];
      },
    },
    {
      voice: 'voice_outro_2',
      caption: 'Chest by chest, we carried every ring back home.',
      build: (s) => {
        const o = s as OutroScene;
        const ground = GROUND - 14;
        const sky = o.add.tileSprite(PLAY.x, PLAY.y, PLAY.width, PLAY.height, 'sky').setOrigin(0).setDepth(0);
        const clouds = [[50, 30, 1], [170, 22, 0.8], [260, 40, 0.6]].map(([x, y, a]) => {
          const c = o.add.image(PLAY.x + x, PLAY.y + y, 'cloud').setAlpha(a).setDepth(1);
          o.tweens.add({ targets: c, x: c.x - 14, duration: 9000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
          return c;
        });
        // his mountain behind us, on the left now: we are walking away from it
        const m = o.add.graphics().setDepth(2);
        m.fillStyle(0x5a5068).fillTriangle(PLAY.x - 20, ground, PLAY.x + 40, PLAY.y + 50, PLAY.x + 104, ground);
        m.fillStyle(0x140c1c).fillEllipse(PLAY.x + 42, ground - 24, 12, 10);
        const items: Phaser.GameObjects.GameObject[] = [sky, ...clouds, m, ...o.treeLine(ground, 3), ...o.grass(ground, 4)];   // all removed with the shot
        items.push(o.add.tileSprite(PLAY.x, ground + 14, PLAY.width, 9, 'path_dirt').setOrigin(0).setDepth(5));
        // the hero, a chest over his head, rings glinting behind him
        const hero = o.add.image(PLAY.x + 10, ground + 24, heroKey(o)).setOrigin(0.5, 1).setScale(2).setDepth(12);   // feet on the path
        const chest = o.add.image(hero.x, hero.y - hero.displayHeight - 8, 'chest').setScale(1.5).setDepth(13);
        o.tweens.add({ targets: [hero, chest], x: `+=${PLAY.width - 40}`, duration: 5200, ease: 'Linear' });
        o.tweens.add({ targets: [hero, chest], y: '-=2', yoyo: true, repeat: -1, duration: 180 });
        o.time.addEvent({
          delay: 260, repeat: 18, callback: () => {
            const sp = o.add.image(chest.x - 6 + Math.random() * 12, chest.y + 4, 'sparkle').setDepth(14);
            items.push(sp);                                    // removed with the shot even if it is skipped mid-fade
            o.tweens.add({ targets: sp, y: sp.y + 10, alpha: 0, duration: 700, onComplete: () => sp.destroy() });
          },
        });
        items.push(hero, chest, ...o.props([['tree_apple', 30, 146, 14], ['bush_big_berry', 150, 146, 14], ['tree', 290, 144, 14]]));
        return items;
      },
    },
    {
      voice: 'voice_outro_3',
      caption: 'The treasury under the hill shone again, and Ringfall had a feast.',
      build: (s) => {
        const o = s as OutroScene;
        const items = o.nightVillage(true);
        // everyone around the campfire, jumping for joy (above the night, lit by the fire)
        const folk: [string, number][] = [['villager_a', 184], ['kid', 196], [heroKey(o), 208], ['grandpa', 240], ['villager_b', 252], ['elder', 264]];
        folk.forEach(([key, x], i) => {
          const f = o.add.image(PLAY.x + x, 140, key).setOrigin(0.5, 1).setDepth(33).setFlipX(x > 222);
          o.tweens.add({ targets: f, y: f.y - 5, yoyo: true, repeat: -1, duration: 220 + (i % 3) * 40, delay: i * 90, ease: 'Quad.easeOut' });
          items.push(f);
        });
        // fireworks over the village
        o.time.addEvent({ delay: 450, loop: true, callback: () => items.push(o.firework()) });
        return items;
      },
    },
    // ---- the twist: that night, Mossback by the campfire, and Tobi's rings from the well ----
    {
      lines: [{ text: 'That night, all of Ringfall slept.', voice: 'voice_outro_4' }, { text: 'Almost all of Ringfall.', voice: 'voice_outro_5' }],
      build: (s) => {
        const o = s as OutroScene;
        const items = o.nightVillage(true);
        // Mossback stands in the forest behind the village, back among the trees on the skyline: the tree
        // line (depth 3) hides his legs, only his head, horns and claws rise over it
        const [boss, eyes] = o.mossback(PLAY.x + 268, GROUND + 4, 1, 2, true) as [Phaser.GameObjects.Image, Phaser.GameObjects.Graphics?];
        items.push(boss);
        // the village falls asleep: every light (moon, stars, lantern, the treasury's gold) slowly goes out
        // under a black sheet. Only the campfire stays lit (the next shot is by that fire), and his two
        // red eyes are left among the few things you can still see.
        const dark = o.add.rectangle(PLAY.x, PLAY.y, PLAY.width, PLAY.height, 0x000000).setOrigin(0).setDepth(38).setAlpha(0);
        o.tweens.add({ targets: dark, alpha: 1, duration: 3800, delay: 700, ease: 'Sine.easeIn' });
        items.push(dark);
        for (const it of items) {                                                    // the fire itself, over the dark
          if (it instanceof Phaser.GameObjects.Sprite && it.texture.key.startsWith('campfire')) it.setDepth(39);
        }
        const fireLight = o.add.graphics({ x: PLAY.x + 222, y: 134 }).setDepth(38.5).setAlpha(0);   // its own glow, once the rest is dark
        for (let i = 4; i >= 1; i--) fireLight.fillStyle(0xff8a2a, 0.08).fillCircle(0, 0, 7 * i);
        o.tweens.add({ targets: fireLight, alpha: 1, duration: 3000, delay: 1500 });
        o.tweens.add({ targets: fireLight, scale: 1.08, yoyo: true, repeat: -1, duration: 420, ease: 'Sine.easeInOut' });
        items.push(fireLight);
        if (eyes) {
          eyes.setDepth(40);
          const halo = o.add.graphics({ x: boss.x + 16.5, y: boss.y + 12 }).setDepth(39).setAlpha(0);   // between his eyes
          for (let i = 3; i >= 1; i--) halo.fillStyle(0xff2a2a, 0.16).fillEllipse(0, 0, 8 + i * 5, 4 + i * 3);
          o.tweens.add({ targets: halo, alpha: 1, duration: 1800, delay: 3200 });
          o.tweens.add({ targets: eyes, scaleY: 0, y: eyes.y + 12, yoyo: true, repeat: -1, duration: 90, delay: 5400, repeatDelay: 2600 });   // a slow blink, now and then
          items.push(eyes, halo);
        }
        return items;
      },
    },
    {
      lines: [
        { who: 'tobi', name: 'Tobi', color: TOBI_COLOR, text: "You're the scary one. You don't look so scary by the fire.", voice: 'voice_tobi_1' },
      ],
      build: (s) => (s as OutroScene).campfire(false),
    },
    {
      lines: [
        { who: 'tobi', name: 'Tobi', color: TOBI_COLOR, text: 'Here. I found these at the bottom of the well. Do you want them?', voice: 'voice_tobi_2' },
        { who: 'mossback', name: 'Mossback', color: MOSSBACK_COLOR, text: '...' },
      ],
      build: (s) => (s as OutroScene).campfire(true),
    },
    {
      lines: [{ who: 'mossback', name: 'Mossback', color: MOSSBACK_COLOR, text: 'Soon... all of them will be mine again.', voice: 'voice_mossback_1' }],
      build: (s) => {
        const o = s as OutroScene;
        const items: Phaser.GameObjects.GameObject[] = [o.add.rectangle(PLAY.x, PLAY.y, PLAY.width, PLAY.height, 0x06030a).setOrigin(0).setDepth(0)];
        // the fire's red light on him, from below
        items.push(o.glow(WIDTH / 2, PLAY.y + 120, 90, 0x8a2a14, 1), o.glow(WIDTH / 2, PLAY.y + 120, 50, 0xff6a2a, 2));
        // close up: head and shoulders fill the screen; he does not move, only the light breathes
        const scale = 5;
        const w = o.textures.get(o.bossKey).getSourceImage().width * scale;
        items.push(...o.mossback(Math.round(WIDTH / 2 - w / 2), PLAY.y + 12, scale, 10, false, 'top'));
        // the four rings from the well, now in his hands: one on each of four claws, fading in as
        // they faded out of Tobi's hands in the shot before
        const bossX = Math.round(WIDTH / 2 - w / 2), bossY = PLAY.y + 12;
        RING_HANDS.forEach(([key, hx, hy], i) => {
          const x = Math.round(bossX + hx * scale), y = Math.round(bossY + hy * scale);
          const r = o.add.image(x, y, key).setScale(2).setDepth(20).setAlpha(0);
          o.tweens.add({ targets: r, alpha: 1, duration: 1200, delay: 300 + i * 250, ease: 'Sine.easeIn' });
          const sp = o.add.image(x - 5, y - 7, 'sparkle').setDepth(21).setAlpha(0);
          o.tweens.add({ targets: sp, alpha: 1, yoyo: true, repeat: -1, duration: 400, delay: 1500 + i * 350, repeatDelay: 1100 });
          items.push(r, sp);
        });
        return items;
      },
    },
  ];

  /** One firework: a burst of sparks that spread, fall a little and fade. */
  firework(): Phaser.GameObjects.Graphics {
    const x = PLAY.x + 30 + Math.random() * (PLAY.width - 60);
    const y = PLAY.y + 26 + Math.random() * 40;
    const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
    const g = this.add.graphics({ x, y }).setDepth(34);
    const t = { r: 0 };
    this.tweens.add({
      targets: t, r: 16, duration: 900, ease: 'Quad.easeOut',
      onUpdate: () => {
        g.clear();
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI * 2) / 12;
          g.fillStyle(color, 1 - t.r / 18).fillRect(Math.round(Math.cos(a) * t.r), Math.round(Math.sin(a) * t.r + t.r * t.r * 0.02), 1, 1);
        }
      },
      onComplete: () => g.destroy(),
    });
    return g;
  }

  /** Tobi hops when he talks (Mossback does not move at all). */
  private tobi: Phaser.GameObjects.Image | null = null;

  protected onLine(l: CutsceneLine) {
    const t = this.tobi;
    if (l.who === 'tobi' && t?.active) this.tweens.add({ targets: t, y: t.y - 4, yoyo: true, repeat: 1, duration: 110, ease: 'Quad.easeOut' });
  }

  /**
   * The campfire at night: Tobi on one side of the fire, Mossback on the other, the well behind
   * Tobi, his mountains on the skyline. With `rings`, Tobi hands the four rings
   * from the well over to Mossback, and they fade away in his claw.
   */
  campfire(rings: boolean): Phaser.GameObjects.GameObject[] {
    const items: Phaser.GameObjects.GameObject[] = [];
    const ground = GROUND - 4;
    const sky = this.add.graphics().setDepth(0);
    [0x0b1030, 0x121a42, 0x1a2350, 0x243060].forEach((c, i) => sky.fillStyle(c).fillRect(PLAY.x, PLAY.y + i * 24, PLAY.width, 24));
    for (let i = 0; i < 36; i++) sky.fillStyle(0xffffff, i % 3 ? 0.5 : 1).fillRect(PLAY.x + ((i * 41) % PLAY.width), PLAY.y + 20 + ((i * 29) % 46), 1, 1);
    const m = this.add.graphics().setDepth(1);                                  // his mountains, far off
    m.fillStyle(0x2a2440).fillTriangle(PLAY.x + 120, ground, PLAY.x + 200, PLAY.y + 62, PLAY.x + 280, ground);
    m.fillStyle(0x221d36).fillTriangle(PLAY.x + 210, ground, PLAY.x + 270, PLAY.y + 74, PLAY.x + 340, ground);
    items.push(sky, m, ...this.treeLine(ground, 3), ...this.grass(ground, 4));
    items.push(this.add.rectangle(PLAY.x, PLAY.y, PLAY.width, PLAY.height, 0x0a1238, 0.45).setOrigin(0).setDepth(6));   // night
    // the well, behind Tobi
    const feet = PLAY.y + PLAY.height - 34;                                      // just over the caption bar
    items.push(this.add.image(PLAY.x + 34, feet - 6, 'well').setOrigin(0.5, 1).setScale(2).setDepth(8));
    // the fire between them, and its light
    const fireX = PLAY.x + 150;
    items.push(this.glow(fireX, feet - 10, 70, 0xff8a2a, 7));
    items.push(this.add.sprite(fireX, feet, 'campfire_stone_0').setOrigin(0.5, 1).setScale(2).setDepth(12).play('campfire_stone'));
    // Tobi (his new body, the team's kid.png), facing the fire
    const tobi = this.add.image(PLAY.x + 114, feet, 'kid').setOrigin(0.5, 1).setScale(2).setDepth(12);
    this.tobi = tobi;
    items.push(tobi);
    // Mossback, sitting still on the far side
    const bx = PLAY.x + 178;
    items.push(...this.mossback(bx, feet + 2, 2, 11, false));
    if (rings) {
      // Tobi holds the rings out, then hands them over: the little pile drifts together, slowly, in a
      // low arc over the fire into Mossback's lower left claw, rests there a moment and fades away
      // (the close up that follows has them back, one on each of his claws)
      const claw = this.bossKey === 'boss_calm' ? { x: bx + 7 * 2, y: this.bossTop(feet + 2, 2) + 17 * 2 } : { x: bx + 10, y: feet - 30 };
      const pile = ['ring_classic', 'ring_rare', 'ring_classic', 'ring_superRare'].map((key, i) => {
        const dx = (i % 2) * 8 - 4, dy = Math.floor(i / 2) * 8 - 4;               // a 2x2 pile, rings just touching
        const r = this.add.image(tobi.x + 16 + dx, tobi.y - 13 + dy, key).setDepth(14).setAlpha(0);
        this.tweens.add({ targets: r, alpha: 1, duration: 250, delay: 150 + i * 60 });
        items.push(r);
        return { r, dx, dy };
      });
      const sp = this.add.image(tobi.x + 12, tobi.y - 20, 'sparkle').setDepth(15).setAlpha(0);
      this.tweens.add({ targets: sp, alpha: 1, yoyo: true, duration: 200, delay: 450 });
      items.push(sp);
      const from = { x: tobi.x + 16, y: tobi.y - 13 };
      const t = { v: 0 };
      this.tweens.add({
        targets: t, v: 1, duration: 800, delay: 800, ease: 'Sine.easeInOut',
        onUpdate: () => {
          const x = from.x + (claw.x - from.x) * t.v;
          const y = from.y + (claw.y - from.y) * t.v - Math.sin(Math.PI * t.v) * 14;   // up over the flames
          for (const p of pile) p.r.setPosition(Math.round(x + p.dx), Math.round(y + p.dy));
        },
        onComplete: () => this.tweens.add({ targets: pile.map((p) => p.r), alpha: 0, duration: 600, delay: 250, ease: 'Sine.easeIn' }),
      });
    }
    return items;
  }

  /** The key of Mossback's still picture: both legs, eyes baked in (boss_calm), or the placeholder. */
  get bossKey(): string { return this.textures.exists('boss_calm') ? 'boss_calm' : 'boss_nokey'; }

  private bossTop(feet: number, scale: number) { return feet - this.textures.get(this.bossKey).getSourceImage().height * scale; }

  /**
   * Mossback standing still. `y` is his feet (or his top, with anchor 'top'); x is his left edge.
   * Placed on whole pixels from his top left corner, so the eye lights below sit exactly on the
   * eyes drawn into the picture and can never slide off them. `lit` adds the eye lights over the
   * night sheet (for when he stands in the dark).
   */
  mossback(x: number, y: number, scale: number, depth: number, lit: boolean, anchor: 'feet' | 'top' = 'feet'): Phaser.GameObjects.GameObject[] {
    const top = anchor === 'top' ? y : this.bossTop(y, scale);
    const boss = this.add.image(Math.round(x), Math.round(top), this.bossKey).setOrigin(0).setScale(scale).setDepth(depth);
    const out: Phaser.GameObjects.GameObject[] = [boss];
    if (this.bossKey !== 'boss_calm') return out;
    const eyes = this.add.graphics({ x: boss.x, y: boss.y }).setDepth(lit ? 34 : depth + 1);
    for (const [ex, ey] of BOSS_EYES) eyes.fillStyle(0xff3a2a).fillRect(ex * scale, ey * scale, scale, scale);
    out.push(eyes);
    if (scale >= 3) {                                                           // close up: a red shine round each eye
      for (const [ex, ey] of BOSS_EYES) {
        const g = this.add.graphics({ x: boss.x + (ex + 0.5) * scale, y: boss.y + (ey + 0.5) * scale }).setDepth(depth + 2);
        for (let i = 3; i >= 1; i--) g.fillStyle(0xff2a2a, 0.12).fillCircle(0, 0, scale * i);
        this.tweens.add({ targets: g, alpha: 0.5, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.easeInOut' });   // only the light pulses: it stays put
        out.push(g);
      }
    }
    return out;
  }

  /**
   * boss_calm: the team's boss (boss_art.png, 32x35) in his red, still, for the ending. The art
   * stands mid-step with his right leg short; here that leg is the left one mirrored, so he stands
   * on both. His two eye pixels are painted red into the picture itself.
   */
  private makeCalmBoss() {
    if (this.textures.exists('boss_calm') || !this.textures.exists('boss_art')) return;
    const src = this.textures.get('boss_art').getSourceImage() as CanvasImageSource & { width: number; height: number };
    if (src.width !== 32 || src.height !== 35) return;                          // other art: the placeholder stays
    const c = document.createElement('canvas');
    c.width = src.width;
    c.height = src.height;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(src, 0, 0);
    const img = ctx.getImageData(0, 0, c.width, c.height);
    const d = img.data;
    const at = (x: number, y: number) => (y * c.width + x) * 4;
    for (let i = 0; i < d.length; i += 4) {                                     // his red (boss_nokey's tint)
      if (!d[i + 3]) continue;
      d[i] = d[i] * 0.62 + 255 * 0.38; d[i + 1] = d[i + 1] * 0.62 + 42 * 0.38; d[i + 2] = d[i + 2] * 0.62 + 42 * 0.38;
    }
    for (let y = LEG_FROM; y < c.height; y++) {                                 // the right leg: the left one, mirrored
      for (let x = 17; x < c.width; x++) d.fill(0, at(x, y), at(x, y) + 4);
      for (let x = 2; x < 15; x++) {
        const p = at(x, y);
        if (d[p + 3]) d.set(d.slice(p, p + 4), at(c.width - x, y));
      }
    }
    for (const [x, y] of BOSS_EYES) d.set([255, 58, 42, 255], at(x, y));
    ctx.putImageData(img, 0, 0);
    this.textures.addCanvas('boss_calm', c);
  }

  create() {
    this.makeCalmBoss();
    super.create();
  }

  protected end(): CutsceneEnd {
    // the results of the run (this card replaces the results screen on the first win)
    const r = this.run;
    const c = countRings(r.found ?? []);
    const lines = r.timeMs ? [
      r.found?.length ? `Rings found: ${c.classic} classic, ${c.rare} rare, ${c.superRare} super rare` : 'No rings picked up on the way',
      `Wallet now worth ${r.worth ?? 0} rings`,
      'Thanks for playing Ringfall.',
    ] : ['Thanks for playing Ringfall.', 'The village is yours: keep it growing.'];
    return {
      title: 'THE END', size: 32,
      sub: r.timeMs ? `Treasury recovered in ${formatTime(r.timeMs)}${r.newBest ? '   new best!' : ''}` : 'Treasury recovered',
      lines,
      // after a real win: the leaderboard (src/scenes/board.ts: your rank and the top 10), then the
      // village. Replayed from the menu, or before the board scene exists: straight to the village.
      ...(r.timeMs && 'board' in this.scene.manager.keys
        ? { next: 'board', data: { timeMs: r.timeMs, after: 'village', fromRun: true } }
        : { next: 'village', data: { fromRun: true } }),
    };
  }
}
