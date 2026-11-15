import Phaser from 'phaser';
import { WIDTH } from '../config';
import { drawFrame } from '../frame';
import { trophyTextures } from '../achievements';
import { ACHIEVEMENTS } from '../game/achievements';
import { loadSave } from '../save';
import { fadeToScene, FONT, title } from '../ui';

// The trophy room: a gold bar for how many you have, then one card per achievement in two columns.
// Earned: a gold frame, a big gold cup that shines now and then. Locked: grey cup and frame, the
// hint still readable so you know what to try. Enter, Esc or a click goes back to the menu.
const CARD_W = 140, CARD_H = 30, GAP_X = 8, GAP_Y = 2, TOP = 46;

export class AchievementListScene extends Phaser.Scene {
  constructor() { super('achievements'); }

  create() {
    trophyTextures(this);
    const have = new Set(loadSave().achievements);
    const total = ACHIEVEMENTS.length;
    this.add.text(WIDTH / 2, 16, 'ACHIEVEMENTS', title(16, '#ffcc44')).setOrigin(0.5);

    // the progress bar under the title
    const bw = 110, bx = WIDTH / 2 - bw / 2 - 12, by = 31;
    const g = this.add.graphics();
    const fill = Math.round((bw * have.size) / total);
    g.fillStyle(0x000000).fillRect(bx - 1, by - 1, bw + 2, 7);
    g.fillStyle(0x2a2438).fillRect(bx, by, bw, 5);
    g.fillStyle(0xffcc44).fillRect(bx, by, fill, 5);
    g.fillStyle(0xfff2a8).fillRect(bx, by, fill, 1);
    this.add.text(bx + bw + 6, by - 1, `${have.size}/${total}`, { ...FONT, color: have.size === total ? '#ffcc44' : '#888888' });

    const left = (WIDTH - (CARD_W * 2 + GAP_X)) / 2;
    ACHIEVEMENTS.forEach((a, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const lastAlone = i === total - 1 && total % 2 === 1;
      const x = lastAlone ? (WIDTH - CARD_W) / 2 : left + col * (CARD_W + GAP_X);
      const y = TOP + row * (CARD_H + GAP_Y);
      const got = have.has(a.id);
      const card = this.add.graphics();
      card.fillStyle(got ? 0x231c12 : 0x16141c).fillRect(x, y, CARD_W, CARD_H);
      card.lineStyle(1, got ? 0xffcc44 : 0x3a3448).strokeRect(x + 0.5, y + 0.5, CARD_W - 1, CARD_H - 1);
      const cup = this.add.image(x + 14, y + CARD_H / 2, got ? 'trophy' : 'trophy_locked').setScale(2);
      if (got) this.tweens.add({ targets: cup, scale: 2.25, duration: 180, yoyo: true, repeat: -1, repeatDelay: 2600, delay: 400 + i * 260 });
      this.add.text(x + 28, y + 3, a.name, { ...FONT, color: got ? '#ffcc44' : '#777777' });
      this.add.text(x + 28, y + 11, a.desc, { ...FONT, color: got ? '#cccccc' : '#5a5a66', wordWrap: { width: CARD_W - 32 }, lineSpacing: -2 });
    });
    this.add.text(WIDTH - 10, 10, 'Enter: back', { ...FONT, color: '#777777' }).setOrigin(1, 0);   // up here: the cards fill the screen

    let gone = false;
    const back = () => { if (gone) return; gone = true; fadeToScene(this, 'menu', {}, 400); };
    this.input.keyboard?.once('keydown-ENTER', back);
    this.input.keyboard?.once('keydown-ESC', back);
    this.input.once('pointerdown', back);
    drawFrame(this);
    this.cameras.main.fadeIn(300);
  }
}
