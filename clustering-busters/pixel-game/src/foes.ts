import Phaser from 'phaser';
import * as R from './game/rules';
import type { CombatTarget } from './combat';
import { dustPuff } from './fx';
import { sfx } from './media';

type Sprite = Phaser.Physics.Arcade.Sprite;
type Body = Phaser.Physics.Arcade.Body;

/** What a minion needs from the fight around it. */
export interface FoeHost {
  readonly scene: Phaser.Scene;
  readonly player: Sprite;
  now(): number;
  hurtPlayer(dmg: number): boolean;
  bullet(x: number, y: number, angle: number, speed: number): void;
  floatText(x: number, y: number, msg: string, color: string): void;
  shockwave(x: number, y: number, radius: number, color: number): void;
  hitStop(ms: number): void;
  defeated(foe: Foe): void;
  /** A hound's collar ring is knocked off on the first real hit; it lies on the ground for the player. */
  collarLoose(x: number, y: number): void;
}

const BODY_R: Readonly<Record<R.FoeKind, number>> = { hound: 6, brute: 7, slinger: 6 };
const SHOT_SPEED = 110;
const STEP_MS = 160;

/**
 * One of Mossback's hounds or gang. Like him, every attack is warned first:
 * the hound draws its lunge line, the brute a red circle, the slinger his throw line.
 */
export class Foe {
  readonly sprite: Sprite;
  readonly info: R.FoeInfo;
  readonly target: CombatTarget;
  hp: number;
  dead = false;
  private nextAttackAt: number;
  private warn: { angle: number; from: number; fireAt: number } | null = null;
  private lungeUntil = 0;
  private restUntil = 0;
  private slowUntil = 0;
  private poisonUntil = 0;
  private poisonNextTick = 0;
  private paralyzedUntil = 0;
  private knockUntil = 0;
  private flashing = false;
  private frame = 0;
  /** Hounds wear a gold collar ring until the first real hit knocks it off. */
  private collar = true;
  private wakeAt = 0;

  constructor(private readonly host: FoeHost, readonly kind: R.FoeKind, x: number, y: number, delayMs: number) {
    this.info = R.FOES[kind];
    this.hp = this.info.hp;
    this.sprite = host.scene.physics.add.sprite(x, y, `foe_${kind}_0`).setDepth(9).setCollideWorldBounds(true);
    this.sprite.setData('foe', this);
    const r = BODY_R[kind];
    (this.sprite.body as Body).setCircle(r, this.sprite.width / 2 - r, this.sprite.height - r * 2);
    this.nextAttackAt = host.now() + 1400 + delayMs;
    this.target = { sprite: this.sprite, alive: () => !this.dead, hit: (dmg) => this.hit(dmg), effect: (e) => this.effect(e) };
  }

  get lunging() { return this.host.now() < this.lungeUntil; }

  update() {
    if (this.dead) return;
    const now = this.host.now();
    while (now < this.poisonUntil && now >= this.poisonNextTick) {
      this.poisonNextTick += 1000;
      this.hit(R.SPECIAL.poisonTickDmg, { quiet: true, color: '#6fd13a' });
      if (this.dead) return;
    }
    const body = this.sprite.body as Body;
    const p = this.host.player;
    if (now < this.wakeAt) return;
    if (now < this.knockUntil || this.lunging) return;
    if (now < this.paralyzedUntil) { body.setVelocity(0, 0); return; }
    if (now < this.restUntil) {
      const away = Phaser.Math.Angle.Between(p.x, p.y, this.sprite.x, this.sprite.y);
      body.setVelocity(Math.cos(away) * this.info.speed * 0.6, Math.sin(away) * this.info.speed * 0.6);
      this.look(true);
      return;
    }
    const slow = now < this.slowUntil ? R.SPECIAL.freezeFactor : 1;
    if (this.warn) {
      body.setVelocity(0, 0);
      if (now >= this.warn.fireAt) this.attack(this.warn.angle);
      this.look(false);
      return;
    }
    const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, p.x, p.y);
    if (this.kind === 'slinger' && dist < R.SLINGER_RANGE.near) {
      const away = Phaser.Math.Angle.Between(p.x, p.y, this.sprite.x, this.sprite.y);
      body.setVelocity(Math.cos(away) * this.info.speed * slow, Math.sin(away) * this.info.speed * slow);
    } else if (this.kind === 'slinger' && dist < R.SLINGER_RANGE.far) body.setVelocity(0, 0);
    else this.host.scene.physics.moveToObject(this.sprite, p, this.info.speed * slow);
    if (now >= this.nextAttackAt && dist <= this.info.reach) {
      this.warn = { angle: Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, p.x, p.y), from: now, fireAt: now + this.info.warnMs };
    }
    this.look(body.velocity.length() > 4);
  }

  private look(moving: boolean) {
    if (this.flashing) return;
    const now = this.host.now();
    const frame = this.warn || this.lunging ? 1 : moving ? Math.floor(now / STEP_MS) % 2 : 0;
    if (frame !== this.frame) { this.frame = frame; this.sprite.setTexture(this.frameKey(frame)); }
    this.sprite.setFlipX(this.host.player.x < this.sprite.x);
  }

  private attack(angle: number) {
    const now = this.host.now();
    const { x, y } = this.sprite;
    this.warn = null;
    this.nextAttackAt = now + this.info.attackEveryMs;
    if (this.kind === 'hound') {
      this.lungeUntil = now + R.LUNGE.ms;
      this.restUntil = this.lungeUntil + R.LUNGE.restMs;
      (this.sprite.body as Body).setVelocity(Math.cos(angle) * R.LUNGE.speed, Math.sin(angle) * R.LUNGE.speed);
      sfx(this.host.scene, 'swing', 0.5);
    } else if (this.kind === 'brute') {
      this.host.shockwave(x, y + 4, R.SMASH.radius, 0xff6a3a);
      dustPuff(this.host.scene, x, y + 6, 6, 14);
      this.host.scene.cameras.main.shake(90, 0.008);
      sfx(this.host.scene, 'land', 0.6);
      const p = this.host.player;
      if (Phaser.Math.Distance.Between(x, y, p.x, p.y) < R.SMASH.radius) this.host.hurtPlayer(R.SMASH.dmg);
    } else {
      const hand = { x: x + (this.sprite.flipX ? -5 : 5), y: y - 1 };
      this.host.bullet(hand.x, hand.y, angle, SHOT_SPEED);
      sfx(this.host.scene, 'shoot', 0.5);
    }
  }

  /** Squeeze out of a doorway (a kennel): unseen, then stepping out with a puff; it hunts once out. */
  emerge(delayMs: number) {
    const body = this.sprite.body as Body;
    const { x, y } = this.sprite;
    body.enable = false;
    this.wakeAt = this.host.now() + delayMs + 650;
    this.sprite.setAlpha(0).setFlipX(true);
    this.host.scene.tweens.add({
      targets: this.sprite, alpha: 1, y: y + 10, duration: 420, delay: delayMs, ease: 'Quad.easeOut',
      onComplete: () => {
        if (this.dead) return;
        body.reset(x, y + 10);
        body.enable = true;
        dustPuff(this.host.scene, x, y + 14, 5, 10);
      },
    });
  }

  /** Red warnings, drawn every frame like the boss's. */
  drawWarning(g: Phaser.GameObjects.Graphics, pulse: number) {
    const w = this.warn;
    if (this.dead || !w) return;
    const { x, y } = this.sprite;
    const k = Phaser.Math.Clamp((this.host.now() - w.from) / Math.max(1, w.fireAt - w.from), 0, 1);
    const ray = (len: number, width: number) =>
      g.lineStyle(width, 0xff3a3a, pulse).lineBetween(x, y, x + Math.cos(w.angle) * len, y + Math.sin(w.angle) * len);
    if (this.kind === 'hound') ray((R.LUNGE.speed * R.LUNGE.ms) / 1000, 3);
    else if (this.kind === 'slinger') ray(150, 1);
    else {
      g.lineStyle(1, 0xff3a3a, 0.4 + pulse).strokeCircle(x, y + 4, R.SMASH.radius);
      g.fillStyle(0xff3a3a, 0.25 * k).fillCircle(x, y + 4, R.SMASH.radius);
    }
  }

  /** Slow, poison and stun marks, like the boss's. */
  drawStatus(f: Phaser.GameObjects.Graphics) {
    if (this.dead) return;
    const now = this.host.now();
    const { x, y } = this.sprite;
    if (now < this.slowUntil) f.fillStyle(0x9fe8ff, 0.25).fillCircle(x, y, 9);
    if (now < this.poisonUntil) for (let i = 0; i < 2; i++) f.fillStyle(0x6fd13a, 0.8).fillRect(x - 4 + i * 6, y - 10 - ((now / 8 + i * 9) % 8), 2, 2);
    if (now < this.paralyzedUntil) for (let i = 0; i < 3; i++) {
      const a = now / 150 + i * ((Math.PI * 2) / 3);
      f.fillStyle(0xffee44).fillRect(x + Math.cos(a) * 9, y - 8 + Math.sin(a) * 3, 2, 2);
    }
  }

  /** The texture key for walk frame `f`: hounds without their collar use the bare-neck frames (2-3). */
  private frameKey(f: number): string {
    const base = this.kind === 'hound' && !this.collar ? 2 : 0;
    return `foe_${this.kind}_${base + f}`;
  }

  hit(dmg: number, opts: { quiet?: boolean; color?: string } = {}) {
    if (this.dead) return;
    this.hp = Math.max(0, this.hp - dmg);
    this.host.floatText(this.sprite.x, this.sprite.y - 12, `-${dmg}`, opts.color ?? '#ffffff');
    if (!opts.quiet) {
      if (this.kind === 'hound' && this.collar) { this.collar = false; this.host.collarLoose(this.sprite.x, this.sprite.y); }
      sfx(this.host.scene, 'hit');
      this.flashing = true;
      this.sprite.setTexture(`foe_${this.kind}_flash`);
      this.host.scene.time.delayedCall(60, () => {
        this.flashing = false;
        if (!this.dead) this.sprite.setTexture(this.frameKey(this.frame));
      });
      this.host.hitStop(dmg >= 20 ? 60 : 35);
    }
    if (this.hp <= 0) this.die();
  }

  private effect(e: 'freeze' | 'poison') {
    const now = this.host.now();
    if (e === 'freeze') { this.slowUntil = now + R.SPECIAL.freezeSlowMs; this.host.floatText(this.sprite.x, this.sprite.y - 18, 'SLOWED', '#9fe8ff'); }
    else { this.poisonUntil = now + R.SPECIAL.poisonMs; this.poisonNextTick = now + 1000; this.host.floatText(this.sprite.x, this.sprite.y - 18, 'POISONED', '#6fd13a'); }
  }

  paralyze(ms: number) {
    if (this.dead) return;
    this.paralyzedUntil = this.host.now() + ms;
    this.warn = null;
    this.lungeUntil = 0;
    this.restUntil = 0;
  }

  /** The push special: shoved away from (x, y) over `ms`. */
  push(x: number, y: number, distance: number, ms: number) {
    if (this.dead) return;
    const a = Phaser.Math.Angle.Between(x, y, this.sprite.x, this.sprite.y);
    (this.sprite.body as Body).setVelocity(Math.cos(a) * distance * (1000 / ms), Math.sin(a) * distance * (1000 / ms));
    this.knockUntil = this.host.now() + ms;
    this.warn = null;
  }

  /** Freeze in place (the player was thrown out). */
  halt() {
    this.warn = null;
    (this.sprite.body as Body).setVelocity(0, 0).enable = false;
  }

  private die() {
    this.dead = true;
    this.warn = null;
    (this.sprite.body as Body).setVelocity(0, 0).enable = false;
    dustPuff(this.host.scene, this.sprite.x, this.sprite.y + 4, 8, 14);
    this.host.scene.tweens.add({
      targets: this.sprite, alpha: 0, scaleX: 1.4, scaleY: 0.4, duration: 380, ease: 'Quad.easeIn',
      onComplete: () => this.sprite.destroy(),
    });
    this.host.defeated(this);
  }
}
