// Approximates what the survivor would have scavenged while the game was
// closed, based on current permanent stats. Capped so long absences don't
// trivialize the game.
const MAX_OFFLINE_SECONDS = 4 * 60 * 60; // 4 hours
const BASE_SCRAP_PER_SECOND = 0.35;

export function computeOfflineReward(stats, elapsedSeconds) {
  const capped = Math.min(elapsedSeconds, MAX_OFFLINE_SECONDS);
  if (capped < 30) return { scrap: 0, seconds: capped };
  const power = (1 + stats.damage / 20) * (1 + stats.maxHp / 250) * stats.scrapMult;
  const scrap = Math.floor(capped * BASE_SCRAP_PER_SECOND * power * 0.5);
  return { scrap, seconds: capped };
}

export { MAX_OFFLINE_SECONDS };
