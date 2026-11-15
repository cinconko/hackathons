import Phaser from 'phaser';
import { HEIGHT, WIDTH } from '../config';
import { drawFrame } from '../frame';
import { trophyTextures } from '../achievements';
import { ACHIEVEMENTS } from '../game/achievements';
import { loadSave } from '../save';
import { fadeToScene, FONT, title } from '../ui';

export class AchievementListScene extends Phaser.Scene {
  constructor() { super('achievements'); }

  create() {
    trophyTextures(this);
    const have = new Set(loadSave().achievements);
    this.add.text(WIDTH / 2, 18, 'ACHIEVEMENTS', title(16, '#ffcc44')).setOrigin(0.5);
    this.add.text(WIDTH / 2, 32, `${have.size} of ${ACHIEVEMENTS.length} earned`, { ...FONT, color: '#888888' }).setOrigin(0.5);
    ACHIEVEMENTS.forEach((a, i) => {
      const y = 48 + i * 16;
      const got = have.has(a.id);
      this.add.image(34, y, got ? 'trophy' : 'trophy_locked');
      this.add.text(46, y, a.name, { ...FONT, color: got ? '#ffcc44' : '#666666' }).setOrigin(0, 0.5);
      this.add.text(140, y, a.desc, { ...FONT, color: got ? '#cccccc' : '#555555' }).setOrigin(0, 0.5);
    });
    this.add.text(WIDTH / 2, HEIGHT - 12, 'Enter: back', { ...FONT, color: '#aaaaaa' }).setOrigin(0.5);

    let gone = false;
    const back = () => { if (gone) return; gone = true; fadeToScene(this, 'menu', {}, 400); };
    this.input.keyboard?.once('keydown-ENTER', back);
    this.input.keyboard?.once('keydown-ESC', back);
    this.input.once('pointerdown', back);
    drawFrame(this);
  }
}
