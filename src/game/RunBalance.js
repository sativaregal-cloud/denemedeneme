// Enemy archetypes encountered while scavenging through the wasteland.
// Difficulty scales with distance travelled in the run.
export const ENEMY_TYPES = [
  { key: 'rat', name: 'Mutant Rat', texture: 'enemy_rat', hp: 18, damage: 4, speed: 70, range: 18, atkInterval: 1.1, scrap: 2, minDistance: 0 },
  { key: 'dog', name: 'Feral Dog', texture: 'enemy_dog', hp: 32, damage: 7, speed: 110, range: 20, atkInterval: 0.9, scrap: 4, minDistance: 150 },
  { key: 'raider', name: 'Raider', texture: 'enemy_raider', hp: 55, damage: 11, speed: 55, range: 26, atkInterval: 1.3, scrap: 7, minDistance: 350 },
  { key: 'brute', name: 'Wasteland Brute', texture: 'enemy_brute', hp: 110, damage: 18, speed: 40, range: 30, atkInterval: 1.6, scrap: 14, minDistance: 700 },
];

export const BOSS_TYPE = {
  key: 'boss', name: 'The Warden', texture: 'enemy_boss', hp: 400, damage: 26, speed: 45, range: 34, atkInterval: 1.2, scrap: 80,
};

// Distance (px) between boss encounters.
export const BOSS_INTERVAL = 1200;

// Difficulty multiplier curve applied to enemy hp/damage based on distance travelled.
export function difficultyScalar(distance) {
  return 1 + distance / 900;
}

// Base seconds between enemy spawns, decreasing (faster spawns) with distance, floored.
export function spawnInterval(distance) {
  const base = 2.6;
  const min = 0.9;
  return Math.max(min, base - distance / 2500);
}

export function pickEnemyType(distance) {
  const available = ENEMY_TYPES.filter((e) => distance >= e.minDistance);
  const pool = available.length ? available : [ENEMY_TYPES[0]];
  // Weight toward tougher enemies the further you've gone, but keep variety.
  const weights = pool.map((_, i) => i + 1);
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = Math.random() * total;
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

export const PLAYER_ATTACK_RANGE = 34;
