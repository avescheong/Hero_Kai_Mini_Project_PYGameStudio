/* ============================================================================
   js/modules/studio_milestones.js — v7.0 Renamed & Concise 12-Module Plan
   ============================================================================ */
import { ModuleRegistry } from "./registry.js";

const ROW6_FLAG_CHOICES = [
  'flag = ("spawn", "B6")',
  'flag = ("spawn", "D6")',
  'flag = ("spawn", "F6")',
  'flag = ("spawn", "H6")',
  'flag = ("spawn", "K6")',
  'flag = ("spawn", "N6")'
];

const ROW7_HERO_CHOICES = [
  'hero = ("kai", "B7")',
  'hero = ("kai", "D7")',
  'hero = ("kai", "F7")',
  'hero = ("kai", "H7")',
  'hero = ("kai", "K7")',
  'hero = ("kai", "N7")'
];

const ROW7_TREE_CHOICES_1 = [
  'tree = ("maple", "C7")',
  'tree = ("oak", "B7")',
  'tree = ("palm", "E7")',
  'tree = ("lantern", "G7")'
];

const ROW7_TREE_CHOICES_2 = [
  'tree = ("palm", "H7")',
  'tree = ("maple", "J7")',
  'tree = ("lantern", "L7")',
  'tree = ("oak", "N7")'
];

const STUDIO_MODULES_V7 = [
  {
    id: 1,
    code: "Module 1",
    title: "World Grid, Floor & Walls",
    steps: [
      {
        code: 'grid = ("on", "16x8")',
        explain: "Step 1: Shows the 16×8 coordinate grid (A1–P8).",
        playPrompt: "16×8 Blueprint Grid ON! Hover any square to check its cell.",
        missionTitle: "Step 1: Turn On 16×8 Grid",
        missionGoal: "Show the 16×8 grid (Columns A–P, Rows 1–8) to place blocks accurately.",
        tutorialHtml: "<code>grid = (\"on\", \"16x8\")</code><br>• <code>\"on\"</code> shows grid lines<br>• <code>\"16x8\"</code> sets A–P &amp; Rows 1–8",
        kaiQuote: "Start with the blueprint grid! Type grid = (\"on\", \"16x8\")!"
      },
      {
        code: 'floor = ("grass", "row_7")',
        explain: "Step 2: Builds your solid Row 7 floor (A7–P7).",
        playPrompt: "Solid Floor built across Row 7!",
        choices: [
          'floor = ("grass", "row_7")',
          'floor = ("moss_stone", "row_7")',
          'floor = ("crystal_tile", "row_7")',
          'floor = ("forge_brick", "row_7")'
        ],
        missionTitle: "Step 2: Build Row 7 Floor",
        missionGoal: "Lay a solid floor across Row 7 so Kai can stand and walk.",
        tutorialHtml: "<code>floor = (\"grass\", \"row_7\")</code><br>Styles: <code>grass</code>, <code>moss_stone</code>, <code>crystal_tile</code>, <code>forge_brick</code>",
        kaiQuote: "Pick a floor style or type floor = (\"grass\", \"row_7\")!"
      },
      {
        code: 'flag = ("spawn", "D6")',
        explain: "Step 3: Places Kai's Spawn Flag on Row 6 (A6–P6).",
        playPrompt: "Spawn Flag planted on Row 6!",
        choices: ROW6_FLAG_CHOICES,
        missionTitle: "Step 3: Place Spawn Flag (Row 6)",
        missionGoal: "Place the blue Spawn Flag on any column from A6 to P6 (Row 6 only).",
        tutorialHtml: "<code>flag = (\"spawn\", \"D6\")</code><br>• Pick any column on <strong>Row 6</strong>: <code>A6</code>–<code>P6</code>",
        kaiQuote: "Plant my Spawn Flag anywhere on Row 6 (A6–P6)!"
      },
      {
        code: 'walls = ("stone", "A7")',
        explain: "Step 4: Places left wall block 1 at A7.",
        playPrompt: "Wall block placed at A7! Next stack A6.",
        missionTitle: "Step 4: Left Wall Block (A7)",
        missionGoal: "Place the bottom-left stone block at A7.",
        tutorialHtml: "<code>walls = (\"stone\", \"A7\")</code><br>Places 1 block at <code>A7</code>.",
        kaiQuote: "Block 1 locked at A7! Now let's stack A6."
      },
      {
        code: 'walls = ("stone", "A6")',
        explain: "Step 5: Stacks left wall block 2 at A6.",
        playPrompt: "Wall block stacked at A6! One more at A5.",
        missionTitle: "Step 5: Left Wall Block (A6)",
        missionGoal: "Stack the middle stone block above A7 at A6.",
        tutorialHtml: "<code>walls = (\"stone\", \"A6\")</code><br>Changes Row 7 to Row 6.",
        kaiQuote: "Two blocks stacked! Next cap it at A5!"
      },
      {
        code: 'walls = ("stone", "A5")',
        explain: "Step 6: Finishes left wall block 3 at A5.",
        playPrompt: "Left wall done! Next build P7–P5 in one line!",
        missionTitle: "Step 6: Left Wall Block (A5)",
        missionGoal: "Place the top left-wall block at A5.",
        tutorialHtml: "<code>walls = (\"stone\", \"A5\")</code><br>Next: build 3 blocks in ONE line!",
        kaiQuote: "Left wall done! Let's speed-build the right wall next!"
      },
      {
        code: 'walls = ("stone", "P7, P6, P5")',
        explain: "Step 7: Builds P7, P6, P5 together in one command!",
        playPrompt: "P7, P6, and P5 built at once! Module 1 Complete!",
        missionTitle: "Step 7: 3 Blocks in One Line",
        missionGoal: "Build all three right-wall blocks (P7, P6, P5) together.",
        tutorialHtml: "<code>walls = (\"stone\", \"P7, P6, P5\")</code><br>Comma-separated cells build all at once!",
        kaiQuote: "Three blocks built in one line of Python!"
      }
    ]
  },
  {
    id: 2,
    code: "Module 2",
    title: "Hero Awakening & Speech",
    steps: [
      {
        code: 'hero = ("kai", "D7")',
        explain: "Step 1: Spawns Hero Kai anywhere on Row 7 (A7–P7).",
        playPrompt: "Hero Kai spawned on Row 7!",
        choices: ROW7_HERO_CHOICES,
        missionTitle: "Step 1: Spawn Kai (Row 7)",
        missionGoal: "Spawn Hero Kai anywhere from A7 to P7 (Row 7 only).",
        tutorialHtml: "<code>hero = (\"kai\", \"D7\")</code><br>• Choose any column on <strong>Row 7</strong>: <code>A7</code>–<code>P7</code>",
        kaiQuote: "Pick A7 to P7 to spawn me on Row 7!"
      },
      {
        code: 'print = ("left")',
        explain: "Step 2: Walks Hero Kai west (left).",
        playPrompt: "Kai walks left!",
        missionTitle: "Step 2: Walk Left",
        missionGoal: "Make Hero Kai walk west across Row 7.",
        tutorialHtml: "<code>print = (\"left\")</code><br>Plays Kai's left walk cycle.",
        kaiQuote: "Walking west toward the A7 wall!"
      },
      {
        code: 'print = ("right")',
        explain: "Step 3: Walks Hero Kai east (right).",
        playPrompt: "Kai walks right!",
        missionTitle: "Step 3: Walk Right",
        missionGoal: "Make Hero Kai walk east across Row 7.",
        tutorialHtml: "<code>print = (\"right\")</code><br>Flips Kai east and walks.",
        kaiQuote: "Walking east across Row 7!"
      },
      {
        code: 'say = ("I built this floor!")',
        explain: "Step 4: Shows Kai's speech bubble for 10 seconds.",
        playPrompt: "Speech bubble stays up for 10 seconds!",
        missionTitle: "Step 4: Hero Speech Bubble",
        missionGoal: "Make Kai say \"I built this floor!\" overhead for 10 seconds.",
        tutorialHtml: "<code>say = (\"I built this floor!\")</code><br>Text in quotes shows for <strong>10 seconds</strong>.",
        kaiQuote: "I built this floor!"
      }
    ]
  },
  {
    id: 3,
    code: "Module 3",
    title: "Sky, Horizon & Row-7 Trees",
    steps: [
      {
        code: 'sky = ("twilight")',
        explain: "Step 1: Sets the background sky gradient.",
        playPrompt: "Sky painted!",
        choices: ['sky = ("twilight")', 'sky = ("day_blue")', 'sky = ("sunset_gold")', 'sky = ("crystal_cavern")'],
        missionTitle: "Step 1: Choose Sky Theme",
        missionGoal: "Pick a background sky gradient for your world.",
        tutorialHtml: "<code>sky = (\"twilight\")</code><br><code>day_blue</code>, <code>sunset_gold</code>, <code>twilight</code>, <code>crystal_cavern</code>",
        kaiQuote: "The dark void is gone! Now let's add a Moon or Sun."
      },
      {
        code: 'celestial = ("crescent_moon")',
        explain: "Step 2: Places a Crescent Moon or Golden Sun in the sky.",
        playPrompt: "Moon or Sun added to the sky!",
        choices: ['celestial = ("crescent_moon")', 'celestial = ("golden_sun")'],
        missionTitle: "Step 2: Add Moon or Sun",
        missionGoal: "Place a glowing Moon or Sun high in the sky.",
        tutorialHtml: "<code>celestial = (\"crescent_moon\")</code> or <code>\"golden_sun\"</code>",
        kaiQuote: "Look up! Next, let's add transparent mountains."
      },
      {
        code: 'mountain = ("transparent_mountains")',
        explain: "Step 3: Loads pythonia_transparent_mountains_4x1 over the sky.",
        playPrompt: "Transparent mountains added cleanly!",
        choices: [
          'mountain = ("transparent_mountains")',
          'mountain = ("snow_peaks")',
          'mountain = ("twilight_peaks")',
          'mountain = ("forest_hills")',
          'mountain = ("crystal_crags")'
        ],
        missionTitle: "Step 3: Transparent Mountains",
        missionGoal: "Add transparent edge-to-edge peaks (pythonia_transparent_mountains_4x1) over your sky.",
        tutorialHtml: "<code>mountain = (\"transparent_mountains\")</code><br>Options: <code>snow_peaks</code>, <code>twilight_peaks</code>, <code>forest_hills</code>, <code>crystal_crags</code>",
        kaiQuote: "The transparent peaks blend cleanly over our sky!"
      },
      {
        code: 'tree = ("maple", "C7")',
        explain: "Step 4: Plants a tree on Row 7 (A7–P7).",
        playPrompt: "Tree 1 planted on Row 7!",
        choices: ROW7_TREE_CHOICES_1,
        missionTitle: "Step 4: Plant Tree 1 (Row 7)",
        missionGoal: "Plant Maple, Oak, Palm, or Lantern on any Row 7 cell.",
        tutorialHtml: "<code>tree = (\"maple\", \"C7\")</code><br>Types: <code>maple</code>, <code>oak</code>, <code>palm</code>, <code>lantern</code>",
        kaiQuote: "Plant any tree style on Row 7!"
      },
      {
        code: 'tree = ("palm", "H7")',
        explain: "Step 5: Plants a second tree on Row 7.",
        playPrompt: "Second tree planted on Row 7!",
        choices: ROW7_TREE_CHOICES_2,
        missionTitle: "Step 5: Plant Tree 2 (Row 7)",
        missionGoal: "Add a second tree style on another Row 7 cell.",
        tutorialHtml: "<code>tree = (\"palm\", \"H7\")</code><br>Add as many trees as you want!",
        kaiQuote: "Our Row 7 forest looks awesome!"
      }
    ]
  },
  {
    id: 4,
    code: "Module 4",
    title: "Core Keys (WASD & Jump)",
    steps: [
      {
        code: 'a = ("left")',
        explain: "Step 1: Wires key [A] to walk left.",
        playPrompt: "PLAYTEST: Press [A] to walk left!",
        missionTitle: "Step 1: Wire [A] Walk Left",
        missionGoal: "Bind keyboard key [A] so Kai walks left.",
        tutorialHtml: "<code>a = (\"left\")</code><br>Binds <code>KeyA</code> to left movement.",
        kaiQuote: "Press [A] right now to walk left!"
      },
      {
        code: 'd = ("right")',
        explain: "Step 2: Wires key [D] to walk right.",
        playPrompt: "PLAYTEST: Press [D] to walk right!",
        missionTitle: "Step 2: Wire [D] Walk Right",
        missionGoal: "Bind keyboard key [D] so Kai walks right.",
        tutorialHtml: "<code>d = (\"right\")</code><br>Binds <code>KeyD</code> to right movement.",
        kaiQuote: "Press [D] to walk right!"
      },
      {
        code: 'w = ("up")',
        explain: "Step 3: Wires [W] strictly to climb ladders.",
        playPrompt: "Key [W] wired for ladders!",
        missionTitle: "Step 3: Wire [W] Climb Ladder",
        missionGoal: "Bind [W] to climb only when Kai is on a ladder.",
        tutorialHtml: "<code>w = (\"up\")</code><br>Only climbs when overlapping a ladder.",
        kaiQuote: "W is wired! We'll add ladders in Module 6."
      },
      {
        code: 'space = ("jump")',
        explain: "Step 4: Wires [Spacebar] to jump.",
        playPrompt: "PLAYTEST: Tap [Space] to jump!",
        missionTitle: "Step 4: Wire [Space] Jump",
        missionGoal: "Bind the Spacebar so Kai can jump up.",
        tutorialHtml: "<code>space = (\"jump\")</code><br>Applies upward jump velocity.",
        kaiQuote: "Tap [Spacebar] to jump!"
      }
    ]
  },
  {
    id: 5,
    code: "Module 5",
    title: "Combo Moves & Sprint",
    steps: [
      {
        code: 's = ("down")',
        explain: "Step 1: Wires [S] to crouch or climb down.",
        playPrompt: "PLAYTEST: Hold [S] to crouch!",
        missionTitle: "Step 1: Wire [S] Crouch",
        missionGoal: "Bind [S] so Kai crouches low or climbs down ladders.",
        tutorialHtml: "<code>s = (\"down\")</code><br>Lowers Kai's stance.",
        kaiQuote: "Hold [S] to crouch!"
      },
      {
        code: 'd + space = ("jump_front")',
        explain: "Step 2: Wires [D + Space] forward leap.",
        playPrompt: "PLAYTEST: Hold [D + Space] to leap forward!",
        missionTitle: "Step 2: Forward Leap (D + Space)",
        missionGoal: "Combine [D] and [Space] for a forward arc jump.",
        tutorialHtml: "<code>d + space = (\"jump_front\")</code><br>Moves right while jumping.",
        kaiQuote: "Hold [D + Spacebar] together to leap forward!"
      },
      {
        code: 's + d = ("crawl_front")',
        explain: "Step 3: Wires [S + D] belly crawl.",
        playPrompt: "PLAYTEST: Hold [S + D] to belly-crawl!",
        missionTitle: "Step 3: Belly Crawl (S + D)",
        missionGoal: "Let Kai crawl low under security lasers.",
        tutorialHtml: "<code>s + d = (\"crawl_front\")</code><br>Plays Kai's crawl animation.",
        kaiQuote: "Hold [S + D] to crawl low!"
      },
      {
        code: 'shift + d = ("run_front")',
        explain: "Step 4: Wires [Shift + D] sprint.",
        playPrompt: "PLAYTEST: Hold [Shift + D] to sprint!",
        missionTitle: "Step 4: Turbo Sprint (Shift + D)",
        missionGoal: "Bind [Shift + D] so Kai dashes at high speed.",
        tutorialHtml: "<code>shift + d = (\"run_front\")</code><br>Triggers sprint speed &amp; animation.",
        kaiQuote: "Hold [Shift + D] to sprint across the stage!"
      }
    ]
  },
  {
    id: 6,
    code: "Module 6",
    title: "Ladders, Springs & Combat Outfit",
    steps: [
      {
        code: 'tool = ("ladder", "D4")',
        explain: "Step 1: Places a Wooden Ladder + West Sky Platform at D4.",
        playPrompt: "PLAYTEST: Stand at D and hold [W] to climb!",
        missionTitle: "Step 1: Wooden Ladder (D4)",
        missionGoal: "Place a connected Wooden Ladder at D4 and climb with [W].",
        tutorialHtml: "<code>tool = (\"ladder\", \"D4\")</code><br>Climbs smoothly in Kai's Green Hoodie.",
        kaiQuote: "Walk to D and hold [W] to climb up!"
      },
      {
        code: 'tool = ("rope_ladder", "L3")',
        explain: "Step 2: Places a Rope Ladder + East Canopy Platform at L3.",
        playPrompt: "PLAYTEST: Climb the L3 Rope Ladder with [W]!",
        missionTitle: "Step 2: Rope Ladder (L3)",
        missionGoal: "Place a knotted Rope Ladder at L3 up to the East ledge.",
        tutorialHtml: "<code>tool = (\"rope_ladder\", \"L3\")</code><br>Connected rope ladder to Row 3.",
        kaiQuote: "Now we have ladders on both sides!"
      },
      {
        code: 'tool = ("spring", "F6")',
        explain: "Step 3: Places a bouncy Coil Spring at F6.",
        playPrompt: "PLAYTEST: Jump onto F6 to super-bounce!",
        choices: ['tool = ("spring", "F6")', 'tool = ("mushroom_spring", "I6")'],
        missionTitle: "Step 3: Bouncy Spring (F6)",
        missionGoal: "Place a spring that squashes and launches Kai higher.",
        tutorialHtml: "<code>tool = (\"spring\", \"F6\")</code><br>Jump onto it for a 1.75× boost!",
        kaiQuote: "Jump onto F6 to launch onto the platforms!"
      },
      {
        code: 'tool = ("box", "G6")',
        explain: "Step 4: Spawns a pushable Wooden or Iron Crate at G6.",
        playPrompt: "PLAYTEST: Walk into the Crate to push it!",
        choices: ['tool = ("box", "G6")', 'tool = ("iron_box", "J6")'],
        missionTitle: "Step 4: Pushable Crate (G6)",
        missionGoal: "Add a solid crate on Row 6 you can push and stand on.",
        tutorialHtml: "<code>tool = (\"box\", \"G6\")</code><br>Adds pushable crate physics.",
        kaiQuote: "Push the crate with [A] or [D]!"
      },
      {
        code: 'obstacle = ("laser", "H6")',
        explain: "Step 5: Places a Security Laser at H6 (crawl under with S + D).",
        playPrompt: "PLAYTEST: Hold [S + D] to crawl under H6!",
        missionTitle: "Step 5: Laser Gate (H6)",
        missionGoal: "Add a laser beam at H6 — belly-crawl [S + D] to pass!",
        tutorialHtml: "<code>obstacle = (\"laser\", \"H6\")</code><br>Blocks standing heroes; crawl to pass.",
        kaiQuote: "Hold [S + D] to crawl safely underneath!"
      },
      {
        code: 'outfit = ("combat_gear")',
        explain: "Step 6: Switches Kai into Adventurer Combat Gear for Module 7.",
        playPrompt: "Combat Gear equipped! Ready for monsters in Module 7!",
        missionTitle: "Step 6: Equip Combat Gear",
        missionGoal: "Change Kai out of his hoodie into Adventurer Combat Gear.",
        tutorialHtml: "<code>outfit = (\"combat_gear\")</code><br>Equips Kai's combat cloak &amp; gear.",
        kaiQuote: "Suited up and ready for monster battles!"
      }
    ]
  },
  {
    id: 7,
    code: "Module 7",
    title: "Monsters, Elemental Sword & Magic",
    steps: [
      {
        code: 'enemy = ("mushroom")',
        explain: "Step 1: Spawns ground monsters (Mushroom, Slime, Beetle).",
        playPrompt: "Ground monster spawned!",
        choices: ['enemy = ("mushroom")', 'enemy = ("slime")', 'enemy = ("beetle")', 'enemy = ("all_monsters")'],
        missionTitle: "Step 1: Ground Monsters",
        missionGoal: "Spawn Mushroom, Slime, Beetle, or all monsters together.",
        tutorialHtml: "<code>enemy = (\"mushroom\")</code><br>Ground: <code>mushroom</code>, <code>slime</code>, <code>beetle</code>",
        kaiQuote: "Pick a monster—or spawn them all!"
      },
      {
        code: 'enemy = ("bat")',
        explain: "Step 2: Spawns flying Bat or Fire Imp.",
        playPrompt: "Aerial monster spawned!",
        choices: ['enemy = ("bat")', 'enemy = ("imp")', 'enemy = ("beetle")'],
        missionTitle: "Step 2: Flying Monsters",
        missionGoal: "Spawn a Flying Bat or hovering Fire Imp.",
        tutorialHtml: "<code>enemy = (\"bat\")</code> or <code>\"imp\"</code><br>Patrols the upper sky lane.",
        kaiQuote: "Enemies incoming! Next let's wire Key [P]!"
      },
      {
        code: 'p = ("attack")',
        explain: "Step 3: Unlocks and binds [P] for melee sword attack.",
        playPrompt: "PLAYTEST: Press [P] to slash nearby monsters!",
        missionTitle: "Step 3: Unlock [P] Sword Attack",
        missionGoal: "Bind Key [P] to swing Kai's sword in melee combat.",
        tutorialHtml: "<code>p = (\"attack\")</code><br>Unlocks the <strong>[P]</strong> attack button.",
        kaiQuote: "Press [P] to slash nearby monsters!"
      },
      {
        code: 'sword_magic = ("starlight")',
        explain: "Step 4: Infuses [P] sword swings with Fire, Ice, Thunder, or Starlight.",
        playPrompt: "PLAYTEST: Press [P] to see your Elemental Slash!",
        choices: [
          'sword_magic = ("fire")',
          'sword_magic = ("ice")',
          'sword_magic = ("thunder")',
          'sword_magic = ("starlight")'
        ],
        missionTitle: "Step 4: Elemental Sword Slash",
        missionGoal: "Infuse [P] with Fire, Ice, Thunder, or Starlight energy.",
        tutorialHtml: "<code>sword_magic = (\"starlight\")</code><br>Choices: <code>fire</code>, <code>ice</code>, <code>thunder</code>, <code>starlight</code>",
        kaiQuote: "Pick an element and press [P] to test the slash!"
      },
      {
        code: 'e = ("fireball")',
        explain: "Step 5: Unlocks and binds [E] for ranged spellbook casting.",
        playPrompt: "PLAYTEST: Press [E] to shoot ranged magic!",
        missionTitle: "Step 5: Unlock [E] Ranged Magic",
        missionGoal: "Bind Key [E] to cast ranged spells across the stage.",
        tutorialHtml: "<code>e = (\"fireball\")</code><br>Unlocks the <strong>[E]</strong> spell button.",
        kaiQuote: "Key [E] unlocked! Pick Fire or Ice next!"
      },
      {
        code: 'cast_magic = ("fire")',
        explain: "Step 6: Picks Fireball or Ice Lance for [E].",
        playPrompt: "PLAYTEST: Press [E] to launch Fire or Ice magic!",
        choices: [
          'cast_magic = ("fire")',
          'cast_magic = ("ice")'
        ],
        missionTitle: "Step 6: Choose [E] Spell",
        missionGoal: "Pick blazing Fireball or piercing Ice Lance for Key [E].",
        tutorialHtml: "<code>cast_magic = (\"fire\")</code> or <code>\"ice\"</code><br>Fires straight from Kai's spellbook.",
        kaiQuote: "Press [E] to launch Fire or Ice! Next: AoE Ultimate!"
      },
      {
        code: 'aoe_magic = ("starlight_rain")',
        explain: "Step 7: Picks full-screen AoE Ultimate (Thunder or Starlight Rain).",
        playPrompt: "AoE Ultimate chosen! Now bind it to [R] in Step 8!",
        choices: [
          'aoe_magic = ("thunder")',
          'aoe_magic = ("starlight_rain")'
        ],
        missionTitle: "Step 7: Choose Ultimate AoE",
        missionGoal: "Choose Thunder Storm or Starlight Rain as your full-screen AoE.",
        tutorialHtml: "<code>aoe_magic = (\"starlight_rain\")</code><br>Choices: <code>thunder</code> or <code>starlight_rain</code>",
        kaiQuote: "Pick Thunder or Starlight Rain—next we bind it to [R]!"
      },
      {
        code: 'r = ("ultimate")',
        explain: "Step 8: Unlocks and binds [R] to your Ultimate AoE spell.",
        playPrompt: "PLAYTEST: Press [R] to unleash full-screen AoE magic!",
        choices: [
          'r = ("ultimate")',
          'r = ("aoe_magic")'
        ],
        missionTitle: "Step 8: Unlock [R] Ultimate",
        missionGoal: "Bind Key [R] to unleash your Thunder or Starlight Rain AoE.",
        tutorialHtml: "<code>r = (\"ultimate\")</code><br>• <strong>[E]</strong> = Ranged spell &nbsp;|&nbsp; <strong>[R]</strong> = Full-screen AoE",
        kaiQuote: "Press [R] to rain magic across the whole stage!"
      }
    ]
  },
  {
    id: 8,
    code: "Module 8",
    title: "Vital Bars & Stamina",
    steps: [
      {
        code: 'hp = 100',
        explain: "Step 1: Unlocks the top Crimson HP Bar (100/100).",
        playPrompt: "LOOK UP: HP Bar is now live!",
        missionTitle: "Step 1: Unlock HP Bar",
        missionGoal: "Create hp = 100 to show Kai's Crimson HP Bar in the header.",
        tutorialHtml: "<code>hp = 100</code><br>Integer variable unlocks the HP meter.",
        kaiQuote: "Check the top header—our HP bar is live!"
      },
      {
        code: 'mp = 80',
        explain: "Step 2: Unlocks the top Blue MP Bar (80/80).",
        playPrompt: "LOOK UP: MP Bar is now live!",
        missionTitle: "Step 2: Unlock MP Bar",
        missionGoal: "Create mp = 80 to power [E] and [R] magic spells.",
        tutorialHtml: "<code>mp = 80</code><br>Tracks Mana for spellcasting.",
        kaiQuote: "Blue MP Bar unlocked!"
      },
      {
        code: 'stamina = 100',
        explain: "Step 3: Unlocks the top Stamina Bar (100/100).",
        playPrompt: "LOOK UP: All 3 Vital Bars unlocked!",
        missionTitle: "Step 3: Unlock Stamina Bar",
        missionGoal: "Create stamina = 100 to show Kai's Sprint energy meter.",
        tutorialHtml: "<code>stamina = 100</code><br>Unlocks the third top meter.",
        kaiQuote: "All three vital bars are active!"
      },
      {
        code: 'run_cost = 15',
        explain: "Step 4: Links [Shift + D] sprint to live Stamina drain.",
        playPrompt: "PLAYTEST: Hold [Shift + D] and watch Stamina drain!",
        missionTitle: "Step 4: Sprint Stamina Drain",
        missionGoal: "Spend 15 Stamina/sec while sprinting; auto-slow at 0.",
        tutorialHtml: "<code>run_cost = 15</code><br>Connects sprint speed to live Stamina.",
        kaiQuote: "Hold [Shift + D] to test Stamina drain and recovery!"
      }
    ]
  },
  {
    id: 9,
    code: "Module 9",
    title: "Blacksmith & Armor Wardrobe",
    steps: [
      {
        code: 'prop = ("shop_stall", "B6")',
        explain: "Step 1: Places the Wooden Armory Stall at B6.",
        playPrompt: "Armory Shop Stall built at B6!",
        missionTitle: "Step 1: Armory Stall (B6)",
        missionGoal: "Place the wooden Armory Shop Stall at cell B6.",
        tutorialHtml: "<code>prop = (\"shop_stall\", \"B6\")</code><br>Sets up the Blacksmith stall.",
        kaiQuote: "Armory Stall built at B6!"
      },
      {
        code: 'npc = ("grimsby", "C6")',
        explain: "Step 2: Spawns Blacksmith Grimsby & his anvil at C6.",
        playPrompt: "Master Grimsby spawned at C6!",
        missionTitle: "Step 2: Blacksmith NPC (C6)",
        missionGoal: "Spawn Master Blacksmith Grimsby beside his anvil at C6.",
        tutorialHtml: "<code>npc = (\"grimsby\", \"C6\")</code><br>Places Grimsby on Row 6.",
        kaiQuote: "Master Grimsby is ready at C6!"
      },
      {
        code: 'armor = ("moss_cloak")',
        explain: "Step 3: Equips Moss Cloak, Steel Plate, Lotus Cape, or Green Hoodie.",
        playPrompt: "Armor equipped! Walk, jump, or climb [W] to test!",
        choices: [
          'armor = ("moss_cloak")',
          'armor = ("steel_plate")',
          'armor = ("lotus_cape")',
          'armor = ("green_hoodie")'
        ],
        missionTitle: "Step 3: Equip Your Armor",
        missionGoal: "Pick Moss Cloak, Steel Plate, Lotus Cape, or Green Hoodie.",
        tutorialHtml: "<code>armor = (\"moss_cloak\")</code><br><code>moss_cloak</code>, <code>steel_plate</code>, <code>lotus_cape</code>, <code>green_hoodie</code>",
        kaiQuote: "Try any armor chip and climb or walk smoothly!"
      }
    ]
  },
  {
    id: 10,
    code: "Module 10",
    title: "Master Weapons Showcase",
    steps: [
      {
        code: 'weapon = ("forge_hammer")',
        explain: "Step 1: Equips Iron Sword, Forge Hammer, Twin Blades, or Sun Aegis.",
        playPrompt: "Weapon equipped with continuous showcase animation!",
        choices: [
          'weapon = ("iron_sword")',
          'weapon = ("forge_hammer")',
          'weapon = ("twin_blades")',
          'shield = ("sun_aegis")'
        ],
        missionTitle: "Step 1: Choose Weapon (Showcase)",
        missionGoal: "Pick a weapon or shield to animate continuously with your armor.",
        tutorialHtml: "<code>weapon = (\"forge_hammer\")</code><br><code>iron_sword</code>, <code>forge_hammer</code>, <code>twin_blades</code>, <code>sun_aegis</code>",
        kaiQuote: "Pick any weapon—watch it animate continuously!"
      },
      {
        code: 'auto_attack = ("off")',
        explain: "Step 2: Stops continuous auto-attack showcase so [P] triggers attacks manually.",
        playPrompt: "Auto-attack stopped! Press [P] whenever you want to swing!",
        choices: [
          'auto_attack = ("off")',
          'auto_attack = ("on")'
        ],
        missionTitle: "Step 2: Stop Auto-Attack Loop",
        missionGoal: "Turn off auto-attack so Kai only swings when you press [P].",
        tutorialHtml: "<code>auto_attack = (\"off\")</code><br>Puts Kai in ready stance until you press <strong>[P]</strong>.",
        kaiQuote: "Auto-attack off! Press [P] whenever you want to strike!"
      }
    ]
  },
  {
    id: 11,
    code: "Module 11",
    title: "String Pup Full Character",
    steps: [
      {
        code: 'pet = ("string", "C6")',
        explain: "Step 1: Summons companion pup String at C6.",
        playPrompt: "String the puppy is on stage!",
        missionTitle: "Step 1: Summon String Pup",
        missionGoal: "Spawn Kai's loyal puppy String at C6.",
        tutorialHtml: "<code>pet = (\"string\", \"C6\")</code><br>Summons String onto Row 6.",
        kaiQuote: "String is here! Let's teach him tricks!"
      },
      {
        code: 'pet_action = ("walk")',
        explain: "Step 2: Plays String's walk cycle.",
        playPrompt: "Watch String walk!",
        missionTitle: "Step 2: String Walk",
        missionGoal: "Trigger String's cheerful walk cycle.",
        tutorialHtml: "<code>pet_action = (\"walk\")</code><br>Plays String's walk frames.",
        kaiQuote: "Look at String walking beside me!"
      },
      {
        code: 'pet_action = ("run")',
        explain: "Step 3: Plays String's fast gallop.",
        playPrompt: "Watch String gallop!",
        missionTitle: "Step 3: String Run",
        missionGoal: "Trigger String's fast galloping run.",
        tutorialHtml: "<code>pet_action = (\"run\")</code><br>Plays String's sprint frames.",
        kaiQuote: "Go String, run!"
      },
      {
        code: 'pet_action = ("jump")',
        explain: "Step 4: Makes String jump and follow Kai.",
        playPrompt: "String leaps into the air!",
        choices: ['pet_action = ("jump")', 'pet_action = ("follow")'],
        missionTitle: "Step 4: String Jump & Follow",
        missionGoal: "Make String leap and follow Kai across platforms.",
        tutorialHtml: "<code>pet_action = (\"jump\")</code> or <code>\"follow\"</code>",
        kaiQuote: "String jumps and follows me everywhere!"
      },
      {
        code: 'pet_action = ("attack")',
        explain: "Step 5: String fires a Sonic Bark that hurts monsters.",
        playPrompt: "WOOF! String unleashed Sonic Bark!",
        choices: ['pet_action = ("attack")', 'pet_action = ("sniff")'],
        missionTitle: "Step 5: Sonic Bark Attack",
        missionGoal: "Command String to blast nearby monsters with Sonic Bark.",
        tutorialHtml: "<code>pet_action = (\"attack\")</code> or <code>\"sniff\"</code>",
        kaiQuote: "Go String! Sonic Bark attack!"
      },
      {
        code: 'pet_action = ("dance")',
        explain: "Step 6: Plays String's hind-leg celebratory dance.",
        playPrompt: "String is dancing on his hind legs!",
        missionTitle: "Step 6: String Victory Dance",
        missionGoal: "Make String spin and dance on his hind legs.",
        tutorialHtml: "<code>pet_action = (\"dance\")</code><br>Plays String's 4-frame dance!",
        kaiQuote: "Haha, look at String dance!"
      },
      {
        code: 'pet_keys = ("q, f, g, h, j, k")',
        explain: "Step 7: Assigns Q/F/G/H/J/K to control String live.",
        playPrompt: "STRING KEYS LIVE: [Q] Follow, [F] Atk, [G] Walk, [H] Run, [J] Jump, [K] Dance!",
        choices: [
          'pet_keys = ("q, f, g, h, j, k")',
          'q = ("follow")',
          'f = ("attack")',
          'g = ("walk")',
          'h = ("run")',
          'j = ("jump")',
          'k = ("dance")'
        ],
        missionTitle: "Step 7: Bind String Keys (Q–K)",
        missionGoal: "Assign all 6 pet keys: Q=Follow, F=Attack, G=Walk, H=Run, J=Jump, K=Dance.",
        tutorialHtml: "<code>pet_keys = (\"q, f, g, h, j, k\")</code><br><strong>[Q]</strong> Follow · <strong>[F]</strong> Attack · <strong>[G]</strong> Walk<br><strong>[H]</strong> Run · <strong>[J]</strong> Jump · <strong>[K]</strong> Dance",
        kaiQuote: "All 6 String buttons unlock once every key is assigned!"
      }
    ]
  },
  {
    id: 12,
    code: "Module 12",
    title: "Key [C], Potion Shop & Bug King",
    steps: [
      {
        code: 'chest = ("golden_durian", "M3")',
        explain: "Step 1: Places the Golden Durian Chest at M3.",
        playPrompt: "Chest placed at M3! Next wire Key [C] in Step 2!",
        missionTitle: "Step 1: Treasure Chest (M3)",
        missionGoal: "Place the Golden Durian Chest on the East ledge (M3).",
        tutorialHtml: "<code>chest = (\"golden_durian\", \"M3\")</code><br>Waits for Kai to open with [C].",
        kaiQuote: "Treasure at M3! Let's wire Key [C] next!"
      },
      {
        code: 'c = ("interact")',
        explain: "Step 2: Unlocks Key [C] to loot chests (+250g) & talk to NPCs.",
        playPrompt: "Key [C] wired! +250 Gold collected! Press [C] near chests or Grimsby!",
        missionTitle: "Step 2: Unlock [C] Interact",
        missionGoal: "Bind Key [C] to open treasure chests and talk to Master Grimsby.",
        tutorialHtml: "<code>c = (\"interact\")</code><br>Unlocks <strong>[C]</strong> for chests &amp; NPCs.",
        kaiQuote: "Key [C] unlocked! +250 Gold from the chest!"
      },
      {
        code: 'shop = ("potion_store")',
        explain: "Step 3: Opens Grimsby's Potion Store at C6.",
        playPrompt: "Grimsby's Potion Store is open at C6!",
        missionTitle: "Step 3: Open Potion Store",
        missionGoal: "Stock Grimsby's C6 stall with HP, MP, and Stamina potions.",
        tutorialHtml: "<code>shop = (\"potion_store\")</code><br>Displays potions above C6.",
        kaiQuote: "Grimsby's Potion Store is open!"
      },
      {
        code: 'buy = ("heal_potion")',
        explain: "Step 4: Walks to Grimsby (or presses [C]) to buy & drink a Potion.",
        playPrompt: "Potion bought (-50g)! HP/MP/Stamina refilled!",
        choices: [
          'buy = ("heal_potion")',
          'buy = ("mana_elixir")',
          'buy = ("stamina_tonic")'
        ],
        missionTitle: "Step 4: Buy NPC Potion",
        missionGoal: "Buy a recovery potion from Grimsby (-50g) to refill bars.",
        tutorialHtml: "<code>buy = (\"heal_potion\")</code><br>Choices: <code>heal_potion</code>, <code>mana_elixir</code>, <code>stamina_tonic</code>",
        kaiQuote: "Potion drunk—vital bars 100% refilled!"
      },
      {
        code: 'goal = ("portal", "O6")',
        explain: "Step 5: Opens the swirling Dimensional Portal at O6.",
        playPrompt: "Dimensional Portal opened at O6!",
        missionTitle: "Step 5: Exit Portal (O6)",
        missionGoal: "Open the glowing exit warp portal at cell O6.",
        tutorialHtml: "<code>goal = (\"portal\", \"O6\")</code><br>Activates the stage goal.",
        kaiQuote: "Portal open! Final Boss is next!"
      },
      {
        code: 'boss = ("bug_king")',
        explain: "Step 6: Summons the 2,500 HP Agile Bug King Boss!",
        playPrompt: "BOSS FIGHT: Bug King climbs ladders & casts AoE! Use [P], [E], [R]!",
        missionTitle: "Step 6: Bug King Boss Fight",
        missionGoal: "Summon the 2,500 HP Bug King! Defeat him with [P], [E], and [R]!",
        tutorialHtml: "<code>boss = (\"bug_king\")</code><br>• Climbs ladders onto sky ledges<br>• Claw strike + Purple AoE Storm",
        kaiQuote: "Watch out—the Bug King climbs ladders! Use [P], [E], [R]!"
      },
      {
        code: 'export = ("game_html")',
        explain: "Step 7: Exports your complete Pythonia game as a playable .html file!",
        playPrompt: "DONE! Your standalone playable HTML game has been downloaded!",
        choices: [
          'export = ("game_html")',
          'game = ("export_html")'
        ],
        missionTitle: "Step 7: Export Playable Game",
        missionGoal: "Download your finished game as a standalone playable .html file!",
        tutorialHtml: "<code>export = (\"game_html\")</code><br>Packages hero, spells, String &amp; Boss into one HTML file.",
        kaiQuote: "Awesome work! Export your HTML game and play it anytime!"
      }
    ]
  }
];

export function initStudioMilestones() {
  STUDIO_MODULES_V7.forEach((m) => ModuleRegistry.registerStudioModule(m));
}
