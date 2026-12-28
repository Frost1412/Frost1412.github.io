/* mf.js: sơn, giấy rách, nền cạo, menu quạt, tấm trắng quét. Không cần thư viện. */
const MF = (() => {
  const { PI, abs, min, max, hypot, floor, ceil, round, sin, cos, atan2, sqrt } = Math;
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), mix = (a, b, t) => a + (b - a) * t, n1 = v => v.toFixed(1).replace(/\.0$/, '');
  const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (x, y, s) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const ease = t => t * t * (3 - 2 * t);
  const noise = (x, y, s) => { const i = floor(x), j = floor(y), u = ease(x - i), v = ease(y - j); return mix(mix(hash(i, j, s), hash(i + 1, j, s), u), mix(hash(i, j + 1, s), hash(i + 1, j + 1, s), u), v) - .5; };

  /* 1. Trường số -> đường viền vector (marching squares). F < 0 là bên trong, viền chạy ngược chiều kim đồng hồ. */
  const CASES = [, 'LT', 'TR', 'LR', 'RB', 'LTRB', 'TB', 'LB', 'BL', 'BT', 'TRBL', 'BR', 'RL', 'RT', 'TL'];
  function trace(F, nx, ny, s, least) {
    const go = new Map(), loops = [];
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const k = j * nx + i, c = CASES[(F[k] < 0) + 2 * (F[k + 1] < 0) + 4 * (F[k + nx + 1] < 0) + 8 * (F[k + nx] < 0)] || '', E = { T: 2 * k, L: 2 * k + 1, R: 2 * k + 3, B: 2 * (k + nx) };
      for (let q = 0; q < c.length; q += 2) go.set(E[c[q]], E[c[q + 1]]);
    }
    const at = e => { const k = e >> 1, v = e & 1, m = v ? k + nx : k + 1, t = F[k] / (F[k] - F[m]); return [(k % nx + (v ? 0 : t) - 2) * s, (((k / nx) | 0) + (v ? t : 0) - 2) * s]; };
    for (const e0 of [...go.keys()]) {
      const P = []; let e = e0, area = 0;
      while (go.has(e)) { P.push(at(e)); const n = go.get(e); go.delete(e); e = n; }
      P.forEach((p, i) => { const q = P[(i + 1) % P.length]; area += p[0] * q[1] - q[0] * p[1]; });
      if (P.length < 4 || abs(area) / 2 < least) continue;
      const K = [P[0]]; let from = 0;                                       // bỏ điểm thừa: chỉ giữ điểm khi dây cung mới lệch khỏi đường thật quá 1/5 ô
      for (let i = 1; i < P.length - 1; i++) { const q = P[from], n = P[i + 1], dx = n[0] - q[0], dy = n[1] - q[1], l = (hypot(dx, dy) || 1) * s * .2; for (let m = from + 1; m <= i; m++) if (abs(dx * (P[m][1] - q[1]) - dy * (P[m][0] - q[0])) > l) { K.push(P[i]); from = i; break; } }
      loops.push({ P: K, area: -area / 2 });
    }
    return loops;
  }
  const poly = P => 'M' + P.map(p => n1(p[0]) + ' ' + n1(p[1])).join('L') + 'Z';
  const dot = (x, y, l, r) => `M${n1(x - l)} ${n1(y)}a${n1(l)} ${n1(r)} 0 1 0 ${n1(2 * l)} 0a${n1(l)} ${n1(r)} 0 1 0 ${n1(-2 * l)} 0Z`;
  const line = (x0, y0, x1, y1, t) => `M${n1(x0)} ${n1(y0 + t)}L${n1(x1)} ${n1(y1 + t * .5)}L${n1(x1)} ${n1(y1)}L${n1(x0)} ${n1(y0)}Z`;

  /* 2. Hình khối. Trả về { d: khoảng cách có dấu tới hình lý tưởng, a: độ gồ ghề, l: cỡ gồ, dry: độ khô, u, v: toạ độ lông cọ } (px).
        hair = độ dài tia sơn bắn vuông góc với mép, more = nét phụ vẽ thêm */
  const SHAPES = {
    band: (x, y, w, h) => { const L = w - h * .62, q = clamp((x - L + h * .9) / (h * .9)), dy = abs(y - h / 2) - h * .335, dx = x - L; return { d: dx > 0 && dy > -h * .2 ? hypot(dx, dy + h * .2) - h * .2 : max(dy, dx), a: h * (.075 + .2 * q), l: h * (.3 - .04 * q), dry: h * .5 * q * q, u: x / (h * .5), v: y / (h * .05) }; },
    strip: (x, y, w, h) => { const q = clamp((x - w * .55) / (w * .42)), g = max(3, h * .1); return { d: max(abs(y - h / 2) - h / 2 + g, x - w * .97), a: h * .02, l: h * .5, dry: h * 1.25 * q ** 1.6, u: x / (h * .55), v: y / (h * .06) }; },
    tag: (x, y, w, h, o) => { const k = o.skew ?? .36, e = w / 2 - h * k / 2 - 2 - abs(x + (y - h / 2) * k - w / 2), q = clamp(1 - e / (h * .3)); return { d: max(abs(y - h / 2) - h * .42, -e), a: h * .035, l: h * .35, dry: h * .3 * q, u: x / (h * .6), v: y / (h * .13) }; },
    blot: (x, y, w, h, o) => { let d = 1e9, R = 1; for (const [a, b, c, e, r0, r1] of o.spine) { const vx = c - a, vy = e - b, t = clamp(((x - a) * vx + (y - b) * vy) / (vx * vx + vy * vy + 1e-6)), r = mix(r0, r1, t); d = min(d, hypot(x - a - t * vx, y - b - t * vy) - r); R = max(R, r); } const q = clamp((x - o.tail + R * 1.1) / (R * 1.3)); return { d, a: R * (.3 + .16 * q), l: R * .75, dry: R * .42 * q ** 3, u: x / (R * .4), v: y / (R * .035) }; },
    wash: (x, y, w, h, o) => { const n = 7, k = floor(y / h * n), e = w * (o.p * 1.9 - .9 * hash(k, 3, o.seed || 1)), q = k % 2 ? w - x : x; return { d: (q - e) * .5, a: 0, l: 9, dry: h / n * (o.p < 1 ? 1.5 : 0), u: x / (h / n * 1.6), v: y / (h / n * .07) }; },      // o.p: 0..1, phần tranh đã lộ
    slab: (x, y, w) => ({ d: abs(x - w / 2) - w * .4, a: w * .09, l: w * .9, dry: 0, u: 0, v: 0 }),
    ring: (x, y, w, h, o) => { const t = o.thick || w * .03, R = w / 2 - t * 1.4, D = hypot(x - w / 2, y - h / 2), a = atan2(y - h / 2, x - w / 2); let g = 9; for (const [c, half] of o.gaps || []) g = min(g, abs(((a - c * PI / 180 + 9 * PI) % (2 * PI)) - PI) - half * PI / 180); const q = clamp(1 - g / .5); return { d: max(abs(D - R) - t / 2, -g * R), a: t * .18, l: t * 1.5, dry: t * (.35 + 1.1 * q * q), u: a * R / (t * 3), v: D / (t * .13) }; },
    splat: (x, y, w, h, o) => { const dx = x - w / 2, dy = (y - h / 2) * w / h, D = hypot(dx, dy), a = atan2(dy, dx), R = w * .27, s = o.seed || 1; return { d: D - R * (.95 + .9 * noise(cos(a) * 1.9 + 5, sin(a) * 1.9 + 5, s)), a: R * .34, l: R * .42, dry: 0, u: 0, v: 0 }; },
  };
  const HAIR = { band: [.24, .05], blot: [.15, .06], splat: [.34, .07] };    // [dài nhất / chiều cao, mật độ]
  /* trả về mảng path. frames > 1: cùng một nét, mép hơi khác nhau, để nét "sôi" */
  function paint(kind, w, h, o = {}) {
    const seed = o.seed || 1, s = o.step || clamp(sqrt(w * h) / 170, .75, 5), nx = ceil(w / s) + 5, ny = ceil(h / s) + 5, out = [], fn = SHAPES[kind], K = kind === 'splat' || kind === 'blot' ? min(w, h) : h;
    for (let f = 0; f < (o.frames || 1); f++) {
      const F = new Float32Array(nx * ny).fill(9), z = seed + f * 101, r = rng(seed * 31 + f * 7 + 5);
      for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
        const x = (i - 2) * s, y = (j - 2) * s, S = fn(o.flip ? w - x : x, y, w, h, o), reach = S.a * 1.2 + S.dry;
        if (S.d > reach) continue; if (S.d < -reach) { F[j * nx + i] = S.d; continue; }
        F[j * nx + i] = S.d + S.a * (noise(x / S.l, y / S.l, seed) * 1.1 + noise(x / S.l * 3.7, y / S.l * 3.7, z) * .9) + (S.dry ? S.dry * (noise(S.u, S.v, z + 40) * 1.3 + noise(S.u * 4.3, S.v * 1.8, z + 50) * .9) : 0);
      }
      const loops = trace(F, nx, ny, s, s * s * 2.5); let p = loops.map(l => poly(l.P)).join('');
      if (HAIR[kind]) for (const { P, area } of loops) if (area > K * K * .1) for (let i = 1; i < P.length; i++) {   // tia bắn: vuông góc với mép, chúc xuống dài hơn
        const [x0, y0] = P[i - 1], [x1, y1] = P[i], L = hypot(x1 - x0, y1 - y0), many = clamp(.1 + 5 * noise(x1 / K * 2.4, y1 / K * 2.4, seed + 77), .08, 2);
        for (let q = L * HAIR[kind][1] * many * (100 / K) * (o.hair ?? 1); q > 0; q--) { if (r() > q) break;
          const t = r(), ox = -(y1 - y0) / L, oy = (x1 - x0) / L, a = atan2(oy, ox) + (r() - .5) * .9, len = K * HAIR[kind][0] * (.12 + .88 * r() ** 3.2) * (1 + .45 * oy), b = K * (kind === 'band' ? .005 + .009 * r() : .002 + .006 * r()) + .4, x = mix(x0, x1, t) - ox * b * 2, y = mix(y0, y1, t) - oy * b * 2, X = x + cos(a) * len, Y = y + sin(a) * len;
          if (X < 2) continue; p += poly([[x - sin(a) * b * 1.5, y + cos(a) * b * 1.5], [mix(x, X, .5) - sin(a) * b * .55, mix(y, Y, .5) + cos(a) * b * .55], [X, Y], [mix(x, X, .5) + sin(a) * b * .55, mix(y, Y, .5) - cos(a) * b * .55], [x + sin(a) * b * 1.5, y - cos(a) * b * 1.5]]);
          if (r() < .4) p += dot(X + cos(a) * b * r() * 5, Y + sin(a) * b * r() * 5, b * (.7 + r()), b * (.6 + .7 * r())); }
      }
      if (kind === 'strip' && o.lines !== false) p += line(0, 0, w * (.9 + .08 * r()), .6, max(1, h * .035)) + line(0, h - max(1, h * .035), w, h - 1.2, max(1, h * .035));
      if (kind === 'tag') p += line(h * .3, h * .02, w * (.86 + .1 * r()), h * .05, max(.8, h * .03));
      for (const [x, y, l, b = K * .006] of o.drips || []) p += poly([[x - b, y], [x - b * .6, y + l], [x + b * .6, y + l], [x + b, y]]) + dot(x, y + l, b * 1.15, b * 1.6);
      out.push(p);
    }
    return out;
  }
  const svgURL = (w, h, F) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h * F.length}' preserveAspectRatio='none'>${F.map((d, i) => `<svg y='${i * h}' width='${w}' height='${h}'><path d='${d}'/></svg>`).join('')}</svg>`)}")`;

  /* 3. Nền sơn cạo, vẽ một lần lên canvas. rich: 0 = rất tĩnh (màn đọc chữ), 1 = dày như menu chính.
        split: ranh giới teal | đỏ (0..1, >1 = chỉ một màu). flip: đỏ nằm bên trái. dark: [[x, y, bán kính]] các góc bị cạo tới nền đen, tính theo khung */
  const GROUND = { left: ['#123538', '#1F5254', '#2F6E6E', '#478F8E', '#6DC3C3'], right: ['#2A0A0C', '#4F1013', '#741A1D', '#962529', '#C2474D'], under: ['#5E2318', '#183A60', '#5E4A12', '#234A2B'], ink: '#030607' };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const rest = () => new Promise(f => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); f(); }; c.port2.postMessage(0); });      // nhường trang một nhịp; không dùng setTimeout vì thẻ nền bị bóp còn 1 lần/giây
  async function ground(cv, o = {}) {
    const G = { ...GROUND, ...o }, L = G.left.map(rgb), R = G.right.map(rgb), under = G.under.map(rgb), ink = rgb(G.ink), rich = o.rich ?? .5, split = o.split ?? .62, dark = o.dark || [[0, 1, .5], [0, 0, .3], [1, 0, .34], [1, 1, .4]];
    const W = cv.width, H = cv.height, g = cv.getContext('2d'), I = g.createImageData(W, H), D = I.data, r = rng(o.seed || 7), T = Float32Array.from({ length: 65536 }, () => r() - .5), U = 1200 / sqrt(W * H);
    const N = (x, y, k) => { x += k * 37.7 + 512; y += k * 91.3 + 512; const i = x | 0, j = y | 0, a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), p = (j & 255) << 8, q = ((j + 1) & 255) << 8, m = i & 255, n = (i + 1) & 255; return (T[p | m] * (1 - u) + T[p | n] * u) * (1 - v) + (T[q | m] * (1 - u) + T[q | n] * u) * v; };
    let t0 = performance.now();                                                 // vẽ từng lát 10 ms để không chặn trang; đang vẽ thì nền CSS của .mf-ground hiện tạm
    for (let j = 0, p = 0; j < H; j++) { if (performance.now() - t0 > 10) { await rest(); t0 = performance.now(); } for (let i = 0; i < W; i++, p += 4) {
      const x = i * U, y = j * U, wx = N(x / 90, y / 90, 1), wy = N(x / 90, y / 90, 2), low = N(x / 420, y / 330, 3);
      const rough = N(x / 13, y / 13, 4), X = x + wx * 190 + rough * 34, Y = y + wy * 170 + N(x / 13, y / 13, 5) * 34, cell = T[((X / 128 + 99) | 0) * 7 + ((Y / 92 + 99) | 0) * 263 & 65535], a = cell * 3 - .55, ca = cos(a), sa = sin(a), xx = x + wx * 26, yy = y + wy * 26, u = xx * ca + yy * sa, v = yy * ca - xx * sa + cell * 900;
      let d = -.35; for (const [cx, cy, cr] of dark) { const q = 1 - hypot(i - cx * W, j - cy * H) / min(W, H) / (cr * (1.05 + .65 * rich)); if (q > d) d = q; }
      const crack = N(u / 52, v / 6, 6) * .95 + N(u / 17, v / 2.2, 7) * .85 + N(x / 34, y / 30, 8) * .7 + rough * .35, knife = N(u / 120, v / 17, 9) * .9 + N(u / 40, v / 4, 10) * .45 + cell * .5;
      const S = (o.flip ? 1 - i / W : i / W) + wx * .1 + knife * .035 > split ? R : L; let c, black = crack + d * (.95 + .25 * rich) + low * .5 - (.6 - .16 * rich);
      if (black > 0) c = d > .3 && N(X / 70, Y / 50, 11) > .4 - .07 * rich ? under[(cell * 97 + 99 | 0) % under.length] : ink;
      else { const t = clamp(1.7 + low * 2.4 + knife * (.8 + 2.2 * rich) - max(0, d) * 1.2, 0, 3.6 + rich * .4), k = t | 0, f = clamp((t - k - .4) * 5), A = S[k], B = S[min(k + 1, 4)]; c = [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f]; }
      const e = black > 0 ? min(1, black * 14) : 0, vig = 1 - .5 * min(1, ((i / W - .5) ** 2 + (j / H - .5) ** 2) * 1.5) + N(x / 2.2, y / 2.2, 12) * .07, q = e < 1 && c === ink ? S[1] : c;
      D[p] = (q[0] + (c[0] - q[0]) * e) * vig; D[p + 1] = (q[1] + (c[1] - q[1]) * e) * vig; D[p + 2] = (q[2] + (c[2] - q[2]) * e) * vig; D[p + 3] = 255;
    } }
    g.putImageData(I, 0, 0); return cv;
  }

  /* nướng nền thành ảnh tĩnh (tải về một file .webp) để trang thật khỏi phải vẽ lại: MF.bake(document.querySelector('canvas')) */
  const bake = (cv, name = 'nen') => cv.toBlob(b => Object.assign(document.createElement('a'), { href: URL.createObjectURL(b), download: name + '.webp' }).click(), 'image/webp', .86);

  /* 4. Mặc áo: mỗi phần tử có data-mf="band|strip|tag|slab|ring|splat" được vẽ một mặt nạ đúng cỡ lớp ::before của nó.
        Màu do CSS quyết định (background của ::before), JS chỉ lo hình. */
  const still = () => document.documentElement.classList.contains('is-still') || matchMedia('(prefers-reduced-motion: reduce)').matches, cache = new Map();
  function shape(el) {
    const c = getComputedStyle(el, '::before'), w = round(parseFloat(c.width)), h = round(parseFloat(c.height)); if (!(w > 4 && h > 4)) return;
    const kind = el.dataset.mf, o = { frames: kind === 'band' ? 3 : 1, seed: 1 + ([...el.textContent.trim()].reduce((a, x) => (a * 31 + x.codePointAt(0)) | 0, 7) >>> 0) % (kind === 'band' ? 4 : 97), ...((kind === 'band' || kind === 'strip') && el.closest('.is-flip') && !el.matches('.mf-ledger *') ? { flip: 1 } : {}), ...JSON.parse(el.dataset.mfOpt || '{}') };
    const key = [kind, round(w / 12), round(h / 3), JSON.stringify(o)].join(); if (el._mf === key) return; el._mf = key;
    if (!cache.has(key)) cache.set(key, svgURL(w, h, paint(kind, w, h, o)));
    el.style.setProperty('--mf-shape', cache.get(key)); el.style.setProperty('--mf-frames', o.frames);
    if (el.classList.contains('mf-btn')) { const W = round(w * 1.18), H = round(h * 1.56), k = 'btn' + key; if (!cache.has(k)) cache.set(k, svgURL(W, H, paint('band', W, H, { seed: o.seed + 3 }))); el.style.setProperty('--mf-brush', cache.get(k)); }
  }
  const RO = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(L => requestAnimationFrame(() => L.forEach(e => (e.target._fit ? fit(e.target) : shape(e.target)))));
  const IO = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(L => L.forEach(e => { if (e.isIntersecting) { e.target.classList.add('mf-on'); IO.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });      // .mf-enter chỉ chạy khi cuộn tới
  let queue = Promise.resolve();                                                // các nền vẽ lần lượt, nền của màn đang mở trước; vẽ xong thì canvas có data-done
  function dress(root = document) {
    const C = [...root.querySelectorAll('canvas[data-ground]')].filter(c => !c._q).sort((a, b) => !a.offsetParent - !b.offsetParent);
    for (const c of C) { c._q = 1; if (!c.hasAttribute('width')) { const k = sqrt(7e5 / (innerWidth * innerHeight)); c.width = innerWidth * k; c.height = innerHeight * k; } queue = queue.then(() => ground(c, JSON.parse(c.dataset.ground || '{}'))).then(() => { c.dataset.done = ''; }); }
    root.querySelectorAll('[data-mf]').forEach(e => { shape(e); RO.observe(e); });
    root.querySelectorAll('[data-mf-fit]').forEach(e => { e._fit = 1; fit(e); RO.observe(e); });
    document.fonts.ready.then(() => root.querySelectorAll('[data-mf-fit]').forEach(fit));
    if (IO) { document.documentElement.classList.add('mf-js'); root.querySelectorAll('.mf-enter:not(.mf-on)').forEach(e => IO.observe(e)); }
    if (!document.documentElement.style.getPropertyValue('--mf-worn')) document.documentElement.style.setProperty('--mf-worn', worn());
  }
  /* tiêu đề khổng lồ: kéo dãn cho vừa bề ngang, cắt nhẹ đỉnh chữ. Chữ có dấu (Ố, Ệ) thì chừa chỗ cho dấu, không cắt */
  const pen = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');      // để nạp được cả trên máy chủ (SSR)
  const face = el => { const c = getComputedStyle(el), f = parseFloat(c.fontSize); pen.font = `${c.fontWeight} ${f}px ${c.fontFamily}`; const m = pen.measureText('H'); return { cap: m.actualBoundingBoxAscent, base: (el.offsetHeight + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 }; };
  function fit(el) {
    const t = el.firstElementChild, { cap, base } = face(t), m = pen.measureText(t.textContent.trim().toUpperCase()), up = m.actualBoundingBoxAscent > cap * 1.06 ? m.actualBoundingBoxAscent - cap : 0, down = max(cap * .1, m.actualBoundingBoxDescent + cap * .05), crop = up ? -cap * .02 : cap * .08;
    const k = min(1.9, el.clientWidth / t.offsetWidth), y = min(1, k / .62); el.style.height = `${((up + cap + down) * y - crop).toFixed(1)}px`; t.style.transform = `translateY(${(-(base - cap - up) * y - crop).toFixed(1)}px) scale(${k.toFixed(4)},${y.toFixed(4)})`; el.closest('.mf-screen')?.style.setProperty('--mf-head', el.offsetHeight + 'px');      // vạch chia và hàng phím dựa vào đây để né tiêu đề
  }
  /* mặt nạ "chữ mòn": gần như đặc, lốm đốm vài chỗ mờ và vài vết xước */
  function worn(w = 640, h = 320, seed = 5) {
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d'), I = g.createImageData(w, h), P = 64;
    const N = (x, y, a, b, k) => { const u = x / w * a, v = y / h * b, i = floor(u), j = floor(v), f = ease(u - i), q = ease(v - j), m = (p, r) => hash(((p % a) + a) % a, ((r % b) + b) % b, seed + k); return mix(mix(m(i, j), m(i + 1, j), f), mix(m(i, j + 1), m(i + 1, j + 1), f), q); };
    for (let y = 0, p = 3; y < h; y++) for (let x = 0; x < w; x++, p += 4) { const big = N(x, y, 6, 4, 1) * .6 + N(x, y, 19, 13, 4) * .4, t = N(x, y, 34, 52, 2) * .55 + N(x, y, P * 2, P * 2, 3) * .45; I.data[p] = 255 * (1 - .15 * ease(clamp((big - .46) * 5)) * (.5 + t) - (big > .6 && t > .7 ? .5 : 0)); }
    g.putImageData(I, 0, 0); return `url(${c.toDataURL()})`;
  }

  /* đổi màu nhấn của một màn và tự chọn chữ trắng hay mực đen cho đủ tương phản (3:1 với chữ lớn) */
  const lum = h => rgb(h).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
  const on = hex => 1 / (lum(hex) + .05) >= 3.2 ? '#F8F8F5' : '#060708';          // màu chữ lớn đặt trên một màu sơn
  function tone(el, hex) { el.style.setProperty('--mf-accent', hex); el.style.setProperty('--mf-on', on(hex)); }

  /* từ MỘT màu thương hiệu ra cả bộ: nền lạnh = màu bù, nền nóng = chính màu nhấn pha tối (đúng quan hệ hồng đỏ / teal / đỏ thẫm của game) */
  function palette(hex) {
    const [r, g, b] = rgb(hex).map(v => v / 255), M = max(r, g, b), m = min(r, g, b), d = M - m || 1e-6, h = 60 * (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4), l = (M + m) / 2, s = d / (1 - abs(2 * l - 1) + 1e-6);
    const hsl = (h, s, l) => '#' + [0, 8, 4].map(n => { const k = (n + h / 30 + 12) % 12; return round(255 * (l - s * min(l, 1 - l) * max(-1, min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }).join('');
    const cold = (h + 192) % 360, row = (h, S, L) => L.map((l, i) => hsl(h, S[i], l));
    let L0 = clamp(l, .46, .56), accent = hsl(h, max(s, .82), L0); while (lum(accent) < .19 && L0 < .8) accent = hsl(h, max(s, .82), L0 += .02);      // đủ sáng để chữ mực đen đọc được trên sơn
    return { accent, left: row(cold, [.5, .46, .4, .34, .42], [.145, .225, .31, .42, .6]), right: row((h + 8) % 360, [.6, .62, .6, .58, .5], [.1, .186, .275, .365, .52]) };
  }

  /* 5. Menu quạt. Mọi từ hướng về một điểm (pivot) nằm trên tranh; từ đang chọn chiếm góc rộng hơn. */
  function warp(w, h, y0, P) {                                                  // hàm đưa điểm trong chữ nhật (0..w, y0..y0+h) vào tứ giác P (trái trên, phải trên, phải dưới, trái dưới)
    const [[a, b], [c, d], [e, f], [g, i]] = P, dx1 = c - e, dx2 = g - e, sx = a - c + e - g, dy1 = d - f, dy2 = i - f, sy = b - d + f - i, D = dx1 * dy2 - dx2 * dy1, p = (sx * dy2 - dx2 * sy) / D, q = (dx1 * sy - sx * dy1) / D;
    return (x, y) => { const u = x / w, v = (y - y0) / h, k = p * u + q * v + 1; return [((c - a + p * c) * u + (g - a + q * g) * v + a) / k, ((d - b + p * d) * u + (i - b + q * i) * v + b) / k]; };
  }
  function split(el) {                                                          // tách chữ cái để cho bay; trình đọc màn hình vẫn nhận nguyên từ trong .mf-sr
    if (el._split) return; el._split = 1; const t = el.textContent.trim(), r = rng(t.length * 97 + t.codePointAt(0)); let n = 0;
    el.innerHTML = `<span class="mf-sr">${t}</span>` + t.split(' ').map(word => `<span aria-hidden="true" class="mf-word">${[...word.normalize('NFC')].map(ch => `<span class="mf-ch" style="--n:${n++};--x:${((r() - .5) * 4.4).toFixed(2)}em;--y:${((r() - .5) * 2.6).toFixed(2)}em;--r:${((r() - .5) * 260).toFixed(0)}deg;--t:${(r() * .12).toFixed(3)}s">${ch}</span>`).join('')}</span>`).join(' ');
  }
  function fan(nav, o = {}) {
    if (nav._mfFan) return nav._mfFan;
    const items = [...nav.querySelectorAll('a,button')]; let on = max(0, items.findIndex(e => e.getAttribute('aria-current') === 'true'));
    let blot = nav.querySelector('.mf-blot'); if (!blot) { blot = document.createElement('i'); blot.className = 'mf-blot'; blot.setAttribute('aria-hidden', 'true'); nav.prepend(blot); }
    items.forEach(e => split(e.querySelector('b') || e));
    function lay() {
      const W = nav.clientWidth, H = nav.clientHeight, tall = W / H < 1, V = o.pivot || (tall ? [2.1, .37] : [.74, .47]), px = V[0] * W, py = V[1] * H, S = hypot(W, H), n = items.length;
      const R = o.radius ? o.radius * S : tall ? (V[0] - .93) * W : .245 * S, wig = [.06, .16, -.02, .02, .1, -.04, .04, -.08], big = o.big || 1.42;      // đầu phải của các từ so le, không thẳng hàng
      const note = nav.querySelector('.mf-sub'), gap = note ? note.offsetHeight * .8 / R : 0;                                              // khe dưới từ đang chọn, để dòng phụ không che dấu của từ kế tiếp
      const span = (o.span || (tall ? 47 : 70)) * PI / 180, unit = (span - gap) / (n - 1 + big), ends = [], top = (o.from ?? (tall ? 17 : 28)) * PI / 180; let a = top;
      items.forEach((e, i) => {
        const b = e.querySelector('b') || e, sel = i === on, slot = unit * (sel ? big : 1), mid = a - slot / 2; a -= slot + (sel ? gap : 0);                 // mid > 0: từ dốc xuống
        const f = face(b), cap = f.cap * .72, w0 = b.offsetWidth, base = f.base;                                                            // .72: cỡ chữ hoa nhỏ so với chữ hoa
        const r = R * (1 + (sel ? -.06 : wig[i % 8]) * (tall ? .3 : 1)) / (tall && !o.radius ? cos(mid) : 1), hr = r * slot * (sel ? .8 : .84), c = cos(mid), s = -sin(mid), y1 = py + r * s, ratio = w0 / cap, flare = o.flare || .62;
        const roomX = (px - r * c - W * (sel ? .015 : [.06, .02, .13, .04, .09][i % 5])) / c, roomY = s < -.03 ? (y1 - hr * 1.5 - H * .01) / -s : s > .03 ? (H * .975 - y1 - hr * .7) / s : 1e9, room = max(hr * 1.5, min(roomX, roomY));
        const want = ratio * hr * (o.wide || 1.3), len = min(want * (1 + flare * want / r / 3), room), thin = clamp(len / (ratio * hr * .74), .55, 1), hR = hr * thin, hl = hR * (1 + flare * len / r);      // chữ bị ép quá hẹp thì hạ cả chiều cao
        const right = ends[i] = [px - r * c, y1], left = [right[0] - len * c, right[1] + len * s], N = [-s, -c], q = (p, k) => [p[0] + N[0] * k, p[1] + N[1] * k];     // N: pháp tuyến hướng lên
        const at = warp(w0, cap, base - cap, [q(left, hl / 2), q(right, hR / 2), q(right, -hR / 2), q(left, -hl / 2)]);
        for (const ch of b.querySelectorAll('.mf-ch')) { const x = ch.offsetLeft, l = ch.offsetWidth || 1, A = at(x, base - cap), B = at(x + l, base - cap), C = at(x, base), y = base - cap, m = [(B[0] - A[0]) / l, (B[1] - A[1]) / l, (C[0] - A[0]) / cap, (C[1] - A[1]) / cap];
          ch.style.transform = `matrix(${[...m, A[0] - x - m[2] * y, A[1] - m[3] * y].map(v => +v.toFixed(4)).join()})`; }      // từng chữ cái một phép 2D: nét ở mọi trình duyệt
        e.style.zIndex = sel ? 3 : 1; e.setAttribute('aria-current', sel); const hue = e.dataset.hue;
        if (sel) {
          if (hue) tone(o.scope || nav, hue);
          const first = pen.measureText([...b.textContent.trim()][0].toUpperCase()).actualBoundingBoxAscent / f.cap / .72 - .5, lift = (first - .62) / 2, F = [min(0, left[0]) - S * .1, left[1] - hl * lift, right[0] + hr * .2, right[1], hl * (first + .62) * .66, hr * .95], seed = 5 + i * 13;
          const d = paint('blot', W, H, { seed, tail: right[0] + hr * .9, spine: [F, [min(0, left[0]) - S * .1, left[1] + hl * .55, mix(left[0], right[0], .35), left[1] + hl * .42, hl * .6, hl * .36]], drips: tall ? [] : [[W * .13, left[1] + hl * .8, H * .1], [W * .17, left[1] + hl * .8, H * .06], [W * .205, left[1] + hl * .75, H * .13]] });
          blot.style.setProperty('--mf-shape', svgURL(W, H, d)); blot.style.setProperty('--mf-frames', 1); blot.getAnimations().forEach(x => { x.cancel(); x.play(); });
          const sub = nav.querySelector('.mf-sub'); if (sub) { sub.textContent = e.dataset.sub || ''; sub.style.transform = `translate(${right[0]}px,${right[1] + hr * .52}px) rotate(${(-mid * -180 / PI).toFixed(2)}deg) translate(-100%,0)`; }
        }
      });
      if (o.rays) { let g = nav.querySelector('.mf-rays'); if (!g) { nav.insertAdjacentHTML('afterbegin', '<svg class="mf-lines mf-rays" aria-hidden="true"><path/></svg>'); g = nav.querySelector('.mf-rays'); } const k = o.rays === true ? .7 : o.rays; g.firstChild.setAttribute('d', ends.map(([x, y]) => `M${n1(mix(x, px, .06))} ${n1(mix(y, py, .06))}L${n1(mix(x, px, k))} ${n1(mix(y, py, k))}`).join('')); }
      Object.assign(nav, { _ends: ends, _pivot: [px, py] });
    }
    const select = i => { i = (i + items.length) % items.length; if (i !== on) { on = i; lay(); nav.dispatchEvent(new CustomEvent('mf-select', { detail: { index: on, item: items[on] }, bubbles: true })); } };
    items.forEach((e, i) => { e.addEventListener('pointerenter', () => select(i)); e.addEventListener('focus', () => select(i)); });
    nav.addEventListener('keydown', e => { const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); items[(on + k + items.length) % items.length].focus(); } });
    new ResizeObserver(() => requestAnimationFrame(lay)).observe(nav); document.fonts.ready.then(lay); lay();
    return nav._mfFan = { select, relay: lay, get index() { return on; }, get ends() { return nav._ends; }, get pivot() { return nav._pivot; } };      // ends: đầu phải từng từ [x, y]; pivot: điểm nhìn
  }
  /* 6. Danh sách có một con trỏ duy nhất: chuột, phím mũi tên và Tab đều dời nó. move(i, hàng): con trỏ vừa tới; pick(i, hàng): vừa bấm chọn.
        keep: true để giữ dấu ở mục đã chọn (dùng trong biểu mẫu); con trỏ vẫn đi tiếp được.
        Hàng được đọc lại mỗi lần, nên React/Vue thêm bớt hàng vẫn chạy */
  function list(el, { move, pick, keep } = {}) {
    const old = el._mfList; if (old) { old.move = move; old.pick = pick; return old.go; }
    const S = el._mfList = { move, pick, keep }, rows = () => [...el.children], item = r => r.querySelector('a,button,[tabindex]') || r, at = e => rows().findIndex(r => r.contains(e.target));
    const go = S.go = i => { const R = rows(); if (!R[i] || R[i].hasAttribute('data-on')) return; R.forEach((r, k) => r.toggleAttribute('data-on', k === i)); S.move?.(i, R[i]); };
    for (const t of ['pointerover', 'focusin']) el.addEventListener(t, e => go(at(e)));
    el.addEventListener('click', e => { const i = at(e), r = rows()[i]; if (r && item(r).contains(e.target)) { go(i); if (S.keep) rows().forEach((q, k) => { q.toggleAttribute('data-picked', k === i); item(q).setAttribute('aria-pressed', k === i); }); S.pick?.(i, r); } });
    if (keep) el.addEventListener('pointerleave', () => { const i = rows().findIndex(r => r.hasAttribute('data-picked')); if (i >= 0 && !el.contains(document.activeElement)) go(i); });      // rời chuột: con trỏ về lại mục đã chọn
    el.addEventListener('keydown', e => { const R = rows(), n = R.length, on = R.findIndex(r => r.hasAttribute('data-on')), i = { ArrowDown: on + 1, ArrowUp: on - 1, Home: 0, End: n - 1 }[e.key]; if (i !== undefined && n) { e.preventDefault(); item(R[(i + n) % n]).focus(); } });
    const on = rows().findIndex(r => r.hasAttribute('data-on')); if (on < 0) go(0); else move?.(on, rows()[on]); return go;
  }
  /* thẻ chuyển: el = [role=tablist], mỗi thẻ có aria-controls trỏ tới khung của nó. Mũi tên trái phải để đổi thẻ */
  function tabs(el, { change } = {}) {
    const T = [...el.querySelectorAll('[role=tab]')], go = (i, f) => { T.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; const p = document.getElementById(t.getAttribute('aria-controls')); if (p) { p.hidden = k !== i; if (k === i) dress(p); } }); if (f) T[i].focus(); change?.(i, T[i]); };
    T.forEach((t, i) => { t.onclick = () => go(i); t.onkeydown = e => { const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: T.length - 1 }[e.key]; if (k !== undefined) { e.preventDefault(); go((k + T.length) % T.length, 1); } }; });
    go(max(0, T.findIndex(t => t.getAttribute('aria-selected') === 'true'))); return go;
  }
  /* thông báo ngắn ở mép phải, tự tắt; trình đọc màn hình cũng nghe được */
  function toast(text, o = {}) {
    let live = document.querySelector('.mf-live'); if (!live) { live = Object.assign(document.createElement('div'), { className: 'mf-live' }); live.setAttribute('role', 'status'); document.body.append(live); }
    const e = Object.assign(document.createElement('p'), { className: 'mf-toast mf-tag is-ink' + (o.low ? ' is-low' : ''), textContent: text }); e.dataset.mf = 'strip'; live.replaceChildren(e); dress(live); clearTimeout(live._t); live._t = setTimeout(() => e.remove(), o.ms || 4000); return e;
  }
  /* 7. Đổi màn: tấm trắng nghiêng quét qua, màn mới lộ ra sau lưng nó. Cả hai màn phải cùng nằm trong một khung position: relative */
  async function turn(from, to, o = {}) {
    if (from === to) return; const dir = o.dir ?? 1; to.hidden = false; to.style.zIndex = 5; dress(to);
    if (still()) { from.hidden = true; to.style.zIndex = ''; return; }
    const s = document.createElement('i'); s.className = 'mf-wipe'; to.parentElement.append(s); from.classList.add('mf-leave'); const T = { duration: o.ms || 360, easing: 'cubic-bezier(.3,.1,.45,1)', fill: 'both' };
    // tấm trắng rộng 22% lúc vào, còn 2% lúc ra; mép lộ màn mới luôn nằm giữa thân nó
    const cut = (a, b) => dir > 0 ? `polygon(${a}% 0,${b}% 0,${b - 14}% 100%,${a - 14}% 100%)` : `polygon(${100 - b + 14}% 0,${100 - a + 14}% 0,${100 - a}% 100%,${100 - b}% 100%)`;
    const A = [to.animate({ clipPath: [cut(-30, -11), cut(-30, 117)] }, T), s.animate({ clipPath: [cut(-22, 0), cut(116, 118)] }, T)];
    await Promise.all(A.map(a => a.finished)).catch(() => {}); A.forEach(a => a.cancel()); s.remove(); from.hidden = true; from.classList.remove('mf-leave'); to.style.zIndex = '';
  }
  /* 8. Lời thoại hiện từng chữ, khoảng 60 ký tự một giây; bấm để hiện hết. Trình đọc màn hình nhận cả câu một lần */
  function say(el, text, o = {}) {
    clearInterval(el._t); const G = [...text], all = Object.assign(document.createElement('span'), { className: 'mf-sr', textContent: text }), out = document.createElement('span'); out.setAttribute('aria-hidden', 'true'); el.replaceChildren(all, out);
    return new Promise(done => { const t0 = performance.now(), end = () => { clearInterval(el._t); out.textContent = text; el.onclick = null; done(); }; if (still()) return end(); el.onclick = end; el._t = setInterval(() => { const n = ((performance.now() - t0) / 1000 * (o.cps || 60)) | 0; if (n >= G.length) end(); else out.textContent = G.slice(0, n).join(''); }, 33); });
  }
  /* tranh hiện ra như được quét bằng cọ khô: 5 bản vẽ, mỗi bản 60 ms. Gọi lại mỗi khi đổi ảnh */
  function reveal(el, o = {}) {
    if (still()) return; const w = el.clientWidth, h = el.clientHeight, key = `wash${round(w / 40)},${round(h / 40)}`; if (!(w && h)) return;
    if (!cache.has(key)) cache.set(key, svgURL(w, h, [.2, .42, .66, .88, 1].map(p => p < 1 ? paint('wash', w, h, { p, seed: 6, step: clamp(sqrt(w * h) / 120, 2, 9) })[0] : `M0 0V${h}H${w}V0Z`)));
    for (const k of ['maskImage', 'webkitMaskImage']) el.style[k] = cache.get(key); for (const k of ['maskSize', 'webkitMaskSize']) el.style[k] = '100% 500%';
    const a = el.animate([{ maskPosition: '0 0%', webkitMaskPosition: '0 0%' }, { maskPosition: '0 100%', webkitMaskPosition: '0 100%' }], { duration: o.ms || 300, easing: 'steps(5, jump-none)' });
    a.onfinish = a.oncancel = () => { for (const k of ['maskImage', 'webkitMaskImage']) el.style[k] = ''; };
  }
  /* 9. Vài mảnh dựng sẵn, trả về chuỗi HTML/SVG */
  const num = (v, digits = 0) => { const s = String(v), z = max(0, digits - s.replace(/\D/g, '').length); return `<span class="mf-num">${z ? `<i aria-hidden="true">${'0'.repeat(z)}</i>` : ''}${s}</span>`; };      // số 0 thừa ở đầu bị mờ đi
  function radar(V, names, o = {}) {                                             // V: 0..1. Bàn cờ đa giác thay cho biểu đồ tròn
    const n = V.length, at = (i, k) => { const a = -PI / 2 + i * 2 * PI / n; return [cos(a) * 100 * k, sin(a) * 100 * k]; }, P = f => V.map((v, i) => at(i, f(v, i)).map(n1).join()).join(' ');
    return `<svg class="mf-radar" viewBox="-170 -140 340 270" role="img" aria-label="${names.map((t, i) => `${t} ${round(V[i] * 100)}%`).join(', ')}">${[1, .75, .5, .25].map(k => `<polygon points="${P(() => k)}" class="g"/>`).join('')}${V.map((_, i) => `<path d="M0 0L${at(i, 1.12).map(n1).join(' ')}" class="g"/>`).join('')}<polygon points="${P(v => max(.06, v))}" class="v"/>${V.map((v, i) => { const [x, y] = at(i, 1.2); return `<text x="${n1(x)}" y="${n1(y + 4)}" text-anchor="${abs(x) < 12 ? 'middle' : x < 0 ? 'end' : 'start'}">${names[i]}</text>`; }).join('')}</svg>`;
  }
  /* 10. Bút mực: một nét cọ đi qua các điểm, dày mỏng theo width [đầu, giữa, cuối]. Trả về path để tự vẽ vật chính của dự án */
  function curve(P, n = 8) {                                                     // làm mượt chuỗi điểm (Catmull-Rom)
    const Q = []; for (let i = 0; i < P.length - 1; i++) { const a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(P.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); Q.push([f(0), f(1)]); } } return [...Q, P[P.length - 1]];
  }
  function ink(w, h, P, o = {}) {
    const [a, b, c] = o.width || [2, 12, 3], Q = o.straight ? P : curve(P), n = Q.length - 1, wide = t => (t < .5 ? mix(a, b, ease(t * 2)) : mix(b, c, ease(t * 2 - 1))) / 2, s = o.step || clamp(sqrt(w * h) / 420, .8, 3), nx = ceil(w / s) + 5, ny = ceil(h / s) + 5, F = new Float32Array(nx * ny).fill(9), z = o.seed || 3;
    for (let i = 0; i < n; i++) {                                                // chỉ tính các ô nằm quanh từng đoạn, nên nét dài vẫn nhanh
      const [x0, y0] = Q[i], [x1, y1] = Q[i + 1], r0 = wide(i / n), r1 = wide((i + 1) / n), vx = x1 - x0, vy = y1 - y0, m = max(r0, r1) * 1.3 + 3 * s, cell = (v, top) => clamp(floor(v / s) + 2, 1, top - 2);
      for (let j = cell(min(y0, y1) - m, ny), J = cell(max(y0, y1) + m, ny); j <= J; j++) for (let q = cell(min(x0, x1) - m, nx), X = cell(max(x0, x1) + m, nx); q <= X; q++) {
        const x = (q - 2) * s, y = (j - 2) * s, t = clamp(((x - x0) * vx + (y - y0) * vy) / (vx * vx + vy * vy + 1e-6)), R = mix(r0, r1, t), d = hypot(x - x0 - t * vx, y - y0 - t * vy) - R, k = j * nx + q, l = 16 + R;
        if (d < F[k] + R * .3) F[k] = min(F[k], d + R * .22 * (noise(x / l, y / l, z) * 1.1 + noise(x / l * 3.7, y / l * 3.7, z + 9) * .9));
      }
    }
    return trace(F, nx, ny, s, s * s * 2.5).map(l => poly(l.P)).join('');
  }
  const oval = (cx, cy, rx, ry, from = 0, to = 360, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = (from + (to - from) * i / n) * PI / 180; return [cx + cos(t) * rx, cy + sin(t) * ry]; });
  const area = P => poly(P);                                                     // mảng màu phẳng nằm dưới nét mực

  /* 11. Con mắt vẽ bằng mã: tranh chính dùng tạm khi dự án chưa có ảnh người. look: hướng nhìn, iris: hai màu của tròng */
  function eye(o = {}) {
    const [A, B] = o.iris || ['#B3202C', '#4FB4B2'], [lx, ly] = o.look || [0, 0], r = rng(o.seed || 9), cx = 505 + lx * 90, cy = 322 + ly * 50, R = 168, at = (a, d) => [n1(cx + cos(a) * d), n1(cy + sin(a) * d)].join(' ');
    const top = [[24, 372], [130, 250], [290, 158], [470, 128], [650, 160], [800, 236], [930, 330]], low = [[60, 380], [230, 452], [430, 492], [620, 476], [790, 410], [930, 336]], seg = (P, f) => P.slice(1).map((p, i) => [...P[i], ...p, f(i / (P.length - 1)), f((i + 1) / (P.length - 1))]);
    const lid = paint('blot', 1000, 620, { seed: 21, tail: 900, hair: .35, spine: seg(top, t => 10 + 30 * sin(t * PI) ** .8 + 8 * t) })[0], under = paint('blot', 1000, 620, { seed: 8, tail: 900, hair: 0, spine: seg(low, t => 3 + 7 * sin(t * PI)) })[0], rim = paint('ring', 2 * R + 40, 2 * R + 40, { seed: 4, thick: 26 })[0];
    let wedge = '', lines = ''; for (let i = 0, a = 0; a < 2 * PI; i++) { const b = a + .3 + r() * .55; wedge += `<path d="M${at(a, R * .36)}L${at(a + .05, R * .95)}A${R * .95} ${R * .95} 0 0 1 ${at(min(b, 2 * PI), R * .95)}L${at(min(b, 2 * PI) - .06, R * .36)}Z" fill="${i % 2 ? B : A}" opacity="${n1(.72 + r() * .28)}"/>`; a = b; }
    for (let i = 0; i < 90; i++) { const a = r() * 2 * PI, d = R * (.42 + r() * .25); lines += `M${at(a, d)}L${at(a + (r() - .5) * .05, d + R * (.08 + r() * .2))}`; }
    const almond = 'M24 374C150 214 300 134 470 128C660 130 830 214 940 332C800 446 640 494 440 492C260 474 130 430 24 374Z', id = 'mf-e' + (eye.n = (eye.n || 0) + 1);
    return `<svg class="mf-eye" viewBox="0 0 1000 620" role="img" aria-label="${o.alt || 'Con mắt'}"><defs><clipPath id="${id}"><path d="${almond}"/></clipPath><radialGradient id="${id}g" cx=".5" cy=".62" r=".62"><stop offset=".45" stop-color="#FBF5E9"/><stop offset="1" stop-color="#BFAF9B"/></radialGradient><linearGradient id="${id}s" x2="0" y2="1"><stop stop-color="#05080A" stop-opacity=".78"/><stop offset=".42" stop-color="#05080A" stop-opacity="0"/></linearGradient></defs><g clip-path="url(#${id})"><rect width="1000" height="620" fill="url(#${id}g)"/><g class="mf-iris"><circle cx="${cx}" cy="${cy}" r="${R}" fill="#0A2228"/>${wedge}<path d="${lines}" stroke="#061216" stroke-width="3" opacity=".6"/><circle cx="${cx}" cy="${cy}" r="${R * .42}" fill="#04070C"/><path transform="translate(${cx - R - 20} ${cy - R - 20})" d="${rim}" fill="#04070C"/><path d="M${at(-2.5, R * .8)}L${at(-2.2, R * .86)}L${at(-1.2, R * .16)}L${at(-1.6, R * .1)}Z" fill="#fff" opacity=".94"/><circle cx="${cx + 62}" cy="${cy + 58}" r="11" fill="#fff" opacity=".9"/></g><rect y="120" width="1000" height="400" fill="url(#${id}s)"/></g><path d="${under}" fill="#05080A"/><path d="${lid}" fill="#05080A"/></svg>`;
  }
  return { rng, noise, clamp, mix, paint, ground, bake, svgURL, SHAPES, dress, shape, fit, worn, on, tone, palette, split, fan, list, tabs, toast, turn, reveal, say, num, radar, curve, ink, oval, area, eye, still };
})();
globalThis.MF = MF; if (typeof module !== 'undefined') module.exports = MF;
