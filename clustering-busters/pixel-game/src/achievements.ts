import Phaser from 'phaser';
import { WIDTH } from './config';
import { ACHIEVEMENTS, earn, type AchievementId } from './game/achievements';
import { sfx } from './media';
import { updateSave } from './save';
import { FONT } from './ui';

const CUP = [
  '.HHHHHHHHH.',
  'GYYYYYYYYYG',
  'G.YYYYYYY.G',
  '.GYYYYYYYG.',
  '..YYYYYYY..',
  '...YYYYY...',
  '....YYY....',
  '.....Y.....',
  '....DDD....',
  '...DDDDD...',
];
const GOLD: Record<string, number> = { H: 0xfff2a8, Y: 0xffcc44, G: 0xd99a2a, D: 0xb07a1c };
const GREY: Record<string, number> = { H: 0x8a8a8a, Y: 0x5a5a5a, G: 0x4a4a4a, D: 0x3a3a3a };

export function trophyTextures(s: Phaser.Scene) {
  for (const [key, pal] of [['trophy', GOLD], ['trophy_locked', GREY]] as const) {
    if (s.textures.exists(key)) continue;
    const g = s.add.graphics();
    CUP.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) g.fillStyle(pal[ch]).fillRect(x, y, 1, 1); }));
    g.generateTexture(key, CUP[0].length, CUP.length);
    g.destroy();
  }
}

const queue: AchievementId[] = [];
let launched = false;

export function achieve(scene: Phaser.Scene, id: AchievementId) {
  let fresh = false;
  updateSave((s) => {
    const next = earn(s.achievements, id);
    if (!next) return s;
    fresh = true;
    return { ...s, achievements: next };
  });
  if (!fresh) return;
  queue.push(id);
  if (!launched) { launched = true; scene.scene.run('toasts'); }
}

export class ToastScene extends Phaser.Scene {
  private showing = false;
  constructor() { super('toasts'); }

  create() { trophyTextures(this); }

  update() {
    if (!this.showing && queue.length) this.show(queue.shift()!);
  }

  private show(id: AchievementId) {
    this.showing = true;
    const a = ACHIEVEMENTS.find((x) => x.id === id)!;
    const head = this.add.text(24, 4, 'ACHIEVEMENT', { ...FONT, color: '#ffcc44' });
    const name = this.add.text(24, 13, a.name, FONT);
    const w = Math.ceil(Math.max(head.width, name.width)) + 32;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.92).fillRect(0, 0, w, 25);
    g.lineStyle(1, 0xffcc44).strokeRect(0.5, 0.5, w - 1, 24);
    const cup = this.add.image(12, 12, 'trophy').setScale(1);
    const box = this.add.container(WIDTH, 8, [g, cup, head, name]);
    sfx(this, 'levelup', 0.35);
    this.tweens.add({ targets: cup, scale: 1.4, duration: 160, yoyo: true, delay: 280, repeat: 1 });
    this.tweens.chain({
      targets: box,
      tweens: [
        { x: WIDTH - w - 8, duration: 320, ease: 'Back.easeOut' },
        { x: WIDTH + 2, duration: 280, ease: 'Quad.easeIn', delay: 2600 },
      ],
      onComplete: () => { box.destroy(); this.showing = false; },
    });
  }
}
