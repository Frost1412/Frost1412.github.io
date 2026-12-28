/* Every sound is synthesised here: no audio files. Nothing plays before the first key press or tap. */
const SND = (() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx, out, fxBus, musicBus, hall, noiseBuf, on = { fx: true, music: true }, mood = 'calm', timer = 0, nextBar = 0, bar = 0;
  const hz = n => 440 * 2 ** ((n - 69) / 12);

  function wire(c) {
    out = c.createDynamicsCompressor(); out.threshold.value = -16; out.connect(c.destination);
    fxBus = c.createGain(); fxBus.gain.value = .5; fxBus.connect(out);
    musicBus = c.createGain(); musicBus.gain.value = 0; musicBus.connect(out);
    const n = c.sampleRate * 2.6, ir = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
    hall = c.createConvolver(); hall.buffer = ir; const wet = c.createGain(); wet.gain.value = .5; hall.connect(wet); wet.connect(musicBus);
    noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function tone(t, f, len, o = {}) {
    const a = ctx.createOscillator(), g = ctx.createGain(); a.type = o.type || 'triangle'; a.frequency.setValueAtTime(f, t); if (o.to) a.frequency.exponentialRampToValueAtTime(o.to, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.vol || .2, t + (o.attack || .004)); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    a.connect(g); g.connect(o.bus || fxBus); a.start(t); a.stop(t + len + .05);
  }
  function hiss(t, len, o = {}) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; s.loop = true;
    f.type = o.type || 'bandpass'; f.Q.value = o.q || .8; f.frequency.setValueAtTime(o.from || 900, t); f.frequency.exponentialRampToValueAtTime(o.to || 3000, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.vol || .25, t + len * (o.peak || .25)); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    s.connect(f); f.connect(g); g.connect(o.bus || fxBus); s.start(t, Math.random() * .5); s.stop(t + len + .02);
  }
  const FX = {
    move: t => { hiss(t, .07, { from: 2400, to: 900, vol: .22 }); tone(t, 210, .07, { vol: .12, to: 150 }); },
    pick: t => { hiss(t, .2, { from: 600, to: 5200, vol: .4 }); tone(t, 147, .3, { vol: .3, to: 98 }); tone(t + .03, 587, .28, { vol: .1 }); tone(t + .07, 880, .3, { vol: .08 }); },
    back: t => { hiss(t, .18, { from: 4200, to: 500, vol: .3 }); tone(t, 330, .2, { vol: .12, to: 165 }); },
    talk: t => tone(t, 300 + Math.random() * 60, .035, { type: 'square', vol: .025 }),
    bond: t => [62, 69, 74, 78].forEach((n, i) => tone(t + i * .08, hz(n), .7, { vol: .13 })),
    hit: t => { hiss(t, .22, { type: 'lowpass', from: 5000, to: 200, vol: .8, peak: .04 }); tone(t, 130, .25, { type: 'sine', vol: .6, to: 42 }); },
    weak: t => { FX.hit(t); [81, 86, 93].forEach((n, i) => tone(t + .04 + i * .05, hz(n), .5, { vol: .12 })); },
    hurt: t => { tone(t, 90, .35, { type: 'sawtooth', vol: .25, to: 38 }); hiss(t, .3, { type: 'lowpass', from: 1500, to: 120, vol: .5, peak: .05 }); },
    meteor: t => { hiss(t, .45, { from: 5000, to: 300, vol: .3, peak: .8 }); tone(t + .42, 80, .6, { type: 'sine', vol: .6, to: 28 }); },
    heart: t => { tone(t, 62, .16, { type: 'sine', vol: .75, to: 36 }); tone(t + .19, 54, .2, { type: 'sine', vol: .5, to: 32 }); },
    crack: t => { hiss(t, .09, { type: 'highpass', from: 5200, to: 2600, vol: .5, peak: .04 }); [1870, 2640, 3310].forEach((f, i) => tone(t + i * .018, f * (.95 + Math.random() * .1), .16, { vol: .07 })); },
    shatter: t => { hiss(t, .7, { type: 'highpass', from: 7800, to: 1700, vol: .7, peak: .03 }); tone(t, 98, .8, { type: 'sine', vol: .8, to: 30 }); for (let i = 0; i < 16; i++) tone(t + .03 + Math.random() * .6, 1500 + Math.random() * 3600, .22, { vol: .06 }); },
    awake: t => { [38, 45, 50, 57, 62, 69].forEach((n, i) => tone(t + .25 + i * .09, hz(n), 2.6, { type: i < 3 ? 'sawtooth' : 'triangle', vol: i < 3 ? .07 : .12, attack: .35 })); tone(t + .1, 36, 2.4, { type: 'sine', vol: .5, to: 55, attack: .5 }); },
    win: t => [62, 66, 69, 74, 78, 81].forEach((n, i) => tone(t + i * .1, hz(n), 1.3, { vol: .14 })),
    lose: t => [57, 53, 50].forEach((n, i) => tone(t + i * .22, hz(n), 1, { vol: .18 })),
  };

  /* a small score: a choir-like pad over a walking low string; the fight adds drums and moves faster */
  const CHORDS = [[38, 57, 62, 65], [34, 58, 62, 65], [31, 55, 58, 62], [33, 57, 61, 64]], TUNE = [74, 0, 72, 69, 70, 0, 69, 65, 67, 0, 70, 74, 73, 0, 76, 69];
  function voice(t, n, len, vol) {
    for (const cents of [-7, 6]) {
      const a = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); a.type = 'sawtooth'; a.frequency.value = hz(n); a.detune.value = cents;
      f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = 1.1; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + len * .35); g.gain.linearRampToValueAtTime(0, t + len * 1.15);
      a.connect(f); f.connect(g); g.connect(musicBus); g.connect(hall); a.start(t); a.stop(t + len * 1.2);
    }
  }
  function playBar(t) {
    const fight = mood === 'fight', beat = fight ? .4 : .72, len = beat * 4, c = CHORDS[bar % 4];
    c.slice(1).forEach(n => voice(t, n, len, .055));
    for (let i = 0; i < (fight ? 8 : 4); i++) { const at = t + i * len / (fight ? 8 : 4), n = c[0] + [0, 12, 7, 12, 0, 12, 10, 7][fight ? i : i * 2 % 8]; tone(at, hz(n), fight ? .26 : .8, { type: 'triangle', vol: fight ? .3 : .22, bus: musicBus }); }
    if (fight || bar % 8 > 3) for (let i = 0; i < 4; i++) { const n = TUNE[(bar % 4) * 4 + i]; if (n) tone(t + i * beat, hz(n), beat * 1.7, { type: 'sine', vol: .1, attack: .03, bus: hall }); }
    if (fight) for (let i = 0; i < 4; i++) { tone(t + i * beat, i % 2 ? 160 : 95, .18, { type: 'sine', vol: i % 2 ? .22 : .5, to: 40, bus: musicBus }); hiss(t + (i + .5) * beat, .06, { type: 'highpass', from: 6000, to: 7000, vol: .09, peak: .1, bus: musicBus }); }
    bar++; return len;
  }
  function pump() { if (!ctx || ctx.state !== 'running') return; if (nextBar < ctx.currentTime) nextBar = ctx.currentTime + .06; while (nextBar < ctx.currentTime + 1.2) nextBar += playBar(nextBar); }
  function fade() { if (!ctx) return; const v = on.music && !document.hidden ? .48 : 0; musicBus.gain.cancelScheduledValues(ctx.currentTime); musicBus.gain.setTargetAtTime(v, ctx.currentTime, .4); clearInterval(timer); timer = 0; if (v) { pump(); timer = setInterval(pump, 400); } }

  return {
    wake() { if (!AC) return; if (!ctx) { ctx = new AC(); wire(ctx); } if (ctx.state !== 'running') ctx.resume().then(fade, () => {}); else if (!timer) fade(); },
    play(name) { if (on.fx && ctx && ctx.state === 'running') FX[name]?.(ctx.currentTime); },
    set(k, v) { on[k] = v; if (k === 'music') fade(); },
    mood(m) { if (m !== mood) { mood = m; bar = 0; } },
    quiet: fade,
  };
})();
document.addEventListener('visibilitychange', () => SND.quiet());
