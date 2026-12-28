/* The game loop of the site: save file, screens, routing by #hash, one paint cursor, keyboard, wheel and gamepad. */
(() => {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], { ui, me, quests, side, classes, menu, talk } = DATA, { pic } = ART;
  const stage = $('#stage'), root = document.documentElement, ALL = ['journal', 'archetypes', 'quests', 'trial', 'calendar', 'bonds'];
  const save = { lang: /^vi/i.test(navigator.language) ? 'vi' : 'en', seen: [], fx: true, music: true, still: false, begun: false, best: 0, ended: false, at: 2 };
  try { Object.assign(save, JSON.parse(localStorage.getItem('kk-save') || '{}')); } catch { /* private window: play without a save */ }
  const keep = () => { try { localStorage.setItem('kk-save', JSON.stringify(save)); } catch { /* same */ } };
  const t = (v, o = {}) => (Array.isArray(v) ? v[save.lang === 'vi' ? 1 : 0] : v).replace(/\{(\w+)\}/g, (_, k) => o[k]);
  let live = DATA.live, here = null, busy = false, ready = false, fan, world, month = 0;
  const moved = () => { if (ready && !busy) SND.play('move'); };

  /* ---------- pieces ---------- */
  const ground = n => pic('bg-' + n, 'mf-ground'), title = w => `<h1 class="mf-title" data-mf-fit><span>${t(w)}</span></h1>`, ask = k => `<p class="mf-ask" data-mf="strip">${t(ui[k])}</p>`;
  const keys = (...L) => `<ul class="mf-keys">${L.map(([k, label, attr]) => `<li><${/href/.test(attr) ? 'a' : 'button'} class="mf-key" data-mf="tag" ${attr}><kbd>${k}</kbd>${t(label)}</${/href/.test(attr) ? 'a' : 'button'}></li>`).join('')}</ul>`;
  const BACK = ['Esc', ui.back, 'href="#menu"'], out = u => (/^http/.test(u) ? ' target="_blank" rel="noopener"' : ''), word = id => menu.find(m => m.id === id);
  const gems = () => ALL.map(id => `<i class="gem${save.seen.includes(id) ? ' on' : ''}"></i>`).join('');
  const screen = (id, cls, html, hue) => `<section class="mf-screen ${cls}" id="s-${id}" hidden${hue ? ` style="--mf-accent:${hue};--mf-on:${MF.on(hue)}"` : ''}>${html}</section>`;

  /* ---------- the screens ---------- */
  const build = {
    title: () => screen('title', '', `${ground('title')}
      <svg class="mf-lines" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 810L1600 500M1180 0L980 900M0 250H1600"/><circle cx="1105" cy="455" r="372"/><circle cx="705" cy="674" r="46"/></svg>
      <i class="mf-ring t-ring is-turning" data-mf="ring" data-mf-opt='{"thick":22,"gaps":[[-64,13],[128,22]]}' aria-hidden="true"></i>
      ${pic('lecce', 't-lecce')}${pic('me-back', 't-back')}
      <div class="t-name"><h1><span class="l1">Kaiser</span> <span class="l2">Kim</span></h1><p class="mf-tag is-ink" data-mf="tag">Per aspera ad astra</p><p class="t-role">${t(ui.role)}</p></div>
      <ul class="mf-choose t-menu"><li data-on><a class="mf-btn" data-mf="tag" href="#menu">${t(save.begun ? ui.resume : ui.start)}</a></li><li style="--i:1"><a class="mf-btn" data-mf="tag" href="#resume">${t(ui.sheet)}</a></li><li style="--i:2"><button class="mf-btn" data-mf="tag" data-config>${t(ui.config)}</button></li></ul>
      <p class="t-press">${t(ui.press)}</p><div class="t-lang" role="group" aria-label="${t(ui.lang)}">${[['en', 'English'], ['vi', 'Tiếng Việt']].map(([k, n]) => `<button data-lang="${k}" lang="${k}" aria-pressed="${save.lang === k}">${n}</button>`).join('')}</div>`),

    menu: () => screen('menu', '', `${ground('menu')}${ground('menu-tall')}
      <h1 class="mf-side">Kaiser Kim</h1>
      <svg class="mf-lines" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle cx="1184" cy="423" r="398"/><circle cx="905" cy="700" r="58"/><path d="M0 742L1600 566M760 900L1360 0"/></svg>
      <div class="m-face">${pic('portrait')}</div>
      <nav class="mf-fan" aria-label="Menu">${menu.map((m, i) => `<a href="#${m.id}" data-hue="${m.hue}" data-sub="${t(m.sub)}"${i === save.at ? ' aria-current="true"' : ''}><b>${t(m.word)}</b></a>`).join('')}<p class="mf-sub" data-mf="strip" aria-hidden="true"></p></nav>
      <dl class="mf-ledger is-ink"><div data-mf="strip"><dt></dt><dd></dd></div><div data-mf="strip"><dt>${t(ui.bond)}</dt><dd class="gems" role="img" aria-label="${save.seen.length} / ${ALL.length}">${gems()}</dd></div></dl>
      ${keys(['↵', ui.enter, 'data-enter'], ['R', ui.sheet, 'href="#resume"'], ['C', ui.config, 'data-config'])}`),

    journal: () => screen('journal', '', `${ground('journal')}${title(word('journal').word)}${ask('askJournal')}<i class="mf-divide" data-mf="slab"></i>
      <i class="mf-ring j-ring" data-mf="ring" data-mf-opt='{"thick":16,"gaps":[[-30,14],[160,20]]}' aria-hidden="true"></i>${pic('me-journey', 'j-me', 'Kaiser Kim')}
      <div class="j-body"><ul class="mf-choose">${talk.asks.map((a, i) => `<li style="--i:${i}"><button class="mf-btn" data-mf="tag">${t(a.q)}</button></li>`).join('')}</ul>
        <div class="j-road">${pic('lecce', 'j-lecce')}<svg viewBox="0 0 520 380" aria-hidden="true"><path class="way" pathLength="100" d="M452 66C380 20 330 130 280 112S170 60 138 92"/><path class="star" d="M0 -20L4 -4L20 0L4 4L0 20L-4 4L-20 0L-4 -4Z"/><circle cx="452" cy="66" r="9"/><circle cx="138" cy="92" r="9"/></svg>${talk.stops.map((s, i) => `<p class="stop s${i}"><b>${s[0]}</b><span>${t(s[1])}</span></p>`).join('')}</div></div>
      <div class="mf-say j-say"><p class="mf-who" data-mf="tag">Kaiser Kim</p><p class="mf-line"></p></div>${keys(BACK)}`, word('journal').hue),

    archetypes: () => screen('archetypes', '', `${ground('archetypes')}${title(word('archetypes').word)}${ask('askArch')}<i class="mf-divide" data-mf="slab"></i>
      <div class="mf-main"><div><ul class="mf-list a-list">${classes.map(c => `<li class="mf-row mf-cell" data-mf="band"><button class="mf-name">${t(c.name)}<small>${t(c.say)}</small></button>${ART.icon(c.icon)}<span class="mf-role">${t(c.role)}</span></li>`).join('')}</ul><div class="a-skills" aria-live="polite"></div></div>
      <div class="a-fig"><p class="mf-caps">${t(ui.virtues)}</p>${ART.virtues(DATA.virtues.map(v => v[2]), DATA.virtues.map(v => t(v[0])), DATA.virtues.map(v => v[1]))}</div></div>${keys(BACK)}`, word('archetypes').hue),

    quests: () => screen('quests', '', `${ground('quests')}${title(word('quests').word)}${ask('askQuests')}<i class="mf-divide" data-mf="slab"></i>
      <div class="mf-main"><div><div class="mf-tabs" role="tablist"><button role="tab" data-mf="tag" aria-controls="q-main" aria-selected="true">${t(ui.main)} ${quests.length}</button><button role="tab" data-mf="tag" aria-controls="q-side">${t(ui.sideq)} ${side.length}</button></div>
        <div id="q-main" role="tabpanel"><ul class="mf-list">${quests.map((q, i) => `<li class="mf-row mf-cell" data-mf="band"><a class="mf-name" href="#quest/${q.id}">${q.name}</a><span class="q-lang">${q.lang}</span><span class="mf-num q-no" aria-hidden="true"><i>0</i>${i + 1}</span><span class="mf-role">${t(q.kind)}</span></li>`).join('')}</ul></div>
        <div id="q-side" role="tabpanel" hidden><ul class="mf-list">${side.map(([n, l, , u], i) => `<li class="mf-row mf-cell" data-mf="band"><a class="mf-name" href="${u}"${out(u)}>${n}</a><span class="q-lang">${l}</span><span class="mf-num q-no" aria-hidden="true"><i>0</i>${i + 1}</span><span class="mf-role">GitHub</span></li>`).join('')}</ul></div></div>
      <div class="q-look"></div></div>${keys(BACK)}`, word('quests').hue),

    quest: () => screen('quest', '', '', word('quests').hue),
    trial: () => screen('trial', '', `${ground('trial')}${TRIAL.html(t)}${keys(['Esc', ui.leave, 'href="#menu"'])}`, word('trial').hue),

    calendar: () => screen('calendar', '', `${ground('calendar')}${title(word('calendar').word)}${ask('askCal')}<div class="mf-main"><div><div class="c-head"><button class="mf-key" data-mf="tag" data-month="-1" aria-label="${t(ui.prevM)}"><kbd>←</kbd></button><h2 class="mf-caps"></h2><button class="mf-key" data-mf="tag" data-month="1" aria-label="${t(ui.nextM)}"><kbd>→</kbd></button></div><div class="mf-cal"></div><p class="c-foot"></p></div>
      <aside class="mf-paper"><p class="c-day mf-num"></p><p class="c-what" aria-live="polite"></p><div class="c-bars" role="img"></div><dl class="c-stats"></dl></aside></div>${keys(BACK)}`, word('calendar').hue),

    bonds: () => screen('bonds', 'is-flip is-low', `${ground('bonds')}${title(word('bonds').word)}${ask('askBonds')}<i class="mf-divide" data-mf="slab"></i><i class="mf-ring b-circle" data-mf="ring" data-mf-opt='{"thick":20,"gaps":[[-120,16],[40,20]]}' aria-hidden="true"></i>${pic('portrait', 'b-me')}
      <div class="mf-main"><div><ul class="mf-list">${me.links.map(l => `<li class="mf-row mf-cell" data-mf="band"><a class="mf-name" href="${l.url}"${out(l.url)}>${l.name[0]}</a><span class="b-show">${l.show}</span><span class="mf-role">${t(l.role)}</span></li>`).join('')}</ul><p class="mf-note-box b-say"></p><p class="btns"><button class="mf-btn" data-mf="tag" data-copy>${t(ui.copy)}</button></p></div><div></div></div>${keys(BACK)}`, word('bonds').hue),

    resume: () => screen('resume', '', `<article class="sheet"><header><h1>Kaiser Kim</h1><p>${t(ui.role)}</p><p class="r-links">${me.links.map(l => `<a href="${l.url}"${out(l.url)}>${l.id === 'mail' ? l.show : l.name[0]}</a>`).join('')}</p></header>
      <section><h2>${t(ui.about)}</h2><p>${t(ui.bio)}</p></section>
      <section><h2>${t(ui.study)}</h2><ul><li>${t(ui.study1)}</li><li>${t(ui.study2)}</li><li>${t(ui.study3)}</li></ul></section>
      <section><h2>${t(ui.projects)}</h2>${quests.map(q => `<div class="r-q"><h3><a href="${q.links[0][1]}"${out(q.links[0][1])}>${q.name}</a></h3><p class="r-tech">${q.tech.join(', ')}</p><p>${t(q.one)} ${t(q.text)}</p></div>`).join('')}</section>
      <section><h2>${t(ui.skills)}</h2><dl>${classes.map(c => `<div><dt>${t(c.role)}</dt><dd>${c.skills.map(s => s[0]).join(', ')}</dd></div>`).join('')}</dl></section>
      <p class="r-act"><a class="mf-btn" data-mf="tag" href="#menu">${t(ui.play)}</a><button class="mf-btn" data-mf="tag" data-print>${t(ui.print)}</button></p></article>`),

    end: () => screen('end', '', `<svg class="mf-lines" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 640L1600 330M1120 0L900 900"/><circle cx="1010" cy="450" r="330"/></svg><div class="t-name e-name"><h1><span class="l1">${t(ui.end1)}</span> <span class="l2">${t(ui.end2)}</span></h1><p class="t-role">${t(ui.endText)}</p><p class="btns"><a class="mf-btn is-hot" data-mf="tag" href="#bonds">${t(ui.write)}</a><a class="mf-btn" data-mf="tag" href="#menu">${t(ui.endBack)}</a></p><p class="e-credit">${t(ui.credit)}</p></div>`),
  };

  /* ---------- quests: preview beside the list, and the full page of one quest ---------- */
  const frame = (q, i) => `<div class="shot${q.tall ? ' is-tall' : ''}">${q.tall ? q.img.map(n => pic(n.slice(0, -5), '', '')).join('') : pic(q.img[i].slice(0, -5), '', q.name)}</div>`;
  function look(i) {
    const q = quests[i], box = $('.q-look'); box.innerHTML = `${q.img.length ? frame(q, 0) : ART.voice()}<div class="mf-note-box"><p class="q-one">${t(q.one)}</p><p class="q-tech">${q.tech.join(' · ')}</p></div>`;
    if (!q.img.length) ART.speak($('.voice', box), 2); ART.load(box);
  }
  function lookSide(i) { const [n, , d] = side[i]; $('.q-look').innerHTML = `<div class="q-side"><span class="mf-num" aria-hidden="true"><i>0</i>${i + 1}</span><p class="q-one">${t(d)}</p><p class="q-tech">github.com/Frost1412 · ${n}</p></div>`; }
  function openQuest(id) {
    const i = Math.max(0, quests.findIndex(q => q.id === id)), q = quests[i], el = $('#s-quest'), tabs = [...(q.demo ? [t(ui.tryIt)] : []), ...(q.tall ? [t(ui.shots)] : q.img.map((_, k) => `${t(ui.shot)} ${k + 1}`))], nx = quests[(i + 1) % quests.length];
    el.innerHTML = `<i class="slash" aria-hidden="true"></i><div class="d-main"><div class="d-art">${tabs.length > 1 ? `<div class="mf-tabs" role="tablist">${tabs.map((n, k) => `<button role="tab" data-mf="tag" aria-selected="${k === 0}">${n}</button>`).join('')}</div>` : ''}<div class="d-view"></div></div>
      <div class="d-text"><p class="mf-tag" data-mf="tag">${t(q.kind)}</p><h1${q.name.length > 11 ? ' class="is-long"' : ''}>${q.name.replace('__', '__<wbr>')}</h1><p class="q-one">${t(q.one)}</p><p>${t(q.text)}</p><dl class="facts">${q.facts.map(([v, l]) => `<div><dt>${v}</dt><dd>${t(l)}</dd></div>`).join('')}</dl><p class="q-tech">${q.tech.join(' · ')}</p><p class="btns">${q.links.map(([n, u], k) => `<a class="mf-btn${k ? '' : ' is-hot'}" data-mf="tag" href="${u}"${out(u)}>${t(n)}</a>`).join('')}</p></div></div>${keys(['→', ui.next, `href="#quest/${nx.id}" data-next`], ['Esc', ui.back, 'href="#quests"'])}`;
    const view = k => {
      const v = $('.d-view', el), d = q.demo && k === 0;
      if (d && q.demo === 'world') { v.innerHTML = `<div class="shot"><canvas class="world" tabindex="0" role="button" aria-label="${t(ui.demoWorld)}"></canvas></div><p class="d-cap"><span>${t(ui.demoWorld)}</span><button class="mf-key" data-mf="tag"><kbd>N</kbd>${t(ui.newWorld)}</button></p>`; const c = $('canvas', v); world = ART.world(c); c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); } }; $('.mf-key', v).onclick = () => { SND.play('pick'); world.next(); }; }
      else if (d) { v.innerHTML = `${ART.voice()}<div class="moods" role="group">${ui.emotions.map((e, n) => `<button aria-pressed="${n === 4}">${t(e)}</button>`).join('')}</div><p class="d-cap"><span>${t(ui.demoVoice)}</span></p>`; const w = $('.voice', v), B = $$('.moods button', v), go = n => { B.forEach((b, x) => b.setAttribute('aria-pressed', x === n)); ART.speak(w, n); }; B.forEach((b, n) => { b.onclick = () => { SND.play('move'); go(n); }; }); go(4); }
      else v.innerHTML = frame(q, q.demo ? k - 1 : k);
      MF.dress(v); ART.load(v);
    };
    if (tabs.length > 1) MF.tabs($('.mf-tabs', el), { change: view }); else view(0);
    MF.dress(el);
  }

  /* ---------- archetypes ---------- */
  const LIT = [[2, 4], [0], [1, 3]];
  function skills(i) {
    const c = classes[i]; $('.a-skills').innerHTML = `<table class="mf-table"><thead><tr><th>${t(ui.skills)}</th><th>${t(ui.used)}</th></tr></thead><tbody>${c.skills.map(([n, u]) => `<tr><td>${n}</td><td>${u ? u.split(' ').map(id => `<a href="#quest/${id}">${quests.find(q => q.id === id).name}</a>`).join(', ') : t(c.note)}</td></tr>`).join('')}</tbody></table>`;
    $$('.virt .node').forEach((n, k) => n.classList.toggle('lit', LIT[i].includes(k)));
  }

  /* ---------- journal ---------- */
  function answer(i) { const a = talk.asks[i], line = $('.j-say .mf-line'); let n = 0; $$('.stop').forEach((s, k) => s.classList.toggle('lit', k === a.stop)); $('.j-road').dataset.at = a.stop; const blip = setInterval(() => (n++ > 30 ? clearInterval(blip) : SND.play('talk')), 70); MF.say(line, t(a.a)).then(() => clearInterval(blip)); }

  /* ---------- calendar ---------- */
  const iso = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`, loc = () => (save.lang === 'vi' ? 'vi-VN' : 'en-GB');
  function calendar(step = 0) {
    const now = new Date(live.today + 'T12:00'), D = live.days, top = Math.max(...Object.values(D)); month = Math.max(-11, Math.min(0, month + step));
    const first = new Date(now.getFullYear(), now.getMonth() + month, 1, 12), y = first.getFullYear(), m = first.getMonth(), size = new Date(y, m + 1, 0).getDate(), lead = (first.getDay() + 6) % 7, el = $('#s-calendar'), cal = $('.mf-cal', el);
    $('.c-head h2', el).textContent = first.toLocaleDateString(loc(), { month: 'long', year: 'numeric' }); $$('[data-month]', el).forEach(b => { b.disabled = b.dataset.month < 0 ? month <= -11 : month >= 0; });
    const names = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i, 12).toLocaleDateString(loc(), { weekday: 'short' }));
    cal.innerHTML = names.map(n => `<b>${n}</b>`).join('') + (lead ? `<span style="grid-column:span ${lead}"></span>` : '') + Array.from({ length: size }, (_, i) => { const k = iso(y, m, i + 1), n = D[k] || 0, lv = n ? Math.max(.22, Math.min(1, Math.log(n + 1) / Math.log(top + 1))) : 0; return `<button data-day="${k}" class="${k > live.today ? 'is-next' : n ? 'is-work' : 'is-past'}"${k === live.today ? ' aria-current="date"' : ''} style="--n:${lv.toFixed(2)}" aria-label="${i + 1}, ${n} ${t(ui.contributions)}">${i + 1}${n ? `<small>×${n}</small>` : ''}</button>`; }).join('');
    const read = b => { $$('button', cal).forEach(x => x.setAttribute('aria-pressed', x === b)); const k = b.dataset.day, n = D[k] || 0, d = new Date(k + 'T12:00'); $('.c-day', el).innerHTML = `${d.getDate()}<small>${d.toLocaleDateString(loc(), { weekday: 'long' })}</small>`; $('.c-what', el).innerHTML = `<b class="mf-num">${n}</b> ${t(ui.contributions)}. ${t(k > live.today ? ui.todayIs : n === top ? ui.bestDay : n ? ui.worked : ui.quiet)}`; };
    $$('button', cal).forEach((b, i, L) => { b.onclick = () => { SND.play('move'); read(b); }; b.onkeydown = e => { const s = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key]; if (s) { e.preventDefault(); e.stopPropagation(); const q = L[i + s]; if (q) { q.focus(); read(q); SND.play('move'); } } }; });
    const worked = $$('.is-work', cal); read(worked[worked.length - 1] || $('button', cal));
    const sums = Array.from({ length: 12 }, (_, i) => { const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1, 12), k = iso(d.getFullYear(), d.getMonth(), 1).slice(0, 7); return [d.toLocaleDateString(loc(), { month: 'narrow' }), Object.entries(D).reduce((s, [q, n]) => s + (q.startsWith(k) ? n : 0), 0), i === 11 + month]; }), mx = Math.max(...sums.map(s => s[1]));
    $('.c-bars', el).innerHTML = sums.map(([n, v, on]) => `<i style="--v:${v ? Math.max(.05, Math.sqrt(v / mx)).toFixed(3) : 0}"${on ? ' data-on' : ''}><b>${v || ''}</b><u>${save.lang === 'vi' ? n.replace(/\D/g, '') || n : n}</u></i>`).join(''); $('.c-bars', el).setAttribute('aria-label', sums.map(s => s[1]).join(', '));
    $('.c-stats', el).innerHTML = [[ui.year, live.contributions], [ui.streak, `${live.longest_streak} ${t(ui.days)}`], [ui.repos, live.repositories], [ui.tongues, live.languages.slice(0, 3).map(l => l[0]).join(', ')]].map(([a, b]) => `<div><dt>${t(a)}</dt><dd>${b}</dd></div>`).join('');
    $('.c-foot', el).textContent = t(ui.updated, { d: now.toLocaleDateString(loc()) }); $$('.mf-key', el).forEach(MF.shape);
  }

  /* ---------- menu ---------- */
  function ledger() { const m = menu[save.at], [k, v] = ui.ledger[m.id], row = $('#s-menu .mf-ledger div'); $('dt', row).textContent = t(k); $('dd', row).textContent = m.id === 'calendar' ? live.contributions : v; $('#s-menu .m-face').style.setProperty('--turn', `${(save.at - 2) * 1.1}deg`); }

  /* ---------- wiring, run once per language ---------- */
  function mount() {
    ready = false; root.lang = save.lang; root.classList.toggle('is-still', save.still); stage.innerHTML = Object.values(build).map(f => f()).join(''); here = null;
    const list = (el, o) => el && MF.list(el, { ...o, move: (i, r) => { moved(); o.move?.(i, r); } });
    list($('.t-menu'), {}); list($('#s-journal .mf-choose'), { pick: i => { SND.play('pick'); answer(i); } }); list($('.a-list'), { move: skills });
    list($('#q-main .mf-list'), { move: look }); let sideOn = false; list($('#q-side .mf-list'), { move: i => sideOn && lookSide(i) });
    MF.tabs($('#s-quests .mf-tabs'), { change: i => { sideOn = i === 1; const on = $$(`${i ? '#q-side' : '#q-main'} .mf-row`).findIndex(r => r.hasAttribute('data-on')); (i ? lookSide : look)(Math.max(0, on)); moved(); } });
    list($('#s-bonds .mf-list'), { move: i => { const l = me.links[i]; $('.b-say').textContent = t(l.say); } });
    TRIAL.mount($('#s-trial'), t, n => { save.best = Math.min(save.best || 99, n); visit('trial'); return save.best; }, moved);
    calendar(); $$('[data-month]').forEach(b => { b.onclick = () => { SND.play('move'); calendar(+b.dataset.month); }; });
    fan = MF.fan($('#s-menu .mf-fan'), { scope: $('#s-menu') }); $('#s-menu .mf-fan').addEventListener('mf-select', e => { save.at = e.detail.index; keep(); moved(); ledger(); }); ledger(); MF.tone($('#s-menu'), menu[save.at].hue);
    let last = 0; $('#s-menu').addEventListener('wheel', e => { if (Math.abs(e.deltaY) < 8 || e.timeStamp - last < 150) return; last = e.timeStamp; $$('#s-menu .mf-fan a')[(save.at + (e.deltaY > 0 ? 1 : ALL.length - 1)) % ALL.length].focus({ preventScroll: true }); }, { passive: true });
    ready = true;
  }

  /* ---------- progress ---------- */
  function visit(id) {
    if (!ALL.includes(id) || save.seen.includes(id)) return; save.seen.push(id); keep(); const g = $('#s-menu .gems'); g.innerHTML = gems(); g.setAttribute('aria-label', `${save.seen.length} / ${ALL.length}`);
    setTimeout(() => { SND.play('bond'); MF.toast(t(ui.bondUp, { n: save.seen.length, all: ALL.length }), { ms: 2600, low: here?.id === 's-bonds' ? false : undefined }); }, 500);
  }

  /* ---------- moving between screens ---------- */
  const parse = () => { const [id, arg] = location.hash.slice(1).split('/'); return [build[id] ? id : 'title', arg]; };
  const aimFocus = s => (s.id === 's-menu' ? $$('.mf-fan a', s)[fan.index] : $('.mf-list:not([hidden] *) [data-on] :is(a,button), .mf-choose [data-on] :is(a,button), .mf-cal [aria-pressed=true]', s) || $('.btns .mf-btn', s) || $('a,button', s));
  async function route() {
    if (busy) return; let [id, arg] = parse();
    if (id === 'menu' && !save.ended && save.seen.length === ALL.length) { save.ended = true; keep(); history.replaceState(null, '', '#end'); id = 'end'; }
    const to = $('#s-' + id), from = here; if (id === 'quest') openQuest(arg); if (id === 'menu' && !save.begun) { save.begun = true; keep(); }
    if (to === from && id !== 'quest') return; busy = true; here = to; const back = id === 'title' || id === 'menu' || (id === 'quests' && from?.id === 's-quest');
    if (from?.id === 's-trial') TRIAL.stop(); const jobs = ART.load(to); $('.mf-live')?.replaceChildren();
    if (!from) { to.hidden = false; MF.dress(to); await Promise.race([jobs, new Promise(f => setTimeout(f, 6000))]); }
    else if (to !== from) { SND.play(back ? 'back' : 'pick'); await MF.turn(from, to, { dir: back ? -1 : 1 }); }
    scrollTo(0, 0); busy = false; document.title = (id === 'title' ? '' : (id === 'quest' ? quests.find(q => q.id === arg)?.name || t(ui.main) : word(id) ? t(word(id).word) : t(id === 'resume' ? ui.sheet : ui.end1)) + ' · ') + 'Kaiser Kim';
    if (from) aimFocus(to)?.focus({ preventScroll: true });
    if (id === 'trial') TRIAL.start(); else visit(id === 'quest' ? 'quests' : id);
    if (id === 'journal') { $('.j-road').dataset.at = 1; $('.j-road').classList.add('go'); $$('.stop').forEach((s, k) => s.classList.toggle('lit', k === 1)); MF.say($('.j-say .mf-line'), t(talk.hello)); }
    const [now, a2] = parse(); if ('s-' + now !== here.id || (now === 'quest' && a2 !== arg)) route();
  }
  const go = h => { if (location.hash === h) route(); else location.hash = h; };
  const goBack = () => go(here?.id === 's-quest' ? '#quests' : here?.id === 's-menu' ? '#title' : '#menu');
  function reload() { const h = location.hash; mount(); history.replaceState(null, '', h || location.pathname); route(); }

  /* ---------- settings ---------- */
  function config() {
    const d = $('#config'), box = (k, l) => `<label class="mf-pick"><input type="checkbox" data-k="${k}"${save[k] ? ' checked' : ''}>${t(l)}</label>`;
    d.innerHTML = `<div class="mf-note-box"><h2 id="cfg-h" class="mf-caps">${t(ui.config)}</h2><div class="cfg"><div class="t-lang" role="group" aria-label="${t(ui.lang)}">${[['en', 'English'], ['vi', 'Tiếng Việt']].map(([k, n]) => `<button data-lang="${k}" lang="${k}" aria-pressed="${save.lang === k}">${n}</button>`).join('')}</div>${box('fx', ui.sound)}${box('music', ui.music)}${box('still', ui.still)}</div><p class="cfg-keys">${t(ui.keys)}</p><form method="dialog" class="btns"><button class="mf-btn" data-mf="tag" autofocus>${t(ui.done)}</button><button class="mf-btn" data-mf="tag" type="button" data-forget>${t(ui.forget)}</button></form><p class="e-credit">${t(ui.credit)}</p></div>`;
    $$('[data-k]', d).forEach(i => { i.onchange = () => { const k = i.dataset.k; save[k] = i.checked; keep(); if (k === 'still') root.classList.toggle('is-still', i.checked); else SND.set(k, i.checked); SND.play('move'); }; });
    $('[data-forget]', d).onclick = () => { Object.assign(save, { seen: [], begun: false, best: 0, ended: false, at: 2 }); keep(); d.close(); reload(); MF.toast(t(ui.erased)); };
    if (!d.open) d.showModal(); MF.dress(d);
  }

  /* ---------- hands: mouse, keys, gamepad ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest('button,a'); if (!b) return; const d = b.dataset;
    if ('config' in d) config(); else if ('enter' in d) $$('.mf-fan a')[fan.index].click(); else if ('print' in d) print();
    else if (d.lang) { if (d.lang !== save.lang) { save.lang = d.lang; keep(); const open = $('#config').open; reload(); if (open) config(); } }
    else if ('copy' in d) (navigator.clipboard ? navigator.clipboard.writeText(me.mail) : Promise.reject()).then(() => MF.toast(t(ui.copied)), () => MF.toast(me.mail, { ms: 9000 }));
  });
  for (const k of ['pointerdown', 'keydown']) addEventListener(k, () => SND.wake(), { capture: true });
  addEventListener('keydown', e => {
    if ($('#config').open || e.ctrlKey || e.metaKey || e.altKey || !here) return; const a = document.activeElement, idle = !a || a === document.body || !here.contains(a), k = e.key;
    if (k === 'Escape') { if (here.id !== 's-title') { e.preventDefault(); goBack(); } }
    else if (k === 'm' || k === 'M') { save.music = !save.music; keep(); SND.set('music', save.music); MF.toast(`${t(ui.music)}: ${save.music ? 'on' : 'off'}`, { ms: 1400 }); }
    else if (k === 'c' && here.id === 's-menu') config(); else if (k === 'r' && here.id === 's-menu') go('#resume');
    else if (k === 'n' && here.id === 's-quest') $('.d-cap .mf-key', here)?.click(); else if (k === 'ArrowRight' && here.id === 's-quest' && !a?.closest?.('[role=tablist]')) $('[data-next]', here).click();
    else if (idle && !busy && (k === 'Enter' || /^Arrow/.test(k)) && here.id !== 's-resume') { const f = aimFocus(here); if (!f) return; e.preventDefault(); f.focus({ preventScroll: true }); if (k === 'Enter') f.click(); }
  });
  let pads = 0, held = {}; const PAD = { 12: 'ArrowUp', 13: 'ArrowDown', 14: 'ArrowLeft', 15: 'ArrowRight', 0: 'Enter', 1: 'Escape' };
  const poll = () => {
    if (!pads) return; const p = [...navigator.getGamepads()].find(Boolean); if (p) for (const [i, k] of Object.entries(PAD)) { const ax = { 12: p.axes[1] < -.6, 13: p.axes[1] > .6, 14: p.axes[0] < -.6, 15: p.axes[0] > .6 }[i], down = p.buttons[i]?.pressed || ax; if (down && !held[i]) { const a = document.activeElement || document.body, ev = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }); a.dispatchEvent(ev); if (k === 'Enter' && !ev.defaultPrevented && a !== document.body && $('.aim', here)?.hidden !== false) a.click(); } held[i] = down; } requestAnimationFrame(poll);
  };
  addEventListener('gamepadconnected', () => { if (!pads++) poll(); }); addEventListener('gamepaddisconnected', () => { pads = Math.max(0, pads - 1); });
  addEventListener('hashchange', () => { SND.wake(); route(); });

  /* ---------- start: fonts and the pictures of the first screen, then the curtain ---------- */
  async function boot() {
    const el = $('#boot'); $('#plain').remove(); SND.set('fx', save.fx); SND.set('music', save.music); mount(); const [id] = parse();
    const need = [document.fonts.load('40px "MF Display"', 'Kế'), document.fonts.load('16px "Noto Serif"', 'Kế'), ...$$('.pic', $('#s-' + id)).map(p => ART.fetchPic(p.dataset.src))]; let n = 0;
    const step = () => { el.style.setProperty('--p', ++n / need.length); el.setAttribute('aria-valuenow', Math.round(100 * n / need.length)); }; need.forEach(p => p.then(step, step));
    await Promise.race([Promise.allSettled(need), new Promise(f => setTimeout(f, 8000))]); await route(); fan.relay();
    el.classList.add('is-gone'); setTimeout(() => el.remove(), 500); root.classList.add('is-open');
    fetch(DATA.liveURL).then(r => (r.ok ? r.json() : Promise.reject())).then(d => { if (d.days && d.today) { live = d; calendar(); ledger(); } }).catch(() => { /* offline: the snapshot stays */ });
    // the other screens fetch their pictures quietly, one screen after another
    (window.requestIdleCallback || setTimeout)(async () => { for (const s of $$('.mf-screen')) await ART.load(s); for (const q of quests) for (const f of q.img) await ART.fetchPic('img/' + f).catch(() => {}); for (const f of DATA.foes) { ART.foe(f.id, ''); await new Promise(r => setTimeout(r, 60)); } });
  }
  boot();
})();
