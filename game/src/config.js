// Level definitions: scene, difference count, time budget, star thresholds.
export const PANEL = { leftX: 24, rightX: 656, y: 104, w: 600, h: 520 };
export const SCORING = { find: 100, comboStep: 25, wrongTime: 3, wrongScore: 25, hintCost: 40, perfectBonus: 150, timeBonusPerSecond: 2 };
export const LEVELS = [
  { id: 1, name: "ROCKET COCKPIT", scene: "cockpit", diffs: 5, seconds: 75, hints: 3 },
  { id: 2, name: "UNDERSEA LAB", scene: "undersea", diffs: 6, seconds: 90, hints: 3 },
  { id: 3, name: "MARS NIGHT CITY", scene: "mars", diffs: 7, seconds: 105, hints: 3 },
];
// FEVER overdrive: fast finds fill the meter; full meter = 8s of x2 score.
export const FEVER = { gain: 20, decay: 6, duration: 8, mult: 2, timePerFind: 1.5, maxTimeBonus: 6 };
// One charge of each power-up per level (keys Q / W / E).
export const POWERUPS = { freezeSeconds: 5, radarSeconds: 2, x2Seconds: 10 };
// Chain lightning: two finds within the window arc together for a bonus.
export const CHAIN = { window: 2.0, bonus: 40, arcSeconds: 0.9 };
// End-of-mission rank titles by total score.
export function computeRank(score) {
  if (score >= 3400) return "LEGEND OF THE STARS";
  if (score >= 2600) return "ORBIT MASTER";
  if (score >= 1700) return "STAR SPOTTER";
  return "SPOT CADET";
}
export function starsFor(mistakes, hintsUsed, secondsLeft) {
  if (mistakes === 0 && hintsUsed === 0) return 3;
  if (mistakes <= 2 && hintsUsed <= 1) return 2;
  return 1;
}
