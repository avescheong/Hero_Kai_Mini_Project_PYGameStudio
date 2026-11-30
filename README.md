# 🗡️ Pythonia Game Maker Studio — Hero Kai Mini Project

> 🌐 **Part of the [avescheong Unified Ecosystem Hub](https://avescheong.github.io/GitHub_Aves_Cheong/)** — explore the live interactive map, 3D Cosmos, and all connected projects.

[![Release](https://img.shields.io/badge/release-v1.0.0-ffd285?style=flat-square&labelColor=0b1612)](https://github.com/avescheong/Hero_Kai_Mini_Project_PYGameStudio/releases/tag/v1.0.0)
[![License: MIT](https://img.shields.io/badge/License-MIT-8cf0bd?style=flat-square&labelColor=0b1612)](LICENSE)
![Zero Dependencies](https://img.shields.io/badge/Stack-Pure%20HTML%20%2F%20CSS%20%2F%20JS-264035?style=flat-square&labelColor=0b1612)

An interactive, browser-based **Python Game Maker Studio** designed to teach kids Python through instant visual creation. Every Python line a student types brings Hero Kai's 2D platformer world to life on the spot—helping young learners build confidence by seeing real code turn into playable characters, worlds, magic, pets, and boss battles in real time.

> **Repository:** `https://github.com/avescheong/Hero_Kai_Mini_Project_PYGameStudio.git`  
> **Stack:** Zero-dependency Vanilla ES Modules + HTML5 Canvas (runs directly in any modern browser or GitHub Pages)

---

## 🎯 Why This Helps Kids Learn Python

Traditional console exercises can feel abstract for beginners. **Pythonia Game Maker Studio** turns every Python statement into an immediate, rewarding **Develop → Playtest → Expand** loop:

- **Instant Cause & Effect:** Type `grid = ("on", "16x8")`, `floor = ("grass", "row_7")`, or `hero = ("kai", "D7")` and watch the game stage transform immediately.
- **Real Python Concepts Made Visual:**
  - **Tuples & Strings:** Placing coordinates, choosing biome themes, customizing trees, and triggering Hero Kai's 10-second speech bubble (`say = ("I built this floor!")`).
  - **Variables & Integers:** Creating `hp = 100`, `mp = 80`, `stamina = 100`, and linking `run_cost = 15` to live top-bar HUD meters.
  - **Event & Key Bindings:** Wiring keyboard controls step by step (`a`, `d`, `w`, `s`, `space`, `p`, `e`, `r`, `c`, and companion keys `q/f/g/h/j/k`).
  - **Combo Logic & Conditionals:** Connecting `d + space`, `s + d` (crawl under lasers), `shift + d` (sprint), and ladder-only `[W]` climbing.
- **Scaffolding Without Intimidation:** A live ghost type-guide (`% Match`), clickable **Choice Chips** for creative customization, and a high-contrast **Mission Card** (`🎯 GOAL`, `🐍 CODE GUIDE`, `💬 KAI'S TIP`) guide students step by step while letting them make their own design choices.

---

## 📚 12-Module Learning Curriculum (61 Steps)

| Module | Topic | What Students Build |
| :--- | :--- | :--- |
| **Module 1** | World Grid, Floor & Walls | Enable the `16×8` (`A1–P8`) coordinate grid, build the Row 7 floor, plant a Row 6 spawn flag, and stack stone walls (piece-by-piece and multi-cell). |
| **Module 2** | Hero Awakening & Speech | Spawn **Hero Kai** anywhere on Row 7 (`A7–P7`), test left/right walks, and display a 10-second speech bubble. |
| **Module 3** | Sky, Horizon & Row-7 Trees | Paint custom sky gradients, add Moon/Sun, load transparent panoramic mountains, and plant Row 7 trees. |
| **Module 4** | Core Keys (`WASD` & `Space`) | Bind keyboard keys `A`, `D`, `W` (ladder-only climb), and `Space` (jump). |
| **Module 5** | Combo Moves & Sprint | Bind `S` crouch, `D + Space` forward leap, `S + D` belly crawl, and `Shift + D` sprint. |
| **Module 6** | Ladders, Springs & Combat Outfit | Place wooden & rope ladders with sky ledges, bouncy coil springs, pushable crates, security laser gates, and unlock Kai's Adventurer Combat Gear. |
| **Module 7** | Monsters, Elemental Sword & Magic | Spawn ground & flying monsters, unlock `[P]` melee with elemental slashes (`fire`, `ice`, `thunder`, `starlight`), unlock `[E]` ranged spells, choose an AoE ultimate, and bind it to `[R]`. |
| **Module 8** | Vital Bars & Stamina | Code integer variables `hp = 100`, `mp = 80`, `stamina = 100`, and live sprint `run_cost = 15`. |
| **Module 9** | Blacksmith & Armor Wardrobe | Build the Armory Shop Stall (`B6`), spawn Blacksmith Grimsby (`C6`), and switch smoothly between armors (`green_hoodie`, `moss_cloak`, `steel_plate`, `lotus_cape`). |
| **Module 10** | Master Weapons Showcase | Equip weapons & shields (`iron_sword`, `forge_hammer`, `twin_blades`, `sun_aegis`) with continuous showcase preview, then toggle manual `[P]` control (`auto_attack = ("off")`). |
| **Module 11** | String Pup Full Character | Summon companion pup **String**, test his walk/run/jump/bark-attack/dance animations, and bind live pet keys (`Q`, `F`, `G`, `H`, `J`, `K`). |
| **Module 12** | Key `[C]`, Potion Shop & Bug King | Place the M3 Treasure Chest, unlock `[C]` interact (loot chests & talk to NPCs), open Grimsby's Potion Store, place the O6 Exit Portal, battle the **2,500 HP Agile Bug King**, and export a standalone playable `.html` game! |

---

## 🛠️ Classroom & Studio Features

- **🔒 Teacher Mode Protection:** Both **`Demo Auto-Type`** and **`Unlock All`** start locked so students practice typing Python code themselves. Teachers can click **`🔒 Teacher`** in the top menu and enter the classroom password (configured in `js/main.js`) to unlock them during live demonstrations, or click **`🔓 Teacher`** again to re-lock.
- **🧰 Armory & Tools Modal:** Clean top-bar drawer modal organizing **Armory Shop** gear cards, **Keys (`P/E/R/C`)** status, **Grid & Tools** shortcuts, and **String's Live Memory Inspector** (`Vitals & Log`) without crowding the coding workspace.
- **💾 Portable `.json` Save & Load:** Download student progress as a portable `.pythonia.json` file (`💾 Save (.json)`) and restore it anytime (`📂 Load (.json)`).
- **🎮 Export Playable `.html` Game:** At the end of Module 12 (or via the top bar), students can export their custom world, hero, spells, pet String, and Boss Arena as a **standalone `.html` game** they can open and share anywhere.
- **✨ Progressive Ability Gating:** `[P]`, `[E]`, `[R]`, `[C]`, and String's `[Q/F/G/H/J/K]` keys stay visibly locked on the arcade pad until students code and unlock each respective step.

---

## 🎮 In-Game Controls

| Key / Input | Action | Unlocked In |
| :--- | :--- | :--- |
| **`A`** / **`D`** | Walk West / East | Module 4 |
| **`W`** | Climb Wooden or Rope Ladders | Module 4 |
| **`S`** | Crouch / Climb Down | Module 5 |
| **`Space`** / **`D + Space`** | Jump / Forward Leap | Modules 4–5 |
| **`S + D`** | Belly Crawl (under lasers) | Module 5 |
| **`Shift + D`** | Turbo Sprint (spends Stamina) | Module 5 |
| **`P`** | Melee Weapon / Elemental Sword Slash | Module 7 (Step 3) |
| **`E`** | Cast Ranged Fire / Ice Spell (`15 MP`) | Module 7 (Step 5) |
| **`R`** | Unleash Ultimate Thunder / Starlight Rain AoE (`20 MP`) | Module 7 (Step 8) |
| **`Q / F / G / H / J / K`** | Command String Pup (Follow / Attack / Walk / Run / Jump / Dance) | Module 11 (Step 7) |
| **`C`** | Loot Treasure Chests & Talk to NPC Grimsby | Module 12 (Step 2) |

---

## 🚀 Quick Start

Because the studio uses standard ES Modules (`type="module"`), serve it over any static local HTTP server or GitHub Pages:

```bash
# 1. Clone the repository
git clone https://github.com/avescheong/Hero_Kai_Mini_Project_PYGameStudio.git
cd Hero_Kai_Mini_Project_PYGameStudio

# 2. Start a local static server (Python 3 built-in, no install needed)
python -m http.server 8080

# 3. Open in your browser
# http://localhost:8080
```

To host online for students with zero setup, enable **GitHub Pages** on the `main` branch (`/ (root)`).

---

## 📁 Project Structure

```text
Hero_Kai_Mini_Project_PYGameStudio/
├── index.html                    # Main studio shell, stage canvas, Mission Card & modals
├── README.md                     # Studio guide & curriculum overview
├── CHANGELOG.md                  # Versioned release notes (Keep a Changelog / SemVer)
├── LICENSE                       # MIT License
├── netlify.toml                  # Immutable /assets/* cache headers & SPA routing
├── _redirects                    # Netlify SPA fallback rule
├── .nojekyll                     # Clean GitHub Pages static hosting
├── css/
│   ├── theme.css                 # Colors, top bar, vital meters & Teacher lock styling
│   ├── stage.css                 # Game stage, HUD, arcade pad & high-contrast Mission Card
│   └── dock.css                  # Bottom coding dock, ghost type-guide & modals
├── js/
│   ├── main.js                   # Game loop, Teacher password modal, keyboard/mouse input
│   ├── config/
│   │   ├── assets.js             # Sprite atlas registry & preloader
│   │   └── catalog.js            # Armory gear shop catalog & display names
│   ├── modules/
│   │   ├── registry.js           # Module & master curriculum registry
│   │   ├── studio_milestones.js  # 12 interactive modules (61 kid-friendly Python steps)
│   │   └── master_curriculum.js  # Full 24-module curriculum plan modal data
│   ├── engine/
│   │   ├── state.js              # World state, Teacher session lock, JSON save & HTML exporter
│   │   ├── parser.js             # Live Python command parser & validation rules
│   │   ├── physics.js            # Gravity, ladders, springs, combat, String & Bug King AI
│   │   ├── renderer.js           # Layered 1280×512 Canvas renderer & sprite animation engine
│   │   └── sfx.js                # Web Audio 16-bit retro synthesized sound effects
│   └── ui/
│       └── dock.js               # Mission Card, coding dock, choice chips & modal views
└── assets/                       # Optimized WebP sprite sheets for Kai, String, monsters & biomes
```

---

## 📦 Releases & Packaging

- Versioned releases and changelogs follow [Keep a Changelog](CHANGELOG.md) and Semantic Versioning at https://github.com/avescheong/Hero_Kai_Mini_Project_PYGameStudio/releases.
- Ready for zero-config static deployment on both **GitHub Pages** (`.nojekyll`) and **Netlify** (`netlify.toml`, `_redirects`).

---

## 📄 License

This project is released under the [MIT License](LICENSE) — `Copyright (c) 2026 Cheong Hon Loong`.
