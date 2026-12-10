const SaveManager = (() => {
  const STORAGE_KEY = "blackout_grid_luna_save_v1";

  const defaultState = {
    sceneId: "ruelle",
    act: 1,
    lucidity: 75,
    lunaX: 0.25,
    items: [],
    flags: {}
  };

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? { ...defaultState, ...JSON.parse(raw) } : { ...defaultState };
    } catch {
      return { ...defaultState };
    }
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Sauvegarde indisponible :", e);
    }
  }

  return {
    get: () => state,
    update(patch) {
      state = { ...state, ...patch };
      persist();
      return state;
    },
    addItem(item) {
      if (!state.items.some((i) => i.id === item.id)) {
        state.items.push(item);
        persist();
        return true;
      }
      return false;
    },
    setFlag(key, value = true) {
      state.flags[key] = value;
      persist();
    },
    reset() {
      state = { ...defaultState, items: [], flags: {} };
      persist();
      return state;
    }
  };
})();
