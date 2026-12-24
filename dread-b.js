// The door music: three tunes that take over from music.js as the door gives way. No audio files.
//   1 (below 75%) tiptoeing, C minor.  2 (below 50%) a clock and something on the stairs, A minor.  3 (below 25%) hold the door, F# minor.
// The song's first notes (G C E, D E C) come back in each of them, in minor. So does one low two-note footstep:
// every fourth bar at first, then every second bar, then every bar. The same six parts as music.js, in the same order.
//   play(level, when, bar)  sinks into the tune, on `when` if given. With a bar it starts there at once, with no slide.
//   stop(true)              climbs out, and returns the time (ctx.currentTime clock) at which the original should come in.
window.dreadB = (ctx, out = ctx.destination) => {
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = n => { const m = /^([A-G])(#?)(\d)$/.exec(n); return SEMI[m[1]] + (m[2] ? 1 : 0) + 12 * (+m[3] + 1); };
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  // chords: bass note : chord tones, one per bar.  steps: where the two footsteps fall.  feet: bar (from 0) and its two notes.
  // tune: one string per bar: start step (of 16), note, length in steps.  room: echo loudness and how long it lasts.
  // trim: how loud each part is, set so that every part is as loud as the same part in music.js.
  const LEVELS = [
    { bpm: 92, swing: .3, home: 72, room: [.3, .34], trim: [1.42, 1.9, 2.05, 1.74, 2.51, 1.16],
      chords: 'C2:D#4 G4 C5|F#2:D#4 A4 C5|F2:F4 G#4 C5|D#2:D#4 G4 C5|C2:D#4 G4 C5|F#2:D#4 A4 C5|F2:F4 G#4 C5|G2:D4 F4 B4|G#2:D#4 G#4 C5|B2:D4 F4 G4|F2:F4 G#4 C5|C2:D#4 G4 C5|D2:D4 F4 G#4|F#2:D#4 F#4 A4|G#2:F4 G#4 C5|G2:D4 F4 B4',
      steps: [10, 12], feet: { 3: 'C3 F#2', 7: 'F3 B2', 11: 'C3 F#2', 15: 'F3 B2' },
      tune: ['0G4.1 2C5.1 4D#5.2 7D5.1 8D#5.1 10C5.1 12F#5.2', '6C5.1 8A4.1 10C5.1 12F#4.2', '0C5.1 2F5.1 4G#5.2 7G5.1 8G#5.1 10F5.1 12C5.2', '0D#5.1 2D5.1 4C5.2 7G4.1',
        '0G4.1 2C5.1 4D#5.2 7D5.1 8D#5.1 10C5.1 12G5.2', '0F#5.2 3D#5.1 4C5.2 8D#5.1 10F#5.1 12A5.2', '0G#5.1 2F5.1 4D#5.1 6F5.1 8C5.2 11C5.1 12G#4.2', '0B4.1 2D5.1 4F5.1 6G#5.2',
        '0C6.2 3A#5.1 4G#5.2 8D#5.1 10D#5.1 12C5.2', '0B5.2 3G#5.1 4F5.2 8D5.1 10D5.1 12B4.2', '0G#4.1 2C5.1 4F5.1 6G#5.1 8G5.2 11F5.1 12G#5.2', '0G5.1 2D#5.1 4C5.2 7G4.1',
        '0D5.1 2F5.1 4G#5.2 7G5.1 8G#5.1 10F5.1 12D5.2', '0D#5.1 2F#5.1 4A5.2 7G#5.1 8A5.1 10F#5.1 12D#5.2', '0G#5.3 4F5.1 6C5.1 8G#5.2 12C6.2', '0B5.1 2G5.1 4F5.1 6D5.2'] },
    { bpm: 84, swing: 0, home: 57, room: [.4, .46], trim: [1.01, .48, 1.55, .76, 2.29, 1.33],
      // The bass sinks a half step at a time for eight bars, then climbs back up the stairs
      chords: 'A2:E4 A4 C5|G#2:D4 F4 B4|G2:E4 A4 C5|F#2:E4 A4 C5|F2:E4 A4 C5|D#2:D#4 F#4 A4|D2:D4 F4 A4|E2:D4 G#4 B4|A2:E4 A4 C5|A#2:D4 F4 A#4|B2:D4 F4 G#4|C3:E4 G#4 C5|C#3:E4 G4 A#4|D3:D4 F4 A4|D#3:D#4 F#4 A4|E2:D4 G#4 B4',
      steps: [11, 13], feet: { 1: 'D3 G#2', 3: 'C3 F#2', 5: 'A2 D#2', 7: 'D3 G#2', 9: 'G#3 D3', 11: 'F#3 C3', 13: 'B2 F2', 15: 'D3 G#2' },
      tune: ['0E4.2 2A4.2 4C5.7 11B4.1 12C5.4', '0G#4.6 6B4.2 8D5.4', '0C5.6 6B4.2 8A4.4 12E4.4', '0A4.2 2G#4.2 4A4.5', '0E4.2 2A4.2 4C5.7 11B4.1 12C5.4', '0D#5.6 6C5.2 8A4.4', '0F5.4 4E5.2 6D5.2 8A4.4 12D5.4', '0E5.2 2D5.2 4B4.2 6G#4.5',
        '0E5.6 6C5.2 8A4.4 12E5.4', '0F5.6 6D5.2 8A#4.4', '0G#5.6 6F5.2 8D5.4 12B4.4', '0G#5.4 4E5.4 8C5.4', '0A#4.2 2C#5.2 4E5.4 8G5.4 12E5.4', '0F5.4 4D5.2 6A4.2 8D5.4', '0F#5.4 4D#5.2 6C5.2 8D#5.4 12A5.4', '0G#5.6 6E5.2 8D5.4'] },
    { bpm: 140, swing: 0, home: 54, room: [.24, .3], trim: [1, .99, .95, .68, 1.36, .92],
      chords: 'F#2:F#4 A4 C#5|C3:E4 G4 C5|B2:F#4 B4 D5|C#3:F4 G#4 B4|F#2:F#4 A4 C#5|C3:E4 G4 C5|D3:F#4 A4 D5|C#3:F4 G#4 B4|D3:F#4 A4 D5|F2:F4 G#4 C#5|B2:F#4 B4 D5|F#2:F#4 A4 C#5|G#2:F#4 B4 D5|A#2:G4 C#5 E5|C3:F#4 A4 D#5|C#3:F4 G#4 B4',
      steps: [12, 14], feet: { 0: 'A2 D#2', 1: 'E3 A#2', 2: 'D3 G#2', 3: 'B2 F2', 4: 'A2 D#2', 5: 'E3 A#2', 6: 'C3 F#2', 7: 'B2 F2', 8: 'C3 F#2', 9: 'B2 F2', 10: 'D3 G#2', 11: 'A2 D#2', 12: 'D3 G#2', 13: 'E3 A#2', 14: 'F#3 C3', 15: 'B2 F2' },
      tune: ['0C#5.3 3F#5.3 6A5.2 8G#5.1 9A5.2 11F#5.3 14C#5.2', '0G5.6 6E5.2 8C5.4 12E5.2 14G5.2', '0F#5.3 3B5.3 6D6.2 8C#6.1 9D6.2 11B5.3 14F#5.2', '0F5.6 6G#5.2 8B5.4 12G#5.2 14F5.2',
        '0C#5.3 3F#5.3 6A5.2 8G#5.1 9A5.2 11F#5.3 14C#6.2', '0C6.6 6G5.2 8E5.4 12G5.2 14C6.2', '0A5.3 3D6.3 6C#6.2 8A5.1 9B5.2 11A5.3 14F#5.2', '0G#5.4 4F5.4 8C#5.6',
        '0A5.6 6F#5.2 8D5.2 10F#5.2 12A5.4', '0G#5.6 6F5.2 8C#5.2 10F5.2 12G#5.4', '0F#5.6 6D5.2 8B4.2 10D5.2 12F#5.4', '0F#5.3 3G#5.3 6A5.6 12C#5.4',
        '0B4.3 3D5.3 6F#5.2 8G#5.4 12B5.4', '0C#5.3 3E5.3 6G5.2 8A#5.4 12C#6.4', '0D#5.3 3F#5.3 6A5.2 8C6.4 12D#6.4', '0D6.3 3C#6.3 6B5.2 8G#5.3 11F5.3 14B4.2'] },
  ].map(L => ({ ...L, chords: L.chords.split('|').map(c => { const [b, t] = c.split(':'); return { b: midi(b), t: t.split(' ').map(midi) }; }), feet: Object.fromEntries(Object.entries(L.feet).map(([k, v]) => [k, v.split(' ').map(midi)])),
    tune: L.tune.map(b => b.split(' ').map(x => { const [, s, n, l] = /^(\d+)([A-G]#?\d)\.(\d)$/.exec(x); return [+s, midi(n), +l]; })) }));

  // The same mixing desk as music.js
  const master = ctx.createGain(), squash = ctx.createDynamicsCompressor(), echo = ctx.createDelay(1), wet = ctx.createGain(), back = ctx.createGain();
  master.gain.value = .5; squash.threshold.value = -16; squash.ratio.value = 4; wet.gain.value = 0; back.gain.value = 0;
  master.connect(squash).connect(out); echo.connect(wet).connect(master); echo.connect(back).connect(echo);
  const mix = [.75, .8, .8, .85, .55, .62], on = mix.map((_, i) => !i);
  const bus = mix.map((v, i) => { const g = ctx.createGain(); g.gain.value = i ? 0 : v; g.connect(master); return g; });
  [0, 4, 5].forEach(i => bus[i].connect(echo));

  const hiss = ctx.createBuffer(1, ctx.sampleRate * .4, ctx.sampleRate); { const d = hiss.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) { s = s * 16807 % 2147483647; d[i] = s / 1073741823 - 1; } }
  // Everything that sounds goes through a gate, one set per visit to a level, so an old level can be faded and switched off as a whole
  let gate = null, live = [], old = [];
  const open = lv => { const g = LEVELS[lv - 1].trim.map((v, i) => { const n = ctx.createGain(); n.gain.value = v; n.connect(bus[i]); return n; }); g.lv = lv; return g; };
  const shut = (g, t, fade) => { if (!g) return; g.forEach(n => n.gain.setTargetAtTime(0, t, fade)); const off = t + fade * 6; old.push({ g, off }); live.forEach(x => { if (x.g === g && x.end > off) x.o.stop(x.end = off); }); };
  const track = (o, end) => { live.push({ o, end, g: gate }); return o; };

  // Every gain starts closed: a new one is at 1, and a single sample of that before the note is a click
  const env = (t, a, peak, len) => { const g = ctx.createGain(); g.gain.value = .0001; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + len); return g; };
  const swell = (t, a, peak, len, off) => { const g = ctx.createGain(); g.gain.value = .0001; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + Math.max(a, len - off)); g.gain.linearRampToValueAtTime(.0001, t + len); return g; };
  const osc = (type, f, t, len, to, cents = 0) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = cents; o.connect(to); o.start(t); o.stop(t + len + .03); return track(o, t + len + .03); };
  const filt = (type, f, q, to) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; };
  const noise = (t, len, peak, type, f, to, q = .8, a = .001) => { const s = ctx.createBufferSource(); s.buffer = hiss; const g = env(t, a, peak, len); s.connect(filt(type, f, q, g)); g.connect(to); s.start(t); s.stop(t + len + .02); track(s, t + len + .02); };

  const play = {
    // Part 0: a damped music box, a cracked one that is running down, and a hard bright one
    box(lv, m, t, to, short) {
      const f = hz(lv === 1 ? m + 12 : m), len = short && lv === 2 ? .45 : [.34, 1.5, .5][lv - 1], g = env(t, .002, [.32, .28, .38][lv - 1], len); g.connect(to);
      const o = osc(lv === 3 ? 'triangle' : 'sine', f, t, len, g); if (lv === 2) o.detune.linearRampToValueAtTime(-45, t + len);
      const n = [.12, .5, .2][lv - 1], h = env(t, .001, [.12, .07, .07][lv - 1], n); h.connect(to); osc('sine', f * [3.01, 2.76, 4.02][lv - 1], t, n, h);
    },
    toe(m, t, peak, to, len = .16) { const g = env(t, .003, peak, len); g.connect(to); const f = filt('lowpass', 700, 5, g); f.frequency.setValueAtTime(2700, t); f.frequency.exponentialRampToValueAtTime(700, t + len * .6); osc('sawtooth', hz(m), t, len, f); },
    foot(m, t, len, peak, bright, to) { const g = env(t, .02, peak, len); g.connect(to); const f = filt('lowpass', bright, 4, g); f.frequency.setValueAtTime(bright, t); f.frequency.exponentialRampToValueAtTime(420, t + len); [-8, 9].forEach(c => osc('sawtooth', hz(m + .5), t, len, f, c).frequency.exponentialRampToValueAtTime(hz(m), t + .07)); },
    tick(t, tock, peak, to) { noise(t, .06, peak, 'bandpass', tock ? 1650 : 2400, to, 4); },
    // A saw rather than a sine, so a phone speaker still has something to play
    heart(t, peak, to) { const g = env(t, .004, peak, .2); g.connect(to); const f = filt('lowpass', 480, 3, g); f.frequency.setValueAtTime(1500, t); f.frequency.exponentialRampToValueAtTime(420, t + .12); osc('sawtooth', 150, t, .2, f).frequency.exponentialRampToValueAtTime(72, t + .13); },
    bass(lv, m, from, t, len, to) {
      const g = env(t, lv === 2 ? .05 : .006, .42, len); g.connect(to); const f = filt('lowpass', 300, [3, 5, 8][lv - 1], g), top = [900, 800, 1700][lv - 1]; f.frequency.setValueAtTime(top, t); f.frequency.exponentialRampToValueAtTime(260, t + len * .85);
      [osc('sawtooth', hz(from), t, len, f), osc(lv === 1 ? 'triangle' : 'square', hz(from + (lv === 2 ? 0 : -12)), t, len, f, 7)].forEach((o, i) => { if (from !== m) o.frequency.exponentialRampToValueAtTime(hz(m + (i && lv !== 2 ? -12 : 0)), t + Math.min(.3, len * .5)); });
    },
    thud(t, peak, to) { const g = env(t, .003, peak, .24); g.connect(to); osc('triangle', 210, t, .24, g).frequency.exponentialRampToValueAtTime(58, t + .12); },
    drop(m, t, to) { const g = env(t, .003, .22, .16); g.connect(to); osc('sine', hz(m), t, .16, g).frequency.exponentialRampToValueAtTime(hz(m) * .55, t + .14); },
    pizz(notes, t, to) { const g = env(t, .004, .3, .2); g.connect(to); const f = filt('lowpass', 1500, 2, g); f.frequency.setValueAtTime(2400, t); f.frequency.exponentialRampToValueAtTime(500, t + .17); notes.forEach((n, i) => osc('sawtooth', hz(n), t + i * .012, .2, f)); },
    // Bowed very fast: two detuned saws per note, shaken by one slow oscillator
    strings(notes, t, len, shake, grow, to) {
      const g = ctx.createGain(); g.gain.value = .0001; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(grow ? .07 : .11, t + .09); g.gain.linearRampToValueAtTime(grow ? .15 : .1, t + len * .93); g.gain.linearRampToValueAtTime(.0001, t + len); g.connect(to);
      const bow = ctx.createGain(), f = filt('lowpass', grow ? 1500 : 1300, 1, bow); bow.gain.value = .62; bow.connect(g); if (grow) f.frequency.linearRampToValueAtTime(2800, t + len);
      const amt = ctx.createGain(); amt.gain.value = .38; amt.connect(bow.gain); osc('triangle', shake, t, len, amt); notes.forEach(n => [-13, 12].forEach(c => osc('sawtooth', hz(n), t, len, f, c)));
    },
    glint(m, t, to) { const g = env(t, .002, .2, .34); g.connect(to); osc('triangle', hz(m), t, .34, g); },
    drip(m, t, to) { const g = env(t, .003, .2, .5); g.connect(to); osc('triangle', hz(m) * 1.06, t, .5, g).frequency.exponentialRampToValueAtTime(hz(m), t + .05); },
    pluck(m, t, to) { const g = env(t, .002, .2, .13); g.connect(to); const f = filt('lowpass', 1000, 8, g); f.frequency.setValueAtTime(3400, t); f.frequency.exponentialRampToValueAtTime(500, t + .11); osc('square', hz(m), t, .13, f); },
    // Part 5: a sneaking bassoon, a wobbling ghost, and a brassy alarm
    lead(lv, m, from, t, len, to) {
      const low = lv === 2 ? 0 : 12, d = lv === 1 ? Math.min(len + .05, .26) : len + .08, g = swell(t, [.012, .08, .014][lv - 1], [.15, .2, .14][lv - 1], d, d * .4), slide = [.03, .14, .03][lv - 1]; g.connect(to);
      const f = filt('lowpass', [1100, 2200, 2300][lv - 1], [5, .7, 3][lv - 1], g), a = osc(['square', 'triangle', 'sawtooth'][lv - 1], hz(from - low), t, d, f), all = [a]; if (lv !== 2) all.push(osc(lv === 1 ? 'triangle' : 'square', hz(from - low), t, d, f, 10));
      all.forEach(o => o.frequency.exponentialRampToValueAtTime(hz(m - low), t + slide));
      if (len > (lv === 2 ? .3 : .42) && lv !== 1) { const w = ctx.createGain(); w.gain.value = 0; w.gain.setValueAtTime(0, t); w.gain.linearRampToValueAtTime(lv === 2 ? 34 : 18, t + len * .7); all.forEach(o => w.connect(o.detune)); osc('sine', lv === 2 ? 5.4 : 6.6, t, d, w); }
    },
  };

  let lv = 1, step = 0, next = 0, timer = null, prev = 0, tuned = 0, turn = null, left = -99, beat = null; const place = [0, 0, 0];
  const sixteenth = l => 15 / LEVELS[l - 1].bpm;
  // The echo keeps time with the tune. It is silent for a moment while its length changes, or it would click.
  const tuneEcho = (l, t) => { if (tuned === l) return; const [w, b] = LEVELS[l - 1].room, d = Math.min(.95, sixteenth(l) * 3);
    if (!tuned) { echo.delayTime.value = d; wet.gain.value = w; back.gain.value = b; } else { [wet, back].forEach(n => { n.gain.cancelScheduledValues(t); n.gain.setTargetAtTime(0, t, .012); }); echo.delayTime.cancelScheduledValues(t); echo.delayTime.setValueAtTime(d, t + .09); wet.gain.setTargetAtTime(w, t + .1, .03); back.gain.setTargetAtTime(b, t + .1, .03); }
    tuned = l; };

  // Everything that sounds on one sixteenth note of one level
  const at = (l, n, t) => {
    const Z = LEVELS[l - 1], bar = (n / 16 | 0) % Z.chords.length, s = n % 16, { b, t: ch } = Z.chords[bar], L = sixteenth(l), sw = s % 2 ? t + L * Z.swing : t;
    if (!gate || gate.lv !== l) { shut(gate, t, .05); gate = open(l); } tuneEcho(l, t);
    const [box, low, drum, pad, arp, solo] = gate, feet = Z.feet[bar], [one, two] = Z.steps, hush = feet && s >= one;   // the low parts hold their breath for the footsteps
    if (!turn) Z.tune[bar].forEach(([st, m, len]) => { if (st !== s) return; play.box(l, l === 3 && bar < 8 ? m - 12 : m, sw, box, len < 2); if (on[5]) play.lead(l, m, prev || m, sw, len * L * (l === 1 ? .7 : .94), solo); prev = m; });
    if (feet && s === one) play.foot(feet[0], sw, [.2, .26, .19][l - 1], [.22, .3, .28][l - 1], [1000, 1250, 1600][l - 1], box);
    if (feet && s === two) play.foot(feet[1], sw, [.6, .85, .3][l - 1], [.25, .35, .32][l - 1], [1100, 1400, 1800][l - 1], box);
    const nb = Z.chords[(bar + 1) % Z.chords.length].b;
    if (l === 1) {
      if (s % 4 === 0 && !hush) play.toe([b + 12, ch[1] - 12, b + 12, ch[0] - 12][s / 4], t, s % 8 ? .27 : .34, box);
      const hop = { 0: b, 3: b + 12, 8: b, 14: nb + (nb > b ? -1 : 1) }[s]; if (on[1] && hop !== undefined && !hush) play.bass(1, hop, hop, sw, L * 1.5, low);
      if (on[2]) {
        if (s === 0 || (s === 10 && bar % 2 === 0)) play.thud(t, .46, drum); if (s === 4 || s === 12) { noise(t, .12, .34, 'bandpass', 1900, drum, 1.6); noise(t + .012, .09, .2, 'bandpass', 2700, drum, 1.6); }
        if (s % 4 === 2 || s === 15) noise(sw, .09, .085, 'highpass', 6500, drum); if (bar % 4 === 3 && s >= 13) play.drop(76 - (s - 13) * 5, sw, drum);
      }
      if (on[3] && (s === 2 || s === 6 || (s === 10 && bar % 2 === 0))) play.pizz(ch, sw, pad);
      const g = { 5: 2, 6: 1, 9: 0, 13: 1, 14: 2, 15: 0 }[s]; if (on[4] && g !== undefined) play.glint(ch[g] + (s > 12 ? 24 : 12), sw, arp);
    } else if (l === 2) {
      if (s % 4 === 0) play.tick(t, s % 8, s % 8 ? 1.7 : 2.1, box); if (s === 0 || (s === 8 && !feet)) play.toe(b + 12, t, .2, box, .8); if (s === 6 && !feet) play.toe(b + 19, t, .12, box, .5);
      if (on[1]) { if (s === 0) play.bass(2, b, b + 1, t, L * 6, low); if (s === 8) play.bass(2, b, b, t, L * 2, low); if (!hush && s === 12) play.bass(2, nb > b ? b + 1 : b, b, t, L * 3.4, low); }
      if (on[2]) {
        if (s === 0 || s === 8) play.thud(t, .62, drum); if (s === 2 || s === 10) play.thud(t, .4, drum); if (s === 5) noise(t, .38, .2, 'bandpass', 900, drum, 1.2, .2); if (s === 13) noise(t, .38, .2, 'bandpass', 620, drum, 1.2, .2);
        if (s === 6 || s === 14 || (s === 15 && bar % 4 === 3)) play.drop(s === 6 ? 79 : 74, t, drum);
      }
      if (on[3] && s === 0) play.strings(ch, t, L * 15.6, 11, false, pad);
      if (on[4] && s % 3 === 2) play.drip(ch[[2, 1, 0, 2, 1][(s - 2) / 3]] + (s < 8 ? 24 : 12), t, arp);
    } else {
      if (s === 0 || s === 8) play.heart(t, .8, box); if (s === 3 || s === 11) play.heart(t, .5, box);
      if (s % 2 === 0) play.toe([b + 12, ch[1] - 12, ch[2] - 12, b + 12, ch[1] - 12, ch[2] - 12, b + 12, ch[1] - 12][s / 2], t, s % 6 ? .12 : .19, box);
      if (on[1] && [0, 2, 3, 6, 8, 10, 11].includes(s)) play.bass(3, b + (s === 3 || s === 11 ? 12 : 0), b + (s === 3 || s === 11 ? 12 : 0), t, L * 1.6, low);
      if (on[2]) {
        if (s % 4 === 0) play.thud(t, .8, drum); if (s === 4 || s === 12) noise(t, .13, .5, 'bandpass', 1300, drum); if (s % 4 === 2) noise(t, .04, .15, 'highpass', 6800, drum);
        if (bar % 2 && s > 12) noise(t, .06, .14 + (s - 12) * .07, 'bandpass', 1500, drum); if (bar % 8 === 7 && s > 7 && s < 13 && s % 2 === 0) play.drop(67 - (s - 8), t, drum);
      }
      if (on[3] && s === 0) play.strings(ch, t, L * 15.7, 1 / L, true, pad);
      if (on[4] && s % 8) play.pluck(ch[[0, 0, 1, 2, 1, 0, 1, 2][s % 8]] + (s > 8 ? 12 : 0), t, arp);
    }
  };

  // Between levels. Down: one low voice sinks into the new key. Up: the chord that leads home climbs, note by note.
  // 0 is the original tune, in C. The old level fades from the first moment, so the new chord never fights the old one.
  const LEAD = { 0: [67, 71, 74, 77], 1: [67, 71, 74, 77], 2: [64, 68, 71, 74] };   // G B D F goes home to C, E G# B D to A minor
  const bridge = (from, to, t, end) => {
    const was = gate, d = end - t; gate = open(to || 1); if (was && from) was.forEach(n => { n.gain.cancelScheduledValues(t); n.gain.setTargetAtTime(0, t, d * .28); });
    if (to > from) { const a = from ? LEVELS[from - 1].home : 72, z = LEVELS[to - 1].home, g = swell(t, .05, .2, d + .16, .15), f = filt('lowpass', 1500, 3, g); g.connect(gate[0]); f.frequency.setValueAtTime(1800, t); f.frequency.exponentialRampToValueAtTime(500, end); [-9, 9].forEach(c => { const o = osc('sawtooth', hz(a), t, d + .16, f, c); o.frequency.setValueAtTime(hz(a), t + d * .25); o.frequency.exponentialRampToValueAtTime(hz(z === a ? z - 12 : z), end); }); }
    else LEAD[to].forEach((m, i) => { const s = t + d * i / 4; [0, 12].forEach(k => { const g = env(s, .004, k ? .17 : .1, .55); g.connect(gate[0]); osc(k ? 'sine' : 'triangle', hz(m + k), s, .55, g); }); });
    const fresh = gate; gate = was; return fresh;
  };
  const resume = () => Math.ceil(step / 64) * 64 % (LEVELS[lv - 1].chords.length * 16);   // coming back soon goes on at the next four-bar phrase
  const halt = () => { clearInterval(timer); timer = null; gate = null; live = []; };
  const pump = () => {
    if (ctx.state !== 'running') return; const now = ctx.currentTime; if (next < now - .3) next = now + .05;
    while (next < now + .14) {
      if (turn && turn.wait-- <= 0) {
        const { to, fresh } = turn; turn = null; place[lv - 1] = resume(); shut(gate, next - .01, .045);
        if (!to) { shut(fresh, next, .09); left = now; halt(); return; }
        gate = fresh; gate.lv = to; lv = to; step = place[lv - 1]; prev = 0;
      }
      at(lv, step, next); if (step % 4 === 0) { live = live.filter(x => x.end > now); old = old.filter(x => x.off + .1 > now || x.g.forEach(n => n.disconnect())); if (beat) { const s = step; setTimeout(() => beat?.(s), Math.max(0, (next - now) * 1000)); } }
      step = (step + 1) % (LEVELS[lv - 1].chords.length * 16); next += sixteenth(lv);
    }
  };
  const fit = n => Math.max(1, Math.min(3, Math.round(n) || 1));
  // The change falls on the first beat that leaves room for the bridge. Asked again before then, the first bridge fades and the right one is built.
  const head = n => {
    const t = Math.max(next, ctx.currentTime + .02), L = sixteenth(lv);
    if (turn) { if (turn.to === n) return turn.end; shut(turn.fresh, t, .03); turn = null; }
    if (n === lv) { gate.forEach((g, i) => { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(LEVELS[lv - 1].trim[i], t, .05); }); return t; }
    let wait = (4 - step % 4) % 4; while (wait * L < .3) wait += 4;
    const end = t + wait * L; turn = { to: n, wait, end, fresh: bridge(lv, n, t, end) }; return end;
  };

  return {
    PARTS: ['Music box', 'Bouncy bass', 'Toy drums', 'Synth chords', 'Sparkle arp', 'Lead synth'], bars: LEVELS.map(l => l.chords.length), bpm: LEVELS.map(l => l.bpm), at,
    play(n, when, bar) {
      if (timer) return this.level(n || lv); lv = fit(n || lv); prev = 0; turn = null; gate = null; const t = Math.max(when || 0, ctx.currentTime + .08); if (t - left > 15) place.fill(0);
      if (bar >= 0) { step = (bar | 0) % 16 * 16; next = t; gate = open(lv); } else { step = place[lv - 1]; next = t + .45; gate = bridge(0, lv, t, next); } gate.lv = lv; timer = setInterval(pump, 30);
    },
    level(n) { n = fit(n); if (timer) head(n); else lv = n; },
    stop(home) {
      if (!timer) return ctx.currentTime; if (home) return head(0); place[lv - 1] = resume(); left = ctx.currentTime;
      const t = ctx.currentTime, g = gate, f = turn?.fresh; turn = null; shut(g, t, .04); shut(f, t, .04); halt();
      [wet, back].forEach(n => { n.gain.cancelScheduledValues(t); n.gain.setTargetAtTime(0, t, .05); }); tuned = -1; return t;   // the echo stops too
    },
    get playing() { return !!timer; }, get bar() { return step / 16 | 0; },
    onBeat(f) { beat = f; },
    part(i, v, now) { on[i] = v; const g = bus[i].gain, t = ctx.currentTime; if (now) { g.cancelScheduledValues(t); g.value = v ? mix[i] : 0; } else { g.cancelScheduledValues(t); g.setTargetAtTime(v ? mix[i] : 0, t, .12); } },
    volume(v) { master.gain.setTargetAtTime(v, ctx.currentTime, .15); },
  };
};
