/* ============================================================================
   js/engine/state.js — v7.0 World State, Elemental Magic, String, Agile Boss & HTML Exporter
   Includes try/catch around localStorage + in-memory fallback so sandboxed
   Canvas iframes NEVER throw SecurityError!
   ============================================================================ */
import { ATLAS_URLS, LOADED_IMAGES } from "../config/assets.js";
import { GEAR_NAMES } from "../config/catalog.js";

const SAVE_STORAGE_KEY = "pythonia_studio_v7_save_1";
let memoryFallbackSave = null;

// Session-only teacher lock (never saved to localStorage/JSON so refreshes stay locked)
export const teacherSession = { unlocked: false };

export const state = {
  currentModIdx: 0,
  currentStepIdx: 0,
  completedSteps: {},
  activeDrawerTab: "shop",
  selectedWorldTab: 0,
  gameSpeed: 0.75,
  sfxEnabled: true,
  loopMode: "develop",
  playtestTimer: 0,

  grid: {
    visible: false,
    hoverCol: null,
    hoverRow: null
  },

  hero: {
    spawned: false,
    x: 280,
    y: 384,
    vx: 0,
    vy: 0,
    facing: 1,
    action: "idle",
    actionTimer: 0,
    animFrame: 0,
    animTick: 0,
    onGround: true,
    onLadder: false,
    speechText: "",
    speechTimer: 0,
    armor: "green_hoodie",   // green_hoodie | moss_cloak | steel_plate | lotus_cape
    weapon: "none",          // none | iron_sword | forge_hammer | twin_blades
    shield: "none",          // none | sun_aegis
    weaponShowcaseLoop: false, // When true (Module 10), animates weapon continuously even without pressing P!
    swordElement: "none",    // none | fire | ice | thunder | starlight
    castElement: "fire",     // fire | ice (ranged [E])
    aoeElement: "starlight_rain", // thunder | starlight_rain (ultimate [R])
    aoeRainTimer: 0
  },

  vitals: {
    hpUnlocked: false,
    hp: 100,
    maxHp: 100,
    mpUnlocked: false,
    mp: 80,
    maxMp: 80,
    staminaUnlocked: false,
    stamina: 100,
    maxStamina: 100,
    runCostPerSec: 0,
    exhausted: false
  },

  controls: {
    a: false,
    d: false,
    w: false,
    s: false,
    space: false,
    jumpFront: false,
    crawlFront: false,
    runFront: false,
    pAttack: false,
    eSpell: false,
    rUltimate: false, // Key [R] for Ultimate AoE Magic!
    cInteract: false, // Key [C] for collecting treasure & talking to NPC Grimsby!
    petQ: false,
    petF: false,
    petG: false,
    petH: false,
    petJ: false,
    petK: false,
    petKeys: false    // Keys [Q/F/G/H/J/K] for Pet String (unlocked once ALL 6 assigned in M11 Step 7/7)!
  },
  keysDown: {},

  env: {
    floorStyle: "none",
    skyStyle: "void",
    celestial: "none",
    cloudsOn: false,
    mountainsOn: false,
    mountainVariant: "auto", // auto | snow_peaks | twilight_peaks | forest_hills | crystal_crags
    spawnFlagCol: null,
    wallBlocks: [],
    trees: [],
    showForgeProps: false,
    showStall: false,
    showGrimsby: false,
    potionStoreOpen: false,
    showPortal: false,
    ladders: [],
    platforms: [],
    springs: [],
    boxes: [],
    laserGate: { x: 600, yTop: 256, yBottom: 448, active: false },
    chests: []
  },

  // Expanded Monster Roster (5 Types + Agile Ladder-Climbing Bug King Boss!)
  monsters: [
    { id: "mush1", type: "mushroom", name: "Spore Mushroom", x: 740, y: 448, vy: 0, vx: -0.9, minX: 600, maxX: 900, hp: 60, maxHp: 60, hopTick: 0, active: false, hitFlash: 0 },
    { id: "bat1", type: "bat", name: "Cavern Bat", x: 920, y: 240, baseY: 240, vx: -1.3, minX: 700, maxX: 1080, hp: 45, maxHp: 45, phase: 0, active: false, hitFlash: 0 },
    { id: "slime1", type: "slime", name: "Emerald Slime", x: 500, y: 448, vy: 0, vx: 0.85, minX: 360, maxX: 640, hp: 50, maxHp: 50, hopTick: 20, active: false, hitFlash: 0 },
    { id: "beetle1", type: "beetle", name: "Armored Cave Beetle", x: 840, y: 448, vy: 0, vx: -1.1, minX: 620, maxX: 980, hp: 85, maxHp: 85, hopTick: 10, active: false, hitFlash: 0 },
    { id: "imp1", type: "imp", name: "Fire Imp Caster", x: 660, y: 280, baseY: 280, vx: 1.2, minX: 480, maxX: 880, hp: 55, maxHp: 55, phase: 1.5, active: false, hitFlash: 0 },
    {
      id: "boss1",
      type: "boss",
      name: "Corrupted Bug King",
      x: 880,
      y: 448,
      vy: 0,
      vx: -1.35,
      minX: 220, // Safe arena bounds so he NEVER gets stuck at the extreme left/right!
      maxX: 1020,
      hp: 2500,
      maxHp: 2500,
      hopTick: 0,
      aiState: "patrol", // patrol | climb_ladder | sky_ledge | claw_strike | aoe_cast
      aiTimer: 0,
      aoeWaveTimer: 0,
      clawStrikeTimer: 0,
      active: false,
      hitFlash: 0
    }
  ],
  projectiles: [],
  particles: [],
  popups: [],
  companion: {
    active: false,
    x: 220,
    y: 448,
    vy: 0,
    facing: 1,
    mode: "follow", // walk | run | jump | follow | attack | sniff | dance
    animFrame: 0,
    animTick: 0,
    barkRingTimer: 0,
    collar: "cyan"
  },
  gold: 0
};

export function colLetterToX(colLetter) {
  const idx = "ABCDEFGHIJKLMNOP".indexOf(String(colLetter).toUpperCase());
  return (idx >= 0 ? idx : 3) * 80 + 40;
}

export function spawnPopup(x, y, text, color) {
  state.popups.push({ x, y, text, color, life: 65 });
}

export function setKaiSpeech10s(text) {
  state.hero.speechText = text;
  state.hero.speechTimer = 600; // 10 full seconds at 60fps
}

export function getSerializableSnapshot() {
  return {
    version: "7.0",
    currentModIdx: state.currentModIdx,
    currentStepIdx: state.currentStepIdx,
    completedSteps: state.completedSteps,
    gridVisible: state.grid.visible,
    hero: state.hero,
    vitals: state.vitals,
    controls: state.controls,
    env: state.env,
    monsters: state.monsters.map((m) => ({ id: m.id, active: m.active, hp: m.hp, x: m.x, y: m.y })),
    companion: state.companion,
    gold: state.gold
  };
}

export function applySnapshot(snap) {
  state.currentModIdx = snap.currentModIdx ?? 0;
  state.currentStepIdx = snap.currentStepIdx ?? 0;
  state.completedSteps = snap.completedSteps ?? {};
  if (typeof snap.gridVisible === "boolean") state.grid.visible = snap.gridVisible;
  Object.assign(state.hero, snap.hero || {});
  Object.assign(state.vitals, snap.vitals || {});
  Object.assign(state.controls, snap.controls || {});
  if (state.controls.petKeys) {
    state.controls.petQ = true;
    state.controls.petF = true;
    state.controls.petG = true;
    state.controls.petH = true;
    state.controls.petJ = true;
    state.controls.petK = true;
  }
  Object.assign(state.env, snap.env || {});
  if (!Array.isArray(state.env.wallBlocks)) state.env.wallBlocks = [];
  if (!Array.isArray(state.env.trees)) state.env.trees = [];
  if (Array.isArray(snap.monsters)) {
    snap.monsters.forEach((savedM) => {
      const target = state.monsters.find((m) => m.id === savedM.id);
      if (target) {
        target.active = !!savedM.active;
        target.hp = Math.min(target.maxHp, savedM.hp ?? target.maxHp);
        if (savedM.x) target.x = Math.max(target.minX, Math.min(target.maxX, savedM.x));
        if (typeof savedM.y === "number") target.y = savedM.y;
      }
    });
  }
  Object.assign(state.companion, snap.companion || {});
  state.gold = snap.gold ?? 0;
}

export function saveProjectState(showNotice = true) {
  const jsonStr = JSON.stringify(getSerializableSnapshot());
  memoryFallbackSave = jsonStr;
  try {
    if (window.localStorage) {
      window.localStorage.setItem(SAVE_STORAGE_KEY, jsonStr);
    }
  } catch (_) {
    // Sandboxed iframe fallback: keep in memory without crashing
  }
  if (showNotice) {
    spawnPopup(state.hero.x || 640, (state.hero.y || 320) - 60, "PROGRESS SAVED!", "#10b981");
  }
}

export function loadProjectState() {
  let raw = memoryFallbackSave;
  try {
    if (window.localStorage) {
      raw = window.localStorage.getItem(SAVE_STORAGE_KEY) || raw;
    }
  } catch (_) {
    // Sandboxed iframe fallback
  }
  if (!raw) {
    spawnPopup(640, 260, "NO SAVE FOUND YET", "#fbbf24");
    return false;
  }
  applySnapshot(JSON.parse(raw));
  spawnPopup(state.hero.x || 640, (state.hero.y || 320) - 60, "PROJECT LOADED!", "#38bdf8");
  return true;
}

export function exportProjectJsonFile() {
  const blob = new Blob([JSON.stringify(getSerializableSnapshot(), null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "my_pythonia_game_save_v7.json";
  a.click();
  URL.revokeObjectURL(url);
  spawnPopup(state.hero.x || 640, (state.hero.y || 320) - 60, "SAVED PORTABLE .JSON!", "#10b981");
}

function serializeAtlasMapForExport() {
  const out = {};
  Object.keys(ATLAS_URLS).forEach((key) => {
    const src = ATLAS_URLS[key];
    if (typeof src === "string" && src.startsWith("data:")) {
      out[key] = src;
      return;
    }
    const img = LOADED_IMAGES[key];
    if (img && img.complete && img.naturalWidth > 0) {
      try {
        const c = document.createElement("canvas");
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        c.getContext("2d").drawImage(img, 0, 0);
        out[key] = c.toDataURL("image/webp");
        return;
      } catch (_) {
        // Fallback if canvas cannot serialize local file URI
      }
    }
    out[key] = src;
  });
  return out;
}

export function exportPlayableGameHtml() {
  const snap = JSON.parse(JSON.stringify(getSerializableSnapshot()));
  snap.hero.spawned = true;
  snap.hero.y = 448;
  snap.hero.weaponShowcaseLoop = false;
  if (!snap.env.floorStyle || snap.env.floorStyle === "none") snap.env.floorStyle = "grass";
  if (!snap.env.skyStyle || snap.env.skyStyle === "void") snap.env.skyStyle = "twilight";
  Object.keys(snap.controls).forEach((k) => { snap.controls[k] = true; });
  snap.vitals.hpUnlocked = true;
  snap.vitals.mpUnlocked = true;
  snap.vitals.staminaUnlocked = true;
  if (!snap.vitals.runCostPerSec) snap.vitals.runCostPerSec = 15;
  snap.gridVisible = false;

  const exportedState = {
    gameSpeed: state.gameSpeed || 0.75,
    sfxEnabled: true,
    grid: { visible: false, hoverCol: null, hoverRow: null },
    hero: snap.hero,
    vitals: snap.vitals,
    controls: snap.controls,
    env: snap.env,
    monsters: state.monsters.map((m) => {
      const saved = (snap.monsters || []).find((x) => x.id === m.id);
      return Object.assign({}, m, saved ? { active: saved.active, hp: saved.hp, x: saved.x, y: saved.y } : {});
    }),
    projectiles: [],
    particles: [],
    popups: [],
    companion: snap.companion,
    gold: snap.gold || 0,
    keysDown: {}
  };

  const atlasJson = JSON.stringify(serializeAtlasMapForExport()).replace(/</g, "\\u003c");
  const stateJson = JSON.stringify(exportedState).replace(/</g, "\\u003c");
  const gearJson = JSON.stringify(GEAR_NAMES).replace(/</g, "\\u003c");

  const htmlLines = [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '  <meta charset="UTF-8" />',
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    '  <title>My Pythonia Playable Game</title>',
    '  <style>',
    '    * { box-sizing: border-box; margin: 0; padding: 0; }',
    '    html, body { width: 100vw; height: 100vh; overflow: hidden; background: #070b18; color: #f1f5f9; font-family: Inter, system-ui, sans-serif; display: flex; flex-direction: column; user-select: none; }',
    '    .top-bar { min-height: 46px; background: linear-gradient(90deg, #0d1329, #162042, #0d1329); border-bottom: 1px solid rgba(120,160,255,0.22); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; padding: 6px 12px; gap: 8px; }',
    '    .brand { display: flex; align-items: center; gap: 8px; font-weight: 900; font-size: 14px; }',
    '    .badge { background: linear-gradient(135deg, #38bdf8, #10b981); color: #05101d; font-size: 10px; font-weight: 900; padding: 3px 8px; border-radius: 5px; }',
    '    .vitals { display: flex; align-items: center; gap: 8px; }',
    '    .vslot { display: flex; align-items: center; gap: 5px; background: rgba(8,12,26,0.85); border: 1px solid rgba(56,189,248,0.45); padding: 4px 8px; border-radius: 7px; min-width: 122px; font-family: monospace; font-size: 10px; }',
    '    .vtrack { flex: 1; height: 8px; background: #050811; border-radius: 999px; overflow: hidden; }',
    '    .vfill { height: 100%; border-radius: 999px; transition: width 0.12s; }',
    '    .vfill.hp { background: linear-gradient(90deg, #e11d48, #fb7185); }',
    '    .vfill.mp { background: linear-gradient(90deg, #2563eb, #38bdf8); }',
    '    .vfill.stam { background: linear-gradient(90deg, #059669, #34d399, #fbbf24); }',
    '    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }',
    '    .btn { background: #1e293b; border: 1px solid rgba(148,163,184,0.35); color: #f8fafc; font-size: 11px; font-weight: 700; padding: 5px 9px; border-radius: 6px; cursor: pointer; }',
    '    .btn:hover, .btn.active { border-color: #38bdf8; color: #38bdf8; }',
    '    .btn.gold { background: rgba(251,191,36,0.18); border-color: rgba(251,191,36,0.55); color: #fde68a; }',
    '    .stage-wrap { position: relative; flex: 1 1 0%; min-height: 360px; display: flex; align-items: center; justify-content: center; background: #050814; overflow: hidden; }',
    '    #gameCanvas { width: 100%; height: 100%; object-fit: contain; display: block; }',
    '    .hud { position: absolute; top: 10px; left: 12px; display: flex; flex-wrap: wrap; gap: 6px; pointer-events: none; z-index: 10; }',
    '    .chip { background: rgba(11,16,33,0.88); border: 1px solid rgba(56,189,248,0.4); padding: 4px 9px; border-radius: 6px; font-family: monospace; font-size: 11px; color: #e2e8f0; }',
    '    .chip strong { color: #38bdf8; }',
    '    .pad { position: absolute; bottom: 10px; right: 12px; display: flex; flex-wrap: wrap; gap: 4px; max-width: 72%; justify-content: flex-end; background: rgba(11,16,33,0.9); border: 1px solid rgba(148,163,184,0.35); padding: 6px 8px; border-radius: 10px; z-index: 11; }',
    '    .kcap { background: #1e293b; border: 1px solid rgba(16,185,129,0.55); border-bottom-width: 3px; color: #6ee7b7; font-family: monospace; font-size: 10px; font-weight: 800; padding: 4px 7px; border-radius: 6px; cursor: pointer; }',
    '    .kcap:active, .kcap.pressed { background: #38bdf8; color: #050811; transform: translateY(1px); }',
    '    .legend { background: #11182f; border-top: 1px solid rgba(56,189,248,0.3); padding: 7px 14px; font-size: 11.5px; color: #cbd5e1; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px; }',
    '    .legend code { color: #fde68a; font-family: monospace; font-weight: 800; }',
    '  </style>',
    '</head>',
    '<body>',
    '  <header class="top-bar">',
    '    <div class="brand"><span class="badge">PLAYABLE EXPORT</span><span>My Pythonia Adventure</span></div>',
    '    <div class="vitals">',
    '      <div class="vslot"><span style="color:#fb7185;font-weight:800;">HP</span><div class="vtrack"><div class="vfill hp" id="hpFill"></div></div><span id="hpText">100/100</span></div>',
    '      <div class="vslot"><span style="color:#38bdf8;font-weight:800;">MP</span><div class="vtrack"><div class="vfill mp" id="mpFill"></div></div><span id="mpText">80/80</span></div>',
    '      <div class="vslot"><span style="color:#34d399;font-weight:800;">STAM</span><div class="vtrack"><div class="vfill stam" id="stamFill"></div></div><span id="stamText">100/100</span></div>',
    '    </div>',
    '    <div class="controls">',
    '      <button class="btn speed-btn" data-speed="0.5">0.5x</button>',
    '      <button class="btn speed-btn active" data-speed="0.75">0.75x</button>',
    '      <button class="btn speed-btn" data-speed="1.0">1.0x</button>',
    '      <button class="btn" id="gridBtn">Grid: OFF</button>',
    '      <button class="btn" id="sfxBtn">SFX: ON</button>',
    '      <button class="btn" id="respawnMobsBtn">Respawn Monsters</button>',
    '      <button class="btn gold" id="spawnBossBtn">Summon Bug King Boss</button>',
    '    </div>',
    '  </header>',
    '  <main class="stage-wrap">',
    '    <canvas id="gameCanvas" width="1280" height="512"></canvas>',
    '    <div class="hud">',
    '      <div class="chip">Hero: <strong id="hudArmor"></strong></div>',
    '      <div class="chip">Weapon: <strong id="hudWeapon"></strong></div>',
    '      <div class="chip">Gold: <strong id="hudGold" style="color:#fbbf24;"></strong></div>',
    '    </div>',
    '    <div class="pad" id="arcadePad">',
    '      <button class="kcap" data-key="a">A</button>',
    '      <button class="kcap" data-key="w">W</button>',
    '      <button class="kcap" data-key="s">S</button>',
    '      <button class="kcap" data-key="d">D</button>',
    '      <button class="kcap" data-key="space">SPACE</button>',
    '      <button class="kcap" data-key="shift">SHIFT+D</button>',
    '      <button class="kcap" data-key="p">P (Atk)</button>',
    '      <button class="kcap" data-key="e">E (Spell)</button>',
    '      <button class="kcap" data-key="r">R (Ult AoE)</button>',
    '      <button class="kcap" data-key="c">C (Loot/NPC)</button>',
    '      <button class="kcap" data-key="q">Q (Follow)</button>',
    '      <button class="kcap" data-key="f">F (Pet Atk)</button>',
    '      <button class="kcap" data-key="g">G (Walk)</button>',
    '      <button class="kcap" data-key="h">H (Run)</button>',
    '      <button class="kcap" data-key="j">J (Jump)</button>',
    '      <button class="kcap" data-key="k">K (Dance)</button>',
    '    </div>',
    '  </main>',
    '  <footer class="legend">',
    '    <span>Hero: <code>[A/D]</code> Walk &bull; <code>[W]</code> Climb Ladder &bull; <code>[S+D]</code> Crawl &bull; <code>[Space]</code> Jump &bull; <code>[Shift+D]</code> Sprint &bull; <code>[P]</code> Sword &bull; <code>[E]</code> Spell &bull; <code>[R]</code> Ultimate AoE &bull; <code>[C]</code> Loot/NPC</span>',
    '    <span>String Pup: <code>[Q]</code> Follow &bull; <code>[F]</code> Attack &bull; <code>[G]</code> Walk &bull; <code>[H]</code> Run &bull; <code>[J]</code> Jump &bull; <code>[K]</code> Dance</span>',
    '  </footer>',
    '  <script>',
    '(() => {',
    `  const ATLAS_URLS = ${atlasJson};`,
    `  const GEAR_NAMES = ${gearJson};`,
    `  const state = ${stateJson};`,
    '  const LOADED_IMAGES = {};',
    '  Object.keys(ATLAS_URLS).forEach((k) => { const i = new Image(); i.src = ATLAS_URLS[k]; LOADED_IMAGES[k] = i; });',
    '  const GROUND_Y = 448; const COLS = "ABCDEFGHIJKLMNOP";',
    '  let audioCtx = null;',
    '  function ensureAudio() { if (!state.sfxEnabled) return null; if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) { const C = window.AudioContext || window.webkitAudioContext; audioCtx = new C(); } if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {}); return audioCtx; }',
    '  function playTone(f1, f2, dur, type = "square", vol = 0.06) { const c = ensureAudio(); if (!c) return; const o = c.createOscillator(); const g = c.createGain(); o.type = type; const now = c.currentTime; o.frequency.setValueAtTime(f1, now); o.frequency.exponentialRampToValueAtTime(Math.max(40, f2), now + dur); g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.001, now + dur); o.connect(g); g.connect(c.destination); o.start(now); o.stop(now + dur); }',
    '  const SFX = { wire: () => playTone(520, 880, 0.12, "triangle", 0.07), jump: () => playTone(240, 560, 0.14, "square", 0.05), spring: () => playTone(200, 960, 0.22, "triangle", 0.07), slash: () => playTone(440, 140, 0.1, "sawtooth", 0.06), fireball: () => playTone(680, 220, 0.18, "sawtooth", 0.05), coin: () => playTone(987, 1318, 0.14, "square", 0.05) };',
    '  function spawnPopup(x, y, text, color) { state.popups.push({ x, y, text, color, life: 65 }); }',
    '  function setKaiSpeech10s(text) { state.hero.speechText = text; state.hero.speechTimer = 600; }',
    '  function syncHUD() {',
    '    const v = state.vitals;',
    '    document.getElementById("hpFill").style.width = `${Math.max(0, Math.min(100, (v.hp / v.maxHp) * 100))}%`;',
    '    document.getElementById("hpText").textContent = `${Math.round(v.hp)}/${v.maxHp}`;',
    '    document.getElementById("mpFill").style.width = `${Math.max(0, Math.min(100, (v.mp / v.maxMp) * 100))}%`;',
    '    document.getElementById("mpText").textContent = `${Math.round(v.mp)}/${v.maxMp}`;',
    '    document.getElementById("stamFill").style.width = `${Math.max(0, Math.min(100, (v.stamina / v.maxStamina) * 100))}%`;',
    '    document.getElementById("stamText").textContent = `${Math.round(v.stamina)}/${v.maxStamina}`;',
    '    document.getElementById("hudArmor").textContent = GEAR_NAMES[state.hero.armor] || state.hero.armor;',
    '    document.getElementById("hudWeapon").textContent = GEAR_NAMES[state.hero.weapon] || state.hero.weapon;',
    '    document.getElementById("hudGold").textContent = `${state.gold}g`;',
    '  }',
    '  function damageMonster(m, dmg, tag, color) {',
    '    m.hp = Math.max(0, m.hp - dmg); m.hitFlash = 14;',
    '    spawnPopup(m.x, m.y - 55, `-${dmg} ${tag}`, color);',
    '    if (m.hp <= 0) { m.active = false; state.gold += m.type === "boss" ? 500 : 40; SFX.coin(); spawnPopup(m.x, m.y - 70, m.type === "boss" ? "BUG KING DEFEATED! +500G!" : "DEFEATED! +40G", "#10b981"); setTimeout(() => { m.hp = m.maxHp; m.active = true; }, 5000); }',
    '  }',
    '  function performMeleeAttackP() { const h = state.hero; const v = state.vitals; SFX.slash(); if (v.stamina >= 6) v.stamina = Math.max(0, v.stamina - 6); h.action = "attack"; h.actionTimer = 28; h.animFrame = 0; const hasElem = h.swordElement !== "none"; const reach = h.weapon === "forge_hammer" ? 130 : (hasElem ? 145 : 105); let dmg = h.weapon === "forge_hammer" ? 45 : (h.weapon === "twin_blades" ? 38 : (h.weapon === "iron_sword" ? 30 : 22)); if (hasElem) dmg += 18; state.monsters.forEach((m) => { if (!m.active) return; const dx = m.x - h.x; if ((Math.sign(dx) === h.facing || Math.abs(dx) < 55) && Math.abs(dx) <= reach && Math.abs(m.y - h.y) <= 125) { m.x = Math.max(m.minX, Math.min(m.maxX, m.x + h.facing * 24)); damageMonster(m, dmg, hasElem ? h.swordElement.toUpperCase() : "SLASH", "#fbbf24"); } }); syncHUD(); }',
    '  function castFireballSpellE() { const h = state.hero; const v = state.vitals; if (v.mp < 15) { spawnPopup(h.x, h.y - 60, "LOW MP!", "#38bdf8"); return; } v.mp -= 15; SFX.fireball(); h.action = "cast"; h.actionTimer = 28; h.animFrame = 0; state.projectiles.push({ x: h.x + h.facing * 36, y: h.y - 34, vx: h.facing * 8.5, element: h.castElement === "ice" ? "ice" : "fire", dmg: 38, life: 95 }); syncHUD(); }',
    '  function castUltimateAoER() { const h = state.hero; const v = state.vitals; if (v.mp < 20) { spawnPopup(h.x, h.y - 60, "LOW MP (Need 20 MP)!", "#c084fc"); return; } v.mp -= 20; SFX.fireball(); h.action = "cast"; h.actionTimer = 36; h.animFrame = 0; h.aoeRainTimer = 60; const elem = h.aoeElement || "starlight_rain"; const dmg = elem === "starlight_rain" ? 75 : 58; state.monsters.forEach((m) => { if (m.active) damageMonster(m, dmg, elem === "thunder" ? "THUNDER [R]!" : "STARLIGHT [R]!", "#c084fc"); }); syncHUD(); }',
    '  function triggerStringActionKey(mode) { const c = state.companion; c.active = true; c.mode = mode; if (mode === "jump") { c.vy = -9.5; SFX.jump(); } else if (mode === "attack") { c.barkRingTimer = 45; SFX.slash(); state.monsters.forEach((m) => { if (m.active && Math.abs(m.x - c.x) < 220) damageMonster(m, 20, "WOOF [F]!", "#fde047"); }); } spawnPopup(c.x, c.y - 55, `STRING: ${mode.toUpperCase()}!`, "#fbbf24"); syncHUD(); }',
    '  function interactWithCKey() { const h = state.hero; let did = false; state.env.chests.forEach((ch) => { if (!ch.opened || Math.abs(h.x - ch.x) < 180) { ch.opened = true; state.gold += 250; SFX.coin(); did = true; setKaiSpeech10s("Opened Chest with [C]! +250G!"); spawnPopup(ch.x, ch.y - 30, "CHEST +250G!", "#fbbf24"); } }); if (state.env.showGrimsby && (Math.abs(h.x - 200) < 160 || !did)) { did = true; state.vitals.hp = state.vitals.maxHp; state.vitals.mp = state.vitals.maxMp; state.vitals.stamina = state.vitals.maxStamina; if (state.gold >= 50) state.gold -= 50; SFX.wire(); setKaiSpeech10s("Grimsby: Full HP, MP & Stamina restored!"); spawnPopup(200, GROUND_Y - 95, "POTION: 100% FULL!", "#10b981"); } syncHUD(); }',
    '  function updatePhysics() {',
    '    const spd = state.gameSpeed; const h = state.hero; const v = state.vitals; const k = state.keysDown;',
    '    if (h.aoeRainTimer > 0) h.aoeRainTimer--;',
    '    const nearLadder = state.env.ladders.find((l) => l.active && Math.abs(h.x - l.x) <= 28 && h.y >= l.yTop - 10 && h.y <= l.yBottom + 12);',
    '    const leftHeld = k["KeyA"] || k["ArrowLeft"]; const rightHeld = k["KeyD"] || k["ArrowRight"]; const downHeld = k["KeyS"] || k["ArrowDown"]; const upHeld = k["KeyW"] || k["ArrowUp"]; const shiftHeld = k["ShiftLeft"] || k["ShiftRight"];',
    '    let isSprinting = false;',
    '    if ((leftHeld || rightHeld) && shiftHeld && !downHeld && !h.onLadder && v.stamina > 1.5) { isSprinting = true; v.stamina = Math.max(0, v.stamina - ((v.runCostPerSec || 15) / 60) * spd); }',
    '    else if (v.stamina < v.maxStamina) { v.stamina = Math.min(v.maxStamina, v.stamina + 0.18 * spd); }',
    '    if (v.mp < v.maxMp) v.mp = Math.min(v.maxMp, v.mp + 0.06 * spd);',
    '    if (upHeld && nearLadder) { h.onLadder = true; h.x = nearLadder.x; h.y = Math.max(nearLadder.yTop, h.y - 2.8 * spd); h.action = "climb"; }',
    '    else if (downHeld && nearLadder && h.y < nearLadder.yBottom) { h.onLadder = true; h.x = nearLadder.x; h.y = Math.min(nearLadder.yBottom, h.y + 2.8 * spd); h.action = "climb"; }',
    '    else if (h.onLadder && !nearLadder) { h.onLadder = false; }',
    '    const moveMult = isSprinting ? 4.8 : (downHeld ? 1.55 : 2.85);',
    '    if (leftHeld) { h.vx = -moveMult * spd; h.facing = -1; if (h.onGround && h.actionTimer <= 0) h.action = downHeld ? "crawl" : (isSprinting ? "run" : "walk"); }',
    '    else if (rightHeld) { h.vx = moveMult * spd; h.facing = 1; if (h.onGround && h.actionTimer <= 0) h.action = downHeld ? "crawl" : (isSprinting ? "run" : "walk"); }',
    '    else if (downHeld && h.onGround) { h.vx *= 0.7; if (h.actionTimer <= 0) h.action = "crawl"; }',
    '    else { h.vx *= 0.78; if (Math.abs(h.vx) < 0.15) h.vx = 0; if (h.onGround && !h.onLadder && h.actionTimer <= 0 && h.vx === 0) h.action = "idle"; }',
    '    const minX = state.env.wallBlocks.some((w) => w.col === 0) ? 92 : 55; const maxX = state.env.wallBlocks.some((w) => w.col === 15) ? 1188 : 1225;',
    '    h.x = Math.max(minX, Math.min(maxX, h.x + h.vx));',
    '    state.env.boxes.forEach((box) => { if (h.y > box.y && h.y - 48 < box.y + box.h && Math.abs(h.x - (box.x + box.w / 2)) < box.w / 2 + 18) { if (h.vx > 0 && h.x < box.x + box.w / 2) { box.x = Math.min(maxX - 50, box.x + h.vx * 0.85); h.x = box.x - 18; } else if (h.vx < 0 && h.x > box.x + box.w / 2) { box.x = Math.max(minX + 10, box.x + h.vx * 0.85); h.x = box.x + box.w + 18; } } });',
    '    const lg = state.env.laserGate; if (lg.active && Math.abs(h.x - lg.x) < 16 && h.y > lg.yTop && h.y <= GROUND_Y && h.action !== "crawl" && !downHeld) { h.x -= h.facing * 22; h.vx = -h.facing * 3; spawnPopup(lg.x, lg.yTop + 30, "CRAWL [S+D]!", "#f43f5e"); }',
    '    if (!h.onLadder) { const prevY = h.y; h.vy += 0.56 * spd; h.y += h.vy * spd; h.onGround = false; state.env.platforms.forEach((plat) => { if (h.vy >= 0 && prevY <= plat.y + 8 && h.y >= plat.y && h.x >= plat.x - 12 && h.x <= plat.x + plat.w + 12) { h.y = plat.y; h.vy = 0; h.onGround = true; } }); state.env.boxes.forEach((box) => { if (h.vy >= 0 && prevY <= box.y + 6 && h.y >= box.y && h.x >= box.x - 10 && h.x <= box.x + box.w + 10) { h.y = box.y; h.vy = 0; h.onGround = true; } }); if (h.y >= GROUND_Y) { h.y = GROUND_Y; h.vy = 0; h.onGround = true; } state.env.springs.forEach((sp) => { if (sp.active && Math.abs(h.x - sp.x) < 28 && Math.abs(h.y - sp.y) < 16 && h.vy >= 0) { h.vy = -(sp.type === "coil" ? 15.8 : 14.2); h.onGround = false; h.action = "jump"; sp.compress = 16; SFX.spring(); } if (sp.compress > 0) sp.compress--; }); }',
    '    if (h.actionTimer > 0) h.actionTimer--; h.animTick += spd; const iv = h.action === "run" ? 5 : (h.action === "crawl" ? 10 : 8); if (h.animTick >= iv) { h.animTick = 0; h.animFrame = (h.animFrame + 1) % 4; } if (h.speechTimer > 0) h.speechTimer--;',
    '    if (state.companion.active) { const c = state.companion; c.animTick += spd; if (c.animTick >= 7) { c.animTick = 0; c.animFrame = (c.animFrame + 1) % 4; } if (c.barkRingTimer > 0) c.barkRingTimer--; if (c.mode === "walk" || c.mode === "run") { c.x += c.facing * (c.mode === "run" ? 3.4 : 1.8) * spd; if (c.x > 1060) c.facing = -1; if (c.x < 180) c.facing = 1; c.y = GROUND_Y; } else if (c.mode === "jump") { if (c.y >= GROUND_Y) c.vy = -9.5; c.vy += 0.48 * spd; c.y = Math.min(GROUND_Y, c.y + c.vy * spd); c.x += c.facing * 2.1 * spd; if (c.x > 1060) c.facing = -1; if (c.x < 180) c.facing = 1; } else if (c.mode === "attack" || c.mode === "dance" || c.mode === "sniff") { c.y = h.y; } else { const dx = (h.x - h.facing * 54) - c.x; if (Math.abs(dx) > 6) { c.x += Math.sign(dx) * Math.min(Math.abs(dx) * 0.12, 4.2 * spd); c.facing = Math.sign(dx) || 1; } c.y = h.y; } }',
    '    state.monsters.forEach((m) => {',
    '      if (!m.active) return; if (m.hitFlash > 0) m.hitFlash--;',
    '      if (m.type === "boss") { m.aiTimer += spd; if (m.aoeWaveTimer > 0) m.aoeWaveTimer--; if (m.clawStrikeTimer > 0) m.clawStrikeTimer--; const sMin = 220, sMax = 1020; if (m.aiState === "patrol") { if (Math.abs(h.x - m.x) > 60) m.vx = Math.sign(h.x - m.x) * 1.65; m.x = Math.max(sMin, Math.min(sMax, m.x + m.vx * spd)); if (Math.abs(h.x - m.x) < 115 && Math.abs(h.y - m.y) < 70 && m.clawStrikeTimer === 0) { m.clawStrikeTimer = 38; const d = h.shield === "sun_aegis" ? 8 : 16; v.hp = Math.max(10, v.hp - d); spawnPopup(h.x, h.y - 65, `-${d} CLAW!`, "#f43f5e"); } if (m.aiTimer > 180 && state.env.ladders.length > 0) { m.targetLadder = state.env.ladders[Math.floor(Math.random() * state.env.ladders.length)]; m.aiState = "climb_ladder"; m.aiTimer = 0; } } else if (m.aiState === "climb_ladder") { const lad = m.targetLadder || state.env.ladders[0]; if (lad) { const dx = lad.x - m.x; if (Math.abs(dx) > 8) m.x += Math.sign(dx) * 3.2 * spd; else { m.x = lad.x; m.y -= 3.0 * spd; if (m.y <= lad.yTop) { m.y = lad.yTop; m.aiState = "sky_ledge"; m.aiTimer = 0; m.aoeWaveTimer = 65; const d = h.shield === "sun_aegis" ? 6 : 12; v.hp = Math.max(10, v.hp - d); spawnPopup(h.x, h.y - 75, `-${d} BOSS AOE!`, "#c084fc"); } } } else m.aiState = "patrol"; } else if (m.aiState === "sky_ledge") { const lad = m.targetLadder || state.env.ladders[0]; const lMin = lad ? Math.max(sMin, lad.x - 90) : sMin; const lMax = lad ? Math.min(sMax, lad.x + 110) : sMax; m.x += m.vx * spd; if (m.x <= lMin) { m.x = lMin; m.vx = Math.abs(m.vx) || 1.35; } else if (m.x >= lMax) { m.x = lMax; m.vx = -(Math.abs(m.vx) || 1.35); } if (m.aiTimer > 130) { m.aiState = "patrol"; m.aiTimer = 0; m.vy = 4.5; } } if (m.aiState === "patrol" && m.y < GROUND_Y) { m.vy += 0.55 * spd; m.y = Math.min(GROUND_Y, m.y + m.vy * spd); if (m.y >= GROUND_Y) { m.vy = 0; m.aoeWaveTimer = 40; } } }',
    '      else if (m.type === "bat" || m.type === "imp") { m.x += m.vx * spd; if (m.x < m.minX || m.x > m.maxX) m.vx *= -1; m.phase += 0.08 * spd; m.y = m.baseY + Math.sin(m.phase) * 26; }',
    '      else { m.x += m.vx * spd; if (m.x < m.minX || m.x > m.maxX) m.vx *= -1; m.hopTick += spd; if (m.type !== "beetle" && m.hopTick > 55 && m.y >= GROUND_Y) { m.vy = -6.5; m.hopTick = 0; } m.vy += 0.45 * spd; m.y = Math.min(GROUND_Y, m.y + m.vy * spd); if (m.y >= GROUND_Y) m.vy = 0; }',
    '      if (Math.abs(h.x - m.x) < 32 && Math.abs(h.y - m.y) < 42 && h.action !== "attack" && Math.random() < 0.03) { const d = h.shield === "sun_aegis" ? 4 : 8; v.hp = Math.max(10, v.hp - d); spawnPopup(h.x, h.y - 60, `-${d} HP`, "#f43f5e"); }',
    '    });',
    '    for (let i = state.projectiles.length - 1; i >= 0; i--) { const p = state.projectiles[i]; p.x += p.vx * spd; p.life--; let hit = false; state.monsters.forEach((m) => { if (!m.active || hit) return; if (Math.abs(p.x - m.x) < 42 && Math.abs(p.y - (m.y - 28)) < 52) { hit = true; damageMonster(m, p.dmg, p.element.toUpperCase(), "#38bdf8"); } }); if (hit || p.life <= 0 || p.x < 0 || p.x > 1280) state.projectiles.splice(i, 1); }',
    '    for (let i = state.particles.length - 1; i >= 0; i--) { const pt = state.particles[i]; pt.x += pt.vx; pt.y += pt.vy; pt.life--; if (pt.life <= 0) state.particles.splice(i, 1); }',
    '    for (let i = state.popups.length - 1; i >= 0; i--) { const pop = state.popups[i]; pop.y -= 0.7; pop.life--; if (pop.life <= 0) state.popups.splice(i, 1); }',
    '    syncHUD();',
    '  }',
    '  function drawRoundedRectPath(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); }',
    '  function drawSpriteCell(ctx, img, row, col, dx, dy, dw, dh, flipX = false) { if (!img || !img.complete || img.naturalWidth === 0) return false; const cw = img.naturalWidth / 4, ch = img.naturalHeight / 4, px = cw * 0.04, py = ch * 0.04; ctx.save(); if (flipX) { ctx.translate(dx + dw / 2, dy + dh / 2); ctx.scale(-1, 1); ctx.drawImage(img, col * cw + px, row * ch + py, cw - px * 2, ch - py * 2, -dw / 2, -dh / 2, dw, dh); } else { ctx.drawImage(img, col * cw + px, row * ch + py, cw - px * 2, ch - py * 2, dx, dy, dw, dh); } ctx.restore(); return true; }',
    '  function drawFullWidthRowStrip(ctx, img, row, dx, dy, dw, dh) { if (!img || !img.complete || img.naturalWidth === 0) return false; const rh = img.naturalHeight / 4, py = rh * 0.015; ctx.drawImage(img, 0, row * rh + py, img.naturalWidth, rh - py * 2, dx, dy, dw, dh); return true; }',
    '  function renderStage(canvas, ctx) {',
    '    ctx.clearRect(0, 0, canvas.width, canvas.height);',
    '    const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);',
    '    if (state.env.skyStyle === "day_blue") { skyGrad.addColorStop(0, "#1d4ed8"); skyGrad.addColorStop(1, "#60a5fa"); }',
    '    else if (state.env.skyStyle === "sunset_gold") { skyGrad.addColorStop(0, "#4c1d95"); skyGrad.addColorStop(0.55, "#be185d"); skyGrad.addColorStop(1, "#f59e0b"); }',
    '    else if (state.env.skyStyle === "crystal_cavern") { skyGrad.addColorStop(0, "#060b1e"); skyGrad.addColorStop(1, "#0f294a"); }',
    '    else { skyGrad.addColorStop(0, "#09122c"); skyGrad.addColorStop(1, "#1e3a5f"); }',
    '    ctx.fillStyle = skyGrad; ctx.fillRect(0, 0, canvas.width, canvas.height);',
    '    const skyImg = LOADED_IMAGES.skyParallax, mtnImg = LOADED_IMAGES.transparentMountains || LOADED_IMAGES.seamlessHorizons, tlImg = LOADED_IMAGES.treesLaddersWalls, gtImg = LOADED_IMAGES.gridTiles, envImg = LOADED_IMAGES.env, pImg = LOADED_IMAGES.props;',
    '    if (state.env.celestial === "golden_sun") drawSpriteCell(ctx, skyImg, 0, 0, 1080, 28, 92, 92);',
    '    else if (state.env.celestial === "crescent_moon") drawSpriteCell(ctx, skyImg, 2, 0, 1080, 30, 88, 88);',
    '    if (state.env.cloudsOn) { drawSpriteCell(ctx, skyImg, 0, 1, 180, 42, 120, 72); drawSpriteCell(ctx, skyImg, 0, 2, 540, 34, 125, 75); drawSpriteCell(ctx, skyImg, 0, 1, 860, 50, 110, 68); }',
    '    if (state.env.mountainsOn) { let r = 1; const mv = state.env.mountainVariant; if (mv === "snow_peaks") r = 0; else if (mv === "twilight_peaks") r = 1; else if (mv === "forest_hills") r = 2; else if (mv === "crystal_crags") r = 3; else if (state.env.skyStyle === "day_blue") r = 0; else if (state.env.skyStyle === "crystal_cavern") r = 3; drawFullWidthRowStrip(ctx, mtnImg, r, 0, GROUND_Y - 210, canvas.width, 214); }',
    '    state.env.trees.forEach((tr) => { let r = 0, c = 0; if (tr.species === "maple") { r = 0; c = 2; } else if (tr.species === "palm") { r = 1; c = 0; } else if (tr.species === "lantern") { r = 1; c = 2; } drawSpriteCell(ctx, tlImg, r, c, tr.col * 80 - 30, GROUND_Y - 172, 145, 178); });',
    '    const fmap = { grass: 0, moss_stone: 1, crystal_tile: 2, forge_brick: 3 }; const tc = fmap[state.env.floorStyle] ?? 0; for (let gx = 0; gx < canvas.width; gx += 64) drawSpriteCell(ctx, gtImg, 0, tc, gx, GROUND_Y - 4, 66, 68);',
    '    state.env.wallBlocks.forEach((wb) => { drawSpriteCell(ctx, tlImg, 3, 0, wb.col * 80 + 8, (wb.row - 1) * 64, 64, 66); });',
    '    if (state.env.spawnFlagCol !== null) drawSpriteCell(ctx, gtImg, 3, 1, state.env.spawnFlagCol * 80 + 12, GROUND_Y - 64, 56, 64);',
    '    if (state.env.showStall) drawSpriteCell(ctx, envImg, 2, 3, 85, GROUND_Y - 115, 115, 118);',
    '    if (state.env.showForgeProps) drawSpriteCell(ctx, envImg, 2, 0, 215, GROUND_Y - 75, 75, 78);',
    '    if (state.env.showGrimsby) drawSpriteCell(ctx, LOADED_IMAGES.bossNpcs, 1, Math.floor(Date.now() / 320) % 4, 175, GROUND_Y - 84, 82, 86);',
    '    if (state.env.potionStoreOpen) { drawSpriteCell(ctx, LOADED_IMAGES.vfxPickups, 2, 1, 95, GROUND_Y - 148, 36, 36); drawSpriteCell(ctx, LOADED_IMAGES.vfxPickups, 2, 2, 130, GROUND_Y - 148, 36, 36); drawSpriteCell(ctx, LOADED_IMAGES.vfxPickups, 2, 3, 165, GROUND_Y - 148, 36, 36); }',
    '    if (state.env.showPortal) drawSpriteCell(ctx, envImg, 3, Math.floor(Date.now() / 160) % 4, 1135, GROUND_Y - 135, 120, 138);',
    '    state.env.platforms.forEach((plat) => { for (let i = 0; i < 3; i++) drawSpriteCell(ctx, pImg, 3, 1, plat.x + i * 80, plat.y - 14, 80, 44); });',
    '    state.env.ladders.forEach((lad) => { if (!lad.active) return; const lc = lad.style === "rope" ? 2 : 0; drawSpriteCell(ctx, tlImg, 2, lc, lad.x - 30, lad.yTop - 6, 60, lad.yBottom - lad.yTop + 10); });',
    '    state.env.springs.forEach((sp) => { if (!sp.active) return; let c = sp.type === "mushroom" ? 0 : (sp.compress > 6 ? 2 : (sp.compress > 0 ? 3 : 1)); const bo = sp.compress > 0 ? 10 : 0; drawSpriteCell(ctx, pImg, 1, c, sp.x - 32, sp.y - 58 + bo, 64, 62 - bo); });',
    '    state.env.boxes.forEach((box) => { drawSpriteCell(ctx, pImg, 2, box.type === "iron" ? 1 : 0, box.x - 6, box.y - 8, box.w + 12, box.h + 12); });',
    '    if (state.env.laserGate.active) drawSpriteCell(ctx, pImg, 3, 0, state.env.laserGate.x - 34, state.env.laserGate.yTop - 10, 68, 128);',
    '    state.env.chests.forEach((ch) => { drawSpriteCell(ctx, pImg, 3, ch.opened ? 3 : 2, ch.x - 28, ch.y - 10, 56, 56); });',
    '    if (state.companion.active) { const c = state.companion; let sr = 1, sc = 2 + (c.animFrame % 2); if (c.mode === "walk") { sr = 0; sc = c.animFrame % 2; } else if (c.mode === "run") { sr = 0; sc = 2 + (c.animFrame % 2); } else if (c.mode === "jump") { sr = 1; sc = c.animFrame % 2; } else if (c.mode === "attack") { sr = 2; sc = c.animFrame % 2; } else if (c.mode === "sniff") { sr = 2; sc = 2 + (c.animFrame % 2); } else if (c.mode === "dance") { sr = 3; sc = c.animFrame % 4; } drawSpriteCell(ctx, LOADED_IMAGES.stringFull, sr, sc, c.x - 34, c.y - 62, 68, 66, c.facing < 0); if (c.barkRingTimer > 0) { const pr = (45 - Math.min(45, c.barkRingTimer)) / 45; ctx.save(); ctx.strokeStyle = `rgba(250,204,21,${Math.max(0.15, 1 - pr * 0.85)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(c.x + c.facing * 24, c.y - 34, 16 + pr * 48, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); } }',
    '    state.monsters.forEach((m) => { if (!m.active) return; const col = Math.floor(Date.now() / 150) % 4; let img = LOADED_IMAGES.monsters, row = 0, dc = col; if (m.type === "boss") { img = LOADED_IMAGES.bossNpcs; dc = m.clawStrikeTimer > 0 ? 2 : (m.aoeWaveTimer > 0 ? 3 : col % 2); } else if (m.type === "slime") { img = LOADED_IMAGES.monstersTier2; row = 0; } else if (m.type === "beetle") { img = LOADED_IMAGES.monstersTier2; row = 1; } else if (m.type === "imp") { img = LOADED_IMAGES.monstersTier2; row = 2; } else if (m.type === "bat") { row = 2; } const sz = m.type === "boss" ? 118 : 76; ctx.save(); if (m.hitFlash > 0) ctx.filter = "brightness(2.2)"; drawSpriteCell(ctx, img, row, dc, m.x - sz / 2, m.y - sz + 6, sz, sz, m.vx > 0); ctx.restore(); if (m.type === "boss" && m.aoeWaveTimer > 0) { for (let ax = 120; ax < 1180; ax += 210) drawSpriteCell(ctx, LOADED_IMAGES.bossNpcs, 3, 2 + (col % 2), ax, GROUND_Y - 96, 88, 88); } const bw = m.type === "boss" ? 110 : 62, bx = m.x - bw / 2, by = m.y - sz - 10; ctx.fillStyle = "rgba(8,12,26,0.88)"; ctx.fillRect(bx, by, bw, 7); ctx.fillStyle = m.type === "boss" ? "#a855f7" : "#f43f5e"; ctx.fillRect(bx, by, bw * (m.hp / m.maxHp), 7); ctx.fillStyle = "#f8fafc"; ctx.font = "bold 10px monospace"; ctx.fillText(`${m.name} (${m.hp})`, bx - 6, by - 4); });',
    '    const h = state.hero; let img = LOADED_IMAGES.hoodie, row = 0, col = h.animFrame % 4, dw = 82, dh = 86; const isH = h.armor === "green_hoodie" || h.armor === "blue_hoodie"; const isM = h.action === "walk" || h.action === "run";',
    '    if (h.action === "climb") { img = LOADED_IMAGES.climbAllArmors; row = (h.armor === "moss_cloak" || h.armor === "teal_tunic") ? 1 : (h.armor === "steel_plate" ? 2 : (h.armor === "lotus_cape" ? 3 : 0)); dw = 74; dh = 78; }',
    '    else if (h.action === "cast") { img = LOADED_IMAGES.magicElemental; row = h.aoeRainTimer > 0 ? (h.aoeElement === "thunder" ? 2 : 3) : (h.castElement === "ice" ? 1 : 0); col = h.animFrame % 2; dw = 92; dh = 92; }',
    '    else if (h.action === "attack" && h.swordElement !== "none") { img = LOADED_IMAGES.swordElemental; row = h.swordElement === "ice" ? 1 : (h.swordElement === "thunder" ? 2 : (h.swordElement === "starlight" ? 3 : 0)); dw = 104; dh = 96; }',
    '    else if (h.action === "crawl" || h.action === "jump") { img = isH ? LOADED_IMAGES.hoodie : LOADED_IMAGES.adventurer; row = h.action === "crawl" ? 3 : 2; if (h.action === "crawl") { dw = 92; dh = 68; } }',
    '    else if (h.weapon === "twin_blades") { img = LOADED_IMAGES.twinBladesAll; row = (h.armor === "moss_cloak" || h.armor === "teal_tunic") ? 1 : (h.armor === "steel_plate" ? 2 : (h.armor === "lotus_cape" ? 3 : 0)); col = h.action === "attack" ? 2 + (h.animFrame % 2) : (isM ? h.animFrame % 2 : 0); dw = 92; dh = 88; }',
    '    else if (h.weapon === "forge_hammer") { img = LOADED_IMAGES.weapons; row = h.armor === "steel_plate" ? 2 : 0; col = h.action === "attack" ? 2 + (h.animFrame % 2) : (isM ? h.animFrame % 2 : 0); dw = 92; dh = 90; }',
    '    else if (h.armor === "steel_plate") { img = LOADED_IMAGES.armored; row = h.action === "attack" ? 1 : 0; col = isM || h.action === "attack" ? h.animFrame % 4 : 0; }',
    '    else if (h.armor === "lotus_cape") { if (h.action === "attack") { img = LOADED_IMAGES.weapons; row = 3; col = 2 + (h.animFrame % 2); } else if (h.weapon === "iron_sword") { img = LOADED_IMAGES.weapons; row = 3; col = isM ? h.animFrame % 3 : 0; } else { img = LOADED_IMAGES.armored; row = isM ? 3 : 2; col = isM ? h.animFrame % 4 : 0; } }',
    '    else if (h.armor === "moss_cloak" || h.armor === "teal_tunic") { if (h.action === "attack") { img = LOADED_IMAGES.combat; row = 1; col = h.animFrame % 4; } else if (h.weapon === "iron_sword" && isM) { img = LOADED_IMAGES.weapons; row = 1; col = h.animFrame % 3; } else if (h.weapon === "iron_sword" && h.action === "idle") { img = LOADED_IMAGES.combat; row = 0; col = 0; } else { img = LOADED_IMAGES.adventurer; row = h.action === "run" ? 1 : 0; col = isM ? h.animFrame % 4 : 0; } }',
    '    else { if (h.action === "attack") { img = LOADED_IMAGES.combat; row = 1; col = h.animFrame % 4; } else { img = LOADED_IMAGES.hoodie; row = h.action === "run" ? 1 : 0; col = isM ? h.animFrame % 4 : 0; } }',
    '    drawSpriteCell(ctx, img, row, col, h.x - dw / 2, h.y - dh + 6, dw, dh, h.facing < 0);',
    '    if (h.shield === "sun_aegis") { const t = Date.now() * 0.004; ctx.save(); ctx.translate(h.x + h.facing * 20, h.y - 40 + Math.sin(t * 1.6) * 2.5); drawSpriteCell(ctx, LOADED_IMAGES.catalogGear, 1, 2, -16, -16, 32, 32); ctx.restore(); }',
    '    if (h.speechTimer > 0 && h.speechText) { ctx.font = "bold 12px sans-serif"; const tx = h.speechText.slice(0, 62), tw = Math.min(420, ctx.measureText(tx).width + 22), bx = Math.max(12, Math.min(1280 - tw - 12, h.x - tw / 2)), by = Math.max(14, h.y - dh - 32); ctx.fillStyle = "rgba(11,16,33,0.95)"; ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 2; drawRoundedRectPath(ctx, bx, by, tw, 26, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#fef3c7"; ctx.fillText(tx, bx + 10, by + 17); }',
    '    if (h.aoeRainTimer > 0) { const rr = h.aoeElement === "thunder" ? 2 : 3, rc = 2 + (Math.floor(Date.now() / 110) % 2); for (let rx = 80; rx < 1200; rx += 220) drawSpriteCell(ctx, LOADED_IMAGES.magicElemental, rr, rc, rx, 60, 165, 290); }',
    '    state.projectiles.forEach((p) => { const er = p.element === "ice" ? 1 : 0, ec = 2 + (Math.floor(Date.now() / 100) % 2); drawSpriteCell(ctx, LOADED_IMAGES.magicElemental, er, ec, p.x - 36, p.y - 36, 72, 72, p.vx < 0); });',
    '    state.popups.forEach((pop) => { ctx.fillStyle = pop.color; ctx.font = "900 13px monospace"; ctx.fillText(pop.text, pop.x - 45, pop.y); });',
    '    if (state.grid.visible) { ctx.strokeStyle = "rgba(56,189,248,0.35)"; for (let c = 0; c <= 16; c++) { ctx.beginPath(); ctx.moveTo(c * 80, 0); ctx.lineTo(c * 80, 512); ctx.stroke(); } for (let r = 0; r <= 8; r++) { ctx.beginPath(); ctx.moveTo(0, r * 64); ctx.lineTo(1280, r * 64); ctx.stroke(); } }',
    '  }',
    '  const canvas = document.getElementById("gameCanvas"); const ctx = canvas.getContext("2d");',
    '  window.addEventListener("keydown", (e) => {',
    '    state.keysDown[e.code] = true;',
    '    if (e.code === "Space") { e.preventDefault(); if (state.hero.onGround || state.hero.onLadder) { state.hero.onLadder = false; state.hero.vy = -11.5; state.hero.onGround = false; state.hero.action = "jump"; SFX.jump(); } }',
    '    else if (e.code === "KeyP") { e.preventDefault(); performMeleeAttackP(); }',
    '    else if (e.code === "KeyE") { e.preventDefault(); castFireballSpellE(); }',
    '    else if (e.code === "KeyR") { e.preventDefault(); castUltimateAoER(); }',
    '    else if (e.code === "KeyQ") { e.preventDefault(); triggerStringActionKey("follow"); }',
    '    else if (e.code === "KeyG") { e.preventDefault(); triggerStringActionKey("walk"); }',
    '    else if (e.code === "KeyH") { e.preventDefault(); triggerStringActionKey("run"); }',
    '    else if (e.code === "KeyJ") { e.preventDefault(); triggerStringActionKey("jump"); }',
    '    else if (e.code === "KeyK") { e.preventDefault(); triggerStringActionKey("dance"); }',
    '    else if (e.code === "KeyF") { e.preventDefault(); triggerStringActionKey("attack"); }',
    '    else if (e.code === "KeyC") { e.preventDefault(); interactWithCKey(); }',
    '  });',
    '  window.addEventListener("keyup", (e) => { state.keysDown[e.code] = false; });',
    '  document.querySelectorAll("#arcadePad .kcap").forEach((b) => {',
    '    const k = b.getAttribute("data-key");',
    '    b.addEventListener("mousedown", () => {',
    '      b.classList.add("pressed");',
    '      if (k === "a") state.keysDown["KeyA"] = true;',
    '      if (k === "d") state.keysDown["KeyD"] = true;',
    '      if (k === "w") state.keysDown["KeyW"] = true;',
    '      if (k === "s") state.keysDown["KeyS"] = true;',
    '      if (k === "shift") { state.keysDown["ShiftLeft"] = true; state.keysDown["KeyD"] = true; }',
    '      if (k === "space" && (state.hero.onGround || state.hero.onLadder)) { state.hero.onLadder = false; state.hero.vy = -11.5; state.hero.onGround = false; state.hero.action = "jump"; SFX.jump(); }',
    '      if (k === "p") performMeleeAttackP();',
    '      if (k === "e") castFireballSpellE();',
    '      if (k === "r") castUltimateAoER();',
    '      if (k === "q") triggerStringActionKey("follow");',
    '      if (k === "g") triggerStringActionKey("walk");',
    '      if (k === "h") triggerStringActionKey("run");',
    '      if (k === "j") triggerStringActionKey("jump");',
    '      if (k === "k") triggerStringActionKey("dance");',
    '      if (k === "f") triggerStringActionKey("attack");',
    '      if (k === "c") interactWithCKey();',
    '    });',
    '    const off = () => { b.classList.remove("pressed"); if (k === "a") state.keysDown["KeyA"] = false; if (k === "d") state.keysDown["KeyD"] = false; if (k === "w") state.keysDown["KeyW"] = false; if (k === "s") state.keysDown["KeyS"] = false; if (k === "shift") { state.keysDown["ShiftLeft"] = false; state.keysDown["KeyD"] = false; } };',
    '    b.addEventListener("mouseup", off); b.addEventListener("mouseleave", off);',
    '  });',
    '  document.querySelectorAll(".speed-btn").forEach((b) => { b.onclick = () => { document.querySelectorAll(".speed-btn").forEach((x) => x.classList.remove("active")); b.classList.add("active"); state.gameSpeed = parseFloat(b.getAttribute("data-speed")) || 0.75; }; });',
    '  document.getElementById("gridBtn").onclick = (e) => { state.grid.visible = !state.grid.visible; e.target.textContent = state.grid.visible ? "Grid: ON" : "Grid: OFF"; };',
    '  document.getElementById("sfxBtn").onclick = (e) => { state.sfxEnabled = !state.sfxEnabled; e.target.textContent = state.sfxEnabled ? "SFX: ON" : "SFX: OFF"; };',
    '  document.getElementById("respawnMobsBtn").onclick = () => { state.monsters.filter((m) => m.type !== "boss").forEach((m) => { m.active = true; m.hp = m.maxHp; }); };',
    '  document.getElementById("spawnBossBtn").onclick = () => { const b = state.monsters.find((m) => m.type === "boss"); if (b) { b.active = true; b.hp = b.maxHp; b.x = 820; b.y = GROUND_Y; b.aiState = "patrol"; b.aiTimer = 140; } };',
    '  function loop() { updatePhysics(); renderStage(canvas, ctx); requestAnimationFrame(loop); }',
    '  syncHUD(); requestAnimationFrame(loop);',
    '})();',
    '  <' + '/script>',
    '</body>',
    '</html>'
  ];

  const html = htmlLines.join('\n');
  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "my_pythonia_playable_game.html";
  a.click();
  URL.revokeObjectURL(url);
  spawnPopup(state.hero.x || 640, (state.hero.y || 320) - 70, "EXPORTED PLAYABLE .HTML GAME!", "#fbbf24");
}

export function isPhase5Completed() {
  if (state.currentModIdx >= 5 || state.controls.pAttack || state.controls.eSpell || state.controls.rUltimate) return true;
  return [0, 1, 2, 3].every((i) => !!state.completedSteps[`4_${i}`]);
}
