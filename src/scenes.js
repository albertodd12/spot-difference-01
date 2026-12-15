// Scene painters. Each draws one 600x520 panel; `changed` applies that
// level's differences so the right panel differs exactly at the diff spots.
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); }
function ell(c, x, y, rx, ry, fill, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.fillStyle = fill; c.fill(); }
function star4(c, x, y, r, fill) {
  c.beginPath();
  c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r);
  c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r);
  c.fillStyle = fill; c.fill();
}
function vgrad(c, y0, y1, a, b) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
function shadow(c, x, y, rx, ry) { ell(c, x, y, rx, ry, "rgba(0,0,0,0.25)"); }
function nebula(c, x, y, r, col) { const g = c.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function speckles(c, pts, col, r = 3) { for (const [x, y] of pts) circ(c, x, y, r, col); }
const STARS = [[40,40],[90,90],[210,36],[260,80],[330,44],[400,96],[455,40],[560,120],[30,170],[570,190],[240,150],[380,170]];

export function drawCockpit(c, changed, tier = 0) {
  c.fillStyle = vgrad(c, 0, 520, "#1b2450", "#0d1230"); c.fillRect(0, 0, 600, 520);
  // window with space
  rr(c, 36, 28, 528, 238, 90); c.fillStyle = vgrad(c, 28, 266, "#060a24", "#14205c"); c.fill();
  c.save(); rr(c, 36, 28, 528, 238, 90); c.clip();
  nebula(c, 330, 120, 150, "rgba(124,58,237,0.35)"); nebula(c, 470, 210, 110, "rgba(14,165,233,0.28)"); nebula(c, 120, 220, 90, "rgba(236,72,153,0.22)");
  for (const [x, y] of STARS) star4(c, x, y, 5, "#cfe4ff");
  speckles(c, [[70,200],[180,60],[250,210],[350,180],[430,60],[540,160],[90,140],[300,130],[480,120]], "rgba(220,235,255,0.8)", 2.4);
  // comet with trail (HARD extra diff: comet missing) + tiny satellite
  if (!(changed && tier >= 1)) {
    c.beginPath(); c.moveTo(238, 196); c.quadraticCurveTo(300, 168, 352, 128); c.lineWidth = 5; c.lineCap = "round"; c.strokeStyle = "rgba(160,230,255,0.55)"; c.stroke();
    circ(c, 356, 126, 8, "#e0f7ff"); circ(c, 356, 126, 15, "rgba(160,230,255,0.25)");
  }
  c.save(); c.translate(472, 222); c.rotate(-0.4);
  rr(c, -14, -9, 28, 18, 4); c.fillStyle = "#c7d2fe"; c.fill();
  rr(c, -52, -7, 34, 14, 3); c.fillStyle = "#38bdf8"; c.fill();
  rr(c, 18, -7, 34, 14, 3); c.fillStyle = "#38bdf8"; c.fill();
  circ(c, 0, 0, 5, "#ffd166"); c.restore();
  // planet with ring (diff 0: ring missing)
  circ(c, 150, 128, 46, "#e8875a");
  c.save(); c.beginPath(); c.arc(150, 128, 46, 0, 7); c.clip();
  ell(c, 150, 106, 48, 10, "rgba(255,205,160,0.65)"); ell(c, 150, 132, 48, 9, "rgba(190,90,50,0.55)"); ell(c, 150, 154, 48, 10, "rgba(255,180,130,0.5)");
  ell(c, 178, 128, 26, 46, "rgba(90,30,60,0.35)"); c.restore();
  circ(c, 134, 112, 12, "#f4a97e"); circ(c, 166, 146, 9, "#d9734a");
  if (!changed) { c.beginPath(); c.ellipse(150, 136, 74, 18, -0.32, 0, 7); c.lineWidth = 9; c.strokeStyle = "#ffd166"; c.stroke(); }
  // moon + rocket outside
  circ(c, 300, 74, 20, "#e8ecf7"); circ(c, 292, 68, 5, "#c6cde0"); circ(c, 308, 82, 4, "#c6cde0");
  c.save(); c.translate(408, 150); c.rotate(0.7);
  ell(c, 0, 0, 13, 30, "#f2f5ff"); circ(c, 0, -8, 7, "#57c7e3");
  c.beginPath(); c.moveTo(-13, 18); c.lineTo(-26, 38); c.lineTo(-6, 30); c.fillStyle = "#ef476f"; c.fill();
  c.beginPath(); c.moveTo(13, 18); c.lineTo(26, 38); c.lineTo(6, 30); c.fill();
  ell(c, 0, 40, 7, 14, "#ffb703"); c.restore();
  // star cluster (diff 3: 4 stars -> 2)
  const cluster = changed ? [[512, 58], [540, 84]] : [[500, 52], [528, 44], [512, 82], [544, 76]];
  for (const [x, y] of cluster) star4(c, x, y, 11, "#ffe66d");
  c.beginPath(); c.moveTo(90, 266); c.lineTo(250, 28); c.lineTo(330, 28); c.lineTo(170, 266); c.closePath();
  c.fillStyle = "rgba(190,225,255,0.07)"; c.fill();
  c.restore();
  rr(c, 36, 28, 528, 238, 90); c.lineWidth = 10; c.strokeStyle = "#3d4a8a"; c.stroke();
  for (let i = 0; i < 8; i++) circ(c, 70 + i * 66, 34, 4, "#93a5e8");
  // dashboard
  rr(c, 20, 282, 560, 222, 26); c.fillStyle = vgrad(c, 282, 504, "#2a3568", "#1a2148"); c.fill();
  c.lineWidth = 3; c.strokeStyle = "#46539c"; c.stroke();
  // gauge (diff 1: needle flips side and color)
  drawGauge(c, 470, 368, changed);
  drawGaugeSmall(c, 372, 340, -0.6, "#57c7e3");
  drawGaugeSmall(c, 372, 428, 0.9, "#ffd166");
  // big button (diff 2: red -> blue)
  shadow(c, 330, 448, 40, 10);
  circ(c, 330, 428, 34, "#0d1230");
  circ(c, 330, 424, 30, changed ? "#118ab2" : "#ef476f");
  ell(c, 318, 410, 12, 7, "rgba(255,255,255,0.55)", -0.5);
  c.fillStyle = "#dfe7ff"; c.font = "bold 17px system-ui"; c.textAlign = "center";
  c.fillText("LAUNCH", 330, 486);
  // button rows
  const cols = ["#ffd166", "#06d6a0", "#57c7e3", "#f78c6b", "#c77dff", "#ffd166"];
  // VERY HARD extra diff: one small button shifts hue teal -> green
  if (changed && tier >= 2) cols[2] = "#2fbf71";
  cols.forEach((col, i) => { circ(c, 232 + i * 34, 330, 12, col); circ(c, 232 + i * 34, 366, 12, cols[(i + 3) % 6]); });
  // screen with orbit graph
  rr(c, 216, 392, 76, 62, 8); c.fillStyle = "#0a2e2a"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#06d6a0"; c.stroke();
  c.beginPath(); c.moveTo(224, 440);
  for (let i = 0; i <= 6; i++) c.lineTo(224 + i * 10, 440 - Math.abs(Math.sin(i * 1.2)) * 34);
  c.lineWidth = 3; c.strokeStyle = "#7bf1c0"; c.stroke();
  // levers
  for (const x of [520, 552]) {
    rr(c, x - 6, 436, 12, 52, 6); c.fillStyle = "#93a5e8"; c.fill();
    circ(c, x, 430, 13, x === 520 ? "#ffb703" : "#ef476f");
  }
  // dashboard density: warning stripe, speaker grille, hanging cable, seat
  rr(c, 20, 492, 560, 12, 6); c.fillStyle = "#141b42"; c.fill();
  for (let i = 0; i < 14; i++) { c.save(); rr(c, 20, 492, 560, 12, 6); c.clip(); c.translate(36 + i * 40, 498); c.rotate(0.6); c.fillStyle = i % 2 ? "#ffd166" : "#141b42"; c.fillRect(-12, -9, 24, 18); c.restore(); }
  speckles(c, [[452,452],[468,452],[484,452],[452,466],[468,466],[484,466]], "rgba(10,14,38,0.7)", 4);
  c.beginPath(); c.moveTo(560, 282); c.quadraticCurveTo(520, 340, 556, 392); c.lineWidth = 5; c.strokeStyle = "#57c7e3"; c.stroke();
  rr(c, 58, 330, 120, 160, 34); c.fillStyle = "#3b2d63"; c.fill();
  rr(c, 70, 342, 96, 136, 28); c.fillStyle = "#4c3a7d"; c.fill();
  // astronaut cat (diff 4: chest patch stripes 3 -> 1), focal character scaled up
  c.save(); c.translate(118, 402); c.scale(1.16, 1.16); c.translate(-118, -402);
  drawAstroCat(c, 118, 402, changed); c.restore();
  // sticky notes + mug
  rr(c, 30, 296, 40, 40, 4); c.fillStyle = "#ffe66d"; c.fill();
  rr(c, 30, 344, 40, 40, 4); c.fillStyle = "#ffb3c6"; c.fill();
  c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = 3;
  for (const y of [308, 319, 330]) { c.beginPath(); c.moveTo(37, y); c.lineTo(63, y); c.stroke(); }
  rr(c, 516, 296, 34, 40, 6); c.fillStyle = "#f78c6b"; c.fill();
  c.beginPath(); c.arc(556, 316, 11, -1.2, 1.2); c.lineWidth = 6; c.strokeStyle = "#f78c6b"; c.stroke();
}
function drawGauge(c, x, y, changed) {
  circ(c, x, y, 48, "#101736"); c.lineWidth = 5; c.strokeStyle = "#93a5e8";
  c.beginPath(); c.arc(x, y, 48, 0, 7); c.stroke();
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI * 0.75 + i * Math.PI * 0.25;
    c.beginPath(); c.moveTo(x + Math.cos(a) * 36, y + Math.sin(a) * 36);
    c.lineTo(x + Math.cos(a) * 43, y + Math.sin(a) * 43);
    c.lineWidth = 3; c.strokeStyle = i > 4 ? "#ef476f" : "#dfe7ff"; c.stroke();
  }
  const na = changed ? Math.PI * 1.85 : Math.PI * 1.15;
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(na) * 38, y + Math.sin(na) * 38);
  c.lineWidth = 6; c.lineCap = "round"; c.strokeStyle = changed ? "#06d6a0" : "#ef476f"; c.stroke();
  circ(c, x, y, 7, "#ffd166");
  c.fillStyle = "#dfe7ff"; c.font = "bold 15px system-ui"; c.textAlign = "center";
  c.fillText("FUEL", x, y + 68);
}
function drawGaugeSmall(c, x, y, ang, col) {
  circ(c, x, y, 26, "#101736"); c.lineWidth = 4; c.strokeStyle = "#93a5e8";
  c.beginPath(); c.arc(x, y, 26, 0, 7); c.stroke();
  const a = Math.PI * 1.5 + ang;
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 19, y + Math.sin(a) * 19);
  c.lineWidth = 4; c.lineCap = "round"; c.strokeStyle = col; c.stroke();
  circ(c, x, y, 4, "#ffd166");
}
function drawAstroCat(c, x, y, changed) {
  shadow(c, x, y + 92, 52, 10);
  rr(c, x - 34, y + 6, 68, 84, 30); c.fillStyle = "#eef2ff"; c.fill();
  rr(c, x - 34, y + 6, 68, 84, 30); c.lineWidth = 3; c.strokeStyle = "#b9c4ea"; c.stroke();
  circ(c, x, y - 26, 40, "rgba(150,210,255,0.35)");
  circ(c, x, y - 24, 29, "#f4a259");
  for (const s of [-1, 1]) {
    c.beginPath(); c.moveTo(x + s * 24, y - 44); c.lineTo(x + s * 30, y - 66); c.lineTo(x + s * 8, y - 52);
    c.fillStyle = "#f4a259"; c.fill();
  }
  circ(c, x - 11, y - 28, 4, "#20242e"); circ(c, x + 11, y - 28, 4, "#20242e");
  ell(c, x, y - 16, 5, 4, "#ef476f");
  c.beginPath(); c.arc(x, y - 12, 8, 0.3, Math.PI - 0.3); c.lineWidth = 3; c.strokeStyle = "#20242e"; c.stroke();
  circ(c, x, y - 26, 40, "rgba(0,0,0,0)");
  c.beginPath(); c.arc(x, y - 26, 40, 0, 7); c.lineWidth = 5; c.strokeStyle = "#dfe7ff"; c.stroke();
  // chest patch stripes (diff 4)
  rr(c, x - 20, y + 22, 40, 34, 7); c.fillStyle = "#22306e"; c.fill();
  const stripes = changed ? 1 : 3;
  for (let i = 0; i < stripes; i++) { rr(c, x - 14, y + 28 + i * 10, 28, 6, 3); c.fillStyle = "#ffd166"; c.fill(); }
  ell(c, x - 44, y + 44, 13, 26, "#eef2ff", 0.5); ell(c, x + 44, y + 44, 13, 26, "#eef2ff", -0.5);
}

export function drawUndersea(c, changed, tier = 0) {
  c.fillStyle = vgrad(c, 0, 520, "#0b5e7a", "#06344d"); c.fillRect(0, 0, 600, 520);
  for (let i = 0; i < 5; i++) {
    c.beginPath(); c.moveTo(60 + i * 120, 0); c.lineTo(110 + i * 120, 0); c.lineTo(60 + i * 120, 300); c.lineTo(10 + i * 120, 300);
    c.fillStyle = "rgba(160,230,255,0.07)"; c.fill();
  }
  // background rock silhouettes + plankton + jellyfish
  c.beginPath(); c.moveTo(0, 520); c.lineTo(0, 330); c.quadraticCurveTo(70, 280, 120, 360); c.quadraticCurveTo(150, 440, 110, 520); c.closePath();
  c.fillStyle = "rgba(4,40,60,0.55)"; c.fill();
  c.beginPath(); c.moveTo(600, 520); c.lineTo(600, 300); c.quadraticCurveTo(530, 260, 500, 350); c.quadraticCurveTo(480, 450, 520, 520); c.closePath();
  c.fillStyle = "rgba(4,40,60,0.45)"; c.fill();
  speckles(c, [[60,90],[150,60],[240,200],[420,180],[520,240],[90,330],[470,320],[200,300],[560,120],[330,60]], "rgba(200,245,255,0.55)", 2.6);
  // HARD extra diff: the small jellyfish is missing
  const jellies = changed && tier >= 1 ? [[516, 150, 1]] : [[516, 150, 1], [64, 120, 0.7]];
  for (const [jx, jy, js] of jellies) {
    c.save(); c.translate(jx, jy); c.scale(js, js);
    c.beginPath(); c.arc(0, 0, 26, Math.PI, 0); c.fillStyle = "rgba(244,160,220,0.75)"; c.fill();
    c.lineCap = "round";
    for (const dx of [-18, -6, 6, 18]) { c.beginPath(); c.moveTo(dx, 2); c.quadraticCurveTo(dx - 8, 26, dx + 4, 48); c.lineWidth = 5; c.strokeStyle = "rgba(244,160,220,0.65)"; c.stroke(); }
    circ(c, -8, -12, 4, "rgba(255,255,255,0.8)"); c.restore();
  }
  // small background fish school
  // VERY HARD extra diff: one small background fish is missing
  const school = changed && tier >= 2 ? [[210, 84], [244, 70], [424, 132], [150, 250]]
    : [[210, 84], [244, 70], [392, 150], [424, 132], [150, 250]];
  for (const [fx, fy] of school) drawFish(c, fx, fy, 0.42, "rgba(140,220,240,0.75)");
  // sandy floor
  c.beginPath(); c.moveTo(0, 452);
  for (let x = 0; x <= 600; x += 60) c.quadraticCurveTo(x + 30, 436 + (x % 120 === 0 ? 0 : 14), x + 60, 452);
  c.lineTo(600, 520); c.lineTo(0, 520); c.fillStyle = "#e6c98a"; c.fill();
  // porthole lab dome right
  ell(c, 492, 452, 96, 88, "#8fb8c9"); ell(c, 492, 452, 96, 88, "rgba(0,0,0,0)");
  circ(c, 492, 420, 40, "#bdeaf7"); c.lineWidth = 8; c.strokeStyle = "#5d8aa0";
  c.beginPath(); c.arc(492, 420, 40, 0, 7); c.stroke();
  circ(c, 478, 428, 13, "#f4a259"); circ(c, 474, 424, 3, "#20242e"); circ(c, 486, 424, 3, "#20242e");
  rr(c, 448, 488, 88, 16, 6); c.fillStyle = "#5d8aa0"; c.fill();
  // fish school (diff 0: orange fish missing)
  drawFish(c, 300, 110, 1, "#ffd166"); drawFish(c, 356, 142, 0.8, "#57c7e3"); drawFish(c, 262, 152, 0.7, "#c77dff");
  if (!changed) drawFish(c, 176, 140, 1.25, "#ff8c42");
  drawFish(c, 452, 96, 0.9, "#06d6a0"); drawFish(c, 96, 220, 0.8, "#ffd166");
  // turtle
  ell(c, 392, 238, 46, 30, "#2a9d6e"); ell(c, 392, 232, 34, 22, "#35b87f");
  circ(c, 444, 230, 13, "#7fd6a8"); circ(c, 448, 226, 3, "#20242e");
  ell(c, 362, 262, 16, 8, "#7fd6a8", 0.6); ell(c, 424, 262, 16, 8, "#7fd6a8", -0.6);
  // bubble column (diff 2: 5 bubbles -> 2)
  const bubbles = changed ? [[330, 250, 9], [338, 206, 12]] : [[330, 262, 8], [322, 230, 11], [336, 196, 9], [328, 164, 13], [340, 128, 8]];
  for (const [x, y, r] of bubbles) {
    circ(c, x, y, r, "rgba(190,240,255,0.35)");
    c.beginPath(); c.arc(x, y, r, 0, 7); c.lineWidth = 2; c.strokeStyle = "rgba(220,250,255,0.8)"; c.stroke();
    circ(c, x - r * 0.35, y - r * 0.35, r * 0.25, "rgba(255,255,255,0.85)");
  }
  // diver with lamp (diff 3: lamp glow off)
  c.save(); c.translate(104, 300); c.scale(1.14, 1.14); c.translate(-104, -300);
  drawDiver(c, 104, 300, changed); c.restore();
  // anemone tufts on the floor
  for (const [ax, acol] of [[240, "#ff8fab"], [392, "#c77dff"], [60, "#ffb703"]]) {
    c.lineCap = "round";
    for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(ax + i * 7, 486); c.quadraticCurveTo(ax + i * 10, 462, ax + i * 13, 448); c.lineWidth = 6; c.strokeStyle = acol; c.stroke(); circ(c, ax + i * 13, 448, 4.5, acol); }
  }
  // coral (diff 1: pink -> purple) + seaweed
  drawCoral(c, 446, 478, changed ? "#9d4edd" : "#ff5d8f");
  drawCoral(c, 210, 486, "#ff8c42");
  for (const x of [36, 58, 548, 572]) drawSeaweed(c, x, 492, 90 + (x % 3) * 22);
  // treasure chest (diff 4: gem green -> red)
  shadow(c, 118, 500, 58, 9);
  rr(c, 66, 448, 104, 52, 8); c.fillStyle = "#8a5a33"; c.fill();
  rr(c, 66, 428, 104, 30, 14); c.fillStyle = "#a06a3c"; c.fill();
  rr(c, 110, 428, 16, 72, 4); c.fillStyle = "#ffd166"; c.fill();
  circ(c, 118, 464, 11, changed ? "#ef476f" : "#06d6a0");
  circ(c, 114, 460, 4, "rgba(255,255,255,0.8)");
  // starfish (diff 5: 5 arms -> 4 arms, drawn as points count)
  drawStarfish(c, 300, 474, changed ? 4 : 5);
  // shells + pebbles
  for (const [x, y] of [[252, 500], [356, 506], [420, 498], [36, 508]]) ell(c, x, y, 13, 8, "#f7d6e0");
  for (const [x, y] of [[180, 512], [330, 514], [520, 512]]) ell(c, x, y, 16, 7, "#b8a888");
}
function drawFish(c, x, y, s, col) {
  c.save(); c.translate(x, y); c.scale(s, s);
  ell(c, 0, 0, 30, 17, col);
  c.beginPath(); c.moveTo(-26, 0); c.lineTo(-46, -16); c.lineTo(-46, 16); c.fillStyle = col; c.fill();
  ell(c, 4, 6, 16, 8, "rgba(255,255,255,0.35)");
  circ(c, 16, -4, 4.5, "#20242e"); circ(c, 17.5, -5.5, 1.6, "#fff");
  c.beginPath(); c.arc(24, 4, 6, 0.4, 2.2); c.lineWidth = 2.5; c.strokeStyle = "rgba(0,0,0,0.4)"; c.stroke();
  c.restore();
}
function drawDiver(c, x, y, changed) {
  if (!changed) {
    const g = c.createRadialGradient(x + 52, y - 34, 4, x + 52, y - 34, 74);
    g.addColorStop(0, "rgba(255,240,170,0.85)"); g.addColorStop(1, "rgba(255,240,170,0)");
    c.fillStyle = g; c.beginPath(); c.arc(x + 52, y - 34, 74, 0, 7); c.fill();
  }
  ell(c, x, y + 34, 17, 40, "#22306e", 0.25);
  circ(c, x + 8, y - 22, 24, "rgba(150,210,255,0.4)");
  circ(c, x + 8, y - 20, 16, "#f2c094");
  c.beginPath(); c.arc(x + 8, y - 22, 24, 0, 7); c.lineWidth = 5; c.strokeStyle = "#ffd166"; c.stroke();
  rr(c, x + 34, y - 44, 26, 16, 6); c.fillStyle = "#3d4a8a"; c.fill();
  circ(c, x + 58, y - 36, 8, changed ? "#5d6b96" : "#fff3b0");
  ell(c, x - 26, y + 6, 10, 28, "#22306e", 0.7);
  ell(c, x - 8, y + 82, 20, 9, "#ffd166", 0.4); ell(c, x + 22, y + 78, 20, 9, "#ffd166", -0.3);
  rr(c, x - 30, y - 6, 14, 44, 7); c.fillStyle = "#93a5e8"; c.fill();
}
function drawCoral(c, x, y, col) {
  c.lineCap = "round";
  for (const [dx, h, w] of [[0, 74, 15], [-26, 52, 12], [26, 58, 12], [-44, 34, 9], [44, 38, 9]]) {
    c.beginPath(); c.moveTo(x + dx, y); c.quadraticCurveTo(x + dx * 1.3, y - h * 0.6, x + dx * 1.5, y - h);
    c.lineWidth = w; c.strokeStyle = col; c.stroke();
    circ(c, x + dx * 1.5, y - h, w * 0.55, col);
  }
}
function drawSeaweed(c, x, y, h) {
  c.beginPath(); c.moveTo(x, y);
  c.bezierCurveTo(x - 14, y - h * 0.35, x + 14, y - h * 0.65, x - 4, y - h);
  c.lineWidth = 11; c.lineCap = "round"; c.strokeStyle = "#1f9d6e"; c.stroke();
}
function drawStarfish(c, x, y, arms) {
  c.beginPath();
  for (let i = 0; i < arms * 2; i++) {
    const a = -Math.PI / 2 + i * Math.PI / arms, r = i % 2 === 0 ? 30 : 14;
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
  }
  c.closePath(); c.fillStyle = "#ff9f1c"; c.fill();
  circ(c, x, y, 5, "#e07b00");
  for (let i = 0; i < arms; i++) {
    const a = -Math.PI / 2 + i * 2 * Math.PI / arms;
    circ(c, x + Math.cos(a) * 18, y + Math.sin(a) * 18, 3.5, "#e07b00");
  }
}

export function drawMars(c, changed, tier = 0) {
  c.fillStyle = vgrad(c, 0, 520, "#2b1055", "#7597de"); c.fillRect(0, 0, 600, 520);
  c.fillStyle = vgrad(c, 0, 330, "#1a0b38", "#5b2a86"); c.fillRect(0, 0, 600, 330);
  for (const [x, y] of STARS) star4(c, x, y * 0.8, 4.5, "#e6dcff");
  // star cluster (diff 6: missing)
  if (!changed) for (const [x, y] of [[74, 56], [102, 42], [88, 84], [118, 74]]) star4(c, x, y, 10, "#ffe66d");
  // moons (diff 1: small moon missing)
  circ(c, 428, 78, 34, "#f4e9d8"); circ(c, 416, 66, 7, "#d9c9ae"); circ(c, 442, 92, 5, "#d9c9ae");
  if (!changed) { circ(c, 502, 58, 17, "#e8dcc4"); circ(c, 496, 52, 4, "#cbb894"); }
  // Earth in the sky + distant skyline silhouettes with lit windows
  circ(c, 196, 70, 22, "#3a86ff"); ell(c, 188, 62, 12, 8, "#2fbf71", -0.4); ell(c, 206, 80, 10, 7, "#2fbf71", 0.3);
  c.beginPath(); c.arc(196, 70, 22, 0, 7); c.lineWidth = 3; c.strokeStyle = "rgba(190,225,255,0.8)"; c.stroke();
  for (const [bx, bw, bh] of [[16, 54, 150], [216, 44, 110], [404, 58, 140], [540, 48, 120]]) {
    rr(c, bx, 330 - bh, bw, bh, 8); c.fillStyle = "rgba(30,16,64,0.85)"; c.fill();
    for (let wy = 330 - bh + 16; wy < 316; wy += 24) for (let wx = bx + 10; wx < bx + bw - 8; wx += 18)
      if ((wx + wy) % 3 !== 0) { rr(c, wx, wy, 9, 12, 2); c.fillStyle = "rgba(255,214,120,0.6)"; c.fill(); }
  }
  // mountains + ground
  c.beginPath(); c.moveTo(0, 330); c.lineTo(90, 238); c.lineTo(180, 330); c.lineTo(300, 252); c.lineTo(420, 330); c.lineTo(510, 262); c.lineTo(600, 330);
  c.lineTo(600, 520); c.lineTo(0, 520); c.fillStyle = "#8a3b2e"; c.fill();
  c.beginPath(); c.moveTo(0, 396);
  for (let x = 0; x <= 600; x += 75) c.quadraticCurveTo(x + 38, 380 + (x % 150 === 0 ? 0 : 16), x + 75, 396);
  c.lineTo(600, 520); c.lineTo(0, 520); c.fillStyle = "#c1553b"; c.fill();
  for (const [x, y, r] of [[70, 470, 22], [250, 500, 30], [540, 486, 18], [380, 462, 14]]) ell(c, x, y, r, r * 0.36, "#a84a33");
  // habitat building with lit windows (diff 0: 6 lit -> 3 lit)
  rr(c, 84, 168, 118, 176, 14); c.fillStyle = "#e8e2f4"; c.fill();
  rr(c, 84, 168, 118, 176, 14); c.lineWidth = 3; c.strokeStyle = "#9a8fc0"; c.stroke();
  rr(c, 76, 150, 134, 26, 12); c.fillStyle = "#ef476f"; c.fill();
  const lit = changed ? [0, 2, 5] : [0, 1, 2, 3, 4, 5];
  for (let i = 0; i < 6; i++) {
    const wx = 102 + (i % 2) * 52, wy = 192 + Math.floor(i / 2) * 46;
    rr(c, wx, wy, 34, 30, 6); c.fillStyle = lit.includes(i) ? "#ffe66d" : "#4a4470"; c.fill();
  }
  rr(c, 124, 308, 38, 36, 8); c.fillStyle = "#5b2a86"; c.fill();
  // sign with arrow (diff 2: arrow flips)
  rr(c, 322, 108, 10, 120, 4); c.fillStyle = "#6b4a3a"; c.fill();
  rr(c, 262, 84, 132, 56, 12); c.fillStyle = "#ffd166"; c.fill();
  c.lineWidth = 4; c.strokeStyle = "#8a5a00"; c.stroke();
  c.fillStyle = "#5b2a86"; c.font = "bold 26px system-ui"; c.textAlign = "center";
  c.fillText("MARS-9", 318, 112);
  const dir = changed ? -1 : 1;
  c.beginPath();
  c.moveTo(318 - 26 * dir, 128); c.lineTo(318 + 14 * dir, 128); c.lineTo(318 + 14 * dir, 120);
  c.lineTo(318 + 34 * dir, 132); c.lineTo(318 + 14 * dir, 144); c.lineTo(318 + 14 * dir, 136);
  c.lineTo(318 - 26 * dir, 136); c.closePath(); c.fillStyle = "#ef476f"; c.fill();
  // flag (diff 5: flag flips side)
  rr(c, 326, 286, 7, 96, 3); c.fillStyle = "#dfe7ff"; c.fill();
  c.beginPath();
  if (!changed) { c.moveTo(333, 290); c.quadraticCurveTo(362, 282, 384, 292); c.quadraticCurveTo(362, 304, 333, 314); }
  else { c.moveTo(326, 290); c.quadraticCurveTo(297, 282, 275, 292); c.quadraticCurveTo(297, 304, 326, 314); }
  c.closePath(); c.fillStyle = "#06d6a0"; c.fill();
  star4(c, changed ? 302 : 356, 300, 8, "#ffffff");
  // glass dome with plants (diff 4: 3 plants -> 1)
  ell(c, 168, 452, 92, 14, "#8a3b2e");
  c.beginPath(); c.arc(168, 452, 84, Math.PI, 0); c.fillStyle = "rgba(170,225,255,0.32)"; c.fill();
  c.lineWidth = 5; c.strokeStyle = "#cfeaff"; c.stroke();
  const plants = changed ? [168] : [126, 168, 210];
  for (const px of plants) {
    c.beginPath(); c.moveTo(px, 452); c.quadraticCurveTo(px - 4, 420, px, 398);
    c.lineWidth = 7; c.lineCap = "round"; c.strokeStyle = "#1f9d6e"; c.stroke();
    ell(c, px - 13, 414, 13, 7, "#2fbf71", -0.6); ell(c, px + 13, 406, 13, 7, "#2fbf71", 0.6);
    circ(c, px, 394, 8, "#ff5d8f");
  }
  // rover (diff 3: antenna light red -> green)
  shadow(c, 472, 492, 76, 11);
  rr(c, 404, 420, 136, 46, 14); c.fillStyle = "#e8e2f4"; c.fill();
  rr(c, 404, 420, 136, 46, 14); c.lineWidth = 3; c.strokeStyle = "#9a8fc0"; c.stroke();
  rr(c, 428, 392, 62, 34, 10); c.fillStyle = "#57c7e3"; c.fill();
  circ(c, 448, 409, 8, "#123"); circ(c, 472, 409, 8, "#123");
  c.beginPath(); c.moveTo(512, 420); c.lineTo(528, 372); c.lineWidth = 6; c.lineCap = "round"; c.strokeStyle = "#dfe7ff"; c.stroke();
  circ(c, 530, 366, 13, changed ? "#06d6a0" : "#ef476f");
  circ(c, 526, 362, 4, "rgba(255,255,255,0.85)");
  for (const wx of [428, 472, 516]) {
    circ(c, wx, 478, 21, "#333a55"); circ(c, wx, 478, 10, "#93a5e8");
  }
  rr(c, 404, 438, 136, 10, 5); c.fillStyle = "#ffd166"; c.fill();
  // path lights + dust drifts + small second dome
  for (const [lx, ly] of [[250, 452], [356, 470], [452, 452]]) {
    // HARD extra diff: the middle path light is off
    const off = changed && tier >= 1 && lx === 356;
    if (!off) { circ(c, lx, ly, 16, "rgba(255,220,130,0.28)"); circ(c, lx, ly, 6, "#ffe9a8"); }
    else circ(c, lx, ly, 6, "#5d4a3a");
    rr(c, lx - 2, ly + 4, 4, 16, 2); c.fillStyle = "#6b4a3a"; c.fill();
  }
  ell(c, 320, 512, 90, 10, "rgba(230,160,110,0.35)"); ell(c, 90, 506, 70, 9, "rgba(230,160,110,0.3)");
  c.beginPath(); c.arc(566, 452, 40, Math.PI, 0); c.fillStyle = "rgba(170,225,255,0.28)"; c.fill();
  c.lineWidth = 4; c.strokeStyle = "#cfeaff"; c.stroke();
  // VERY HARD extra diff: small dome flower shifts pink -> purple
  circ(c, 566, 428, 9, changed && tier >= 2 ? "#9d4edd" : "#ff5d8f");
  ell(c, 552, 440, 11, 6, "#2fbf71", -0.6); ell(c, 580, 440, 11, 6, "#2fbf71", 0.6);
  // astronaut silhouette + crates
  circ(c, 286, 438, 17, "#eef2ff"); rr(c, 270, 452, 32, 42, 13); c.fillStyle = "#eef2ff"; c.fill();
  circ(c, 286, 438, 11, "#57c7e3");
  rr(c, 548, 438, 40, 40, 6); c.fillStyle = "#a06a3c"; c.fill();
  rr(c, 556, 404, 32, 32, 6); c.fillStyle = "#c08552"; c.fill();
}
export const PAINTERS = { cockpit: drawCockpit, undersea: drawUndersea, mars: drawMars };
