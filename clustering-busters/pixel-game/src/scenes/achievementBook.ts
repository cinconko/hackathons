import Phaser from 'phaser';
import { WIDTH } from '../config';
import { trophyTextures } from '../achievements';
import { ACHIEVEMENTS } from '../game/achievements';
import { sfx } from '../media';
import { loadSave } from '../save';
import { FONT, title } from '../ui';

// The achievements book: L opens it over the village or the menu (they pause underneath and resume
// where they were). Left page: every achievement, earned ones in gold ink with a gold cup. Right
// page: the chosen one, big, with how to get it. W/S or the arrows (or the mouse) choose; L, Esc or
// Enter close it. It opens with the covers swinging out and turns a page when you choose.

export interface BookData { from: string }

/** Open the book over a running scene: that scene pauses until the book closes. */
export function openAchievementBook(from: Phaser.Scene) {
  if (from.scene.isActive('achievementBook')) return;
  from.scene.pause();
  from.scene.launch('achievementBook', { from: from.scene.key } satisfies BookData);
}

const INK = '#3a2410', FADED = '#9a8a6a', GOLD_INK = '#a8700c';
const BOOK = { x: 22, y: 16, w: 276, h: 150 };
const PAGE_L = { x: BOOK.x + 6, y: BOOK.y + 5, w: BOOK.w / 2 - 8, h: BOOK.h - 10 };
const PAGE_R = { x: WIDTH / 2 + 2, y: PAGE_L.y, w: PAGE_L.w, h: PAGE_L.h };
const ROW_Y = PAGE_L.y + 34, ROW_H = 14;

export class AchievementBookScene extends Phaser.Scene {
  private from = 'menu';
  private sel = 0;
  private rows: { band: Phaser.GameObjects.Rectangle; mark: Phaser.GameObjects.Text }[] = [];
  private right!: Phaser.GameObjects.Container;
  private closing = false;

  constructor() { super('achievementBook'); }

  create(data: BookData) {
    this.from = data.from;
    this.closing = false;
    this.rows = [];
    trophyTextures(this);
    const have = new Set(loadSave().achievements);
    const firstMissing = ACHIEVEMENTS.findIndex((a) => !have.has(a.id));
    this.sel = firstMissing >= 0 ? firstMissing : 0;   // open at the next one to chase

    this.add.rectangle(0, 0, WIDTH, 180, 0x000000, 0.6).setOrigin(0).setInteractive();   // dims and blocks what's behind
    const book = this.add.container(0, 0);

    // the leather cover, the two pages, the spine
    const g = this.add.graphics();
    g.fillStyle(0x1e1008).fillRect(BOOK.x + 3, BOOK.y + 4, BOOK.w, BOOK.h);                 // shadow
    g.fillStyle(0x5a3a1a).fillRect(BOOK.x, BOOK.y, BOOK.w, BOOK.h);                         // cover
    g.fillStyle(0x7a5228).fillRect(BOOK.x + 1, BOOK.y + 1, BOOK.w - 2, 2);
    g.fillStyle(0xffcc44).fillRect(BOOK.x + 2, BOOK.y + BOOK.h - 3, BOOK.w - 4, 1);        // gilt edge
    for (const p of [PAGE_L, PAGE_R]) {
      g.fillStyle(0xd8c8a0).fillRect(p.x + 1, p.y + 1, p.w, p.h);                           // page stack
      g.fillStyle(0xf2e6c8).fillRect(p.x, p.y, p.w, p.h);                                   // page
    }
    g.fillStyle(0xc8b48a).fillRect(WIDTH / 2 - 2, PAGE_L.y, 4, PAGE_L.h);                   // the fold
    g.fillStyle(0x3a2410).fillRect(WIDTH / 2 - 1, BOOK.y, 2, BOOK.h);                       // spine
    const rx = WIDTH / 2 + 40, ry = BOOK.y + BOOK.h;                                          // the bookmark's tail, below the pages
    g.fillStyle(0xd83a3a).fillRect(rx, ry - 3, 5, 10);
    g.fillStyle(0x1e1008).fillTriangle(rx, ry + 7, rx + 5, ry + 7, rx + 2.5, ry + 4);
    book.add(g);

    // left page: the title, how many, the list
    book.add(this.add.text(PAGE_L.x + PAGE_L.w / 2, PAGE_L.y + 6, 'Achievements', title(16, INK)).setOrigin(0.5, 0));
    const bw = PAGE_L.w - 36, bx = PAGE_L.x + 8, by = PAGE_L.y + 24;
    const bar = this.add.graphics();
    bar.fillStyle(0x3a2410).fillRect(bx - 1, by - 1, bw + 2, 5);
    bar.fillStyle(0xd8c8a0).fillRect(bx, by, bw, 3);
    bar.fillStyle(0xffcc44).fillRect(bx, by, Math.round((bw * have.size) / ACHIEVEMENTS.length), 3);
    book.add(bar);
    book.add(this.add.text(bx + bw + 3, by - 3, `${have.size}/${ACHIEVEMENTS.length}`, { ...FONT, color: INK }));
    ACHIEVEMENTS.forEach((a, i) => {
      const got = have.has(a.id);
      const y = ROW_Y + i * ROW_H;
      const band = this.add.rectangle(PAGE_L.x + 3, y - 1, PAGE_L.w - 6, ROW_H - 1, 0xe8d4a0).setOrigin(0).setVisible(false);
      const mark = this.add.text(PAGE_L.x + 5, y + 2, '>', { ...FONT, color: '#d83a3a' }).setVisible(false);
      const cup = this.add.image(PAGE_L.x + 18, y + ROW_H / 2 - 1, got ? 'trophy' : 'trophy_locked');
      const name = this.add.text(PAGE_L.x + 28, y + 2, a.name, { ...FONT, color: got ? GOLD_INK : FADED });
      const hit = this.add.zone(PAGE_L.x, y - 1, PAGE_L.w, ROW_H).setOrigin(0).setInteractive({ useHandCursor: true });
      hit.on('pointerover', () => this.choose(i));
      book.add([band, mark, cup, name, hit]);
      this.rows.push({ band, mark });
    });
    book.add(this.add.text(PAGE_L.x + PAGE_L.w / 2, PAGE_L.y + PAGE_L.h - 9, 'W/S choose   L close', { ...FONT, color: FADED }).setOrigin(0.5, 0));

    this.right = this.add.container(0, 0);
    book.add(this.right);
    this.drawRight(have, false);
    this.highlight();

    // the book swings open
    book.setScale(0.2, 0.9).setAlpha(0).setPosition(WIDTH / 2 * 0.8, 9);
    this.tweens.add({ targets: book, scaleX: 1, scaleY: 1, x: 0, y: 0, alpha: 1, duration: 240, ease: 'Back.easeOut' });
    sfx(this, 'door', 0.4);

    const kb = this.input.keyboard!;
    const close = () => this.close();
    kb.on('keydown-L', close);
    kb.on('keydown-ESC', close);
    kb.on('keydown-ENTER', close);
    const step = (d: number) => this.choose((this.sel + d + ACHIEVEMENTS.length) % ACHIEVEMENTS.length);
    for (const k of ['W', 'UP']) kb.on(`keydown-${k}`, () => step(-1));
    for (const k of ['S', 'DOWN']) kb.on(`keydown-${k}`, () => step(1));
  }

  private choose(i: number) {
    if (i === this.sel || this.closing) return;
    this.sel = i;
    this.highlight();
    this.drawRight(new Set(loadSave().achievements), true);
  }

  private highlight() {
    this.rows.forEach((r, i) => { r.band.setVisible(i === this.sel); r.mark.setVisible(i === this.sel); });
  }

  /** The right page: the chosen achievement, big, and how to get it. `turn` flips the page in. */
  private drawRight(have: Set<string>, turn: boolean) {
    this.right.removeAll(true);
    const a = ACHIEVEMENTS[this.sel];
    const got = have.has(a.id);
    const cx = PAGE_R.x + PAGE_R.w / 2;
    const cup = this.add.image(cx, PAGE_R.y + 22, got ? 'trophy' : 'trophy_locked').setScale(3);
    const name = this.add.text(cx, PAGE_R.y + 42, a.name, title(16, got ? GOLD_INK : INK)).setOrigin(0.5, 0);
    if (name.width > PAGE_R.w - 8) name.setScale((PAGE_R.w - 8) / name.width);
    const status = this.add.text(cx, PAGE_R.y + 60, got ? 'EARNED' : 'NOT YET', { ...FONT, color: got ? '#2f7a12' : '#b02020' }).setOrigin(0.5, 0);
    const head = this.add.text(PAGE_R.x + 8, PAGE_R.y + 74, 'How to get it', { ...FONT, color: FADED });
    const rule = this.add.rectangle(PAGE_R.x + 8, PAGE_R.y + 83, PAGE_R.w - 16, 1, 0xc8b48a).setOrigin(0);
    const how = this.add.text(PAGE_R.x + 8, PAGE_R.y + 87, a.how, { ...FONT, color: INK, wordWrap: { width: PAGE_R.w - 16 }, lineSpacing: -1 });
    // a long one drops the little heading and moves up, so it never runs off the page
    if (how.y + how.height > PAGE_R.y + PAGE_R.h - 2) { head.setVisible(false); rule.setVisible(false); how.setY(PAGE_R.y + 72); }
    this.right.add([cup, name, status, head, rule, how]);
    if (got) this.tweens.add({ targets: cup, scale: 3.3, duration: 200, yoyo: true, repeat: -1, repeatDelay: 1800 });
    if (turn) {
      this.right.setAlpha(0).setX(10);
      this.tweens.add({ targets: this.right, alpha: 1, x: 0, duration: 140, ease: 'Quad.easeOut' });
      sfx(this, 'ring', 0.15);
    }
  }

  private close() {
    if (this.closing) return;
    this.closing = true;
    this.scene.resume(this.from);
    this.scene.stop();
  }
}
