/* "Per aspera": the music of this site, written and synthesised here from nothing but arithmetic.
   node tools/per-aspera.mjs out.wav   (then encode it to audio/per-aspera.m4a)
   The file holds .25 s of the loop's end, the loop, and .25 s of its start, so a player can loop inside it without a seam. */
import fs from 'fs';
const SR = 44100, BPM = 92, BEAT = 60 / BPM, BARS = 36, LEN = Math.round(BARS * 4 * BEAT * SR), PRE = SR / 4, TAU = Math.PI * 2;
let seed = 1412, side = NaN, gl = 0, gr = 0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, hz = n => 440 * 2 ** ((n - 69) / 12), at = (bar, beat = 0) => Math.round((bar * 4 + beat) * BEAT * SR);
const bus = () => [new Float32Array(LEN), new Float32Array(LEN)], put = (b, i, v, pan) => { if (pan !== side) { side = pan; gl = Math.cos((pan + 1) * Math.PI / 4); gr = Math.sin((pan + 1) * Math.PI / 4); } if (i >= LEN) i -= LEN; b[0][i] += v * gl; b[1][i] += v * gr; };

/* ---------- the score ---------- */
const C = { Em: [40, 52, 55, 59], C: [36, 52, 55, 60], D: [38, 54, 57, 62], G: [43, 50, 55, 59], Am: [45, 52, 57, 60], B: [35, 51, 54, 59] };
const CH = 'Em Em C D Em G Am B | Em C G D Am Em C B | Em D C G Am C D B | Em C G D Am Em C B | Em C Am B'.replace(/\|/g, '').split(/\s+/);
const VOW = [[59, 2], [64, 1], [66, 1], [67, 3], [66, .5], [64, .5], [62, 2], [67, 1], [69, 1], [66, 3], [0, 1], [64, 1.5], [69, .5], [72, 1], [71, 1], [67, 2.5], [66, .5], [64, 1], [64, 1], [67, 1], [66, 1], [64, 1], [63, 3], [0, 1]];
const CLIMB = [[64, 1], [67, 1], [71, 2], [69, 1.5], [71, .5], [69, 1], [66, 1], [67, 1], [72, 1], [76, 2], [74, 2.5], [71, .5], [67, 1], [69, 1], [72, 1], [76, 2], [76, 1], [74, 1], [72, 2], [74, 1.5], [76, .5], [78, 2], [75, 2], [78, 1], [71, 1]];
const STARS = [[71, 2], [76, 1], [78, 1], [79, 3], [78, .5], [76, .5], [74, 1], [79, 1], [83, 2], [81, 3], [78, 1], [76, 1], [81, 1], [84, 1.5], [83, .5], [83, 2], [79, 1], [76, 1], [79, 1.5], [81, .5], [79, 1], [76, 1], [78, 2], [75, 2]];
const REST = [[64, 4], [67, 2], [64, 2], [60, 2], [57, 2], [59, 4]];
const line = (notes, bar, f) => { let b = 0; for (const [n, d] of notes) { if (n) f(n, at(bar, b), d * BEAT, b); b += d; } };

/* ---------- the instruments ---------- */
const cello = bus(), choir = bus(), choirHum = bus(), low = bus(), quick = bus(), brass = bus(), drum = bus(), air = bus();
/* a bowed string: harmonics weighed by the resonances of a wooden body, with vibrato that arrives late */
const body = f => .25 + 1.1 * Math.exp(-(((f - 230) / 90) ** 2)) + .9 * Math.exp(-(((f - 440) / 130) ** 2)) + .65 * Math.exp(-(((f - 820) / 260) ** 2)) + .75 * Math.exp(-(((f - 1700) / 600) ** 2)) + .28 * Math.exp(-(((f - 2900) / 700) ** 2));
function bow(n, s, len, vol, pan = 0, from = n) {
  const N = Math.round((len + .16) * SR), f = hz(n), H = Math.min(26, 9000 / f | 0), A = Array.from({ length: H }, (_, k) => body(f * (k + 1)) / (k + 1) ** .92 * Math.exp(-k * f / 4200)), P = A.map(() => rnd() * TAU); let ph = 0, nz = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR, env = Math.min(1, t / .09) ** .8 * Math.min(1, (N - i) / (SR * .17)) * (.82 + .18 * Math.sin(Math.PI * Math.min(1, t / len))), vib = Math.min(1, Math.max(0, (t - .22) / .5)) * .0065 * Math.sin(TAU * 5.4 * t), slide = (hz(from) / f - 1) * Math.exp(-t * 38);
    ph += TAU * f * (1 + vib + slide) / SR; let v = 0; for (let k = 0; k < H; k++) v += A[k] * Math.sin(ph * (k + 1) + P[k]); nz += .25 * ((rnd() * 2 - 1) - nz); put(cello, s + i, (v * (1 + vib * 14) + nz * .16 * (1 + 2 * Math.exp(-t * 22))) * env * vol, pan);
  }
}
const blep = (p, d) => p < d ? (p /= d, p + p - p * p - 1) : p > 1 - d ? (p = (p - 1) / d, p * p + p + p + 1) : 0;
/* many slightly different saws make a section */
function section(b, n, s, len, { vol, many = 5, spread = 9, atk = .3, rel = .5, vib = .004, width = .7, cut = 0, bright = 0, decay = 0 }) {
  for (let q = 0; q < many; q++) {
    const N = Math.round((len + rel) * SR), late = rnd() * atk * .25, f = hz(n) * 2 ** ((rnd() * 2 - 1) * spread / 1200), rate = 4.7 + rnd() * 1.3, vp = rnd() * TAU, pan = many > 1 ? (q / (many - 1) * 2 - 1) * width : 0; let p = rnd(), y = 0, z = 0, drift = 0;
    for (let i = 0; i < N; i++) {
      const t = i / SR - late; if (t < 0) continue; let e = Math.min(1, t / atk); e = e * e * (3 - 2 * e) * Math.min(1, (N - i) / (rel * SR)); if (decay) e *= Math.exp(-t / decay); drift += .0004 * ((rnd() * 2 - 1) * .02 - drift);
      const d = f * (1 + vib * Math.sin(TAU * rate * t + vp) * Math.min(1, t * 1.6) + drift) / SR; p += d; if (p > 1) p -= 1; let v = 2 * p - 1 - blep(p, d);
      if (cut) { const a = 1 - Math.exp(-TAU * (cut + bright * e) / SR); y += a * (v - y); z += a * (y - z); v = z; } put(b, s + i, v * e * vol / Math.sqrt(many), pan);
    }
  }
}
function hit(s, vol, f0 = 92, f1 = 44, len = .9, pan = 0) { let ph = 0, y = 0; for (let i = 0; i < len * SR; i++) { const t = i / SR; ph += TAU * (f1 + (f0 - f1) * Math.exp(-t * 24)) / SR; y += .12 * ((rnd() * 2 - 1) - y); put(drum, s + i, (Math.sin(ph) * Math.exp(-t * 4.6 / len) + y * 2.2 * Math.exp(-t * 34)) * vol * Math.min(1, i / 40), pan); } }
function cymbal(s, len, vol, swell) { let a = 0, b2 = 0; for (let i = 0; i < len * SR; i++) { const t = i / SR, u = t / len, x = rnd() * 2 - 1; a += .55 * (x - a); b2 += .3 * (a - b2); put(air, s + i, (a - b2) * vol * (swell ? u ** 3 * Math.min(1, (1 - u) * 40) : Math.exp(-t * 3.4 / len) * Math.min(1, i / 60)), Math.sin(t * 2.1) * .4); } }

/* ---------- the performance ---------- */
let was = 0; const sing = (notes, bar, vol, down = 0) => { was = 0; line(notes, bar, (n, s, d) => { n -= down; bow(n, s, d, vol, -.12, was && Math.abs(was - n) < 5 ? was : n); was = n; }); };
sing([[40, 4], [47, 4], [43, 4], [45, 4], [52, 4], [50, 4], [48, 4], [47, 4]], 0, .085); sing(VOW, 8, .2); sing(CLIMB, 16, .2); sing(STARS, 24, .2, 12); sing(REST, 32, .17);
CH.forEach((name, bar) => {
  const c = C[name], s = at(bar), L = 4 * BEAT, part = bar < 8 ? 0 : bar < 16 ? 1 : bar < 24 ? 2 : bar < 32 ? 3 : 4, grow = (bar % 8) / 8;
  section(low, c[0], s, L, { vol: [.1, .13, .17, .24, .12][part], many: 4, spread: 7, atk: .25, rel: .5, cut: 260, bright: part === 3 ? 420 : 160 });
  if (part !== 3) c.slice(1).forEach(n => section(choirHum, n, s, L, { vol: [.05, .07, .08, 0, .08][part] + (part === 0 ? grow * .03 : 0), many: 5, spread: 13, atk: .7, rel: .9, vib: .005 }));
  if (part >= 2 && part < 4) c.slice(1).forEach(n => { section(choir, n, s, L, { vol: part === 3 ? .15 : .04 + grow * .1, many: 6, spread: 14, atk: .22, rel: .6, vib: .006, width: .9 }); if (part === 3) section(choir, n + 12, s, L, { vol: .09, many: 5, spread: 14, atk: .22, rel: .6, vib: .006, width: .95 }); });
  if (part >= 1 && part < 4) for (let e = 0; e < 8; e++) { const k = [0, 2, 1, 2, 3, 2, 1, 2][e], n = c[k] + (k ? 0 : 12); section(quick, n, at(bar, e / 2), .16, { vol: [0, .05, .1 + grow * .04, .13][part] * (e % 4 ? .8 : 1.15), many: 3, spread: 8, atk: .012, rel: .12, vib: 0, cut: 700, bright: 2200, decay: .13, width: .6 }); if (part === 3) section(quick, n + 12, at(bar, e / 2 + .25), .1, { vol: .06, many: 2, spread: 8, atk: .01, rel: .1, vib: 0, cut: 900, bright: 2600, decay: .1, width: .8 }); }
  if (part === 3) [c[0] + 12, c[1], c[3]].forEach(n => section(brass, n, s, L * .92, { vol: .085, many: 3, spread: 6, atk: .09, rel: .25, vib: .002, cut: 350, bright: 1500, width: .5 }));
  // the heart, then the drums
  if (part === 0 || part === 4) { hit(s, .22, 70, 42, .5); hit(at(bar, .5), .13, 64, 40, .5); }
  if (part === 1) { hit(s, .36); if (bar % 2) hit(at(bar, 2.5), .2); }
  if (part === 2) { [0, 1.5, 2, 3].forEach(b => hit(at(bar, b), (.3 + grow * .2) * (b ? .75 : 1), 100, 46, .7, b % 2 ? .3 : -.2)); if (bar % 8 === 7) for (let q = 0; q < 16; q++) hit(at(bar, q / 4), .1 + q * .026, 120, 58, .35, q % 2 ? .4 : -.4); }
  if (part === 3) { [0, .75, 1.5, 2, 2.75, 3.5].forEach((b, i) => hit(at(bar, b), b === 0 ? .72 : b === 2 ? .55 : .3, 104, 44, b % 2 ? .6 : 1, i % 2 ? .35 : -.25)); if (bar % 4 === 0) cymbal(s, 3.6, .22); if (bar % 8 === 7) for (let q = 8; q < 16; q++) hit(at(bar, q / 4), .16, 126, 60, .3, q % 2 ? .4 : -.4); }
});
line(STARS, 24, (n, s, d) => section(choir, n, s, d * .98, { vol: .2, many: 7, spread: 15, atk: .1, rel: .4, vib: .007, width: .5 })); line(CLIMB, 16, (n, s, d, b) => b >= 16 && section(choir, n - 12, s, d, { vol: .1, many: 6, spread: 14, atk: .14, rel: .4, vib: .006, width: .5 }));
cymbal(at(23), 4 * BEAT, .3, true); cymbal(at(15, 2), 2 * BEAT, .1, true); cymbal(at(32), 4.5, .16);

/* ---------- the room ---------- */
/* voices become voices through the formants of a vowel */
function vowel(b, F) { for (const ch of b) { const src = Float32Array.from(ch); ch.fill(0); for (const [f, bw, g] of F) { const w = TAU * f / SR, r = Math.sin(w) / (2 * f / bw), a0 = 1 + r, b0 = r / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - r) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let pass = 0; pass < 2; pass++) for (let i = pass ? 0 : LEN - SR; i < LEN; i++) { const x = src[i], y = b0 * (x - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; if (pass) ch[i] += y * g; } } } }
vowel(choir, [[320, 260, .8], [760, 150, 2.6], [1180, 170, 1.7], [2750, 260, .75], [3500, 400, .4]]); vowel(choirHum, [[270, 220, 1.6], [420, 130, 2.2], [880, 160, .8], [2400, 300, .16]]);
const MIX = [[cello, 1.12, .34], [choir, 1.1, .5], [choirHum, .62, .8], [low, 1, .12], [quick, 2.9, .3], [brass, 1, .32], [drum, .95, .2], [air, .8, .35]], dry = bus(), send = bus();
for (const [b, g, w] of MIX) for (let c = 0; c < 2; c++) for (let i = 0; i < LEN; i++) { dry[c][i] += b[c][i] * g; send[c][i] += b[c][i] * g * w; }
/* a hall: eight crossed delays; it runs round the loop twice so the end rings into the start */
const D = [1687, 1931, 2203, 2503, 2767, 3067, 3449, 3821].map(n => new Float32Array(n)), G = D.map(d => 10 ** (-3 * d.length / SR / 3.1)), lp = new Float32Array(8), pos = new Int32Array(8), wet = bus(), o = new Float32Array(8), gap = Math.round(.024 * SR);
for (let i = -7 * SR; i < LEN; i++) { const j = (((i - gap) % LEN) + LEN) % LEN; let sum = 0; for (let k = 0; k < 8; k++) { const v = D[k][pos[k]]; lp[k] += .52 * (v - lp[k]); o[k] = lp[k] * G[k]; sum += o[k]; } for (let k = 0; k < 8; k++) { D[k][pos[k]] = o[k] - sum / 4 + send[k & 1][j] * .5; if (++pos[k] === D[k].length) pos[k] = 0; } if (i >= 0) { wet[0][i] = o[0] - o[2] + o[4] - o[6]; wet[1][i] = o[1] - o[3] + o[5] - o[7]; } }

/* ---------- the master: rumble out, loud parts held gently, written as 16 bit ---------- */
const mix = [0, 1].map(c => { const y = new Float32Array(LEN); let lo = 0; for (let i = -SR; i < LEN; i++) { const j = (i + LEN) % LEN, x = dry[c][j] + wet[c][j] * .9; lo += .0045 * (x - lo); if (i >= 0) y[i] = x - lo; } return y; });
let top = 0; for (const y of mix) for (let i = 0; i < LEN; i++) top = Math.max(top, Math.abs(y[i])); const gain = 1.55 / top; for (const y of mix) for (let i = 0; i < LEN; i++) y[i] = Math.tanh(y[i] * gain) * .88;
const total = LEN + 2 * PRE, w = Buffer.alloc(44 + total * 4); w.write('RIFF', 0); w.writeUInt32LE(36 + total * 4, 4); w.write('WAVEfmt ', 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(2, 22); w.writeUInt32LE(SR, 24); w.writeUInt32LE(SR * 4, 28); w.writeUInt16LE(4, 32); w.writeUInt16LE(16, 34); w.write('data', 36); w.writeUInt32LE(total * 4, 40);
for (let i = 0; i < total; i++) for (let c = 0; c < 2; c++) w.writeInt16LE(Math.round(mix[c][(i - PRE + LEN) % LEN] * 32767), 44 + i * 4 + c * 2); fs.writeFileSync(process.argv[2] || 'per-aspera.wav', w);
/* a report, by section: loudness, and each instrument's share */
const rms = (b, a, z) => { let e = 0; for (const y of b) for (let i = a; i < z; i++) e += y[i] * y[i]; return Math.sqrt(e / 2 / (z - a)); }, names = ['cello', 'choir', 'hum', 'low', 'quick', 'brass', 'drum', 'air'];
console.log('loop', LEN / SR, 's, peak before', top.toFixed(2)); [[0, 8], [8, 16], [16, 24], [24, 32], [32, 36]].forEach(([a, z]) => console.log(`bars ${a}-${z}`, 'level', (20 * Math.log10(rms(mix, at(a), at(z)))).toFixed(1), 'dB |', MIX.map(([b, g], i) => names[i] + ' ' + (rms(b, at(a), at(z)) * g).toFixed(3)).join(' ')));
