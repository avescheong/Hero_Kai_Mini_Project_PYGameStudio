/* ============================================================================
   js/modules/registry.js — Extensible Plugin-Style Module Registry
   Allows new curriculum modules or worlds to be registered cleanly without
   modifying the core engine or UI rendering files.
   ============================================================================ */

export const STUDIO_MODULES = [];
export const WORLD_TITLES = [];
export const MASTER_CURRICULUM = [];

export const ModuleRegistry = {
  registerStudioModule(moduleDef) {
    const existingIdx = STUDIO_MODULES.findIndex((m) => m.id === moduleDef.id);
    if (existingIdx >= 0) {
      STUDIO_MODULES[existingIdx] = moduleDef;
    } else {
      STUDIO_MODULES.push(moduleDef);
      STUDIO_MODULES.sort((a, b) => a.id - b.id);
    }
  },

  registerWorld(worldIndex, title) {
    WORLD_TITLES[worldIndex] = title;
  },

  registerCurriculumModules(modulesArray) {
    modulesArray.forEach((mod) => {
      const idx = MASTER_CURRICULUM.findIndex((x) => x.m === mod.m);
      if (idx >= 0) MASTER_CURRICULUM[idx] = mod;
      else MASTER_CURRICULUM.push(mod);
    });
    MASTER_CURRICULUM.sort((a, b) => a.m - b.m);
  },

  getStudioModule(index) {
    return STUDIO_MODULES[index] || STUDIO_MODULES[0];
  }
};
