/* ============================================================================
   js/config/catalog.js — Armory Shop Items, Weapons, Magic & Gear Names (v7.0)
   ============================================================================ */

export const SHOP_ITEMS = [
  { cat: "Armor", name: "Sage-Green Starter Hoodie", code: 'armor = ("green_hoodie")', key: "green_hoodie", slot: "armor", desc: "Sealed canonical sage-green hoodie" },
  { cat: "Armor", name: "Forest Moss Cloak", code: 'armor = ("moss_cloak")', key: "moss_cloak", slot: "armor", desc: "Sealed canonical adventurer cloak (+15 DEF)" },
  { cat: "Armor", name: "Dwarven Steel Plate", code: 'armor = ("steel_plate")', key: "steel_plate", slot: "armor", desc: "Heavy Grimsby plate (+40 DEF)" },
  { cat: "Armor", name: "Emerald Lotus Cape", code: 'armor = ("lotus_cape")', key: "lotus_cape", slot: "armor", desc: "Gold-trimmed mage cape (+40 MP)" },
  { cat: "Weapon", name: "Gleaming Iron Sword", code: 'weapon = ("iron_sword")', key: "iron_sword", slot: "weapon", desc: "Continuous sword animation + [P] Slash" },
  { cat: "Weapon", name: "Rune Forge Hammer", code: 'weapon = ("forge_hammer")', key: "forge_hammer", slot: "weapon", desc: "Continuous hammer showcase (keeps armor!)" },
  { cat: "Weapon", name: "Twin Wind Blades", code: 'weapon = ("twin_blades")', key: "twin_blades", slot: "weapon", desc: "Continuous dual-blade showcase (all armors!)" },
  { cat: "Shield", name: "Sunburst Aegis Shield", code: 'shield = ("sun_aegis")', key: "sun_aegis", slot: "shield", desc: "Golden off-hand shield (-50% Damage)" },
  { cat: "Sword FX", name: "Fire Dragon Slash", code: 'sword_magic = ("fire")', key: "fire", slot: "sword_magic", desc: "Blazing flame sword wave on [P]" },
  { cat: "Sword FX", name: "Starlight Cosmic Slash", code: 'sword_magic = ("starlight")', key: "starlight", slot: "sword_magic", desc: "Kai's rainbow nebula sword wave on [P]" },
  { cat: "Spell FX", name: "Starlight Rain AoE", code: 'cast_magic = ("starlight_rain")', key: "starlight_rain", slot: "cast_magic", desc: "Full-screen starlight rain on [R]!" },
  { cat: "Potion", name: "Buy Emerald Heal Potion", code: 'buy = ("heal_potion")', key: "heal_potion", slot: "potion", desc: "Buy from Grimsby with [C] (+50 HP)" }
];

export const GEAR_NAMES = {
  green_hoodie: "Sage-Green Hoodie",
  blue_hoodie: "Sage-Green Hoodie",
  teal_tunic: "Adventurer Cloak",
  moss_cloak: "Forest Moss Cloak",
  steel_plate: "Dwarven Steel Plate",
  lotus_cape: "Emerald Lotus Cape",
  none: "Unarmed",
  iron_sword: "Iron Sword",
  forge_hammer: "Forge Hammer",
  twin_blades: "Twin Wind Blades"
};

export function formatGearName(key) {
  return GEAR_NAMES[key] || key;
}
