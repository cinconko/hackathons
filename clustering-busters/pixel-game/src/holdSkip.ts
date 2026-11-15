import Phaser from 'phaser';

export const HOLD_SKIP_MS = 700;

/** Holding Enter skips (a cutscene, the training); a tap stays "next". A thin bar fills while held. */
export function holdEnterToSkip(scene: Phaser.Scene, bar: { x: number; y: number; w: number; depth: number }, canSkip: () => boolean, onSkip: () => void): () => void {
  const kb = scene.input.keyboard!;
  const key = kb.addKey('ENTER');
  const g = scene.add.graphics().setDepth(bar.depth);
  let downAt: number | null = null;
  // Only a fresh press counts: Enter held down from the menu sends repeats into the next scene.
  const onDown = (e: KeyboardEvent) => { if (!e.repeat) downAt = performance.now(); };
  const onUp = () => { downAt = null; };
  const tick = () => {
    g.clear();
    if (downAt === null) return;
    if (!key.isDown || !canSkip()) { downAt = null; return; }
    const k = (performance.now() - downAt) / HOLD_SKIP_MS;
    if (k >= 1) { downAt = null; onSkip(); return; }
    if (k > 0.15) g.fillStyle(0xffcc44).fillRect(bar.x, bar.y, Math.round(bar.w * k), 1);
  };
  kb.on('keydown-ENTER', onDown);
  kb.on('keyup-ENTER', onUp);
  scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
  const off = () => {
    kb.off('keydown-ENTER', onDown);
    kb.off('keyup-ENTER', onUp);
    scene.events.off(Phaser.Scenes.Events.UPDATE, tick);
    g.destroy();
  };
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
  return off;
}
