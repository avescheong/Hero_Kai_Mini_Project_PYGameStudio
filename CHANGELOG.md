# Changelog

All notable changes to **Pythonia Game Maker Studio — Hero Kai Mini Project** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-11-29

### Added
- **Initial Packaged Release (`v7.0 Canonical` Engine)**: Zero-dependency HTML5 Canvas (`1280×512`) and Vanilla ES Modules release ready for GitHub Pages, Netlify, and local classroom servers.
- **12-Module / 61-Step Interactive Python Curriculum (`js/modules/studio_milestones.js`)**:
  - `16×8` (`A1–P8`) coordinate grid, Row 7 foundation floors, Row 6 spawn flag (`A6–P6`), and single/multi-cell stone walls.
  - Row 7 (`A7–P7`) Hero Kai spawn, movement feedback, and 10-second speech bubbles (`say`).
  - Sky gradients, celestial bodies, transparent panoramic mountains (`pythonia_transparent_mountains_4x1.webp`), and Row 7 trees.
  - Core movement (`WASD` + `Space`, ladder-only `W`) and combo moves (`S + D` crawl, `D + Space` leap, `Shift + D` sprint).
  - Wooden & rope ladders with sky ledges, coil/mushroom springs, pushable crates, security laser gates, and Combat Gear morph.
  - Ground & aerial monsters, progressive `[P]` melee, Elemental Sword slashes (`fire`, `ice`, `thunder`, `starlight`), `[E]` ranged spells, `[R]` full-screen AoE Ultimates, HP/MP/Stamina HUD meters, Blacksmith Grimsby & Armor Wardrobe, Master Weapons Showcase with continuous animation toggle (`auto_attack = ("off")`), String Pup full character + live pet keys (`Q/F/G/H/J/K`), Key `[C]` treasure & NPC interaction, Potion Shop, and the **2,500 HP Agile Bug King** boss fight.
- **Classroom & Studio UX Controls**:
  - **Teacher Mode Lock (`🔒 Teacher`)**: Protects `Demo Auto-Type` and `Unlock All` by default behind a classroom password modal in `js/main.js`.
  - **Top-Bar `🧰 Armory & Tools` Modal**: Consolidates Armory Shop, Keys (`P/E/R/C`), Grid & Tools shortcuts, and String's Live Memory Inspector without crowding the dock.
  - **Clean 2-Column Coding Dock & High-Contrast Mission Card**: Wider `MODULES (1–12)` grid, larger-font Mission Card (`🎯 GOAL`, `🐍 CODE GUIDE`, `💬 KAI'S TIP`), ghost type-guide (`% Match`), and Choice Chips.
  - **Save, Load & Standalone HTML Game Export**: Portable `.pythonia.json` save/load plus single-file playable `.html` game export.
- **Release Packaging & Hosting**: Added MIT [`LICENSE`](LICENSE), `CHANGELOG.md`, `netlify.toml`, `_redirects`, `.nojekyll`, and expanded `.gitignore`.
