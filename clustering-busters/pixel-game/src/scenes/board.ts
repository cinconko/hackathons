import Phaser from 'phaser';
import { HEIGHT, WIDTH } from '../config';
import { drawFrame } from '../frame';
import { BOARD_SIZE, nickKey, type BoardList, type Score } from '../game/leaderboard';
import { boardFor, loadNick } from '../leaderboard';
import { fadeToScene, FONT, title } from '../ui';

// The leaderboards, side by side:
//   FIRST CLEAR (left)  each player's first win only: how fast you were the first time
//   FASTEST     (right) every run by everyone
// After a win (the result screen, or the ending's THE END card) it says where you placed and
// your rows are gold; from the menu (L) just the boards. Enter goes on to `after` (the village
// after a win, else the menu).

export interface BoardData { timeMs?: number; after?: string; fromRun?: boolean }

/** 1:23.4 (the board needs tenths: seconds alone tie too often). */
export function boardTime(ms: number): string {
  const t = Math.floor(ms / 100);
  const m = Math.floor(t / 600);
  const s = Math.floor((t % 600) / 10);
  return `${m}:${String(s).padStart(2, '0')}.${t % 10}`;
}

const COL_W = 148;
const COLS = { first: 10, fastest: WIDTH - 10 - COL_W };
const HEAD_Y = 37;
const ROW_Y = 50;
const ROW_H = 10;

export class BoardScene extends Phaser.Scene {
  constructor() { super('board'); }

  create(data: BoardData) {
    const after = data.after ?? 'menu';
    this.add.text(WIDTH / 2, 11, 'LEADERBOARDS', title(16, '#ffcc44')).setOrigin(0.5);
    const status = this.add.text(WIDTH / 2, 84, 'asking the town crier...', { ...FONT, color: '#888888' }).setOrigin(0.5);
    this.add.text(WIDTH / 2, HEIGHT - 10, `Enter: ${after === 'menu' ? 'back' : 'to the village'}`, { ...FONT, color: '#aaaaaa' }).setOrigin(0.5);

    void boardFor(data.timeMs).then((b) => {
      if (!this.scene.isActive()) return;
      if (!b) { status.setText('The leaderboard is offline right now.').setColor('#ff8a8a'); return; }
      status.destroy();
      const me = loadNick();
      const won = data.timeMs !== undefined;
      // first clear: your one row is always yours; fastest: only the run you just made
      this.column(COLS.first, 'FIRST CLEAR', 'your first win', b.first, (s) => !!me && nickKey(s.nick) === nickKey(me), won && b.firstRank ? b.firstRank : undefined, me, data.timeMs);
      this.column(COLS.fastest, 'FASTEST', 'every run', b, (s) => won && s.nick === me && s.timeMs === data.timeMs, won ? b.rank : undefined, me, data.timeMs);
      this.add.rectangle(WIDTH / 2, (HEAD_Y + HEIGHT - 18) / 2, 1, HEIGHT - 18 - HEAD_Y, 0x444444).setOrigin(0.5);
      if (won && b.rank) {
        const msg = b.firstRank === 1 ? 'A NEW FIRST-CLEAR RECORD!'
          : b.rank === 1 ? 'A NEW RECORD!'
            : b.firstRank ? `first clear #${b.firstRank} of ${b.first.total}  ·  fastest #${b.rank} of ${b.total}`
              : `fastest #${b.rank} of ${b.total}`;
        this.add.text(WIDTH / 2, 23, msg, { ...FONT, color: '#ffcc44' }).setOrigin(0.5);
      }
    });

    let gone = false;
    const go = () => {
      if (gone) return;
      gone = true;
      fadeToScene(this, after, after === 'village' ? { fromRun: !!data.fromRun } : {}, 400);
    };
    this.time.delayedCall(400, () => {   // a held key from the last screen must not skip this one
      this.input.keyboard?.once('keydown-ENTER', go);
      this.input.keyboard?.once('keydown-ESC', go);
      this.input.once('pointerdown', go);
    });
    drawFrame(this);
    this.cameras.main.fadeIn(400);
  }

  /** One board: its heading, the top 10 with medals, and your row under them if you placed lower. */
  private column(x: number, head: string, sub: string, list: BoardList, gold: (s: Score) => boolean, rank: number | undefined, me: string | null, timeMs?: number) {
    this.add.text(x + COL_W / 2, HEAD_Y - 4, head, { ...FONT, color: '#ffcc44' }).setOrigin(0.5);
    this.add.text(x + COL_W / 2, HEAD_Y + 4, sub, { ...FONT, color: '#777777' }).setOrigin(0.5);
    if (!list.top.length) { this.add.text(x + COL_W / 2, ROW_Y + 30, 'Nobody yet.\nBe the first!', { ...FONT, color: '#ffffff', align: 'center' }).setOrigin(0.5); return; }
    const row = (y: number, n: number, s: Score, mine: boolean) => {
      const color = mine ? '#ffcc44' : n <= 3 ? '#ffffff' : '#c8c8d0';
      this.add.text(x + 24, y, `${n}.`, { ...FONT, color }).setOrigin(1, 0);
      this.add.text(x + 28, y, s.nick, { ...FONT, color });
      this.add.text(x + COL_W, y, boardTime(s.timeMs), { ...FONT, color }).setOrigin(1, 0);
      if (n <= 3) this.add.image(x + 5, y + 4, `ring_${['superRare', 'rare', 'classic'][n - 1]}`);   // medals
    };
    list.top.slice(0, BOARD_SIZE).forEach((s, i) => row(ROW_Y + i * ROW_H, i + 1, s, gold(s)));
    if (rank && rank > BOARD_SIZE && me && timeMs !== undefined) {
      this.add.text(x + COL_W / 2, ROW_Y + BOARD_SIZE * ROW_H - 3, '...', { ...FONT, color: '#666666' }).setOrigin(0.5, 0);
      row(ROW_Y + BOARD_SIZE * ROW_H + 4, rank, { nick: me, timeMs }, true);
    }
  }
}
