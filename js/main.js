/* The page around the film: loading, the bar, the pause menu, settings, the résumé, keyboard and gamepad. */
(() => {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], { ui, me, quests, classes, menu } = DATA, { pic } = ART;
  const stage = $('#stage'), root = document.documentElement, bar = $('#bar'), pause = $('#pause'), ALL = menu.map(m => m.id);
  const save = { lang: /^vi/i.test(navigator.language) ? 'vi' : 'en', seen: [], fx: true, music: true, still: false, best: 0 };
  try { Object.assign(save, JSON.parse(localStorage.getItem('kk-save') || '{}')); } catch { /* private window: play without a save */ }
  save.seen = save.seen.filter(id => ALL.includes(id)); // saves made when there were other chapters
  const keep = () => { try { localStorage.setItem('kk-save', JSON.stringify(save)); } catch { /* same */ } };
  const t = (v, o = {}) => (Array.isArray(v) ? v[save.lang === 'vi' ? 1 : 0] : v).replace(/\{(\w+)\}/g, (_, k) => o[k]);
  let ready = false, fan, at = 0, scrolled = 0, sheetY = 0;
  const moved = () => { if (ready && performance.now() - scrolled > 200) SND.play('move'); };      // rows sliding under a still mouse stay silent

  /* ---------- pieces ---------- */
  const ground = n => pic('bg-' + n, 'mf-ground'), out = u => (/^http/.test(u) ? ' target="_blank" rel="noopener"' : ''), word = id => menu.find(m => m.id === id), hued = h => `style="--mf-accent:${h};--mf-on:${MF.on(h)}"`;
  const keys = (...L) => `<ul class="mf-keys">${L.map(([k, label, attr]) => `<li><${/href/.test(attr) ? 'a' : 'button'} class="mf-key" data-mf="tag" ${attr}><kbd>${k}</kbd>${t(label)}</${/href/.test(attr) ? 'a' : 'button'}></li>`).join('')}</ul>`;
  const gems = () => ALL.map(id => `<i class="gem${save.seen.includes(id) ? ' on' : ''}"></i>`).join('');
  const langs = () => `<div class="t-lang" role="group" aria-label="${t(ui.lang)}">${[['en', 'EN', 'English'], ['vi', 'VI', 'Tiếng Việt']].map(([k, n, full]) => `<button data-lang="${k}" lang="${k}" aria-label="${full}" aria-pressed="${save.lang === k}">${n}</button>`).join('')}</div>`;
  const resume = () => `<article class="sheet"><header><h1>Kaiser Kim</h1><p>${t(ui.role)}</p><p class="r-links">${me.links.map(l => `<a href="${l.url}"${out(l.url)}>${l.id === 'mail' ? l.show : l.name[0]}</a>`).join('')}</p></header>
      <section><h2>${t(ui.about)}</h2><p>${t(ui.bio)}</p></section>
      <section><h2>${t(ui.study)}</h2><ul><li>${t(ui.study1)}</li><li>${t(ui.study2)}</li><li>${t(ui.study3)}</li></ul></section>
      <section><h2>${t(ui.projects)}</h2>${quests.map(q => `<div class="r-q"><h3><a href="${q.links[0][1]}"${out(q.links[0][1])}>${q.name}</a></h3><p class="r-tech">${q.tech.join(', ')}</p><p>${t(q.one)} ${t(q.text)}</p></div>`).join('')}</section>
      <section><h2>${t(ui.skills)}</h2><dl>${classes.map(c => `<div><dt>${t(c.role)}</dt><dd>${c.skills.map(s => s[0]).join(', ')}</dd></div>`).join('')}</dl></section>
      <p class="r-act"><a class="mf-btn" data-mf="tag" href="#title">${t(ui.play)}</a><button class="mf-btn" data-mf="tag" data-print>${t(ui.print)}</button></p></article>`;

  /* ---------- the bar and the pause menu ---------- */
  function drawBar() {
    bar.innerHTML = `<a class="bar-me" href="#title">Kaiser Kim</a><nav aria-label="${t(ui.chapters)}">${menu.map(m => `<a href="#${m.id}" data-mf="tag" data-for="${m.id}" ${hued(m.hue)}>${t(m.word)}</a>`).join('')}</nav>
      ${langs()}<button class="bar-snd" data-radio aria-pressed="${save.music || !!$('#radio iframe')}" aria-expanded="${!$('#radio').hidden}" aria-controls="radio" aria-label="${t(ui.radio)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.5V5l10-2v12.5"/><ellipse cx="6.5" cy="17.5" rx="2.7" ry="2.1"/><ellipse cx="16.5" cy="15.5" rx="2.7" ry="2.1"/><path class="off" d="M3 3l18 18"/></svg></button><button class="bar-menu" data-pause aria-haspopup="dialog"><kbd>Esc</kbd>${t(ui.menu)}</button><i class="bar-way" aria-hidden="true"></i>`;
  }
  function openPause() {
    const now = Math.max(0, ALL.indexOf(bar.dataset.at));
    pause.innerHTML = `<div class="mf-screen" id="s-menu">${ground('menu')}${ground('menu-tall')}<p class="mf-side">Kaiser Kim</p>
      <svg class="mf-lines" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle cx="1184" cy="423" r="398"/><circle cx="905" cy="700" r="58"/><path d="M0 742L1600 566M760 900L1360 0"/></svg>
      <div class="m-face">${pic('portrait')}</div>
      <nav class="mf-fan" aria-label="${t(ui.menu)}">${menu.map((m, i) => `<a href="#${m.id}" data-hue="${m.hue}" data-sub="${t(m.sub)}"${i === now ? ' aria-current="true"' : ''}><b>${t(m.word)}</b></a>`).join('')}<p class="mf-sub" data-mf="strip" aria-hidden="true"></p></nav>
      <dl class="mf-ledger is-ink"><div data-mf="strip"><dt></dt><dd></dd></div><div data-mf="strip"><dt>${t(ui.bond)}</dt><dd class="gems" role="img" aria-label="${save.seen.length} / ${ALL.length}">${gems()}</dd></div></dl>
      ${keys(['Esc', ui.back, 'data-close'], ['R', ui.sheet, 'href="#resume"'], ['C', ui.config, 'data-config'])}</div>`;
    if (!pause.open) pause.showModal(); const s = $('#s-menu'), nav = $('.mf-fan', s), ledger = () => { const [k, v] = ui.ledger[menu[at].id]; $('.mf-ledger dt', s).textContent = t(k); $('.mf-ledger dd', s).textContent = v; $('.m-face', s).style.setProperty('--turn', `${(at - 2) * 1.1}deg`); };
    at = now; fan = MF.fan(nav, { scope: s }); nav.addEventListener('mf-select', e => { at = e.detail.index; SND.play('move'); ledger(); }); ledger(); MF.dress(s); ART.load(s); $$('a', nav)[now].focus({ preventScroll: true });
    let last = 0; s.onwheel = e => { if (Math.abs(e.deltaY) < 8 || e.timeStamp - last < 150) return; last = e.timeStamp; $$('a', nav)[(at + (e.deltaY > 0 ? 1 : ALL.length - 1)) % ALL.length].focus({ preventScroll: true }); };
    SND.play('pick');
  }
  pause.addEventListener('close', () => pause.replaceChildren());

  /* ---------- wiring, run once per language ---------- */
  function mount() {
    ready = false; root.lang = save.lang; root.classList.toggle('is-still', save.still); drawBar(); drawRadio(); stage.innerHTML = ACTS.html(t); $('#s-resume').innerHTML = resume();
    TRIAL.mount($('#s-fight'), t, n => { save.best = Math.min(save.best || 99, n); keep(); return save.best; }, moved);
    FILM.load(stage, ACTS.plays(t, { vi: save.lang === 'vi', tick: moved, to: (id, p) => scrollTo({ top: FILM.spot(FILM.find(id), p), behavior: MF.still() ? 'instant' : 'smooth' }) }), heard);
    MF.dress(bar); MF.dress(stage); ready = true;
  }
  /* the projector says which act is on: the bar follows, and the chapter counts as seen */
  function heard(a) {
    const id = a.chap; if (ALL.includes(id) && !save.seen.includes(id)) { save.seen.push(id); keep(); } if (bar.dataset.at === id) return;
    bar.dataset.at = id; MF.tone(bar, word(id)?.hue || '#F4224A'); $$('[data-for]', bar).forEach(x => (x.dataset.for === id ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current')));
  }
  addEventListener('scroll', () => { scrolled = performance.now(); }, { passive: true });

  /* ---------- finding the way ---------- */
  const place = h => { const [id, arg] = h.slice(1).split('/'); return (id === 'quest' && FILM.find(arg)) || FILM.find(id === 'journal' ? 'vow' : id) || FILM.acts[0]; }, spot = a => FILM.spot(a, a.rest);
  function sheet(on) {
    if (root.classList.contains('is-sheet') === on) return; if (on) { sheetY = scrollY; FILM.stop(); TRIAL.leave(); } root.classList.toggle('is-sheet', on); document.title = on ? `${t(ui.sheet)} · Kaiser Kim` : 'Kaiser Kim · Portfolio';
    if (!on) { FILM.measure(); FILM.start(); } scrollTo({ top: on ? 0 : sheetY, behavior: 'instant' }); if (on) MF.dress($('#s-resume'));
  }
  /* a short hop glides; a long one is covered by a sheet of paint in the colour of the chapter ahead */
  async function jump(h) {
    const paper = h === '#resume', a = paper ? null : place(h), box = paper ? $('#s-resume') : a.pin, was = root.classList.contains('is-sheet'), land = () => { sheet(paper); if (!paper) scrollTo({ top: spot(a), behavior: 'instant' }); };
    if (pause.open) pause.close(); ART.load(box);
    if (MF.still()) land();
    else if (!paper && !was && Math.abs(spot(a) - scrollY) < innerHeight * 1.6) scrollTo({ top: spot(a), behavior: 'smooth' });
    else {
      SND.play('pick'); $$('.sweep').forEach(x => x.remove()); const w = document.createElement('i'), c = (x, y) => `polygon(${x}% 0,${y}% 0,${y - 16}% 100%,${x - 16}% 100%)`, ease = 'cubic-bezier(.3,.1,.45,1)'; w.className = 'sweep'; w.style.background = word(a?.chap)?.hue || '#F8F8F5'; document.body.append(w);
      await w.animate({ clipPath: [c(-20, 0), c(-20, 118)] }, { duration: 260, easing: ease, fill: 'forwards' }).finished.catch(() => {}); land(); await new Promise(f => setTimeout(f, 60));
      await w.animate({ clipPath: [c(-20, 118), c(118, 120)] }, { duration: 320, easing: ease, fill: 'forwards' }).finished.catch(() => {}); w.remove();
    }
    const head = $('h1,h2,h3', box); if (head) { head.tabIndex = -1; head.focus({ preventScroll: true }); }
  }
  const go = h => { if (location.hash !== h) history.pushState(null, '', h === '#title' ? location.pathname + location.search : h); return jump(h); };
  function reload() { const a = FILM.now, r = a && FILM.raw(a), y = scrollY; mount(); [...FILM.acts].forEach(x => ART.load(x.pin)); const b = a && FILM.find(a.id); if (root.classList.contains('is-sheet')) MF.dress($('#s-resume')); else scrollTo({ top: b ? FILM.spot(b, r) : y, behavior: 'instant' }); }

  /* ---------- settings ---------- */
  function config() {
    const d = $('#config'), box = (k, l) => `<label class="mf-pick"><input type="checkbox" data-k="${k}"${save[k] ? ' checked' : ''}>${t(l)}</label>`;
    d.innerHTML = `<div class="mf-note-box"><h2 id="cfg-h" class="mf-caps">${t(ui.config)}</h2><div class="cfg">${langs()}${box('fx', ui.sound)}${box('music', ui.music)}${box('still', ui.still)}</div><p class="cfg-keys">${t(ui.keys)}</p><form method="dialog" class="btns"><button class="mf-btn" data-mf="tag" autofocus>${t(ui.done)}</button><button class="mf-btn" data-mf="tag" type="button" data-forget>${t(ui.forget)}</button></form><p class="e-credit">${t(ui.credit)}</p></div>`;
    $$('[data-k]', d).forEach(i => { i.onchange = () => { const k = i.dataset.k; save[k] = i.checked; keep(); if (k === 'still') root.classList.toggle('is-still', i.checked); else SND.set(k, i.checked); if (k === 'music') { if (i.checked && $('iframe', radio)) ost(false); drawMusic(); } SND.play('move'); }; });
    $('[data-forget]', d).onclick = () => { Object.assign(save, { seen: [], best: 0 }); keep(); d.close(); if (pause.open) openPause(); MF.toast(t(ui.erased)); };
    if (!d.open) d.showModal(); MF.dress(d);
  }

  /* ---------- hands: mouse, keys, gamepad ---------- */
  const drawMusic = () => { $('.bar-snd').setAttribute('aria-pressed', save.music || !!$('#radio iframe')); const c = $('#ra-own'); if (c) c.checked = save.music; };
  /* the radio: the site's own score, or the official album in Spotify's player. Spotify is contacted only after a press on its button */
  const ALBUM = '2xtfVwo1C8S6pwAoOoU559', radio = $('#radio');
  function drawRadio() {
    if (!radio.firstChild) radio.innerHTML = '<div class="ra-top"></div><label class="mf-pick"><input type="checkbox" id="ra-own"><span></span></label><div class="ra-box"></div><p class="ra-act"></p><p class="ra-note"></p>';
    const album = !!$('iframe', radio); radio.setAttribute('aria-label', t(ui.radio)); $('.ra-top', radio).innerHTML = `<b>${t(ui.radio)}</b><button data-radio aria-label="${t(ui.shut)}">×</button>`; $('.mf-pick span', radio).textContent = t(ui.own); $('.ra-note', radio).textContent = t(ui.ostNote);
    $('.ra-act', radio).innerHTML = `<button class="mf-btn${album ? '' : ' is-hot'}" data-mf="tag" data-ost>${t(album ? ui.ostStop : ui.ost)}</button>`; $('#ra-own').onchange = music; drawMusic(); if (!radio.hidden) MF.dress(radio);
  }
  function openRadio(on = radio.hidden) { radio.hidden = !on; $('.bar-snd').setAttribute('aria-expanded', on); if (on) { drawRadio(); $('[data-ost]', radio).focus({ preventScroll: true }); } else $('.bar-snd').focus({ preventScroll: true }); }
  function ost(on) {
    $('.ra-box', radio).innerHTML = on ? `<iframe title="Metaphor: ReFantazio Original Soundtrack, Spotify" src="https://open.spotify.com/embed/album/${ALBUM}?theme=0" width="100%" height="352" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>` : '';
    if (on && save.music) { save.music = false; keep(); SND.set('music', false); } drawRadio(); $('[data-ost]', radio).focus({ preventScroll: true });
  }
  function music() { save.music = !save.music; keep(); if (save.music && $('iframe', radio)) ost(false); SND.set('music', save.music); drawMusic(); MF.toast(`${t(ui.music)}: ${t(save.music ? ui.on : ui.off)}`, { ms: 1400 }); }
  document.addEventListener('click', e => {
    const b = e.target.closest('button,a'); if (!b) return; const d = b.dataset, h = b.getAttribute('href');
    if (h?.[0] === '#') { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); go(h); }
    else if ('pause' in d) openPause(); else if ('close' in d) pause.close(); else if ('config' in d) config(); else if ('radio' in d) openRadio(); else if ('ost' in d) ost(!$('iframe', radio)); else if ('print' in d) print();
    else if (d.lang) { if (d.lang !== save.lang) { save.lang = d.lang; keep(); reload(); if (pause.open) openPause(); if ($('#config').open) config(); } }
    else if ('copy' in d) (navigator.clipboard ? navigator.clipboard.writeText(me.mail) : Promise.reject()).then(() => MF.toast(t(ui.copied)), () => MF.toast(me.mail, { ms: 9000 }));
  });
  for (const k of ['pointerdown', 'keydown']) addEventListener(k, () => SND.wake(), { capture: true });
  const escape = () => { if ($('#config').open) $('#config').close(); else if (!radio.hidden) openRadio(false); else if (pause.open) pause.close(); else if (root.classList.contains('is-sheet')) go('#title'); else if (!TRIAL.leave()) openPause(); };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return; const k = e.key.toLowerCase();
    if (k === 'escape') { e.preventDefault(); escape(); } else if ($('#config').open) return;
    else if (k === 'm') music(); else if (pause.open && k === 'c') config(); else if (pause.open && k === 'r') go('#resume');
  });
  let pads = 0, held = {}; const PAD = { 12: 'ArrowUp', 13: 'ArrowDown', 14: 'ArrowLeft', 15: 'ArrowRight', 0: 'Enter', 1: 'Escape', 9: 'Escape' };
  const poll = () => {
    if (!pads) return; const p = [...navigator.getGamepads()].find(Boolean);
    if (p) {
      for (const [i, k] of Object.entries(PAD)) {
        const down = p.buttons[i]?.pressed; if (down && !held[i]) { const a = document.activeElement || document.body; if (k === 'Escape') escape(); else { const ev = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }), free = a.dispatchEvent(ev); if (free && k === 'Enter' && a !== document.body && $('.aim').hidden) a.click(); else if (free && /Up|Down/.test(k)) scrollBy({ top: innerHeight * (k === 'ArrowUp' ? -.7 : .7), behavior: 'smooth' }); } } held[i] = down;
      }
      const y = p.axes[1] || 0; if (Math.abs(y) > .25 && !pause.open) scrollBy({ top: y * 22, behavior: 'instant' });
    }
    requestAnimationFrame(poll);
  };
  addEventListener('gamepadconnected', () => { if (!pads++) poll(); }); addEventListener('gamepaddisconnected', () => { pads = Math.max(0, pads - 1); });
  addEventListener('popstate', () => { if (location.hash === '#resume') jump('#resume'); else if (root.classList.contains('is-sheet')) sheet(false); else if (location.hash) jump(location.hash); });

  /* ---------- start: fonts and the pictures of the first view, then the curtain ---------- */
  async function boot() {
    const el = $('#boot'), h = location.hash; $('#plain').remove(); SND.set('fx', save.fx); SND.set('music', save.music); SKY.open(); mount(); const first = h === '#resume' ? $('#s-resume') : place(h).pin;
    const need = [document.fonts.load('40px "MF Display"', 'Kế'), document.fonts.load('16px "Noto Serif"', 'Kế'), ...$$('.pic', first).map(p => ART.fetchPic(p.dataset.src))];
    // the paint rises smoothly towards what has really arrived; a first visit gets to see the portrait being painted, a return is quicker
    let n = 0, all = false, shown = 0, last = performance.now(); const pace = MF.still() ? .15 : save.seen.length ? .8 : 1.7, num = $('.b-num', el), step = () => { n++; }; need.forEach(p => p.then(step, step));
    const painted = new Promise(done => { (function rise(now) { const goal = all ? 1 : n / need.length * .94, dt = Math.max(0, Math.min(.1, (now - last) / 1000)); last = now; shown = Math.min(goal, shown + dt / pace); el.style.setProperty('--p', shown.toFixed(4)); num.textContent = Math.round(shown * 100); el.setAttribute('aria-valuenow', Math.round(shown * 100)); if (shown < 1) requestAnimationFrame(rise); else done(); })(last); });
    await Promise.race([Promise.allSettled(need), new Promise(f => setTimeout(f, 8000))]); await ART.load(first).catch(() => {}); all = true; await painted; FILM.measure();
    if (h === '#resume') sheet(true); else { if (h.length > 1 && place(h) !== FILM.acts[0]) scrollTo({ top: spot(place(h)), behavior: 'instant' }); FILM.start(); }
    if (first === FILM.acts[0].pin && !MF.still()) { // the painted portrait gives way to the real one in a flash, and the scene goes off
      el.classList.add('is-full'); await new Promise(f => setTimeout(f, 360)); const w = document.createElement('i'); w.className = 'flash'; document.body.append(w); el.remove(); w.animate({ opacity: [1, 0] }, { duration: 460, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' }).finished.then(() => w.remove(), () => w.remove());
    } else { el.classList.add('is-gone'); setTimeout(() => el.remove(), 700); }
    root.classList.add('is-open');
    // the later acts fetch their pictures quietly, one after another
    (window.requestIdleCallback || setTimeout)(async () => { for (const a of FILM.acts) await ART.load(a.pin); for (const f of ['menu', 'menu-tall']) await ART.fetchPic(`img/bg-${f}.webp`).catch(() => {}); });
  }
  boot();
})();
