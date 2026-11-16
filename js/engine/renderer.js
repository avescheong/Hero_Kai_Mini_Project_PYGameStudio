/* ============================================================================
   js/engine/renderer.js — v7.0 Unified Renderer
   - Sealed Canonical Sprites (kai_hoodie, kai_adventurer, kai_combat_gear)
   - Matched climbing scale (74x78) with Sage-Green Row 0
   - Fixed moss_cloak locomotion using sealed kai_adventurer_locomotion_4x4
   - Proper jump/crawl priority & smooth Module 10 continuous weapon showcase
   - Animated Sunburst Aegis Shield from catalog_armor_weapons.webp (Row 1, Col 2)
   - Exact 3-piece Sky Ledge rendering (3 x 80px = 240px)
   - Elemental Sword Swings & Magic Casting / Starlight Rain AoE
   - Full String Character Rig & Agile Bug King Boss animations
   ============================================================================ */
import { state } from "./state.js";
import { LOADED_IMAGES } from "../config/assets.js";
import { GROUND_Y } from "./physics.js";

const COLS = "ABCDEFGHIJKLMNOP";

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawSpriteCell(ctx, img, row, col, dx, dy, dw, dh, flipX = false) {
  if (!img || !img.complete || img.naturalWidth === 0) return false;
  const cw = img.naturalWidth / 4;
  const ch = img.naturalHeight / 4;
  const padX = cw * 0.04;
  const padY = ch * 0.04;
  ctx.save();
  if (flipX) {
    ctx.translate(dx + dw / 2, dy + dh / 2);
    ctx.scale(-1, 1);
    ctx.drawImage(img, col * cw + padX, row * ch + padY, cw - padX * 2, ch - padY * 2, -dw / 2, -dh / 2, dw, dh);
  } else {
    ctx.drawImage(img, col * cw + padX, row * ch + padY, cw - padX * 2, ch - padY * 2, dx, dy, dw, dh);
  }
  ctx.restore();
  return true;
}

function drawFullWidthRowStrip(ctx, img, row, dx, dy, dw, dh) {
  if (!img || !img.complete || img.naturalWidth === 0) return false;
  const rh = img.naturalHeight / 4;
  const padY = rh * 0.015;
  ctx.drawImage(img, 0, row * rh + padY, img.naturalWidth, rh - padY * 2, dx, dy, dw, dh);
  return true;
}

function renderBlueprintGrid(ctx, canvas) {
  if (!state.grid.visible) return;
  ctx.save();

  for (let c = 0; c < 16; c++) {
    for (let r = 0; r < 8; r++) {
      const cx = c * 80;
      const cy = r * 64;
      if (r === 5) {
        ctx.fillStyle = "rgba(16, 185, 129, 0.06)";
        ctx.fillRect(cx, cy, 80, 64);
      } else if (r === 6) {
        ctx.fillStyle = "rgba(251, 191, 36, 0.08)";
        ctx.fillRect(cx, cy, 80, 64);
      }
      ctx.fillStyle = "rgba(148, 163, 184, 0.42)";
      ctx.font = "bold 10px JetBrains Mono, monospace";
      ctx.fillText(`${COLS[c]}${r + 1}`, cx + 6, cy + 56);
    }
  }

  for (let c = 0; c <= 16; c++) {
    const x = c * 80;
    ctx.strokeStyle = c % 4 === 0 ? "rgba(56, 189, 248, 0.65)" : "rgba(56, 189, 248, 0.36)";
    ctx.lineWidth = c % 4 === 0 ? 1.8 : 1.1;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();

    if (c < 16) {
      ctx.fillStyle = "rgba(11, 16, 33, 0.85)";
      ctx.fillRect(x + 26, 2, 28, 16);
      ctx.fillStyle = "#38bdf8";
      ctx.font = "900 11px JetBrains Mono, monospace";
      ctx.fillText(COLS[c], x + 36, 14);
    }
  }

  for (let r = 0; r <= 8; r++) {
    const y = r * 64;
    ctx.strokeStyle = r === 6 || r === 7 ? "rgba(251, 191, 36, 0.75)" : "rgba(56, 189, 248, 0.36)";
    ctx.lineWidth = r === 6 || r === 7 ? 2.0 : 1.1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();

    if (r < 8) {
      ctx.fillStyle = "rgba(11, 16, 33, 0.85)";
      ctx.fillRect(2, y + 22, 42, 18);
      ctx.fillStyle = r === 5 ? "#6ee7b7" : (r === 6 ? "#fde68a" : "#38bdf8");
      ctx.font = "900 10.5px JetBrains Mono, monospace";
      ctx.fillText(`Row ${r + 1}`, 5, y + 35);
    }
  }

  if (state.grid.hoverCol !== null && state.grid.hoverRow !== null) {
    const hx = state.grid.hoverCol * 80;
    const hy = state.grid.hoverRow * 64;
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(hx + 2, hy + 2, 76, 60);
    ctx.fillStyle = "rgba(251, 191, 36, 0.16)";
    ctx.fillRect(hx + 2, hy + 2, 76, 60);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 13px JetBrains Mono, monospace";
    ctx.fillText(`${COLS[state.grid.hoverCol]}${state.grid.hoverRow + 1}`, hx + 26, hy + 36);
  }
  ctx.restore();
}

function renderAnimatedSunAegis(ctx, h) {
  if (h.shield !== "sun_aegis") return;
  const t = Date.now() * 0.004;
  const sx = h.x + h.facing * 20;
  const sy = h.y - 40 + Math.sin(t * 1.6) * 2.5;
  const pulse = 1 + Math.sin(t * 2.4) * 0.08;

  ctx.save();
  ctx.translate(sx, sy);

  // Rotating golden sunburst aura rays
  ctx.save();
  ctx.rotate(t);
  ctx.strokeStyle = "rgba(251, 191, 36, 0.78)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * 14 * pulse, Math.sin(ang) * 14 * pulse);
    ctx.lineTo(Math.cos(ang) * 23 * pulse, Math.sin(ang) * 23 * pulse);
    ctx.stroke();
  }
  ctx.restore();

  // Draw the Sunburst Aegis Shield pixel-art icon from catalogGear (Row 1, Col 2)
  if (!drawSpriteCell(ctx, LOADED_IMAGES.catalogGear, 1, 2, -16, -16, 32, 32)) {
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function renderHeroKai(ctx) {
  if (!state.hero.spawned) return;
  const h = state.hero;
  let img = LOADED_IMAGES.hoodie;
  let row = 0;
  let col = h.animFrame % 4;
  // Compact draw dimensions matching kai_adventurer_locomotion_4x4.png
  let drawW = 82;
  let drawH = 86;

  const isHoodie = h.armor === "green_hoodie" || h.armor === "blue_hoodie";
  const isMoving = h.action === "walk" || h.action === "run";

  // 1. Ladder Climbing: Uses regenerated v2 sheet with Sage-Green Hoodie on Row 0 and matched compact size!
  if (h.action === "climb" && LOADED_IMAGES.climbAllArmors && LOADED_IMAGES.climbAllArmors.complete) {
    img = LOADED_IMAGES.climbAllArmors;
    if (h.armor === "moss_cloak" || h.armor === "teal_tunic") row = 1;
    else if (h.armor === "steel_plate") row = 2;
    else if (h.armor === "lotus_cape") row = 3;
    else row = 0; // Sage-green starter hoodie!
    drawW = 74;
    drawH = 78;
  }
  // 2. Elemental Magic Casting ([E] Ranged Fire/Ice or [R] Ultimate Thunder/Starlight AoE)
  else if (h.action === "cast" && LOADED_IMAGES.magicElemental && LOADED_IMAGES.magicElemental.complete) {
    img = LOADED_IMAGES.magicElemental;
    if (h.aoeRainTimer > 0) {
      row = h.aoeElement === "thunder" ? 2 : 3;
    } else {
      row = h.castElement === "ice" ? 1 : 0;
    }
    col = h.animFrame % 2; // Cols 0–1 are Kai casting frames; Cols 2–3 are spell burst VFX
    drawW = 92;
    drawH = 92;
  }
  // 3. Elemental Sword Swing ([P] when swordElement !== "none" and wielding Sword in Moss Cloak / Hoodie)
  else if (
    h.action === "attack" &&
    h.swordElement !== "none" &&
    (h.weapon === "none" || h.weapon === "iron_sword") &&
    (h.armor === "moss_cloak" || h.armor === "teal_tunic" || h.armor === "green_hoodie" || h.armor === "blue_hoodie") &&
    LOADED_IMAGES.swordElemental &&
    LOADED_IMAGES.swordElemental.complete
  ) {
    img = LOADED_IMAGES.swordElemental;
    if (h.swordElement === "ice") row = 1;
    else if (h.swordElement === "thunder") row = 2;
    else if (h.swordElement === "starlight") row = 3;
    else row = 0; // fire
    drawW = 104;
    drawH = 96;
  }
  // 4. Jump & Prone Belly-Crawl always work across weapons/showcase!
  else if (h.action === "crawl" || h.action === "jump") {
    img = isHoodie ? LOADED_IMAGES.hoodie : LOADED_IMAGES.adventurer;
    if (h.action === "crawl") {
      row = 3;
      drawW = 92;
      drawH = 68;
    } else {
      row = 2;
    }
  }
  // 5. Twin Wind Blades across ALL 4 Armors (animates continuously when weaponShowcaseLoop is active!)
  else if (h.weapon === "twin_blades" && LOADED_IMAGES.twinBladesAll && LOADED_IMAGES.twinBladesAll.complete) {
    img = LOADED_IMAGES.twinBladesAll;
    if (h.armor === "moss_cloak" || h.armor === "teal_tunic") row = 1;
    else if (h.armor === "steel_plate") row = 2;
    else if (h.armor === "lotus_cape") row = 3;
    else row = 0; // green_hoodie
    if (h.action === "attack") col = 2 + (h.animFrame % 2);
    else if (h.weaponShowcaseLoop) col = Math.floor(Date.now() / 170) % 4;
    else col = isMoving ? h.animFrame % 2 : 0;
    drawW = 92;
    drawH = 88;
  }
  // 6. Rune Forge Hammer across Armors (animates continuously in showcase loop!)
  else if (h.weapon === "forge_hammer") {
    img = LOADED_IMAGES.weapons;
    row = h.armor === "steel_plate" ? 2 : 0;
    if (h.action === "attack") col = 2 + (h.animFrame % 2);
    else if (h.weaponShowcaseLoop) col = Math.floor(Date.now() / 170) % 4;
    else col = isMoving ? h.animFrame % 2 : 0;
    drawW = 92;
    drawH = 90;
  }
  // 7. Dwarven Steel Plate
  else if (h.armor === "steel_plate") {
    img = LOADED_IMAGES.armored;
    if (h.action === "attack") {
      row = 1;
      col = h.animFrame % 4;
    } else if (h.weaponShowcaseLoop) {
      const step8 = Math.floor(Date.now() / 170) % 8;
      row = step8 >= 4 ? 1 : 0;
      col = step8 % 4;
    } else {
      row = 0;
      col = isMoving ? h.animFrame % 4 : 0;
    }
  }
  // 8. Emerald Lotus Cape
  else if (h.armor === "lotus_cape") {
    if (h.action === "attack") {
      img = LOADED_IMAGES.weapons;
      row = 3;
      col = 2 + (h.animFrame % 2);
    } else if (h.weapon === "iron_sword" || h.weaponShowcaseLoop) {
      img = LOADED_IMAGES.weapons;
      row = 3;
      col = h.weaponShowcaseLoop ? Math.floor(Date.now() / 170) % 4 : (isMoving ? h.animFrame % 3 : 0);
    } else {
      img = LOADED_IMAGES.armored;
      row = isMoving ? 3 : 2;
      col = isMoving ? h.animFrame % 4 : 0;
    }
  }
  // 9. Forest Moss Cloak / Adventurer Combat Gear (Fixed! Uses sealed kai_adventurer_locomotion_4x4 & kai_combat_gear_4x4 Row 0/1)
  else if (h.armor === "moss_cloak" || h.armor === "teal_tunic") {
    if (h.action === "attack") {
      img = LOADED_IMAGES.combat;
      row = 1;
      col = h.animFrame % 4;
    } else if (h.weapon === "iron_sword" && h.weaponShowcaseLoop) {
      img = LOADED_IMAGES.combat;
      const step8 = Math.floor(Date.now() / 170) % 8;
      row = step8 >= 4 ? 1 : 0;
      col = step8 % 4;
    } else if (h.weapon === "iron_sword" && isMoving) {
      img = LOADED_IMAGES.weapons;
      row = 1;
      col = h.animFrame % 3;
    } else if (h.weapon === "iron_sword" && h.action === "idle") {
      img = LOADED_IMAGES.combat;
      row = 0;
      col = 0;
    } else {
      img = LOADED_IMAGES.adventurer;
      row = h.action === "run" ? 1 : 0;
      col = isMoving ? h.animFrame % 4 : 0;
    }
  }
  // 10. Sealed Sage-Green Starter Hoodie (kai_hoodie_locomotion_4x4.webp)
  else {
    if (h.action === "attack") {
      img = LOADED_IMAGES.combat;
      row = 1;
      col = h.animFrame % 4;
    } else {
      img = LOADED_IMAGES.hoodie;
      row = h.action === "run" ? 1 : 0;
      col = isMoving ? h.animFrame % 4 : 0;
    }
  }

  ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
  ctx.beginPath();
  ctx.ellipse(h.x, h.y - 2, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  drawSpriteCell(ctx, img, row, col, h.x - drawW / 2, h.y - drawH + 6, drawW, drawH, h.facing < 0);

  if (h.action === "attack" && h.swordElement !== "none" && img !== LOADED_IMAGES.swordElemental) {
    const elemColors = { fire: "#fb923c", ice: "#38bdf8", thunder: "#fde047", starlight: "#c084fc" };
    ctx.save();
    ctx.strokeStyle = elemColors[h.swordElement] || "#38bdf8";
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(h.x + h.facing * 28, h.y - 40, 42, h.facing > 0 ? -0.9 : Math.PI - 0.9, h.facing > 0 ? 0.9 : Math.PI + 0.9);
    ctx.stroke();
    ctx.restore();
  }

  renderAnimatedSunAegis(ctx, h);

  if (h.speechTimer > 0 && h.speechText) {
    ctx.font = "bold 12.5px Inter, sans-serif";
    const text = h.speechText.length > 62 ? h.speechText.slice(0, 62) + "..." : h.speechText;
    const tw = Math.min(420, ctx.measureText(text).width + 22);
    const bx = Math.max(12, Math.min(1280 - tw - 12, h.x - tw / 2));
    const by = Math.max(14, h.y - drawH - 32);
    ctx.fillStyle = "rgba(11, 16, 33, 0.95)";
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2;
    drawRoundedRectPath(ctx, bx, by, tw, 26, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fef3c7";
    ctx.fillText(text, bx + 10, by + 17);
  }
}

export function renderStage(canvas, ctx) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 1. Sky / Empty Void
  if (state.env.skyStyle === "void") {
    ctx.fillStyle = "#050814";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (!state.grid.visible && state.env.floorStyle === "none" && !state.hero.spawned) {
      ctx.fillStyle = "rgba(148, 163, 184, 0.55)";
      ctx.font = "bold 15px JetBrains Mono, monospace";
      ctx.fillText("EMPTY VOID STAGE — Follow Mission 1 Step 1 on the right to turn on your 16×8 Grid!", 260, 250);
    }
  } else {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    if (state.env.skyStyle === "day_blue") {
      skyGrad.addColorStop(0, "#1d4ed8");
      skyGrad.addColorStop(1, "#60a5fa");
    } else if (state.env.skyStyle === "sunset_gold") {
      skyGrad.addColorStop(0, "#4c1d95");
      skyGrad.addColorStop(0.55, "#be185d");
      skyGrad.addColorStop(1, "#f59e0b");
    } else if (state.env.skyStyle === "crystal_cavern") {
      skyGrad.addColorStop(0, "#060b1e");
      skyGrad.addColorStop(1, "#0f294a");
    } else {
      skyGrad.addColorStop(0, "#09122c");
      skyGrad.addColorStop(1, "#1e3a5f");
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  const skyImg = LOADED_IMAGES.skyParallax;
  const mountainImg = LOADED_IMAGES.transparentMountains || LOADED_IMAGES.seamlessHorizons;
  const treesLaddersImg = LOADED_IMAGES.treesLaddersWalls;
  const gridTilesImg = LOADED_IMAGES.gridTiles;
  const envImg = LOADED_IMAGES.env;
  const propsImg = LOADED_IMAGES.props;

  // 2. Celestial & Clouds
  if (state.env.celestial === "golden_sun") {
    drawSpriteCell(ctx, skyImg, 0, 0, 1080, 28, 92, 92);
  } else if (state.env.celestial === "crescent_moon") {
    drawSpriteCell(ctx, skyImg, 2, 0, 1080, 30, 88, 88);
  }

  if (state.env.cloudsOn) {
    drawSpriteCell(ctx, skyImg, 0, 1, 180, 42, 120, 72);
    drawSpriteCell(ctx, skyImg, 0, 2, 540, 34, 125, 75);
    drawSpriteCell(ctx, skyImg, 0, 1, 860, 50, 110, 68);
  }

  // 3. Transparent Full-Width Mountain Horizon (pythonia_transparent_mountains_4x1)
  if (state.env.mountainsOn) {
    let horizonRow = 1;
    const mv = state.env.mountainVariant;
    if (mv === "snow_peaks") horizonRow = 0;
    else if (mv === "twilight_peaks") horizonRow = 1;
    else if (mv === "forest_hills") horizonRow = 2;
    else if (mv === "crystal_crags") horizonRow = 3;
    else if (state.env.skyStyle === "day_blue") horizonRow = 0;
    else if (state.env.skyStyle === "crystal_cavern") horizonRow = 3;
    else horizonRow = 1;
    drawFullWidthRowStrip(ctx, mountainImg, horizonRow, 0, GROUND_Y - 210, canvas.width, 214);
  }

  // 4. Diverse Spot-Free Trees on Row 7
  state.env.trees.forEach((tr) => {
    let tRow = 0;
    let tCol = 0;
    if (tr.species === "maple") { tRow = 0; tCol = 2; }
    else if (tr.species === "palm") { tRow = 1; tCol = 0; }
    else if (tr.species === "lantern") { tRow = 1; tCol = 2; }
    drawSpriteCell(ctx, treesLaddersImg, tRow, tCol, tr.col * 80 - 30, GROUND_Y - 172, 145, 178);
  });

  // 5. Floor Tiles across Row 7
  if (state.env.floorStyle !== "none") {
    const floorColMap = { grass: 0, moss_stone: 1, crystal_tile: 2, forge_brick: 3 };
    const tileCol = floorColMap[state.env.floorStyle] ?? 0;
    for (let gx = 0; gx < canvas.width; gx += 64) {
      if (!drawSpriteCell(ctx, gridTilesImg, 0, tileCol, gx, GROUND_Y - 4, 66, 68)) {
        ctx.fillStyle = "#15803d";
        ctx.fillRect(gx, GROUND_Y, 64, 64);
      }
    }
  }

  // 6. Wall Blocks (A7, A6, A5 and P7, P6, P5)
  state.env.wallBlocks.forEach((wb) => {
    const wx = wb.col * 80 + 8;
    const wy = (wb.row - 1) * 64;
    if (!drawSpriteCell(ctx, treesLaddersImg, 3, 0, wx, wy, 64, 66)) {
      drawSpriteCell(ctx, propsImg, 2, 2, wx, wy, 64, 66);
    }
    ctx.fillStyle = "#fde68a";
    ctx.font = "bold 9.5px JetBrains Mono, monospace";
    ctx.fillText(`${COLS[wb.col]}${wb.row}`, wx + 22, wy + 36);
  });

  // 7. Spawn Flag on Row 6
  if (state.env.spawnFlagCol !== null) {
    const fx = state.env.spawnFlagCol * 80 + 12;
    drawSpriteCell(ctx, gridTilesImg, 3, 1, fx, GROUND_Y - 64, 56, 64);
    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 10px JetBrains Mono, monospace";
    ctx.fillText(`Flag (${COLS[state.env.spawnFlagCol]}6)`, fx - 4, GROUND_Y - 68);
  }

  // 8. Shop Stall, Master Grimsby, Potion Store Shelf & Swirling Portal
  if (state.env.showStall) {
    drawSpriteCell(ctx, envImg, 2, 3, 85, GROUND_Y - 115, 115, 118);
  }
  if (state.env.showForgeProps) {
    drawSpriteCell(ctx, envImg, 2, 0, 215, GROUND_Y - 75, 75, 78);
  }
  if (state.env.showGrimsby) {
    const grimsbyCol = Math.floor(Date.now() / 320) % 4;
    drawSpriteCell(ctx, LOADED_IMAGES.bossNpcs, 1, grimsbyCol, 175, GROUND_Y - 84, 82, 86);
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 10px JetBrains Mono, monospace";
    ctx.fillText("Grimsby [Press C]", 165, GROUND_Y - 88);
  }
  if (state.env.potionStoreOpen) {
    drawSpriteCell(ctx, LOADED_IMAGES.vfxPickups, 2, 1, 95, GROUND_Y - 148, 36, 36);
    drawSpriteCell(ctx, LOADED_IMAGES.vfxPickups, 2, 2, 130, GROUND_Y - 148, 36, 36);
    drawSpriteCell(ctx, LOADED_IMAGES.vfxPickups, 2, 3, 165, GROUND_Y - 148, 36, 36);
  }
  if (state.env.showPortal) {
    const portalCol = Math.floor(Date.now() / 160) % 4;
    drawSpriteCell(ctx, envImg, 3, portalCol, 1135, GROUND_Y - 135, 120, 138);
  }

  // 9. Exact 3-Piece Sky Platforms (3 x 80px = 240px; 4th piece removed!) & Continuous Connected Ladders
  state.env.platforms.forEach((plat) => {
    for (let i = 0; i < 3; i++) {
      drawSpriteCell(ctx, propsImg, 3, 1, plat.x + i * 80, plat.y - 14, 80, 44);
    }
    ctx.fillStyle = "rgba(56, 189, 248, 0.9)";
    ctx.font = "bold 10px Inter, sans-serif";
    ctx.fillText(plat.label, plat.x + 8, plat.y - 8);
  });

  state.env.ladders.forEach((lad) => {
    if (!lad.active) return;
    const ladCol = lad.style === "rope" ? 2 : 0;
    const totalH = lad.yBottom - lad.yTop + 10;
    if (!drawSpriteCell(ctx, treesLaddersImg, 2, ladCol, lad.x - 30, lad.yTop - 6, 60, totalH)) {
      drawSpriteCell(ctx, propsImg, 0, ladCol, lad.x - 28, lad.yTop - 4, 56, totalH);
    }
    ctx.fillStyle = "#fde68a";
    ctx.font = "bold 10px JetBrains Mono, monospace";
    ctx.fillText(lad.style === "rope" ? "[W] Rope Ladder" : "[W] Wood Ladder", lad.x - 42, lad.yTop - 10);
  });

  // 10. Inverted Bouncy Springs, Crates, Laser & Chests
  state.env.springs.forEach((sp) => {
    if (!sp.active) return;
    let col = 1;
    if (sp.type === "mushroom") col = 0;
    else if (sp.compress > 6) col = 2;
    else if (sp.compress > 0) col = 3;
    const bounceOffset = sp.compress > 0 ? 10 : 0;
    drawSpriteCell(ctx, propsImg, 1, col, sp.x - 32, sp.y - 58 + bounceOffset, 64, 62 - bounceOffset);
    ctx.fillStyle = "#6ee7b7";
    ctx.font = "bold 9.5px JetBrains Mono, monospace";
    ctx.fillText(sp.type === "mushroom" ? "Mushroom Spring" : "Coil Spring", sp.x - 34, sp.y + 15);
  });

  state.env.boxes.forEach((box) => {
    const col = box.type === "iron" ? 1 : 0;
    drawSpriteCell(ctx, propsImg, 2, col, box.x - 6, box.y - 8, box.w + 12, box.h + 12);
  });

  if (state.env.laserGate.active) {
    const lg = state.env.laserGate;
    drawSpriteCell(ctx, propsImg, 3, 0, lg.x - 34, lg.yTop - 10, 68, 128);
    ctx.fillStyle = "#fda4af";
    ctx.font = "bold 10px JetBrains Mono, monospace";
    ctx.fillText("Crawl Under [S+D]", lg.x - 45, lg.yTop - 12);
  }

  state.env.chests.forEach((ch) => {
    drawSpriteCell(ctx, propsImg, 3, ch.opened ? 3 : 2, ch.x - 28, ch.y - 10, 56, 56);
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 10px JetBrains Mono, monospace";
    ctx.fillText(ch.opened ? "Opened (+250g)" : "Chest [Press C]", ch.x - 35, ch.y - 14);
  });

  // 11. Full String Companion Rig (string_companion_full_4x4.webp)
  if (state.companion.active) {
    const c = state.companion;
    const pupImg = LOADED_IMAGES.stringFull;
    let sRow = 1;
    let sCol = 2 + (c.animFrame % 2);
    if (c.mode === "walk") { sRow = 0; sCol = c.animFrame % 2; }
    else if (c.mode === "run") { sRow = 0; sCol = 2 + (c.animFrame % 2); }
    else if (c.mode === "jump") { sRow = 1; sCol = c.animFrame % 2; }
    else if (c.mode === "attack") { sRow = 2; sCol = c.animFrame % 2; }
    else if (c.mode === "sniff") { sRow = 2; sCol = 2 + (c.animFrame % 2); }
    else if (c.mode === "dance") { sRow = 3; sCol = c.animFrame % 4; }

    drawSpriteCell(ctx, pupImg, sRow, sCol, c.x - 34, c.y - 62, 68, 66, c.facing < 0);
    if (c.barkRingTimer > 0) {
      const progress = (45 - Math.min(45, c.barkRingTimer)) / 45;
      const radius = 16 + progress * 48;
      ctx.save();
      ctx.strokeStyle = `rgba(250, 204, 21, ${Math.max(0.15, 1 - progress * 0.85)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(c.x + c.facing * 24, c.y - 34, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 10px JetBrains Mono, monospace";
    ctx.fillText(`String (${c.mode})`, c.x - 30, c.y - 66);
  }

  // 12. Expanded Monsters (Mushroom, Bat, Slime, Cave Beetle, Fire Imp & Agile Bug King Boss)
  state.monsters.forEach((m) => {
    if (!m.active) return;
    const col = Math.floor(Date.now() / 150) % 4;
    let useImg = LOADED_IMAGES.monsters;
    let row = 0;
    let drawCol = col;
    if (m.type === "boss") {
      useImg = LOADED_IMAGES.bossNpcs;
      row = 0;
      if (m.clawStrikeTimer > 0) drawCol = 2;
      else if (m.aoeWaveTimer > 0) drawCol = 3;
      else drawCol = col % 2;
    } else if (m.type === "slime") {
      useImg = LOADED_IMAGES.monstersTier2;
      row = 0;
    } else if (m.type === "beetle") {
      useImg = LOADED_IMAGES.monstersTier2;
      row = 1;
    } else if (m.type === "imp") {
      useImg = LOADED_IMAGES.monstersTier2;
      row = 2;
    } else if (m.type === "bat") {
      row = 2;
    }
    const size = m.type === "boss" ? 118 : 76;

    ctx.save();
    if (m.hitFlash > 0) ctx.filter = "brightness(2.2)";
    drawSpriteCell(ctx, useImg, row, drawCol, m.x - size / 2, m.y - size + 6, size, size, m.vx > 0);
    ctx.restore();

    // Boss Pincer Claw Slash & Full-Screen AoE Shockwave VFX!
    if (m.type === "boss") {
      if (m.clawStrikeTimer > 0) {
        ctx.save();
        ctx.strokeStyle = "#f43f5e";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(m.x + Math.sign(m.vx || -1) * 42, m.y - 48, 52, -0.8, 0.9);
        ctx.stroke();
        ctx.restore();
      }
      if (m.aoeWaveTimer > 0) {
        for (let ax = 120; ax < 1180; ax += 210) {
          drawSpriteCell(ctx, LOADED_IMAGES.bossNpcs, 3, 2 + (col % 2), ax, GROUND_Y - 96, 88, 88);
        }
      }
    }

    const bw = m.type === "boss" ? 110 : 62;
    const bx = m.x - bw / 2;
    const by = m.y - size - 10;
    ctx.fillStyle = "rgba(8, 12, 26, 0.88)";
    ctx.fillRect(bx, by, bw, 7);
    ctx.fillStyle = m.type === "boss" ? "#a855f7" : "#f43f5e";
    ctx.fillRect(bx, by, bw * (m.hp / m.maxHp), 7);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 10px JetBrains Mono, monospace";
    ctx.fillText(`${m.name} (${m.hp})`, bx - 6, by - 4);
  });

  // 13. Hero Kai, Elemental Projectiles & Full-Screen Starlight Rain AoE!
  renderHeroKai(ctx);

  if (state.hero.aoeRainTimer > 0 && LOADED_IMAGES.magicElemental && LOADED_IMAGES.magicElemental.complete) {
    const rainRow = state.hero.aoeElement === "thunder" ? 2 : 3;
    const rainCol = 2 + (Math.floor(Date.now() / 110) % 2);
    for (let rx = 80; rx < 1200; rx += 220) {
      drawSpriteCell(ctx, LOADED_IMAGES.magicElemental, rainRow, rainCol, rx, 60, 165, 290);
    }
  }

  state.projectiles.forEach((p) => {
    const elemMap = { fire: 0, ice: 1, thunder: 2, starlight_rain: 3 };
    const eRow = elemMap[p.element] ?? 0;
    const eCol = 2 + (Math.floor(Date.now() / 100) % 2);
    if (!drawSpriteCell(ctx, LOADED_IMAGES.magicElemental, eRow, eCol, p.x - 36, p.y - 36, 72, 72, p.vx < 0)) {
      drawSpriteCell(ctx, LOADED_IMAGES.vfxPickups, 0, eCol % 4, p.x - 22, p.y - 22, 44, 44, p.vx < 0);
    }
  });

  state.particles.forEach((pt) => {
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x, pt.y, 4, 4);
  });

  state.popups.forEach((pop) => {
    ctx.fillStyle = pop.color;
    ctx.font = "900 13px JetBrains Mono, monospace";
    ctx.fillText(pop.text, pop.x - 45, pop.y);
  });

  renderBlueprintGrid(ctx, canvas);
}
