/* The page: one long road of chapters, a bar that follows it, a pause menu, settings, keyboard and gamepad. */
(() => {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], { ui, me, quests, side, classes, menu, talk } = DATA, { pic } = ART;
  const stage = $('#stage'), root = document.documentElement, bar = $('#bar'), pause = $('#pause'), ALL = menu.map(m => m.id);
  const save = { lang: /^vi/i.test(navigator.language) ? 'vi' : 'en', seen: [], fx: true, music: true, still: false, best: 0 };
  try { Object.assign(save, JSON.parse(localStorage.getItem('kk-save') || '{}')); } catch { /* private window: play without a save */ }
  save.seen = save.seen.filter(id => ALL.includes(id)); // saves made when there were other chapters
  const keep = () => { try { localStorage.setItem('kk-save', JSON.stringify(save)); } catch { /* same */ } };
  const t = (v, o = {}) => (Array.isArray(v) ? v[save.lang === 'vi' ? 1 : 0] : v).replace(/\{(\w+)\}/g, (_, k) => o[k]);
  let ready = false, fan, at = 0, scrolled = 0, sheetY = 0;
  const moved = () => { if (ready && performance.now() - scrolled > 200) SND.play('move'); };      // rows sliding under a still mouse stay silent

  /* ---------- pieces ---------- */
  const ground = n => pic('bg-' + n, 'mf-ground'), title = w => `<h2 class="mf-title" data-mf-fit><span>${t(w)}</span></h2>`, ask = k => `<p class="mf-ask" data-mf="strip">${t(ui[k])}</p>`;
  const keys = (...L) => `<ul class="mf-keys">${L.map(([k, label, attr]) => `<li><${/href/.test(attr) ? 'a' : 'button'} class="mf-key" data-mf="tag" ${attr}><kbd>${k}</kbd>${t(label)}</${/href/.test(attr) ? 'a' : 'button'}></li>`).join('')}</ul>`;
  const out = u => (/^http/.test(u) ? ' target="_blank" rel="noopener"' : ''), word = id => menu.find(m => m.id === id);
  const gems = () => ALL.map(id => `<i class="gem${save.seen.includes(id) ? ' on' : ''}"></i>`).join('');
  const hued = h => `style="--mf-accent:${h};--mf-on:${MF.on(h)}"`, screen = (id, cls, html, hue, chap = id) => `<section class="mf-screen ${cls}" id="s-${id}" data-chap="${chap}" ${hue ? hued(hue) : ''}>${html}</section>`;
  const TEAR = '<i class="tear" aria-hidden="true"></i>', langs = () => `<div class="t-lang" role="group" aria-label="${t(ui.lang)}">${[['en', 'EN', 'English'], ['vi', 'VI', 'Tiếng Việt']].map(([k, n, full]) => `<button data-lang="${k}" lang="${k}" aria-label="${full}" aria-pressed="${save.lang === k}">${n}</button>`).join('')}</div>`;

  /* ---------- the chapters, in the order of the road ---------- */
  const build = {
    title: () => screen('title', '', `${ground('title')}
      <svg class="mf-lines" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 810L1600 500M1180 0L980 900M0 250H1600"/><circle cx="1105" cy="455" r="372"/><circle cx="705" cy="674" r="46"/></svg>
      <i class="mf-ring t-ring is-turning" data-mf="ring" data-mf-opt='{"thick":22,"gaps":[[-64,13],[128,22]]}' aria-hidden="true"></i>
      ${pic('lecce', 't-lecce')}${pic('me-back', 't-back')}
      <div class="t-name"><h1><span class="l1">Kaiser</span> <span class="l2">Kim</span></h1><p class="mf-tag is-ink" data-mf="tag">Per aspera ad astra</p><p class="t-role">${t(ui.role)}</p></div>
      <ul class="mf-choose t-menu"><li data-on><a class="mf-btn" data-mf="tag" href="#journal">${t(ui.start)}</a></li><li style="--i:1"><a class="mf-btn" data-mf="tag" href="#resume">${t(ui.sheet)}</a></li><li style="--i:2"><a class="mf-btn" data-mf="tag" href="#bonds">${t(ui.write)}</a></li></ul>
      <p class="t-press">${t(ui.press)}</p>`),

    journal: () => screen('journal', 'is-chap', `${TEAR}${ground('journal')}${title(word('journal').word)}${ask('askJournal')}<i class="mf-divide" data-mf="slab"></i>
      <i class="mf-ring j-ring" data-mf="ring" data-mf-opt='{"thick":16,"gaps":[[-30,14],[160,20]]}' aria-hidden="true"></i>${pic('me-journey', 'j-me', 'Kaiser Kim')}
      <div class="j-body"><ul class="mf-choose">${talk.asks.map((a, i) => `<li style="--i:${i}"><button class="mf-btn" data-mf="tag">${t(a.q)}</button></li>`).join('')}</ul>
        <div class="j-road">${pic('lecce', 'j-lecce')}<svg viewBox="0 0 520 380" aria-hidden="true"><path class="way" pathLength="100" d="M452 66C380 20 330 130 280 112S170 60 138 92"/><path class="star" d="M0 -20L4 -4L20 0L4 4L0 20L-4 4L-20 0L-4 -4Z"/><circle cx="452" cy="66" r="9"/><circle cx="138" cy="92" r="9"/></svg>${talk.stops.map((s, i) => `<p class="stop s${i}"><b>${s[0]}</b><span>${t(s[1])}</span></p>`).join('')}</div></div>
      <div class="mf-say j-say"><p class="mf-who" data-mf="tag">Kaiser Kim</p><p class="mf-line"></p></div>`, word('journal').hue),

    quests: () => screen('quests', 'is-chap', `${TEAR}${title(word('quests').word)}${ask('askQuests')}`, word('quests').hue) + quests.map((q, i) => (q.demo === 'world' ? flagship : quest)(q, i)).join('')
      + screen('side', 'is-chap', `${TEAR}${ground('quests')}<i class="mf-divide" data-mf="slab"></i><div class="mf-main"><div><h3 class="side-h">${t(ui.sideq)}</h3><ul class="mf-list">${side.map(([n, l, , u], i) => `<li class="mf-row mf-cell" data-mf="band"><a class="mf-name" href="${u}"${out(u)}>${n}</a><span class="q-lang">${l}</span><span class="mf-num q-no" aria-hidden="true"><i>0</i>${i + 1}</span><span class="mf-role">GitHub</span></li>`).join('')}</ul></div><div class="q-look"></div></div>`, word('quests').hue, 'quests'),

    archetypes: () => screen('archetypes', 'is-chap', `${TEAR}${ground('archetypes')}${title(word('archetypes').word)}${ask('askArch')}<i class="mf-divide" data-mf="slab"></i>
      <div class="mf-main"><div><ul class="mf-list a-list">${classes.map(c => `<li class="mf-row mf-cell" data-mf="band"><button class="mf-name">${t(c.name)}<small>${t(c.say)}</small></button>${ART.icon(c.icon)}<span class="mf-role">${t(c.role)}</span></li>`).join('')}</ul><div class="a-skills" aria-live="polite"></div></div>
      <div class="a-fig"><p class="mf-caps">${t(ui.virtues)}</p>${ART.virtues(DATA.virtues.map(v => v[2]), DATA.virtues.map(v => t(v[0])), DATA.virtues.map(v => v[1]))}</div></div>`, word('archetypes').hue),

    trial: () => screen('trial', 'is-chap', `${TEAR}${ground('trial')}${TRIAL.html(t)}`, word('trial').hue),

    bonds: () => screen('bonds', 'is-chap is-flip is-low', `${TEAR}${ground('bonds')}${title(word('bonds').word)}${ask('askBonds')}<i class="mf-divide" data-mf="slab"></i><i class="mf-ring b-circle" data-mf="ring" data-mf-opt='{"thick":20,"gaps":[[-120,16],[40,20]]}' aria-hidden="true"></i>${pic('portrait', 'b-me')}
      <div class="mf-main"><div><ul class="mf-list">${me.links.map(l => `<li class="mf-row mf-cell" data-mf="band"><a class="mf-name" href="${l.url}"${out(l.url)}>${l.name[0]}</a><span class="b-show">${l.show}</span><span class="mf-role">${t(l.role)}</span></li>`).join('')}</ul><p class="mf-note-box b-say"></p><p class="btns"><button class="mf-btn" data-mf="tag" data-copy>${t(ui.copy)}</button></p></div><div></div></div>`, word('bonds').hue),

    end: () => screen('end', 'is-chap', `${TEAR}<svg class="mf-lines" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 640L1600 330M1120 0L900 900"/><circle cx="1010" cy="450" r="330"/></svg><p class="e-fin" lang="la">Finis coronat opus</p><p>${t(ui.endText)}</p><p class="btns"><a class="mf-btn is-hot" data-mf="tag" href="#title">${t(ui.endBack)}</a><a class="mf-btn" data-mf="tag" href="#resume">${t(ui.sheet)}</a></p><p class="e-credit">${t(ui.credit)}</p>`, word('bonds').hue, 'bonds'),
    resume: () => screen('resume', '', `<article class="sheet"><header><h1>Kaiser Kim</h1><p>${t(ui.role)}</p><p class="r-links">${me.links.map(l => `<a href="${l.url}"${out(l.url)}>${l.id === 'mail' ? l.show : l.name[0]}</a>`).join('')}</p></header>
      <section><h2>${t(ui.about)}</h2><p>${t(ui.bio)}</p></section>
      <section><h2>${t(ui.study)}</h2><ul><li>${t(ui.study1)}</li><li>${t(ui.study2)}</li><li>${t(ui.study3)}</li></ul></section>
      <section><h2>${t(ui.projects)}</h2>${quests.map(q => `<div class="r-q"><h3><a href="${q.links[0][1]}"${out(q.links[0][1])}>${q.name}</a></h3><p class="r-tech">${q.tech.join(', ')}</p><p>${t(q.one)} ${t(q.text)}</p></div>`).join('')}</section>
      <section><h2>${t(ui.skills)}</h2><dl>${classes.map(c => `<div><dt>${t(c.role)}</dt><dd>${c.skills.map(s => s[0]).join(', ')}</dd></div>`).join('')}</dl></section>
      <p class="r-act"><a class="mf-btn" data-mf="tag" href="#title">${t(ui.play)}</a><button class="mf-btn" data-mf="tag" data-print>${t(ui.print)}</button></p></article>`),

  };

  /* ---------- quests: each project is its own stretch of the road, with something to touch ---------- */
  const frame = (q, i) => `<div class="shot${q.tall ? ' is-tall' : ''}">${q.tall ? q.img.map(n => pic(n.slice(0, -5), '', '')).join('') : pic(q.img[i].slice(0, -5), '', q.name)}</div>`;
  const words = (q, i) => `<div class="d-text"><p class="d-kind"><span class="mf-num" aria-hidden="true"><i>0</i>${i + 1}</span><span class="mf-tag" data-mf="tag">${t(q.kind)}</span></p><h3${q.name.length > 11 ? ' class="is-long"' : ''}>${q.name.replace('__', '__<wbr>')}</h3><p class="q-one">${t(q.one)}</p><p>${t(q.text)}</p><dl class="facts">${q.facts.map(([v, l]) => `<div><dt>${v}</dt><dd>${t(l)}</dd></div>`).join('')}</dl><p class="q-tech">${q.tech.join(' · ')}</p><p class="btns">${q.links.map(([n, u], k) => `<a class="mf-btn${k ? '' : ' is-hot'}" data-mf="tag" href="${u}"${out(u)}>${t(n)}</a>`).join('')}</p></div>`;
  function quest(q, i) {
    const tabs = [...(q.demo ? [t(ui.tryIt)] : []), ...(q.tall ? [t(ui.shots)] : q.img.map((_, k) => `${t(ui.shot)} ${k + 1}`))];
    return `<article class="mf-screen quest${i % 2 ? ' is-alt' : ''}" id="s-q-${q.id}" data-chap="quests" ${hued(word('quests').hue)}><i class="slash" aria-hidden="true"></i><div class="d-main"><div class="d-art">${tabs.length > 1 ? `<div class="mf-tabs" role="tablist" aria-label="${q.name}">${tabs.map((n, k) => `<button role="tab" data-mf="tag" aria-selected="${k === 0}">${n}</button>`).join('')}</div>` : ''}<div class="d-view"></div></div>
      ${words(q, i)}</div></article>`;
  }
  /* the flagship is pinned: the scroll settles the island, then two strokes cut to the real game */
  const wide = matchMedia('(min-width: 761px) and (min-aspect-ratio: 1/1)'); let pinned = () => {};
  const flagship = (q, i) => `<article class="mf-screen quest flag" id="s-q-${q.id}" data-chap="quests" ${hued(word('quests').hue)}><div class="fl-pin"><div class="fl-art"><canvas class="world" tabindex="0" role="button" aria-label="${t(ui.demoWorld)}"></canvas>${q.img.map((f, k) => `<i class="fl-edge e${k + 1}" aria-hidden="true"></i>${pic(f.slice(0, -5), 'fl-cut e' + (k + 1), t(ui.flag[k + 1]))}`).join('')}</div>
      <p class="fl-count" aria-hidden="true"><b class="mf-num"></b><span>${t(ui.settled)}</span></p><div class="fl-foot"><p class="fl-cap"></p><button class="mf-key" data-mf="tag">${t(ui.newWorld)}</button></div><i class="fl-slash" aria-hidden="true"></i>${words(q, i)}</div></article>`;
  function wireFlag(q) {
    const el = $('#s-q-' + q.id), pin = $('.fl-pin', el), c = $('canvas', el), num = $('.fl-count b', el), cap = $('.fl-cap', el), key = $('.mf-key', el), world = ART.world(c, n => { num.textContent = n; }); let was = -1;
    c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); } }; key.onclick = () => { SND.play('pick'); world.next(); };
    const part = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
    pinned = () => {
      const p = wide.matches ? part(bar.offsetHeight - el.getBoundingClientRect().top, 0, el.offsetHeight - pin.offsetHeight) : 0, c1 = part(p, .46, .64), c2 = part(p, .78, .94), at = c2 > .5 ? 2 : c1 > .5 ? 1 : 0;
      world.reach(wide.matches ? part(p, 0, .42) * .97 + .03 : 1); pin.style.setProperty('--c1', (118 - c1 * 104).toFixed(2)); pin.style.setProperty('--c2', (118 - c2 * 104).toFixed(2));
      const now = at + (wide.matches ? 0 : 10); if (now === was) return; if (was >= 0 && ready) moved(); was = now; pin.dataset.at = at; cap.textContent = t(wide.matches ? ui.flag[at] : ui.demoWorld);
    };
  }
  function wireQuest(q) {
    if (q.demo === 'world') return wireFlag(q);
    const el = $('#s-q-' + q.id), view = k => {
      const v = $('.d-view', el), d = q.demo && k === 0;
      if (d) { v.innerHTML = `${ART.voice()}<div class="moods" role="group">${ui.emotions.map((e, n) => `<button aria-pressed="${n === 4}">${t(e)}</button>`).join('')}</div><p class="d-cap"><span>${t(ui.demoVoice)}</span></p>`; const w = $('.voice', v), B = $$('.moods button', v), go = n => { B.forEach((b, x) => b.setAttribute('aria-pressed', x === n)); ART.speak(w, n); }; B.forEach((b, n) => { b.onclick = () => { SND.play('move'); go(n); }; }); go(4); }
      else v.innerHTML = frame(q, q.demo ? k - 1 : k);
      if (ready) { MF.dress(v); ART.load(v); }
    };
    if ($('.mf-tabs', el)) MF.tabs($('.mf-tabs', el), { change: k => { moved(); view(k); } }); else view(0);
  }
  function lookSide(i) { const [n, , d] = side[i]; $('.q-look').innerHTML = `<div class="q-side"><span class="mf-num" aria-hidden="true"><i>0</i>${i + 1}</span><p class="q-one">${t(d)}</p><p class="q-tech">github.com/Frost1412 · ${n}</p></div>`; }

  /* ---------- archetypes ---------- */
  const LIT = [[2, 4], [0], [1, 3]];
  function skills(i) {
    const c = classes[i]; $('.a-skills').innerHTML = `<table class="mf-table"><thead><tr><th>${t(ui.skills)}</th><th>${t(ui.used)}</th></tr></thead><tbody>${c.skills.map(([n, u]) => `<tr><td>${n}</td><td>${u ? u.split(' ').map(id => `<a href="#quest/${id}">${quests.find(q => q.id === id).name}</a>`).join(', ') : t(c.note)}</td></tr>`).join('')}</tbody></table>`;
    $$('.virt .node').forEach((n, k) => n.classList.toggle('lit', LIT[i].includes(k)));
  }

  /* ---------- journal ---------- */
  function answer(i) { const a = talk.asks[i], line = $('.j-say .mf-line'); let n = 0; $$('.stop').forEach((s, k) => s.classList.toggle('lit', k === a.stop)); $('.j-road').dataset.at = a.stop; const blip = setInterval(() => (n++ > 30 ? clearInterval(blip) : SND.play('talk')), 70); MF.say(line, t(a.a)).then(() => clearInterval(blip)); }

  /* ---------- the bar and the pause menu ---------- */
  function drawBar() {
    bar.innerHTML = `<a class="bar-me" href="#title">Kaiser Kim</a><nav aria-label="${t(ui.chapters)}">${menu.map(m => `<a href="#${m.id}" data-mf="tag" data-for="${m.id}" ${hued(m.hue)}>${t(m.word)}</a>`).join('')}</nav>
      ${langs()}<button class="bar-snd" data-music aria-pressed="${save.music}" aria-label="${t(ui.music)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.5V5l10-2v12.5"/><ellipse cx="6.5" cy="17.5" rx="2.7" ry="2.1"/><ellipse cx="16.5" cy="15.5" rx="2.7" ry="2.1"/><path class="off" d="M3 3l18 18"/></svg></button><button class="bar-menu" data-pause aria-haspopup="dialog"><kbd>Esc</kbd>${t(ui.menu)}</button><i class="bar-way" aria-hidden="true"></i>`;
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
    ready = false; root.lang = save.lang; root.classList.toggle('is-still', save.still); drawBar(); stage.innerHTML = Object.values(build).map(f => f()).join('');
    const list = (el, o) => MF.list(el, { ...o, move: (i, r) => { moved(); o.move?.(i, r); } });
    list($('.t-menu'), {}); list($('#s-journal .mf-choose'), { pick: i => { SND.play('pick'); answer(i); } }); list($('.a-list'), { move: skills }); quests.forEach(wireQuest); list($('#s-side .mf-list'), { move: lookSide });
    list($('#s-bonds .mf-list'), { move: i => { const l = me.links[i]; $('.b-say').textContent = t(l.say); } });
    TRIAL.mount($('#s-trial'), t, n => { save.best = Math.min(save.best || 99, n); keep(); return save.best; }, moved);
    $$('.is-chap').forEach((s, i) => { // a torn paper edge between chapters
      const r = MF.rng(31 + i * 7), n = 34, P = Array.from({ length: n + 1 }, (_, k) => [k / n * 100, 2 + r() * 11, 3 + r() * 7]), at = (x, y) => `${x.toFixed(1)}% ${y.toFixed(1)}px`;
      s.style.setProperty('--rag', P.map(p => at(p[0], p[1])).join()); s.style.setProperty('--tear', P.map(p => at(p[0], p[1] + p[2])).reverse().join());
    });
    MF.dress(bar); MF.dress(stage); for (const s of stage.children) { near.observe(s); live.observe(s); enter.observe(s); } ready = true; follow();
  }
  const near = new IntersectionObserver(L => L.forEach(e => { if (e.isIntersecting) { near.unobserve(e.target); ART.load(e.target); } }), { rootMargin: '90% 0px' });
  const live = new IntersectionObserver(L => L.forEach(e => { e.target.classList.toggle('live', e.isIntersecting); if (!e.isIntersecting && e.target.id === 's-trial') TRIAL.leave(); }));
  const enter = new IntersectionObserver(L => L.forEach(e => {
    if (!e.isIntersecting) return; const s = e.target, id = s.dataset.chap; enter.unobserve(s); s.classList.add('in');
    if (ALL.includes(id) && !save.seen.includes(id)) { save.seen.push(id); keep(); }
    if (s.id === 's-journal') { $('.j-road').dataset.at = 1; $('.j-road').classList.add('go'); $$('.stop').forEach((x, k) => x.classList.toggle('lit', k === 1)); MF.say($('.j-say .mf-line'), t(talk.hello)); }
  }), { rootMargin: '0px 0px -14% 0px' });

  /* ---------- the road: where we are, and jumping along it ---------- */
  let due = 0;
  function follow() {
    due = 0; pinned(); const mid = innerHeight * .4; let now = 'title'; for (const s of stage.children) if (s.offsetParent !== null && s.getBoundingClientRect().top <= mid) now = s.dataset.chap;
    bar.style.setProperty('--way', Math.min(1, scrollY / Math.max(1, root.scrollHeight - innerHeight)).toFixed(4)); if (bar.dataset.at === now) return;
    bar.dataset.at = now; MF.tone(bar, word(now)?.hue || '#F4224A'); $$('[data-for]', bar).forEach(a => (a.dataset.for === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }
  addEventListener('scroll', () => { scrolled = performance.now(); due ||= requestAnimationFrame(follow); }, { passive: true }); addEventListener('resize', () => { due ||= requestAnimationFrame(follow); });
  const place = h => { const [id, arg] = h.slice(1).split('/'); return (id === 'quest' && document.getElementById('s-q-' + arg)) || (id !== 'resume' && id && document.getElementById('s-' + id)) || $('#s-title'); };
  const topOf = s => (s.id === 's-title' ? 0 : s.getBoundingClientRect().top + scrollY - bar.offsetHeight + (s.classList.contains('is-chap') ? 4 : 0));
  function sheet(on) { if (root.classList.contains('is-sheet') === on) return; if (on) sheetY = scrollY; root.classList.toggle('is-sheet', on); document.title = on ? `${t(ui.sheet)} · Kaiser Kim` : 'Kaiser Kim · Portfolio'; scrollTo({ top: on ? 0 : sheetY, behavior: 'instant' }); if (on) { MF.dress($('#s-resume')); follow(); } }
  /* a short hop glides; a long one is covered by a sheet of paint in the colour of the chapter ahead */
  async function jump(h) {
    const paper = h === '#resume', s = paper ? $('#s-resume') : place(h), was = root.classList.contains('is-sheet'), land = () => { sheet(paper); if (!paper) scrollTo({ top: topOf(s), behavior: 'instant' }); follow(); };
    if (pause.open) pause.close(); ART.load(s);
    if (MF.still()) land();
    else if (!paper && !was && Math.abs(topOf(s) - scrollY) < innerHeight * 1.3) scrollTo({ top: topOf(s), behavior: 'smooth' });
    else {
      SND.play('pick'); $$('.sweep').forEach(x => x.remove()); const w = document.createElement('i'), c = (a, b) => `polygon(${a}% 0,${b}% 0,${b - 16}% 100%,${a - 16}% 100%)`, ease = 'cubic-bezier(.3,.1,.45,1)'; w.className = 'sweep'; w.style.background = word(s.dataset.chap)?.hue || '#F8F8F5'; document.body.append(w);
      await w.animate({ clipPath: [c(-20, 0), c(-20, 118)] }, { duration: 240, easing: ease, fill: 'forwards' }).finished.catch(() => {}); land(); await new Promise(f => setTimeout(f, 40));
      await w.animate({ clipPath: [c(-20, 118), c(118, 120)] }, { duration: 280, easing: ease, fill: 'forwards' }).finished.catch(() => {}); w.remove();
    }
    const head = $('h1,h2,h3', s); if (head) { head.tabIndex = -1; head.focus({ preventScroll: true }); }
  }
  const go = h => { if (location.hash !== h) history.pushState(null, '', h === '#title' ? location.pathname + location.search : h); return jump(h); };
  function reload() { const y = scrollY, now = $$('#stage > *').filter(s => s.offsetHeight && s.getBoundingClientRect().top <= 90).pop(), id = now?.id, off = now ? now.getBoundingClientRect().top : 0; mount(); const s = id && document.getElementById(id); scrollTo({ top: s ? s.getBoundingClientRect().top + scrollY - off : y, behavior: 'instant' }); }

  /* ---------- settings ---------- */
  function config() {
    const d = $('#config'), box = (k, l) => `<label class="mf-pick"><input type="checkbox" data-k="${k}"${save[k] ? ' checked' : ''}>${t(l)}</label>`;
    d.innerHTML = `<div class="mf-note-box"><h2 id="cfg-h" class="mf-caps">${t(ui.config)}</h2><div class="cfg">${langs()}${box('fx', ui.sound)}${box('music', ui.music)}${box('still', ui.still)}</div><p class="cfg-keys">${t(ui.keys)}</p><form method="dialog" class="btns"><button class="mf-btn" data-mf="tag" autofocus>${t(ui.done)}</button><button class="mf-btn" data-mf="tag" type="button" data-forget>${t(ui.forget)}</button></form><p class="e-credit">${t(ui.credit)}</p></div>`;
    $$('[data-k]', d).forEach(i => { i.onchange = () => { const k = i.dataset.k; save[k] = i.checked; keep(); if (k === 'still') root.classList.toggle('is-still', i.checked); else SND.set(k, i.checked); if (k === 'music') drawMusic(); SND.play('move'); }; });
    $('[data-forget]', d).onclick = () => { Object.assign(save, { seen: [], best: 0 }); keep(); d.close(); if (pause.open) openPause(); MF.toast(t(ui.erased)); };
    if (!d.open) d.showModal(); MF.dress(d);
  }

  /* ---------- hands: mouse, keys, gamepad ---------- */
  const drawMusic = () => $('[data-music]').setAttribute('aria-pressed', save.music);
  function music() { save.music = !save.music; keep(); SND.set('music', save.music); drawMusic(); MF.toast(`${t(ui.music)}: ${t(save.music ? ui.on : ui.off)}`, { ms: 1400 }); }
  document.addEventListener('click', e => {
    const b = e.target.closest('button,a'); if (!b) return; const d = b.dataset, h = b.getAttribute('href');
    if (h?.[0] === '#') { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); go(h); }
    else if ('pause' in d) openPause(); else if ('close' in d) pause.close(); else if ('config' in d) config(); else if ('music' in d) music(); else if ('print' in d) print();
    else if (d.lang) { if (d.lang !== save.lang) { save.lang = d.lang; keep(); reload(); if (pause.open) openPause(); if ($('#config').open) config(); } }
    else if ('copy' in d) (navigator.clipboard ? navigator.clipboard.writeText(me.mail) : Promise.reject()).then(() => MF.toast(t(ui.copied)), () => MF.toast(me.mail, { ms: 9000 }));
  });
  for (const k of ['pointerdown', 'keydown']) addEventListener(k, () => SND.wake(), { capture: true });
  const escape = () => { if ($('#config').open) $('#config').close(); else if (pause.open) pause.close(); else if (root.classList.contains('is-sheet')) go('#title'); else if (!TRIAL.leave()) openPause(); };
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
    const el = $('#boot'), h = location.hash; $('#plain').remove(); SND.set('fx', save.fx); SND.set('music', save.music); mount(); const first = h === '#resume' ? $('#s-resume') : place(h);
    const need = [document.fonts.load('40px "MF Display"', 'Kế'), document.fonts.load('16px "Noto Serif"', 'Kế'), ...$$('.pic', first).map(p => ART.fetchPic(p.dataset.src))]; let n = 0;
    const step = () => { el.style.setProperty('--p', ++n / need.length); el.setAttribute('aria-valuenow', Math.round(100 * n / need.length)); }; need.forEach(p => p.then(step, step));
    await Promise.race([Promise.allSettled(need), new Promise(f => setTimeout(f, 8000))]); await ART.load(first).catch(() => {}); $$('[data-mf-fit]').forEach(MF.fit);
    if (h === '#resume') sheet(true); else if (first.id !== 's-title') scrollTo({ top: topOf(first), behavior: 'instant' }); follow();
    el.classList.add('is-gone'); setTimeout(() => el.remove(), 500); root.classList.add('is-open');
    // the rest of the road fetches its pictures quietly, one stretch after another
    (window.requestIdleCallback || setTimeout)(async () => { for (const s of [...stage.children]) await ART.load(s); for (const f of ['menu', 'menu-tall']) await ART.fetchPic(`img/bg-${f}.webp`).catch(() => {}); for (const q of quests) for (const f of q.img) await ART.fetchPic('img/' + f).catch(() => {}); });
  }
  boot();
})();
