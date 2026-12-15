// Starspot Mission — boot, input routing, capture states for screenshots.
import { PANEL, LEVELS } from "./config.js";
import { createState, startLevel, markFound, markWrong, requestHint, usePowerUp, finishLevel, tickTimer, remaining } from "./state.js";
import { hitTestDiff } from "./differences.js";
import { renderFrame, burst, tickParticles, POWERUP_RECTS } from "./render.js";
import { sfx } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const state = createState();
startLevel(state, 0);
let last = performance.now() / 1000;

function now() { return performance.now() / 1000; }
function panelAt(mx, my) {
  for (const [panel, px] of [[0, PANEL.leftX], [1, PANEL.rightX]]) {
    if (mx >= px && mx <= px + PANEL.w && my >= PANEL.y && my <= PANEL.y + PANEL.h) {
      return { panel, x: mx - px, y: my - PANEL.y };
    }
  }
  return null;
}
function tryMark(panel, x, y) {
  if (state.screen !== "play") return;
  const hit = hitTestDiff(state.spots, state.found, x, y);
  if (hit >= 0) {
    const res = markFound(state, hit, now());
    sfx.find(state.combo);
    if (res.feverStarted) sfx.fever();
    else if (res.chained) sfx.chain(state.chain);
    const s = state.spots[hit];
    state.popup = { text: state.toast.text, sub: state.toast.sub, x: 640, y: 210 };
    burst(state, PANEL.leftX + s.x, PANEL.y + s.y);
    burst(state, PANEL.rightX + s.x, PANEL.y + s.y);
    if (remaining(state) === 0) { finishLevel(state); sfx.win(); }
  } else {
    markWrong(state, x, y, panel, now());
    sfx.wrong();
    if (state.secondsLeft <= 0) { state.screen = "timeUp"; sfx.lose(); }
  }
}
canvas.addEventListener("pointerdown", (e) => {
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * (1280 / rect.width);
  const my = (e.clientY - rect.top) * (720 / rect.height);
  const chip = POWERUP_RECTS.find((r) => mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h);
  if (chip) { if (usePowerUp(state, chip.kind, now())) sfx.powerup(); return; }
  const hit = panelAt(mx, my);
  if (hit) { state.crosshair = hit; tryMark(hit.panel, hit.x, hit.y); }
});
window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (state.screen === "levelDone" && (k === "enter" || k === " ")) {
    startLevel(state, state.levelIndex + 1); return;
  }
  if (state.screen === "results" && k === "enter") {
    Object.assign(state, createState()); startLevel(state, 0); return;
  }
  if (k === "r") { state.score = state.levelScoreStart; startLevel(state, state.levelIndex); return; }
  if (/^[1-9]$/.test(k)) { startLevel(state, Number(k) - 1); return; } // jump LV 1-9
  if (state.screen !== "play") return;
  if (k === "h") { if (requestHint(state, now())) sfx.hint(); return; }
  const powerKey = { q: "freeze", w: "radar", e: "x2" }[k];
  if (powerKey) { if (usePowerUp(state, powerKey, now())) sfx.powerup(); return; }
  state.crosshair = state.crosshair || { panel: 0, x: 300, y: 260 };
  const step = e.shiftKey ? 60 : 18, ch = state.crosshair;
  if (k === "arrowleft") ch.x = Math.max(0, ch.x - step);
  if (k === "arrowright") ch.x = Math.min(PANEL.w, ch.x + step);
  if (k === "arrowup") ch.y = Math.max(0, ch.y - step);
  if (k === "arrowdown") ch.y = Math.min(PANEL.h, ch.y + step);
  if (k === "tab") { ch.panel = 1 - ch.panel; e.preventDefault(); }
  if (k === " " || k === "enter") { tryMark(ch.panel, ch.x, ch.y); e.preventDefault(); }
});

// Deterministic screenshot states: ?capture=1..4 (timer frozen).
function applyCapture(n) {
  state.capture = n;
  const t = now();
  if (n === 1) { // cover: 2 found, 3 left, urgent timer, crosshair on a live diff
    startLevel(state, 0);
    state.found = new Set([0, 2]); state.score = 1250; state.secondsLeft = 18;
    state.combo = 2; state.fever = 100; state.feverUntil = t + 999; // FEVER x2 burning
    state.crosshair = { panel: 1, x: 470, y: 368 };
  } else if (n === 2) { // HARD undersea LV5: 6 rings, 1 left, combo juice frozen mid-burst
    startLevel(state, 4);
    state.found = new Set([0, 1, 2, 3, 4, 6]); state.score = 4860; state.secondsLeft = 24;
    state.combo = 5;
    state.fever = 82; state.feverUntil = t + 999; state.chain = 4;
    state.arcs = [{ a: 0, b: 2, until: t + 999 }, { a: 2, b: 4, until: t + 999 }];
    state.crosshair = { panel: 1, x: 300, y: 474 };
    state.popup = { text: "+200", sub: "COMBO x5", x: 596, y: 214 };
    for (const px of [PANEL.leftX, PANEL.rightX]) {
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2, d = 58 + (i % 4) * 17;
        state.particles.push({ x: px + 176 + Math.cos(a) * d, y: PANEL.y + 140 + Math.sin(a) * d * 0.8, vx: 0, vy: 0, r: 4 + (i % 3), life: 1, color: ["#ffd60a", "#06d6a0", "#57c7e3", "#ff8fa3", "#ffffff"][i % 5] });
      }
    }
  } else if (n === 3) { // VERY HARD mars LV9: hint ring + MISS -6s toast, city clear
    startLevel(state, 8);
    state.found = new Set([0, 1, 4, 7]); state.score = 8940; state.secondsLeft = 31;
    state.hintsLeft = 0; state.hintSpot = 2; state.hintUntil = t + 999;
    state.crosshair = { panel: 0, x: 330, y: 300 };
    state.wrongMark = { x: 430, y: 250, panel: 1, until: t + 999 };
    state.toast = { text: "MISS -6s", sub: "NOT THERE", until: t + 999, good: false };
    state.fever = 64; state.powerups = { freeze: 0, radar: 1, x2: 0 };
    state.freezeUntil = t + 999; // freeze running; VERY HARD has no x2 charge
  } else if (n === 4) { // results over the solved VERY HARD Mars pair
    startLevel(state, 8);
    state.found = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    state.score = 12840; state.secondsLeft = 19;
    state.bestChain = 5; state.totalFinds = 63; state.totalWrong = 6; state.totalTimeLeft = 210;
    state.results = [
      { stars: 3, score: 1180 }, { stars: 2, score: 1240 }, { stars: 3, score: 1420 },
      { stars: 3, score: 1680 }, { stars: 2, score: 1590 }, { stars: 3, score: 1830 },
      { stars: 2, score: 1290 }, { stars: 3, score: 1410 }, { stars: 3, score: 1200 },
    ];
    state.screen = "results";
  }
}
const capture = Number(new URLSearchParams(location.search).get("capture") || 0);
if (capture >= 1 && capture <= 4) applyCapture(capture);

function loop() {
  const t = now(), dt = Math.min(0.05, t - last);
  last = t;
  tickTimer(state, dt, t);
  if (!state.capture) tickParticles(state, dt);
  renderFrame(ctx, state, t);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
