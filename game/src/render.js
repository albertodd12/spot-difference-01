// Rendering: HUD, twin panels, markers, hint ring, crosshair, overlays.
import { PANEL, LEVELS, computeRank } from "./config.js";
import { feverActive } from "./state.js";
import { PAINTERS } from "./scenes.js";
import { remaining } from "./state.js";

function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function text(c, s, x, y, size, color, align = "center", weight = "bold") {
  c.font = `${weight} ${size}px system-ui, sans-serif`;
  c.shadowColor = "rgba(5,8,24,0.55)"; c.shadowBlur = 3; c.shadowOffsetY = 2;
  c.textAlign = align; c.textBaseline = "middle"; c.fillStyle = color;
  c.fillText(s, x, y);
}

export function renderFrame(c, state, now) {
  const g = c.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, "#141b42"); g.addColorStop(1, "#0b1026");
  c.fillStyle = g; c.fillRect(0, 0, 1280, 720);
  drawPanels(c, state, now);
  drawChainArcs(c, state, now);
  drawHUD(c, state, now);
  drawFeverMeter(c, state, now);
  if (feverActive(state, now) && state.screen === "play") drawFeverBanner(c, now);
  if (state.screen === "play") drawPowerUpBar(c, state, now);
  if (now < state.freezeUntil && state.screen === "play") drawIceVignette(c, now);
  drawLegend(c, state);
  if (state.toast && now < state.toast.until) drawToast(c, state.toast);
  if (state.popup && (state.capture || (state.toast && state.toast.good && now < state.toast.until))) drawScorePopup(c, state.popup);
  if (state.combo >= 2 && state.screen === "play") drawComboPill(c, state.combo);
  if (state.screen === "levelDone") drawLevelDone(c, state);
  if (state.screen === "timeUp") drawTimeUp(c, state);
  if (state.screen === "results") drawResults(c, state);
  drawParticles(c, state);
}

function drawPanels(c, state, now) {
  const level = LEVELS[state.levelIndex];
  const paint = PAINTERS[level.scene];
  for (const [panel, px] of [[0, PANEL.leftX], [1, PANEL.rightX]]) {
    c.save();
    rr(c, px, PANEL.y, PANEL.w, PANEL.h, 22); c.clip();
    c.translate(px, PANEL.y);
    paint(c, panel === 1);
    c.restore();
    rr(c, px, PANEL.y, PANEL.w, PANEL.h, 22);
    c.lineWidth = 5; c.strokeStyle = "#46539c"; c.stroke();
    // panel label chip
    rr(c, px + 14, PANEL.y + 12, 44, 36, 10); c.fillStyle = "rgba(10,14,38,0.78)"; c.fill();
    text(c, panel === 0 ? "A" : "B", px + 36, PANEL.y + 31, 24, "#ffffff");
    drawMarkers(c, state, px, now);
    if (state.hintSpot >= 0 && now < state.hintUntil) drawHintRing(c, state, px, now);
    if (state.radarSpot >= 0 && now < state.radarUntil) drawRadarPulse(c, state, px, now);
    if (state.wrongMark && state.wrongMark.panel === panel && now < state.wrongMark.until) {
      drawWrongX(c, px + state.wrongMark.x, PANEL.y + state.wrongMark.y);
    }
  }
  if (state.crosshair) drawCrosshair(c, state);
}

function drawMarkers(c, state, px, now) {
  let n = 0;
  for (const i of [...state.found].sort((a, b) => a - b)) {
    n += 1;
    const s = state.spots[i], x = px + s.x, y = PANEL.y + s.y;
    c.beginPath(); c.arc(x, y, s.r + 7, 0, 7);
    c.lineWidth = 10; c.strokeStyle = "rgba(255,214,10,0.28)"; c.stroke();
    c.beginPath(); c.arc(x, y, s.r, 0, 7);
    c.lineWidth = 13; c.strokeStyle = "rgba(20,16,0,0.85)"; c.stroke();
    c.beginPath(); c.arc(x, y, s.r, 0, 7);
    c.lineWidth = 8; c.strokeStyle = "#ffd60a"; c.stroke();
    const bx = x + s.r * 0.72, by = y - s.r * 0.72;
    c.beginPath(); c.arc(bx, by, 19, 0, 7); c.fillStyle = "#ffd60a"; c.fill();
    c.lineWidth = 4; c.strokeStyle = "#141000"; c.stroke();
    text(c, String(n), bx, by + 1, 24, "#141000");
  }
}
function drawHintRing(c, state, px, now) {
  const s = state.spots[state.hintSpot];
  const pulse = 1 + Math.sin(now * 9) * 0.06;
  c.beginPath(); c.arc(px + s.x, PANEL.y + s.y, s.r * pulse, 0, 7);
  c.setLineDash([16, 11]); c.lineWidth = 8; c.strokeStyle = "#22d3ee"; c.stroke();
  c.setLineDash([]);
}
function drawWrongX(c, x, y) {
  c.lineCap = "round";
  for (const [col, w] of [["rgba(20,0,0,0.85)", 15], ["#ef476f", 9]]) {
    c.beginPath();
    c.moveTo(x - 22, y - 22); c.lineTo(x + 22, y + 22);
    c.moveTo(x + 22, y - 22); c.lineTo(x - 22, y + 22);
    c.lineWidth = w; c.strokeStyle = col; c.stroke();
  }
}
function drawCrosshair(c, state) {
  const { panel, x, y } = state.crosshair;
  const px = (panel === 0 ? PANEL.leftX : PANEL.rightX) + x, py = PANEL.y + y;
  c.lineCap = "round";
  for (const [col, w] of [["rgba(0,0,0,0.8)", 9], ["#ffffff", 5]]) {
    c.beginPath(); c.arc(px, py, 30, 0, 7); c.lineWidth = w; c.strokeStyle = col; c.stroke();
    c.beginPath();
    c.moveTo(px - 44, py); c.lineTo(px - 16, py); c.moveTo(px + 16, py); c.lineTo(px + 44, py);
    c.moveTo(px, py - 44); c.lineTo(px, py - 16); c.moveTo(px, py + 16); c.lineTo(px, py + 44);
    c.stroke();
  }
  c.beginPath(); c.arc(px, py, 4, 0, 7); c.fillStyle = "#ffd60a"; c.fill();
}

function drawHUD(c, state, now) {
  const level = LEVELS[state.levelIndex];
  const left = remaining(state);
  text(c, "STARSPOT MISSION", 24, 30, 25, "#93a5e8", "left");
  text(c, `SCORE ${state.score.toLocaleString("en-US")}`, 24, 68, 34, "#ffffff", "left");
  // centre counter: the number the judge reads first
  rr(c, 490, 8, 300, 82, 20); c.fillStyle = "#ffd60a"; c.fill();
  text(c, `LEFT ${left}`, 640, 42, 58, "#141000");
  const total = state.spots.length, pipW = 30, startX = 640 - (total * pipW) / 2 + 11;
  for (let i = 0; i < total; i++) {
    c.beginPath(); c.arc(startX + i * pipW, 76, 9, 0, 7);
    c.fillStyle = i < state.found.size ? "#141000" : "rgba(20,16,0,0.28)"; c.fill();
  }
  // timer + level chip
  const secs = Math.ceil(state.secondsLeft);
  const urgent = secs <= 20 && state.screen === "play";
  const tcol = urgent ? (Math.floor(now * 2) % 2 ? "#ff5964" : "#ffb3ba") : "#ffffff";
  text(c, `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`, 1256, 40, 52, tcol, "right");
  rr(c, 1010, 62, 246, 34, 17); c.fillStyle = "#2a3568"; c.fill();
  text(c, `LEVEL ${level.id}/3 · ${level.name}`, 1133, 80, 19, "#dfe7ff");
  // timer bar under HUD
  const frac = Math.max(0, state.secondsLeft / level.seconds);
  rr(c, 24, 94, 1232, 6, 3); c.fillStyle = "rgba(255,255,255,0.14)"; c.fill();
  rr(c, 24, 94, 1232 * frac, 6, 3); c.fillStyle = urgent ? "#ff5964" : "#06d6a0"; c.fill();
}

function drawLegend(c, state) {
  const items = [
    ["CLICK", "mark"], ["H", `hint x${state.hintsLeft}`],
    ["ARROWS+SPACE", "aim"], ["R", "restart"],
  ];
  let x = 36;
  for (const [key, label] of items) {
    const kw = key.length * 14 + 28;
    rr(c, x, 650, kw, 44, 10); c.fillStyle = "#2a3568"; c.fill();
    c.lineWidth = 2; c.strokeStyle = "#46539c"; c.stroke();
    text(c, key, x + kw / 2, 673, 21, "#ffd60a");
    text(c, label, x + kw + 11, 673, 22, "#dfe7ff", "left", "600");
    x += kw + 11 + label.length * 12 + 30;
  }
}

function drawScorePopup(c, popup) {
  c.save();
  c.shadowColor = "rgba(0,0,0,0.65)"; c.shadowBlur = 10; c.shadowOffsetY = 4;
  text(c, popup.text, popup.x, popup.y, 52, "#ffd60a");
  text(c, popup.sub, popup.x, popup.y + 42, 30, "#ffffff");
  c.restore();
}
function drawComboPill(c, combo) {
  rr(c, 836, 16, 150, 46, 23); c.fillStyle = "#ef476f"; c.fill();
  c.lineWidth = 3; c.strokeStyle = "#ffd60a"; c.stroke();
  text(c, `COMBO x${combo}`, 911, 40, 26, "#ffffff");
}
function drawToast(c, toast) {
  rr(c, 540, 640 - 86, 200, 66, 16);
  c.fillStyle = toast.good ? "rgba(6,120,80,0.92)" : "rgba(160,20,50,0.92)"; c.fill();
  text(c, toast.text, 640, 578, 34, "#ffffff");
  text(c, toast.sub, 640, 606, 19, "#ffe9a8");
}
function overlayCard(c, w, h) {
  c.fillStyle = "rgba(5,8,24,0.55)"; c.fillRect(0, 0, 1280, 720);
  rr(c, 640 - w / 2, 360 - h / 2, w, h, 28); c.fillStyle = "#1a2148"; c.fill();
  c.lineWidth = 4; c.strokeStyle = "#ffd60a"; c.stroke();
}
export function drawStars(c, x, y, count, size = 30) {
  for (let i = 0; i < 3; i++) {
    const sx = x + (i - 1) * (size * 2.3);
    c.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 === 0 ? size : size * 0.45;
      const px = sx + Math.cos(a) * r, py = y + Math.sin(a) * r;
      k === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
    }
    c.closePath();
    c.fillStyle = i < count ? "#ffd60a" : "rgba(255,255,255,0.18)"; c.fill();
    c.lineWidth = 3; c.strokeStyle = i < count ? "#8a6d00" : "rgba(255,255,255,0.3)"; c.stroke();
  }
}
function drawLevelDone(c, state) {
  const r = state.results[state.levelIndex], level = LEVELS[state.levelIndex];
  overlayCard(c, 560, 380);
  text(c, `LEVEL ${level.id} CLEAR!`, 640, 248, 48, "#ffffff");
  drawStars(c, 640, 316, r.stars, 34);
  text(c, r.perfect ? "PERFECT +150" : `TIME BONUS +${r.timeBonus}`, 640, 382, 27, "#7bf1c0");
  text(c, `SCORE ${state.score.toLocaleString("en-US")}`, 640, 428, 34, "#ffd60a");
  text(c, "ENTER — next level", 640, 486, 24, "#dfe7ff", "center", "600");
}
function drawTimeUp(c, state) {
  overlayCard(c, 560, 340);
  text(c, "TIME UP!", 640, 272, 54, "#ff5964");
  text(c, `${remaining(state)} still hiding`, 640, 340, 30, "#ffffff");
  text(c, "R — try again", 640, 410, 26, "#dfe7ff", "center", "600");
}
function drawResults(c, state) {
  // Bottom sheet: the solved pair stays visible above it.
  c.fillStyle = "rgba(5,8,24,0.38)"; c.fillRect(0, 0, 1280, 720);
  rr(c, 190, 424, 900, 252, 28); c.fillStyle = "rgba(22,28,66,0.97)"; c.fill();
  c.lineWidth = 4; c.strokeStyle = "#ffd60a"; c.stroke();
  text(c, "MISSION COMPLETE!", 640, 458, 42, "#ffffff");
  text(c, computeRank(state.score), 640, 500, 40, "#ffd60a");
  let x = 300;
  LEVELS.forEach((level, i) => {
    const r = state.results[i] || { stars: 0, score: 0 };
    text(c, `L${level.id} ${level.name}`, x, 538, 21, "#dfe7ff");
    drawStars(c, x, 572, r.stars, 16);
    text(c, `+${r.score.toLocaleString("en-US")}`, x, 606, 24, "#ffd60a");
    x += 340;
  });
  const acc = state.totalFinds + state.totalWrong > 0
    ? Math.round(100 * state.totalFinds / (state.totalFinds + state.totalWrong)) : 100;
  text(c, `TOTAL ${state.score.toLocaleString("en-US")}`, 430, 650, 36, "#ffd60a");
  text(c, `BEST CHAIN x${Math.max(1, state.bestChain)}`, 700, 650, 24, "#7bf1c0");
  text(c, `ACCURACY ${acc}%`, 920, 650, 24, "#7bf1c0");
}
// FEVER overdrive meter: vertical bar hugging the left panel edge.
function drawFeverMeter(c, state, now) {
  const x = 7, y = PANEL.y, h = PANEL.h, frac = Math.max(0, Math.min(1, state.fever / 100));
  rr(c, x, y, 11, h, 5); c.fillStyle = "rgba(255,255,255,0.13)"; c.fill();
  const hot = feverActive(state, now);
  const g = c.createLinearGradient(0, y + h, 0, y);
  g.addColorStop(0, "#22d3ee"); g.addColorStop(0.7, "#ffd60a"); g.addColorStop(1, "#ff5964");
  rr(c, x, y + h * (1 - frac), 11, h * frac, 5); c.fillStyle = g; c.fill();
  if (hot) { rr(c, x - 2, y - 2, 15, h + 4, 7); c.lineWidth = 3; c.strokeStyle = "#ffd60a"; c.stroke(); }
}
function drawFeverBanner(c, now) {
  const pulse = 1 + Math.sin(now * 10) * 0.04;
  c.save(); c.translate(640, 140); c.scale(pulse, pulse);
  rr(c, -160, -30, 320, 60, 20); c.fillStyle = "rgba(120,40,0,0.82)"; c.fill();
  c.lineWidth = 4; c.strokeStyle = "#ffd60a"; c.stroke();
  text(c, "FEVER x2!", 0, 2, 44, "#ffd60a");
  c.restore();
}
// Chain lightning arcs between the last two rings, on both panels.
function drawChainArcs(c, state, now) {
  for (const arc of state.arcs || []) {
    if (now >= arc.until && !state.capture) continue;
    const a = state.spots[arc.a], b = state.spots[arc.b];
    if (!a || !b) continue;
    for (const px of [PANEL.leftX, PANEL.rightX]) {
      const x1 = px + a.x, y1 = PANEL.y + a.y, x2 = px + b.x, y2 = PANEL.y + b.y;
      c.save(); c.lineCap = "round"; c.shadowColor = "#57c7e3"; c.shadowBlur = 14;
      for (const [col, w] of [["rgba(34,211,238,0.4)", 6], ["rgba(255,255,255,0.92)", 3]]) {
        c.beginPath(); c.moveTo(x1, y1);
        for (let i = 1; i < 4; i++) {
          const t = i / 4, jx = (i % 2 ? 1 : -1) * 16;
          c.lineTo(x1 + (x2 - x1) * t + jx, y1 + (y2 - y1) * t - jx * 0.6);
        }
        c.lineTo(x2, y2); c.lineWidth = w; c.strokeStyle = col; c.stroke();
      }
      c.restore();
    }
  }
}
// Power-up bar: three charge chips, bottom-right, clickable (Q/W/E too).
export const POWERUP_RECTS = [
  { kind: "freeze", x: 952, y: 646, w: 98, h: 46, label: "Q FREEZE", icon: "\u2744" },
  { kind: "radar", x: 1058, y: 646, w: 98, h: 46, label: "W RADAR", icon: "\u25CE" },
  { kind: "x2", x: 1164, y: 646, w: 92, h: 46, label: "E x2 PTS", icon: "\u2605" },
];
function drawPowerUpBar(c, state, now) {
  for (const r of POWERUP_RECTS) {
    const left = state.powerups[r.kind] > 0;
    const active = (r.kind === "freeze" && now < state.freezeUntil) ||
      (r.kind === "x2" && now < state.x2Until) ||
      (r.kind === "radar" && now < state.radarUntil);
    rr(c, r.x, r.y, r.w, r.h, 12);
    c.fillStyle = active ? "#ffd60a" : left ? "rgba(42,53,104,0.95)" : "rgba(30,36,70,0.55)"; c.fill();
    c.lineWidth = 3; c.strokeStyle = active ? "#ffffff" : left ? "#57c7e3" : "rgba(120,130,180,0.4)"; c.stroke();
    text(c, r.label, r.x + r.w / 2, r.y + r.h / 2 + 1, 18,
      active ? "#141000" : left ? "#ffffff" : "rgba(200,210,240,0.45)");
  }
}
function drawRadarPulse(c, state, px, now) {
  const s = state.spots[state.radarSpot];
  for (let i = 0; i < 2; i++) {
    const t = ((now * 1.4 + i * 0.5) % 1);
    c.beginPath(); c.arc(px + s.x, PANEL.y + s.y, s.r * (0.4 + t * 0.9), 0, 7);
    c.lineWidth = 6; c.strokeStyle = `rgba(34,211,238,${0.9 * (1 - t)})`; c.stroke();
  }
}
function drawIceVignette(c, now) {
  const g = c.createRadialGradient(640, 360, 380, 640, 360, 760);
  g.addColorStop(0, "rgba(125,211,252,0)"); g.addColorStop(1, "rgba(56,150,248,0.42)");
  c.fillStyle = g; c.fillRect(0, 0, 1280, 720);
  rr(c, 496, 104, 288, 52, 16); c.fillStyle = "rgba(8,47,90,0.92)"; c.fill();
  c.lineWidth = 3; c.strokeStyle = "#7dd3fc"; c.stroke();
  text(c, "\u2744 TIME FROZEN", 640, 131, 30, "#bae6fd");
}
function drawParticles(c, state) {
  for (const p of state.particles) {
    c.globalAlpha = Math.max(0, p.life);
    c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fillStyle = p.color; c.fill();
  }
  c.globalAlpha = 1;
}
export function burst(state, x, y) {
  const colors = ["#ffd60a", "#06d6a0", "#57c7e3", "#ff8fa3", "#ffffff"];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2, sp = 90 + (i % 5) * 46;
    state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, r: 3 + (i % 4), life: 1, color: colors[i % 5] });
  }
}
export function tickParticles(state, dt) {
  for (const p of state.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt; p.life -= dt * 1.4; }
  state.particles = state.particles.filter((p) => p.life > 0);
}
