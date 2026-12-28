/* The Trial: three foes, four orders. A ring to strike, a ring to guard, and three gems that end in one joined blow.
   It waits behind a gate; scrolling away or Esc leaves it. */
const TRIAL = (() => {
  const $ = (q, r = document) => r.querySelector(q), wait = ms => new Promise(f => setTimeout(f, MF.still() ? Math.min(ms, 350) : ms)), ROLES = ['scholar', 'mage', 'artificer'], ICON = { scholar: 'book', mage: 'star', artificer: 'gear', observe: 'eye' }, CLASS = { scholar: '#F0479F', mage: '#8F7BFF', artificer: '#FF8A1F', all: '#F2B70C' };
  const PAINTS = { bug: ['#FB5500', '#F2B70C', '#F4224A'], noise: ['#8F7BFF', '#19B5A5', '#BB66D1'], deadline: ['#F2B70C', '#F4224A', '#6C8CF0'] };
  let el, t, onWin, run = 0, S, busy = true, open = false, drop = null;

  const html = t => `
    <div class="foe"><div class="foe-art"></div></div><canvas class="fx" aria-hidden="true"></canvas>
    <div class="aim" hidden aria-hidden="true"><svg viewBox="-100 -100 200 200"><circle r="50" class="zone"/><circle r="50" class="fix"/>${Array.from({ length: 24 }, (_, i) => `<path d="M0 ${i % 6 ? -60 : -66}V-56" transform="rotate(${i * 15})"/>`).join('')}</svg><svg class="run" viewBox="-100 -100 200 200"><circle r="50"/>${[0, 90, 180, 270].map(a => `<path d="M-7 -62L0 -51L7 -62Z" transform="rotate(${a})"/>`).join('')}</svg></div>
    <b class="dmg mf-num" aria-hidden="true"></b><b class="call" aria-hidden="true"></b>
    <div class="foe-hud"><p class="mf-tag is-paper" data-mf="tag"></p><div class="hp"><s></s><i class="mf-meter" role="meter" aria-valuemin="0" aria-valuemax="100"></i></div><p class="weakness"><span></span>${ROLES.map(r => `<i data-role="${r}">${ART.icon(ICON[r])}</i>`).join('')}</p></div>
    ${ART.pic('me-back', 'hero')}
    <div class="orders"><p class="log" role="status"></p>
      <ul class="mf-list" aria-label="${t(DATA.ui.askTrial)}">${Object.entries(DATA.moves).map(([id, m]) => `<li class="mf-row" data-mf="band"><button data-move="${id}"><b>${t(m.word)}</b><span>${t(m.act)}</span></button>${ART.icon(ICON[id])}</li>`).join('')}</ul></div>
    <div class="hero-hud"><p>${t(DATA.ui.resolve)} <b class="mf-num"></b></p><i class="mf-meter" role="meter" aria-label="${t(DATA.ui.resolve)}" aria-valuemin="0" aria-valuemax="100"></i><p class="focus"><span>${t(DATA.ui.focus)}</span><i></i><i></i><i></i></p></div>
    <div class="myface" aria-hidden="true"><div><b></b>${ART.pic('portrait')}</div></div><div class="omen" aria-hidden="true"><div><b></b><span></span></div></div>
    <div class="verdict" hidden></div>
    <div class="gate"><div><h2>${t(DATA.menu.find(m => m.id === 'trial').word)}</h2><p>${t(DATA.ui.gate)}</p><p class="btns"><button class="mf-btn is-hot" data-mf="tag" data-fight>${t(DATA.ui.fight)}</button></p></div></div>`;

  const set = o => { PAINT.more.trial = o; };
  const spot = q => { const e = $(q, el); return q === '.foe' ? [e.offsetLeft + e.offsetWidth * .5, e.offsetTop + e.offsetHeight * .46] : [el.clientWidth * (el.clientWidth < el.clientHeight ? .72 : .86), el.clientHeight * .56]; };
  const say = s => { $('.log', el).textContent = s; }, lock = v => { busy = v; el.classList.toggle('is-busy', v); }, anim = (e, k, o) => (MF.still() ? null : e.animate(k, o));
  const shake = (n = 1) => anim(el, [0, 1, -.8, .6, -.4, .2, 0].map((v, i) => ({ translate: `${v * 14 * n}px ${(i % 2 ? -v : v) * 10 * n}px` })), 340);
  function hud() {
    const f = S.foe, p = Math.max(0, S.fhp) / f.hp, m = $('.foe-hud .mf-meter', el), h = $('.hero-hud .mf-meter', el), tag = $('.foe-hud .mf-tag', el); if (tag.textContent !== t(f.name)) tag.textContent = t(f.name);
    m.style.setProperty('--v', p); $('.hp s', el).style.transform = `scaleX(${p})`; m.setAttribute('aria-valuenow', Math.round(p * 100)); m.setAttribute('aria-label', t(f.name)); h.style.setProperty('--v', S.hp / 100); h.setAttribute('aria-valuenow', S.hp); $('.hero-hud b', el).textContent = S.hp; h.style.setProperty('--c', S.hp < 35 ? 'var(--mf-warn)' : 'var(--mf-good)');
    $('.foe-art', el).style.setProperty('--hurt', (1 - p).toFixed(2)); $('.foe-art', el).classList.toggle('is-mad', p < .45); const known = S.seen[f.weak]; $('.weakness span', el).textContent = `${t(DATA.ui.weakTo)}: ${known ? t(DATA.moves[f.weak].word) : t(DATA.ui.unknown)}`; el.querySelectorAll('.weakness i').forEach(i => { const r = i.dataset.role; i.className = r === f.weak ? (known ? 'is-weak' : '') : S.seen[r] || known ? 'is-dull' : ''; });
    el.querySelectorAll('.focus i').forEach((e, i) => e.classList.toggle('on', i < S.gem)); el.classList.toggle('is-full', S.gem >= 3);
  }
  const gem = () => { S.gem = Math.min(3, S.gem + 1); };
  function word(s, [x, y], c = '#F8F8F5') { const e = $('.call', el); e.textContent = s; e.style.cssText = `left:${x}px;top:${y}px;color:${c}`; e.animate([{ opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, offset: .14 }, { opacity: 1, scale: 1, offset: .8 }, { opacity: 0, scale: .96 }], 1000); }
  /* a band of colour with my face in it: only for the best blows */
  async function cutIn(name, c) { if (MF.still()) return; const e = $('.myface', el); e.style.setProperty('--k', c); $('b', e).textContent = name; SND.play('cut'); e.animate([{ clipPath: 'polygon(100% 0,100% 0,100% 100%,100% 100%)', visibility: 'visible' }, { clipPath: 'polygon(0 24%,100% 0,100% 76%,0 100%)', visibility: 'visible', offset: .2, easing: 'linear' }, { clipPath: 'polygon(0 24%,100% 0,100% 76%,0 100%)', visibility: 'visible', offset: .8 }, { clipPath: 'polygon(0 24%,0 24%,0 100%,0 100%)', visibility: 'visible' }], { duration: 950, easing: 'cubic-bezier(.2,.8,.2,1)' }); $('.pic', e).animate([{ translate: '12% 0' }, { translate: '-5% 0' }], 950); $('b', e).animate([{ translate: '-16% 0' }, { translate: '4% 0' }], 950); await wait(860); }

  async function meet(i, me) {
    S.i = i; S.foe = DATA.foes[i]; S.fhp = S.foe.hp; S.seen = {}; lock(true); const box = $('.foe-art', el), f = S.foe; box.innerHTML = ART.foe(f.id, t(f.name)); box.style.visibility = ''; hud(); set({ foe: i }); SND.play('tell');
    const o = $('.omen', el); $('b', o).textContent = t(f.name); $('span', o).textContent = t(f.line); o.style.setProperty('--k', PAINTS[f.id][0]); say(`${t(DATA.ui.appears, { foe: t(f.name) })} ${t(f.line)}`);
    anim(o, [{ clipPath: 'inset(0 100% 0 0)', visibility: 'visible' }, { clipPath: 'inset(0 0 0 0)', visibility: 'visible', offset: .2 }, { clipPath: 'inset(0 0 0 0)', visibility: 'visible', offset: .82 }, { clipPath: 'inset(0 0 0 100%)', visibility: 'visible' }], { duration: 1750, easing: 'cubic-bezier(.2,.8,.2,1)' });
    anim(box, [{ transform: 'translate(-30%,-8%) scale(1.7)', filter: 'brightness(0)', opacity: 0 }, { transform: 'scale(1.12)', filter: 'brightness(0)', opacity: 1, offset: .55 }, { transform: 'none', filter: 'brightness(1)', opacity: 1 }], { duration: 1150, easing: 'cubic-bezier(.2,.8,.2,1)' }); setTimeout(() => { if (me === run) { shake(.7); CLASH.sparks(...spot('.foe'), PAINTS[f.id], 40, 34); } }, 640); await wait(1650); if (me === run) lock(false);
  }
  /* the outer ring closes on the still one: the nearer the press, the better. guard: the same ring, on me */
  function aim(guard) {
    if (MF.still()) return Promise.resolve('good');
    return new Promise(done => {
      const box = $('.aim', el), ring = $('.run', box), t0 = performance.now(), DUR = guard ? 950 : 1150, from = 2.6, to = .55, [x, y] = spot(guard ? '.hero' : '.foe'); box.style.left = `${x}px`; box.style.top = `${y}px`; box.classList.toggle('is-guard', !!guard); box.hidden = false; el.classList.toggle('is-aim', !guard); const a = ring.animate([{ transform: `scale(${from}) rotate(-70deg)` }, { transform: `scale(${to}) rotate(20deg)` }], DUR);
      const end = q => { removeEventListener('pointerdown', hit, true); removeEventListener('keydown', key, true); clearTimeout(tm); a.cancel(); box.hidden = true; el.classList.remove('is-aim'); drop = null; done(q); };
      const hit = e => { const n = performance.now() - t0; if (n < 160) return; e?.preventDefault(); const off = Math.abs(from + (to - from) * n / DUR - 1); end(off < .19 ? 'perfect' : off < .5 ? 'good' : 'miss'); };
      const key = e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.stopPropagation(); hit(e); } }, tm = setTimeout(() => end('miss'), DUR); drop = () => end('miss'); addEventListener('pointerdown', hit, true); addEventListener('keydown', key, true);
    });
  }
  function blow(n, weak, big) {
    const d = $('.dmg', el), art = $('.foe-art', el), [x, y] = spot('.foe'); d.style.left = `${x}px`; d.style.top = `${y}px`; d.textContent = n; d.classList.toggle('is-weak', weak); d.animate([{ opacity: 0, transform: 'translate(-50%,-70%) scale(3) rotate(-14deg)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1) rotate(-6deg)', offset: .13 }, { opacity: 1, transform: 'translate(-50%,-54%) rotate(-6deg)', offset: .8 }, { opacity: 0, transform: 'translate(-50%,-80%) rotate(-6deg)' }], 1100); shake(big ? 2.2 : weak ? 1.3 : .7);
    anim(art, [{ transform: 'none', filter: 'brightness(5) saturate(0)' }, { transform: 'translate(-5%,2%) rotate(-5deg) scale(.95)', filter: 'brightness(5) saturate(0)', offset: .22 }, { transform: 'translate(3%,-1%) rotate(3deg)', filter: 'none', offset: .55 }, { transform: 'none', filter: 'none' }], 460);
  }
  /* cut in two along the last stroke */
  async function fall(f) {
    const art = $('.foe-art', el), foe = art.parentElement; SND.play('shatter'); if (MF.still()) { art.innerHTML = ''; return wait(300); } CLASH.fallOf(...spot('.foe'), PAINTS[f.id]); shake(1.8); const A = [['polygon(-20% -30%,120% -30%,120% 28%,-20% 66%)', 'translate(9%,-15%) rotate(9deg)'], ['polygon(-20% 66%,120% 28%,120% 140%,-20% 140%)', 'translate(-8%,20%) rotate(-7deg)']].map(([c, to]) => { const h = art.cloneNode(true); h.classList.add('half'); h.style.clipPath = c; foe.append(h); h.animate([{ transform: 'none', opacity: 1, filter: 'brightness(3)' }, { transform: 'none', opacity: 1, filter: 'brightness(1)', offset: .22 }, { transform: to, opacity: 0, filter: 'brightness(.4)' }], { duration: 1250, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' }); return h; });
    art.style.visibility = 'hidden'; await wait(1150); A.forEach(h => h.remove());
  }
  async function act(id) {
    if (busy || !S) return; const me = run, ok = () => me === run, m = DATA.moves[id], f = S.foe, foe = t(f.name), u = DATA.ui; lock(true); S.turns++; let stun = false;
    if (id === 'observe') { SND.play('bond'); await wait(CLASH.observe(...spot('.foe'))); if (!ok()) return; S.seen[f.weak] = true; S.edge = 1.5; hud(); say(t(u.sees, { foe, who: t(DATA.moves[f.weak].word) })); await wait(700); }
    else {
      say(`${t(m.act)}. ${t(u.aim)}.`); SND.play('pick'); const q = await aim(); if (!ok()) return; const weak = id === f.weak, all = S.gem >= 3, n = Math.round(17 * (weak ? 2 : .7) * { perfect: 1.5, good: 1.15, miss: .8 }[q] * (S.edge || 1) * (all ? 1.8 : 1));
      word(t(u[q]), spot('.foe'), q === 'miss' ? '#B9C6C4' : q === 'perfect' ? '#F2B70C' : '#F8F8F5'); if (all) await cutIn(t(u.fuse), CLASS.all); else if (weak && q === 'perfect') await cutIn(t(m.act), CLASS[id]); if (!ok()) return;
      S.edge = 1; SND.play('charge'); await wait((all ? CLASH.fusion : CLASH[id])(...spot('.foe'))); if (!ok()) return; S.fhp -= n; S.seen[id] = true; stun = weak && q === 'perfect' || all; if (all) S.gem = 0; else if (weak || q === 'perfect') gem();
      SND.play(weak || all ? 'weak' : 'hit'); blow(n, weak, all); hud(); say([t(u[q]) + '.', weak ? t(u.weak) : '', t(m.did), stun && S.fhp > 0 ? t(u.stunned, { foe }) : ''].filter(Boolean).join(' ')); await wait(1150);
    }
    if (!ok()) return;
    if (S.fhp <= 0) { const heal = Math.min(100 - S.hp, 25); S.hp += heal; say(t(heal ? u.falls : u.fell, { foe, n: heal })); hud(); await fall(f); if (!ok()) return; if (S.i + 1 < DATA.foes.length) return meet(S.i + 1, me); return verdict(true); }
    if (!stun) {
      const art = $('.foe-art', el); say(t(u.tell, { foe })); SND.play('tell'); const wind = anim(art, [{ transform: 'none' }, { transform: 'translate(-5%,2%) scale(.93) rotate(-3deg)' }], { duration: 700, fill: 'forwards', easing: 'ease-out' }); await wait(420); if (!ok()) return wind?.cancel(); const q = await aim(true); wind?.cancel(); if (!ok()) return;
      anim(art, [{ transform: 'translate(-5%,2%) scale(.93) rotate(-3deg)' }, { transform: 'translate(22%,6%) scale(1.22) rotate(4deg)', offset: .35 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.1,.8,.2,1)' }); await wait(CLASH.back[f.id](...spot('.hero'), ...spot('.foe'))); if (!ok()) return;
      const n = Math.round((f.hit + (Math.random() * 6 | 0) - 2) * { perfect: 0, good: .5, miss: 1 }[q]); S.hp = Math.max(0, S.hp - n); if (q === 'perfect') gem();
      if (q === 'miss') { SND.play('hurt'); CLASH.flash('#F4224A', .5, 0, 380); shake(1.5); anim($('.hero', el), [{ transform: 'none', filter: 'brightness(3)' }, { transform: 'translate(9%,4%) rotate(4deg)', filter: 'none' }, { transform: 'none' }], 420); } else { SND.play('guard'); CLASH.guard(...spot('.hero'), q === 'perfect' ? '#F2B70C' : '#2FD9C6'); shake(.5); }
      word(n ? `−${n}` : t(u.parry), spot('.hero'), n ? '#FF5B6E' : '#F2B70C'); hud(); say(n ? t(u.hits, { foe, n }) + (q === 'good' ? ` ${t(u.half)}` : '') : t(u.parried)); await wait(1000); if (!ok()) return; if (S.hp <= 0) return verdict(false);
    }
    lock(false);
  }
  function verdict(win) {
    const v = $('.verdict', el), u = DATA.ui, rank = S.turns <= 8 ? 'S' : S.turns <= 11 ? 'A' : S.turns <= 15 ? 'B' : 'C'; v.hidden = false; v.classList.toggle('is-lost', !win); el.classList.add('is-over'); el.classList.toggle('is-lost', !win); set({ over: win ? 1 : 2, foe: S.i }); SND.play(win ? 'win' : 'lose'); const best = win ? onWin(S.turns) : 0;
    v.innerHTML = `<div class="v-in"><h2>${t(win ? u.won : u.lost)}</h2>${win ? `<p class="v-num"><span class="mf-num">${S.turns}</span> <small>${t(u.turns)} · ${t(u.best)} ${best}</small></p>` : ''}<p>${t(win ? u.wonText : u.lostText)}</p><p class="btns">${win ? `<a class="mf-btn is-hot" data-mf="tag" href="#bonds">${t(u.write)}</a><button class="mf-btn" data-mf="tag" data-again>${t(u.again)}</button>` : `<button class="mf-btn is-hot" data-mf="tag" data-again>${t(u.again)}</button><button class="mf-btn" data-mf="tag" data-leave>${t(u.leave)}</button>`}</p></div>${win ? `<p class="rank"><small>${t(u.rank)}</small><b>${rank}</b></p>` : ''}`;
    MF.dress(v); if (win) anim($('.rank b', v), [{ scale: 5, opacity: 0, rotate: '-30deg' }, { scale: 1, opacity: 1, rotate: '0deg' }], { duration: 420, delay: 500, fill: 'backwards', easing: 'cubic-bezier(.5,0,.9,.5)' }); $('[data-again]', v).onclick = start; if (!win) $('[data-leave]', v).onclick = leave; $('.mf-btn', v).focus({ preventScroll: true });
  }
  function clean() { drop?.(); CLASH.stop(); el.classList.remove('is-over', 'is-lost', 'is-full', 'is-aim'); $('.verdict', el).hidden = true; el.querySelectorAll('.foe-art.half').forEach(e => e.remove()); const a = $('.foe-art', el); a.style.cssText = ''; a.classList.remove('is-mad'); el.querySelectorAll('.foe-art, .myface, .omen, .dmg, .call').forEach(e => e.getAnimations().forEach(x => x.cancel())); }
  function gate() { clean(); set({ gate: 1, foe: 0 }); el.classList.add('at-gate'); $('.gate', el).hidden = false; $('.foe-art', el).innerHTML = ART.foe(DATA.foes[0].id, ''); }
  function leave() { if (!open) return false; open = false; run++; gate(); return true; }
  function start() { run++; open = true; clean(); el.classList.remove('at-gate'); $('.gate', el).hidden = true; S = { hp: 100, turns: 0, edge: 1, gem: 0, seen: {} }; const c = $('.fx', el); CLASH.size(c, el.clientWidth, el.clientHeight); meet(0, run); $('[data-move]', el).focus({ preventScroll: true }); }
  addEventListener('resize', () => { if (el && open) CLASH.size($('.fx', el), el.clientWidth, el.clientHeight); });
  addEventListener('pointermove', e => { if (!el || el.closest('.off')) return; const a = $('.foe-art', el); a.style.setProperty('--ex', (e.clientX / innerWidth * 2 - .5).toFixed(2)); a.style.setProperty('--ey', (e.clientY / innerHeight * 2 - 1).toFixed(2)); }, { passive: true });
  return {
    html, leave,
    mount(root, tr, won, moved) { drop?.(); open = false; run++; el = root; t = tr; onWin = won; gate(); $('[data-fight]', el).onclick = () => { const a = FILM.find('trial'); scrollTo({ top: FILM.spot(a, a.rest), behavior: MF.still() ? 'instant' : 'smooth' }); SND.play('pick'); start(); }; MF.list($('.mf-list', el), { move: moved, pick: (_, r) => act($('button', r).dataset.move) }); },
  };
})();
