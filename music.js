// The soundtrack: 16 bars of bouncy synth, played live by the browser. No audio files.
// Six parts, one per system. The music box always plays; each repair adds the next part.
window.makeMusic = (ctx, out = ctx.destination) => {
  const PARTS = ['Music box', 'Bouncy bass', 'Toy drums', 'Synth chords', 'Sparkle arp', 'Lead synth'];
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = n => { const m = /^([A-G])(#?)(\d)$/.exec(n); return SEMI[m[1]] + (m[2] ? 1 : 0) + 12 * (+m[3] + 1); };
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  // [bass note, chord tones]. The bright D7 against C and the sad Fm near the end are the whimsy.
  const C = ['C2', 'E4 G4 C5'], D7 = ['D2', 'F#4 A4 C5'], F = ['F2', 'F4 A4 C5'], CE = ['E2', 'E4 G4 C5'], G = ['G2', 'D4 G4 B4'], AM = ['A2', 'E4 A4 C5'], E7 = ['E2', 'D4 G#4 B4'], DM = ['D2', 'D4 F4 A4'], A7 = ['A2', 'C#4 E4 G4'], FM = ['F2', 'F4 G#4 C5'];
  const chords = [C, D7, F, CE, C, D7, F, G, AM, E7, F, C, DM, A7, FM, G].map(([b, t]) => ({ b: midi(b), t: t.split(' ').map(midi) }));
  // One string per bar: start step (of 16), note, length in steps
  const tune = [
    '0G4.2 2C5.2 4E5.2 7D5.1 8E5.2 10C5.2 12G5.3', '0F#5.2 2D5.2 4A4.2 7C5.1 8D5.2 10F#5.2 12A5.3', '0A5.1 2G5.1 4F5.2 6C5.2 8A4.2 10C5.2 12F5.2 14A5.2', '0G5.3 4E5.2 6C5.1 7D5.1 8E5.4',
    '0G4.2 2C5.2 4E5.2 7D5.1 8E5.2 10C5.2 12G5.3', '0F#5.2 2A5.2 4C6.2 7B5.1 8A5.2 10F#5.2 12D5.3', '0F5.1 1G5.1 2A5.2 4C6.2 6A5.2 8F5.2 10D5.2 12F5.2 14A5.2', '0B5.2 2G5.2 4D5.2 6B4.2 8G4.2 12G5.1 13A5.1 14B5.1',
    '0C6.3 4B5.1 5A5.1 6E5.4 12A5.2 14C6.2', '0B5.3 4G#5.2 6E5.4 12E5.1 13G#5.1 14B5.2', '0A5.2 2F5.2 4C5.2 6F5.2 8A5.2 10C6.2 12D6.3', '0C6.2 2G5.2 4E5.4 10E5.2 12F5.2 14E5.2',
    '0D5.2 2F5.2 4A5.2 6D5.2 8F5.2 10A5.2 12C6.2 14A5.2', '0C#6.2 2A5.2 4G5.2 6E5.2 8C#5.4 12E5.2 14G5.2', '0G#5.3 4F5.2 6C5.2 8G#5.3 12C6.3', '0B5.1 1C6.1 2B5.1 4G5.2 6D5.2 8G5.1 9G5.1 10G5.2 12B5.3',
  ].map(b => b.split(' ').map(x => { const [, s, n, l] = /^(\d+)([A-G]#?\d)\.(\d)$/.exec(x); return [+s, midi(n), +l]; }));

  const master = ctx.createGain(), squash = ctx.createDynamicsCompressor(), echo = ctx.createDelay(1), wet = ctx.createGain(), back = ctx.createGain();
  master.gain.value = .5; squash.threshold.value = -16; squash.ratio.value = 4; wet.gain.value = .3; back.gain.value = .34;
  master.connect(squash).connect(out); echo.connect(wet).connect(master); echo.connect(back).connect(echo);
  const bus = PARTS.map(() => { const g = ctx.createGain(); g.gain.value = 0; g.connect(master); return g; });
  [0, 4, 5].forEach(i => bus[i].connect(echo));

  const hiss = ctx.createBuffer(1, ctx.sampleRate * .4, ctx.sampleRate); { const d = hiss.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) { s = s * 16807 % 2147483647; d[i] = s / 1073741823 - 1; } }
  const env = (t, a, peak, len) => { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + len); return g; };
  const osc = (type, f, t, len, to, cents = 0) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = cents; o.connect(to); o.start(t); o.stop(t + len + .03); return o; };
  const filt = (type, f, q, to) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; };
  const noise = (t, len, peak, type, f, to) => { const s = ctx.createBufferSource(); s.buffer = hiss; const g = env(t, .001, peak, len); s.connect(filt(type, f, .8, g)); g.connect(to); s.start(t); s.stop(t + len + .02); };

  const play = {
    bell(m, t, to) { const f = hz(m + 12), g = env(t, .002, .2, .9); g.connect(to); osc('sine', f, t, .9, g); const h = env(t, .001, .07, .22); h.connect(to); osc('sine', f * 3.01, t, .22, h); },
    bass(m, t, len, to) { const g = env(t, .006, .42, len); g.connect(to); const f = filt('lowpass', 300, 7, g); f.frequency.setValueAtTime(1500, t); f.frequency.exponentialRampToValueAtTime(240, t + len * .8); osc('sawtooth', hz(m), t, len, f); osc('square', hz(m - 12), t, len, f); },
    kick(t, to) { const g = env(t, .002, .85, .22); g.connect(to); osc('sine', 150, t, .22, g).frequency.exponentialRampToValueAtTime(42, t + .13); },
    clap(t, to) { [0, .011, .022].forEach(d => noise(t + d, .13, .3, 'bandpass', 1700, to)); },
    boop(m, t, to) { const g = env(t, .003, .22, .13); g.connect(to); const o = osc('sine', hz(m), t, .13, g); o.frequency.exponentialRampToValueAtTime(hz(m) * 1.9, t + .1); },
    stab(notes, t, len, to) { const g = env(t, .008, .21, len); g.connect(to); const f = filt('lowpass', 2300, 2, g); f.frequency.setValueAtTime(3400, t); f.frequency.exponentialRampToValueAtTime(700, t + len); notes.forEach(n => [-9, 8].forEach(c => osc('sawtooth', hz(n), t, len, f, c))); },
    pluck(m, t, to) { const g = env(t, .002, .2, .17); g.connect(to); const f = filt('lowpass', 1000, 9, g); f.frequency.setValueAtTime(4200, t); f.frequency.exponentialRampToValueAtTime(600, t + .13); osc('square', hz(m), t, .17, f); },
    lead(m, prev, t, len, to) { const d = len + .09, g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.14, t + .012); g.gain.setValueAtTime(.125, t + len * .7); g.gain.linearRampToValueAtTime(.0001, t + d); g.connect(to); const f = filt('lowpass', 2900, 3, g);
      const a = osc('square', hz(prev), t, d, f), b = osc('sawtooth', hz(prev), t, d, f, 11), v = ctx.createOscillator(), depth = ctx.createGain();
      [a, b].forEach(o => o.frequency.exponentialRampToValueAtTime(hz(m), t + .035)); v.frequency.value = 6.2; depth.gain.setValueAtTime(0, t); depth.gain.linearRampToValueAtTime(len > .3 ? 17 : 0, t + len); v.connect(depth); [a, b].forEach(o => depth.connect(o.detune)); v.start(t); v.stop(t + d); },
  };

  let bpm = 122, key = 0, rush = false, step = 0, next = 0, timer = null, prev = 72, beat = null;
  const sixteenth = () => 15 / bpm;
  // Everything that sounds on one sixteenth note
  const at = (n, t) => {
    const s = n % 16, bar = (n / 16 | 0) % 16, { b, t: ch } = chords[bar], L = sixteenth(), sw = s % 2 ? t + L * .14 : t, K = key;
    tune[bar].forEach(([st, m, l]) => { if (st !== s) return; play.bell(m + K, sw, bus[0]); play.lead(m + K, prev + K, sw, l * L * .9, bus[5]); prev = m; });
    const hop = { 0: 0, 3: 12, 4: 0, 6: 12, 8: 7, 10: 12, 12: 0, 14: 12 }[s]; if (hop !== undefined) play.bass(b + K + hop, sw, L * 1.7, bus[1]);
    if (rush ? s % 4 === 0 : s === 0 || s === 8 || (s === 10 && bar % 2)) play.kick(t, bus[2]);
    if (s === 4 || s === 12) play.clap(t, bus[2]); if (s % 2 === 0 || rush) noise(sw, s % 4 === 2 ? .09 : .035, s % 4 === 2 ? .16 : .1, 'highpass', 7600, bus[2]);
    if (bar % 4 === 3 && s >= 12) play.boop(60 + K + (s - 12) * 4, sw, bus[2]);
    if (s % 4 === 2) play.stab(ch.map(x => x + K), sw, L * 1.6, bus[3]);
    const up = [0, 1, 2, 1, 0, 2, 1, 2][n % 8]; play.pluck(ch[up] + K + 12 + (s % 8 > 4 ? 12 : 0), sw, bus[4]);
  };
  const pump = () => { if (ctx.state !== 'running') return; if (next < ctx.currentTime - .3) next = ctx.currentTime + .05; while (next < ctx.currentTime + .14) { at(step, next); if (beat && step % 4 === 0) { const s = step; setTimeout(() => beat?.(s), Math.max(0, (next - ctx.currentTime) * 1000)); } step = (step + 1) % 256; next += sixteenth(); echo.delayTime.value = Math.min(.95, sixteenth() * 3); } };

  const mix = [.75, .8, .8, .85, .55, .62], on = PARTS.map(() => false);
  return {
    PARTS, bars: 16, at,
    play() { if (timer) return; next = ctx.currentTime + .08; timer = setInterval(pump, 30); },
    stop() { clearInterval(timer); timer = null; },
    get playing() { return !!timer; },
    part(i, v, now) { on[i] = v; const g = bus[i].gain, t = ctx.currentTime; if (now) g.value = v ? mix[i] : 0; else { g.cancelScheduledValues(t); g.setTargetAtTime(v ? mix[i] : 0, t, .12); } },
    parts(n, now) { PARTS.forEach((_, i) => { if (on[i] !== i <= n) this.part(i, i <= n, now); }); },
    feel(o) { if (o.bpm) bpm = o.bpm; if ('key' in o) key = o.key; if ('rush' in o) rush = o.rush; },
    volume(v) { master.gain.setTargetAtTime(v, ctx.currentTime, .15); },
    onBeat(f) { beat = f; }, get bpm() { return bpm; },
  };
};
