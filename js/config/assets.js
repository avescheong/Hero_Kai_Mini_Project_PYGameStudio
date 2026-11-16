/* ============================================================================
   js/config/assets.js — Clean 18-Atlas Sprite Registry (v7.0)
   Sealed & Locked:
   - kai_hoodie_locomotion_4x4.webp
   - kai_locomotion_4x4.webp (kai_adventurer_locomotion_4x4.png)
   - kai_combat_gear_4x4.webp
   ============================================================================ */

export const ATLAS_URLS = {
  hoodie: "assets/kai_hoodie_locomotion_4x4.webp",
  adventurer: "assets/kai_locomotion_4x4.webp",
  combat: "assets/kai_combat_gear_4x4.webp",
  armored: "assets/kai_armored_and_lotus_4x4.webp",
  weapons: "assets/kai_weapons_variants_4x4.webp",
  climbAllArmors: "assets/kai_all_armors_climbing_v2_4x4.webp",
  twinBladesAll: "assets/kai_twinblades_all_armors_4x4.webp",
  swordElemental: "assets/kai_elemental_sword_swings_4x4.webp",
  magicElemental: "assets/kai_elemental_magic_cast_4x4.webp",
  stringFull: "assets/string_companion_full_4x4.webp",
  monsters: "assets/pythonia_monsters_4x4.webp",
  monstersTier2: "assets/pythonia_monsters_tier2_slimes_golems_4x4.webp",
  bossNpcs: "assets/pythonia_boss_npcs_spirits_4x4.webp",
  props: "assets/pythonia_props_tools_4x4.webp",
  env: "assets/pythonia_environment_biomes_4x4.webp",
  skyParallax: "assets/pythonia_sky_parallax_biomes_4x4.webp",
  seamlessHorizons: "assets/pythonia_transparent_mountains_4x1.webp",
  transparentMountains: "assets/pythonia_transparent_mountains_4x1.webp",
  treesLaddersWalls: "assets/pythonia_trees_ladders_walls_4x4.webp",
  gridTiles: "assets/pythonia_grid_tiles_bridges_water_4x4.webp",
  vfxPickups: "assets/pythonia_vfx_pickups_hazards_4x4.webp",
  catalogGear: "assets/catalog_armor_weapons.webp"
};

export const LOADED_IMAGES = {};

export function preloadAllAtlases() {
  Object.keys(ATLAS_URLS).forEach((key) => {
    const img = new Image();
    img.src = ATLAS_URLS[key];
    LOADED_IMAGES[key] = img;
  });
}
