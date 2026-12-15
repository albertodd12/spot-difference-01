// Game state: level progress, score, combo, FEVER meter, chain lightning,
// power-ups, timer, hints, mission stats, results.
import { LEVELS, TIERS, SCORING, FEVER, POWERUPS, CHAIN, starsFor } from "./config.js";
import { spotsFor } from "./differences.js";

export function createState() {
  return {
    screen: "play", levelIndex: 0, score: 0, combo: 0,
    results: [], toast: null, particles: [], crosshair: null,
    capture: 0, elapsed: 0,
    // mission-wide stats for the final rank sheet
    bestChain: 0, totalFinds: 0, totalWrong: 0, totalTimeLeft: 0,
  };
}
export function startLevel(state, index) {
  const level = LEVELS[index];
  state.levelIndex = index;
  state.screen = "play";
  state.found = new Set();
  state.spots = spotsFor(level.scene, level.tier);
  state.secondsLeft = level.seconds;
  state.hintsLeft = TIERS[level.tier].hints;
  state.hintsUsed = 0;
  state.mistakes = 0;
  state.combo = 0;
  state.hintSpot = -1;
  state.hintUntil = 0;
  state.wrongMark = null;
  state.levelScoreStart = state.score;
  // FEVER overdrive meter + chain lightning + power-up charges
  state.fever = 0;
  state.feverUntil = 0;
  state.feverTimeGiven = 0;
  state.chain = 0;
  state.lastFindAt = -99;
  state.lastFindSpot = -1;
  state.arcs = [];
  state.powerups = { ...TIERS[level.tier].charges };
  state.freezeUntil = 0;
  state.x2Until = 0;
  state.radarSpot = -1;
  state.radarUntil = 0;
}
export function remaining(state) { return state.spots.length - state.found.size; }
export function feverActive(state, now) { return now < state.feverUntil; }
export function scoreMultiplier(state, now) {
  return (feverActive(state, now) ? FEVER.mult : 1) * (now < state.x2Until ? 2 : 1);
}
export function markFound(state, spotIndex, now) {
  state.found.add(spotIndex);
  state.combo += 1;
  state.totalFinds += 1;
  // chain lightning: a second find inside the window arcs to the previous ring
  let chainBonus = 0;
  if (now - state.lastFindAt <= CHAIN.window && state.lastFindSpot >= 0) {
    state.chain += 1;
    chainBonus = CHAIN.bonus * state.chain;
    state.arcs.push({ a: state.lastFindSpot, b: spotIndex, until: now + CHAIN.arcSeconds });
    state.bestChain = Math.max(state.bestChain, state.chain + 1);
  } else {
    state.chain = 0;
  }
  state.lastFindAt = now;
  state.lastFindSpot = spotIndex;
  const mult = scoreMultiplier(state, now);
  const gained = (TIERS[LEVELS[state.levelIndex].tier].find + (state.combo - 1) * SCORING.comboStep + chainBonus) * mult;
  state.score += gained;
  // FEVER: finds charge the meter; while fever burns, finds buy back time
  let feverStarted = false;
  if (feverActive(state, now)) {
    const give = Math.min(FEVER.timePerFind, FEVER.maxTimeBonus - state.feverTimeGiven);
    if (give > 0) { state.secondsLeft += give; state.feverTimeGiven += give; }
  } else {
    state.fever = Math.min(100, state.fever + FEVER.gain);
    if (state.fever >= 100) { state.feverUntil = now + FEVER.duration; feverStarted = true; }
  }
  const sub = feverStarted ? "FEVER x2!" : state.chain > 0 ? `CHAIN x${state.chain + 1}` :
    state.combo > 1 ? `COMBO x${state.combo}` : "FOUND!";
  state.toast = { text: `+${gained}`, sub, until: now + 1.1, good: true };
  if (state.hintSpot === spotIndex) state.hintSpot = -1;
  if (state.radarSpot === spotIndex) state.radarSpot = -1;
  return { gained, feverStarted, chained: chainBonus > 0 };
}
export function markWrong(state, px, py, panel, now) {
  const tier = TIERS[LEVELS[state.levelIndex].tier];
  state.mistakes += 1;
  state.totalWrong += 1;
  state.combo = 0;
  state.chain = 0;
  state.lastFindAt = -99;
  state.fever = Math.max(0, state.fever - 25);
  state.secondsLeft = Math.max(0, state.secondsLeft - tier.wrongTime);
  state.score = Math.max(0, state.score - tier.wrongScore);
  state.wrongMark = { x: px, y: py, panel, until: now + 0.9 };
  state.toast = { text: `MISS -${tier.wrongTime}s`, sub: "NOT THERE", until: now + 1.1, good: false };
}
export function requestHint(state, now) {
  if (state.hintsLeft <= 0 || remaining(state) === 0) return false;
  const open = state.spots.map((s, i) => i).filter((i) => !state.found.has(i));
  state.hintSpot = open[Math.floor(Math.random() * open.length)];
  state.hintUntil = now + TIERS[LEVELS[state.levelIndex].tier].hintSeconds;
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - SCORING.hintCost);
  return true;
}
// Power-ups: freeze the clock, radar-pulse one hidden diff, or x2 score.
export function usePowerUp(state, kind, now) {
  if (state.screen !== "play" || !state.powerups[kind]) return false;
  if (kind === "freeze") state.freezeUntil = now + POWERUPS.freezeSeconds;
  else if (kind === "x2") state.x2Until = now + POWERUPS.x2Seconds;
  else if (kind === "radar") {
    const open = state.spots.map((s, i) => i).filter((i) => !state.found.has(i));
    if (!open.length) return false;
    state.radarSpot = open[Math.floor(Math.random() * open.length)];
    state.radarUntil = now + POWERUPS.radarSeconds;
  } else return false;
  state.powerups[kind] -= 1;
  state.toast = {
    text: kind === "freeze" ? "TIME FROZEN!" : kind === "x2" ? "SCORE x2!" : "RADAR PULSE!",
    sub: kind === "freeze" ? "5 SECONDS" : kind === "x2" ? "10 SECONDS" : "FOLLOW THE PULSE",
    until: now + 1.1, good: true,
  };
  return true;
}
export function finishLevel(state) {
  const perfect = state.mistakes === 0 && state.hintsUsed === 0;
  const timeBonus = Math.floor(state.secondsLeft) * SCORING.timeBonusPerSecond;
  if (perfect) state.score += SCORING.perfectBonus;
  state.score += timeBonus;
  state.totalTimeLeft += Math.floor(state.secondsLeft);
  state.results[state.levelIndex] = {
    stars: starsFor(state.mistakes, state.hintsUsed, state.secondsLeft),
    mistakes: state.mistakes, hintsUsed: state.hintsUsed,
    timeBonus, perfect, score: state.score - state.levelScoreStart,
  };
  state.screen = state.levelIndex >= LEVELS.length - 1 ? "results" : "levelDone";
}
export function tickTimer(state, dt, now) {
  if (state.screen !== "play" || state.capture) return;
  // FEVER meter: drains fast while burning, cools slowly while charging
  if (feverActive(state, now)) state.fever = Math.max(0, 100 * (state.feverUntil - now) / FEVER.duration);
  else state.fever = Math.max(0, state.fever - FEVER.decay * dt);
  state.arcs = state.arcs.filter((a) => now < a.until);
  if (now < state.freezeUntil) return; // clock frozen by power-up
  state.secondsLeft -= dt;
  if (state.secondsLeft <= 0) { state.secondsLeft = 0; state.screen = "timeUp"; }
}
