/* ============================================================================
   js/main.js — Application Bootstrap, Grid Hover, Key [F] & Event Wiring (v7.0)
   ============================================================================ */
import { preloadAllAtlases } from "./config/assets.js";
import { initStudioMilestones } from "./modules/studio_milestones.js";
import { initMasterCurriculum } from "./modules/master_curriculum.js";
import { STUDIO_MODULES } from "./modules/registry.js";
import {
  state,
  teacherSession,
  spawnPopup,
  exportProjectJsonFile,
  exportPlayableGameHtml,
  applySnapshot
} from "./engine/state.js";
import { executePythonCommand, triggerPlaytestBanner } from "./engine/parser.js";
import { SFX } from "./engine/sfx.js";
import {
  updatePhysics,
  performMeleeAttackP,
  castFireballSpellE,
  castUltimateAoER,
  interactWithCKey,
  triggerStringActionKey,
  unlockAllControlsAndVitals
} from "./engine/physics.js";
import { renderStage } from "./engine/renderer.js";
import {
  getActiveStepObj,
  updateGhostOverlay,
  syncTypingUI,
  syncVitalBarsDOM,
  syncArcadePadDOM,
  syncTeacherLockDOM,
  renderDrawer,
  renderCurriculumModal
} from "./ui/dock.js";

preloadAllAtlases();
initStudioMilestones();
initMasterCurriculum();

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const codeInputEl = document.getElementById("codeLineInput");
const uiCallbacks = { syncTypingUI, syncVitalBarsDOM, syncArcadePadDOM };

canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  const sx = (e.clientX - rect.left) * (canvas.width / rect.width);
  const sy = (e.clientY - rect.top) * (canvas.height / rect.height);
  const col = Math.max(0, Math.min(15, Math.floor(sx / 80)));
  const row = Math.max(0, Math.min(7, Math.floor(sy / 64)));
  state.grid.hoverCol = col;
  state.grid.hoverRow = row;
  const colChar = "ABCDEFGHIJKLMNOP"[col];
  document.getElementById("hudGridHover").textContent = `${colChar}${row + 1} (X:${Math.round(sx)}, Y:${Math.round(sy)})`;
});

canvas.addEventListener("mouseleave", () => {
  state.grid.hoverCol = null;
  state.grid.hoverRow = null;
});

codeInputEl.addEventListener("input", updateGhostOverlay);
codeInputEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    const val = codeInputEl.value.trim() || getActiveStepObj().code;
    executePythonCommand(val, false, uiCallbacks);
  }
});

document.getElementById("runWireBtn").onclick = () => {
  const val = codeInputEl.value.trim() || getActiveStepObj().code;
  executePythonCommand(val, false, uiCallbacks);
  codeInputEl.focus();
};

function openTeacherModal() {
  const modal = document.getElementById("teacherModal");
  const pwInput = document.getElementById("teacherPasswordInput");
  const errEl = document.getElementById("teacherAuthError");
  if (!modal || !pwInput) return;
  pwInput.value = "";
  if (errEl) errEl.textContent = "";
  modal.classList.add("open");
  setTimeout(() => pwInput.focus(), 40);
}

function closeTeacherModal() {
  const modal = document.getElementById("teacherModal");
  if (modal) modal.classList.remove("open");
}

function submitTeacherPassword() {
  const pwInput = document.getElementById("teacherPasswordInput");
  const errEl = document.getElementById("teacherAuthError");
  const entered = pwInput ? pwInput.value.trim() : "";
  if (entered === "avescheong") {
    teacherSession.unlocked = true;
    closeTeacherModal();
    syncTeacherLockDOM();
    triggerPlaytestBanner("Teacher Mode unlocked! Demo Auto-Type & Unlock All enabled.");
  } else {
    if (errEl) errEl.textContent = "Incorrect teacher password. Please try again.";
    if (pwInput) {
      pwInput.select();
      pwInput.focus();
    }
  }
}

document.getElementById("teacherAuthBtn").onclick = () => {
  if (teacherSession.unlocked) {
    teacherSession.unlocked = false;
    syncTeacherLockDOM();
    triggerPlaytestBanner("Teacher Mode locked. Demo Auto-Type & Unlock All protected.");
  } else {
    openTeacherModal();
  }
};
document.getElementById("closeTeacherModalBtn").onclick = closeTeacherModal;
document.getElementById("cancelTeacherModalBtn").onclick = closeTeacherModal;
document.getElementById("submitTeacherPasswordBtn").onclick = submitTeacherPassword;
document.getElementById("teacherPasswordInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    submitTeacherPassword();
  } else if (e.key === "Escape") {
    closeTeacherModal();
  }
});
document.getElementById("teacherModal").addEventListener("click", (e) => {
  if (e.target.id === "teacherModal") closeTeacherModal();
});

document.getElementById("demoAutoTypeBtn").onclick = () => {
  if (!teacherSession.unlocked) {
    openTeacherModal();
    return;
  }
  const target = getActiveStepObj().code;
  codeInputEl.value = target;
  updateGhostOverlay();
  executePythonCommand(target, false, uiCallbacks);
};

document.getElementById("clearLineBtn").onclick = () => {
  codeInputEl.value = "";
  updateGhostOverlay();
  codeInputEl.focus();
};

document.getElementById("nextStepBtn").onclick = () => {
  const mod = STUDIO_MODULES[state.currentModIdx];
  if (state.currentStepIdx < mod.steps.length - 1) {
    state.currentStepIdx++;
  } else if (state.currentModIdx < STUDIO_MODULES.length - 1) {
    state.currentModIdx++;
    state.currentStepIdx = 0;
  }
  codeInputEl.value = "";
  syncTypingUI();
};

document.getElementById("toggleGridBtn").onclick = () => {
  state.grid.visible = !state.grid.visible;
  syncVitalBarsDOM();
};

document.getElementById("toggleSfxBtn").onclick = () => {
  state.sfxEnabled = !state.sfxEnabled;
  document.getElementById("toggleSfxBtn").textContent = state.sfxEnabled ? "🔊 SFX: ON" : "🔇 SFX: OFF";
};

const importInput = document.getElementById("importJsonInput");
document.getElementById("saveProgressBtn").onclick = () => { exportProjectJsonFile(); };
document.getElementById("loadProgressBtn").onclick = () => { importInput.click(); };
const exportHtmlBtn = document.getElementById("exportHtmlGameBtn");
if (exportHtmlBtn) exportHtmlBtn.onclick = () => { exportPlayableGameHtml(); };
importInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      applySnapshot(JSON.parse(ev.target.result));
      syncTypingUI();
      triggerPlaytestBanner("Loaded .pythonia.json project save!");
    } catch (_) {
      triggerPlaytestBanner("Could not read JSON save file.");
    }
  };
  reader.readAsText(file);
  importInput.value = "";
});

window.addEventListener("keydown", (e) => {
  if (document.activeElement === codeInputEl) return;
  state.keysDown[e.code] = true;

  if (e.code === "Space" && state.controls.space) {
    e.preventDefault();
    if (state.hero.spawned && (state.hero.onGround || state.hero.onLadder)) {
      state.hero.onLadder = false;
      state.hero.vy = -11.5;
      state.hero.onGround = false;
      state.hero.action = "jump";
      SFX.jump();
      if (state.vitals.staminaUnlocked) {
        state.vitals.stamina = Math.max(0, state.vitals.stamina - 6);
      }
    }
  } else if (e.code === "KeyP") {
    e.preventDefault();
    if (!state.controls.pAttack) {
      spawnPopup(state.hero.x || 640, (state.hero.y || 320) - 65, 'LOCKED! Wire Module 7 Step 3: p = ("attack")', "#f43f5e");
      return;
    }
    performMeleeAttackP(syncVitalBarsDOM);
  } else if (e.code === "KeyE") {
    e.preventDefault();
    if (!state.controls.eSpell) {
      spawnPopup(state.hero.x || 640, (state.hero.y || 320) - 65, 'LOCKED! Wire Module 7 Step 5: e = ("fireball")', "#f43f5e");
      return;
    }
    castFireballSpellE(syncVitalBarsDOM);
  } else if (e.code === "KeyR") {
    e.preventDefault();
    if (!state.controls.rUltimate) {
      spawnPopup(state.hero.x || 640, (state.hero.y || 320) - 65, 'LOCKED! Wire Module 7 Step 8: r = ("ultimate")', "#f43f5e");
      return;
    }
    castUltimateAoER(syncVitalBarsDOM);
  } else if (e.code === "KeyQ" || e.code === "KeyF" || e.code === "KeyG" || e.code === "KeyH" || e.code === "KeyJ" || e.code === "KeyK") {
    e.preventDefault();
    if (!state.controls.petKeys) {
      spawnPopup(state.hero.x || 640, (state.hero.y || 320) - 65, "LOCKED! Assign all String keys in Module 11 Step 7/7", "#f43f5e");
      return;
    }
    const petModeMap = { KeyQ: "follow", KeyF: "attack", KeyG: "walk", KeyH: "run", KeyJ: "jump", KeyK: "dance" };
    triggerStringActionKey(petModeMap[e.code], syncVitalBarsDOM);
  } else if (e.code === "KeyC") {
    e.preventDefault();
    if (!state.controls.cInteract) {
      spawnPopup(state.hero.x || 640, (state.hero.y || 320) - 65, 'LOCKED! Wire Module 12 Step 2: c = ("interact")', "#f43f5e");
      return;
    }
    interactWithCKey(syncVitalBarsDOM);
  }
});

window.addEventListener("keyup", (e) => { state.keysDown[e.code] = false; });
canvas.addEventListener("mousedown", () => { codeInputEl.blur(); });

document.querySelectorAll("#stageArcadePad .key-cap").forEach((btn) => {
  const key = btn.getAttribute("data-key");
  const startAct = () => {
    btn.classList.add("pressed");
    if (key === "a") { state.controls.a = true; state.keysDown["KeyA"] = true; }
    if (key === "d") { state.controls.d = true; state.keysDown["KeyD"] = true; }
    if (key === "w") { state.controls.w = true; state.keysDown["KeyW"] = true; }
    if (key === "s") { state.controls.s = true; state.keysDown["KeyS"] = true; }
    if (key === "shift") { state.controls.runFront = true; state.controls.d = true; state.keysDown["ShiftLeft"] = true; state.keysDown["KeyD"] = true; }
    if (key === "space") {
      state.controls.space = true;
      if (state.hero.spawned && (state.hero.onGround || state.hero.onLadder)) {
        state.hero.onLadder = false;
        state.hero.vy = -11.5;
        state.hero.onGround = false;
        state.hero.action = "jump";
        SFX.jump();
      }
    }
    if (key === "p") {
      if (!state.controls.pAttack) {
        btn.classList.remove("pressed");
        spawnPopup(state.hero.x || 640, (state.hero.y || 320) - 65, 'LOCKED! Wire Module 7 Step 3: p = ("attack")', "#f43f5e");
        return;
      }
      performMeleeAttackP(syncVitalBarsDOM);
    }
    if (key === "e") {
      if (!state.controls.eSpell) {
        btn.classList.remove("pressed");
        spawnPopup(state.hero.x || 640, (state.hero.y || 320) - 65, 'LOCKED! Wire Module 7 Step 5: e = ("fireball")', "#f43f5e");
        return;
      }
      castFireballSpellE(syncVitalBarsDOM);
    }
    if (key === "r") {
      if (!state.controls.rUltimate) {
        btn.classList.remove("pressed");
        spawnPopup(state.hero.x || 640, (state.hero.y || 320) - 65, 'LOCKED! Wire Module 7 Step 8: r = ("ultimate")', "#f43f5e");
        return;
      }
      castUltimateAoER(syncVitalBarsDOM);
    }
    if (key === "c") {
      if (!state.controls.cInteract) {
        btn.classList.remove("pressed");
        spawnPopup(state.hero.x || 640, (state.hero.y || 320) - 65, 'LOCKED! Wire Module 12 Step 2: c = ("interact")', "#f43f5e");
        return;
      }
      interactWithCKey(syncVitalBarsDOM);
    }
    if (key === "q" || key === "f" || key === "g" || key === "h" || key === "j" || key === "k") {
      if (!state.controls.petKeys) {
        btn.classList.remove("pressed");
        spawnPopup(state.hero.x || 640, (state.hero.y || 320) - 65, "LOCKED! Assign all String keys in Module 11 Step 7/7", "#f43f5e");
        return;
      }
      const petBtnMap = { q: "follow", f: "attack", g: "walk", h: "run", j: "jump", k: "dance" };
      triggerStringActionKey(petBtnMap[key], syncVitalBarsDOM);
    }
    syncArcadePadDOM();
  };
  const endAct = () => {
    btn.classList.remove("pressed");
    if (key === "a") state.keysDown["KeyA"] = false;
    if (key === "d") state.keysDown["KeyD"] = false;
    if (key === "w") state.keysDown["KeyW"] = false;
    if (key === "s") state.keysDown["KeyS"] = false;
    if (key === "shift") { state.keysDown["ShiftLeft"] = false; state.keysDown["KeyD"] = false; }
  };
  btn.addEventListener("mousedown", startAct);
  btn.addEventListener("mouseup", endAct);
  btn.addEventListener("mouseleave", endAct);
});

document.querySelectorAll(".speed-btn").forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll(".speed-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.gameSpeed = parseFloat(btn.getAttribute("data-speed")) || 0.75;
  };
});

document.querySelectorAll(".drawer-tab").forEach((tab) => {
  tab.onclick = () => {
    document.querySelectorAll(".drawer-tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    state.activeDrawerTab = tab.getAttribute("data-tab");
    renderDrawer();
  };
});

document.getElementById("unlockSandboxBtn").onclick = () => {
  if (!teacherSession.unlocked) {
    openTeacherModal();
    return;
  }
  unlockAllControlsAndVitals(syncVitalBarsDOM, syncArcadePadDOM);
  syncTypingUI();
  triggerPlaytestBanner("ALL CONTROLS, VITAL BARS, ELEMENTAL MAGIC & GEAR UNLOCKED!");
};

document.getElementById("openToolboxModalBtn").onclick = () => {
  renderDrawer();
  document.getElementById("toolboxModal").classList.add("open");
};

document.getElementById("closeToolboxModalBtn").onclick = () => {
  document.getElementById("toolboxModal").classList.remove("open");
};

document.getElementById("toolboxModal").addEventListener("click", (e) => {
  if (e.target.id === "toolboxModal") e.target.classList.remove("open");
});

document.getElementById("open120ModalBtn").onclick = () => {
  renderCurriculumModal();
  document.getElementById("curriculum120Modal").classList.add("open");
};

document.getElementById("close120ModalBtn").onclick = () => {
  document.getElementById("curriculum120Modal").classList.remove("open");
};

document.getElementById("curriculum120Modal").addEventListener("click", (e) => {
  if (e.target.id === "curriculum120Modal") e.target.classList.remove("open");
});

function gameLoop() {
  updatePhysics(syncVitalBarsDOM);
  renderStage(canvas, ctx);
  requestAnimationFrame(gameLoop);
}

syncTypingUI();
requestAnimationFrame(gameLoop);
