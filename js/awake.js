/* The secret of the opening scene. Every press on the portrait cracks it; the cracks heal if left alone.
   The fifth breaks it, another self stands behind it, and the whole film turns black and gold until the next press. */
const AWAKE = (() => {
  const boot = document.getElementById('boot'), SIL = boot.querySelector('#b-sil path').getAttribute('d'), DIAL = boot.querySelector('.b-dial').innerHTML, root = document.documentElement, BOX = [872, 1108], NEED = 5;
  const sil = o => `<path ${o} d="${SIL}"/>`, on = () => root.classList.contains('is-awake');

  /* the parts that stand inside the portrait's box: echoes, the other self, the cracks and the place to press */
  const echoes = () => [1, 2].map(n => `<svg class="h-echo e${n}" viewBox="0 0 872 1108" aria-hidden="true">${sil('')}</svg>`).join('');
  const self = label => `<svg class="h-self" viewBox="0 0 872 1108" aria-hidden="true"><defs><linearGradient id="a-fire" x1="0" y1="1" x2=".25" y2="0"><stop offset="0" stop-color="#7A3B00"/><stop offset=".34" stop-color="#2B1200"/><stop offset=".7" stop-color="#080503"/></linearGradient></defs>${sil('fill="url(#a-fire)"')}<g clip-path="url(#h-sil)">${[.93, .85, .76, .66, .55, .43].map((s, i) => `<g transform="translate(${470 * (1 - s)} ${520 * (1 - s)}) scale(${s})">${sil(`class="a-in" pathLength="100" style="--i:${i}"`)}</g>`).join('')}</g>${sil('class="a-rim" pathLength="100"')}<g transform="translate(352 316)"><g class="a-eye"><path d="M-250 0L-20 -9L150 0L-20 9Z"/><path d="M0 -62L9 0L0 62L-9 0Z"/><circle r="15"/></g></g></svg>
    <svg class="h-hit" viewBox="0 0 872 1108"><defs><clipPath id="h-sil">${sil('')}</clipPath></defs><g class="cracks" clip-path="url(#h-sil)"></g>${sil(`class="h-press" role="button" tabindex="0" aria-label="${label}"`)}</svg>`;
  const dial = `<svg class="b-dial" viewBox="-300 -300 600 600" aria-hidden="true">${DIAL}</svg>`;

  function make(pin, restart) {
    const me = pin.querySelector('.h-me'), svg = pin.querySelector('.h-hit'), nest = svg.querySelector('.cracks'), press = svg.querySelector('.h-press'), img = me.querySelector('.pic img'); let n = 0, mend = 0, beat = 0, shards = null, cv, g, W, H;
    const local = (x, y) => { const m = press.getScreenCTM(); return m ? new DOMPoint(x, y).matrixTransform(m.inverse()) : { x: 436, y: 420 }; };

    /* one press: a star of branching lines from the point that was hit */
    function crack(x, y) {
      const r = MF.rng(Math.random() * 1e6 | 0), P = [], arms = 5 + n; const walk = (x, y, a, len, w) => { let d = `M${x.toFixed(0)} ${y.toFixed(0)}`; for (let i = 0; i < len; i++) { a += (r() - .5) * 1.1; const s = 26 + r() * 62; x += Math.cos(a) * s; y += Math.sin(a) * s; d += `L${x.toFixed(0)} ${y.toFixed(0)}`; if (r() < .34 && w > 4) walk(x, y, a + (r() < .5 ? -1 : 1) * (.6 + r() * .6), 2 + r() * 3 | 0, w * .55); } P.push([d, w]); };
      for (let i = 0; i < arms; i++) walk(x, y, (i + r() * .7) / arms * 6.283, 3 + n + r() * 3 | 0, 5 + r() * 4);
      const e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.setAttribute('class', 'crack'); e.innerHTML = P.map(([d, w]) => `<path class="glow" pathLength="1" d="${d}" stroke-width="${(w * 3.4).toFixed(1)}"/>`).join('') + P.map(([d, w]) => `<path pathLength="1" d="${d}" stroke-width="${w.toFixed(1)}"/>`).join(''); nest.append(e);
    }
    /* the heart behind the cracks: the more of them, the faster */
    function thump() { clearTimeout(beat); if (!n || !pin.isConnected) return; SND.play('heart'); if (!MF.still()) me.animate([{ scale: 1 }, { scale: 1 + n * .008, offset: .18 }, { scale: 1, offset: .4 }, { scale: 1 + n * .005, offset: .55 }, { scale: 1 }], 420); beat = setTimeout(thump, 1250 - n * 190); }
    function heal() { clearTimeout(mend); mend = setTimeout(() => { if (!n) return; n--; const c = nest.querySelector('.crack:not(.gone)'); c?.classList.add('gone'); setTimeout(() => c?.remove(), 700); mend = setTimeout(heal, 200); }, n ? 4200 : 0); }
    function calm() { n = 0; clearTimeout(mend); clearTimeout(beat); nest.replaceChildren(); }

    function shatter(cx, cy) {
      const b = pin.getBoundingClientRect(), q = me.querySelector('.pic').getBoundingClientRect(), k = q.width / BOX[0], path = new Path2D(SIL), C = 8, R = 10, r = MF.rng(5), at = Array.from({ length: R + 1 }, (_, j) => Array.from({ length: C + 1 }, (_, i) => [(i + (i % C ? (r() - .5) * .8 : 0)) / C * BOX[0], (j + (j % R ? (r() - .5) * .8 : 0)) / R * BOX[1]]));
      cv = document.createElement('canvas'); cv.className = 'h-shards'; W = cv.width = b.width; H = cv.height = b.height; pin.append(cv); g = cv.getContext('2d'); shards = []; const hx = cx - b.left, hy = cy - b.top;
      for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) for (const T of [[at[j][i], at[j][i + 1], at[j + 1][i]], [at[j + 1][i], at[j][i + 1], at[j + 1][i + 1]]]) {
        const mx = (T[0][0] + T[1][0] + T[2][0]) / 3, my = (T[0][1] + T[1][1] + T[2][1]) / 3; if (!g.isPointInPath(path, mx, my)) continue;
        const X = Math.min(...T.map(p => p[0])), Y = Math.min(...T.map(p => p[1])), w = Math.max(...T.map(p => p[0])) - X, h = Math.max(...T.map(p => p[1])) - Y, c = document.createElement('canvas'), o = c.getContext('2d'); c.width = Math.ceil(w * k) + 2; c.height = Math.ceil(h * k) + 2;
        o.scale(k, k); o.beginPath(); T.forEach(p => o.lineTo(p[0] - X, p[1] - Y)); o.closePath(); o.save(); o.clip(); o.drawImage(img, -X, -Y, BOX[0], BOX[1]); o.restore(); o.strokeStyle = '#FFE9A8'; o.lineWidth = 2.5; o.stroke();
        const x = q.left - b.left + mx * k, y = q.top - b.top + my * k, a = Math.atan2(y - hy, x - hx) + (r() - .5) * .5, v = H * (.35 + r() * 1.25) / (1 + Math.hypot(x - hx, y - hy) / H); shards.push({ c, ox: (mx - X) * k, oy: (my - Y) * k, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - H * .18, r: 0, s: (r() - .5) * 9, z: 1, vz: (r() - .25) * 1.3, t: 0 });
      }
    }
    function flash() { if (MF.still()) return; const w = document.createElement('i'); w.className = 'flash is-gold'; document.body.append(w); const end = () => w.remove(); w.animate({ opacity: [1, 0] }, { duration: 620, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' }).finished.then(end, end); }
    /* cross over, either way: the scene goes off again in its new colours */
    function cross(to) { calm(); flash(); root.classList.toggle('is-awake', to); SND.swell(to); if (!MF.still()) pin.querySelectorAll('.lc i, .sun, .h-ring, .h-me').forEach(e => e.getAnimations().forEach(a => { if (a.animationName && /slam|boom|punch/.test(a.animationName)) { a.currentTime = 0; a.play(); } })); restart(); }
    function hit(cx, cy) {
      if (on()) { SND.play('back'); cross(false); return 1; }
      if (!me.querySelector('.pic[data-wait]') && ++n >= NEED) { if (!MF.still()) shatter(cx, cy); SND.play('shatter'); SND.play('awake'); cross(true); return 1; }
      const p = local(cx, cy); crack(p.x, p.y); SND.play('crack'); thump(); heal(); return .35 + n * .1;
    }
    return {
      press, hit, calm,
      middle() { const b = press.getBoundingClientRect(); return [b.left + b.width * .42, b.top + b.height * .32]; },
      frame(dt) {
        if (!shards) return; g.clearRect(0, 0, W, H); let live = 0;
        for (const s of shards) { s.t += dt; s.vy += H * 1.9 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.s * dt; s.z = Math.max(.2, s.z + s.vz * dt); if (s.t > 1.9 || s.y > H * 1.3) continue; live++; g.save(); g.globalAlpha = Math.min(1, (1.9 - s.t) * 2); g.translate(s.x, s.y); g.rotate(s.r); g.scale(s.z * Math.cos(s.r * .8), s.z); g.drawImage(s.c, -s.ox, -s.oy); g.restore(); }
        if (!live) { cv.remove(); shards = null; }
      },
    };
  }
  return { shape: SIL, echoes, self, dial, make, get on() { return on(); } };
})();
