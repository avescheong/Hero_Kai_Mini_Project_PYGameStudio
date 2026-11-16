/* ============================================================================
   js/engine/physics.js — v7.0 Real-Time 2D Physics, Elemental Combat,
   Key [C] Treasure/NPC Interaction, Full String Rig & Agile Bug King Boss AI
   ============================================================================ */
import { state, spawnPopup, setKaiSpeech10s } from "./state.js";
import { SFX } from "./sfx.js";

export const GROUND_Y = 448;

export function performMeleeAttackP(syncVitalBarsDOM) {
  if (!state.hero.spawned) return;
  const h = state.hero;
  const v = state.vitals;
  SFX.slash();
  if (v.staminaUnlocked && v.stamina >= 6) {
    v.stamina = Math.max(0, v.stamina - 6);
  }
  h.action = "attack";
  h.actionTimer = 28;
  h.animFrame = 0;

  const hasElem = h.swordElement !== "none";
  const reach = h.weapon === "forge_hammer" ? 130 : (hasElem ? 145 : 105);
  let baseDmg = h.weapon === "forge_hammer" ? 45 : (h.weapon === "twin_blades" ? 38 : (h.weapon === "iron_sword" ? 30 : 22));
  if (hasElem) baseDmg += 18;

  state.monsters.forEach((m) => {
    if (!m.active) return;
    const dx = m.x - h.x;
    const dy = Math.abs(m.y - h.y);
    if (Math.sign(dx) === h.facing || Math.abs(dx) < 55) {
      if (Math.abs(dx) <= reach && dy <= 125) {
        m.hp = Math.max(0, m.hp - baseDmg);
        m.hitFlash = 14;
        m.x = Math.max(m.minX, Math.min(m.maxX, m.x + h.facing * 24));
        const tag = hasElem ? h.swordElement.toUpperCase() : "SLASH";
        spawnPopup(m.x, m.y - 55, `-${baseDmg} ${tag} [P]!`, "#fbbf24");
        for (let i = 0; i < 10; i++) {
          state.particles.push({
            x: m.x,
            y: m.y - 30,
            vx: (Math.random() - 0.5) * 7,
            vy: (Math.random() - 0.8) * 6,
            life: 24,
            color: h.swordElement === "ice" ? "#38bdf8" : (h.swordElement === "starlight" ? "#c084fc" : "#fbbf24")
          });
        }
        if (m.hp <= 0) {
          m.active = false;
          state.gold += m.type === "boss" ? 500 : 40;
          SFX.coin();
          spawnPopup(m.x, m.y - 70, m.type === "boss" ? "BUG KING DEFEATED! +500G!" : "DEFEATED! +40G", "#10b981");
          setTimeout(() => { m.hp = m.maxHp; m.active = true; }, 5000);
        }
      }
    }
  });
  if (syncVitalBarsDOM) syncVitalBarsDOM();
}

export function castFireballSpellE(syncVitalBarsDOM) {
  if (!state.hero.spawned) return;
  const h = state.hero;
  const v = state.vitals;
  if (v.mpUnlocked) {
    if (v.mp < 15) {
      spawnPopup(h.x, h.y - 60, "LOW MP! (Need 15 MP)", "#38bdf8");
      return;
    }
    v.mp = Math.max(0, v.mp - 15);
  }
  SFX.fireball();
  h.action = "cast";
  h.actionTimer = 28;
  h.animFrame = 0;

  state.projectiles.push({
    x: h.x + h.facing * 36,
    y: h.y - 34,
    vx: h.facing * 8.5,
    radius: 15,
    element: h.castElement === "ice" ? "ice" : "fire",
    dmg: 38,
    life: 95
  });
  if (syncVitalBarsDOM) syncVitalBarsDOM();
}

export function castUltimateAoER(syncVitalBarsDOM) {
  if (!state.hero.spawned) return;
  const h = state.hero;
  const v = state.vitals;
  if (v.mpUnlocked) {
    if (v.mp < 20) {
      spawnPopup(h.x, h.y - 60, "LOW MP! (Need 20 MP)", "#c084fc");
      return;
    }
    v.mp = Math.max(0, v.mp - 20);
  }
  SFX.fireball();
  h.action = "cast";
  h.actionTimer = 36;
  h.animFrame = 0;
  h.aoeRainTimer = 60;

  const aoeElem = h.aoeElement || "starlight_rain";
  const dmg = aoeElem === "starlight_rain" ? 75 : 58;
  const label = aoeElem === "thunder" ? "THUNDER STORM [R]!" : "STARLIGHT RAIN [R]!";

  state.monsters.forEach((m) => {
    if (!m.active) return;
    m.hp = Math.max(0, m.hp - dmg);
    m.hitFlash = 16;
    spawnPopup(m.x, m.y - 65, `-${dmg} ${label}`, "#c084fc");
    if (m.hp <= 0) {
      m.active = false;
      state.gold += m.type === "boss" ? 500 : 40;
      SFX.coin();
      spawnPopup(m.x, m.y - 70, m.type === "boss" ? "BUG KING DEFEATED! +500G!" : "DEFEATED! +40G", "#10b981");
      setTimeout(() => { m.hp = m.maxHp; m.active = true; }, 5000);
    }
  });
  if (syncVitalBarsDOM) syncVitalBarsDOM();
}

export function triggerStringActionKey(mode, syncVitalBarsDOM) {
  const c = state.companion;
  c.active = true;
  c.mode = mode;

  const keyTagMap = {
    follow: "FOLLOW [Q]!",
    attack: "SONIC BARK [F]!",
    walk: "WALK [G]!",
    run: "RUN [H]!",
    jump: "JUMP [J]!",
    dance: "DANCE [K]!"
  };

  if (mode === "jump") {
    c.vy = -9.5;
    SFX.jump();
  } else if (mode === "attack") {
    c.barkRingTimer = 45;
    SFX.slash();
    state.monsters.forEach((m) => {
      if (m.active && Math.abs(m.x - c.x) < 220) {
        m.hp = Math.max(0, m.hp - 20);
        m.hitFlash = 12;
        spawnPopup(m.x, m.y - 45, "-20 WOOF [F]!", "#fde047");
        if (m.hp <= 0) {
          m.active = false;
          state.gold += m.type === "boss" ? 500 : 40;
          SFX.coin();
          spawnPopup(m.x, m.y - 70, m.type === "boss" ? "BUG KING DEFEATED! +500G!" : "DEFEATED! +40G", "#10b981");
          setTimeout(() => { m.hp = m.maxHp; m.active = true; }, 5000);
        }
      }
    });
  }

  spawnPopup(c.x, c.y - 55, `STRING: ${keyTagMap[mode] || mode.toUpperCase()}`, "#fbbf24");
  if (syncVitalBarsDOM) syncVitalBarsDOM();
}

export function interactWithCKey(syncVitalBarsDOM) {
  if (!state.hero.spawned) return;
  const h = state.hero;
  let didInteract = false;

  // 1. Collect unopened or nearby treasure chests
  state.env.chests.forEach((ch) => {
    if (!ch.opened || Math.abs(h.x - ch.x) < 180) {
      ch.opened = true;
      state.gold += 250;
      SFX.coin();
      didInteract = true;
      setKaiSpeech10s("Opened the Golden Durian Chest with [C]! Collected +250 Gold!");
      spawnPopup(ch.x, ch.y - 30, "CHEST OPENED [C] +250G!", "#fbbf24");
    }
  });

  // 2. Talk to NPC Grimsby at C6 (x ~ 200) to buy potion
  if (state.env.showGrimsby && (Math.abs(h.x - 200) < 160 || !didInteract)) {
    didInteract = true;
    state.vitals.hpUnlocked = true;
    state.vitals.mpUnlocked = true;
    state.vitals.staminaUnlocked = true;
    state.vitals.hp = state.vitals.maxHp;
    state.vitals.mp = state.vitals.maxMp;
    state.vitals.stamina = state.vitals.maxStamina;
    if (state.gold >= 50) state.gold -= 50;
    SFX.wire();
    setKaiSpeech10s("Master Grimsby: 'Here is a fresh Emerald Potion, Kai! All HP, MP & Stamina bars 100% restored!'");
    spawnPopup(200, GROUND_Y - 95, "GRIMSBY POTION: 100% FULL!", "#10b981");
  }

  if (!didInteract) {
    if (state.env.chests.length === 0) {
      state.env.chests.push({ x: 960, y: 148, type: "durian", opened: true });
      state.gold += 250;
      SFX.coin();
      setKaiSpeech10s("Collected the Golden Durian Treasure Chest with [C] (+250 Gold)!");
      spawnPopup(h.x, h.y - 70, "+250 GOLD COLLECTED [C]!", "#fbbf24");
    }
  }
  if (syncVitalBarsDOM) syncVitalBarsDOM();
}

export function castMeteorUltimate() {
  state.hero.aoeRainTimer = 65;
  state.monsters.forEach((m) => {
    if (!m.active) return;
    m.hp = Math.max(0, m.hp - 150);
    m.hitFlash = 20;
    spawnPopup(m.x, m.y - 70, "-150 STARLIGHT METEOR!", "#f43f5e");
    if (m.hp <= 0) {
      m.active = false;
      state.gold += m.type === "boss" ? 500 : 100;
      setTimeout(() => { m.hp = m.maxHp; m.active = true; }, 5000);
    }
  });
}

export function unlockAllControlsAndVitals(syncVitalBarsDOM, syncArcadePadDOM) {
  state.grid.visible = true;
  if (state.env.floorStyle === "none") state.env.floorStyle = "grass";
  if (state.env.skyStyle === "void") state.env.skyStyle = "twilight";
  state.env.celestial = "crescent_moon";
  state.env.mountainsOn = true;
  state.env.cloudsOn = true;
  if (state.env.spawnFlagCol === null) state.env.spawnFlagCol = 3;
  if (state.env.wallBlocks.length === 0) {
    state.env.wallBlocks = [
      { col: 0, row: 7, style: "stone" }, { col: 0, row: 6, style: "stone" }, { col: 0, row: 5, style: "stone" },
      { col: 15, row: 7, style: "stone" }, { col: 15, row: 6, style: "stone" }, { col: 15, row: 5, style: "stone" }
    ];
  }
  if (state.env.trees.length === 0) {
    state.env.trees = [
      { col: 2, row: 7, species: "maple" },
      { col: 7, row: 7, species: "palm" },
      { col: 12, row: 7, species: "lantern" }
    ];
  }
  if (state.env.platforms.length === 0) {
    state.env.platforms = [
      { x: 160, y: 256, w: 240, h: 22, label: "Sky Ledge (D4)" },
      { x: 800, y: 192, w: 240, h: 22, label: "East Canopy Ledge (L3)" }
    ];
  }
  if (state.env.ladders.length === 0) {
    state.env.ladders = [
      { x: 280, yTop: 256, yBottom: GROUND_Y, style: "wood", active: true },
      { x: 920, yTop: 192, yBottom: GROUND_Y, style: "rope", active: true }
    ];
  }
  if (state.env.springs.length === 0) {
    state.env.springs = [
      { x: 440, y: GROUND_Y, type: "coil", compress: 0, active: true },
      { x: 680, y: GROUND_Y, type: "mushroom", compress: 0, active: true }
    ];
  }
  if (state.env.boxes.length === 0) {
    state.env.boxes = [{ x: 520, y: GROUND_Y - 46, w: 46, h: 46, type: "wood" }];
  }
  state.hero.spawned = true;
  state.hero.y = GROUND_Y;
  state.hero.armor = "moss_cloak";
  state.hero.weapon = "iron_sword";
  state.hero.swordElement = "starlight";
  state.hero.castElement = "fire";
  state.hero.aoeElement = "starlight_rain";
  state.hero.weaponShowcaseLoop = true;
  Object.keys(state.controls).forEach((k) => { state.controls[k] = true; });
  state.vitals.hpUnlocked = true;
  state.vitals.mpUnlocked = true;
  state.vitals.staminaUnlocked = true;
  state.vitals.runCostPerSec = 15;
  state.env.showStall = true;
  state.env.showGrimsby = true;
  state.env.potionStoreOpen = true;
  state.env.showForgeProps = true;
  state.env.showPortal = true;
  state.companion.active = true;
  state.monsters.forEach((m) => { m.active = true; });
  if (syncVitalBarsDOM) syncVitalBarsDOM();
  if (syncArcadePadDOM) syncArcadePadDOM();
}

export function updatePhysics(syncVitalBarsDOM) {
  const spd = state.gameSpeed;
  const h = state.hero;
  const v = state.vitals;
  const k = state.keysDown;

  if (state.playtestTimer > 0) {
    state.playtestTimer--;
    if (state.playtestTimer === 0) {
      state.loopMode = "develop";
      const pill = document.getElementById("loopStatePill");
      if (pill) {
        pill.className = "loop-pill";
        pill.textContent = "1. DEVELOP";
      }
      const banner = document.getElementById("playtestBanner");
      if (banner) banner.classList.remove("play-active");
    }
  }

  if (h.aoeRainTimer > 0) h.aoeRainTimer--;

  if (h.spawned) {
    const nearLadder = state.env.ladders.find((lad) =>
      lad.active && Math.abs(h.x - lad.x) <= 28 && h.y >= lad.yTop - 10 && h.y <= lad.yBottom + 12
    );

    const leftHeld = (k["KeyA"] || k["ArrowLeft"]) && state.controls.a;
    const rightHeld = (k["KeyD"] || k["ArrowRight"]) && state.controls.d;
    const downHeld = (k["KeyS"] || k["ArrowDown"]) && state.controls.s;
    const upHeld = (k["KeyW"] || k["ArrowUp"]) && state.controls.w;
    const shiftHeld = (k["ShiftLeft"] || k["ShiftRight"]) && state.controls.runFront;

    let isSprinting = false;
    if ((leftHeld || rightHeld) && shiftHeld && !downHeld && !h.onLadder) {
      if (!v.staminaUnlocked || v.stamina > 1.5) {
        isSprinting = true;
        if (v.staminaUnlocked && v.runCostPerSec > 0) {
          v.stamina = Math.max(0, v.stamina - (v.runCostPerSec / 60) * spd);
          if (v.stamina <= 0.5) {
            v.exhausted = true;
            spawnPopup(h.x, h.y - 65, "OUT OF STAMINA! SLOWING...", "#fbbf24");
          }
        }
      }
    } else if (v.staminaUnlocked && v.stamina < v.maxStamina) {
      v.stamina = Math.min(v.maxStamina, v.stamina + 0.18 * spd);
      if (v.stamina > 20) v.exhausted = false;
    }

    if (v.mpUnlocked && v.mp < v.maxMp) {
      v.mp = Math.min(v.maxMp, v.mp + 0.06 * spd);
    }

    if (upHeld) {
      if (nearLadder) {
        h.onLadder = true;
        h.x = nearLadder.x;
        h.vy = -2.8 * spd;
        h.y = Math.max(nearLadder.yTop, h.y + h.vy);
        h.action = "climb";
      } else if (Math.random() < 0.04) {
        h.speechText = "Need a Ladder to climb with [W]!";
        h.speechTimer = 180;
      }
    } else if (downHeld && nearLadder && h.y < nearLadder.yBottom) {
      h.onLadder = true;
      h.x = nearLadder.x;
      h.vy = 2.8 * spd;
      h.y = Math.min(nearLadder.yBottom, h.y + h.vy);
      h.action = "climb";
    } else if (h.onLadder && !nearLadder) {
      h.onLadder = false;
    }

    const moveMult = isSprinting ? 4.8 : (downHeld ? 1.55 : 2.85);
    if (leftHeld) {
      h.vx = -moveMult * spd;
      h.facing = -1;
      if (h.onGround && h.actionTimer <= 0) h.action = downHeld ? "crawl" : (isSprinting ? "run" : "walk");
    } else if (rightHeld) {
      h.vx = moveMult * spd;
      h.facing = 1;
      if (h.onGround && h.actionTimer <= 0) h.action = downHeld ? "crawl" : (isSprinting ? "run" : "walk");
    } else if (downHeld && h.onGround) {
      h.vx *= 0.7;
      if (h.actionTimer <= 0) h.action = "crawl";
    } else {
      h.vx *= 0.78;
      if (Math.abs(h.vx) < 0.15) h.vx = 0;
      if (h.onGround && !h.onLadder && h.actionTimer <= 0 && h.vx === 0) h.action = "idle";
    }

    const minX = state.env.wallBlocks.some((w) => w.col === 0) ? 92 : 55;
    const maxX = state.env.wallBlocks.some((w) => w.col === 15) ? 1188 : 1225;
    h.x = Math.max(minX, Math.min(maxX, h.x + h.vx));

    state.env.boxes.forEach((box) => {
      const overlapY = h.y > box.y && h.y - 48 < box.y + box.h;
      if (overlapY && Math.abs(h.x - (box.x + box.w / 2)) < (box.w / 2 + 18)) {
        if (h.vx > 0 && h.x < box.x + box.w / 2) {
          box.x = Math.min(maxX - 50, box.x + h.vx * 0.85);
          h.x = box.x - 18;
        } else if (h.vx < 0 && h.x > box.x + box.w / 2) {
          box.x = Math.max(minX + 10, box.x + h.vx * 0.85);
          h.x = box.x + box.w + 18;
        }
      }
    });

    const lg = state.env.laserGate;
    if (lg.active && Math.abs(h.x - lg.x) < 16 && h.y > lg.yTop && h.y <= GROUND_Y) {
      if (h.action !== "crawl" && !downHeld) {
        h.x -= h.facing * 22;
        h.vx = -h.facing * 3;
        spawnPopup(lg.x, lg.yTop + 30, "LASER! CRAWL WITH [S + D]", "#f43f5e");
      }
    }

    if (!h.onLadder) {
      const prevY = h.y;
      h.vy += 0.56 * spd;
      h.y += h.vy * spd;
      h.onGround = false;

      // Solid collision across all 3 pieces (with +12px edge forgiveness)
      state.env.platforms.forEach((plat) => {
        if (h.vy >= 0 && prevY <= plat.y + 8 && h.y >= plat.y && h.x >= plat.x - 12 && h.x <= plat.x + plat.w + 12) {
          h.y = plat.y;
          h.vy = 0;
          h.onGround = true;
        }
      });

      state.env.boxes.forEach((box) => {
        if (h.vy >= 0 && prevY <= box.y + 6 && h.y >= box.y && h.x >= box.x - 10 && h.x <= box.x + box.w + 10) {
          h.y = box.y;
          h.vy = 0;
          h.onGround = true;
        }
      });

      const hasFloor = state.env.floorStyle !== "none";
      if (hasFloor && h.y >= GROUND_Y) {
        h.y = GROUND_Y;
        h.vy = 0;
        h.onGround = true;
      } else if (!hasFloor && h.y >= 480) {
        h.y = 480;
        h.vy = 0;
        h.onGround = true;
      }

      state.env.springs.forEach((sp) => {
        if (sp.active && Math.abs(h.x - sp.x) < 28 && Math.abs(h.y - sp.y) < 16 && h.vy >= 0) {
          h.vy = -(sp.type === "coil" ? 15.8 : 14.2);
          h.onGround = false;
          h.action = "jump";
          sp.compress = 16;
          SFX.spring();
          spawnPopup(sp.x, sp.y - 45, sp.type === "coil" ? "COIL SUPER BOUNCE!" : "MUSHROOM BOUNCE!", "#34d399");
        }
        if (sp.compress > 0) sp.compress--;
      });
    }

    if (h.actionTimer > 0) h.actionTimer--;
    h.animTick += spd;
    const frameInterval = h.action === "run" ? 5 : (h.action === "walk" ? 8 : (h.action === "crawl" ? 10 : 8));
    if (h.animTick >= frameInterval) {
      h.animTick = 0;
      h.animFrame = (h.animFrame + 1) % 4;
    }
    if (h.speechTimer > 0) h.speechTimer--;
  }

  // Companion Pup String Full Character AI (walk, run, jump, follow, attack, sniff, dance)
  if (state.companion.active) {
    const c = state.companion;
    c.animTick += spd;
    if (c.animTick >= 7) {
      c.animTick = 0;
      c.animFrame = (c.animFrame + 1) % 4;
    }
    if (c.barkRingTimer > 0) c.barkRingTimer--;

    if (c.mode === "walk" || c.mode === "run") {
      const mult = c.mode === "run" ? 3.4 : 1.8;
      c.x += c.facing * mult * spd;
      if (c.x > 1060) c.facing = -1;
      if (c.x < 180) c.facing = 1;
      c.y = GROUND_Y;
    } else if (c.mode === "jump") {
      if (c.y >= GROUND_Y) c.vy = -9.5;
      c.vy += 0.48 * spd;
      c.y = Math.min(GROUND_Y, c.y + c.vy * spd);
      c.x += c.facing * 2.1 * spd;
      if (c.x > 1060) c.facing = -1;
      if (c.x < 180) c.facing = 1;
    } else if (c.mode === "attack") {
      c.y = h.spawned ? h.y : GROUND_Y;
      if (c.barkRingTimer === 0 && Math.random() < 0.04) {
        c.barkRingTimer = 30;
        state.monsters.forEach((m) => {
          if (m.active && Math.abs(m.x - c.x) < 160) {
            m.hp = Math.max(0, m.hp - 15);
            m.hitFlash = 10;
            spawnPopup(m.x, m.y - 45, "-15 WOOF!", "#fde047");
            if (m.hp <= 0) {
              m.active = false;
              state.gold += m.type === "boss" ? 500 : 40;
              SFX.coin();
              spawnPopup(m.x, m.y - 70, m.type === "boss" ? "BUG KING DEFEATED! +500G!" : "DEFEATED! +40G", "#10b981");
              setTimeout(() => { m.hp = m.maxHp; m.active = true; }, 5000);
            }
          }
        });
      }
    } else if (c.mode === "dance" || c.mode === "sniff") {
      c.y = h.spawned ? h.y : GROUND_Y;
    } else if (h.spawned) {
      // follow mode
      const targetX = h.x - h.facing * 54;
      const dx = targetX - c.x;
      if (Math.abs(dx) > 6) {
        c.x += Math.sign(dx) * Math.min(Math.abs(dx) * 0.12, 4.2 * spd);
        c.facing = Math.sign(dx) || 1;
      }
      c.y = h.y;
    }
  }

  // Monsters & Agile Ladder-Climbing Corrupted Bug King Boss AI!
  state.monsters.forEach((m) => {
    if (!m.active) return;
    if (m.hitFlash > 0) m.hitFlash--;

    if (m.type === "boss") {
      m.aiTimer += spd;
      if (m.aoeWaveTimer > 0) m.aoeWaveTimer--;
      if (m.clawStrikeTimer > 0) m.clawStrikeTimer--;

      // Keep Bug King strictly within safe reachable arena bounds (220..1020) so he NEVER gets stuck at edges!
      const safeMinX = 220;
      const safeMaxX = 1020;

      if (m.aiState === "patrol") {
        // Chase toward Hero Kai or patrol
        if (h.spawned && Math.abs(h.x - m.x) > 60) {
          m.vx = Math.sign(h.x - m.x) * 1.65;
        }
        m.x = Math.max(safeMinX, Math.min(safeMaxX, m.x + m.vx * spd));
        if (m.x <= safeMinX + 5 || m.x >= safeMaxX - 5) m.vx *= -1;

        // Pincer Claw Strike when close to Hero Kai!
        if (h.spawned && Math.abs(h.x - m.x) < 115 && Math.abs(h.y - m.y) < 70 && m.clawStrikeTimer === 0) {
          m.clawStrikeTimer = 38;
          spawnPopup(m.x, m.y - 95, "BUG KING PINCER CLAW!", "#f43f5e");
          if (v.hpUnlocked) {
            const clawDmg = h.shield === "sun_aegis" ? 8 : 16;
            v.hp = Math.max(10, v.hp - clawDmg);
            spawnPopup(h.x, h.y - 65, `-${clawDmg} CLAW STRIKE!`, "#f43f5e");
          }
        }

        // Agile Ladder Climbing: Every ~180 ticks, Bug King climbs a ladder to the sky ledge!
        if (m.aiTimer > 180 && state.env.ladders.length > 0) {
          const targetLad = state.env.ladders[Math.floor(Math.random() * state.env.ladders.length)];
          m.targetLadder = targetLad;
          m.aiState = "climb_ladder";
          m.aiTimer = 0;
          spawnPopup(m.x, m.y - 100, "BUG KING CLIMBS TO SKY LEDGE!", "#a855f7");
        }
      } else if (m.aiState === "climb_ladder") {
        const lad = m.targetLadder || state.env.ladders[0];
        if (lad) {
          const dx = lad.x - m.x;
          if (Math.abs(dx) > 8) {
            m.x += Math.sign(dx) * 3.2 * spd;
          } else {
            m.x = lad.x;
            m.y -= 3.0 * spd;
            if (m.y <= lad.yTop) {
              m.y = lad.yTop;
              m.aiState = "sky_ledge";
              m.aiTimer = 0;
              // Cast Full-Screen AoE Shockwave Storm from the sky ledge!
              m.aoeWaveTimer = 65;
              spawnPopup(m.x, m.y - 90, "BUG KING FULL-SCREEN AOE STORM!", "#c084fc");
              if (h.spawned && v.hpUnlocked) {
                const aoeDmg = h.shield === "sun_aegis" ? 6 : 12;
                v.hp = Math.max(10, v.hp - aoeDmg);
                spawnPopup(h.x, h.y - 75, `-${aoeDmg} BOSS AOE!`, "#c084fc");
              }
            }
          }
        } else {
          m.aiState = "patrol";
        }
      } else if (m.aiState === "sky_ledge") {
        const lad = m.targetLadder || state.env.ladders[0];
        const ledgeMinX = lad ? Math.max(safeMinX, lad.x - 90) : safeMinX;
        const ledgeMaxX = lad ? Math.min(safeMaxX, lad.x + 110) : safeMaxX;
        m.x += m.vx * spd;
        if (m.x <= ledgeMinX) {
          m.x = ledgeMinX;
          m.vx = Math.abs(m.vx) || 1.35;
        } else if (m.x >= ledgeMaxX) {
          m.x = ledgeMaxX;
          m.vx = -(Math.abs(m.vx) || 1.35);
        }
        if (m.aiTimer > 130) {
          // Leap back down to the main floor with a slam!
          m.aiState = "patrol";
          m.aiTimer = 0;
          m.vy = 4.5;
        }
      }

      if (m.aiState === "patrol" && m.y < GROUND_Y) {
        m.vy += 0.55 * spd;
        m.y = Math.min(GROUND_Y, m.y + m.vy * spd);
        if (m.y >= GROUND_Y) {
          m.vy = 0;
          m.aoeWaveTimer = 40;
          spawnPopup(m.x, m.y - 85, "SHOCKWAVE SLAM!", "#a855f7");
        }
      }
    } else if (m.type === "mushroom" || m.type === "slime" || m.type === "beetle") {
      m.x += m.vx * spd;
      if (m.x < m.minX || m.x > m.maxX) m.vx *= -1;
      m.hopTick += spd;
      if (m.type !== "beetle" && m.hopTick > 55 && m.y >= GROUND_Y) {
        m.vy = -6.5;
        m.hopTick = 0;
      }
      m.vy += 0.45 * spd;
      m.y = Math.min(GROUND_Y, m.y + m.vy * spd);
      if (m.y >= GROUND_Y) m.vy = 0;
    } else if (m.type === "bat" || m.type === "imp") {
      m.x += m.vx * spd;
      if (m.x < m.minX || m.x > m.maxX) m.vx *= -1;
      m.phase += 0.08 * spd;
      m.y = m.baseY + Math.sin(m.phase) * 26;
    }

    if (h.spawned && v.hpUnlocked && Math.abs(h.x - m.x) < 32 && Math.abs(h.y - m.y) < 42 && h.action !== "attack") {
      if (Math.random() < 0.03) {
        const dmg = h.shield === "sun_aegis" ? 4 : 8;
        v.hp = Math.max(10, v.hp - dmg);
        spawnPopup(h.x, h.y - 60, `-${dmg} HP`, "#f43f5e");
      }
    }
  });

  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const p = state.projectiles[i];
    p.x += p.vx * spd;
    p.life--;
    let hit = false;
    state.monsters.forEach((m) => {
      if (!m.active || hit) return;
      if (Math.abs(p.x - m.x) < 42 && Math.abs(p.y - (m.y - 28)) < 52) {
        hit = true;
        m.hp = Math.max(0, m.hp - p.dmg);
        m.hitFlash = 12;
        spawnPopup(m.x, m.y - 55, `-${p.dmg} ${String(p.element || "SPELL").toUpperCase()}!`, "#38bdf8");
        if (m.hp <= 0) {
          m.active = false;
          state.gold += m.type === "boss" ? 500 : 40;
          SFX.coin();
          spawnPopup(m.x, m.y - 70, m.type === "boss" ? "BUG KING DEFEATED! +500G!" : "DEFEATED! +40G", "#10b981");
          setTimeout(() => { m.hp = m.maxHp; m.active = true; }, 4500);
        }
      }
    });
    if (hit || p.life <= 0 || p.x < 0 || p.x > 1280) state.projectiles.splice(i, 1);
  }

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.x += pt.vx; pt.y += pt.vy; pt.life--;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }
  for (let i = state.popups.length - 1; i >= 0; i--) {
    const pop = state.popups[i];
    pop.y -= 0.7; pop.life--;
    if (pop.life <= 0) state.popups.splice(i, 1);
  }

  if (syncVitalBarsDOM) syncVitalBarsDOM();
}
