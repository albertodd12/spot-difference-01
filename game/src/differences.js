// Difference spots per level, in 600x520 panel coordinates.
export const DIFF_SPOTS = {
  cockpit: [
    { x: 150, y: 130, r: 62, kind: "missing ring" },
    { x: 470, y: 368, r: 54, kind: "needle flip" },
    { x: 330, y: 424, r: 46, kind: "button colour" },
    { x: 522, y: 64, r: 48, kind: "star count" },
    { x: 118, y: 440, r: 50, kind: "patch stripes" },
  ],
  undersea: [
    { x: 176, y: 140, r: 52, kind: "missing fish" },
    { x: 446, y: 440, r: 56, kind: "coral colour" },
    { x: 332, y: 196, r: 50, kind: "bubble count" },
    { x: 162, y: 264, r: 52, kind: "lamp off" },
    { x: 118, y: 464, r: 48, kind: "gem colour" },
    { x: 300, y: 474, r: 46, kind: "starfish arms" },
  ],
  mars: [
    { x: 143, y: 238, r: 60, kind: "lit windows" },
    { x: 502, y: 58, r: 44, kind: "missing moon" },
    { x: 318, y: 124, r: 54, kind: "arrow flip" },
    { x: 530, y: 366, r: 46, kind: "antenna light" },
    { x: 168, y: 420, r: 56, kind: "dome plants" },
    { x: 330, y: 300, r: 52, kind: "flag flip" },
    { x: 96, y: 64, r: 46, kind: "star cluster" },
  ],
};
// Extra differences unlocked by tier: index 0 joins at HARD, index 1 at
// VERY HARD. HARD extras are medium-subtle; VERY HARD extras are small
// hue/detail shifts that stay fair once pointed at.
export const EXTRA_SPOTS = {
  cockpit: [
    { x: 356, y: 126, r: 42, kind: "comet missing" },
    { x: 300, y: 330, r: 34, kind: "button hue shift" },
  ],
  undersea: [
    { x: 64, y: 128, r: 40, kind: "jellyfish missing" },
    { x: 392, y: 150, r: 36, kind: "small fish missing" },
  ],
  mars: [
    { x: 356, y: 470, r: 36, kind: "path light off" },
    { x: 566, y: 428, r: 34, kind: "dome flower hue" },
  ],
};
export function spotsFor(scene, tier) {
  return DIFF_SPOTS[scene].concat(EXTRA_SPOTS[scene].slice(0, tier));
}
export function hitTestDiff(spots, found, px, py) {
  for (let i = 0; i < spots.length; i++) {
    if (found.has(i)) continue;
    const s = spots[i], dx = px - s.x, dy = py - s.y;
    if (dx * dx + dy * dy <= (s.r + 14) * (s.r + 14)) return i;
  }
  return -1;
}
