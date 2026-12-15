// Tiny WebAudio blips: find chime, wrong buzz, hint ping, win arpeggio.
let ctx = null;
function tone(freq, dur, type = "sine", gain = 0.12, when = 0) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + dur);
    o.connect(g).connect(ctx.destination);
    o.start(ctx.currentTime + when); o.stop(ctx.currentTime + when + dur);
  } catch { /* audio is decoration */ }
}
export const sfx = {
  find(combo) { tone(660 + combo * 60, 0.16); tone(990 + combo * 60, 0.22, "sine", 0.1, 0.07); },
  wrong() { tone(160, 0.22, "sawtooth", 0.08); },
  hint() { tone(1320, 0.14, "triangle", 0.1); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, "triangle", 0.12, i * 0.11)); },
  fever() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.22, "square", 0.06, i * 0.07)); },
  chain(n) { tone(1568 + n * 120, 0.12, "sawtooth", 0.05); tone(2093 + n * 120, 0.16, "sine", 0.09, 0.04); },
  powerup() { tone(1047, 0.14, "triangle", 0.1); tone(1568, 0.2, "triangle", 0.1, 0.08); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, 0.3, "triangle", 0.1, i * 0.14)); },
};
