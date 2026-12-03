#!/usr/bin/env bash
# Big source art (art/) -> game-size sprites (public/media/sprites/<key>.png).
#
# The team draws big (hundreds of pixels); the game is a 320x180 grid. This shrinks every picture
# to its size in game pixels and saves it under the sprite key the game looks for. Run it after
# adding or changing a file in art/:   npm run art     (needs ImageMagick: brew install imagemagick)
#
# One line per sprite:  <source in art/>  <key>  <width>x<height>  <mode>
#   cut   a cutout: trim the empty border, shrink, hard edges (alpha is either on or off)
#   tile  a texture the game repeats (grass, water, planks): shrink the whole picture
#   ttile like tile, but trim the empty border first (a tile drawn on a bigger canvas)
#   cover fill exactly that size, cropping what sticks out (backgrounds)
#   bob   like cut, but the figure sits 1 pixel lower (frame 2 of an idle animation)
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=public/media/sprites
command -v magick >/dev/null || { echo "ImageMagick is missing: brew install imagemagick"; exit 1; }

make() {
  local src="art/$1" key="$2" size="$3" mode="$4" w="${3%x*}" h="${3#*x}"
  case "$mode" in
    cut)   magick "$src" -trim +repage -filter Box -resize "${size}!" -channel A -threshold 50% +channel "$OUT/$key.png" ;;
    bob)   magick "$src" -trim +repage -filter Box -resize "${w}x$((h - 1))!" -channel A -threshold 50% +channel \
             -background none -gravity south -extent "$size" "$OUT/$key.png" ;;
    tile)  magick "$src" -filter Box -resize "${size}!" "$OUT/$key.png" ;;
    ttile) magick "$src" -trim +repage -filter Box -resize "${size}!" "$OUT/$key.png" ;;
    cover) magick "$src" -filter Box -resize "${size}^" -gravity center -extent "$size" "$OUT/$key.png" ;;
  esac
  echo "  $key  $size  <- $1"
}

echo "art/ -> $OUT"
make Tree.png                 tree            20x21   cut
make Tree_v02_apple.png       tree_apple      20x21   cut
make Bush_Big_Ver02.png       bush_big        19x11   cut
make Bush_Big_Berry_Ver02.png bush_big_berry  19x11   cut
make Bush_Mid_Ver02.png       bush_mid        23x10   cut
make Bush_Mid_Berry_Ver02.png bush_mid_berry  23x10   cut
make Puff.png             cloud           24x19   cut
make Grass.png            grass           32x32   tile
make Water_LilyPad.avif   water           37x37   tile
make WoodenFloor.jpg      floor_wood      64x36   tile
make WoodenWall.png       wall_wood       30x20   tile
# Paths: dirt (camp), cobblestone (village), stone brick (town); the village paves as it grows
make Path_1.png           path_dirt       32x32   ttile
make Path_2Ver02.png      path_cobble     40x40   ttile
make Path_3.png           path_brick      40x40   ttile
make Sky03.avif           sky             312x172 cover

# The merchant: one robe colour per deal, the blanket matches. merchant_0/1 + blanket = default.
make Merchant/Merchant_Green.png              merchant_0  16x18 cut
make Merchant/Merchant_Green.png              merchant_1  16x18 bob
make Merchant/Blanket/March_Blanket_Original.png blanket  36x18 cut
make Merchant/Blanket/March_Blanket_Original.png rug      249x168 cut   # big: behind the shop cards
for c in DarkBlue Gray Green Orange Red Special; do
  k=$(echo "$c" | tr '[:upper:]' '[:lower:]')
  make "Merchant/Merchant_$c.png"              "merchant_${k}_0" 16x18 cut
  make "Merchant/Merchant_$c.png"              "merchant_${k}_1" 16x18 bob
  make "Merchant/Blanket/March_Blanket_$c.png" "blanket_$k"      36x18 cut
  make "Merchant/Blanket/March_Blanket_$c.png" "rug_$k"          249x168 cut
done

# The boss: one picture; boot makes the stage colours, the key and the hit flash, the arena moves it.
# Armor you can see on the hero (front view; it serves every direction). Hand-drawn at game size in art/Armor/Hero:
# 9x16, the same footprint as the farmer and the leather hero, so the hand, the hitbox and the weapon grip never change
# when he puts armor on. (art/Armor/*.png are the 32x32 item icons; they are not used on the hero.)
for m in copper bronze iron steel magnetite; do make "Armor/Hero/$m.png" "hero_$m" 9x16 cut; done
# The hero himself: the farmer (no armour; it replaces the old 8x10 placeholder everywhere), and in leather
make Hero/farmer.png             player          9x16 cut
make Hero/leather.png            hero_leather    9x16 cut
make villagers/villager_a.png   villager_a     9x16 cut
make villagers/villager_b.png   villager_b     9x16 cut
make villagers/elder.png        elder          9x16 cut
make villagers/grandpa.png      grandpa        9x16 cut
make villagers/kid.png          kid            7x12 cut
make villagers/fisher.png       fisher         14x16 tile
make Boss_Ver02.png              boss_art        32x35 cut
# Campfire: level 1 wood only, level 2 in a ring of stones (boot adds the flicker frames).
make Campfire/Campfire_1.png     campfire_wood   18x17 cut
make Campfire/Campfire_2.png     campfire_stone  16x18 cut

# Weapons in hand (the game turns them toward the aim). Sources are the 32x32 drawings in art/Weapons, shrunk so the
# held length is about the swing reach minus the ~4 px hand offset (dagger 12, sword 18, axe 18, mace 18, war hammer 20),
# and bow / crossbow about the hero's height (16). Sizes are as drawn: the sword, axe, mace, hammer and dagger point up.
make Weapons/dagger.png      dagger      4x8   cut
make Weapons/sword.png       sword       5x14  cut
make Weapons/axe.png         axe         5x14  cut
make Weapons/mace.png        mace        6x14  cut
make Weapons/warhammer.png   warhammer   8x16  cut
make Weapons/spear.png       spear       23x3  cut
make Weapons/slingshot.png   slingshot   7x7   cut
make Weapons/bow.png         bow         5x16  cut
make Weapons/crossbow.png    crossbow    12x14 cut
make Weapons/handcannon.png  handcannon  10x3  cut

# Spells (fireball, freeze): the orb flies (their HUD icon is a potion, below); the casting hand flashes when you
# cast; the ring bursts where it hits. Drawn at game scale.
for s in fireball freeze; do
  make "Spells/$s.png"       "proj_$s"       8x10  cut
  make "Spells/${s}_held.png"  "proj_${s}_cast" 14x12 cut
  make "Spells/${s}_ring.png"  "proj_${s}_hit"  22x24 cut
done
make Spells/fireball_potion.png  icon_fireball   7x9   cut
make Spells/fireball_potion.png  card_fireball   16x19 cut
# Fireball, Freeze, Health suck and Poison are shown as potions (HUD icon + merchant card), kept tall like the drawings
make Spells/freeze_potion.png    icon_freeze     6x9   cut
make Spells/freeze_potion.png    card_freeze     12x19 cut
make Supplies/health_potion.png  icon_healthSuck 8x9   cut
make Supplies/health_potion.png  card_healthSuck 16x19 cut
make Spells/poison_potion.png    icon_poison     6x9   cut
make Spells/poison_potion.png    card_poison     13x19 cut
# Fisherman's supplies
make Supplies/health_potion.png  supply_potion   11x13 cut
# The bar: the team's beer mugs, drawn at game size. full = your drink, half = while it pours,
# spilled = no drink yet; the full one, small, is the drink icon (bar menu, the hanging sign).
make Bar/full_beer.png           beer_full       21x24 cut
make Bar/half_empty_beer.png     beer_half       21x21 cut
make Bar/spilled_beer.png        beer_spilled    26x16 cut
make Bar/full_beer.png           mug             8x9   cut
# Mossback's minions, drawn in his palette (the code paints the same grids in src/foeArt.ts if a file is missing).
# tile = plain resize: no trim, so a sprite keeps its own empty columns.
make foes/foe_hound_0.png   foe_hound_0    18x12 tile
make foes/foe_hound_1.png   foe_hound_1    18x12 tile
make foes/foe_brute_0.png   foe_brute_0    17x16 tile
make foes/foe_brute_1.png   foe_brute_1    17x16 tile
make foes/foe_slinger_0.png foe_slinger_0  13x16 tile
make foes/foe_slinger_1.png foe_slinger_1  13x16 tile
