/* Every sound effect is synthesised here: no audio files. Nothing plays before the first key press or tap. */
const SND = (() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx, out, fxBus, noiseBuf, on = { fx: true, music: false }, song, songBus, tape, loud = false;
  const hz = n => 440 * 2 ** ((n - 69) / 12);

  function wire(c) {
    out = c.createDynamicsCompressor(); out.threshold.value = -16; out.connect(c.destination);
    fxBus = c.createGain(); fxBus.gain.value = .5; fxBus.connect(out);
    noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function tone(t, f, len, o = {}) {
    const a = ctx.createOscillator(), g = ctx.createGain(); a.type = o.type || 'triangle'; a.frequency.setValueAtTime(f, t); if (o.to) a.frequency.exponentialRampToValueAtTime(o.to, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.vol || .2, t + (o.attack || .004)); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    a.connect(g); g.connect(fxBus); a.start(t); a.stop(t + len + .05);
  }
  function hiss(t, len, o = {}) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; s.loop = true;
    f.type = o.type || 'bandpass'; f.Q.value = o.q || .8; f.frequency.setValueAtTime(o.from || 900, t); f.frequency.exponentialRampToValueAtTime(o.to || 3000, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.vol || .25, t + len * (o.peak || .25)); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    s.connect(f); f.connect(g); g.connect(fxBus); s.start(t, Math.random() * .5); s.stop(t + len + .02);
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
    charge: t => { hiss(t, .62, { from: 300, to: 6500, vol: .3, peak: .9 }); tone(t, 110, .62, { type: 'sawtooth', vol: .07, to: 440, attack: .4 }); },
    cut: t => { hiss(t, .16, { type: 'highpass', from: 2000, to: 9000, vol: .5, peak: .5 }); [62, 69, 74].forEach(n => tone(t + .05, hz(n), .8, { type: 'sawtooth', vol: .06 })); },
    tell: t => { tone(t, 73, .7, { type: 'sawtooth', vol: .16, to: 52, attack: .2 }); tone(t, 78, .7, { type: 'sawtooth', vol: .12, to: 55, attack: .2 }); },
    guard: t => { [1318, 1976, 2637].forEach((f, i) => tone(t + i * .012, f, .5, { vol: .11 })); hiss(t, .1, { type: 'highpass', from: 6000, to: 3000, vol: .4, peak: .05 }); tone(t, 180, .16, { type: 'sine', vol: .4, to: 80 }); },
    win: t => [62, 66, 69, 74, 78, 81].forEach((n, i) => tone(t + i * .1, hz(n), 1.3, { vol: .14 })),
    lose: t => [57, 53, 50].forEach((n, i) => tone(t + i * .22, hz(n), 1, { vol: .18 })),
  };

  /* the music: one file, fetched only when somebody wants it. It loops inside itself, from .25 s for LOOP seconds, so there is no gap */
  const LOOP = 93.91303854875284, SONG = 'audio/per-aspera.m4a';
  function level(s = .5) { if (!songBus) return; const g = songBus.gain; g.cancelScheduledValues(ctx.currentTime); g.setTargetAtTime(on.music && !document.hidden ? (loud ? 1.2 : .85) : 0, ctx.currentTime, s); }
  async function sing() {
    if (!ctx || ctx.state !== 'running') return; if (!on.music) { level(.25); const s = song; song = null; s?.stop(ctx.currentTime + 1.5); return; }
    if (song) return level(); if (!songBus) { songBus = ctx.createGain(); songBus.gain.value = 0; songBus.connect(ctx.destination); }
    tape ||= fetch(SONG).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => new Promise((f, no) => ctx.decodeAudioData(b, f, no)));
    let b; try { b = await tape; } catch { tape = null; document.dispatchEvent(new Event('nosong')); return; } if (song || !on.music) return;
    song = ctx.createBufferSource(); song.buffer = b; song.loop = true; song.loopStart = .25; song.loopEnd = .25 + LOOP; song.connect(songBus); song.start(0, .25); level();
  }

  return {
    wake() { if (!AC) return; if (!ctx) { ctx = new AC(); wire(ctx); } if (ctx.state !== 'running') ctx.resume().then(sing, () => {}); else if (on.music && !song) sing(); },
    play(name) { if (on.fx && ctx && ctx.state === 'running') FX[name]?.(ctx.currentTime); },
    set(k, v) { on[k] = v; if (k === 'music') sing(); },
    swell(v) { loud = v; level(.35); },
    rest() { if (!ctx) return; if (document.hidden) { level(.12); setTimeout(() => { if (document.hidden) ctx.suspend(); }, 700); } else ctx.resume().then(() => level(), () => {}); },
  };
})();
document.addEventListener('visibilitychange', () => SND.rest());
