// The door music: the toy box goes wrong. The song from music.js, bent three times as the door gives way.
//   1  below 75%  C minor, 100 bpm, swung: tiptoeing. Every fourth bar stops to listen, and something knocks.
//   2  below 50%  B minor, 120 bpm, in three: a haunted waltz over a clock. The music box runs down and is wound up again.
//   3  below 25%  B flat minor, 144 bpm, straight: a heartbeat, a galloping bass, the tune climbing by half steps.
// Same six parts as music.js, in the same order. The music box always plays and carries a low voice of its own.
//   play(level, when, bar)  slides down into the tune, on `when` if given. With a bar it starts there at once, with no slide.
//   stop(true)              climbs out on the next beat, and returns the time (ctx.currentTime clock) at which the original should come in.
window.dreadA = (ctx, out = ctx.destination) => {
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = n => { const m = /^([A-G])(#?)(\d)$/.exec(n); return SEMI[m[1]] + (m[2] ? 1 : 0) + 12 * (+m[3] + 1); };
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  // Chords: bass note, then three chord tones. Tune: start step, note, length in steps, one string per bar.
  const chordsOf = s => s.split('|').map(c => { const [b, ...t] = c.trim().split(' ').map(midi); return { b, t }; });
  const tuneOf = a => a.map(b => b.split(' ').map(x => { const [, s, n, l] = /^(\d+)([A-G]#?\d)\.(\d+)$/.exec(x); return [+s, midi(n), +l]; }));

  // per: sixteenths in a bar. lead: sixteenths of slide before the first beat. echo: in sixteenths. mix: set so each part measures as loud as the same part in music.js
  const LEVELS = [
    { bpm: 100, per: 16, lead: 3, echo: 4, wet: .22, back: .25, mix: [1.17, 1.47, 2.4, 1.5, 1.9, .8], home: 72,
      chords: chordsOf('C2 D#4 G4 C5|D2 F#4 A4 C5|F2 F4 G#4 C5|D#2 D#4 G4 C5|C2 D#4 G4 C5|D2 F#4 A4 C5|F2 F4 G#4 C5|G2 F4 G4 B4|G#2 D#4 G#4 C5|G2 F4 G4 B4|F2 F4 G#4 C5|C2 D#4 G4 C5|D2 F4 G#4 C5|F#2 F#4 A4 D#5|G2 D4 G4 B4|G2 F4 G4 B4'),
      tune: tuneOf([
        '0G4.2 2C5.2 4D#5.2 7D5.1 8D#5.2 10C5.2 12G5.3', '0F#5.2 2D5.2 4A4.3 8C5.1 10D5.1 12F#5.2', '0G#5.1 2G5.1 4F5.2 6C5.2 8G#4.2 10C5.2 12F5.2', '0G5.2 4D#5.1 6D5.1 8C5.3',
        '0G4.2 2C5.2 4D#5.2 7D5.1 8D#5.2 10C5.2 12G5.3', '0F#5.2 2A5.2 4C6.2 7B5.1 8A5.2 10F#5.2 12D5.3', '0F5.1 2G5.1 4G#5.2 6C6.2 8G#5.2 10F5.2 12D5.2 14F5.1', '0B5.2 2G5.2 4D5.2 6B4.2 8G4.3',
        '0C6.3 4B5.1 6C6.1 8G#5.4 12D#5.2 14G#5.2', '0B5.3 4G5.2 6D5.3 10D5.1 12F5.1 14G5.2', '0G#5.2 2F5.2 4C5.2 6F5.2 8G#5.2 10C6.2 12D6.3', '0C6.2 2G5.2 4D#5.4',
        '0D5.2 2F5.2 4G#5.3 8C6.2 10G#5.2 12F5.2', '0F#5.2 2A5.2 4C6.3 8D#6.2 10C6.2 12A5.2', '0G5.3 4F#5.3 8F5.3 12D#5.1 14D5.1', '0B4.3 10G4.1 12B4.1 14D5.1',
      ]) },
    { bpm: 120, per: 12, lead: 3, echo: 4, wet: .32, back: .36, mix: [.86, .4, 1.28, .42, 1.15, .9], home: 71,
      chords: chordsOf('B2 D4 F#4 B4|G2 D4 G4 A#4|B2 D4 F#4 B4|F#2 C#4 E4 A#4|E2 E4 G4 B4|C#2 E4 G4 B4|C2 E4 G4 C5|F#2 C#4 E4 A#4|B2 D4 F#4 B4|G#2 D4 F4 B4|G2 D4 G4 A#4|D#2 D#4 G4 A#4|C#2 E4 G4 B4|C2 E4 G4 C5|F#2 C#4 E4 A#4|F#2 C#4 E4 A#4'),
      tune: tuneOf([
        '0F#4.2 2B4.2 4D5.3 7C5.1 8D5.4', '0A#4.8 8D5.4', '0F#5.8 8F5.2 10F#5.2', '0E5.4 4C#5.4 8A#4.4', '0G5.4 4F#5.2 6E5.6', '0B4.4 4G4.4 8B4.4', '0C5.4 4E5.4 8G5.4', '0F#5.10',
        '0F#4.2 2B4.2 4D5.3 7C5.1 8D5.4', '0G#4.4 4B4.4 8F5.4', '0A#5.8 8G5.4', '0A#5.4 4G5.4 8D#5.4', '0G5.6 6E5.2 8C#5.4', '0E5.4 4C5.4 8G4.4', '0A#4.4 4C#5.4 8E5.4', '0G5.4 4F#5.7',
      ]) },
    { bpm: 144, per: 16, lead: 4, echo: 3, wet: .2, back: .24, mix: [.93, 1.2, 1, .51, 1.3, 1], home: 70,
      chords: chordsOf('A#2 C#4 F4 A#4|E2 G4 A#4 C#5|B2 D#4 F#4 B4|F2 D#4 A4 C5|A#2 C#4 F4 A#4|E2 G4 A#4 C#5|D#2 D#4 F#4 A#4|F2 D#4 A4 C5|A#2 C#4 F4 A#4|B2 D4 F#4 B4|C3 D#4 G4 C5|C#3 E4 G#4 C#5|D3 F4 G#4 B4|D#3 F#4 A4 C5|F2 F4 A#4 C#5|F2 D#4 A4 C5'),
      tune: tuneOf([
        '0F4.2 2A#4.2 4C#5.2 7C5.1 8C#5.2 10A#4.2 12F5.3', '0E5.2 2C#5.2 4G4.2 6A#4.2 8C#5.2 10E5.2 12G5.3', '0F#5.2 2F5.2 4D#5.2 6B4.2 8F#4.2 10B4.2 12D#5.2 14F#5.2', '0F5.3 4C5.2 6A4.2 8F4.4',
        '0F4.2 2A#4.2 4C#5.2 7C5.1 8C#5.2 10A#4.2 12F5.3', '0E5.2 2G5.2 4A#5.2 7A5.1 8A#5.2 10G5.2 12E5.3', '0D#5.2 2F5.2 4F#5.2 6A#5.2 8F#5.2 10D#5.2 12C5.2 14D#5.2', '0A5.2 2F5.2 4D#5.2 6C5.2 8A4.3 12F4.1 14F4.1',
        '0F4.2 2A#4.2 4C#5.2 6C5.2 8C#5.2 10A#4.2 12C#5.4', '0F#4.2 2B4.2 4D5.2 6C#5.2 8D5.2 10B4.2 12D5.4', '0G4.2 2C5.2 4D#5.2 6D5.2 8D#5.2 10C5.2 12D#5.4', '0G#4.2 2C#5.2 4E5.2 6D#5.2 8E5.2 10C#5.2 12E5.4',
        '0F5.2 2D5.2 4G#5.2 6F5.2 8B5.2 10G#5.2 12D6.3', '0F#5.2 2D#5.2 4A5.2 6F#5.2 8C6.2 10A5.2 12D#6.3', '0C#6.3 4A#5.2 6F5.2 8C#6.3 12A#5.3', '0A5.1 1A#5.1 2A5.2 4F#5.2 6D#5.2 8C5.2 10A4.2 12F#4.2 14E4.2',
      ]) },
  ];

  const master = ctx.createGain(), squash = ctx.createDynamicsCompressor();
  master.gain.value = .5; squash.threshold.value = -16; squash.ratio.value = 4;
  // A soft ceiling: straight up to .6, then bending over, so thumps never reach 1 even at the game's loudest setting
  const half = ctx.createGain(), roof = ctx.createWaveShaper(); half.gain.value = .5; roof.curve = Float32Array.from({ length: 2049 }, (_, i) => { const x = i / 512 - 2, a = Math.abs(x); return Math.sign(x) * (a < .6 ? a : .6 + .34 * Math.tanh((a - .6) / .34)); });
  master.connect(squash).connect(half).connect(roof).connect(out);
  const hiss = ctx.createBuffer(1, ctx.sampleRate * .4, ctx.sampleRate); { const d = hiss.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) { s = s * 16807 % 2147483647; d[i] = s / 1073741823 - 1; } }
  // Overtones built into one oscillator: small speakers hear the low notes, and slow phones run fewer voices
  const wave = (...a) => { const turn = a.map((_, k) => Math.PI * k * (k + 1) / a.length); return ctx.createPeriodicWave(Float32Array.of(0, ...a.map((v, k) => v * Math.sin(turn[k]))), Float32Array.of(0, ...a.map((v, k) => v * Math.cos(turn[k])))); };   // overtones out of step, so they do not pile up into spikes
  const TOY = wave(1, .3, .12, .22), LOW = wave(1, .85, .7, .5, .35, .22, .14, .08), REED = wave(1, .08, .6, .08, .4, .05, .22, .03, .1), GLASS = wave(1, .12, .05);

  // A scene is one visit to one level: six part gains, an echo and every voice started in it, so all of it can leave together
  const on = LEVELS[0].mix.map((_, i) => !i), live = new Set(); let cur = null;
  const enter = (lv, t, fade = .08) => {
    if (cur) leave(cur, t, fade);
    const v = LEVELS[lv - 1], o = ctx.createGain(), echo = ctx.createDelay(1), dark = ctx.createBiquadFilter(), wet = ctx.createGain(), back = ctx.createGain();
    o.connect(master); echo.delayTime.value = v.echo * 15 / v.bpm; dark.type = 'lowpass'; dark.frequency.value = 2600; wet.gain.value = v.wet; back.gain.value = v.back;
    echo.connect(dark); dark.connect(wet).connect(o); dark.connect(back).connect(echo);
    const g = v.mix.map((m, i) => { const n = ctx.createGain(); n.gain.value = on[i] ? m : 0; n.connect(o); if (!i || i > 3) n.connect(echo); return n; });
    live.add(cur = { lv, v, o, g, back, voices: new Map(), prev: v.home, low: v.chords[0].b });
  };
  const leave = (s, t, fade) => {
    const g = s.o.gain, end = t + fade, now = g.value; g.cancelScheduledValues(t); g.setValueAtTime(now, t); g.linearRampToValueAtTime(0, end);
    s.voices.forEach((stop, o) => { if (stop > end) o.stop(end + .02); });
    setTimeout(() => { s.o.disconnect(); s.back.disconnect(); live.delete(s); }, (end - ctx.currentTime) * 1000 + 150);
  };

  // Gains start shut, or the first sample of a note that begins between two samples slips out at full volume
  const shut = () => { const g = ctx.createGain(); g.gain.value = 0; return g; };
  const env = (t, a, peak, len) => { const g = shut(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + len); return g; };
  const swell = (t, a, peak, len, r) => { const g = shut(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + Math.max(a, len - r)); g.gain.linearRampToValueAtTime(0, t + len); return g; };
  const start = (n, t, end) => { const v = cur.voices; v.set(n, end); n.onended = () => v.delete(n); n.start(t); n.stop(end); return n; };
  const osc = (type, f, t, len, to, cents = 0) => { const o = ctx.createOscillator(); if (typeof type === 'string') o.type = type; else o.setPeriodicWave(type); o.frequency.setValueAtTime(f, t); o.detune.setValueAtTime(cents, t); o.connect(to); return start(o, t, t + len + .03); };
  const filt = (type, f, q, to) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; };
  const noise = (t, len, peak, type, f, to, q = .8) => { const s = ctx.createBufferSource(), g = env(t, .002, peak, len); s.buffer = hiss; s.connect(filt(type, f, q, g)); g.connect(to); start(s, t, t + len + .02); };
  const shake = (o, t, len, rate, depth) => { const d = shut(); d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(depth, t + len); d.connect(o.detune); osc('sine', rate, t, len, d); };

  const play = {
    // Music box tooth, a little off pitch. sag: how many cents it droops as the spring runs down
    tine(m, t, len, peak, to, cents, sag = 0) { const f = hz(m), g = env(t, .002, peak, len), h = env(t, .001, peak * .4, .16); g.connect(to); h.connect(to); const o = osc(GLASS, f, t, len, g, cents); if (sag) o.detune.linearRampToValueAtTime(cents - sag, t + len * .8); osc('sine', f * 2.76, t, .16, h, cents); },
    toy(m, t, len, peak, to, cents = 0) { const g = env(t, .003, peak, len); g.connect(to); osc(LOW, hz(m), t, len, filt('lowpass', 1500, .7, g), cents); },
    knock(m, t, peak, to) { const g = env(t, .002, peak, .09); g.connect(to); osc(LOW, hz(m) * 1.5, t, .09, g).frequency.exponentialRampToValueAtTime(hz(m), t + .03); },
    pizz(m, t, len, peak, to) { const g = env(t, .005, peak, len), f = filt('lowpass', 500, 4, g); g.connect(to); f.frequency.setValueAtTime(1700, t); f.frequency.exponentialRampToValueAtTime(320, t + len * .7); osc(LOW, hz(m), t, len, f); },
    creep(m, from, t, len, to) { const g = swell(t, .09, .3, len, .1), f = filt('lowpass', 520, 3, g); g.connect(to); f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(1000, t + len * .6); f.frequency.linearRampToValueAtTime(420, t + len); osc('sawtooth', hz(from), t, len, f).frequency.exponentialRampToValueAtTime(hz(m), t + Math.min(.22, len * .5)); },
    growl(m, t, len, to) { const g = env(t, .005, .42, len), f = filt('lowpass', 300, 7, g); g.connect(to); f.frequency.setValueAtTime(1500, t); f.frequency.exponentialRampToValueAtTime(300, t + len * .8); osc('sawtooth', hz(m), t, len, f); },
    thump(t, peak, to, f = 58) { const g = env(t, .004, peak, .2); g.connect(to); osc(LOW, f * 2.1, t, .2, filt('lowpass', 1400, .7, g)).frequency.exponentialRampToValueAtTime(f, t + .09); },
    bone(f, t, peak, to) { const g = env(t, .001, peak, .07); g.connect(to); osc('triangle', f * 1.25, t, .07, g).frequency.exponentialRampToValueAtTime(f, t + .015); },
    creak(t, len, to) { const g = swell(t, .1, .5, len, .15); g.connect(to); const o = osc('sawtooth', 34, t, len, filt('bandpass', 900, 5, g)); o.frequency.linearRampToValueAtTime(75, t + len * .6); o.frequency.linearRampToValueAtTime(48, t + len); },
    puff(notes, t, len, to) { const g = env(t, .01, .2, len), f = filt('lowpass', 1500, 1, g); g.connect(to); notes.forEach(n => osc(REED, hz(n), t, len, f)); },
    wheeze(notes, t, len, to) { const g = swell(t, len * .4, .12, len, len * .35), f = filt('lowpass', 700, 1.5, g); g.connect(to); f.frequency.setValueAtTime(600, t); f.frequency.linearRampToValueAtTime(1900, t + len * .5); f.frequency.linearRampToValueAtTime(600, t + len); notes.forEach((n, i) => [-13, 11].forEach(c => osc(REED, hz(n), t, len, f, c - i * 3))); },
    shiver(notes, t, len, n, to) { const g = shut(), f = filt('lowpass', 1500, 2, g), d = len / n; g.connect(to); g.gain.setValueAtTime(0, t); for (let i = 0; i < n; i++) { g.gain.linearRampToValueAtTime(i % 2 ? .1 : .15, t + i * d + .015); g.gain.linearRampToValueAtTime(i === n - 1 ? 0 : .025, t + (i + .85) * d); } notes.forEach(x => [-10, 9].forEach(c => osc('sawtooth', hz(x), t, len, f, c))); },
    drip(m, t, len, bend, to) { const g = env(t, .002, .2, len); g.connect(to); osc(TOY, hz(m), t, len, g).frequency.exponentialRampToValueAtTime(hz(m + bend), t + len * (bend > 0 ? .35 : .9)); },
    sneak(m, t, len, to) { const g = swell(t, .015, .17, len, .04); g.connect(to); const o = osc('square', hz(m - 1), t, len, filt('lowpass', 1300, 2, g)); o.frequency.exponentialRampToValueAtTime(hz(m), t + .05); if (len > .25) shake(o, t, len, 5, 16); },
    ghost(m, from, t, len, to, sag) { const g = swell(t, .07, .17, len, .1); g.connect(to); const o = osc(TOY, hz(from), t, len, g); o.frequency.exponentialRampToValueAtTime(hz(m), t + .11); if (sag) o.detune.linearRampToValueAtTime(-sag, t + len); shake(o, t, len, 5.6, 34); },
    brass(m, t, len, to) { const g = swell(t, .015, .14, len, .05), f = filt('lowpass', 2100, 3, g); g.connect(to); f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(2300, t + .06); [-9, 9].forEach(c => osc('sawtooth', hz(m - 1), t, len, f, c).frequency.exponentialRampToValueAtTime(hz(m), t + .04)); },
  };

  const OFF = [[-6, 5, -9, 8, 0], [-22, 12, -9, 19, -15, 6, -28], [-12, 9, -5, 14, -16]];   // how far each tooth of the music box is bent, in cents
  const near = (to, from) => to + (to > from ? -1 : 1), down = (m, b) => b + ((m - b) % 12 + 12) % 12;
  // Everything that sounds on one sixteenth note, one function per level. Parts that are off start no voices.
  const band = [
    (n, s, bar, c, nx, t, L, g) => {
      const w = t + [0, .33, .67, .33][s % 4] * L, hush = bar % 4 === 3, i = s / 2;
      cur.v.tune[bar].forEach(([st, m, l]) => { if (st !== s) return; play.tine(m + 12, w, .6, .2, g[0], OFF[0][n % 5]); if (on[5]) play.sneak(m - 12, w, l * L * .8, g[5]); });
      if (s % 4 === 0 && !(hush && s > 4)) play.toy([c.b + 24, down(c.t[1], c.b + 12), c.b + 24, near(nx.b, c.b) + 24][s / 4], w, .3, (s % 8 ? .17 : .26) * (on[1] ? .55 : 1), g[0]);   // the bass takes over the low notes when it is back
      if (hush && (bar === 15 ? s === 4 || s === 6 : s === 12 || s === 14)) play.knock(s % 4 ? 52 : 55, w, .5, g[0]);
      if (on[1]) { const m = { 0: c.b, 6: hush ? 0 : c.b + 12, 8: hush ? 0 : down(c.t[1], c.b), 12: hush ? 0 : near(nx.b, c.b) }[s]; if (m) play.pizz(m, w, L * 2.4, s === 6 ? .3 : .5, g[1]); }
      if (on[2]) {
        if (s === 0 || s === 8 && !hush) play.thump(w, .34, g[2], 66);
        if ((s === 4 || s === 12) && !hush) noise(w, .16, .4, 'bandpass', 1900, g[2], 1.4);
        if (s % 4 === 2 && !(hush && s > 4)) noise(w, .07, .09, 'highpass', 6000, g[2]);
        if (hush && s > 11 && s % 2 === 0) play.bone(s === 12 ? 620 : 520, w, .3, g[2]);
      }
      if (on[3] && (s === 6 || s === 14 && !hush)) play.puff(c.t, w, L * 1.8, g[3]);
      if (on[4] && s % 2 === 0 && !(hush && s > 6)) play.drip(c.t[[0, 2, 1, 2, 0, 2, 1, 0][i]] + (i > 3 ? 24 : 12), w, .16, 1, g[4]);
    },
    (n, s, bar, c, nx, t, L, g) => {
      const sag = bar === 7 ? 130 : bar === 15 ? 190 : 0;
      cur.v.tune[bar].forEach(([st, m, l]) => { if (st !== s) return; play.tine(m + 12, t, l < 2 ? .4 : 1.3, .2, g[0], OFF[1][n % 7], sag); if (on[5]) play.ghost(m, cur.prev, t, l * L, g[5], sag); cur.prev = m; });
      if (s === 0) play.toy(c.b + 12, t, .95, .34, g[0], -8);
      if (s === 4 || s === 8 && bar < 15) play.toy(c.t[s / 4 - 1], t, .4, .14, g[0], 7);
      if (s % 4 === 0) noise(t, .06, n % 8 ? 1.7 : 1.4, 'bandpass', n % 8 ? 1450 : 2200, g[0], 4);
      if (bar === 15 && s > 7) noise(t, .035, .8, 'bandpass', 900 + s * 90, g[0], 3);
      if (on[1]) { if (s === 0) play.creep(c.b, cur.low, t, L * 8, g[1]); if (s === 8) play.creep(cur.low = near(nx.b, c.b), c.b, t, L * 4, g[1]); }
      if (on[2]) {
        if (s === 0) play.thump(t, .6, g[2], 52);
        if (s === 4 || s === 8 || s === 10 && bar % 2) play.bone(s === 4 ? 980 : s === 8 ? 780 : 1160, t, .32, g[2]);
        if (s === 6 || s === 7) noise(t, .04, .22, 'bandpass', 3200, g[2], 2);
        if (bar % 4 === 3 && s === 4) play.creak(t, L * 7, g[2]);
      }
      if (on[3] && s === 0) play.wheeze(c.t, t, L * 12.4, g[3]);
      if (on[4] && s % 2 === 0) play.drip(c.t[[2, 0, 1, 2, 1, 0][s / 2]] + (s === 6 ? 24 : 12), t, .34, -1, g[4]);
    },
    (n, s, bar, c, nx, t, L, g) => {
      const wild = bar > 7 && bar < 15;
      cur.v.tune[bar].forEach(([st, m, l]) => { if (st !== s) return; play.tine(m, t, .5, .21, g[0], OFF[2][n % 5]); if (on[5]) play.brass(m - 12, t, l * L * .92, g[5]); });
      if (s % 2 === 0) play.toy(c.b + 12 + (s % 8 === 6 ? 1 : 0), t, .15, (s % 4 ? .22 : .3) * (on[1] ? .55 : 1), g[0]);
      if (s % 8 === 0 || s % 8 === 3 || wild && (s % 8 === 4 || s % 8 === 7)) play.thump(t, s % 4 ? .42 : .6, g[0]);
      if (on[1]) { const m = { 0: c.b, 3: c.b, 6: c.b + 12, 8: c.b, 11: down(c.t[1], c.b), 14: near(nx.b, c.b) }[s]; if (m) play.growl(m, t, L * 2.5, g[1]); }
      if (on[2]) {
        const roll = bar % 8 === 7 && s > 7;
        if (s % 4 === 0) play.thump(t, .75, g[2], s % 8 ? 62 : 48);
        if (s === 4 || s === 12) noise(t, .17, .42, 'lowpass', 900, g[2], 1);
        if (s % 2 === 0) noise(t, s % 4 ? .07 : .03, s % 4 ? .2 : .12, 'highpass', 6500, g[2]);
        if (roll) play.bone(500 + s * 22, t, .1 + s * .01, g[2]);
      }
      if (on[3] && s === 0) play.shiver(c.t, t, L * 16, 8, g[3]);
      if (on[4] && s % 4 !== 3) play.drip(c.t[[2, 1, 0, 0, 1, 2, 1, 0, 2, 0, 1, 0, 0, 1, 2, 0][s]] + (s % 8 > 3 ? 24 : 12), t, .13, -1, g[4]);
    },
  ];
  const at = (lv, n, t) => {
    if (cur?.lv !== lv) enter(lv, t);
    const v = cur.v, bar = (n / v.per | 0) % 16; band[lv - 1](n, n % v.per, bar, v.chords[bar], v.chords[(bar + 1) % 16], t, 15 / v.bpm, cur.g);
  };

  // Level changes wait for a beat. Down: a broken chord falls while a low note slides under it. Up: the chord that leads home climbs.
  // Each level remembers its place: coming back soon goes on at the next four-bar phrase, not at bar 1 again.
  let step = 0, next = 0, timer = null, want = 1, lv = 0, left = -99, beat = null; const from = [0, 0, 0];
  const keep = () => { if (lv) { const four = 4 * LEVELS[lv - 1].per; from[lv - 1] = Math.ceil(step / four) * four % (4 * four); } };
  const turn = t => {
    const up = want < lv, L = 15 / LEVELS[want - 1].bpm, len = LEVELS[want - 1].lead * L;
    keep(); enter(want, t, len); const { home, chords } = cur.v, k = LEVELS[want - 1].lead;
    for (let i = 0; i < k; i++) play.tine(home + (up ? [-5, -1, 2, 5] : [12, 9, 6, 3])[i + (up ? 0 : 4 - k)] + 12, t + i * L, .4, .16, cur.g[0], up ? 0 : -10 * i);
    const g = swell(t, .03, .19, len + .12, .12), b = chords[0].b + 12; g.connect(cur.o); osc(LOW, hz(b + (up ? 5 : 8)), t, len + .12, filt('lowpass', 1300, .7, g)).frequency.exponentialRampToValueAtTime(hz(b + (up ? 7 : 1)), t + len);
    lv = want; step = from[lv - 1]; next = t + len;
  };
  // Back to the original: the old tune fades under G B D F, which leads home to its C major
  const EXIT = .46;
  const exit = t => {
    keep(); left = t; clearInterval(timer); timer = null; enter(1, t, EXIT * .7);
    [79, 83, 86, 89].forEach((m, i) => play.tine(m, t + i * EXIT / 4, .5, .17, cur.g[0], 0));
    const g = swell(t, .03, .17, EXIT + .1, .12); g.connect(cur.o); osc(LOW, hz(53), t, EXIT + .1, filt('lowpass', 1300, .7, g)).frequency.exponentialRampToValueAtTime(hz(55), t + EXIT * .8);
    leave(cur, t + EXIT + .05, .35); cur = null; lv = 0;
  };
  const pump = () => { if (ctx.state !== 'running') return; if (next < ctx.currentTime - .3) next = ctx.currentTime + .05; while (next < ctx.currentTime + .14) { if (want !== lv && step % 4 === 0) { if (!want) return exit(next); turn(next); continue; } at(lv, step, next); if (beat && step % 4 === 0) { const s = step; setTimeout(() => beat?.(s), Math.max(0, (next - ctx.currentTime) * 1000)); } const v = LEVELS[lv - 1]; step = (step + 1) % (v.per * 16); next += 15 / v.bpm; } };

  const pick = n => { if (n >= 1) want = Math.min(3, Math.round(n)); };
  return {
    bars: LEVELS.map(v => v.chords.length), bpm: LEVELS.map(v => v.bpm), steps: LEVELS.map(v => v.per * 16), at,
    play(n, when, bar) {
      pick(n); if (!want) want = 1; if (timer) return; if (ctx.currentTime - left > 15) from.fill(0);
      lv = bar >= 0 ? want : 0; step = lv ? (bar | 0) % 16 * LEVELS[lv - 1].per : 0; next = Math.max(when || 0, ctx.currentTime + .08); timer = setInterval(pump, 30);
    },
    level(n) { pick(n); },
    stop(home) {
      if (home && timer && !lv) { clearInterval(timer); timer = null; return next; }   // called back before a note was played
      if (home && timer) { want = 0; return next + (4 - step % 4) % 4 * 15 / LEVELS[lv - 1].bpm + EXIT; }
      if (timer) { keep(); left = ctx.currentTime; } clearInterval(timer); timer = null; live.forEach(s => leave(s, ctx.currentTime, .18)); cur = null; return ctx.currentTime;
    },
    get playing() { return !!timer; }, get bar() { return lv ? step / LEVELS[lv - 1].per | 0 : 0; },
    onBeat(f) { beat = f; },
    part(i, v, now) { on[i] = !!v; const t = ctx.currentTime; live.forEach(s => { const g = s.g[i].gain, to = v ? s.v.mix[i] : 0; if (now) g.value = to; else { g.cancelScheduledValues(t); g.setTargetAtTime(to, t, .12); } }); },
    volume(v) { master.gain.setTargetAtTime(v, ctx.currentTime, .15); },
  };
};
