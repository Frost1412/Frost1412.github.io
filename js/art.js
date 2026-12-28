/* Pictures drawn by code: the three foes, the class icons, the small world and the voice. */
const ART = (() => {
  /* a picture that never shows half-loaded: its underpainting stays (see .pic in game.css) until the file is decoded, then dry brush strokes paint it in */
  const pic = (name, cls = '', alt = '') => { const [w, h, sil] = PICS[name]; return `<span class="pic ${cls}${sil ? ' is-cutout' : ''}" data-wait data-src="img/${name}.webp" style="aspect-ratio:${w}/${h}${sil ? `;--sil:url(${sil})` : ''}"><img alt="${alt}" width="${w}" height="${h}" decoding="async"></span>`; };
  const got = {}, fetchPic = src => (got[src] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(ok); i.onerror = () => { delete got[src]; no(src); }; i.src = src; }));
  function load(root) { return Promise.all([...root.querySelectorAll('.pic[data-wait]')].map(e => { const src = e.dataset.src, warm = e._warm; if (warm) return warm; return e._warm = fetchPic(src).then(() => { e.firstElementChild.src = src; e.removeAttribute('data-wait'); if (e.offsetParent && !e.classList.contains('mf-ground')) MF.reveal(e, { ms: 420 }); }, () => { e._warm = 0; e.classList.add('is-lost'); }); })); }

  const { oval, area, curve, ink, paint, noise } = MF, W = 1000, H = 760, INK = '#05080A', memo = {};
  const A = (P, c, o = '') => `<path d="${area(P)}" fill="${c}" ${o}/>`, pen = (P, width, o = {}) => `<path d="${ink(W, H, P, { width, ...o })}" fill="${o.color || INK}"/>`;
  const dry = (x, y, w, h, deg, c, seed) => `<path transform="translate(${x} ${y}) rotate(${deg})" d="${paint('strip', w, h, { seed, lines: false })[0]}" fill="${c}"/>`;
  const svg = (body, label) => `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${body}</svg>`;

  function bug(label) {
    const shell = curve([[120, 470], [130, 320], [240, 190], [410, 140], [580, 180], [700, 300], [730, 440], [640, 560], [440, 610], [230, 580], [120, 470]]);
    const leg = (P, w = [22, 15, 4]) => pen(P, w), head = curve([[690, 330], [780, 300], [880, 350], [910, 440], [860, 530], [760, 550], [680, 500]]);
    let o = leg([[250, 560], [150, 640], [120, 735]]) + leg([[420, 600], [380, 680], [420, 750]]) + leg([[590, 570], [640, 660], [730, 720]]) + leg([[200, 260], [90, 200], [20, 230]]) + leg([[330, 170], [270, 70], [170, 40]]) + leg([[560, 180], [600, 80], [700, 40]]);
    o += A(shell, '#962529') + A([...curve([[125, 440], [260, 540], [470, 560], [728, 420]]), ...curve([[730, 440], [640, 560], [440, 610], [230, 580], [120, 470]])], '#2F6E6E') + A(curve([[170, 330], [260, 220], [400, 170], [420, 200], [290, 260], [200, 370]]), '#C2474D');
    o += dry(230, 268, 230, 26, -34, '#F8F8F5', 5) + A(head, '#0D2226') + A(curve([[700, 480], [790, 520], [890, 470], [860, 530], [760, 550], [690, 505]]), '#2F6E6E');
    o += A(oval(806, 402, 62, 52), '#FBF5E9') + A(oval(824, 406, 17, 40), INK) + A(oval(818, 386, 7, 9), '#fff') + pen(oval(806, 402, 62, 52, 170, 400), [6, 20, 5]);
    o += `<g font-family="monospace" font-weight="700" fill="#F8F8F5"><text x="236" y="478" font-size="180" transform="rotate(-9 330 455)">{;}</text></g>`;
    o += pen(shell, [9, 23, 9]) + pen([[150, 300], [320, 330], [520, 300], [712, 340]], [2, 12, 3]) + pen(head, [8, 20, 8]);
    o += pen([[880, 500], [950, 520], [985, 470]], [15, 13, 2]) + pen([[850, 535], [900, 600], [965, 590]], [15, 13, 2]) + pen([[780, 310], [800, 200], [900, 130], [960, 160]], [9, 7, 3]) + pen([[830, 318], [890, 240], [985, 230]], [8, 6, 3]);
    return svg(o, label);
  }
  function noiseFoe(label) {
    const cx = 500, cy = 385, r = MF.rng(11); let o = '';
    for (let i = 0; i < 84; i++) {
      const a = i / 84 * Math.PI * 2, l = 60 + 170 * Math.abs(noise(i * .55, 3, 8) * 2) ** .8 + r() * 45, p = (d, s) => [cx + Math.cos(a) * d * 1.18 - Math.sin(a) * s, cy + Math.sin(a) * d * .95 + Math.cos(a) * s], w = 7 + r() * 5;
      o += A([p(196, -w), p(206 + l, -w * .55), p(212 + l, w * .5), p(196, w)], ['#F8F8F5', '#6DC3C3', '#F8F8F5', '#C2474D', '#2F6E6E'][i % 5]);
    }
    o += A(oval(cx, cy, 238, 192), '#0A1316') + A([...oval(cx, cy, 230, 185, 20, 160), ...oval(cx, cy - 14, 224, 150, 160, 20)], '#2F6E6E');
    const top = oval(cx, cy + 40, 165, 62, 180, 360, 12), low = oval(cx, cy + 40, 165, 96, 180, 0, 12), tooth = (P, d) => { let q = ''; for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]]; q += A([a, b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + d * (.7 + .5 * r())]], '#FBF5E9'); } return q; };
    o += A([...top, ...low.slice().reverse()], '#5E0F14') + tooth(top, 58) + tooth(low, -52) + pen(oval(cx, cy + 40, 165, 62, 176, 364), [4, 17, 4]) + pen(oval(cx, cy + 40, 165, 96, -4, 184), [4, 15, 4]);
    for (const [x, k] of [[418, 1], [590, .8]]) o += A(oval(x, cy - 84, 46 * k, 30 * k), '#FBF5E9') + A(oval(x + 8, cy - 82, 13 * k, 22 * k), INK) + pen(oval(x, cy - 84, 52 * k, 34 * k, 175, 375), [5, 18, 5]);
    o += pen(oval(cx, cy, 238, 192, 200, 548), [6, 22, 8]) + dry(320, 270, 130, 18, -42, '#F8F8F5', 3);
    return svg(o, label);
  }
  function deadline(label) {
    const L = [[330, 130], [318, 230], [390, 320], [470, 380], [392, 450], [316, 540], [330, 640]], R = [[670, 130], [684, 230], [612, 320], [532, 380], [610, 450], [688, 540], [672, 640]], body = [...curve(L), ...curve(R.slice().reverse())];
    let o = pen([[350, 330], [200, 300], [90, 170], [40, 60]], [20, 17, 3]) + pen([[650, 420], [800, 400], [900, 500], [975, 640]], [20, 17, 3]) + A([[28, 78], [62, 10], [72, 92]], INK) + A([[950, 622], [998, 700], [996, 610]], INK);
    o += A(body, '#DCE6E2') + A([...curve([[560, 130], [600, 230], [560, 310], [505, 380], [566, 450], [620, 540], [590, 640]]), ...curve(R.slice().reverse())], '#6DC3C3');
    o += A([...curve([[352, 260], [430, 238], [560, 268], [660, 246]]), ...curve([[612, 320], [532, 380], [470, 380], [390, 320]])], '#B3202C') + A([[494, 378], [508, 378], [510, 560], [490, 560]], '#B3202C') + A([...curve([[324, 628], [400, 560], [500, 500], [600, 566], [676, 628]]), [672, 645], [330, 645]], '#D3163F');
    o += A(oval(498, 196, 108, 52), '#FBF5E9') + A(oval(520, 198, 38, 44), '#B3202C') + A(oval(524, 198, 15, 32), INK) + A(oval(512, 180, 8, 8), '#fff') + pen(oval(498, 196, 114, 56, 176, 372), [6, 24, 5]) + pen(oval(498, 196, 108, 52, 10, 170), [2, 9, 2]);
    for (const [y, s] of [[96, 1], [662, 1.08]]) o += A([[500 - 236 * s, y - 34], [500 + 226 * s, y - 42], [500 + 236 * s, y + 24], [500 - 226 * s, y + 34]], '#0D2226') + A([[500 - 236 * s, y - 34], [500 + 226 * s, y - 42], [500 + 228 * s, y - 22], [500 - 232 * s, y - 12]], '#E3A900') + pen([[500 - 236 * s, y - 34], [500 + 226 * s, y - 42], [500 + 236 * s, y + 24], [500 - 226 * s, y + 34], [500 - 236 * s, y - 34]], [9, 16, 9], { straight: 1 });
    o += pen(L, [12, 20, 12]) + pen(R, [12, 20, 12]) + dry(362, 520, 110, 18, 62, '#F8F8F5', 6);
    return svg(`<g transform="rotate(7 500 380)">${o}</g>`, label);
  }
  const FOE = { bug, noise: noiseFoe, deadline }, foe = (id, label) => (memo[id] ||= FOE[id]('@@')).replace('@@', label);

  const ICON = { book: 'M0 -14C-10 -22 -26 -22 -34 -17V20C-26 15 -10 15 0 23C10 15 26 15 34 20V-17C26 -22 10 -22 0 -14ZM0 -14V23', star: 'M0 -38L7 -9L36 -11L11 4L21 32L0 12L-21 32L-11 4L-36 -11L-7 -9Z',
    gear: 'M' + Array.from({ length: 8 }, (_, j) => [[-13, 26], [-9, 35], [9, 35], [13, 26]].map(([d, r]) => { const a = (j * 45 + d) * Math.PI / 180; return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join('L')).join('L') + 'ZM12 0A12 12 0 1 0 -12 0A12 12 0 1 0 12 0Z',
    eye: 'M-38 0C-20 -24 20 -24 38 0C20 24 -20 24 -38 0ZM11 0A11 11 0 1 0 -11 0A11 11 0 1 0 11 0Z' };
  const icon = k => `<svg class="ico" viewBox="-42 -42 84 84" aria-hidden="true"><path d="${ICON[k]}" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/></svg>`;

  /* a tiny world: land from layered noise, four peoples that settle and spread, and a meteor wherever you click */
  function world(cv, told) {
    const w = cv.width = 208, h = cv.height = 117, g = cv.getContext('2d'), I = g.createImageData(w, h), E = new Float32Array(w * h), burn = new Uint8Array(w * h);
    const PAL = [[-.2, '16343f'], [-.09, '1f5254'], [0, '3b8583'], [.035, 'd9c58f'], [.13, '6b9e4f'], [.21, '3f7340'], [.28, '8a7a5c'], [.35, '6b6660'], [9, 'eef0ea']].map(([v, c]) => [v, [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16))]);
    const FOLK = [[244, 34, 74], [248, 248, 245], [227, 169, 0], [187, 102, 209]]; let seed = 69, homes = [], loop = 0, sky = [], goal = 420;
    const at = (x, y) => (y | 0) * w + (x | 0), ground = (x, y) => x > 1 && y > 1 && x < w - 2 && y < h - 2 && E[at(x, y)] > .035 && E[at(x, y)] < .22 && !burn[at(x, y)];
    function make(s) {
      seed = s; homes = []; burn.fill(0); const r = MF.rng(s);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const e = Math.max(Math.abs(x / w - .5) * 2, Math.abs(y / h - .5) * 2); E[at(x, y)] = .13 + noise(x / 34, y / 34, s) * .75 + noise(x / 14, y / 14, s + 1) * .32 + noise(x / 5, y / 5, s + 2) * .12 - .42 * e ** 4; }
      for (let f = 0; f < 4; f++) for (let k = 0; k < 500; k++) { const x = r() * w | 0, y = r() * h | 0; if (ground(x, y) && homes.every(q => Math.hypot(q.x - x, q.y - y) > 26)) { homes.push({ x, y, f }); break; } }
      draw(); clearInterval(loop); if (!MF.still()) loop = setInterval(grow, 110); else { for (let i = 0; i < 260; i++) grow(1); draw(); }
    }
    function grow(silent) {
      if (!cv.isConnected || (silent !== 1 && !cv.closest('.live'))) { if (!cv.isConnected) clearInterval(loop); return; }
      const many = goal - homes.length; for (let n = Math.min(90, many > 40 ? 90 : many * 2); n > 0 && homes.length && homes.length < goal; n--) settle();
      if (silent !== 1) draw();
    }
    function settle() { const q = homes[Math.random() * homes.length | 0], a = Math.random() * 6.28, d = 2 + Math.random() * 3, x = q.x + Math.cos(a) * d | 0, y = q.y + Math.sin(a) * d | 0; if (ground(x, y) && !homes.some(p => Math.abs(p.x - x) < 2 && Math.abs(p.y - y) < 2)) homes.push({ x, y, f: q.f }); }
    function draw() {
      told?.(homes.length);
      const D = I.data; for (let i = 0, p = 0; i < E.length; i++, p += 4) { let k = 0; while (E[i] > PAL[k][0]) k++; const c = PAL[k][1], lit = 1 + Math.max(-.28, Math.min(.28, (E[i] - (E[i - w - 1] ?? E[i])) * 5)) * (E[i] > 0), b = burn[i] ? .42 : 1; D[p] = c[0] * lit * b; D[p + 1] = c[1] * lit * b; D[p + 2] = c[2] * lit * b; D[p + 3] = 255; }
      g.putImageData(I, 0, 0); for (const q of homes) { g.fillStyle = `rgb(${FOLK[q.f]})`; g.fillRect(q.x, q.y, 1, 1); g.fillStyle = '#1a1412'; g.fillRect(q.x, q.y + 1, 1, 1); }
      for (const m of sky) { const x = m.x + (1 - m.t) * 60, y = m.y - (1 - m.t) * 70; g.fillStyle = '#ffd84a'; for (let i = 0; i < 12; i++) g.fillRect(x + i * 1.4, y - i * 1.6, 2, 2); g.fillStyle = '#ec533d'; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = '#fff'; g.fillRect(x - 1, y - 1, 2, 2); }
    }
    function crash(cx, cy) {
      const R = 9 + Math.random() * 5; for (let y = Math.max(0, cy - 20 | 0); y < Math.min(h, cy + 20); y++) for (let x = Math.max(0, cx - 20 | 0); x < Math.min(w, cx + 20); x++) { const d = Math.hypot(x - cx, y - cy) / R; if (d < 1) E[at(x, y)] -= .34 * (1 - d * d); else if (d < 1.35) { E[at(x, y)] += .05 * (1.35 - d); burn[at(x, y)] = 1; } }
      homes = homes.filter(q => Math.hypot(q.x - cx, q.y - cy) > R * 1.4); draw();
    }
    function meteor(x, y) {
      if (MF.still()) return crash(x, y); const m = { x, y, t: 0 }, t0 = performance.now(); sky.push(m);
      (function fall() { m.t = Math.min(1, (performance.now() - t0) / 420); draw(); if (m.t < 1) return requestAnimationFrame(fall); sky.splice(sky.indexOf(m), 1); crash(x, y); })();
    }
    cv.onclick = e => { const b = cv.getBoundingClientRect(), key = !e.detail; SND.play('meteor'); meteor(key ? 40 + Math.random() * 128 : (e.clientX - b.left) / b.width * w, key ? 30 + Math.random() * 57 : (e.clientY - b.top) / b.height * h); };
    make(seed); return { next: () => make(Math.random() * 9e5 | 0), reach(p) { const g = 4 + Math.round(p * 416); if (g === goal) return; goal = g; if (homes.length > goal) { homes.length = goal; draw(); } else if (MF.still()) { for (let i = 0; i < 60; i++) grow(1); draw(); } } };
  }

  /* the voice: brush bars that leave the mouth. [height, speed of change, roughness] for each of the eight emotions */
  const MOOD = [[.34, .5, .1], [.22, .3, .05], [.7, .95, .2], [.32, .22, .12], [1, 1.25, .5], [.55, 1.7, .55], [.5, .7, .8], [.85, 2.2, .3]];
  const voice = () => `<div class="voice">${pic('me-back', 'v-me')}<svg viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => { const x = 588 - i * 14.6, k = i % 3; return `<path style="transform-origin:0 150px" d="M${x} ${12 + k * 6}L${x + 7} ${9 + k * 4}L${x + 8} ${290 - k * 5}L${x + 1} ${286 - k * 3}Z" fill="${i % 3 ? '#F8F8F5' : 'var(--mf-accent)'}"/>`; }).join('')}</svg></div>`;
  function speak(el, e) { const [amp, f, j] = MOOD[e]; el.querySelectorAll('path').forEach((p, i) => { const s = Math.abs(Math.sin(i * f * .55 + .6)) * (1 - j) + Math.abs(noise(i * 1.7, e, 5)) * 2 * j; p.style.transform = `scaleY(${Math.max(.03, amp * s * (i < 5 ? .35 + i * .13 : 1) * (1 - i * .008)).toFixed(3)})`; }); }

  /* the figure and the five virtues */
  function virtues(V, names, ranks) {
    const X = 400, Y = 378, R = 232, at = (i, r) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return [X + Math.cos(a) * r, Y + Math.sin(a) * r]; }, poly = f => V.map((v, i) => at(i, f(v)).map(n => n.toFixed(1)).join()).join(' ');
    const S = [[42, 2, 'start'], [0, -46, 'middle', -72], [42, 4, 'start'], [-42, 4, 'end'], [0, -46, 'middle', -72]];
    return `<div class="virt"><svg viewBox="0 0 800 720" role="img" aria-label="${names.map((n, i) => `${n} ${V[i]}/5`).join(', ')}"><circle cx="${X}" cy="${Y}" r="${R}" class="hair"/>${[1, .6].map(k => `<polygon class="hair" points="${poly(() => 195 * k)}"/>`).join('')}${V.map((_, i) => `<path class="hair" d="M${X} ${Y}L${at(i, R).join(' ')}"/>`).join('')}<polygon class="val" points="${poly(v => 39 * v)}"/>${V.map((v, i) => { const [x, y] = at(i, R), s = S[i]; return `<g class="node" data-v="${i}"><circle cx="${x}" cy="${y - (i ? 0 : 50)}" r="28"/><text class="n" x="${x}" y="${y + 11 - (i ? 0 : 50)}" text-anchor="middle">${v}</text><text class="w" x="${x + s[0]}" y="${y + s[1] + (i ? 0 : -52) - (s[3] ? 24 : 0)}" text-anchor="${s[2]}">${names[i]}</text><text class="r" x="${x + s[0]}" y="${y + s[1] + 25 + (i ? 0 : -52) - (s[3] ? 24 : 0)}" text-anchor="${s[2]}">${ranks[i]}</text></g>`; }).join('')}</svg>${pic('me-stand', 'v-stand')}</div>`;
  }
  return { pic, load, fetchPic, foe, icon, world, voice, speak, virtues };
})();
