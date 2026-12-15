// Difficulty tiers and the 9-level mission: 3 scenes x NORMAL / HARD /
// VERY HARD. Each tier adds differences, cuts time and hints, raises the
// wrong-click penalty and pays more per find. Tier is data, not branches.
export const PANEL = { leftX: 24, rightX: 656, y: 104, w: 600, h: 520 };
export const TIERS = [
  { name: "NORMAL", color: "#34d399", dark: "#052e1f", diamonds: 1,
    wrongTime: 3, wrongScore: 25, hints: 3, hintSeconds: 2.0, find: 100,
    charges: { freeze: 2, radar: 2, x2: 1 } },
  { name: "HARD", color: "#f59e0b", dark: "#3a2403", diamonds: 2,
    wrongTime: 5, wrongScore: 50, hints: 2, hintSeconds: 1.5, find: 200,
    charges: { freeze: 1, radar: 1, x2: 1 } },
  { name: "VERY HARD", color: "#c084fc", dark: "#2c1052", diamonds: 3,
    wrongTime: 6, wrongScore: 75, hints: 1, hintSeconds: 1.0, find: 350,
    charges: { freeze: 1, radar: 1, x2: 0 } },
];
const SCENES = [
  { name: "ROCKET COCKPIT", scene: "cockpit", diffs: [5, 6, 7], seconds: [75, 60, 50] },
  { name: "UNDERSEA LAB", scene: "undersea", diffs: [6, 7, 8], seconds: [90, 70, 58] },
  { name: "MARS NIGHT CITY", scene: "mars", diffs: [7, 8, 9], seconds: [105, 80, 66] },
];
// LV 1-3 NORMAL, LV 4-6 HARD, LV 7-9 VERY HARD; scenes repeat with a
// bigger, subtler difference set each tier (63 differences in all).
export const LEVELS = TIERS.flatMap((tier, t) =>
  SCENES.map((s, i) => ({
    id: t * 3 + i + 1, name: s.name, scene: s.scene, tier: t,
    diffs: s.diffs[t], seconds: s.seconds[t],
  })));
export const SCORING = { comboStep: 25, hintCost: 40, perfectBonus: 150, timeBonusPerSecond: 2 };
// FEVER overdrive: fast finds fill the meter; full meter = 8s of x2 score.
export const FEVER = { gain: 20, decay: 6, duration: 8, mult: 2, timePerFind: 1.5, maxTimeBonus: 6 };
// Power-up durations (charges per tier live in TIERS; keys Q / W / E).
export const POWERUPS = { freezeSeconds: 5, radarSeconds: 2, x2Seconds: 10 };
// Chain lightning: two finds within the window arc together for a bonus.
export const CHAIN = { window: 2.0, bonus: 40, arcSeconds: 0.9 };
// End-of-mission rank titles by total score across all 9 levels.
export function computeRank(score) {
  if (score >= 12000) return "LEGEND OF THE STARS";
  if (score >= 8000) return "ORBIT MASTER";
  if (score >= 4500) return "STAR SPOTTER";
  return "SPOT CADET";
}
export function starsFor(mistakes, hintsUsed, secondsLeft) {
  if (mistakes === 0 && hintsUsed === 0) return 3;
  if (mistakes <= 2 && hintsUsed <= 1) return 2;
  return 1;
}
