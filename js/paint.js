/* The painted set behind every scene: one canvas between the sky and the stage. Each scene has a motif of its own, made of the
   same dry brush strokes as the opening, and the scroll paints it in and wipes it away.
   Places are in % of the width and height, sizes in % of the height; m = the same on an upright screen (sizes in % of the width). */
const PAINT = (() => {
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v), k = (p, a, b) => clamp((p - a) / (b - a)), mix = (a, b, u) => a + (b - a) * u, ease = x => 1 - (1 - x) ** 3, sway = x => (x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2), TAU = Math.PI * 2, over = x => 1 + 2.1 * (x - 1) ** 3 + 1.1 * (x - 1) ** 2;
  let cv, g, W = 1, H = 1, d = 1, up = false, U = 1, dirty = false, night = false; const suns = {}, sets = {};
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)), pick = (a, i) => a[i % a.length];

  const dye = c => { if (!night) return c; const v = parseInt(c.slice(1), 16), l = (v >> 16) * .3 + (v >> 8 & 255) * .59 + (v & 255) * .11; return l < 14 ? c : l < 66 ? '#3A2503' : l < 105 ? '#6B4300' : l < 215 ? (v & 1 ? '#F2B70C' : '#B57F00') : '#FFF1C4'; }; // black and gold after the awakening

  /* ---------- the brushes ---------- */
  function stroke(x, y, a, len, w, color, n, e, alpha = 1) { // e: how much of it has been painted
    if (e <= 0 || alpha <= .004) return; const s = BURST.sprite(dye(color), n % 4), v = Math.min(1, e); g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = alpha; g.drawImage(s, 0, 0, 640 * v, 92, 0, -w / 2, len * v, w); g.restore();
  }
  function sun(x, y, r, [a, b], alpha) {
    if (night && a !== '#0D0803') { a = '#F2B70C'; b = '#4A2C02'; }
    if (r < 1 || alpha <= .004) return; const s = suns[a + b] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const q = c.getContext('2d'), f = q.createRadialGradient(205, 190, 20, 256, 256, 252); f.addColorStop(0, a); f.addColorStop(1, b); q.fillStyle = f; q.beginPath(); q.arc(256, 256, 253, 0, TAU); q.fill(); return c; })();
    g.globalAlpha = alpha; g.drawImage(s, x - r, y - r, r * 2, r * 2);
  }
  function glow(x, y, r, color, alpha) {
    if (night) color = '#C27A00';
    if (alpha <= .004) return; const s = suns[color] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'), f = q.createRadialGradient(128, 128, 0, 128, 128, 128), [R, G, B] = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)); for (let i = 0; i <= 8; i++) f.addColorStop(i / 8, `rgba(${R},${G},${B},${((1 - i / 8) ** 2.2).toFixed(3)})`); q.fillStyle = f; q.fillRect(0, 0, 256, 256); return c; })();
    g.globalAlpha = alpha; g.globalCompositeOperation = 'lighter'; g.drawImage(s, x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over';
  }
  /* an arc by a dry brush: hairs that start and stop on their own */
  function arc(x, y, r, a, len, w, color, e, alpha, seed) {
    if (e <= 0 || alpha <= .004) return; g.strokeStyle = dye(color); g.globalAlpha = alpha; g.lineCap = 'round'; const n = 7; for (let i = 0; i < n; i++) { const u = i / (n - 1) - .5, j = Math.abs(Math.sin(seed * 9.1 + i * 3.7)), c = Math.sin(seed * 5.3 + i * 2.1), v = len * e * (1 - j * .22 * Math.abs(u) * 2); g.lineWidth = w / n * (1.25 + .5 * c); g.beginPath(); g.arc(x, y, Math.max(1, r + u * w), a + j * .07, a + j * .07 + v); g.stroke(); }
  }
  /* strokes thrown out of a centre; shorter and darker towards the words */
  function burst(id, { n = 30, cols, dim, words, seed = 7, len = [1, 2.4], wide = [.14, .34], span }) {
    return sets[id] ||= (() => { const r = MF.rng(seed), [a0, a1] = span || [0, TAU]; return range(n, i => { const a = a0 + (i + r() * .7) / n * (a1 - a0), near = words && Math.cos(a - words[0]) > Math.cos(words[1]); return { a, l: near ? .35 + r() * .35 : mix(len[0], len[1], r() ** 1.6), w: mix(wide[0], wide[1], r()), c: near ? pick(dim, r() * 9 | 0) : pick(cols, i * 7 % 11), j: i, d: r() * .4, q: r() * TAU, v: .5 + r() }; }); })();
  }
  function throwOut(S, x, y, R, e, z, t, still, tint) { for (const s of S) { const v = still ? e : over(clamp((e - s.d * .55) / .6)); if (v <= 0) continue; stroke(x + Math.cos(s.a) * R * .7, y + Math.sin(s.a) * R * .7, s.a + (still ? 0 : .02 * Math.sin(t * .35 * s.v + s.q)), R * s.l * v * (1 + (still ? 0 : .04 * Math.sin(t * s.v + s.q)) + z * .9), R * s.w * (1 - z * .4), tint ? tint(s) : s.c, s.j, 1, (still ? e : 1) * (1 - z)); } }

  /* ---------- the motifs: (p, time, still, extra) ---------- */
  const at = (x, y, mxx, my) => (up ? [mxx * W / 100, my * H / 100] : [x * W / 100, y * H / 100]);
  const RIDGE = [[.16, 20, 7.5, '#0E3A3C', 61], [.32, 13, 6, '#0A2B2E', 72], [.6, 5.5, 4.5, '#061C1E', 84]];
  const scenes = {
    /* a sun comes up behind the promise */
    vow(p, t, still) {
      const e = sway(k(p, 0, .5)), z = ease(k(p, .82, 1)), [x] = at(50, 0, 50, 0), y = H * mix(1.5, up ? 1.12 : 1.2, e) + z * H * .2, R = U * (up ? 74 : 48) * (1 + z * .3), v = 1 - z;
      glow(x, y, R * 2.7, '#C2570C', .55 * e * v); throwOut(burst('vow', { n: 40, span: [Math.PI, TAU], cols: ['#5E1420', '#7A4300', '#0F3B40', '#8E1534', '#3D2503', '#0D4A4C'], len: [.7, 1.7], wide: [.1, .24], seed: 5 }), x, y, R, e, z, t, still); sun(x, y, R, ['#FFC83A', '#D1341F'], v);
      range(3, i => arc(x, y, R * (1.12 + i * .14 + (still ? 0 : .012 * Math.sin(t * .7 + i))), Math.PI * (1.08 + i * .1), Math.PI * (.62 - i * .1), U * (1 - i * .24), i === 1 ? '#F8F8F5' : '#F2B70C', sway(k(p, .16 + i * .07, .6 + i * .07)), .8 * v, i + 2));
    },
    /* the land between Hanoi and Lecce slides by in layers */
    road(p, t, still, { pan = 0, S = W * 4 } = {}) {
      const a = k(p, 0, .1) * (1 - k(p, .95, 1)); if (!a) return; const far = pan / Math.max(1, S - W), L = up ? 1.6 : 1;
      const s1 = [(up ? .62 : .9) * W - pan * .5, H * (up ? .6 : .5)], s2 = [W * (up ? .52 : .77) + (S - W - pan) * .5, H * (up ? .66 : .5)];
      glow(...s1, U * 74, '#B3173A', .5 * a); sun(...s1, U * (up ? 40 : 33), ['#FF5B4A', '#8E1534'], a * .96); glow(...s2, U * 80, '#C27A00', .55 * a); sun(...s2, U * (up ? 44 : 38), ['#FFD45A', '#D9620F'], a * (.98));
      const s3 = [S * (up ? .506 : .605) - pan, H * (up ? .72 : .38)]; glow(...s3, U * 66, '#0E8F82', .6 * a); sun(...s3, U * (up ? 34 : 29), ['#35CDBB', '#0A4A4C'], a);
      if (Math.abs(s2[0] - W * .6) < W * 1.4) throwOut(burst('lecce' + up, { n: 26, cols: ['#F2B70C', '#F8F8F5', '#F4224A', '#1C8583', '#B3560C'], dim: ['#5E3A05', '#0F3B40'], words: up ? [-Math.PI / 2, .75] : [Math.PI, 1.05], seed: 23, len: [.7, 1.5], wide: [.1, .24] }), ...s2, U * (up ? 40 : 35), sway(k(p, .6, .84)) * a, k(p, .95, 1), t, still);
      for (const [sp, h, amp, c, seed] of RIDGE) { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 24; x += 24) { const u = (x + pan * sp) / (H * L); g.lineTo(x, H - U * (h + amp * (MF.noise(u * 1.7, seed, 3) * 2 + .7 * Math.sin(u * 2.3 + seed)))); } g.lineTo(W + 24, H); g.fill(); }
      for (let i = 0; i < 15; i++) { const x = ((i * 137 + 40) % 190) / 100 * W + W * .05 - pan * (.42 + i % 3 * .16), v = still ? .4 : (t * (.012 + i % 4 * .004) + i * .37) % 1, y = H * mix(.86, .04, v), z = U * (1 + i % 3 * .55); if (x < -60 || x > W + 60) continue; const f = Math.sin(v * Math.PI) * a; glow(x, y, z * 6.5, '#FF8A1F', .55 * f); g.globalAlpha = f; g.fillStyle = '#FFC45A'; g.beginPath(); g.moveTo(x - z, y - z * 1.3); g.lineTo(x + z, y - z * 1.3); g.lineTo(x + z * .72, y + z * 1.1); g.lineTo(x - z * .72, y + z * 1.1); g.fill(); }
    },
    /* pages fanned out behind the book */
    codex(p, t, still) {
      const e = k(p, .02, .42), z = k(p, .86, 1), [x, y] = at(66, 47, 50, 32), v = 1 - z, B = up ? .62 : 1; glow(x, y, U * 78, '#0E8F82', .6 * ease(e) * v); sun(x + U * 9 * B, y - U * 4, U * 39 * (up ? 1 : 1) * ease(k(e, 0, .6)), ['#2FD9C6', '#075550'], .95 * v);
      const C = ['#0B5B57', '#F8F8F5', '#19B5A5', '#F2B70C', '#0A3F3F', '#19B5A5', '#F8F8F5', '#0E8F82', '#F4224A', '#0B5B57', '#19B5A5']; C.forEach((c, i) => { const s = sway(k(e, i * .05, .5 + i * .05)), a = -2.05 + i * .225 + (still ? 0 : .012 * Math.sin(t * .6 + i)); stroke(x + Math.cos(a) * U * 12, y + Math.sin(a) * U * 10, a, U * (44 + (i * 37 % 5) * 6 + Math.max(0, Math.cos(a)) * 26) * (up ? .8 : 1), U * (9 + i * 5 % 5), c, i, s, v); });
    },
    /* a chart that grows out of the floor */
    finance(p, t, still) {
      const e = k(p, .02, .5), z = k(p, .85, 1), v = 1 - z, x0 = up ? 0 : .4, C = ['#17502D', '#2F8F4E', '#F8F8F5', '#1F6A3B', '#F2B70C', '#4FBF6B', '#17502D', '#4FBF6B', '#F8F8F5', '#2F8F4E', '#F2B70C', '#4FBF6B']; glow(W * (up ? .5 : .7), H * .62, U * 84, '#2F8F4E', .55 * ease(e) * v);
      C.forEach((c, i) => { const s = still ? e : over(clamp((e - i * .045) / .5)), h = U * (26 + i * 5.6 + 13 * Math.sin(i * 2.4)) * (1 + (still ? 0 : .02 * Math.sin(t * .9 + i))); stroke(W * (x0 + (1 - x0) * (i + .5) / 12), H + U * 3, -Math.PI / 2 + .035 * Math.sin(i * 5), h * Math.max(0, s), U * (up ? 9 : 8.4), c, i, 1, v); });
    },
    /* rings of sound that leave the mouth */
    vox(p, t, still, { color = '#BB66D1' } = {}) {
      const e = ease(k(p, .02, .16)), v = e * (1 - k(p, .9, 1)), [x, y] = at(72, 39, 72, 34); glow(x, y, U * 70, color, .5 * v); if (still) return;
      for (let i = 0; i < 6; i++) { const u = (t * .16 + i / 6) % 1; arc(x, y, U * (6 + u * (up ? 70 : 104)), Math.PI * (.8 + u * .06), Math.PI * (.4 - u * .12), U * (.5 + 1.5 * (1 - u)), i % 3 ? color : '#F8F8F5', 1, Math.sin(u * Math.PI) * .5 * v, i); }
    },
    /* a colourless burst that takes its colours back while the easel is mended; then the sun of the giant */
    masterpets(p, t, still, { mend = 0, wake = 0 } = {}) {
      const e = k(p, .02, .22), z = k(p, .88, 1), v = 1 - z, [x, y] = at(69, 45, 50, 31), R = U * (up ? 34 : 31), w = ease(wake), S = R * (1 + w * .22), words = up ? [Math.PI / 2, .95] : [Math.PI, .8]; glow(x, y, U * 92, '#2C6BD6', .55 * ease(e) * v); glow(x, y, U * 88, '#C2760C', .6 * mend * v);
      const C = ['#FF6B57', '#FFC53A', '#3E8BFF', '#F8F8F5', '#2EC4A6', '#FFC53A', '#E8457A', '#F8F8F5', '#3E8BFF', '#FF8A1F', '#FF6B57'], o = { n: 36, cols: ['#1A2A55', '#24386E', '#2E4684', '#17244A'], dim: ['#101C3E', '#17244A'], words, seed: 27, len: [.8, 1.9], wide: [.12, .28] }; if (mend < 1) throwOut(burst('mp0', o), x, y, R, e, z, t, still); throwOut(burst('mp1', { ...o, cols: C, dim: ['#1F4FA8', '#7A3B12', '#1B3C86'] }), x, y, S, mend, z, t, still);
      sun(x, y, S * ease(e), ['#3D538F', '#14213F'], v); sun(x, y, S * sway(mend), w > .5 ? ['#FFD45A', '#E0600F'] : ['#FFD96A', '#F08A1C'], v); range(2, i => arc(x, y, S * (1.1 + i * .15), (still ? 0 : t * (i ? -.14 : .18)) + i * 2, TAU * .36, U * (1.4 - i * .5), i ? '#FFC53A' : '#F8F8F5', mend, .85 * v, i + 6));
      if (wake > 0 && wake < 1 && !still) range(16, i => { const s = clamp(wake * 1.5 - i * .025), a = i * 2.4, d = S * (.3 + s * (1 + i % 4 * .22)), r = U * (1.1 + i % 3 * .8) * (1 - s * .4), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d * .8 + s * s * U * 34; g.globalAlpha = (1 - s) * v; g.fillStyle = dye(i % 3 ? '#CFA883' : '#8A6148'); g.beginPath(); range(5, j => g.lineTo(X + Math.cos(a + s * 5 + j * 1.257) * r * (1 + .3 * Math.sin(j * 5 + i)), Y + Math.sin(a + s * 5 + j * 1.257) * r)); g.fill(); });
      const n = sway(k(p, .1, .22)); range(2, i => stroke(W + U * 4, up ? U * (26 - i * 9) : H - U * (4 + i * 8), Math.PI + (i ? -.012 : .012), up ? W * 1.1 : W * .31 + U * (80 - i * 5), U * (up ? 15 : 15), '#060B1C', i + 1, n - i * .06, v)); // ink under the numbers
    },
    /* the grooves of the record, laid down by hand */
    maestro(p, t, still) {
      const e = k(p, .02, .5), z = k(p, .86, 1), v = 1 - z, [x, y] = at(67, 52, 50, 30), C = ['#F2B70C', '#F4224A', '#F8F8F5', '#7A4300', '#F2B70C', '#8E1534', '#E3A900', '#F8F8F5', '#4A2C02']; glow(x, y, U * 86, '#C27A00', .55 * ease(e) * v);
      C.forEach((c, i) => arc(x, y, U * (29 + i * 6.4) * (1 + z * .6), i > 1 && !up ? -1.5 + i * .09 + (still ? 0 : .16 * Math.sin(t * .5 + i * 1.3)) : i * 2.3 + (still ? 0 : t * (i % 2 ? -.1 : .07)), i > 1 && !up ? 2.5 - .5 * Math.sin(i * 4) : TAU * (.34 + .13 * Math.sin(i * 4)), U * (5.4 - i * .24), c, sway(k(e, i * .05, .55 + i * .05)), (i > 5 ? .62 : .92) * v, i + 3));
    },
    /* one sweep of the brush for every road */
    side(p, t, still, { rows = [] } = {}) {
      const C = ['#F4224A', '#F2B70C', '#19B5A5', '#BB66D1', '#FB5500']; rows.forEach(([y, h, from], i) => { const s = sway(k(p, .14 + i * .05, .38 + i * .05)), z = k(p, .8 + i * .015, .95 + i * .012), L = up ? W * .9 : W - from + U * 1; stroke(W + U * 4, y + h / 2, Math.PI + .02 * Math.sin(i * 3) + (still ? 0 : .003 * Math.sin(t * .8 + i)), L, h * 1.12, C[i], i, s, (1 - z) * (up ? .34 : .94)); });
    },
    /* the colours of whoever stands there */
    archetypes(p, t, still, { mixOf = [0, 0, 0], cols } = {}) {
      const e = k(p, .02, .24), z = k(p, .92, 1), five = sway(k(p, .74, .84)), [x, y] = at(50, 50, 50, 38), q = mixOf, kick = Math.sin(clamp(q[2]) * Math.PI) * .16, now = q[2] > .5 ? q[1] : q[0], P = [['#F0479F', '#F8F8F5', '#7A1A52', '#F2B70C', '#4A1236'], ['#8F7BFF', '#F8F8F5', '#3B2C8C', '#19B5A5', '#221856'], ['#FF8A1F', '#F8F8F5', '#8E3B05', '#F4224A', '#4A1D05']][now]; glow(x, y, U * 92, P[0], .5 * ease(e) * (1 - z));
      throwOut(burst('arch', { n: 34, cols: [0, 1, 2, 3, 4], dim: [2, 4], words: [2.62, .42], seed: 31, len: [.7, 1.9], wide: [.12, .3] }), x, y, U * (up ? 34 : 33) * (1 + kick) * (1 - five * .42), e, z, t, still, s => (s.c === undefined ? P[0] : P[s.c])); sun(x, y, U * (up ? 34 : 33) * ease(e) * (1 + kick), [P[0], P[2]], (1 - z) * (1 - five));
    },
    /* the arena takes the colours of whoever stands in it; ink runs in from the right for the words */
    trial(p, t, still, { foe = 0, gate, over } = {}) {
      const M = scenes.trial, key = `${foe}${over || ''}`; if (M.key !== key) { M.at = M.key ? t : -9; M.key = key; } const n = still ? 1 : clamp((t - M.at) / .8), e = k(p, .1, .5) * ease(n), z = k(p, .86, 1), v = 1 - z, C = [['#FB5500', '#5E0F0A', '#F2B70C', '#F8F8F5', '#F4224A', '#FF9A2E', '#8E150C'], ['#8F7BFF', '#2B1258', '#19B5A5', '#F8F8F5', '#BB66D1', '#5A35B8', '#3A1670'], ['#F2B70C', '#4A2F00', '#F4224A', '#F8F8F5', '#5C7CFF', '#FFD45A', '#7A1420']][foe];
      if (over) { const [x, y] = at(74, 50, 50, 27), R = U * (up ? 32 : 31), w = over === 1; glow(x, y, U * 90, w ? '#C27A00' : '#5E0F1A', .7 * e * v); throwOut(burst(w ? 'won' : 'lost', { n: 40, cols: w ? ['#F2B70C', '#F8F8F5', '#F4224A', '#C27A00', '#19B5A5', '#8F7BFF', '#FF8A1F'] : ['#4A0D1F', '#1A0408', '#6B0C1D', '#2A0A10'], dim: w ? ['#5E3A05', '#7A4300'] : ['#1A0408', '#2A0A10'], words: up ? [Math.PI / 2, .9] : [Math.PI, .8], seed: 12, len: [.8, 2.1], wide: [.1, .24] }), x, y, R, e, z, t, still); sun(x, y, R * e, w ? ['#FFD45A', '#D9620F'] : ['#8E1534', '#1A0408'], v); return; }
      const [x, y] = at(26, 50, 50, 31), R = U * (up ? 38 : 36); glow(x, y, U * 88, C[0], .6 * e * v); throwOut(burst('trial' + foe, { n: 34, cols: C, seed: 17 + foe * 5, len: [.9, 2.1], wide: [.12, .3] }), x, y, R, e, z, t, still); sun(x, y, R * e, [C[0], C[6]], v); range(2, i => arc(x, y, R * (1.16 + i * .16), t * (i ? -.12 : .16) * (still ? 0 : 1) + i * 2, TAU * .34, U * (1.5 - i * .5), i ? C[2] : '#F8F8F5', e, .85 * v, i + 4));
      const q = sway(k(p, .16, .46)); range(up ? 7 : 9, i => { const s = q - Math.abs(i - 3) * .02; if (up) stroke(W * (i + .5) / 7, H + U * 2, -Math.PI / 2, H * (gate ? .53 : .47) + (i % 3) * U * 3, W * .24, '#07090B', i, s, v); else stroke(W + U * 3, H * (i + .5) / 7, Math.PI + .1, W * (gate ? .5 : .49) + (i * 5 % 4) * U * 3.4 + i * U * (gate ? 2 : 1.6), H * .235, '#07090B', i, s, v); });
    },
    bonds(p, t, still) {
      const e = k(p, .02, .42), z = k(p, .92, 1), [x, y] = at(25, 52, 50, 28), R = U * (up ? 36 : 38); glow(x, y, U * 82, '#1D8A66', .6 * ease(e) * (1 - z)); throwOut(burst('bonds', { n: 32, cols: ['#37C98B', '#F8F8F5', '#F2B70C', '#0F5A48', '#F4224A', '#1D8A66'], dim: ['#0A3A33', '#0F5A48'], words: [0, .95], seed: 19, len: [.8, 1.8], wide: [.12, .28] }), x, y, R, e, z, t, still); sun(x, y, R * ease(k(e, 0, .7)), ['#5FE0A8', '#0E5C49'], 1 - z);
    },
    /* the opening answered: the sun behind the words, eclipsed */
    end(p, t, still) {
      const e = k(p, .06, .62), [x, y] = at(50, 50, 50, 50), R = U * (up ? 46 : 45), b = still ? 0 : .5 + .5 * Math.sin(t * .9); glow(x, y, R * 2.7, '#E08A00', (.6 + b * .14) * ease(e)); throwOut(burst('end', { n: 52, cols: ['#F2B70C', '#F8F8F5', '#F4224A', '#C27A00', '#1C8583', '#8E1534', '#FFD45A'], seed: 41, len: [.8, 2.2], wide: [.08, .22] }), x, y, R, e, 0, t, still);
      sun(x, y, R * 1.03 * ease(k(e, 0, .5)), ['#FFF1C4', '#F2B70C'], 1); sun(x, y, R * .985 * ease(k(e, 0, .5)), ['#0D0803', '#020202'], 1); range(3, i => arc(x, y, R * (.9 - i * .07), i * 2 + (still ? 0 : t * (i % 2 ? .12 : -.09)), TAU * .4, U * (.5 - i * .1), '#F2B70C', sway(k(e, .3 + i * .1, .8 + i * .1)), .55, i));
    },
  };
  /* where the light of the sky falls in each scene */
  const LIGHT = { title: [.62, .5], vow: [.5, .02], road: [.76, .5], quests: [.5, .5], codex: [.68, .55], finance: [.7, .35], vox: [.76, .6], masterpets: [.69, .45], maestro: [.67, .5], side: [.95, .5], archetypes: [.5, .52], trial: [.32, .56], bonds: [.25, .5], end: [.5, .5] };

  return {
    light: id => LIGHT[id] || [.6, .5], more: {},
    size(w, h) { cv ||= document.getElementById('paint'); g ||= cv.getContext('2d'); W = w; H = h; up = w < h; U = up ? w / 100 : Math.min(h, w * .5625) / 100; d = Math.min(1, 1600 / Math.max(w, h)); cv.width = w * d; cv.height = h * d; },
    clear() { night = document.documentElement.classList.contains('is-awake'); if (!dirty) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); dirty = false; },
    draw(id, p, t, still) { const f = scenes[id]; if (!f) return; dirty = true; g.setTransform(d, 0, 0, d, 0, 0); f(p, t, still, PAINT.more[id]); g.globalAlpha = 1; },
  };
})();
