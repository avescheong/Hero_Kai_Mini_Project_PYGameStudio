/* ============================================================================
   js/modules/master_curriculum.js — 10-World / 120-Module Browser Data
   New worlds or modules can be appended here and registered via ModuleRegistry.
   ============================================================================ */
import { ModuleRegistry } from "./registry.js";

const WORLDS = [
  "W1: Hero Awakening & Motion (M001–M012)",
  "W2: Keyboard & Combo Controls (M013–M024)",
  "W3: Ladders, Springs & Boxes (M025–M036)",
  "W4: Monsters & [P] Combat (M037–M048)",
  "W5: HP, MP & Stamina Bars (M049–M060)",
  "W6: Environment & Biomes (M061–M072)",
  "W7: Armory Shop & Gear (M073–M084)",
  "W8: String Pup & Spirits (M085–M096)",
  "W9: Chests, Potions & Quests (M097–M108)",
  "W10: Boss Arena & Publish (M109–M120)"
];

const CURRICULUM_ITEMS = [
  { m: 1, w: 0, title: "Spawning Hero Kai", steps: ['hero = ("kai")', 'skin = ("blue_hoodie")', 'spawn_x = 400', 'spawn_y = 320'] },
  { m: 2, w: 0, title: "First Left Command", steps: ['print = ("left")', 'step_size = 40', 'print = ("left")', 'face = ("west")'] },
  { m: 3, w: 0, title: "First Right Command", steps: ['print = ("right")', 'step_size = 60', 'print = ("right")', 'face = ("east")'] },
  { m: 13, w: 1, title: "Wiring Key [A] Walk Left", steps: ['a = ("left")', 'arrow_left = ("left")', 'repeat_key = ("on")', 'flip_sprite = ("west")'] },
  { m: 14, w: 1, title: "Wiring Key [D] Walk Right", steps: ['d = ("right")', 'arrow_right = ("right")', 'accel = 0.4', 'flip_sprite = ("east")'] },
  { m: 15, w: 1, title: "Wiring [W] Ladder-Only Up", steps: ['w = ("up")', 'ladder_check = ("strict")', 'climb_speed = 2', 'no_ladder = ("ignore")'] },
  { m: 25, w: 2, title: "Spawning Wooden Ladder", steps: ['tool = ("ladder")', 'ladder_x = 260', 'ladder_rungs = 6', 'climb_snap = ("on")'] },
  { m: 27, w: 2, title: "Bouncy Mushroom Spring", steps: ['tool = ("mushroom_spring")', 'spring_x = 420', 'bounce_mult = 1.55', 'spore_puff = ("on")'] },
  { m: 29, w: 2, title: "Pushable Wooden Crate", steps: ['tool = ("box")', 'box_x = 520', 'box_weight = 1.0', 'pushable = ("true")'] },
  { m: 37, w: 3, title: "Spawning Jumping Mushroom", steps: ['enemy = ("mushroom")', 'mob_x = 740', 'mob_hp = 60', 'hop_interval = 45'] },
  { m: 41, w: 3, title: "Binding [P] Melee Attack", steps: ['p = ("attack")', 'slash_arc = 75', 'attack_dmg = 25', 'cooldown = 18'] },
  { m: 43, w: 3, title: "Binding [E] Fireball Spell", steps: ['e = ("fireball")', 'proj_speed = 7.5', 'spell_dmg = 30', 'range = 500'] },
  { m: 49, w: 4, title: "Coding Top HP Bar", steps: ['hp = 100', 'max_hp = 100', 'hp_bar = ("show_top")', 'bar_color = ("crimson")'] },
  { m: 50, w: 4, title: "Coding Top MP Bar", steps: ['mp = 80', 'max_mp = 80', 'mp_bar = ("show_top")', 'bar_color = ("arcane_blue")'] },
  { m: 51, w: 4, title: "Coding Top Stamina Bar", steps: ['stamina = 100', 'max_stamina = 100', 'stamina_bar = ("show_top")', 'bar_color = ("emerald")'] },
  { m: 52, w: 4, title: "Sprint Drains Stamina", steps: ['run_cost = 15', 'sprint_key = ("shift")', 'zero_stamina = ("walk_only")', 'pant_emote = ("on")'] },
  { m: 61, w: 5, title: "Whispering Woods Trees", steps: ['biome = ("whispering_woods")', 'tree_count = 5', 'lantern_glow = ("amber")', 'canopy_sway = 1'] },
  { m: 67, w: 5, title: "Swirling Exit Portal", steps: ['goal = ("portal")', 'portal_x = 1140', 'spin_fps = 8', 'warp_key = ("w")'] },
  { m: 74, w: 6, title: "Equipping Forest Moss Cloak", steps: ['armor = ("moss_cloak")', 'def_bonus = 15', 'stealth_bonus = 10', 'keep_weapon = ("true")'] },
  { m: 78, w: 6, title: "Wielding Rune Forge Hammer", steps: ['weapon = ("forge_hammer")', 'atk_bonus = 38', 'stun_chance = 25', 'keep_armor = ("true")'] },
  { m: 85, w: 7, title: "Summoning String the Pup", steps: ['pet = ("string")', 'pet_follow = ("kai")', 'follow_dist = 55', 'bark_key = ("b")'] },
  { m: 98, w: 8, title: "Golden Durian Jackpot Chest", steps: ['chest = ("golden_durian")', 'require_key = ("rune_key")', 'drop_item = ("lotus_cape")', 'fanfare = 1'] },
  { m: 109, w: 9, title: "Spawning Bug King Boss", steps: ['boss = ("bug_king")', 'boss_hp = 2500', 'boss_bar = ("top_center")', 'scale = 1.6'] },
  { m: 120, w: 9, title: "Grand Finale: Publish RPG", steps: ['boss = ("bug_king")', 'boss_hp = 2500', 'u = ("meteor_strike")', 'game = ("publish")'] }
];

export function initMasterCurriculum() {
  WORLDS.forEach((title, idx) => ModuleRegistry.registerWorld(idx, title));
  ModuleRegistry.registerCurriculumModules(CURRICULUM_ITEMS);
}
