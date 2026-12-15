// Level definitions: scene, difference count, time budget, star thresholds.
export const PANEL = { leftX: 24, rightX: 656, y: 104, w: 600, h: 520 };
export const SCORING = { find: 100, comboStep: 25, wrongTime: 3, wrongScore: 25, hintCost: 40, perfectBonus: 150, timeBonusPerSecond: 2 };
export const LEVELS = [
  { id: 1, name: "ROCKET COCKPIT", scene: "cockpit", diffs: 5, seconds: 75, hints: 3 },
  { id: 2, name: "UNDERSEA LAB", scene: "undersea", diffs: 6, seconds: 90, hints: 3 },
  { id: 3, name: "MARS NIGHT CITY", scene: "mars", diffs: 7, seconds: 105, hints: 3 },
];
export function starsFor(mistakes, hintsUsed, secondsLeft) {
  if (mistakes === 0 && hintsUsed === 0) return 3;
  if (mistakes <= 2 && hintsUsed <= 1) return 2;
  return 1;
}
