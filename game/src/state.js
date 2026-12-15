// Game state: level progress, score, combo, timer, hints, results.
import { LEVELS, SCORING, starsFor } from "./config.js";
import { DIFF_SPOTS } from "./differences.js";

export function createState() {
  return {
    screen: "play", levelIndex: 0, score: 0, combo: 0,
    results: [], toast: null, particles: [], crosshair: null,
    capture: 0, elapsed: 0,
  };
}
export function startLevel(state, index) {
  const level = LEVELS[index];
  state.levelIndex = index;
  state.screen = "play";
  state.found = new Set();
  state.spots = DIFF_SPOTS[level.scene];
  state.secondsLeft = level.seconds;
  state.hintsLeft = level.hints;
  state.hintsUsed = 0;
  state.mistakes = 0;
  state.combo = 0;
  state.hintSpot = -1;
  state.hintUntil = 0;
  state.wrongMark = null;
  state.levelScoreStart = state.score;
}
export function remaining(state) { return state.spots.length - state.found.size; }
export function markFound(state, spotIndex, now) {
  state.found.add(spotIndex);
  state.combo += 1;
  const gained = SCORING.find + (state.combo - 1) * SCORING.comboStep;
  state.score += gained;
  state.toast = { text: `+${gained}`, sub: state.combo > 1 ? `COMBO x${state.combo}` : "FOUND!", until: now + 1.1, good: true };
  if (state.hintSpot === spotIndex) state.hintSpot = -1;
  return gained;
}
export function markWrong(state, px, py, panel, now) {
  state.mistakes += 1;
  state.combo = 0;
  state.secondsLeft = Math.max(0, state.secondsLeft - SCORING.wrongTime);
  state.score = Math.max(0, state.score - SCORING.wrongScore);
  state.wrongMark = { x: px, y: py, panel, until: now + 0.9 };
  state.toast = { text: `-${SCORING.wrongTime}s`, sub: "NOT THERE", until: now + 1.1, good: false };
}
export function requestHint(state, now) {
  if (state.hintsLeft <= 0 || remaining(state) === 0) return false;
  const open = state.spots.map((s, i) => i).filter((i) => !state.found.has(i));
  state.hintSpot = open[Math.floor(Math.random() * open.length)];
  state.hintUntil = now + 2;
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - SCORING.hintCost);
  return true;
}
export function finishLevel(state) {
  const perfect = state.mistakes === 0 && state.hintsUsed === 0;
  const timeBonus = Math.floor(state.secondsLeft) * SCORING.timeBonusPerSecond;
  if (perfect) state.score += SCORING.perfectBonus;
  state.score += timeBonus;
  state.results[state.levelIndex] = {
    stars: starsFor(state.mistakes, state.hintsUsed, state.secondsLeft),
    mistakes: state.mistakes, hintsUsed: state.hintsUsed,
    timeBonus, perfect, score: state.score - state.levelScoreStart,
  };
  state.screen = state.levelIndex >= LEVELS.length - 1 ? "results" : "levelDone";
}
export function tickTimer(state, dt) {
  if (state.screen !== "play" || state.capture) return;
  state.secondsLeft -= dt;
  if (state.secondsLeft <= 0) { state.secondsLeft = 0; state.screen = "timeUp"; }
}
