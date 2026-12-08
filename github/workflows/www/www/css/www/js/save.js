const GameSave = {
  KEY: 'blackout_grid_luna_save_v1',
  defaultState: {
    sceneIndex: 0,
    mode: 'story',
    ageLabel: 'Nourrisson',
    stats: {
      precision: 10,
      composure: 15,
      stealth: 12,
      poise: 18
    },
    clues: []
  },
  load() {
    try {
      const raw = localStorage.getItem(this.KEY);
      return raw ? { ...this.defaultState, ...JSON.parse(raw) } : { ...this.defaultState };
    } catch {
      return { ...this.defaultState };
    }
  },
  save(state) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }
};
