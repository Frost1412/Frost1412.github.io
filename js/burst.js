/* The explosion behind the opening portrait: brush strokes thrown out of the sun, shock rings, streaks and chips of paint.
   It goes off when the curtain rises, then keeps breathing; every few seconds, or on a press, it kicks again. */
const BURST = (() => {
  const TAU = Math.PI * 2, clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v), back = x => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2, BEAT = 3.8;
  const HOT = ['#F4224A', '#F2B70C', '#F8F8F5', '#B3173A', '#F4224A', '#1C8583'], COLD = ['#8E1534', '#4A0D1F', '#17494C', '#B3173A'];
  /* the same paint after the awakening */
  const GOLD = { '#F4224A': '#F2B70C', '#F2B70C': '#FFF1C4', '#F8F8F5': '#F8F8F5', '#B3173A': '#8A5A00', '#1C8583': '#2A1C04', '#8E1534': '#6B4300', '#4A0D1F': '#2E1D02', '#17494C': '#171005' };
  const sprites = {}; let shapes;
  function sprite(color, n) {
    shapes ||= [3, 8, 14, 21].map(seed => new Path2D(MF.paint('strip', 640, 92, { seed, lines: false })[0]));
    return sprites[color + n] ||= (() => { const c = document.createElement('canvas'); c.width = 640; c.height = 92; const g = c.getContext('2d'); g.fillStyle = color; g.fill(shapes[n]); return c; })();
  }
  function make(rear, front) {
    const r = MF.rng(77), g = rear.getContext('2d'), f = front.getContext('2d'); let W, H, X, Y, R, d;
    const strokes = Array.from({ length: 40 }, (_, i) => { const a = (i + r() * .8) / 40 * TAU, words = a > Math.PI * .54 && a < Math.PI * 1.06, left = Math.cos(a) < -.15; return { a, l: words ? .5 + r() * .3 : 1.35 + r() * r() * 2.6, w: words ? .12 + r() * .12 : .13 + r() * .3, c: (left ? COLD : HOT)[r() * (left ? 4 : 6) | 0], n: i % 4, wait: r() * .2, q: r() * TAU, v: .5 + r() }; });
    const streaks = Array.from({ length: 54 }, () => ({ a: r() * TAU, q: r(), v: .28 + r() * .5, l: .1 + r() * .4 }));
    const bits = Array.from({ length: 74 }, (_, i) => ({ a: r() * TAU, q: r(), v: .1 + r() * .22, z: .5 + r() * 1.1, spin: (r() - .5) * 6, near: i < 11, c: HOT[r() * 6 | 0], P: Array.from({ length: 5 }, (_, k) => { const t = k / 5 * TAU + r() * .7, e = .4 + r() * .8; return [Math.cos(t) * e * 1.7, Math.sin(t) * e]; }) }));
    return {
      size(w, h, x, y, radius) { W = w; H = h; X = x; Y = y; R = radius; d = Math.min(1, 1600 / Math.max(w, h)); for (const c of [rear, front]) { c.width = w * d; c.height = h * d; } },
      /* age: seconds since it went off; p: how far the scene has been scrolled; kick: 0..1, an extra push that dies away */
      frame(age, p, time, kick, still, gold) {
        const beat = still ? 9 : age % BEAT, pulse = Math.max(kick, age > BEAT ? Math.exp(-beat * 3.2) * .55 : 0), zoom = 1 + 4.5 * clamp((p - .03) / .9) ** 2.2, fade = 1 - clamp((p - .45) / .45), far = Math.hypot(W, H);
        for (const c of [g, f]) { c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); } if (fade <= 0 || age < 0) return;
        g.translate(X, Y); f.translate(X, Y);
        for (const s of strokes) {
          const e = still ? 1 : back(clamp((age - s.wait) / .62)); if (e <= 0) continue; const l = R * s.l * e * zoom * (1 + (still ? 0 : .035 * Math.sin(time * s.v + s.q)) + pulse * .16), w = R * s.w * zoom ** .7 * (1 + pulse * .12);
          g.save(); g.rotate(s.a + (still ? 0 : .02 * Math.sin(time * .3 * s.v + s.q))); g.globalAlpha = fade; g.drawImage(sprite(gold ? GOLD[s.c] : s.c, s.n), R * .62 * zoom, -w / 2, l, w); g.restore();
        }
        if (still) return;
        g.strokeStyle = '#F8F8F5'; g.lineCap = 'round';
        for (const s of streaks) { const u = (s.q + time * s.v * (1 + pulse)) % 1, a = R * (1.1 + u * u * 4.4) * zoom, b = a + R * s.l * (.3 + u * 1.6) * (1 + pulse); g.globalAlpha = Math.sin(u * Math.PI) * .42 * fade; g.lineWidth = .8 + u * 1.8; g.beginPath(); g.moveTo(Math.cos(s.a) * a, Math.sin(s.a) * a); g.lineTo(Math.cos(s.a) * b, Math.sin(s.a) * b); g.stroke(); }
        for (const [t0, c] of [[0, '#F8F8F5'], [.13, '#F2B70C']]) { const u = clamp((beat - t0) / 1.15); if (u <= 0 || u >= 1) continue; const q = 1 - (1 - u) ** 3; g.globalAlpha = (1 - u) * (age < BEAT ? .85 : .32) * fade; g.strokeStyle = c; g.lineWidth = R * .11 * (1 - u) + .6; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0, 0, (R + far * .72 * q) * zoom, i * 2.1 + t0 * 9, i * 2.1 + t0 * 9 + 1.72); g.stroke(); } }
        const blast = 1 + 5 * Math.exp(-age * 2.4);
        for (const s of bits) {
          s.q += s.v * (blast + pulse * 3) / 60; if (s.q > 1) { s.q -= 1; s.a = (s.a + 2.4) % TAU; } const u = s.q * s.q, c = s.near ? f : g, D = (R * .8 + far * .75 * u) * zoom, z = s.z * (s.near ? 9 + u * 46 : 3 + u * 15), t = time * s.spin + s.a, C = Math.cos(t), N = Math.sin(t), x = Math.cos(s.a) * D, y = Math.sin(s.a) * D, flip = Math.cos(time * s.spin * .7);
          c.globalAlpha = Math.min(1, s.q * 5) * fade * (s.near ? .92 : .85); c.fillStyle = gold ? GOLD[s.c] : s.c; c.beginPath(); for (const [a, b] of s.P) { const v = b * flip; c.lineTo(x + (a * C - v * N) * z, y + (a * N + v * C) * z); } c.fill();
        }
      },
    };
  }
  return { make, sprite };
})();
