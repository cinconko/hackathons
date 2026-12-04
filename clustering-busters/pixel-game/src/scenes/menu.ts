import Phaser from 'phaser';
import { openAchievementBook } from './achievementBook';
import { playMusic } from '../media';
import { HEIGHT, WIDTH } from '../config';
import { drawFrame } from '../frame';
import { formatTime, startingWallet, walletValue } from '../game/rules';
import { loadSave, resetSave } from '../save';
import { fadeToScene, title } from '../ui';
import { loadNick } from '../leaderboard';
import { ACHIEVEMENTS } from '../game/achievements';

const FONT = { fontFamily: 'silkscreen, monospace', fontSize: '8px', color: '#888888' };

export class MenuScene extends Phaser.Scene {
  constructor() { super('menu'); }

  create() {
    const save = loadSave();
    this.add.text(WIDTH / 2, 42, 'RINGFALL', title(32)).setOrigin(0.5);
    this.add.text(WIDTH - 8, 7, 'Fonts: Alagard by Hewett Tsoi, Silkscreen', { ...FONT, color: '#555555' }).setOrigin(1, 0);
    this.add.text(WIDTH / 2, 62, 'Mossback stole the treasury. Go get the rings back.', { ...FONT, color: '#aaaaaa' }).setOrigin(0.5);
    const prompt = this.add.text(WIDTH / 2, 82, save.seenIntro ? 'Enter: to the village' : 'Press Enter or click to start', { fontFamily: 'silkscreen, monospace', fontSize: '8px', color: '#ffcc44' }).setOrigin(0.5);
    if (save.seenIntro) this.add.text(WIDTH / 2, 93, save.wins ? 'C: the story again   V: the ending' : 'C: watch the story again', FONT).setOrigin(0.5);
    this.add.text(WIDTH / 2, 104, 'WASD move   mouse aim   click/Space attack', FONT).setOrigin(0.5);
    this.add.text(WIDTH / 2, 113, 'Q switch weapon   1-8 specials   E use   F fullscreen', FONT).setOrigin(0.5);
    const nick = loadNick();
    this.add.text(WIDTH / 2, 124, `${nick ? `Playing as ${nick}   N: change name` : 'N: choose your name'}   B: leaderboard`, { ...FONT, color: '#9fd3ff' }).setOrigin(0.5);

    this.add.text(WIDTH / 2, 134, `L: achievements book ${save.achievements.length}/${ACHIEVEMENTS.length}`, { ...FONT, color: '#ffcc44' }).setOrigin(0.5);
    this.add.text(WIDTH / 2, HEIGHT - 24, `Wallet: ${walletValue(save.wallet)} rings   Brought home: ${walletValue(save.lifetimeRings)}`, FONT).setOrigin(0.5);
    this.add.text(WIDTH / 2, HEIGHT - 14, `Treasuries recovered: ${save.wins}   Best time: ${save.bestTimeMs ? formatTime(save.bestTimeMs) : '-'}`, FONT).setOrigin(0.5);

    this.tweens.add({ targets: prompt, alpha: 0.3, duration: 500, yoyo: true, repeat: -1 });

    let gone = false;
    const go = (scene: string, d: object = {}) => { if (gone) return; gone = true; fadeToScene(this, scene, d, 500); };
    const first = save.seenIntro ? 'village' : 'intro';
    const start = () => (loadNick() ? go(first) : go('nick', { next: first }));
    this.input.keyboard?.once('keydown-ENTER', start);
    this.input.keyboard?.once('keydown-C', () => go('intro'));
    this.input.keyboard?.once('keydown-N', () => go('nick', { next: 'menu' }));
    this.input.keyboard?.once('keydown-B', () => go('board'));
    // the book opens over the menu (which pauses), so these stay: the menu is still here when it closes
    this.input.keyboard?.on('keydown-L', () => { if (!gone) openAchievementBook(this); });
    this.input.keyboard?.on('keydown-A', () => { if (!gone) openAchievementBook(this); });
    if (save.wins) this.input.keyboard?.once('keydown-V', () => go('outro'));
    this.input.once('pointerdown', start);

    const fresh = startingWallet();
    const hasProgress = save.seenIntro || save.wins > 0 || save.spent > 0 || save.inventory.owned.length > 0
      || walletValue(save.wallet) !== walletValue(fresh) || walletValue(save.lifetimeRings) > 0 || save.achievements.length > 0;
    if (hasProgress) {
      const ASK = 'R: new game (erases progress and achievements)';
      const reset = this.add.text(WIDTH / 2, 145, ASK, { ...FONT, color: '#c86a6a' }).setOrigin(0.5);
      let armed: Phaser.Time.TimerEvent | null = null;
      let lastPress = -1;
      const disarm = () => { armed?.remove(); armed = null; reset.setText(ASK).setColor('#c86a6a'); };
      this.input.keyboard?.on('keydown-R', (e: KeyboardEvent) => {
        if (gone || e.repeat || e.metaKey || e.ctrlKey) return;
        if (!this.game.loop.running || e.timeStamp <= lastPress) return;
        lastPress = e.timeStamp;
        if (!armed) {
          reset.setText('Press R again to erase everything   Esc: keep it').setColor('#ff5555');
          armed = this.time.delayedCall(4000, disarm);
          return;
        }
        gone = true;
        resetSave();
        window.location.reload();
      });
      this.input.keyboard?.on('keydown-ESC', disarm);
    }

    drawFrame(this);
    playMusic(this, 'menu');
  }
}
