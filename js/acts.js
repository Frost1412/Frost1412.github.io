/* The scenes. html(t) writes them, plays(t) gives the ones that need more than data-t a hand of their own. */
const ACTS = (() => {
  const { film: F, quests, side, classes, virtues, me, ui, menu } = DATA, { T, show, letters, words, k, mix, ease, sway, clamp } = FILM, pic = ART.pic, TAU = Math.PI * 2;
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], out = u => (/^http/.test(u) ? ' target="_blank" rel="noopener"' : ''), quest = id => quests.find(q => q.id === id), word = id => menu.find(m => m.id === id);
  const hue = h => `--mf-accent:${h};--mf-on:${MF.on(h)}`;
  const HUE = { rinascita: '#F4224A', codex: '#19B5A5', finance: '#4FBF6B', vox: '#BB66D1', masterpets: '#3E8BFF', maestro: '#E3A900' }, CLASS = ['#F0479F', '#8F7BFF', '#FF8A1F'];
  /* eight emotions: height, speed, roughness, colour */
  const MOOD = [[.42, 1.1, .1, '#9FB7B7'], [.26, .6, .04, '#6DC3C3'], [.72, 2.1, .2, '#F2B70C'], [.34, .45, .12, '#5B7FE0'], [1, 2.9, .6, '#F4224A'], [.6, 3.6, .55, '#BB66D1'], [.52, 1.5, .85, '#7BA843'], [.9, 4.4, .35, '#FB7A1F']];

  /* the pets of Masterpets: picture, place around the easel, width (all in % of the view height), lean */
  const PETS = [['dragon', -37, -17, 25, -5], ['duck', -36, 17, 21, -6], ['sun', 35, -23, 21, 8], ['ghost', 40, 3, 20, -4], ['blob', -17, 29, 17, 5], ['pup', 26, 27, 24, 3]];
  const act = (id, chap, len, rest, color, tones, html) => `<section class="act" data-id="${id}" data-chap="${chap}" data-rest="${rest}" data-tones="${tones}" id="s-${id}" style="--len:${len};${hue(color)}"><div class="pin">${html}</div></section>`;
  const btns = (q, t, w) => `<p class="btns" ${T(w, 'y5 o0', 'o0')}>${q.links.map(([n, u], i) => `<a class="mf-btn${i ? '' : ' is-hot'}" data-mf="tag" href="${u}"${out(u)}>${t(n)}</a>`).join('')}</p>`;
  const tale = (q, t, n, cls = '') => { const f = F.tale[q.id]; return `<div class="tale ${cls}"><p class="no" ${T('.1 .22 .84 .92', 'x-6 o0', 'x-6 o0')}><b>${n}</b>${t(q.kind)}</p><h3>${letters(q.name.replace('__', ' '), [.1, .24, .84, .94], { step: .007, from: 'y14 r12 o0', to: 'y-12 o0' })}</h3><p class="one" ${T('.2 .32 .85 .93', 'y6 o0', 'y-5 o0')}>${t(f.one)}</p><p class="say" ${T('.26 .4 .85 .93', 'y7 o0', 'y-4 o0')}>${t(f.text)}</p>${btns(q, t, '.34 .46 .85 .93')}</div>`; };
  const ring = (cls, opt) => `<i class="mf-ring ${cls}" data-mf="ring" data-mf-opt='${opt}' aria-hidden="true"></i>`;

  /* the tower on the lake, one stroke after another */
  const TOWER = `<svg class="tower" viewBox="0 0 400 420" aria-hidden="true"><g class="t-fill"><path fill="#7A1A1C" d="M64 262H336V372H64Z"/><path fill="#A32A22" d="M64 262H262V372H64Z"/><path fill="#7A1A1C" d="M92 172H308V262H92Z"/><path fill="#B9352A" d="M92 172H246V262H92Z"/><path fill="#8A2020" d="M134 98H266V172H134Z"/><path fill="#CB4632" d="M134 98H226V172H134Z"/><path fill="#1B2F33" d="M50 248H350L336 266H64ZM78 158H322L308 176H92ZM112 104C132 100 140 92 146 78C176 72 192 60 200 28C208 60 224 72 254 78C260 92 268 100 288 104Z"/><path class="t-lamp" fill="#FFC23A" d="M96 372V318A24 24 0 0 1 144 318V372ZM176 372V318A24 24 0 0 1 224 318V372ZM256 372V318A24 24 0 0 1 304 318V372ZM120 248V212A19 19 0 0 1 158 212V248ZM181 248V212A19 19 0 0 1 219 212V248ZM242 248V212A19 19 0 0 1 280 212V248ZM181 128A19 19 0 1 0 219 128A19 19 0 1 0 181 128"/><path fill="#0A2B2E" d="M20 372C110 352 290 352 380 372C390 384 380 398 348 400H52C20 398 10 384 20 372Z"/></g>${['M20 372C110 356 290 356 380 372M52 396H348', 'M64 360V262H336V360M64 262L50 248H350L336 262', 'M96 360V318A24 24 0 0 1 144 318V360M176 360V318A24 24 0 0 1 224 318V360M256 360V318A24 24 0 0 1 304 318V360', 'M92 248V172H308V248M92 172L78 158H322L308 172', 'M120 248V212A19 19 0 0 1 158 212V248M181 248V212A19 19 0 0 1 219 212V248M242 248V212A19 19 0 0 1 280 212V248', 'M134 158V98H266V158M181 128A19 19 0 1 0 219 128A19 19 0 1 0 181 128', 'M112 104C132 100 140 92 146 78H254C260 92 268 100 288 104M146 78C176 72 192 60 200 28C208 60 224 72 254 78'].map(d => `<path pathLength="1" d="${d}"/>`).join('')}</svg>`;

  function html(t) {
    const q = id => quest(id), isle = q('rinascita');
    return [
      act('title', 'title', 210, 0, '#F4224A', '#04100F #0D3638 #5E1420', `<canvas class="h-burst" aria-hidden="true"></canvas><i class="sun" ${T('0 0 .1 .95', '', 's5.5 o0', 10)}></i><div class="h-ring" ${T('0 0 .1 .9', '', 's7 o0', 16)}>${AWAKE.dial}${ring('', '{"thick":15,"gaps":[[-64,13],[128,22]]}')}</div>
        <h1 class="h-name"><span class="l1">${letters('Kaiser', [0, 0, .08, .62], { step: 0, back: .035, to: (i) => `X${-90 - i * 30} y${i % 2 ? 12 : -16} r${i % 2 ? 24 : -20} o0`, cls: 'rise' })}</span><span class="l2">${letters('Kim', [0, 0, .14, .66], { step: 0, back: .04, to: i => `X${120 + i * 60} y${i % 2 ? -14 : 16} r${i % 2 ? -18 : 26} o0`, cls: 'rise late' })}</span></h1>
        <div class="h-me" ${T('0 0 .06 .9', '', 's1.7 y34 o0', -14)}>${AWAKE.echoes()}${pic('me-back', '', 'Kaiser Kim')}${AWAKE.self(t(F.press))}</div><canvas class="h-burst is-front" aria-hidden="true"></canvas>
        <div class="h-text" ${T('0 0 .04 .42', '', 'y-14 o0')}><p class="h-motto">Per aspera ad astra</p><p class="h-role is-day">${t(F.role)}</p><p class="h-role is-night">${t(F.awake)}</p><p class="btns"><a class="mf-btn is-hot" data-mf="tag" href="#journal">${t(F.begin)}</a><a class="mf-btn" data-mf="tag" href="#resume">${t(ui.sheet)}</a></p></div><p class="h-hint" ${T('0 0 .01 .16', '', 'o0')}>${t(F.hint)}<i></i></p>`),

      act('vow', 'journal', 230, .72, '#F2B70C', '#030B0D #0B2A33 #7A4A12', `<p class="vow">${words(t(F.vow), .1, .7)}</p>`),

      act('road', 'journal', 540, .28, '#F2B70C', '#04110F #11403F #9C6A1E', `<div class="strip"><div class="r-back" aria-hidden="true">${F.road.map((s, i) => `<b class="b${i}">${t(s.big)}</b>`).join('')}</div><div class="r-way"><svg viewBox="0 50 1000 40" preserveAspectRatio="none" aria-hidden="true"><path class="dim"/></svg></div><div class="r-way r-lit"><div><svg viewBox="0 50 1000 40" preserveAspectRatio="none" aria-hidden="true"><path class="lit"/></svg></div></div><i class="r-star" aria-hidden="true"></i>
        ${F.road.map((s, i) => `<article class="stop s${i}"><p class="s-at">${s.at}</p><h3>${t(s.big)}</h3><p class="one">${t(s.head)}</p><p class="say">${t(s.text)}</p></article>`).join('')}
        <div class="r-tower">${TOWER}</div><canvas class="r-wave" aria-hidden="true"></canvas><div class="r-lecce">${pic('lecce')}</div><div class="r-me">${ring('', '{"thick":14,"gaps":[[-30,14],[160,20]]}')}${pic('me-journey', '', 'Kaiser Kim')}</div></div>
        <p class="r-km" ${T('.06 .16 .9 .98', 'y10 o0', 'y10 o0')}><b class="mf-num">0</b><span>${t(F.km)}</span></p>`),

      act('quests', 'quests', 230, .5, '#F4224A', '#0B0608 #3A0E18 #C21B3B', `<div class="blades" style="--q:${quests.length}">${quests.map((x, i) => `<a href="#quest/${x.id}" style="--c:${HUE[x.id]};--n:${i}" aria-label="${x.name.replace('__', ' ')}" ${T(`${.02 + i * .045} ${.24 + i * .045} ${.7 + (quests.length - 1 - i) * .025} ${.9 + (quests.length - 1 - i) * .016}`, `y${i % 2 ? 130 : -130}`, `y${i % 2 ? -140 : 140}`)}><i><s class="b-in">${{ rinascita: () => pic('q-rinascita-2'), codex: () => pic('q-codex'), finance: () => pic('q-finance'), masterpets: () => pic('q-masterpets'), maestro: () => `<svg class="b-disc" viewBox="0 0 300 640" preserveAspectRatio="xMidYMid slice"><circle cx="260" cy="330" r="250" fill="#0B0905"/>${[236, 214, 192, 170, 148, 126].map(r => `<circle cx="260" cy="330" r="${r}" class="g"/>`).join('')}<circle cx="260" cy="330" r="84" fill="#F4224A"/><path d="M260 246a84 84 0 0 1 0 168z" fill="#F8F8F5"/><circle cx="260" cy="330" r="12" fill="#0B0905"/></svg>` }[x.id]?.() || `<svg class="b-vox" viewBox="0 0 872 1108" preserveAspectRatio="xMidYMid slice">${[1, .86, .72, .58, .44, .3].map((s, n) => `<path d="${AWAKE.shape}" transform="translate(${430 * (1 - s)} ${470 * (1 - s)}) scale(${s})" style="--i:${n}"/>`).join('')}</svg>`}</s></i><b class="mf-num">${i + 1}</b><span>${x.name.replace('__', ' ')}</span></a>`).join('')}</div>
        <h2 class="q-big">${letters(t(word('quests').word), [.16, .4, .7, .88], { step: .018, from: 's3.4 o0', to: i => `y${i % 2 ? 40 : -40} o0` })}</h2><p class="q-sub" ${T('.4 .52 .7 .8', 'y6 o0', 'o0')}>${t(F.five)}</p>`),

      act('rinascita', 'quests', 480, .12, HUE.rinascita, '#04100F #0D3436 #1E6A66', `<div class="isle"><canvas class="world" tabindex="0" role="button" aria-label="${t(ui.demoWorld)}"></canvas>${isle.img.map((f, i) => `<div class="cut c${i + 1}"><i></i>${pic(f.slice(0, -5))}</div>`).join('')}</div><i class="shade" ${T('.04 .16 .93 .99', 'o0', 'o0')}></i>
        <p class="i-count" ${T('.1 .18 .36 .44', 'y-10 o0', 'y-12 o0')} aria-hidden="true"><b class="mf-num"></b><span>${t(ui.settled)}</span></p>
        <div class="i-text"><p class="no" ${T('.08 .16 .92 .98', 'x-6 o0', 'o0')}><b>I</b>${t(isle.kind)}</p><h3>${letters(isle.name, [.08, .2, .92, .97], { step: .006, from: 'y16 r10 o0', to: 'y-10 o0', back: .002 })}</h3>
          <div class="i-lines">${F.isle.map((l, i) => { const w = [[.13, .22, .25, .3], [.29, .4, .46, .51], [.52, .62, .68, .73], [.74, .83, .92, .98]][i]; return `<p>${words(t(l), w[0], w[1], `${w[2]} ${w[3]}`, 'o0 y-6', 'o0 y4')}</p>`; }).join('')}</div>${btns(isle, t, '.2 .28 .92 .98')}</div>
        <p class="i-foot" ${T('.16 .22 .36 .42', 'y8 o0', 'o0')}><span>${t(ui.demoWorld)}</span><button class="mf-key" data-mf="tag">${t(ui.newWorld)}</button></p>`),

      act('codex', 'quests', 330, .62, HUE.codex, '#03100F #0A3B3A #128A7E', `<div class="desk"><div class="d-book">${pic('q-codex', '', 'Codex Regia')}</div></div><div class="files" aria-hidden="true">${['PDF', 'DOCX', 'PPTX', 'XLSX', 'LaTeX', 'PNG', 'PDF', 'Markdown', 'PPTX', 'PDF'].map(x => `<i class="file"><b>${x}</b></i>`).join('')}${Array.from({ length: 9 }, (_, i) => `<i class="ask"><b>?</b><u></u><u></u><u></u></i>`).join('')}</div>
        <p class="tally t-codex" ${T('.5 .62 .84 .92', 's.5 o0', 'y-10 o0')}><b class="mf-num">50</b><span>${t(F.tale.codex.num)}</span></p>${tale(q('codex'), t, 'II')}`),

      act('finance', 'quests', 320, .6, HUE.finance, '#050D08 #123A22 #3E8F4B', `<p class="ghost" aria-hidden="true" ${T('.02 .3 .8 .96', 'X30 o0', 'X-40 o0')}>Sổ Ký Sự</p><div class="phones">${q('finance').img.map((f, i) => `<div class="phone p${i}">${pic(f.slice(0, -5))}</div>`).join('')}</div>
        <p class="tally t-fin" ${T('.3 .42 .84 .92', 'x8 o0', 'y-10 o0')}><b class="mf-num">42,15 €</b><span>${t(F.tale.finance.num)}</span></p><p class="relay" ${T('.46 .56 .84 .92', 'y8 o0', 'o0')}><span>iPhone</span><i></i><span>Google Sheet</span><i></i><span>Sổ Ký Sự</span></p>${tale(q('finance'), t, 'III')}`),

      act('vox', 'quests', 420, .3, HUE.vox, '#0A0610 #2C1440 #7E3C98', `<svg class="v-sil" viewBox="0 0 872 1108" aria-hidden="true"><path d="${AWAKE.shape}"/><path class="rim" d="${AWAKE.shape}"/></svg><canvas class="wave" aria-hidden="true"></canvas><p class="moodword" aria-hidden="true">${ui.emotions.map(e => `<b>${t(e)}</b>`).join('')}</p>${tale(q('vox'), t, 'IV', 'is-low')}
        <div class="moods" role="group" ${T('.12 .22 .86 .94', 'y8 o0', 'y6 o0')}>${ui.emotions.map((e, n) => `<button data-mood="${n}" aria-pressed="false">${t(e)}</button>`).join('')}<small>${t(F.tale.vox.num)}</small></div>`),

      act('masterpets', 'quests', 500, .56, HUE.masterpets, '#050A18 #14285C #2C6BD6', `<div class="mp-stage"><div class="mp-giant">${pic('mp-giant')}</div><div class="mp-easel"><div>${pic('mp-broken')}</div><div class="mp-good">${pic('mp-mended')}</div><svg class="mp-seam" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${[1, 2, 3].map(n => `<polyline class="g${n}"/>`).join('')}</svg><i class="mp-tip"></i></div>${PETS.map(([n, , , w]) => `<div class="mp-pet" style="width:${w}%">${pic('mp-' + n)}</div>`).join('')}</div>
        <ul class="mp-nums" ${T('.14 .22 .85 .93', 'y8 o0', 'y6 o0')}>${F.tale.masterpets.num.map(([n, w]) => `<li><b class="mf-num">${n}</b><span>${t(w)}</span></li>`).join('')}</ul>${tale(q('masterpets'), t, 'V')}`),

      act('maestro', 'quests', 330, .55, HUE.maestro, '#0E0A02 #3D2A06 #B27A08', `<div class="deck" ${T('.02 .26 .84 .98', 's.2 r-120 o0', 's3 o0')}><canvas class="eq" aria-hidden="true"></canvas><div class="disc"><i></i></div><svg class="arm" viewBox="0 0 200 420" aria-hidden="true"><circle cx="150" cy="50" r="34"/><circle class="c" cx="150" cy="50" r="14"/><path d="M150 50L138 250L62 372"/><path class="h" d="M74 352L38 408L62 420L92 366Z"/></svg><p class="air"><i></i>${t(F.tale.maestro.num)}</p></div><div class="m-shot" ${T('.34 .5 .82 .92', 'x40 r14 o0', 'x30 r8 o0', 12)}>${pic('q-maestro', '', 'MaestroPulse')}</div>${tale(q('maestro'), t, 'VI')}`),

      act('side', 'quests', 260, .5, '#F4224A', '#06080B #1B2A3A #7D1E34', `<header class="ln-head"><h3>${letters(t(F.lanes), [.06, .2, .84, .94], { step: .007, from: 'y12 o0', to: 'o0 y-8', back: .003 })}</h3><p ${T('.16 .26 .84 .92', 'o0 y4', 'o0')}>${t(F.lanesText)}</p></header>
        <ul class="lanes">${side.map(([n, l, d, u], i) => `<li ${T(`${.12 + i * .05} ${.3 + i * .05} ${.8 + i * .015} ${.93 + i * .015}`, `x${i % 2 ? 110 : -110} o0`, `x${i % 2 ? -90 : 90} o0`)}><a href="${u}"${out(u)}><b>${n}</b><span>${t(d)}</span><small>${l}</small></a></li>`).join('')}</ul>`),

      act('archetypes', 'archetypes', 480, .14, CLASS[0], '#0B0611 #33123A #A3286F', `<div class="hero-word" aria-hidden="true">${classes.map((c, i) => { const w = [[.05, .15, .24, .31], [.29, .38, .47, .54], [.52, .61, .69, .76]][i]; return `<p>${letters(t(c.name), w, { step: .006, back: .004, from: 'y60 s1.3 o0', to: 'y-50 o0' })}</p>`; }).join('')}</div>
        <svg class="star5" viewBox="-300 -300 600 600" aria-hidden="true"><g class="web">${[1, .8, .6, .4, .2].map(r => `<polygon points="${virtues.map((_, i) => [Math.sin(i * TAU / 5) * 250 * r, -Math.cos(i * TAU / 5) * 250 * r].map(n => n.toFixed(1)).join()).join(' ')}"/>`).join('')}</g><polygon class="val"/></svg>
        <div class="orbit"></div><div class="a-me" ${T('.02 .14 .9 .99', 'y70 o0', 'y40 s1.2 o0', -8)}><i class="a-echo e1"></i><i class="a-echo e2"></i>${pic('me-stand', '', 'Kaiser Kim')}</div>
        ${virtues.map((v, i) => `<p class="virtue v${i}" ${T(`${.78 + i * .016} ${.86 + i * .016} .93 .99`, 's.4 o0', 'o0')}><b class="mf-num">${v[2]}</b><span>${t(v[0])}<small>${v[1]}</small></span></p>`).join('')}
        <div class="a-text">${classes.map((c, i) => { const w = ['.08 .16 .25 .3', '.32 .4 .48 .53', '.55 .62 .7 .75'][i]; return `<article style="--mf-accent:${CLASS[i]}"><p class="no" ${T(w, 'x-6 o0', 'o0')}>${t(c.role)}</p><h3 ${T(w, 'y8 o0', 'y-6 o0')}>${t(c.name)}</h3><p class="one" ${T(w, 'y12 o0', 'y-5 o0')}>${t(F.hearts[i])}</p></article>`; }).join('')}<article><h3 ${T('.78 .86 .93 .98', 'y8 o0', 'o0')}>${t(F.five5)}</h3></article></div>
        <ul class="mf-sr">${classes.map(c => `<li>${t(c.name)}: ${c.skills.map(s => s[0]).join(', ')}</li>`).join('')}</ul>`),

      act('trial', 'trial', 190, .52, '#FB5500', '#0C0303 #4A0E0C #C23A08', `<div class="mf-screen" id="s-fight" ${T('.02 .3 .84 .99', 's1.25 o0', 's.86 o0')}>${TRIAL.html(t)}</div>`),

      act('bonds', 'bonds', 260, .62, '#37C98B', '#030E0C #0C3B36 #1D8A66', `<div class="b-face" ${T('.02 .3 .9 .99', 'x-40 o0', 'x-20 o0', -12)}>${ring('', '{"thick":15,"gaps":[[-120,16],[40,20]]}')}${pic('portrait', '', 'Kaiser Kim')}</div>
        <div class="b-text"><h2>${words(t(F.last), .12, .36, '.9 .98')}</h2><p class="say" ${T('.36 .46 .9 .97', 'y5 o0', 'o0')}>${t(F.lastText)}</p><ul class="ways">${me.links.map((l, i) => `<li ${T(`${.42 + i * .05} ${.56 + i * .05} .9 .98`, 'x36 o0', 'x12 o0')}><a href="${l.url}"${out(l.url)}><b>${l.name[0]}</b><span>${l.show}</span></a></li>`).join('')}</ul><p class="btns" ${T('.66 .76 .9 .97', 'y5 o0', 'o0')}><button class="mf-btn is-hot" data-mf="tag" data-copy>${t(ui.copy)}</button></p></div>`),

      act('end', 'bonds', 190, .9, '#F2B70C', '#020505 #0A1B1E #6B4A10', `<h2 class="e-fin" lang="la">${letters('Finis coronat opus', [.3, .56, 2, 3], { step: .012, from: 'y24 r16 o0' })}</h2><p class="e-text" ${T('.62 .76', 'y5 o0')}>${t(ui.endText)}</p><p class="btns" ${T('.7 .82', 'y5 o0')}><a class="mf-btn is-hot" data-mf="tag" href="#title">${t(ui.endBack)}</a><a class="mf-btn" data-mf="tag" href="#resume">${t(ui.sheet)}</a></p><p class="e-credit" ${T('.76 .88', 'o0')}>${t(ui.credit)}</p>`),
    ].join('');
  }

  /* ---------- hands ---------- */
  const fit = c => { const w = c.clientWidth, h = c.clientHeight, d = Math.min(1.5, devicePixelRatio || 1); c.width = w * d; c.height = h * d; const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return [g, w, h]; };
  /* brush bars, as if a voice crossed the screen from left to right */
  function wave(g, w, h, t, [amp, f, rough], color, n, voice) {
    g.clearRect(0, 0, w, h); const gap = w / n, bw = Math.max(2, gap * .52);
    for (let i = 0; i < n; i++) { const u = i / n, env = voice ? Math.min(1, u * 5) ** .8 * (1 - u) ** .3 * Math.min(1, (1 - u) * 9) * (.6 + .4 * u) : Math.sin(u * Math.PI) ** .7, a = Math.abs(Math.sin(i * .21 * (1 + f * .16) + (voice ? t : -t) * f) * .55 + Math.sin(i * .067 - t * f * .6) * .45), r = Math.abs(MF.noise(i * .8, t * (1.5 + f), 5)) * 2, v = Math.max(.012, amp * env * mix(a, r, rough)) * h * .48, x = i * gap + gap / 2; g.fillStyle = i % 7 === 3 ? '#F8F8F5' : color; g.beginPath(); g.moveTo(x - bw / 2, h / 2 - v); g.lineTo(x + bw * .4, h / 2 - v * 1.05); g.lineTo(x + bw / 2, h / 2 + v * .94); g.lineTo(x - bw * .4, h / 2 + v); g.fill(); }
  }
  const lerpMood = (a, b, u) => [0, 1, 2].map(i => mix(MOOD[a][i], MOOD[b][i], u)), blend = (a, b, u) => SKY.rgb(a).map((v, i) => mix(v, SKY.rgb(b)[i], u)), css = c => `rgb(${c.map(v => v * 255 | 0)})`;
  const slant = (x, lean = 20) => `polygon(${x}% 0,130% 0,130% 100%,${x - lean}% 100%)`;

  const plays = (t, api) => ({
    title(pin) {
      const [a, b] = $$('.h-burst', pin), sun = $('.sun', pin), burst = BURST.make(a, b), root = document.documentElement; let born = null, kick = 0, shaken = false; const egg = AWAKE.make(pin, () => { born = null; });
      pin.addEventListener('click', e => { if (e.target.closest('a,button')) return; if (e.target === egg.press) kick = egg.hit(e.clientX, e.clientY); else { kick = 1; SND.play('hit'); } });
      egg.press.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); kick = egg.hit(...egg.middle()); } });
      return {
        size(w, h) { burst.size(w, h, sun.offsetLeft + sun.offsetWidth / 2, sun.offsetTop + sun.offsetHeight / 2, sun.offsetWidth / 2); }, leave() { born = null; egg.calm(); },
        frame(p, time, dt, { still }) {
          if (!root.classList.contains('is-open')) return; born ??= time; const age = time - born; kick *= Math.exp(-dt * 3.4); burst.frame(still ? 9 : age, p, time, kick, still, AWAKE.on); egg.frame(dt);
          const jolt = still ? 0 : Math.max(0, 1 - age / .55) ** 2 * 15 + kick * kick * 6; if (jolt > .2) { pin.style.transform = `translate(${((Math.random() - .5) * 2 * jolt).toFixed(1)}px,${((Math.random() - .5) * 2 * jolt).toFixed(1)}px)`; shaken = true; } else if (shaken) { pin.style.transform = ''; shaken = false; }
        },
      };
    },
    road(pin) {
      const strip = $('.strip', pin), lit = $('.r-way .lit', pin), box = $('.r-lit', pin), dim = $('.r-way .dim', pin), star = $('.r-star', pin), num = $('.r-km b', pin), back = $$('.r-back b', pin), stops = $$('.stop', pin), lines = $$('.tower > path', pin), cv = $('.r-wave', pin), fill = $('.t-fill', pin), me = $('.r-me', pin), stone = $('.r-lecce', pin); let W, H, S, wv, way;
      const Y = u => 72 + 8 * Math.sin(u * 7.2 + .5) * (1 - .55 * u) + 3 * Math.sin(u * 17), d = 'M' + Array.from({ length: 161 }, (_, i) => `${(i / 160 * 1000).toFixed(1)} ${Y(i / 160).toFixed(2)}`).join('L'); lit.setAttribute('d', d); dim.setAttribute('d', d);
      const rad = v => v * Math.PI / 180, KM = 12742 * Math.asin(Math.sqrt(Math.sin(rad(40.35 - 21.03) / 2) ** 2 + Math.cos(rad(21.03)) * Math.cos(rad(40.35)) * Math.sin(rad(18.17 - 105.85) / 2) ** 2));
      return {
        size(w, h) {
          W = w; H = h; S = strip.offsetWidth; wv = fit(cv); const [a, b] = stops.map(s => s.offsetLeft - W * .13), at = W * .56;
          way = [[0, S * .02], [.2, a + at], [.35, a + at + W * .08], [.47, b + at], [.62, b + at + W * .08], [.8, S - W + at], [.95, S * .985]];      // [progress, place]: the camera lingers at every stop
        },
        frame(p, time, dt, { still }) {
          const n = Math.max(1, way.findIndex(q => q[0] >= Math.min(p, .95))), [p0, x0] = way[n - 1], [p1, x1] = way[n], v = k(p, p0, p1), x = mix(x0, x1, n % 2 && n < 6 ? sway(v) : v), u = x / S, pan = Math.max(0, Math.min(S - W, x - W * .56)), fade = 1 - k(p, .95, 1); show(strip, Math.min(fade, k(p, 0, .08)).toFixed(3));
          strip.style.transform = `translate3d(${-pan.toFixed(1)}px,0,0)`; box.style.transform = `translate3d(${(x - S).toFixed(1)}px,0,0)`; box.firstElementChild.style.transform = `translate3d(${(S - x).toFixed(1)}px,0,0)`; star.style.transform = `translate3d(${x.toFixed(1)}px,${(Y(u) * H / 100).toFixed(1)}px,0) rotate(${still ? 0 : (time * 60 % 360).toFixed(1)}deg)`;
          back.forEach((b, i) => { b.style.transform = `translate3d(${((pan - b.offsetLeft) * .24).toFixed(1)}px,0,0)`; }); num.textContent = Math.round(KM * clamp((u - .12) / .72)).toLocaleString('en-US').replace(',', api.vi ? '.' : ',');
          stops.forEach(s => { const v = ease(clamp((x - s.offsetLeft + W * .1) / (W * .3))); show(s, v.toFixed(3)); s.style.transform = `translate3d(0,${((1 - v) * 9 * H / 100).toFixed(1)}px,0)`; });
          lines.forEach((l, i) => { l.style.strokeDashoffset = (1 - sway(k(p, .02 + i * .022, .11 + i * .022))).toFixed(3); }); const wet = sway(k(p, .1, .3)); fill.style.clipPath = `inset(${((1 - wet) * 100).toFixed(1)}% -5% 0 -5%)`; PAINT.more.road = { pan, S }; const on = clamp((x - cv.offsetLeft + W * .34) / (W * .26)); if (x > cv.offsetLeft - W * .4 && pan < cv.offsetLeft + cv.offsetWidth) wave(wv[0], wv[1], wv[2], still ? 1 : time, [on * .9, 1.6, .25], '#F2B70C', 54);
          const m = ease(k(p, .64, .82)); me.style.transform = `translate3d(${((1 - m) * 40).toFixed(1)}vh,0,0)`; show(me, m.toFixed(3)); const s = ease(k(p, .6, .78)); stone.style.transform = `translate3d(0,${((1 - s) * 50).toFixed(1)}vh,0)`;
        },
      };
    },
    rinascita(pin) {
      const box = $('.isle', pin), cv = $('canvas', pin), num = $('.i-count b', pin), c1 = $('.c1', pin), c2 = $('.c2', pin), im = $$('.cut .pic', pin), world = ART.world(cv, n => { num.textContent = n; });
      cv.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cv.click(); } }; $('.mf-key', pin).onclick = () => { SND.play('pick'); world.next(); };
      return { frame(p) {
        const a = sway(k(p, .01, .13)), z = sway(k(p, .94, 1)); box.style.clipPath = `circle(${(a * 82 * (1 - z)).toFixed(2)}% at 62% 48%)`; cv.style.transform = `translate(-50%,-50%) scale(${mix(1.5, 1.04, k(p, 0, .4)).toFixed(4)})`; world.reach(k(p, .1, .36));
        const u = sway(k(p, .38, .52)), v = sway(k(p, .64, .78)); for (const [e, w, i] of [[c1, u, 0], [c2, v, 1]]) { e.style.visibility = w ? '' : 'hidden'; const X = 124 - w * 128; e.firstElementChild.style.clipPath = slant(X - 1.2); im[i].style.clipPath = slant(X); } im[0].style.transform = `scale(${mix(1.28, 1.02, k(p, .36, .72)).toFixed(4)})`; im[1].style.transform = `scale(${mix(1.02, 1.24, k(p, .62, 1)).toFixed(4)})`;
      } };
    },
    codex(pin) {
      const book = $('.d-book', pin), files = $$('.file', pin), asks = $$('.ask', pin), num = $('.tally b', pin), r = MF.rng(12), A = files.map((_, i) => [i / files.length * TAU + r() * .5, .75 + r() * .35, r() * 60 - 30]); let W, H, up;
      return { size(w, h) { W = w; H = h; up = w < h; }, frame(p, time, dt, { mx, my, still }) {
        const a = ease(k(p, 0, .3)), z = FILM.sink(k(p, .86, 1)), hit = Math.sin(k(p, .4, .56) * Math.PI), f = still ? 0 : Math.sin(time * .8);
        book.style.transform = `translate3d(0,${((1 - a) * 60 - z * 70 + f * .7).toFixed(2)}vh,0) rotateX(${(mix(68, 14, a) - my * 5).toFixed(2)}deg) rotateY(${(mix(-26, -13, a) + mx * 7).toFixed(2)}deg) rotateZ(${mix(-14, 3, a).toFixed(2)}deg) scale(${(1 + hit * .05).toFixed(4)})`; show(book, (a * (1 - z)).toFixed(3));
        const cx = up ? 0 : W * .16, cy = up ? -H * .17 : -H * .05, R = Math.max(W, H) * .62;
        files.forEach((e, i) => { const s = k(p, .06 + i * .028, .3 + i * .028), q = sway(s), g = A[i][0] + q * 2.6, d = R * A[i][1] * (1 - q); show(e, s <= 0 || s >= 1 ? 0 : Math.min(1, s * 5, (1 - s) * 6).toFixed(3)); e.style.transform = `translate3d(${(cx + Math.cos(g) * d).toFixed(1)}px,${(cy + Math.sin(g) * d * .7).toFixed(1)}px,0) rotate(${(A[i][2] + q * 200).toFixed(1)}deg) scale(${mix(1.25, .12, q).toFixed(3)})`; });
        asks.forEach((e, i) => { const s = ease(k(p, .48 + i * .012, .64 + i * .012)), g = mix(up ? -2.95 : -2.55, up ? -.2 : -.45, i / 8), d = s * (up ? W * .42 : H * .47); show(e, (s * (1 - k(p, .82, .9))).toFixed(3)); e.style.transform = `translate3d(${(cx + Math.cos(g) * d * (up ? 1 : 1.32)).toFixed(1)}px,${(cy + Math.sin(g) * d * (up ? .62 : .72) + (still ? 0 : Math.sin(time * 1.4 + i) * 6)).toFixed(1)}px,0) rotate(${((g + Math.PI / 2) * 16 * s).toFixed(1)}deg) scale(${mix(.1, 1, s).toFixed(3)})`; });
        num.textContent = Math.max(1, Math.round(50 * sway(k(p, .5, .7))));
      } };
    },
    finance(pin) {
      const P = $$('.phone', pin), num = $('.t-fin b', pin); let up; return { size(w, h) { up = w < h; }, frame(p, time, dt, { mx, my, still }) {
        const a = ease(k(p, .02, .24)), o = sway(k(p, .2, .44)), z = FILM.sink(k(p, .85, 1));
        P.forEach((e, i) => { const s = i - 1, f = still ? 0 : Math.sin(time * .9 + i * 1.7); show(e, (a * (1 - z)).toFixed(3)); e.style.transform = `translate3d(${(s * o * (up ? 21 : 33)).toFixed(2)}vh,${((1 - a) * 90 + Math.abs(s) * o * 4 + f * 1.1 - z * (60 + i * 25)).toFixed(2)}vh,${(-Math.abs(s) * 60).toFixed(0)}px) rotateY(${(mix(s * 4, s * -16, o) + mx * 9).toFixed(2)}deg) rotateX(${(-my * 6).toFixed(2)}deg) rotateZ(${mix(s * 5 - 6, s * 5, o).toFixed(2)}deg)`; });
        num.textContent = (42.15 * sway(k(p, .32, .56))).toFixed(2).replace('.', ',') + ' €';
      } };
    },
    vox(pin) {
      const cv = $('.wave', pin), rim = $('.v-sil .rim', pin), W8 = $$('.moodword b', pin), B = $$('[data-mood]', pin), A0 = .12, A1 = .88; let wv, was = -1; B.forEach((b, i) => { b.onclick = () => api.to('vox', A0 + (i + .5) / 8 * (A1 - A0)); });
      return { size() { wv = fit(cv); }, frame(p, time, dt, { still }) {
        const v = clamp((p - A0) / (A1 - A0)) * 8, i = Math.min(7, v | 0), u = i < 7 ? sway(k(v - i, .68, 1)) : 0, m = lerpMood(i, Math.min(7, i + 1), u), c = blend(MOOD[i][3], MOOD[Math.min(7, i + 1)][3], u), life = ease(k(p, .02, .14)) * (1 - k(p, .9, 1)); m[0] *= life; wave(wv[0], wv[1], wv[2], still ? 1 : time, m, css(c), wv[1] < 600 ? 40 : 96, true); rim.style.stroke = css(c); rim.parentElement.style.opacity = (life * (1 - k(p, .9, 1))).toFixed(3); PAINT.more.vox = { color: MOOD[u > .5 ? i + 1 : i][3] };
        W8.forEach((e, n) => { const d = v - n, inn = n ? ease(k(d, -.14, .14)) : life, o = n < 7 ? k(d, .66, .86) : 0, x = inn * (1 - o) * life; show(e, x.toFixed(3)); e.style.transform = `translate(-50%,-50%) translateY(${((1 - inn) * 9 - o * 9).toFixed(2)}vh) scale(${mix(1.25, 1, inn).toFixed(3)}) skewX(${((1 - inn) * -14).toFixed(1)}deg)`; });
        const now = u > .5 ? i + 1 : i; if (now !== was) { was = now; B.forEach((b, n) => { b.setAttribute('aria-pressed', n === now); b.style.borderColor = ''; }); if (p > .1 && p < .9) api.tick(); } B[now].style.borderColor = css(c); return c;
      } };
    },
    /* the scroll is the brush: it mends the easel, the pets come running, and a giant gets up */
    masterpets(pin) {
      const ez = $('.mp-easel', pin), good = $('.mp-good', pin), seam = $('.mp-seam', pin), lines = $$('polyline', seam), tip = $('.mp-tip', pin), giant = $('.mp-giant', pin), P = $$('.mp-pet', pin), N = $$('.mp-nums b', pin), full = F.tale.masterpets.num.map(n => n[0]), hop = PETS.map(() => 0), M = PAINT.more.masterpets = { mend: 0, wake: 0 };
      const J = Array.from({ length: 11 }, (_, i) => [(i % 2 ? 4.2 : -4.2) * (.6 + Math.abs(Math.sin(i * 2.7)) * .7), i * 10]); let u = 1, jolt = false;
      P.forEach((e, i) => { e.onclick = () => { hop[i] = 1; SND.play('pick'); }; });
      return { size(w, h) { u = pin.querySelector('.mp-stage').offsetWidth / 100; }, leave() { pin.style.transform = ''; }, frame(p, time, dt, { mx, my, still }) {
        const a = ease(k(p, .01, .14)), m = k(p, .16, .4), joy = Math.sin(k(p, .4, .48) * Math.PI), go = FILM.sink(k(p, .6, .7)), g = ease(k(p, .66, .82)), z = FILM.sink(k(p, .88, .99)), f = still ? 0 : 1, grim = (1 - m) * f; M.mend = m; M.wake = g;
        const s = (.9 + .1 * a + joy * .07) * (1 - go * .55); show(ez, (a * (1 - go)).toFixed(3)); ez.style.transform = `translate3d(${(mx * 8).toFixed(1)}px,${(((1 - a) * 70 - joy * 9 + go * 46) * u + my * 5).toFixed(1)}px,0) rotate(${(Math.sin(time * 17) * .5 * grim * (Math.sin(time * 1.3) > .4 ? 1 : 0) + Math.sin(time * 2.2) * 1.6 * m * f + (1 - a) * -14).toFixed(2)}deg) scale(${(s + joy * .02).toFixed(4)},${s.toFixed(4)})`;
        const X = mix(-8, 108, sway(m)), pts = J.map(([o, y]) => [X + o, y]), on = m > .001 && m < .999; good.style.clipPath = m > .999 ? 'none' : `polygon(-5% 0,${pts.map(q => q[0].toFixed(2) + '% ' + q[1] + '%').join()},-5% 100%)`; good.style.visibility = m > .001 ? '' : 'hidden'; seam.style.visibility = tip.style.visibility = on ? '' : 'hidden';
        if (on) { const d = pts.map(q => q[0].toFixed(2) + ',' + q[1]).join(' '); lines.forEach(l => l.setAttribute('points', d)); const w = still ? .5 : time * 1.1 % 1, v = (w < .5 ? w * 2 : 2 - w * 2) * 9.99, i = v | 0; tip.style.left = mix(pts[i][0], pts[i + 1][0], v - i).toFixed(2) + '%'; tip.style.top = (8 + v * 8.4).toFixed(2) + '%'; tip.style.transform = `rotate(${(time * 90 % 360).toFixed(0)}deg) scale(${(.8 + .4 * Math.sin(time * 9)).toFixed(2)})`; }
        P.forEach((e, i) => { const [, x, y, , r] = PETS[i], c = k(p, .385 + i * .016, .5 + i * .016), b = c >= 1 ? 1 : 1 + 2.3 * (c - 1) ** 3 + 1.3 * (c - 1) ** 2, q = FILM.sink(k(p, .59 + i * .008, .69 + i * .008)), h = Math.abs(Math.sin(time * (2.1 + i * .23) + i * 1.9)) * 2.6 * f, l = (hop[i] *= Math.exp(-dt * 2.6)), up = Math.sin(Math.min(1, (1 - l) * 1.25) * Math.PI) * (l > .02 ? 15 : 0); show(e, (c > 0 ? Math.min(1, c * 4) * (1 - q) : 0).toFixed(3));
          e.style.transform = `translate(-50%,-50%) translate3d(${((x * b + x * q * 1.4) * u + mx * (10 + i * 3)).toFixed(1)}px,${((y * b - Math.sin(c * Math.PI) * 17 - h - up - q * 24) * u + my * (6 + i * 2)).toFixed(1)}px,0) rotate(${(r + (1 - b) * (i % 2 ? 200 : -200) + Math.sin(time * 2.4 + i) * 3 * f + q * (i % 2 ? 60 : -60) + l * 24).toFixed(1)}deg) scale(${Math.max(.05, b).toFixed(3)})`; });
        show(giant, (Math.min(1, g * 3) * (1 - z)).toFixed(3)); giant.style.transform = `translate(-50%,0) translate3d(${(mx * -9).toFixed(1)}px,${(((1 - g) * 74 + z * 60) * u - my * 5).toFixed(1)}px,0) scale(${(mix(.86, 1, g) + Math.sin(time * 1.7) * .006 * f).toFixed(4)})`;
        const q = f * Math.sin(k(p, .66, .8) * Math.PI); if (q > .05) { pin.style.transform = `translate(${(Math.sin(time * 61) * q * 3).toFixed(1)}px,${(Math.sin(time * 47) * q * 4).toFixed(1)}px)`; jolt = true; } else if (jolt) { pin.style.transform = ''; jolt = false; }
        [[.18, .4], [.385, .56], [.47, .55], [.66, .8]].forEach(([x, y], i) => { const v = Math.round(full[i] * sway(k(p, x, y))); if (+N[i].textContent !== v) N[i].textContent = v; N[i].parentElement.style.opacity = v ? 1 : .34; });
      } };
    },
    maestro(pin) {
      const cv = $('.eq', pin), disc = $('.disc', pin); let e, a = 0; return { size() { e = fit(cv); }, frame(p, time, dt, { vel, still }) {
        const [g, w, h] = e, n = 120, R = w * .315; if (!still) a += dt * (70 + Math.abs(vel) * 9000); disc.style.transform = `translate(-50%,-50%) rotate(${(a % 360).toFixed(1)}deg)`; g.clearRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2); const beat = still ? .5 : Math.max(0, Math.sin(time * 5.4)) ** 6;
        for (let i = 0; i < n; i++) { const q = i / n * TAU, v = still ? .5 : Math.abs(MF.noise(Math.cos(q) * 2.4 + time * .9, Math.sin(q) * 2.4, 4)) * 1.5 + beat * .28, l = w * (.012 + .15 * Math.min(1, v)); g.save(); g.rotate(q + time * (still ? 0 : .12)); g.fillStyle = i % 5 ? '#E3A900' : '#F8F8F5'; g.fillRect(R + w * .012, -w * .0042, l, w * .0084); g.restore(); }
        g.lineWidth = w * .006; for (let i = 0; i < 5; i++) { const q0 = -Math.PI / 2 + i * TAU / 5, now = Math.floor((still ? 0 : time) / 1.6) % 5 === i; g.beginPath(); g.fillStyle = now ? '#F4224A' : '#F8F8F5'; g.arc(Math.cos(q0) * w * .485, Math.sin(q0) * w * .485, w * (now ? .017 : .009), 0, TAU); g.fill(); if (now && !still) { const s = time / 1.6 % 1; g.strokeStyle = '#F4224A'; g.beginPath(); g.arc(0, 0, w * .485, q0, q0 + s * TAU / 5); g.stroke(); } } g.restore();
      } };
    },
    archetypes(pin) {
      const orb = $('.orbit', pin), val = $('.star5 .val', pin), web = $('.star5', pin), sec = pin.parentElement; orb.innerHTML = classes.map((c, i) => c.skills.map(([n], j) => `<b data-c="${i}" data-j="${j}" data-n="${c.skills.length}">${n}</b>`).join('')).join(''); const L = $$('b', orb).map(e => ({ e, c: +e.dataset.c, a: e.dataset.j / e.dataset.n * TAU })); let W, H, up, was = -1;
      return { size(w, h) { W = w; H = h; up = w < h; }, frame(p, time, dt, { still, mx, my }) {
        const Z = [[.06, .16, .26, .33], [.31, .4, .49, .56], [.54, .63, .71, .78]], now = p < .32 ? 0 : p < .54 ? 1 : 2; if (now !== was) { was = now; sec.style.setProperty('--mf-accent', CLASS[now]); }
        PAINT.more.archetypes = { mixOf: p < .43 ? [0, 1, k(p, .27, .37)] : [1, 2, k(p, .49, .59)] };
        for (const o of L) { const z = Z[o.c], i = ease(k(p, z[0], z[1])), q = FILM.sink(k(p, z[2], z[3])), v = i * (1 - q), g = o.a + (still ? 0 : time * .22) + p * 7, d = Math.sin(g), R = (up ? W * .36 : H * .62) * (mix(.2, 1, i) + q * .9), s = mix(.72, 1.16, (d + 1) / 2) * mix(.3, 1, i); show(o.e, (v * mix(.34, 1, (d + 1) / 2)).toFixed(3)); o.e.style.zIndex = d > 0 ? 3 : 1; o.e.style.transform = `translate(-50%,-50%) translate3d(${(Math.cos(g) * R).toFixed(1)}px,${(d * R * (up ? .62 : .3) + (mx * Math.cos(g) * 14)).toFixed(1)}px,0) rotate(${(-6 + my * 3).toFixed(1)}deg) scale(${s.toFixed(3)})`; }
        const v = ease(k(p, .75, .88)), o = 1 - k(p, .93, .99); show(web, (v * o).toFixed(3)); web.style.transform = `translate(-50%,-50%) rotate(${((1 - v) * -70).toFixed(1)}deg) scale(${mix(.5, 1, v).toFixed(3)})`; val.setAttribute('points', virtues.map((x, i) => { const r = 50 * x[2] * ease(k(p, .79 + i * .012, .9 + i * .008)), a = i * TAU / 5; return `${(Math.sin(a) * r).toFixed(1)},${(-Math.cos(a) * r).toFixed(1)}`; }).join(' '));
        return SKY.rgb(CLASS[now]).map(x => x * .72);
      } };
    },
    side(pin) { const L = $$('.lanes li', pin), ul = $('.lanes', pin); return { size() { PAINT.more.side = { rows: L.map(e => { const s = $('span', e); return [ul.offsetTop + e.offsetTop, e.offsetHeight, s.offsetLeft + s.offsetWidth]; }) }; } }; },
    trial: () => ({ leave: () => TRIAL.leave() }),
  });
  return { html, plays };
})();
