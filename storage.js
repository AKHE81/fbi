// =============================================
// STORAGE.JS — управление LocalStorage
// =============================================

const STORAGE_KEY     = 'case007_player';
const USED_IDS_KEY    = 'case007_used_ids';
const ALL_PLAYERS_KEY = 'case007_all_players';

const Storage = {
  save(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    // Сохраняем в общий список для админ-панели
    const all = this.loadAll();
    const idx = all.findIndex(p => p.gameId === data.gameId);
    if (idx >= 0) all[idx] = data;
    else all.push(data);
    localStorage.setItem(ALL_PLAYERS_KEY, JSON.stringify(all));
  },

  load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  },

  clear() {
    localStorage.removeItem(STORAGE_KEY);
  },

  loadAll() {
    const raw = localStorage.getItem(ALL_PLAYERS_KEY);
    return raw ? JSON.parse(raw) : [];
  },

  getUsedIds() {
    const raw = localStorage.getItem(USED_IDS_KEY);
    return raw ? JSON.parse(raw) : [];
  },

  addUsedId(id) {
    const ids = this.getUsedIds();
    if (!ids.includes(id)) {
      ids.push(id);
      localStorage.setItem(USED_IDS_KEY, JSON.stringify(ids));
    }
  },

  generateUniqueId() {
    const used = this.getUsedIds();
    let id;
    let attempts = 0;
    do {
      id = Math.floor(100 + Math.random() * 900); // 100–999
      attempts++;
    } while (used.includes(id) && attempts < 1000);
    this.addUsedId(id);
    return id;
  },

  saveLocation(coords) {
    localStorage.setItem('case007_location', JSON.stringify({
      lat: coords.latitude,
      lng: coords.longitude,
      timestamp: Date.now()
    }));
  },

  loadLocation() {
    const raw = localStorage.getItem('case007_location');
    return raw ? JSON.parse(raw) : null;
  }
};
