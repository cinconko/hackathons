export type Rng = () => number;

export type ItemKind = 'range' | 'melee' | 'special' | 'armor';

export type RangeId = 'sling' | 'javelin' | 'bow' | 'crossbow' | 'handCannon';
export type MeleeId = 'dagger' | 'sword' | 'axe' | 'mace' | 'warHammer' | 'spear';
export type SpecialId = 'fireball' | 'freeze' | 'poison' | 'paralysis' | 'push' | 'healthSuck' | 'bomb' | 'shield';
export type ArmorId = 'leather' | 'copper' | 'bronze' | 'iron' | 'steel' | 'magnetite';
export type CatalogId = RangeId | MeleeId | SpecialId | ArmorId;

export interface CatalogItem {
  readonly id: CatalogId;
  readonly kind: ItemKind;
  readonly name: string;
  readonly cz: string;
  readonly price: number;
  readonly damage?: number;
  readonly cooldownMs?: number;
  readonly reach?: number;
  readonly speed?: number;
  readonly armor?: number;
  readonly desc: string;
}

export const CATALOG: readonly CatalogItem[] = [
  { id: 'sling', kind: 'range', name: 'Sling', cz: 'prak', price: 100, damage: 5, cooldownMs: 500, speed: 170, desc: 'fast stones' },
  { id: 'javelin', kind: 'range', name: 'Javelin', cz: 'oštěp', price: 120, damage: 10, cooldownMs: 1000, speed: 160, desc: 'thrown spear' },
  { id: 'bow', kind: 'range', name: 'Bow', cz: 'luk', price: 150, damage: 20, cooldownMs: 2000, speed: 220, desc: 'arrows' },
  { id: 'crossbow', kind: 'range', name: 'Crossbow', cz: 'kuše', price: 180, damage: 40, cooldownMs: 4000, speed: 260, desc: 'heavy bolts' },
  { id: 'handCannon', kind: 'range', name: 'Hand cannon', cz: 'píšťala', price: 200, damage: 60, cooldownMs: 6000, speed: 320, desc: 'one big shot' },
  { id: 'dagger', kind: 'melee', name: 'Dagger', cz: 'dagger', price: 80, damage: 5, cooldownMs: 300, reach: 12, desc: 'very fast' },
  { id: 'sword', kind: 'melee', name: 'Sword', cz: 'meč', price: 120, damage: 15, cooldownMs: 1000, reach: 18, desc: 'all-rounder' },
  { id: 'axe', kind: 'melee', name: 'Axe', cz: 'sekera', price: 150, damage: 30, cooldownMs: 2000, reach: 18, desc: 'heavy chop' },
  { id: 'mace', kind: 'melee', name: 'Mace', cz: 'palcát', price: 200, damage: 60, cooldownMs: 4000, reach: 18, desc: 'crushing' },
  { id: 'warHammer', kind: 'melee', name: 'War hammer', cz: 'válečné kladivo', price: 220, damage: 75, cooldownMs: 5000, reach: 20, desc: 'slow, huge' },
  { id: 'spear', kind: 'melee', name: 'Spear', cz: 'kopí', price: 250, damage: 90, cooldownMs: 6000, reach: 30, desc: 'longer reach' },
  { id: 'fireball', kind: 'special', name: 'Fireball', cz: 'fireball', price: 100, damage: 20, cooldownMs: 2000, desc: '20 dmg' },
  { id: 'freeze', kind: 'special', name: 'Freeze', cz: 'freeze', price: 120, damage: 20, cooldownMs: 3000, desc: '20 + slows him' },
  { id: 'poison', kind: 'special', name: 'Poison', cz: 'poison', price: 150, damage: 10, cooldownMs: 10000, desc: '10 + 1/s for 30 s' },
  { id: 'paralysis', kind: 'special', name: 'Paralysis', cz: 'paralyzace', price: 150, cooldownMs: 15000, desc: 'no attacks for 5 s' },
  { id: 'push', kind: 'special', name: 'Push', cz: 'push', price: 120, damage: 5, cooldownMs: 6000, desc: '5 + knocks him back' },
  { id: 'healthSuck', kind: 'special', name: 'Health suck', cz: 'health suck', price: 250, cooldownMs: 30000, desc: 'steal 2 hp/s' },
  { id: 'bomb', kind: 'special', name: 'Bomb', cz: 'bomba', price: 300, damage: 100, cooldownMs: 10000, desc: '100, 2 s fuse' },
  { id: 'shield', kind: 'special', name: 'Shield', cz: 'shield', price: 300, cooldownMs: 20000, desc: 'blocks all for 5 s' },
  { id: 'leather', kind: 'armor', name: 'Leather', cz: 'kůže', price: 50, armor: 0.05, desc: '-5% damage' },
  { id: 'copper', kind: 'armor', name: 'Copper', cz: 'měděné', price: 75, armor: 0.1, desc: '-10% damage' },
  { id: 'bronze', kind: 'armor', name: 'Bronze', cz: 'bronz', price: 100, armor: 0.15, desc: '-15% damage' },
  { id: 'iron', kind: 'armor', name: 'Iron', cz: 'železo', price: 150, armor: 0.3, desc: '-30% damage' },
  { id: 'steel', kind: 'armor', name: 'Steel', cz: 'ocel', price: 200, armor: 0.5, desc: '-50% damage' },
  { id: 'magnetite', kind: 'armor', name: 'Magnetite', cz: 'magnetit', price: 350, armor: 0.75, desc: '-75% damage' },
];

export const ITEM_KINDS: readonly ItemKind[] = ['range', 'melee', 'special', 'armor'];
export const KIND_NAMES: Readonly<Record<ItemKind, string>> = { range: 'RANGE', melee: 'MELEE', special: 'SPECIAL', armor: 'ARMOR' };

const BY_ID = new Map(CATALOG.map((i) => [i.id, i]));
export function item(id: CatalogId): CatalogItem {
  const it = BY_ID.get(id);
  if (!it) throw new Error(`unknown item ${id}`);
  return it;
}
export const itemsOfKind = (kind: ItemKind) => CATALOG.filter((i) => i.kind === kind);

export const SPECIAL = {
  freezeSlowMs: 4000,
  freezeFactor: 0.5,
  poisonTickDmg: 1,
  poisonMs: 30_000,
  paralysisMs: 5000,
  pushDistance: 70,
  pushRadius: 60,
  suckPerSec: 2,
  suckMs: 10_000,
  bombFuseMs: 2000,
  bombRadius: 28,
  bombThrow: 60,
  shieldMs: 5000,
} as const;

export type WeaponId = 'fists' | MeleeId | RangeId;
export interface Weapon {
  readonly id: WeaponId;
  readonly name: string;
  readonly kind: 'melee' | 'shooting';
  readonly damage: number;
  readonly cooldownMs: number;
  readonly reach: number;
  readonly speed: number;
}
export const FISTS: Weapon = { id: 'fists', name: 'Fists', kind: 'melee', damage: 3, cooldownMs: 350, reach: 12, speed: 0 };

export function weapon(id: WeaponId): Weapon {
  if (id === 'fists') return FISTS;
  const it = item(id);
  return {
    id, name: it.name, kind: it.kind === 'melee' ? 'melee' : 'shooting',
    damage: it.damage ?? 0, cooldownMs: it.cooldownMs ?? 1000, reach: it.reach ?? 0, speed: it.speed ?? 0,
  };
}

export function hitDamage(base: number, damageMul: number): number {
  return Math.max(1, Math.round(base * damageMul));
}

export const PLAYER_HP = 100;
export const PLAYER_SPEED = 80;
export const INVULN_MS = 900;
export const BULLET_DMG = 12;
export const CONTACT_DMG = 20;

export function damageTaken(raw: number, armor: number, shielded = false): number {
  if (shielded) return 0;
  return Math.max(1, Math.round(raw * (1 - armor)));
}

export type Rarity = 'classic' | 'rare' | 'superRare';
export const RARITY_ORDER: readonly Rarity[] = ['classic', 'rare', 'superRare'];

export interface RingInfo { readonly name: string; readonly color: number; readonly value: number }
export const RINGS: Readonly<Record<Rarity, RingInfo>> = {
  classic: { name: 'Classic ring', color: 0xc8c8d0, value: 5 },
  rare: { name: 'Rare ring', color: 0x44aaff, value: 25 },
  superRare: { name: 'Super rare ring', color: 0xff55dd, value: 100 },
};

export const RING_ODDS = { superRare: 0.05, rare: 0.25 } as const;

export function rollRing(rng: Rng, floor: Rarity = 'classic'): Rarity {
  const r = rng();
  const rolled: Rarity = r < RING_ODDS.superRare ? 'superRare'
    : r < RING_ODDS.superRare + RING_ODDS.rare ? 'rare'
      : 'classic';
  return RARITY_ORDER.indexOf(rolled) >= RARITY_ORDER.indexOf(floor) ? rolled : floor;
}

export function countRings(rings: readonly Rarity[]): Record<Rarity, number> {
  const out: Record<Rarity, number> = { classic: 0, rare: 0, superRare: 0 };
  for (const r of rings) out[r]++;
  return out;
}

export type Wallet = Record<Rarity, number>;
export const emptyWallet = (): Wallet => ({ classic: 0, rare: 0, superRare: 0 });
export const startingWallet = (): Wallet => ({ classic: 20, rare: 0, superRare: 0 });

export function walletValue(w: Wallet): number {
  return RARITY_ORDER.reduce((sum, r) => sum + w[r] * RINGS[r].value, 0);
}

export function addRings(w: Wallet, rings: readonly Rarity[]): Wallet {
  const out = { ...w };
  for (const r of rings) out[r]++;
  return out;
}

export function pay(w: Wallet, price: number): Wallet | null {
  const unit = RINGS.classic.value;
  if (price < 0 || price % unit !== 0 || walletValue(w) < price) return null;
  const out = { ...w };
  let rest = price;
  for (const r of RARITY_ORDER) {
    if (rest <= 0) break;
    const v = RINGS[r].value;
    const use = Math.min(out[r], Math.ceil(rest / v));
    out[r] -= use;
    rest -= use * v;
  }
  out.classic += -rest / unit;
  return out;
}

export interface Inventory {
  owned: CatalogId[];
  melee: MeleeId | null;
  range: RangeId | null;
  armor: ArmorId | null;
}
export const startingInventory = (): Inventory => ({ owned: [], melee: null, range: null, armor: null });

export type BuyResult = { ok: true; wallet: Wallet; inventory: Inventory } | { ok: false; reason: 'owned' | 'too poor' };

export function buyItem(wallet: Wallet, inv: Inventory, id: CatalogId, price: number = item(id).price): BuyResult {
  if (inv.owned.includes(id)) return { ok: false, reason: 'owned' };
  const paid = pay(wallet, price);
  if (!paid) return { ok: false, reason: 'too poor' };
  return { ok: true, wallet: paid, inventory: equip({ ...inv, owned: [...inv.owned, id] }, id) };
}

export function equip(inv: Inventory, id: CatalogId): Inventory {
  if (!inv.owned.includes(id)) return inv;
  const k = item(id).kind;
  if (k === 'melee') return { ...inv, melee: id as MeleeId };
  if (k === 'range') return { ...inv, range: id as RangeId };
  if (k === 'armor') return { ...inv, armor: id as ArmorId };
  return inv;
}

export type MerchantKind = 'ranger' | 'smith' | 'armorer' | 'alchemist' | 'peddler' | 'special';
export const CLASSIC_MERCHANTS: readonly MerchantKind[] = ['ranger', 'smith', 'armorer', 'alchemist', 'peddler'];
export const MERCHANT_SELLS: Readonly<Record<MerchantKind, ItemKind | null>> = {
  ranger: 'range', smith: 'melee', armorer: 'armor', alchemist: 'special', peddler: null, special: null,
};
export const MERCHANT_NAMES: Readonly<Record<MerchantKind, string>> = {
  ranger: 'Ranger', smith: 'Smith', armorer: 'Armorer', alchemist: 'Alchemist', peddler: 'Peddler', special: 'Special merchant',
};
export const CLASSIC_CARDS = 3;
export const SPECIAL_CARDS = 5;
export const SPECIAL_MERCHANT_CHANCE = 0.1;
export const CARD_COUNT = SPECIAL_CARDS - 1;
const KINDS: readonly ItemKind[] = ['range', 'melee', 'armor', 'special'];

export function rollCards(rng: Rng, owned: readonly CatalogId[], count: number = CARD_COUNT, exclude: readonly CatalogId[] = []): CatalogId[] {
  const pool = CATALOG.map((i) => i.id).filter((id) => !owned.includes(id) && !exclude.includes(id));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = pool[i];
    pool[i] = pool[j];
    pool[j] = t;
  }
  return pool.slice(0, count);
}

export interface SpecialOffer { id: CatalogId; price: number; discount: number }
export const SPECIAL_MIN_PRICE = 200;
export const SPECIAL_DISCOUNTS: readonly number[] = [0.25, 0.3, 0.35, 0.4];

export function discountedPrice(price: number, discount: number): number {
  const unit = RINGS.classic.value;
  return Math.floor((price * (1 - discount)) / unit) * unit;
}

export function rollSpecial(rng: Rng, owned: readonly CatalogId[]): SpecialOffer | null {
  const left = CATALOG.filter((i) => !owned.includes(i.id));
  if (!left.length) return null;
  const top = left.filter((i) => i.price >= SPECIAL_MIN_PRICE);
  const pick = top.length ? top[Math.floor(rng() * top.length)] : [...left].sort((a, b) => b.price - a.price)[0];
  const discount = SPECIAL_DISCOUNTS[Math.floor(rng() * SPECIAL_DISCOUNTS.length)];
  return { id: pick.id, price: discountedPrice(pick.price, discount), discount };
}

export interface MerchantDeal { kind: MerchantKind; cards: CatalogId[]; special: SpecialOffer | null }

interface Slot { kind?: ItemKind; not?: ItemKind }

function shuffled<T>(rng: Rng, list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function fillSlots(rng: Rng, owned: readonly CatalogId[], slots: readonly Slot[], exclude: readonly CatalogId[] = []): CatalogId[] {
  const pool = shuffled(rng, CATALOG.filter((i) => !owned.includes(i.id) && !exclude.includes(i.id)));
  const used = new Set<CatalogId>();
  const take = (ok: (i: CatalogItem) => boolean) => {
    const hit = pool.find((i) => !used.has(i.id) && ok(i));
    if (hit) used.add(hit.id);
    return hit;
  };
  const cards: CatalogId[] = [];
  let missing = 0;
  for (const s of slots) {
    const hit = take((i) => (!s.kind || i.kind === s.kind) && (!s.not || i.kind !== s.not));
    if (hit) cards.push(hit.id); else missing++;
  }
  for (; missing > 0; missing--) {
    const hit = take(() => true);
    if (hit) cards.push(hit.id);
  }
  return cards;
}

function merchantSlots(rng: Rng, kind: MerchantKind): Slot[] {
  const main = MERCHANT_SELLS[kind];
  if (main) return [{ kind: main }, { kind: main }, { not: main }];
  if (kind === 'peddler') return shuffled(rng, KINDS).slice(0, CLASSIC_CARDS).map((k) => ({ kind: k }));
  return shuffled(rng, KINDS).map((k) => ({ kind: k }));
}

export function dealMerchant(rng: Rng, owned: readonly CatalogId[]): MerchantDeal {
  const kind: MerchantKind = rng() < SPECIAL_MERCHANT_CHANCE ? 'special' : CLASSIC_MERCHANTS[Math.floor(rng() * CLASSIC_MERCHANTS.length)];
  const special = kind === 'special' ? rollSpecial(rng, owned) : null;
  return { kind, cards: fillSlots(rng, owned, merchantSlots(rng, kind), special ? [special.id] : []), special };
}

export function dealFits(d: MerchantDeal): boolean {
  if (!(d.kind in MERCHANT_SELLS)) return false;
  return d.kind === 'special' ? d.cards.length <= SPECIAL_CARDS - 1 : d.special === null && d.cards.length <= CLASSIC_CARDS;
}

export type DrinkId = 'ale' | 'mead' | 'cider';
export interface Drink { readonly name: string; readonly price: number; readonly desc: string; readonly hp: number; readonly damage: number; readonly speed: number }
export const DRINKS: Readonly<Record<DrinkId, Drink>> = {
  ale: { name: 'Ale', price: 25, desc: '+20 max hp', hp: 20, damage: 0, speed: 0 },
  mead: { name: 'Mead', price: 40, desc: '+15% damage', hp: 0, damage: 0.15, speed: 0 },
  cider: { name: 'Cider', price: 30, desc: '+10% speed', hp: 0, damage: 0, speed: 0.1 },
};
export const DRINK_ORDER: readonly DrinkId[] = ['ale', 'mead', 'cider'];

export interface VillageLevel { readonly name: string; readonly at: number }
export const VILLAGE_LEVELS: readonly VillageLevel[] = [
  { name: 'Camp', at: 0 },
  { name: 'Tent camp', at: 150 },
  { name: 'Village', at: 400 },
  { name: 'Fountain square', at: 800 },
  { name: 'Rich town', at: 1400 },
  { name: 'Ringfall City', at: 2200 },
];

export function villageLevel(spent: number): number {
  let level = 1;
  VILLAGE_LEVELS.forEach((l, i) => { if (spent >= l.at) level = i + 1; });
  return level;
}

export function villageProgress(spent: number): { level: number; name: string; next: number | null; frac: number } {
  const level = villageLevel(spent);
  const cur = VILLAGE_LEVELS[level - 1];
  const nxt = VILLAGE_LEVELS[level] ?? null;
  return { level, name: cur.name, next: nxt ? nxt.at : null, frac: nxt ? (spent - cur.at) / (nxt.at - cur.at) : 1 };
}

export const WELL_RING_CHANCE = 0.35;

export interface Loadout {
  weapons: WeaponId[];
  specials: SpecialId[];
  armor: number;
  maxHp: number;
}

export function loadout(inv: Inventory): Loadout {
  const weapons: WeaponId[] = ['fists'];
  if (inv.melee) weapons.push(inv.melee);
  if (inv.range) weapons.push(inv.range);
  const specials = itemsOfKind('special').filter((i) => inv.owned.includes(i.id)).map((i) => i.id as SpecialId);
  return { weapons, specials, armor: inv.armor ? item(inv.armor).armor ?? 0 : 0, maxHp: PLAYER_HP };
}

export type Stage = 1 | 2 | 3;
export type Pattern = 'ring' | 'aimed' | 'spiral';
export const BOSS_MAX_HP = 600;
export const TELEGRAPH_MS = 450;

export interface StageInfo {
  readonly name: string;
  readonly color: number;
  readonly speed: number;
  readonly shotEveryMs: number;
  readonly ballSpeed: number;
  readonly pattern: Pattern;
  readonly dashEveryMs: number;
}
export const STAGES: Readonly<Record<Stage, StageInfo>> = {
  1: { name: 'Mossback', color: 0x5fbf4a, speed: 22, shotEveryMs: 1800, ballSpeed: 55, pattern: 'ring', dashEveryMs: 0 },
  2: { name: 'Mossback, angry', color: 0xe08a2c, speed: 44, shotEveryMs: 950, ballSpeed: 130, pattern: 'aimed', dashEveryMs: 0 },
  3: { name: 'Mossback, furious', color: 0xd83a3a, speed: 46, shotEveryMs: 800, ballSpeed: 70, pattern: 'spiral', dashEveryMs: 3200 },
};

// Stage 2's ring boomerang: every fourth attack he hurls a giant stolen ring that flies out,
// hangs spinning, then flies back to wherever he is now. Warned like everything else.
// Kept weaker than the furious stage: one hit per throw, less than a single ball.
export const BOOMERANG = { every: 4, warnMs: 750, range: 100, outMs: 650, hangMs: 260, backSpeed: 110, dmg: 10, hitR: 6 } as const;

/** How far out the ring is (0..1) at `t` ms into its flight: fast at first, slowing to a stop. */
export function boomerangOut(t: number, outMs: number = BOOMERANG.outMs): number {
  const k = Math.min(Math.max(t / outMs, 0), 1);
  return 1 - (1 - k) * (1 - k);
}

/** How far (up to `range`) a throw from `from` along `angle` can go before leaving `area`. */
export function reachInside(from: { x: number; y: number }, angle: number, range: number, area: { x: number; y: number; width: number; height: number }): number {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  let reach = range;
  if (dx > 1e-9) reach = Math.min(reach, (area.x + area.width - from.x) / dx);
  if (dx < -1e-9) reach = Math.min(reach, (area.x - from.x) / dx);
  if (dy > 1e-9) reach = Math.min(reach, (area.y + area.height - from.y) / dy);
  if (dy < -1e-9) reach = Math.min(reach, (area.y - from.y) / dy);
  return Math.max(0, reach);
}

/** A spin in whole quarter turns (one every `stepMs`), so pixel art stays sharp while it turns. */
export function quarterTurn(ms: number, stepMs: number): number {
  return (Math.floor(ms / stepMs) % 4) * (Math.PI / 2);
}

/** Stage 2 throws its ring on every `every`-th attack; the others stay aimed throws. */
export function stageTwoMove(attack: number): 'aimed' | 'boomerang' {
  return attack > 0 && attack % BOOMERANG.every === 0 ? 'boomerang' : 'aimed';
}

// Broken rings. Stage 1's cracked ring: every third attack he throws a cracked ring that snaps in two
// at a marked point; the halves fly off at an angle (the red line forks there). Weakest of his moves.
export const CRACKED = { every: 3, warnMs: 600, speed: 120, crackAt: 70, split: 0.6, shardSpeed: 115, dmg: 8 } as const;

/** Stage 1 throws a cracked ring on every `every`-th attack; the others stay his ring of balls. */
export function stageOneMove(attack: number): 'ring' | 'cracked' {
  return attack > 0 && attack % CRACKED.every === 0 ? 'cracked' : 'ring';
}

/** Where the two halves fly after the crack: either side of the throw. */
export function forkAngles(angle: number, split: number = CRACKED.split): [number, number] {
  return [angle - split, angle + split];
}

// Stage 3's ring shatter (a finale move): he crushes a giant ring overhead and its shards burst out
// in a star, one of them straight at you. Red rays show every shard's path while he charges.
export const SHATTER = { chargeMs: 1500, shards: 8, speed: 95, dmg: 12 } as const;

/** `n` directions evenly round a circle, the first one along `base`. */
export function starAngles(base: number, n: number = SHATTER.shards): number[] {
  return Array.from({ length: n }, (_, i) => base + (i * Math.PI * 2) / n);
}

export type FinaleMove = 'giantBall' | 'slamRain' | 'shatter';
export const FINALE = {
  firstAfterMs: 4000,
  everyMs: 11000,
  ball: { chargeMs: 2400, staggerDmg: 45, staggerHit: 80, stunMs: 1800, speed: 100, maxFlightMs: 1500, burst: 16, burstSpeed: 60, hitDmg: 25 },
  slam: { riseMs: 500, huntMs: 1500, lockMs: 700, fallMs: 160, radius: 34, dmg: 30, rainMs: 3000, rainEveryMs: 200, rainWarnMs: 700, dropRadius: 7, dropGap: 18 },
} as const;

const FINALE_ORDER: readonly FinaleMove[] = ['giantBall', 'slamRain', 'shatter'];
export function finaleMove(count: number): FinaleMove {
  return FINALE_ORDER[count % FINALE_ORDER.length];
}

export function staggers(dealt: number): boolean {
  return dealt >= FINALE.ball.staggerDmg;
}

export function rainSpots(rng: Rng, area: { x: number; y: number; width: number; height: number }, count: number, gap: number): { x: number; y: number }[] {
  const spots: { x: number; y: number }[] = [];
  for (let tries = 0; spots.length < count && tries < count * 20; tries++) {
    const x = area.x + 6 + rng() * (area.width - 12);
    const y = area.y + 6 + rng() * (area.height - 12);
    if (spots.every((s) => Math.hypot(s.x - x, s.y - y) >= gap)) spots.push({ x: Math.round(x), y: Math.round(y) });
  }
  return spots;
}

export function bossStage(hp: number, maxHp: number = BOSS_MAX_HP): Stage {
  if (hp > (maxHp * 2) / 3) return 1;
  if (hp > maxHp / 3) return 2;
  return 3;
}

export function stageStartHp(stage: Stage, maxHp: number = BOSS_MAX_HP): number {
  return stage === 1 ? maxHp : stage === 2 ? Math.floor((maxHp * 2) / 3) : Math.floor(maxHp / 3);
}

// The fight comes in three waves: his hounds, then his gang, then Mossback himself.
export type FoeKind = 'hound' | 'brute' | 'slinger';
export type Wave = 1 | 2 | 3;
export interface FoeInfo {
  readonly name: string;
  readonly hp: number;
  readonly speed: number;
  readonly attackEveryMs: number;
  readonly warnMs: number;
  readonly reach: number;
}
export const FOES: Readonly<Record<FoeKind, FoeInfo>> = {
  hound: { name: 'Hound', hp: 60, speed: 50, attackEveryMs: 2400, warnMs: 450, reach: 70 },
  brute: { name: 'Brute', hp: 110, speed: 26, attackEveryMs: 2600, warnMs: 600, reach: 24 },
  slinger: { name: 'Slinger', hp: 70, speed: 34, attackEveryMs: 2300, warnMs: 450, reach: 140 },
};
export const FOE_TOUCH_DMG = 6;
export const LUNGE = { speed: 190, ms: 320, dmg: 15, restMs: 650 } as const;
export const SMASH = { radius: 24, dmg: 16 } as const;
export const SLINGER_RANGE = { near: 55, far: 95 } as const;

export interface WaveInfo { readonly title: string; readonly sub: string; readonly hud: string; readonly color: number; readonly foes: readonly FoeKind[] }
export const WAVES: Readonly<Record<Wave, WaveInfo>> = {
  1: { title: "MOSSBACK'S HOUNDS", sub: 'Wave 1 of 3', hud: 'HOUNDS', color: 0xd953a8, foes: ['hound', 'hound'] },
  2: { title: "MOSSBACK'S GANG", sub: 'Wave 2 of 3', hud: 'GANG', color: 0xd29e40, foes: ['brute', 'slinger', 'brute'] },
  3: { title: 'MOSSBACK', sub: 'Wave 3 of 3', hud: 'MOSSBACK', color: STAGES[1].color, foes: [] },
};

export function waveHp(wave: Wave): number {
  return WAVES[wave].foes.reduce((sum, f) => sum + FOES[f].hp, 0);
}

/** The wave a fight starts in: the dev hook's boss stage skips straight to Mossback. */
export function startWave(wave: unknown, stage: unknown): Wave {
  if (stage === 2 || stage === 3) return 3;
  return wave === 2 || wave === 3 ? wave : 1;
}

export interface Drop { rings: Rarity[] }
export const RING_BONUS_PER_LEVEL = 0.15;
export function ringLuck(villageLevel: number): number {
  return 1 + RING_BONUS_PER_LEVEL * (Math.min(Math.max(villageLevel, 1), 6) - 1);
}
const extra = (rng: Rng, base: number, level: number): Rarity[] =>
  Array.from({ length: Math.round(base * ringLuck(level)) - base }, () => rollRing(rng));

export function stageDrop(rng: Rng, villageLevel = 1): Drop {
  const base: Rarity[] = [rollRing(rng, 'rare'), rollRing(rng), 'classic'];
  return { rings: [...base, ...extra(rng, base.length, villageLevel)] };
}
export function deathDrop(rng: Rng, villageLevel = 1): Drop {
  const base: Rarity[] = [rollRing(rng, 'rare'), rollRing(rng, 'rare'), rollRing(rng), 'classic'];
  return { rings: [...base, ...extra(rng, base.length, villageLevel)] };
}
/** A beaten minion drops one ring; the village bonus is the chance of a second (+15 % a level). */
export function foeDrop(rng: Rng, villageLevel = 1): Drop {
  const rings: Rarity[] = [rollRing(rng)];
  if (rng() < ringLuck(villageLevel) - 1) rings.push(rollRing(rng));
  return { rings };
}
export const RING_ON_HIT_CHANCE = 0.15;
export function hitDrop(rng: Rng, villageLevel = 1): Rarity | null {
  return rng() < RING_ON_HIT_CHANCE * ringLuck(villageLevel) ? rollRing(rng) : null;
}

export const RETAILER_EVERY_MS = 30_000;
export const RETAILER_STAYS_MS = 10_000;

export function retailerVisit(fightMs: number): number {
  if (fightMs < RETAILER_EVERY_MS) return 0;
  return fightMs % RETAILER_EVERY_MS < RETAILER_STAYS_MS ? Math.floor(fightMs / RETAILER_EVERY_MS) : 0;
}

export function msUntilRetailer(fightMs: number): number {
  return retailerVisit(fightMs) > 0 ? 0 : RETAILER_EVERY_MS - (fightMs % RETAILER_EVERY_MS);
}

export function msUntilRetailerLeaves(fightMs: number): number {
  return retailerVisit(fightMs) > 0 ? RETAILER_STAYS_MS - (fightMs % RETAILER_EVERY_MS) : 0;
}

export type SupplyId = 'potion' | 'bigPotion' | 'whetstone' | 'boots';
export interface Supply { readonly name: string; readonly price: number; readonly desc: string }
export const SUPPLIES: Readonly<Record<SupplyId, Supply>> = {
  potion: { name: 'Potion', price: 30, desc: '+30 hp' },
  bigPotion: { name: 'Big potion', price: 75, desc: 'full hp' },
  whetstone: { name: 'Whetstone', price: 60, desc: '+20% damage' },
  boots: { name: 'Boots', price: 50, desc: '+15% speed' },
};
export const SUPPLY_POOL = Object.keys(SUPPLIES) as SupplyId[];
export const STOCK_SIZE = 3;

export function rollStock(rng: Rng, count: number = STOCK_SIZE): SupplyId[] {
  const pool = [...SUPPLY_POOL];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = pool[i];
    pool[i] = pool[j];
    pool[j] = t;
  }
  return pool.slice(0, count);
}

const many = (r: Rarity, n: number): Rarity[] => Array.from({ length: n }, () => r);
const between = (rng: Rng, lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));

/**
 * Three chests on the dais, rolled fresh every win so the vault never pays the same twice:
 *   wooden    4-6 rings, each rolled with the normal drop odds (~75 rings worth)
 *   golden    always the middle chest: 2-4 rare + 1 super rare (~175)
 *   ultra     ULTRA LEGENDARY, 20 % of wins it replaces one wooden chest: 3-5 super rare + 3-5 rare (~500)
 */
export type ChestKind = 'wooden' | 'golden' | 'ultra';
export interface Chest { kind: ChestKind; rings: Rarity[] }
export const ULTRA_CHEST_CHANCE = 0.2;

export function rollChest(rng: Rng, kind: ChestKind): Rarity[] {
  if (kind === 'golden') return [...many('rare', between(rng, 2, 4)), 'superRare'];
  if (kind === 'ultra') return [...many('superRare', between(rng, 3, 5)), ...many('rare', between(rng, 3, 5))];
  return Array.from({ length: between(rng, 4, 6) }, () => rollRing(rng));
}

/** The vault for this win, left to right. */
export function rollTreasury(rng: Rng): Chest[] {
  const kinds: ChestKind[] = ['wooden', 'golden', 'wooden'];
  if (rng() < ULTRA_CHEST_CHANCE) kinds[rng() < 0.5 ? 0 : 2] = 'ultra';
  return kinds.map((kind) => ({ kind, rings: rollChest(rng, kind) }));
}

export interface FightResult { won: boolean; found: Rarity[]; wallet: Wallet; timeMs: number }

export function formatTime(ms: number): string {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
