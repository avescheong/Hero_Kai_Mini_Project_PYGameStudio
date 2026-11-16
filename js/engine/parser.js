/* ============================================================================
   js/engine/parser.js — v7.0 Python Command Parser
   ============================================================================ */
import { state, colLetterToX, spawnPopup, setKaiSpeech10s, saveProjectState, exportPlayableGameHtml } from "./state.js";
import { STUDIO_MODULES } from "../modules/registry.js";
import { formatGearName } from "../config/catalog.js";
import { SFX } from "./sfx.js";
import {
  GROUND_Y,
  performMeleeAttackP,
  castFireballSpellE,
  castUltimateAoER,
  interactWithCKey,
  triggerStringActionKey,
  castMeteorUltimate,
  unlockAllControlsAndVitals
} from "./physics.js";

export function normalizeCmd(str) {
  return str.trim().toLowerCase().replace(/\s+/g, "").replace(/'/g, '"');
}

export function triggerPlaytestBanner(msg) {
  state.loopMode = "playtest";
  state.playtestTimer = 300;
  const pill = document.getElementById("loopStatePill");
  if (pill) {
    pill.className = "loop-pill play-mode";
    pill.textContent = "2. PLAYTEST NOW!";
  }
  const banner = document.getElementById("playtestBanner");
  if (banner) banner.classList.add("play-active");
  const icon = document.getElementById("bannerIcon");
  const text = document.getElementById("bannerText");
  if (icon) icon.textContent = "🎮";
  if (text) text.textContent = msg;
}

function addWallCoordinateToken(token) {
  const m = token.trim().toUpperCase().match(/^([A-P])([1-8])$/);
  if (!m) return false;
  const col = "ABCDEFGHIJKLMNOP".indexOf(m[1]);
  const row = parseInt(m[2], 10);
  if (!state.env.wallBlocks.some((w) => w.col === col && w.row === row)) {
    state.env.wallBlocks.push({ col, row, style: "stone" });
  }
  return true;
}

const COMMAND_HANDLERS = [
  // Module 1: Grid, Floor, Flag, Piece & Batch Walls
  {
    match: (c) => c.startsWith("grid="),
    run: (c) => {
      state.grid.visible = !c.includes("off");
      const btn = document.getElementById("toggleGridBtn");
      if (btn) btn.textContent = state.grid.visible ? "⌗ Grid: ON" : "⌗ Grid: OFF";
      setKaiSpeech10s("16×8 Blueprint Grid is ON! Columns A–P and Rows 1–8 are clearly marked!");
      spawnPopup(640, 240, "16×8 PRECISION GRID ON!", "#38bdf8");
      return "16×8 Coordinate Grid (A1–P8) activated!";
    }
  },
  {
    match: (c) => c.startsWith("floor="),
    run: (c) => {
      if (c.includes("moss")) state.env.floorStyle = "moss_stone";
      else if (c.includes("crystal")) state.env.floorStyle = "crystal_tile";
      else if (c.includes("forge")) state.env.floorStyle = "forge_brick";
      else state.env.floorStyle = "grass";
      setKaiSpeech10s(`Solid ${state.env.floorStyle} floor built across Row 7!`);
      spawnPopup(640, GROUND_Y - 25, `FLOOR BUILT: ${state.env.floorStyle.toUpperCase()}!`, "#10b981");
      return `Built solid ${state.env.floorStyle} floor across Row 7!`;
    }
  },
  {
    match: (c) => c.startsWith("flag="),
    run: (c) => {
      const cellMatch = c.match(/"([a-p])(\d)"/i);
      if (cellMatch) {
        const colChar = cellMatch[1].toUpperCase();
        const rowNum = parseInt(cellMatch[2], 10);
        if (rowNum !== 6) {
          setKaiSpeech10s(`Oops! "${colChar}${rowNum}" is on Row ${rowNum}. Mission Rule: Build the flag on Row 6 ONLY (like "${colChar}6")!`);
          spawnPopup(640, 260, `USE ROW 6 ONLY (e.g. "${colChar}6")!`, "#f43f5e");
          return { feedback: "Mission Rule: Spawn Flag must be on Row 6!", invalidRule: true };
        }
        state.env.spawnFlagCol = "ABCDEFGHIJKLMNOP".indexOf(colChar);
      } else {
        state.env.spawnFlagCol = 3;
      }
      const colName = "ABCDEFGHIJKLMNOP"[state.env.spawnFlagCol];
      const fx = state.env.spawnFlagCol * 80 + 40;
      setKaiSpeech10s(`Awesome! Spawn Flag planted at ${colName}6 (Row 6, right on top of the Row 7 floor)!`);
      spawnPopup(fx, GROUND_Y - 70, `SPAWN FLAG AT ${colName}6!`, "#38bdf8");
      return `Blue Hero Spawn Flag placed at ${colName}6!`;
    }
  },
  {
    match: (c) => c.startsWith("walls=") || c.startsWith("wall="),
    run: (c, raw) => {
      const coordTokens = raw.toUpperCase().match(/\b[A-P][1-8]\b/g) || [];
      if (coordTokens.length > 0) {
        coordTokens.forEach((tok) => addWallCoordinateToken(tok));
        const listStr = coordTokens.join(", ");
        if (coordTokens.length === 1) {
          setKaiSpeech10s(`Stone wall block built at ${listStr}! Notice how 1 coordinate builds 1 block.`);
          spawnPopup(colLetterToX(coordTokens[0][0]), 320, `WALL BLOCK AT ${listStr}!`, "#cbd5e1");
          return `Built stone wall block at ${listStr}!`;
        }
        setKaiSpeech10s(`Amazing! By passing "${listStr}" in ONE Python variable, you built all ${coordTokens.length} wall blocks in one go!`);
        spawnPopup(colLetterToX(coordTokens[0][0]), 280, `BATCH WALL: ${listStr}!`, "#fbbf24");
        return `Built all ${coordTokens.length} wall blocks (${listStr}) in one go!`;
      }
      ["A7", "A6", "A5", "P7", "P6", "P5"].forEach((t) => addWallCoordinateToken(t));
      setKaiSpeech10s("Boundary walls built at A7–A5 and P7–P5!");
      return "Stone boundary walls built!";
    }
  },

  // Module 2: Spawn Hero Kai on Row 7 Only (A7-P7) & 10s Speech
  {
    match: (c) => c.startsWith("hero="),
    run: (c) => {
      if (state.env.floorStyle === "none") state.env.floorStyle = "grass";
      const cellMatch = c.match(/"([a-p])(\d)"/i);
      let colIdx = state.env.spawnFlagCol ?? 3;
      if (cellMatch) {
        const colChar = cellMatch[1].toUpperCase();
        const rowNum = parseInt(cellMatch[2], 10);
        if (rowNum !== 7) {
          setKaiSpeech10s(`Oops! "${colChar}${rowNum}" is on Row ${rowNum}. Mission Rule: Spawn Hero Kai on Row 7 ONLY (like "${colChar}7")!`);
          spawnPopup(640, 260, `USE ROW 7 ONLY (e.g. "${colChar}7")!`, "#f43f5e");
          return { feedback: `Mission Rule: Hero Kai must spawn on Row 7 (try hero = ("kai", "${colChar}7"))!`, invalidRule: true };
        }
        colIdx = "ABCDEFGHIJKLMNOP".indexOf(colChar);
      }
      state.hero.spawned = true;
      state.hero.armor = "green_hoodie";
      state.hero.x = colIdx * 80 + 40;
      state.hero.y = GROUND_Y;
      setKaiSpeech10s(`Hero Kai spawned at ${"ABCDEFGHIJKLMNOP"[colIdx]}7 in my canonical Sage-Green Hoodie!`);
      spawnPopup(state.hero.x, GROUND_Y - 80, `HERO KAI AT ${"ABCDEFGHIJKLMNOP"[colIdx]}7!`, "#fbbf24");
      return `Hero Kai materialized at ${"ABCDEFGHIJKLMNOP"[colIdx]}7!`;
    }
  },
  {
    match: (c) => c.includes('print=("left")') || c.includes('action=("left")'),
    run: () => {
      state.hero.spawned = true;
      state.hero.vx = -3.8; state.hero.facing = -1; state.hero.action = "walk"; state.hero.actionTimer = 50;
      setKaiSpeech10s("Walking Left toward the A7–A5 wall!");
      return "Kai walks Left across your floor!";
    }
  },
  {
    match: (c) => c.includes('print=("right")') || c.includes('action=("right")'),
    run: () => {
      state.hero.spawned = true;
      state.hero.vx = 3.8; state.hero.facing = 1; state.hero.action = "walk"; state.hero.actionTimer = 50;
      setKaiSpeech10s("Walking Right toward the P7–P5 wall!");
      return "Kai walks Right across your floor!";
    }
  },
  {
    match: (c) => c.includes('print=("center")'),
    run: () => {
      state.hero.spawned = true;
      state.hero.x = 460; state.hero.y = GROUND_Y; state.hero.vx = 0; state.hero.vy = 0; state.hero.action = "idle";
      setKaiSpeech10s("Back at Center Stage!");
      return "Kai returned to center stage!";
    }
  },
  {
    match: (c) => c.includes('print=("wave")') || c.startsWith("say="),
    run: (c, raw) => {
      state.hero.spawned = true;
      const m = raw.match(/["']([^"']+)["']/);
      state.hero.action = "wave"; state.hero.actionTimer = 65;
      const msg = m ? m[1] : "I built this floor!";
      setKaiSpeech10s(msg);
      return `Kai says: "${msg}" (visible for 10 seconds!)`;
    }
  },

  // Module 3: Sky, Celestial, Seamless Horizon & Row-7 Trees
  {
    match: (c) => c.startsWith("sky=") || c.startsWith("biome="),
    run: (c) => {
      if (c.includes("day")) state.env.skyStyle = "day_blue";
      else if (c.includes("sunset")) state.env.skyStyle = "sunset_gold";
      else if (c.includes("crystal")) state.env.skyStyle = "crystal_cavern";
      else state.env.skyStyle = "twilight";
      setKaiSpeech10s(`Sky painted with "${state.env.skyStyle}"!`);
      return `Painted ${state.env.skyStyle} sky backdrop!`;
    }
  },
  {
    match: (c) => c.startsWith("celestial="),
    run: (c) => {
      state.env.celestial = c.includes("sun") ? "golden_sun" : "crescent_moon";
      setKaiSpeech10s(`Placed ${state.env.celestial} in the sky!`);
      return `Placed ${state.env.celestial} in the sky!`;
    }
  },
  {
    match: (c) => c.startsWith("mountain="),
    run: (c) => {
      state.env.mountainsOn = true;
      state.env.cloudsOn = true;
      if (c.includes("snow")) state.env.mountainVariant = "snow_peaks";
      else if (c.includes("twilight")) state.env.mountainVariant = "twilight_peaks";
      else if (c.includes("forest")) state.env.mountainVariant = "forest_hills";
      else if (c.includes("crystal")) state.env.mountainVariant = "crystal_crags";
      else state.env.mountainVariant = "auto";
      setKaiSpeech10s("Look at the horizon—transparent mountain peaks from pythonia_transparent_mountains_4x1!");
      return "Transparent panoramic mountain horizon rendered!";
    }
  },
  {
    match: (c) => c.startsWith("tree="),
    run: (c) => {
      let species = "oak";
      if (c.includes("maple")) species = "maple";
      else if (c.includes("palm")) species = "palm";
      else if (c.includes("lantern") || c.includes("willow")) species = "lantern";

      const cellMatch = c.match(/"([a-p])(\d)"/i);
      let col = 2;
      if (cellMatch) {
        const colChar = cellMatch[1].toUpperCase();
        const rowNum = parseInt(cellMatch[2], 10);
        if (rowNum !== 7) {
          setKaiSpeech10s(`Mission Rule: Trees must be planted on Row 7 (e.g. "${colChar}7")!`);
          spawnPopup(640, 260, `PLANT TREES ON ROW 7 (e.g. "${colChar}7")!`, "#f43f5e");
          return { feedback: "Plant trees on Row 7 only!", invalidRule: true };
        }
        col = "ABCDEFGHIJKLMNOP".indexOf(colChar);
      } else {
        col = (state.env.trees.length * 4 + 2) % 14 + 1;
      }

      const existing = state.env.trees.find((t) => t.col === col);
      if (existing) existing.species = species;
      else state.env.trees.push({ col, row: 7, species });

      const colName = "ABCDEFGHIJKLMNOP"[col];
      setKaiSpeech10s(`Planted a ${species.toUpperCase()} tree rooted at ${colName}7!`);
      spawnPopup(col * 80 + 40, GROUND_Y - 130, `${species.toUpperCase()} TREE AT ${colName}7!`, "#34d399");
      return `Planted ${species} tree at ${colName}7!`;
    }
  },

  // Modules 4-5: Key Bindings
  { match: (c) => c.includes('a=("left")'), run: () => { state.controls.a = true; state.hero.vx = -3.2; state.hero.facing = -1; state.hero.action = "walk"; state.hero.actionTimer = 35; setKaiSpeech10s("Key [A] wired! Press [A] to walk left."); return "Key [A] wired!"; } },
  { match: (c) => c.includes('d=("right")'), run: () => { state.controls.d = true; state.hero.vx = 3.2; state.hero.facing = 1; state.hero.action = "walk"; state.hero.actionTimer = 35; setKaiSpeech10s("Key [D] wired! Press [D] to walk right."); return "Key [D] wired!"; } },
  { match: (c) => c.includes('w=("up")'), run: () => { state.controls.w = true; setKaiSpeech10s("Key [W] wired strictly for climbing Ladders!"); return "Key [W] wired strictly for Ladders!"; } },
  { match: (c) => c.includes('s=("down")'), run: () => { state.controls.s = true; state.hero.action = "crawl"; state.hero.actionTimer = 40; return "Key [S] wired!"; } },
  { match: (c) => c.includes('space=("jump")'), run: () => { state.controls.space = true; SFX.jump(); if (state.hero.onGround) { state.hero.vy = -11.5; state.hero.onGround = false; state.hero.action = "jump"; } return "Key [Space] wired!"; } },
  { match: (c) => c.includes('d+space=("jump_front")') || c.includes('a+space=("jump_back")'), run: () => { state.controls.jumpFront = true; state.controls.d = true; state.controls.a = true; state.controls.space = true; state.hero.vx = 4.5; state.hero.vy = -11.2; state.hero.onGround = false; state.hero.action = "jump"; return "Forward Jump Arc wired!"; } },
  { match: (c) => c.includes('s+d=("crawl_front")') || c.includes('s+a=("crawl_back")'), run: () => { state.controls.crawlFront = true; state.controls.s = true; state.controls.d = true; state.hero.action = "crawl"; state.hero.vx = 1.8; state.hero.actionTimer = 65; return "Tactical Prone Crawl [S + D] wired!"; } },
  { match: (c) => c.includes('shift+d=("run_front")') || c.includes('shift+a=("run_back")'), run: () => { state.controls.runFront = true; state.controls.d = true; state.hero.action = "run"; state.hero.vx = 4.8; state.hero.actionTimer = 55; return "Turbo Sprint [Shift + D] wired!"; } },

  // Module 6: Ladders, Springs, Box, Laser & Step 6 Combat Outfit!
  {
    match: (c) => c.includes('tool=("ladder') || c.includes('tool=("rope_ladder'),
    run: (c) => {
      const isRope = c.includes("rope");
      const cellMatch = c.match(/"([a-p])([2-5])"/i);
      const colIdx = cellMatch ? "ABCDEFGHIJKLMNOP".indexOf(cellMatch[1].toUpperCase()) : (isRope ? 11 : 3);
      const rowTop = cellMatch ? parseInt(cellMatch[2], 10) : (isRope ? 3 : 4);
      const lx = colIdx * 80 + 40;
      const py = rowTop * 64;

      if (!state.env.platforms.some((p) => Math.abs(p.x - (lx - 100)) < 40 && Math.abs(p.y - py) < 20)) {
        state.env.platforms.push({
          x: Math.max(80, lx - 100),
          y: py,
          w: 240, // Exact 3-piece width (3 x 80px)
          h: 22,
          label: isRope ? `East Canopy Ledge (${"ABCDEFGHIJKLMNOP"[colIdx]}${rowTop})` : `Sky Ledge (${"ABCDEFGHIJKLMNOP"[colIdx]}${rowTop})`
        });
      }
      const existingLad = state.env.ladders.find((l) => Math.abs(l.x - lx) < 25);
      if (existingLad) {
        existingLad.style = isRope ? "rope" : "wood";
        existingLad.yTop = py;
      } else {
        state.env.ladders.push({ x: lx, yTop: py, yBottom: GROUND_Y, style: isRope ? "rope" : "wood", active: true });
      }
      state.controls.w = true;
      setKaiSpeech10s(isRope
        ? "Knotted Hemp Rope Ladder built! Walk to it and hold [W]—my climbing sprite matches my outfit & size!"
        : "Connected Wooden Ladder built! Walk to it and hold [W]—my Sage-Green Hoodie climbing matches my exact size!");
      spawnPopup(lx, py + 40, isRope ? "ROPE LADDER READY!" : "WOODEN LADDER READY!", "#fbbf24");
      return isRope ? "Continuous knotted Rope Ladder placed!" : "Continuous Wooden Ladder placed!";
    }
  },
  {
    match: (c) => c.includes('tool=("spring') || c.includes('tool=("mushroom_spring'),
    run: (c) => {
      const isMush = c.includes("mushroom");
      const cellMatch = c.match(/"([a-p])6"/i);
      const colIdx = cellMatch ? "ABCDEFGHIJKLMNOP".indexOf(cellMatch[1].toUpperCase()) : (isMush ? 8 : 5);
      const sx = colIdx * 80 + 40;
      if (!state.env.springs.some((s) => Math.abs(s.x - sx) < 30)) {
        state.env.springs.push({ x: sx, y: GROUND_Y, type: isMush ? "mushroom" : "coil", compress: 0, active: true });
      }
      SFX.spring();
      setKaiSpeech10s("Spring placed! It stands tall when unused, and squashes down when you jump on it!");
      spawnPopup(sx, GROUND_Y - 60, "BOUNCY SPRING READY!", "#34d399");
      return "Bouncy Spring placed in resting tall state!";
    }
  },
  {
    match: (c) => c.includes('tool=("box') || c.includes('tool=("iron_box'),
    run: (c) => {
      const isIron = c.includes("iron");
      const bx = isIron ? 760 : 520;
      if (!state.env.boxes.some((b) => Math.abs(b.x - bx) < 30)) {
        state.env.boxes.push({ x: bx, y: GROUND_Y - 46, w: 46, h: 46, type: isIron ? "iron" : "wood" });
      }
      spawnPopup(bx, GROUND_Y - 70, "PUSHABLE CRATE!", "#fde68a");
      return "Pushable Crate placed on stage!";
    }
  },
  {
    match: (c) => c.includes('obstacle=("laser'),
    run: () => {
      state.env.laserGate.active = true;
      setKaiSpeech10s("Red Laser Gate active at H6! Hold [S + D] to belly-crawl safely underneath it!");
      spawnPopup(state.env.laserGate.x, 240, "LASER GATE: CRAWL [S+D]!", "#f43f5e");
      return "Red Laser Gate placed! Crawl under with [S + D].";
    }
  },
  {
    match: (c) => c.startsWith("outfit="),
    run: () => {
      state.hero.spawned = true;
      state.hero.armor = "moss_cloak";
      state.hero.weapon = "iron_sword";
      state.hero.weaponShowcaseLoop = false;
      setKaiSpeech10s("Suited up in my Adventurer Cloak & Combat Gear! Now I'm ready for Module 7 Monster Combat!");
      spawnPopup(state.hero.x, state.hero.y - 75, "COMBAT GEAR EQUIPPED!", "#10b981");
      return "Changed into sealed Adventurer Combat Gear!";
    }
  },

  // Module 7: Expanded Monsters, Elemental Sword Swings & Elemental Magic Casting
  {
    match: (c) => c.startsWith("enemy="),
    run: (c) => {
      if (c.includes("all")) {
        state.monsters.filter((x) => x.type !== "boss").forEach((m) => { m.active = true; m.hp = m.maxHp; });
        setKaiSpeech10s("All 5 Pythonia monster types (Mushroom, Slime, Cave Beetle, Flying Bat, Fire Imp) spawned!");
        return "All 5 monster types spawned!";
      }
      let mType = "mushroom";
      if (c.includes("slime")) mType = "slime";
      else if (c.includes("beetle")) mType = "beetle";
      else if (c.includes("imp")) mType = "imp";
      else if (c.includes("bat")) mType = "bat";
      const m = state.monsters.find((x) => x.type === mType);
      if (m) { m.active = true; m.hp = m.maxHp; }
      setKaiSpeech10s(`Spawned ${m ? m.name : mType}! Get ready to battle!`);
      return `${m ? m.name : mType} spawned on stage!`;
    }
  },
  { match: (c) => c.includes('p=("attack")') || c.includes("space+p="), run: (c, r, ctx) => { state.controls.pAttack = true; performMeleeAttackP(ctx.syncVitalBarsDOM); return "Key [P] wired to Melee Attack!"; } },
  {
    match: (c) => c.startsWith("sword_magic="),
    run: (c, r, ctx) => {
      if (c.includes("ice")) state.hero.swordElement = "ice";
      else if (c.includes("thunder")) state.hero.swordElement = "thunder";
      else if (c.includes("starlight")) state.hero.swordElement = "starlight";
      else state.hero.swordElement = "fire";
      state.controls.pAttack = true;
      performMeleeAttackP(ctx.syncVitalBarsDOM);
      setKaiSpeech10s(`Sword infused with ${state.hero.swordElement.toUpperCase()} power! Press [P] to unleash elemental slashes!`);
      spawnPopup(state.hero.x, state.hero.y - 80, `SWORD MAGIC: ${state.hero.swordElement.toUpperCase()}!`, "#fbbf24");
      return `Selected ${state.hero.swordElement} Elemental Sword Swing!`;
    }
  },
  { match: (c) => c.includes('e=("fireball")'), run: (c, r, ctx) => { state.controls.eSpell = true; castFireballSpellE(ctx.syncVitalBarsDOM); return "Key [E] wired to Ranged Spell Casting!"; } },
  {
    match: (c) => c.startsWith("cast_magic="),
    run: (c, r, ctx) => {
      if (c.includes("thunder") || c.includes("starlight")) {
        state.hero.aoeElement = c.includes("thunder") ? "thunder" : "starlight_rain";
        state.controls.rUltimate = true;
        castUltimateAoER(ctx.syncVitalBarsDOM);
        setKaiSpeech10s(`Ultimate AoE set to ${state.hero.aoeElement.toUpperCase()}! Press [R] to unleash it!`);
        spawnPopup(state.hero.x, state.hero.y - 80, `ULTIMATE AOE: ${state.hero.aoeElement.toUpperCase()}!`, "#c084fc");
        return `Selected ${state.hero.aoeElement} Ultimate AoE!`;
      }
      state.hero.castElement = c.includes("ice") ? "ice" : "fire";
      state.controls.eSpell = true;
      castFireballSpellE(ctx.syncVitalBarsDOM);
      setKaiSpeech10s(`Ranged magic set to ${state.hero.castElement.toUpperCase()}! Press [E] to cast!`);
      spawnPopup(state.hero.x, state.hero.y - 80, `RANGED SPELL: ${state.hero.castElement.toUpperCase()}!`, "#38bdf8");
      return `Selected ${state.hero.castElement} Ranged Spell Casting!`;
    }
  },
  {
    match: (c) => c.startsWith("aoe_magic="),
    run: (c, r, ctx) => {
      state.hero.aoeElement = c.includes("thunder") ? "thunder" : "starlight_rain";
      castUltimateAoER(ctx.syncVitalBarsDOM);
      setKaiSpeech10s(`Chosen Ultimate AoE: ${state.hero.aoeElement.toUpperCase()}! Now bind it to Key [R] in Step 8!`);
      spawnPopup(state.hero.x, state.hero.y - 80, `AOE SPELL: ${state.hero.aoeElement.toUpperCase()}!`, "#c084fc");
      return `Selected ${state.hero.aoeElement} Ultimate AoE! Bind Key [R] next.`;
    }
  },
  {
    match: (c) => c.startsWith("r="),
    run: (c, r, ctx) => {
      state.controls.rUltimate = true;
      castUltimateAoER(ctx.syncVitalBarsDOM);
      setKaiSpeech10s(`Key [R] wired to ${(state.hero.aoeElement || "starlight_rain").toUpperCase()} Ultimate AoE! Press [R] anytime!`);
      return "Key [R] wired to Ultimate AoE Spell!";
    }
  },

  // Module 8: Progressive Vital Bars
  { match: (c) => c.startsWith("hp="), run: (c) => { const val = parseInt(c.split("=")[1], 10) || 100; state.vitals.hpUnlocked = true; state.vitals.maxHp = val; state.vitals.hp = val; setKaiSpeech10s(`Crimson HP Bar (${val}/${val}) materialized at the top of the screen!`); spawnPopup(state.hero.x, state.hero.y - 70, `HP BAR UNLOCKED (${val})!`, "#fb7185"); return `Crimson HP Bar (${val}/${val}) materialized!`; } },
  { match: (c) => c.startsWith("mp="), run: (c) => { const val = parseInt(c.split("=")[1], 10) || 80; state.vitals.mpUnlocked = true; state.vitals.maxMp = val; state.vitals.mp = val; setKaiSpeech10s(`Arcane Blue MP Bar (${val}/${val}) materialized at the top of the screen!`); spawnPopup(state.hero.x, state.hero.y - 70, `MP BAR UNLOCKED (${val})!`, "#38bdf8"); return `Arcane Blue MP Bar (${val}/${val}) materialized!`; } },
  { match: (c) => c.startsWith("stamina="), run: (c) => { const val = parseInt(c.split("=")[1], 10) || 100; state.vitals.staminaUnlocked = true; state.vitals.maxStamina = val; state.vitals.stamina = val; setKaiSpeech10s(`Emerald-Gold Stamina Bar (${val}/${val}) materialized at the top of the screen!`); spawnPopup(state.hero.x, state.hero.y - 70, `STAMINA BAR UNLOCKED (${val})!`, "#34d399"); return `Emerald-Gold Stamina Bar (${val}/${val}) materialized!`; } },
  { match: (c) => c.startsWith("run_cost="), run: (c) => { const cost = parseInt(c.split("=")[1], 10) || 15; state.vitals.staminaUnlocked = true; state.vitals.runCostPerSec = cost; state.controls.runFront = true; state.controls.d = true; state.controls.a = true; setKaiSpeech10s(`Sprinting [Shift+D] now drains ${cost} Stamina/sec and slows to a walk at 0!`); spawnPopup(state.hero.x, state.hero.y - 70, `RUN SPENDS ${cost} STAMINA/S!`, "#fbbf24"); return `Running [Shift+D] now drains ${cost} Stamina/sec!`; } },

  // Module 9: Blacksmith & Armor Wardrobe (Fixed moss_cloak!)
  { match: (c) => c.includes('prop=("shop_stall'), run: () => { state.env.showStall = true; return "Wooden Armory Shop Stall built at B6!"; } },
  { match: (c) => c.includes('npc=("grimsby'), run: () => { state.env.showGrimsby = true; state.env.showForgeProps = true; return "Master Blacksmith Grimsby & Anvil spawned at C6!"; } },
  {
    match: (c) => c.startsWith("armor="),
    run: (c) => {
      if (c.includes("steel")) state.hero.armor = "steel_plate";
      else if (c.includes("lotus")) state.hero.armor = "lotus_cape";
      else if (c.includes("hoodie")) state.hero.armor = "green_hoodie";
      else if (c.includes("teal")) state.hero.armor = "teal_tunic";
      else state.hero.armor = "moss_cloak";
      setKaiSpeech10s(`Equipped ${formatGearName(state.hero.armor)}! Walk, jump, or climb a ladder—my animation stays 100% consistent!`);
      spawnPopup(state.hero.x, state.hero.y - 65, `ARMOR: ${formatGearName(state.hero.armor).toUpperCase()}`, "#34d399");
      return `Equipped ${formatGearName(state.hero.armor)}!`;
    }
  },

  // Module 10: Combined Weapon Showcase (Continuously animates weapon + current armor even without pressing P!)
  {
    match: (c) => c.startsWith("weapon=") || c.startsWith("shield="),
    run: (c) => {
      state.hero.weaponShowcaseLoop = true;
      if (state.currentModIdx >= 9) state.controls.pAttack = true;
      if (c.includes("hammer")) state.hero.weapon = "forge_hammer";
      else if (c.includes("twin")) state.hero.weapon = "twin_blades";
      else if (c.includes("sword")) state.hero.weapon = "iron_sword";
      else if (c.includes("aegis")) {
        state.hero.shield = "sun_aegis";
        if (state.hero.weapon === "none") state.hero.weapon = "iron_sword";
      }
      setKaiSpeech10s(`Equipped ${formatGearName(state.hero.weapon)} with ${formatGearName(state.hero.armor)}! Watch it animate continuously on stage!`);
      spawnPopup(state.hero.x, state.hero.y - 70, `SHOWCASE: ${formatGearName(state.hero.weapon).toUpperCase()}!`, "#fbbf24");
      return `Equipped ${formatGearName(state.hero.weapon)} (continuous animation active)!`;
    }
  },
  {
    match: (c) => c.startsWith("auto_attack=") || c.startsWith("weapon_loop="),
    run: (c) => {
      const turnOn = c.includes('"on"') || c.includes("=on") || c.includes("true");
      state.hero.weaponShowcaseLoop = turnOn;
      state.hero.action = "idle";
      state.hero.actionTimer = 0;
      state.hero.animFrame = 0;
      setKaiSpeech10s(turnOn
        ? "Continuous weapon animation turned ON!"
        : "Auto-attack showcase stopped! Press [P] whenever you want to swing your weapon!");
      spawnPopup(state.hero.x, state.hero.y - 70, turnOn ? "AUTO-ATTACK: ON" : "AUTO-ATTACK STOPPED!", turnOn ? "#fbbf24" : "#10b981");
      return turnOn ? "Continuous weapon showcase turned ON!" : "Auto-attack animation stopped! Press [P] to attack.";
    }
  },

  // Module 11: Full String Companion Character Actions & Key Bindings [Q/F/G/H/J/K]
  {
    match: (c) => c.startsWith("pet_keys="),
    run: (c, r, ctx) => {
      state.companion.active = true;
      state.controls.petQ = true;
      state.controls.petF = true;
      state.controls.petG = true;
      state.controls.petH = true;
      state.controls.petJ = true;
      state.controls.petK = true;
      state.controls.petKeys = true;
      triggerStringActionKey("follow", ctx.syncVitalBarsDOM);
      setKaiSpeech10s("All 6 String keys bound! [Q] Follow, [F] Attack, [G] Walk, [H] Run, [J] Jump, [K] Dance!");
      return "All 6 String command buttons [Q, F, G, H, J, K] unlocked!";
    }
  },
  ...["q", "f", "g", "h", "j", "k"].map((letter) => {
    const modeMap = { q: "follow", f: "attack", g: "walk", h: "run", j: "jump", k: "dance" };
    const flagMap = { q: "petQ", f: "petF", g: "petG", h: "petH", j: "petJ", k: "petK" };
    return {
      match: (c) => c.startsWith(`${letter}=`),
      run: (c, r, ctx) => {
        state.companion.active = true;
        state.controls[flagMap[letter]] = true;
        const assignedCount = ["petQ", "petF", "petG", "petH", "petJ", "petK"].filter((k) => state.controls[k]).length;
        state.controls.petKeys = assignedCount === 6;
        triggerStringActionKey(modeMap[letter], ctx.syncVitalBarsDOM);
        if (state.controls.petKeys) {
          setKaiSpeech10s("All 6 String command buttons (Q, F, G, H, J, K) assigned and unlocked!");
          return `Key [${letter.toUpperCase()}] wired! All 6 String command buttons unlocked!`;
        }
        setKaiSpeech10s(`Assigned [${letter.toUpperCase()}] (${assignedCount}/6). Assign all 6 keys (Q,F,G,H,J,K) to unlock String command buttons!`);
        return `Assigned [${letter.toUpperCase()}] (${assignedCount}/6) — assign all 6 keys to unlock String buttons!`;
      }
    };
  }),
  {
    match: (c) => c.startsWith("pet=") || c.startsWith("pet_action=") || c.startsWith("pet_collar="),
    run: (c) => {
      state.companion.active = true;
      if (c.includes("walk")) state.companion.mode = "walk";
      else if (c.includes("run")) state.companion.mode = "run";
      else if (c.includes("jump")) { state.companion.mode = "jump"; state.companion.vy = -9.5; }
      else if (c.includes("attack")) { state.companion.mode = "attack"; state.companion.barkRingTimer = 45; }
      else if (c.includes("sniff")) state.companion.mode = "sniff";
      else if (c.includes("dance")) state.companion.mode = "dance";
      else state.companion.mode = "follow";

      setKaiSpeech10s(`String is performing "${state.companion.mode.toUpperCase()}"! Look at him go!`);
      spawnPopup(state.companion.x, state.companion.y - 55, `STRING: ${state.companion.mode.toUpperCase()}!`, "#fbbf24");
      return `String switched to ${state.companion.mode} animation!`;
    }
  },

  // Module 12: Chest, Key [C] Interact, NPC Potion Store, Buy Potion, Portal, Agile Bug King Boss & HTML Export
  {
    match: (c) => c.startsWith("chest="),
    run: () => {
      if (state.env.chests.length === 0) {
        state.env.chests.push({ x: 960, y: 148, type: "durian", opened: false });
      }
      setKaiSpeech10s('Golden Durian Chest placed at M3! Now wire c = ("interact") in Step 2 to collect it!');
      spawnPopup(960, 140, "TREASURE CHEST AT M3!", "#fbbf24");
      return "Treasure Chest placed at M3!";
    }
  },
  {
    match: (c) => c.startsWith("c="),
    run: (c, r, ctx) => {
      state.controls.cInteract = true;
      interactWithCKey(ctx.syncVitalBarsDOM);
      return "Key [C] wired for collecting treasure and talking to NPC Grimsby!";
    }
  },
  {
    match: (c) => c.startsWith("shop="),
    run: () => {
      state.env.showStall = true;
      state.env.showGrimsby = true;
      state.env.potionStoreOpen = true;
      setKaiSpeech10s('Master Grimsby\'s Potion Store is open at C6! Walk to C6 or type buy = ("heal_potion")!');
      spawnPopup(200, GROUND_Y - 105, "POTION SHOP OPEN AT C6!", "#10b981");
      return "Grimsby's Potion Shop stocked at C6!";
    }
  },
  {
    match: (c) => c.startsWith("buy=") || c.startsWith("potion="),
    run: (c, r, ctx) => {
      state.env.showGrimsby = true;
      state.env.potionStoreOpen = true;
      state.hero.spawned = true;
      state.hero.x = 225;
      state.hero.y = GROUND_Y;
      interactWithCKey(ctx.syncVitalBarsDOM);
      return "Kai talked to Master Grimsby at C6, bought a potion, and restored all Vital Bars!";
    }
  },
  {
    match: (c) => c.includes('goal=("portal'),
    run: () => {
      state.env.showPortal = true;
      spawnPopup(1150, 300, "PORTAL OPENED!", "#a855f7");
      return "Swirling Dimensional Portal materialized at O6!";
    }
  },
  {
    match: (c) => c.includes('boss=("bug_king")') || c.includes("boss_hp="),
    run: () => {
      const boss = state.monsters.find((x) => x.type === "boss");
      if (boss) {
        boss.active = true;
        boss.hp = 2500;
        boss.maxHp = 2500;
        boss.x = 820;
        boss.y = GROUND_Y;
        boss.aiState = "patrol";
        boss.aiTimer = 140; // Soon climbs ladder!
      }
      setKaiSpeech10s("The Agile Bug King is here! Watch out—he climbs ladders to the sky ledges, strikes with his claw, and casts full-screen AoE!");
      return "Agile Corrupted Bug King Boss (2,500 HP) spawned!";
    }
  },
  {
    match: (c) => c.startsWith("export=") || c.includes('game=("export_html")'),
    run: (c, r, ctx) => {
      Object.keys(state.controls).forEach((k) => { state.controls[k] = true; });
      state.vitals.hpUnlocked = true;
      state.vitals.mpUnlocked = true;
      state.vitals.staminaUnlocked = true;
      if (ctx.syncVitalBarsDOM) ctx.syncVitalBarsDOM();
      if (ctx.syncArcadePadDOM) ctx.syncArcadePadDOM();
      exportPlayableGameHtml();
      setKaiSpeech10s("Your playable .html game has been exported! Open my_pythonia_playable_game.html to play!");
      return "Exported standalone playable HTML game (my_pythonia_playable_game.html)!";
    }
  },
  { match: (c) => c.includes('u=("meteor_strike")') || c.includes('game=("publish")'), run: (c, r, ctx) => { unlockAllControlsAndVitals(ctx.syncVitalBarsDOM, ctx.syncArcadePadDOM); castMeteorUltimate(); return "ULTIMATE STARLIGHT RAIN UNLEASHED! Free-Play unlocked!"; } }
];

function isPetKeysStep(step) {
  if (!step) return false;
  if (normalizeCmd(step.code).startsWith("pet_keys=")) return true;
  return (step.choices || []).some((ch) => normalizeCmd(ch).startsWith("pet_keys="));
}

function checkFlexibleStepAdvance(clean, activeStep) {
  if (isPetKeysStep(activeStep)) return !!state.controls.petKeys;
  const targetClean = normalizeCmd(activeStep.code);
  if (targetClean === clean) return true;
  if ((activeStep.choices || []).some((ch) => normalizeCmd(ch) === clean)) return true;
  if (targetClean.startsWith('flag=("spawn"') && /^flag=\("spawn","[a-p]6"\)$/.test(clean)) return true;
  if (targetClean.startsWith('hero=("kai"') && /^hero=\("kai","[a-p]7"\)$/.test(clean)) return true;
  if (targetClean.startsWith("tree=") && /^tree=\("(oak|maple|palm|lantern)","[a-p]7"\)$/.test(clean)) return true;
  if (targetClean.startsWith("mountain=") && /^mountain=\("(transparent_mountains|seamless_horizon|snow_peaks|twilight_peaks|forest_hills|crystal_crags)"\)$/.test(clean)) return true;
  if (targetClean.startsWith("aoe_magic=") && /^aoe_magic=\("(thunder|starlight_rain)"\)$/.test(clean)) return true;
  if (targetClean.startsWith("r=") && /^r=\("(ultimate|aoe_magic)"\)$/.test(clean)) return true;
  if (targetClean.startsWith("auto_attack=") && /^auto_attack=\("(off|on)"\)$/.test(clean)) return true;
  if (targetClean.startsWith("export=") && (clean.startsWith("export=") || clean === 'game=("export_html")')) return true;
  return false;
}

export function executePythonCommand(rawInput, fromClick, uiCallbacks) {
  const clean = normalizeCmd(rawInput);
  if (!clean) return;

  SFX.wire();
  const handler = COMMAND_HANDLERS.find((h) => h.match(clean));
  let feedback = "";
  let invalidRule = false;
  if (handler) {
    const result = handler.run(clean, rawInput, uiCallbacks);
    if (result && typeof result === "object") {
      feedback = result.feedback || "";
      invalidRule = !!result.invalidRule;
    } else {
      feedback = result;
    }
  } else {
    if (state.hero.spawned) {
      state.hero.action = "wave";
      state.hero.actionTimer = 35;
    }
    spawnPopup(state.hero.x || 640, (state.hero.y || 320) - 65, `WIRED: ${rawInput.trim()}`, "#38bdf8");
    feedback = `Wired Python rule: ${rawInput.trim()}`;
  }

  const mod = STUDIO_MODULES[state.currentModIdx];
  const activeStep = mod.steps[state.currentStepIdx];

  if (!invalidRule && (checkFlexibleStepAdvance(clean, activeStep) || (!fromClick && !isPetKeysStep(activeStep)))) {
    state.completedSteps[`${state.currentModIdx}_${state.currentStepIdx}`] = true;
    triggerPlaytestBanner(activeStep.playPrompt || feedback);
    if (state.currentStepIdx < mod.steps.length - 1) {
      state.currentStepIdx++;
    } else if (state.currentModIdx < STUDIO_MODULES.length - 1) {
      state.currentModIdx++;
      state.currentStepIdx = 0;
    }
    const inputEl = document.getElementById("codeLineInput");
    if (inputEl) inputEl.value = "";
  } else {
    triggerPlaytestBanner(feedback);
    if (isPetKeysStep(activeStep)) {
      const inputEl = document.getElementById("codeLineInput");
      if (inputEl) inputEl.value = "";
    }
  }

  saveProjectState(false);
  if (uiCallbacks.syncTypingUI) uiCallbacks.syncTypingUI();
}
