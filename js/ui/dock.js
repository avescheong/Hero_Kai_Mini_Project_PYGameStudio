/* ============================================================================
   js/ui/dock.js — Bottom Coding Dock, 25% Mission Card Sidebar & Choice Chips
   ============================================================================ */
import { state, teacherSession, isPhase5Completed } from "../engine/state.js";
import { STUDIO_MODULES, WORLD_TITLES, MASTER_CURRICULUM } from "../modules/registry.js";
import { SHOP_ITEMS, formatGearName } from "../config/catalog.js";
import { executePythonCommand } from "../engine/parser.js";

export function escapeHtml(str) {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function getActiveStepObj() {
  const mod = STUDIO_MODULES[state.currentModIdx];
  return mod.steps[state.currentStepIdx];
}

export function syncVitalBarsDOM() {
  const v = state.vitals;
  const hpSlot = document.getElementById("hpSlot");
  const mpSlot = document.getElementById("mpSlot");
  const stamSlot = document.getElementById("staminaSlot");

  if (v.hpUnlocked) {
    hpSlot.className = "vital-slot unlocked";
    document.getElementById("hpFill").style.width = `${Math.max(0, Math.min(100, (v.hp / v.maxHp) * 100))}%`;
    document.getElementById("hpText").textContent = `${Math.round(v.hp)}/${v.maxHp}`;
  } else {
    hpSlot.className = "vital-slot locked";
    document.getElementById("hpFill").style.width = "0%";
    document.getElementById("hpText").textContent = "LOCKED";
  }

  if (v.mpUnlocked) {
    mpSlot.className = "vital-slot unlocked";
    document.getElementById("mpFill").style.width = `${Math.max(0, Math.min(100, (v.mp / v.maxMp) * 100))}%`;
    document.getElementById("mpText").textContent = `${Math.round(v.mp)}/${v.maxMp}`;
  } else {
    mpSlot.className = "vital-slot locked";
    document.getElementById("mpFill").style.width = "0%";
    document.getElementById("mpText").textContent = "LOCKED";
  }

  if (v.staminaUnlocked) {
    stamSlot.className = "vital-slot unlocked";
    document.getElementById("staminaFill").style.width = `${Math.max(0, Math.min(100, (v.stamina / v.maxStamina) * 100))}%`;
    document.getElementById("staminaText").textContent = `${Math.round(v.stamina)}/${v.maxStamina}`;
  } else {
    stamSlot.className = "vital-slot locked";
    document.getElementById("staminaFill").style.width = "0%";
    document.getElementById("staminaText").textContent = "LOCKED";
  }

  document.getElementById("hudArmorLabel").textContent = state.hero.spawned ? formatGearName(state.hero.armor) : "Not Spawned";
  document.getElementById("hudWeaponLabel").textContent = formatGearName(state.hero.weapon);
  document.getElementById("hudGoldLabel").textContent = `${state.gold}g`;
  const gridBtn = document.getElementById("toggleGridBtn");
  if (gridBtn) gridBtn.textContent = state.grid.visible ? "⌗ Grid: ON" : "⌗ Grid: OFF";
}

export function syncArcadePadDOM() {
  const map = {
    a: state.controls.a,
    d: state.controls.d,
    w: state.controls.w,
    s: state.controls.s,
    space: state.controls.space,
    shift: state.controls.runFront,
    p: state.controls.pAttack,
    e: state.controls.eSpell,
    r: state.controls.rUltimate,
    c: state.controls.cInteract,
    q: state.controls.petKeys,
    f: state.controls.petKeys,
    g: state.controls.petKeys,
    h: state.controls.petKeys,
    j: state.controls.petKeys,
    k: state.controls.petKeys
  };
  const petLockTitle = "Locked until all String buttons (Q, F, G, H, J, K) are assigned in Module 11 Step 7/7";
  const lockMeta = {
    p: { unlocked: !!state.controls.pAttack, okTitle: "Melee Attack (Key P)", lockTitle: 'Locked until Module 7 Step 3: p = ("attack")' },
    e: { unlocked: !!state.controls.eSpell, okTitle: "Ranged Spell (Key E)", lockTitle: 'Locked until Module 7 Step 5: e = ("fireball")' },
    r: { unlocked: !!state.controls.rUltimate, okTitle: "Ultimate AoE Magic (Key R)", lockTitle: 'Locked until Module 7 Step 8: r = ("ultimate")' },
    c: { unlocked: !!state.controls.cInteract, okTitle: "Collect Treasure & Talk to NPC (Key C)", lockTitle: 'Locked until Module 12 Step 2: c = ("interact")' },
    q: { unlocked: !!state.controls.petKeys, okTitle: "String Follow (Key Q)", lockTitle: petLockTitle },
    f: { unlocked: !!state.controls.petKeys, okTitle: "String Sonic Bark Attack (Key F)", lockTitle: petLockTitle },
    g: { unlocked: !!state.controls.petKeys, okTitle: "String Walk (Key G)", lockTitle: petLockTitle },
    h: { unlocked: !!state.controls.petKeys, okTitle: "String Run (Key H)", lockTitle: petLockTitle },
    j: { unlocked: !!state.controls.petKeys, okTitle: "String Jump (Key J)", lockTitle: petLockTitle },
    k: { unlocked: !!state.controls.petKeys, okTitle: "String Dance (Key K)", lockTitle: petLockTitle }
  };
  document.querySelectorAll("#stageArcadePad .key-cap").forEach((btn) => {
    const k = btn.getAttribute("data-key");
    btn.classList.toggle("wired", !!map[k]);
    if (lockMeta[k]) {
      const meta = lockMeta[k];
      btn.style.opacity = meta.unlocked ? "1" : "0.32";
      btn.style.cursor = meta.unlocked ? "pointer" : "not-allowed";
      btn.title = meta.unlocked ? meta.okTitle : meta.lockTitle;
      btn.disabled = !meta.unlocked;
    }
  });
}

export function syncTeacherLockDOM() {
  const unlocked = !!teacherSession.unlocked;
  const teacherBtn = document.getElementById("teacherAuthBtn");
  const unlockAllBtn = document.getElementById("unlockSandboxBtn");
  const demoBtn = document.getElementById("demoAutoTypeBtn");

  if (teacherBtn) {
    teacherBtn.classList.toggle("unlocked", unlocked);
    teacherBtn.textContent = unlocked ? "🔓 Teacher" : "🔒 Teacher";
    teacherBtn.title = unlocked
      ? "Teacher Mode Unlocked — Click to lock Demo Auto-Type & Unlock All"
      : "Teacher Login to unlock Demo Auto-Type and Unlock All";
  }
  if (unlockAllBtn) {
    unlockAllBtn.disabled = !unlocked;
    unlockAllBtn.classList.toggle("locked", !unlocked);
    unlockAllBtn.textContent = unlocked ? "🔓 Unlock All" : "🔒 Unlock All";
    unlockAllBtn.title = unlocked
      ? "Unlock all controls, vital bars, magic & gear"
      : "Locked — Click Teacher in the top menu to unlock";
  }
  if (demoBtn) {
    demoBtn.disabled = !unlocked;
    demoBtn.classList.toggle("locked", !unlocked);
    demoBtn.textContent = unlocked ? "✨ Demo Auto-Type" : "🔒 Demo Auto-Type";
    demoBtn.title = unlocked
      ? "Auto-type the current Python line"
      : "Locked — Click Teacher in the top menu to unlock";
  }
}

export function renderMissionSidebar() {
  const mod = STUDIO_MODULES[state.currentModIdx];
  const stepObj = getActiveStepObj();
  document.getElementById("missionBadge").textContent = `MISSION ${mod.id} • STEP ${state.currentStepIdx + 1}`;
  document.getElementById("missionPhaseTag").textContent = `${mod.code} • ${mod.title}`;
  document.getElementById("missionTitle").textContent = stepObj.missionTitle || mod.title;
  document.getElementById("missionGoalText").textContent = stepObj.missionGoal || stepObj.explain;
  document.getElementById("missionTutorialBody").innerHTML =
    stepObj.tutorialHtml || `Type <code>${escapeHtml(stepObj.code)}</code> below and press Enter.`;
  document.getElementById("missionKaiQuote").textContent =
    `"${stepObj.kaiQuote || stepObj.explain}"`;
}

export function renderChoiceChips() {
  const bar = document.getElementById("choiceChipsBar");
  const stepObj = getActiveStepObj();
  if (!stepObj.choices || stepObj.choices.length === 0) {
    bar.innerHTML = `<span style="font-size:10px; color:#94a3b8;">Follow the Mission Card on the right and type the exact Python line below:</span>`;
    return;
  }
  bar.innerHTML = `<span style="font-size:10px; color:#fbbf24; font-weight:800;">Click a Choice or Type Your Own:</span>` +
    stepObj.choices.map((c) => `
      <button class="choice-chip ${stepObj.code === c ? "selected" : ""}" data-choice='${escapeHtml(c)}'>${escapeHtml(c)}</button>
    `).join("");

  bar.querySelectorAll(".choice-chip").forEach((btn) => {
    btn.onclick = () => {
      stepObj.code = btn.getAttribute("data-choice");
      document.getElementById("codeLineInput").value = "";
      renderChoiceChips();
      renderStepStrip();
      updateGhostOverlay();
      document.getElementById("codeLineInput").focus();
    };
  });
}

export function updateGhostOverlay() {
  const codeInputEl = document.getElementById("codeLineInput");
  const ghostBackdropEl = document.getElementById("ghostBackdrop");
  const matchPillEl = document.getElementById("matchPercentPill");
  const target = getActiveStepObj().code;
  const typed = codeInputEl.value;
  let html = "";
  let correctCount = 0;

  for (let i = 0; i < target.length; i++) {
    const tChar = target[i];
    if (i < typed.length) {
      const uChar = typed[i];
      if (uChar === tChar) {
        correctCount++;
        html += `<span class="ch-ok">${escapeHtml(tChar)}</span>`;
      } else {
        html += `<span class="ch-err">${escapeHtml(uChar)}</span>`;
      }
    } else if (i === typed.length) {
      html += `<span class="ch-next">${escapeHtml(tChar)}</span>`;
    } else {
      html += `<span class="ch-rem">${escapeHtml(tChar)}</span>`;
    }
  }
  ghostBackdropEl.innerHTML = html;
  const pct = target.length ? Math.min(100, Math.round((correctCount / target.length) * 100)) : 100;
  matchPillEl.textContent = `${pct}% Match`;
  matchPillEl.style.color = pct === 100 ? "#10b981" : "#38bdf8";
}

export function renderModulesList() {
  const moduleListEl = document.getElementById("moduleListContainer");
  const codeInputEl = document.getElementById("codeLineInput");
  moduleListEl.innerHTML = "";

  STUDIO_MODULES.forEach((mod, idx) => {
    const allDone = mod.steps.every((_, sIdx) => state.completedSteps[`${idx}_${sIdx}`]);
    const btn = document.createElement("button");
    btn.className = `mod-pill ${idx === state.currentModIdx ? "active" : ""} ${allDone ? "done" : ""}`;
    btn.innerHTML = `
      <div class="mod-num"><span>${mod.code} (${mod.steps.length} steps)</span><span>${allDone ? "✓" : ""}</span></div>
      <div class="mod-name">${mod.title}</div>
    `;
    btn.onclick = () => {
      state.currentModIdx = idx;
      state.currentStepIdx = 0;
      codeInputEl.value = "";
      syncTypingUI();
      codeInputEl.focus();
    };
    moduleListEl.appendChild(btn);
  });
  document.getElementById("progressCountLabel").textContent = `P${state.currentModIdx + 1} / ${STUDIO_MODULES.length}`;
}

export function renderStepStrip() {
  const stepStripEl = document.getElementById("stepStripContainer");
  const codeInputEl = document.getElementById("codeLineInput");
  const mod = STUDIO_MODULES[state.currentModIdx];
  stepStripEl.style.gridTemplateColumns = `repeat(${Math.min(4, mod.steps.length)}, 1fr)`;
  stepStripEl.innerHTML = "";

  // Show window of up to 4 steps around currentStepIdx so 7-step modules fit cleanly
  let startIdx = Math.max(0, Math.min(state.currentStepIdx - 1, mod.steps.length - 4));
  const endIdx = Math.min(mod.steps.length, startIdx + 4);

  for (let sIdx = startIdx; sIdx < endIdx; sIdx++) {
    const st = mod.steps[sIdx];
    const isDone = !!state.completedSteps[`${state.currentModIdx}_${sIdx}`];
    const card = document.createElement("div");
    card.className = `step-card ${sIdx === state.currentStepIdx ? "active" : ""} ${isDone ? "completed" : ""}`;
    card.innerHTML = `
      <div class="step-top">
        <span>Step ${sIdx + 1}/${mod.steps.length}</span>
        <span>${isDone ? "✅ Wired" : (sIdx === state.currentStepIdx ? "✍️ Type" : "🔒")}</span>
      </div>
      <div class="step-code-preview">${escapeHtml(st.code)}</div>
    `;
    card.onclick = () => {
      state.currentStepIdx = sIdx;
      codeInputEl.value = "";
      syncTypingUI();
      codeInputEl.focus();
    };
    stepStripEl.appendChild(card);
  }
}

export function renderDrawer() {
  const drawerBodyEl = document.getElementById("drawerBodyContent");
  const codeInputEl = document.getElementById("codeLineInput");
  const tab = state.activeDrawerTab;

  if (tab === "shop") {
    drawerBodyEl.innerHTML = `<div class="shop-grid">` + SHOP_ITEMS.map((item) => {
      const isEq = (item.slot === "armor" && state.hero.armor === item.key) ||
                   (item.slot === "weapon" && state.hero.weapon === item.key) ||
                   (item.slot === "shield" && state.hero.shield === item.key) ||
                   (item.slot === "sword_magic" && state.hero.swordElement === item.key) ||
                   (item.slot === "cast_magic" && (state.hero.castElement === item.key || (state.controls.rUltimate && state.hero.aoeElement === item.key)));
      return `
        <div class="shop-card ${isEq ? "equipped" : ""}" data-shop-code='${escapeHtml(item.code)}'>
          <div class="shop-item-title">
            <span>${item.name}</span>
            <span style="color:${isEq ? "#10b981" : "#fbbf24"}; font-size:9.5px;">${isEq ? "EQUIPPED" : item.cat}</span>
          </div>
          <div class="shop-item-code">${escapeHtml(item.code)}</div>
          <div style="font-size:9.5px; color:#94a3b8;">${item.desc}</div>
        </div>
      `;
    }).join("") + `</div>`;

    drawerBodyEl.querySelectorAll(".shop-card").forEach((card) => {
      card.onclick = () => {
        const code = card.getAttribute("data-shop-code");
        codeInputEl.value = code;
        updateGhostOverlay();
        executePythonCommand(code, true, { syncTypingUI, syncVitalBarsDOM, syncArcadePadDOM });
      };
    });
  } else if (tab === "keys") {
    const rows = [
      { key: "A / Left", code: 'a = ("left")', wired: state.controls.a, note: "Walk West" },
      { key: "D / Right", code: 'd = ("right")', wired: state.controls.d, note: "Walk East" },
      { key: "W (Ladder)", code: 'w = ("up")', wired: state.controls.w, note: "Climbs Ladders ONLY" },
      { key: "S / Crouch", code: 's = ("down")', wired: state.controls.s, note: "Crouch / Descend" },
      { key: "Space", code: 'space = ("jump")', wired: state.controls.space, note: "Jump Vertical" },
      { key: "D + Space", code: 'd + space = ("jump_front")', wired: state.controls.jumpFront, note: "Forward Leap" },
      { key: "S + D", code: 's + d = ("crawl_front")', wired: state.controls.crawlFront, note: "Belly Crawl Under Laser" },
      { key: "Shift + D", code: 'shift + d = ("run_front")', wired: state.controls.runFront, note: "Sprint (Spends Stamina)" },
      { key: "P (Attack)", code: 'p = ("attack")', wired: state.controls.pAttack, note: "Melee Weapon Slash" },
      { key: "E (Spell)", code: 'e = ("fireball")', wired: state.controls.eSpell, note: "Ranged Spell (15 MP)" },
      { key: "R (Ult AoE)", code: 'r = ("ultimate")', wired: state.controls.rUltimate, note: "Thunder / Starlight Rain (20 MP)" },
      { key: "C (Interact)", code: 'c = ("interact")', wired: state.controls.cInteract, note: "Loot Chests & Talk to NPC" },
      { key: "Q / F / G / H / J / K", code: 'pet_keys = ("q, f, g, h, j, k")', wired: state.controls.petKeys, note: "String Follow/Attack/Walk/Run/Jump/Dance" }
    ];
    drawerBodyEl.innerHTML = `<div style="display:flex; flex-direction:column; gap:4px;">` + rows.map((r) => `
      <div style="display:flex; justify-content:space-between; align-items:center; background:#182240; padding:4px 8px; border-radius:6px; font-size:10.5px;">
        <span style="font-weight:800; color:#fff;">${r.key}</span>
        <code style="color:#38bdf8; font-family:var(--font-mono);">${escapeHtml(r.code)}</code>
        <span style="color:${r.wired ? "#10b981" : "#94a3b8"}; font-weight:800;">${r.wired ? "✓ WIRED" : r.note}</span>
      </div>
    `).join("") + `</div>`;
  } else if (tab === "tools") {
    const tools = [
      { name: "Batch Wall (P7, P6, P5)", code: 'walls = ("stone", "P7, P6, P5")', desc: "Builds 3 stone wall blocks in one go" },
      { name: "Maple Tree (Row 7)", code: 'tree = ("maple", "C7")', desc: "Plants Crimson Maple on Row 7" },
      { name: "Coconut Palm (Row 7)", code: 'tree = ("palm", "H7")', desc: "Plants Tropical Palm on Row 7" },
      { name: "Wooden Ladder (D4)", code: 'tool = ("ladder", "D4")', desc: "Connected wooden rail ladder" },
      { name: "Knotted Rope Ladder (L3)", code: 'tool = ("rope_ladder", "L3")', desc: "Hanging hemp rope ladder" },
      { name: "Coil Spring (F6)", code: 'tool = ("spring", "F6")', desc: "Tall at rest, compresses on jump!" }
    ];
    drawerBodyEl.innerHTML = `<div class="shop-grid">` + tools.map((t) => `
      <div class="shop-card" data-tool-code='${escapeHtml(t.code)}'>
        <div class="shop-item-title"><span>${t.name}</span></div>
        <div class="shop-item-code">${escapeHtml(t.code)}</div>
        <div style="font-size:9.5px; color:#94a3b8;">${t.desc}</div>
      </div>
    `).join("") + `</div>`;
    drawerBodyEl.querySelectorAll(".shop-card").forEach((c) => {
      c.onclick = () => {
        const code = c.getAttribute("data-tool-code");
        codeInputEl.value = code;
        updateGhostOverlay();
        executePythonCommand(code, true, { syncTypingUI, syncVitalBarsDOM, syncArcadePadDOM });
      };
    });
  } else if (tab === "stats") {
    const v = state.vitals;
    drawerBodyEl.innerHTML = `
      <div style="font-family:var(--font-mono); font-size:11px; line-height:1.6; background:#070b17; padding:8px; border-radius:8px; border:1px solid rgba(56,189,248,0.25);">
        <div style="color:#fbbf24; font-weight:800;"># String's Live Python Memory Inspector</div>
        <div>walls_count = <span style="color:#38bdf8;">${state.env.wallBlocks.length} blocks</span> | trees_row7 = <span style="color:#34d399;">${state.env.trees.length} trees</span></div>
        <div>hp_bar = <span style="color:#fb7185;">${v.hpUnlocked ? `${Math.round(v.hp)} / ${v.maxHp} (int)` : "LOCKED (Type hp = 100)"}</span></div>
        <div>mp_bar = <span style="color:#38bdf8;">${v.mpUnlocked ? `${Math.round(v.mp)} / ${v.maxMp} (int)` : "LOCKED (Type mp = 80)"}</span></div>
        <div>stamina_bar = <span style="color:#34d399;">${v.staminaUnlocked ? `${Math.round(v.stamina)} / ${v.maxStamina} (float)` : "LOCKED (Type stamina = 100)"}</span></div>
        <div>hero_armor = <span style="color:#a7f3d0;">"${state.hero.armor}"</span> | weapon = <span style="color:#a7f3d0;">"${state.hero.weapon}"</span></div>
      </div>
    `;
  }
}

export function syncTypingUI() {
  const mod = STUDIO_MODULES[state.currentModIdx];
  const stepObj = getActiveStepObj();
  document.getElementById("stepPromptLabel").textContent = `STEP ${state.currentStepIdx + 1} TYPE-GUIDE — TYPE THIS EXACT PYTHON LINE:`;
  document.getElementById("stepExplainText").innerHTML = `💡 <strong>What happens:</strong> ${stepObj.explain}`;
  renderMissionSidebar();
  renderModulesList();
  renderStepStrip();
  renderChoiceChips();
  updateGhostOverlay();
  renderDrawer();
  syncVitalBarsDOM();
  syncArcadePadDOM();
  syncTeacherLockDOM();
}

export function renderCurriculumModal() {
  const modal120El = document.getElementById("curriculum120Modal");
  const worldTabsBarEl = document.getElementById("worldTabsBar");
  const modal120GridEl = document.getElementById("modal120Grid");
  const codeInputEl = document.getElementById("codeLineInput");

  worldTabsBarEl.innerHTML = "";
  WORLD_TITLES.forEach((wt, wIdx) => {
    const b = document.createElement("button");
    b.className = `world-tab-btn ${wIdx === state.selectedWorldTab ? "active" : ""}`;
    b.textContent = wt;
    b.onclick = () => {
      state.selectedWorldTab = wIdx;
      renderCurriculumModal();
    };
    worldTabsBarEl.appendChild(b);
  });

  const filtered = MASTER_CURRICULUM.filter((item) => item.w === state.selectedWorldTab);
  modal120GridEl.innerHTML = filtered.map((item) => `
    <div class="curr-card" data-mod-num="${item.m}">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span style="font-family:var(--font-mono); font-size:11px; font-weight:800; color:#fbbf24;">Module ${String(item.m).padStart(3, "0")}</span>
        <span style="font-size:10px; color:#38bdf8; font-weight:700;">Load Steps →</span>
      </div>
      <div style="font-size:13px; font-weight:800; color:#fff;">${escapeHtml(item.title)}</div>
      <div class="curr-code-list">${item.steps.map((s) => escapeHtml(s)).join("<br>")}</div>
    </div>
  `).join("");

  modal120GridEl.querySelectorAll(".curr-card").forEach((card) => {
    card.onclick = () => {
      const mNum = parseInt(card.getAttribute("data-mod-num"), 10);
      const found = MASTER_CURRICULUM.find((x) => x.m === mNum);
      if (found) {
        const targetIdx = Math.min(STUDIO_MODULES.length - 1, found.w);
        STUDIO_MODULES[targetIdx].title = `M${found.m}: ${found.title}`;
        STUDIO_MODULES[targetIdx].steps = found.steps.map((c) => ({
          code: c,
          explain: `From Module ${found.m} (${found.title}): wires ${c} into the live engine.`,
          playPrompt: `PLAYTEST MODULE ${found.m}: ${c} is now active on stage!`,
          missionTitle: `Module ${found.m}: ${found.title}`,
          missionGoal: `Type ${c} to wire this rule into your live Pythonia stage.`,
          tutorialHtml: `Python assignment: <code>${escapeHtml(c)}</code>`,
          kaiQuote: `Let's wire ${c} and test it out on the stage!`
        }));
        state.currentModIdx = targetIdx;
        state.currentStepIdx = 0;
        codeInputEl.value = "";
        modal120El.classList.remove("open");
        syncTypingUI();
        codeInputEl.focus();
      }
    };
  });
}
