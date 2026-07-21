const SAVE_KEY = 'wasteland_idle_save_v1';

const UPGRADE_DEFS = {
  maxHp: { label: 'Vitality', base: 20, growth: 1.18, valuePerLevel: 8, icon: 'heart' },
  damage: { label: 'Sharpened Scrap', base: 15, growth: 1.2, valuePerLevel: 2, icon: 'blade' },
  atkSpeed: { label: 'Quick Hands', base: 25, growth: 1.22, valuePerLevel: 0.04, icon: 'clock' },
  moveSpeed: { label: 'Worn Boots', base: 18, growth: 1.2, valuePerLevel: 4, icon: 'boot' },
  scrapGain: { label: 'Scavenger Sense', base: 30, growth: 1.25, valuePerLevel: 0.1, icon: 'scrap' },
};

const BASE_STATS = {
  maxHp: 100,
  damage: 10,
  atkSpeed: 1.0, // attacks per second
  moveSpeed: 90, // px/s
  scrapMult: 1.0,
};

function defaultState() {
  return {
    scrap: 0,
    upgrades: { maxHp: 0, damage: 0, atkSpeed: 0, moveSpeed: 0, scrapGain: 0 },
    stats: { runsCompleted: 0, bestDistance: 0, totalKills: 0, totalScrapEarned: 0 },
    lastSeen: Date.now(),
  };
}

class MetaProgress {
  constructor() {
    this.state = this._load();
  }

  _load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return { ...defaultState(), ...parsed, upgrades: { ...defaultState().upgrades, ...parsed.upgrades }, stats: { ...defaultState().stats, ...parsed.stats } };
    } catch (e) {
      return defaultState();
    }
  }

  save() {
    this.state.lastSeen = Date.now();
    localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
  }

  getUpgradeCost(key) {
    const def = UPGRADE_DEFS[key];
    const level = this.state.upgrades[key];
    return Math.ceil(def.base * Math.pow(def.growth, level));
  }

  canAfford(key) {
    return this.state.scrap >= this.getUpgradeCost(key);
  }

  buyUpgrade(key) {
    const cost = this.getUpgradeCost(key);
    if (this.state.scrap < cost) return false;
    this.state.scrap -= cost;
    this.state.upgrades[key] += 1;
    this.save();
    return true;
  }

  addScrap(amount) {
    this.state.scrap += amount;
    this.state.stats.totalScrapEarned += amount;
    this.save();
  }

  recordRun({ distance, kills, scrapEarned }) {
    this.state.stats.runsCompleted += 1;
    this.state.stats.bestDistance = Math.max(this.state.stats.bestDistance, distance);
    this.state.stats.totalKills += kills;
    this.addScrap(scrapEarned);
  }

  getComputedStats() {
    const u = this.state.upgrades;
    return {
      maxHp: BASE_STATS.maxHp + u.maxHp * UPGRADE_DEFS.maxHp.valuePerLevel,
      damage: BASE_STATS.damage + u.damage * UPGRADE_DEFS.damage.valuePerLevel,
      atkSpeed: BASE_STATS.atkSpeed + u.atkSpeed * UPGRADE_DEFS.atkSpeed.valuePerLevel,
      moveSpeed: BASE_STATS.moveSpeed + u.moveSpeed * UPGRADE_DEFS.moveSpeed.valuePerLevel,
      scrapMult: BASE_STATS.scrapMult + u.scrapGain * UPGRADE_DEFS.scrapGain.valuePerLevel,
    };
  }

  /** Elapsed seconds since the game was last closed, used for offline/idle progress. */
  getElapsedOfflineSeconds() {
    const elapsed = (Date.now() - this.state.lastSeen) / 1000;
    return Math.max(0, elapsed);
  }
}

export const meta = new MetaProgress();
export { UPGRADE_DEFS, BASE_STATS };
