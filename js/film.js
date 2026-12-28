/* The projector. The page is a row of acts; each act is pinned while the scroll plays it from 0 to 1.
   An element says when it moves with data-t="in0 in1 out0 out1|from|to": x y in % of the view height, X in % of its width,
   s scale, r turn, k skew, o opacity, c a slanted cut (1 hidden, 0 whole). data-z is its depth under the pointer. */
const FILM = (() => {
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v), k = (p, a, b) => (b <= a ? +(p >= b) : clamp((p - a) / (b - a))), mix = (a, b, t) => a + (b - a) * t;
  const ease = x => 1 - (1 - x) ** 3, sink = x => x * x * x, sway = x => (x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
  const LEAD = .42, GOLD = ['#040301', '#2B1B03', '#A87206'].map(SKY.rgb); let gold = 0, acts = [], W = 1, H = 1, vel = 0, was = 0, mx = 0, my = 0, tx = 0, ty = 0, last = 0, on = false, now = null, heard = () => {}, t = 0;

  /* ---------- writing ---------- */
  const T = (w, from = '', to = '', z = 0) => `data-t="${w}|${from}|${to}"${z ? ` data-z="${z}"` : ''}`;
  const pick = (v, i, n) => (typeof v === 'function' ? v(i, n) : v);
  /* a word whose letters move one after another */
  function letters(text, w, { step = .008, back = step, from = 'y30 o0', to = 'o0', cls = '' } = {}) {
    const n = [...text.normalize('NFC').replace(/ /g, '')].length; let i = 0;
    return `<span class="mf-sr">${text}</span><span class="lt ${cls}" aria-hidden="true">${text.normalize('NFC').split(' ').map(q => `<span class="lw">${[...q].map(ch => { const j = i++; return `<span class="lc" style="--i:${j}" ${T([w[0] + j * step, w[1] + j * step, w[2] + j * back, w[3] + j * back].map(v => +v.toFixed(4)).join(' '), pick(from, j, n), pick(to, j, n))}><i>${ch}</i></span>`; }).join('')}</span>`).join(' ')}</span>`;
  }
  /* a sentence that lights up word by word; *these words* take the accent */
  function words(text, a, b, out = '.86 .97', to = 'o0 y-14', from = 'o0.1 y2.4') {
    let hot = false; const L = text.split(' '), n = L.length;
    return `<span class="mf-sr">${text.replace(/\*/g, '')}</span><span aria-hidden="true">${L.map((q, i) => { const open = q[0] === '*', shut = /\*[.,:;!?]?$/.test(q); if (open) hot = true; const s = `<span class="wd${hot ? ' hot' : ''}" ${T(`${mix(a, b, i / n).toFixed(4)} ${mix(a, b, (i + 2.4) / n).toFixed(4)} ${out}`, from, to)}>${q.replace(/\*/g, '')}</span>`; if (shut) hot = false; return s; }).join(' ')}</span>`;
  }

  /* ---------- playing ---------- */
  const read = s => { const o = {}; s.replace(/([a-zA-Z])(-?[\d.]+)/g, (_, a, v) => { o[a] = +v; }); return o; };
  function load(stage, plays, told) {
    heard = told; acts = [...stage.children].map(el => ({ el, pin: el.firstElementChild, id: el.dataset.id, chap: el.dataset.chap, rest: +el.dataset.rest, tones: el.dataset.tones.split(' ').map(SKY.rgb), light: PAINT.light(el.dataset.id), p: -1, shown: null, play: plays[el.dataset.id]?.(el.firstElementChild), set: [...el.querySelectorAll('[data-t]')].map(e => { const [w, f, o] = e.dataset.t.split('|'), [a, b, c = 9, d = 9] = w.split(' ').map(Number); return { e, a, b, c, d, F: read(f), O: read(o), z: +e.dataset.z || 0, css: '', op: '', cut: '' }; }) }));
    now = null; measure();
  }
  function measure() { W = document.documentElement.clientWidth; H = acts[0]?.pin.offsetHeight || innerHeight; for (const a of acts) { a.top = a.el.offsetTop; a.len = a.el.offsetHeight - H; a.lead = a === acts[0] ? 0 : LEAD * H; a.play?.size?.(W, H); } SKY.size(); PAINT.size(W, H); }
  const raw = a => (scrollY - a.top + a.lead) / (a.len + a.lead), spot = (a, p) => Math.max(0, a.top - a.lead + p * (a.len + a.lead));
  const find = id => acts.find(a => a.id === id);

  /* what cannot be seen is not painted at all: a scene then builds up piece by piece instead of all at once */
  function show(e, op) { e.style.opacity = op; const v = +op < .002 ? 'hidden' : ''; if (e.style.visibility !== v) e.style.visibility = v; }
  function move(q, p, still) {
    const i = 1 - ease(k(p, q.a, q.b)), o = q.c > 1.5 ? 0 : sink(k(p, q.c, q.d)), F = q.F, O = q.O, v = n => (F[n] || 0) * i + (O[n] || 0) * o;
    const op = clamp(1 + ((F.o ?? 1) - 1) * i + ((O.o ?? 1) - 1) * o).toFixed(3); if (op !== q.op) show(q.e, q.op = op); if (op === '0.000') return;
    if (still) return; const s = 1 + ((F.s ?? 1) - 1) * i + ((O.s ?? 1) - 1) * o, x = v('x') * H / 100 + mx * q.z, y = v('y') * H / 100 + my * q.z, r = v('r'), sk = v('k'), X = v('X');
    const css = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)${X ? ` translateX(${X.toFixed(1)}%)` : ''}${r ? ` rotate(${r.toFixed(2)}deg)` : ''}${sk ? ` skewX(${sk.toFixed(1)}deg)` : ''}${s !== 1 ? ` scale(${s.toFixed(4)})` : ''}`; if (css !== q.css) q.e.style.transform = q.css = css;
    if (F.c !== undefined || O.c !== undefined) { const a = (F.c || 0) * i, b = (O.c || 0) * o, cut = a > .001 ? `polygon(-20% 0,${(124 - a * 146).toFixed(1)}% 0,${(104 - a * 146).toFixed(1)}% 100%,-20% 100%)` : b > .001 ? `polygon(${(b * 146 - 2).toFixed(1)}% 0,130% 0,130% 100%,${(b * 146 - 22).toFixed(1)}% 100%)` : 'none'; if (cut !== q.cut) q.e.style.clipPath = q.cut = cut; }
  }
  function frame(ts) {
    if (!on) return; requestAnimationFrame(frame); const dt = Math.min(.1, (ts - last) / 1000 || .016), still = MF.still(); last = ts; t += dt;
    const y = scrollY; vel = mix(vel, (y - was) / H, .22); was = y; mx = mix(mx, tx, 1 - Math.exp(-dt * 4)); my = mix(my, ty, 1 - Math.exp(-dt * 4));
    let cur = acts[0], tones = acts[0].tones, light = acts[0].light; PAINT.clear();
    for (const a of acts) {
      const r = raw(a), near = r > -.01 && y < a.top + a.len + H; if (r > .1) cur = a;
      if (r > 0 && a !== acts[0]) { const w = sway(clamp((y - a.top + LEAD * H) / (H * .7))); tones = tones.map((c, i) => c.map((v, j) => mix(v, a.tones[i][j], w))); light = light.map((v, i) => mix(v, a.light[i], w)); }
      if (near !== a.shown) { a.shown = near; a.pin.classList.toggle('off', !near); if (near) a.p = clamp(r < .5 ? Math.max(0, r - .2) : r > .8 ? 1 : r - .12); else a.play?.leave?.(); }
      if (!near) continue; const goal = clamp(r); a.p = still ? goal : Math.abs(goal - a.p) < .00004 ? goal : mix(a.p, goal, 1 - Math.exp(-dt * 6.5));
      for (const q of a.set) move(q, a.p, still); const tint = a.play?.frame?.(a.p, t, dt, { vel, mx, my, W, H, still }); PAINT.draw(a.id, a.p, t, still); a.pin.classList.toggle('is-past', a.p > .9); if (tint && a === cur) tones = [tones[0], tones[1].map((v, j) => mix(v, tint[j] * .5, .7)), tint];
    }
    /* after the awakening every scene leans towards black and gold */
    const wake = document.documentElement.classList.contains('is-awake'); gold = still ? +wake : mix(gold, +wake, 1 - Math.exp(-dt * 3)); if (gold > .004) tones = tones.map((c, i) => c.map((v, j) => mix(v, GOLD[i][j], gold * .86)));
    if (cur !== now) { now?.el.classList.remove('on'); cur.el.classList.add('on'); now = cur; heard(cur); }
    const far = Math.max(1, document.documentElement.scrollHeight - innerHeight); const way = document.querySelector('.bar-way'); if (way) way.style.transform = `scaleX(${(y / far).toFixed(4)})`; SKY.draw(t, dt, tones, y / H, still ? 0 : vel, mx, my, still, light);
  }
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) last = performance.now(); });
  addEventListener('resize', () => acts.length && measure());
  /* Tab reaches a link that has not come on stage yet: play the film to the moment it is there */
  addEventListener('keydown', e => { if (e.key === 'Tab') document.documentElement.classList.add('is-tab'); }, true); addEventListener('pointerdown', () => document.documentElement.classList.remove('is-tab'), true);
  document.addEventListener('focusin', e => {
    const a = acts.find(x => x.el.contains(e.target)); if (!a || !e.target.matches(':focus-visible')) return; const el = e.target.closest('[data-t]'), q = a.set.find(x => x.e === el), r = raw(a), lo = q ? q.b : .1, hi = q ? q.c : .9;
    if (r < lo || r > hi) scrollTo({ top: spot(a, q ? Math.min(q.b + .03, 1) : a.rest), behavior: 'instant' });
  });
  return { T, show, letters, words, load, measure, find, spot, raw, start() { if (!on) { on = true; last = performance.now(); requestAnimationFrame(frame); } }, stop() { on = false; }, snap(id) { const a = find(id); if (a) a.shown = null; }, k, mix, ease, sink, sway, clamp, get now() { return now; }, get acts() { return acts; } };
})();
