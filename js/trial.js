/* The Trial: three foes, four commands, one timed ring. It waits behind a gate; scrolling away or Esc leaves it. */
const TRIAL = (() => {
  const $ = (q, r = document) => r.querySelector(q), wait = ms => new Promise(f => setTimeout(f, MF.still() ? Math.min(ms, 350) : ms));
  let el, t, onWin, run = 0, S, busy = true, open = false;

  const html = t => `
    <svg class="mf-lines" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 120L1600 700M1290 0L520 900M560 380H1600"/><circle cx="560" cy="380" r="330"/></svg>
    <div class="foe"><div class="foe-art"></div><div class="aim" hidden><i class="fix"></i><i class="run"></i></div><b class="dmg mf-num" aria-hidden="true"></b></div>
    <div class="foe-hud"><p class="mf-tag is-paper" data-mf="tag"></p><i class="mf-meter" role="meter" aria-valuemin="0" aria-valuemax="100"></i><p class="weakness"></p></div>
    ${ART.pic('me-back', 'hero')}
    <div class="orders"><p class="log" role="status"></p>
      <ul class="mf-list" aria-label="${t(DATA.ui.askTrial)}">${Object.entries(DATA.moves).map(([id, m]) => `<li class="mf-row" data-mf="band"><button data-move="${id}"><b>${t(m.word)}</b><span>${t(m.act)}</span></button>${ART.icon({ scholar: 'book', mage: 'star', artificer: 'gear', observe: 'eye' }[id])}</li>`).join('')}</ul></div>
    <div class="hero-hud"><p>${t(DATA.ui.resolve)} <b class="mf-num"></b></p><i class="mf-meter" role="meter" aria-label="${t(DATA.ui.resolve)}" aria-valuemin="0" aria-valuemax="100"></i></div>
    <div class="verdict" hidden></div>
    <div class="gate"><div><h2>${t(DATA.menu.find(m => m.id === 'trial').word)}</h2><p>${t(DATA.ui.gate)}</p><p class="btns"><button class="mf-btn is-hot" data-mf="tag" data-fight>${t(DATA.ui.fight)}</button></p></div></div>`;

  function hud() {
    const f = S.foe, p = Math.max(0, S.fhp) / f.hp, m = $('.foe-hud .mf-meter', el), h = $('.hero-hud .mf-meter', el);
    const tag = $('.foe-hud .mf-tag', el); if (tag.textContent !== t(f.name)) tag.textContent = t(f.name);
    m.style.setProperty('--v', p); m.setAttribute('aria-valuenow', Math.round(p * 100)); m.setAttribute('aria-label', t(f.name)); h.style.setProperty('--v', S.hp / 100); h.setAttribute('aria-valuenow', S.hp); $('.hero-hud b', el).textContent = S.hp;
    h.style.setProperty('--c', S.hp < 35 ? 'var(--mf-warn)' : 'var(--mf-good)'); $('.weakness', el).textContent = `${t(DATA.ui.weakTo)}: ${S.known ? t(DATA.moves[f.weak].word) : t(DATA.ui.unknown)}`;
  }
  const say = s => { $('.log', el).textContent = s; };
  const lock = v => { busy = v; el.classList.toggle('is-busy', v); };
  const anim = (e, k, o) => (MF.still() ? null : e.animate(k, o));

  async function meet(i, me) {
    S.i = i; S.foe = DATA.foes[i]; S.fhp = S.foe.hp; S.known = false; lock(true); const box = $('.foe-art', el); box.innerHTML = ART.foe(S.foe.id, t(S.foe.name)); hud(); MF.reveal(box);
    say(`${t(DATA.ui.appears, { foe: t(S.foe.name) })} ${t(S.foe.line)}`); await wait(700); if (me === run) lock(false);
  }
  /* the outer ring closes on the still one: the nearer the press, the harder the blow */
  function aim() {
    if (MF.still()) return Promise.resolve('good');
    return new Promise(done => {
      const box = $('.aim', el), ring = $('.run', box), t0 = performance.now(), DUR = 1150, from = 2.6, to = .55; box.hidden = false; const a = ring.animate([{ transform: `scale(${from})` }, { transform: `scale(${to})` }], DUR);
      const end = (q, off) => { removeEventListener('pointerdown', hit, true); removeEventListener('keydown', key, true); clearTimeout(tm); a.cancel(); box.hidden = true; done(q); };
      const hit = e => { const n = performance.now() - t0; if (n < 160) return; e?.preventDefault(); const off = Math.abs(from + (to - from) * n / DUR - 1); end(off < .17 ? 'perfect' : off < .45 ? 'good' : 'miss'); };
      const key = e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.stopPropagation(); hit(e); } }, tm = setTimeout(() => end('miss'), DUR);
      addEventListener('pointerdown', hit, true); addEventListener('keydown', key, true);
    });
  }
  function blow(n, weak) {
    const d = $('.dmg', el), art = $('.foe-art', el); d.textContent = n; d.classList.toggle('is-weak', weak); d.animate([{ opacity: 0, transform: 'scale(2.2)' }, { opacity: 1, transform: 'scale(1)', offset: .16 }, { opacity: 1, transform: 'scale(1)', offset: .8 }, { opacity: 0, transform: 'translateY(-.2em)' }], 900);
    anim(art, [{ transform: 'translate(0)', filter: 'brightness(4)' }, { transform: 'translate(-26px,8px) rotate(-3deg)', filter: 'brightness(1)' }, { transform: 'translate(16px,-6px) rotate(2deg)' }, { transform: 'none' }], 300);
  }
  async function act(id) {
    if (busy || !S) return; const me = run, ok = () => me === run, m = DATA.moves[id], f = S.foe, foe = t(f.name); lock(true); S.turns++; let stun = false;
    if (id === 'observe') { S.known = true; S.edge = 1.5; hud(); SND.play('bond'); say(t(DATA.ui.sees, { foe, who: t(DATA.moves[f.weak].word) })); await wait(1100); }
    else {
      say(`${t(m.act)}. ${t(DATA.ui.aim)}.`); SND.play('pick'); const q = await aim(); if (!ok()) return;
      const weak = id === f.weak, n = Math.round(17 * (weak ? 2 : .7) * { perfect: 1.5, good: 1.15, miss: .8 }[q] * (S.edge || 1)); S.edge = 1; S.fhp -= n; stun = weak; if (weak) S.known = true;
      SND.play(weak ? 'weak' : 'hit'); blow(n, weak); hud(); say([t(DATA.ui[q]) + '.', weak ? t(DATA.ui.weak) : '', t(m.did), weak && S.fhp > 0 ? t(DATA.ui.stunned, { foe }) : ''].filter(Boolean).join(' ')); await wait(1150);
    }
    if (!ok()) return;
    if (S.fhp <= 0) {
      const heal = Math.min(100 - S.hp, 25); S.hp += heal; const a = anim($('.foe-art', el), [{ clipPath: 'polygon(0 0,100% 0,100% 100%,0 100%)', transform: 'none', opacity: 1 }, { clipPath: 'polygon(0 46%,100% 54%,100% 56%,0 48%)', transform: 'skewY(-6deg)', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.6,0,.9,.4)', fill: 'forwards' });
      say(t(DATA.ui.falls, { foe, n: heal })); hud(); await wait(1000); if (!ok()) { a?.cancel(); return; } a?.cancel(); if (S.i + 1 < DATA.foes.length) return meet(S.i + 1, me); $('.foe-art', el).innerHTML = ''; return verdict(true);
    }
    if (!stun) {
      const n = f.hit + (Math.random() * 6 | 0) - 2; S.hp = Math.max(0, S.hp - n); SND.play('hurt'); anim($('.foe-art', el), [{ transform: 'none' }, { transform: 'translate(12%,6%) scale(1.14)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.1,.8,.2,1)' }); anim($('.hero', el), [{ transform: 'none' }, { transform: 'translate(24px,10px)' }, { transform: 'none' }], 260); hud(); say(t(DATA.ui.hits, { foe, n })); await wait(950); if (!ok()) return;
      if (S.hp <= 0) return verdict(false);
    }
    lock(false);
  }
  function verdict(win) {
    const v = $('.verdict', el), u = DATA.ui; v.hidden = false; SND.play(win ? 'win' : 'lose'); if (win) SND.mood('calm'); const best = win ? onWin(S.turns) : 0;
    v.innerHTML = `<div class="v-in"><h2>${t(win ? u.won : u.lost)}</h2>${win ? `<p class="v-num"><span class="mf-num">${S.turns}</span> <small>${t(u.turns)} · ${t(u.best)} ${best}</small></p>` : ''}<p>${t(win ? u.wonText : u.lostText)}</p><p class="btns">${win ? `<a class="mf-btn is-hot" data-mf="tag" href="#bonds">${t(u.write)}</a><button class="mf-btn" data-mf="tag" data-again>${t(u.again)}</button>` : `<button class="mf-btn is-hot" data-mf="tag" data-again>${t(u.again)}</button><button class="mf-btn" data-mf="tag" data-leave>${t(u.leave)}</button>`}</p></div>`;
    MF.dress(v); $('[data-again]', v).onclick = start; if (!win) $('[data-leave]', v).onclick = leave; $('.mf-btn', v).focus({ preventScroll: true });
  }
  function gate() { el.classList.add('at-gate'); $('.gate', el).hidden = false; $('.verdict', el).hidden = true; $('.foe-art', el).innerHTML = ART.foe(DATA.foes[0].id, ''); }
  function leave() { if (!open) return false; open = false; run++; SND.mood('calm'); gate(); return true; }
  function start() { run++; open = true; el.classList.remove('at-gate'); $('.gate', el).hidden = true; $('.verdict', el).hidden = true; S = { hp: 100, turns: 0, edge: 1 }; SND.mood('fight'); $('.foe-art', el).getAnimations().forEach(a => a.cancel()); meet(0, run); $('[data-move]', el).focus({ preventScroll: true }); }
  return {
    html, leave,
    mount(root, tr, won, moved) { if (open) SND.mood('calm'); open = false; run++; el = root; t = tr; onWin = won; gate(); $('[data-fight]', el).onclick = () => { const a = FILM.find('trial'); scrollTo({ top: FILM.spot(a, a.rest), behavior: MF.still() ? 'instant' : 'smooth' }); SND.play('pick'); start(); }; MF.list($('.mf-list', el), { move: moved, pick: (_, r) => act($('button', r).dataset.move) }); },
  };
})();
