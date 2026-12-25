// The Smallest Orchestra, the picture book's own tune: a big slow theme for whatever is in the toy cupboard. Played live by the browser, no audio files.
// 24 bars in F. The tune is a gate on a spring: up a step, down a third, and then a leap that opens wider each time it comes
// round (a fifth, a sixth, a seventh) and settles back one step. At the top it closes again, leap by leap, and goes home.
//   bars 1-4 toy piano alone   5-8 recorder and glockenspiel   9-12 a rubber band joins, a roll on the pans, silence, one squeak
//   bars 13-16 the kazoos      17-20 the highest note          21-24 home, and quiet again
window.makeToys = (ctx, out = ctx.destination) => {
  const BARS = 24, STEPS = BARS * 16, bpm = 88;
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] ? -1 : 0) + 12 * (+m[3] + 1); };
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  // One string per bar: start step (of 16), note, length in steps
  const line = a => a.map(b => b ? b.split(' ').map(x => { const [, s, n, l] = /^(\d+)([A-G][#b]?\d)\.(\d+)$/.exec(x); return [+s, midi(n), +l]; }) : []);
  const none = n => Array(n).fill('');

  // The tune, where the kazoos play it. Toy piano, recorder and glockenspiel play it higher.
  const tune = line([
    '0A4.8 8Bb4.4 12G4.4', '0D5.12 12C5.4', '0G4.8 8A4.4 12Bb4.4', '0C5.15',
    '0A4.8 8Bb4.4 12G4.4', '0E5.12 12D5.4', '0Bb4.8 8C5.4 12D5.4', '0A4.13',
    '0F4.4 4A4.4 8D5.8', '0E4.4 4A4.4 8C5.8', '0G4.4 4Bb4.4 8D5.8', '0E5.8',
    '0A4.8 8Bb4.4 12G4.4', '0F5.12 12E5.4', '0C5.8 8D5.4 12F5.4', '0G5.15',
    '0A5.12 12C5.4', '0G5.12 12C5.4', '0F5.12 12D5.4', '0C5.15',
    '0A4.8 8Bb4.4 12G4.4', '0D5.12 12C5.4', '0Bb4.8 8G4.4 12E4.4', '0F4.13',
  ]);
  // A second kazoo that moves while the tune holds still
  const second = line([...none(13), '4D5.4 8C5.4 12Bb4.4', '', '4C5.2 6D5.2 8E5.6', '4F5.2 6E5.2 8D5.4', '4C5.2 6D5.2 8E5.4', '', '4F4.4 8E4.4 12G4.2 14Bb4.2', '', '4F4.4 12Eb4.4', '', '4C5.2 6Bb4.2 8A4.6']);
  // The toy piano's left hand while it is alone
  const alone = line(['0F4.6 4C5.4 8G4.4 12Bb4.4', '0F4.6 4A4.4 8F5.4', '0G4.6 4Bb4.4 8C5.4 12E5.4', '0C5.4 4F5.4 8E5.6']);
  // Glockenspiel answers, in the gaps of the tune
  const answer = line([...none(3), '12C7.4', '', '4A6.2 6D7.2 8A6.4', '', '4C6.2 6F6.2 8A6.4', '12F6.2 14A6.2', '12E6.2 14G6.2', '12Bb6.2 14G6.2', '4G6.4', '', '4D6.2 6Bb6.2 8G6.4', '', '4C6.2 6D6.2 8E6.2 10G6.2 12C7.4', '4D6.2 6F6.2 8A6.4', '4E6.2 6G6.2 8C7.4', '', '4F6.2 6G6.2 8E6.2 10G6.2 12Bb6.4', '', '4A6.2 6C7.2 12Eb7.4', '', '8A6.4']);
  const bass = line([...none(4), '0F3.8 8E3.8', '0D3.12 12D3.4', '0Bb2.8 8C3.8', '0F3.12 12E3.4', '0D3.8 8D3.8', '0C3.8 8C3.8', '0Bb2.8 8Bb2.8', '0C3.8',
    '0F2.8 8G2.8', '0Bb2.8 8C3.8', '0D3.8 8Bb2.8', '0C3.15', '0Bb2.12 12Bb2.4', '0C3.12 12C3.4', '0D3.8 8G2.8', '0C3.8 8C3.7', '0F2.8 8G2.8', '0A2.8 8A2.8', '0Bb2.8 8C3.8', '0F2.13']);
  // Two chords to a bar
  const F = 'A3 C4 F4', FA = 'C4 F4 A4', AM = 'A3 C4 E4', C = 'C4 E4 G4', C7 = 'Bb3 E4 G4', SUS = 'C4 F4 G4', DM = 'A3 D4 F4', D2 = 'D4 F4 A4', BB = 'Bb3 D4 F4', OPEN = 'A3 D4 A4', HANG = 'C4 G4 Bb4', GM = 'Bb3 D4 G4';
  const chords = [F, C7, F, F, GM, C7, SUS, C, F, C, OPEN, OPEN, BB, C7, F, AM, DM, DM, AM, AM, GM, GM, C7, C7, F, C, BB, HANG, D2, BB, SUS, C, D2, D2, C, C, D2, GM, SUS, C7, F, C, FA, FA, BB, C7, F, F].map(c => c.split(' ').map(midi));
  // How loud each bar is played
  const force = [.8, .84, .9, .8, .82, .88, 1, .86, .78, .8, .88, .98, 1.22, 1.02, 1.04, 1.04, 1.26, 1.12, 1.04, .98, 1.08, .98, .9, .74];
  // Pans: step, pan (0 is F, 1 is C), force. A roll is a row of small hits.
  const pans = { 11: [8, 9, 10, 11, 12, 13, 14, 15].map((s, i) => [s, 1, .12 + i * .045]), 12: [0, 1, 2, 3, 4, 5, 6, 7].map((s, i) => [s, 1, .4 + i * .075]), 13: [[0, 0, 1], [8, 1, .7]], 14: [[0, 0, .8], [12, 1, .5], [14, 1, .6]], 15: [[0, 0, .85], [8, 0, .6]], 16: [[0, 1, .9], [8, 1, .4], [10, 1, .45], [12, 1, .55], [13, 1, .55], [14, 1, .65], [15, 1, .75]],
    17: [[0, 0, 1], [12, 0, .6]], 18: [[0, 1, .95], [12, 1, .6]], 19: [[0, 0, .9], [8, 0, .6]], 20: [[0, 1, .9], [8, 1, .45], [10, 1, .5], [12, 1, .6], [14, 1, .7]], 21: [[0, 0, 1], [8, 1, .6]], 22: [[0, 0, .8], [12, 0, .5], [14, 0, .5]], 23: [[0, 0, .75], [8, 1, .7]], 24: [[0, 0, .75]] };

  // Volume, a compressor much like the song's, and a soft ceiling that is a straight line until it is nearly full
  const master = ctx.createGain(), squash = ctx.createDynamicsCompressor(), roof = ctx.createWaveShaper();
  master.gain.value = .5; squash.threshold.value = -16; squash.ratio.value = 3; squash.attack.value = .012; squash.release.value = .3;
  roof.curve = Float32Array.from({ length: 2049 }, (_, i) => { const x = i / 1024 - 1, a = Math.abs(x); return .92 * Math.sign(x) * (a < .6 ? a : .6 + .27 * Math.tanh((a - .6) / .27)); });
  master.connect(squash).connect(roof).connect(out);

  // Noise that is the same every time, and a wooden room made from it once
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 1073741823 - 1;
  const hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); { const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd(); }
  const room = ctx.createBuffer(2, ctx.sampleRate * 1.8 | 0, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = room.getChannelData(c), n = d.length; let y = 0; for (let i = 0; i < n; i++) { const s = i / ctx.sampleRate, k = .5 - .36 * i / n; y += k * (rnd() - y); d[i] = y * Math.min(1, s / .012) * Math.exp(-s * 3.4) * (1 - i / n); } }
  const wave = a => ctx.createPeriodicWave(new Float32Array(a.length + 1), Float32Array.from([0, ...a]));
  const PIPE = wave([1, .09, .17, .03, .05, .012, .015]), HONK = wave([.55, .8, .9, .75, .6, .62, .6, .5, .4, .33, .26, .2, .15, .12, .1, .08]), TINE = wave([1, .3, .05, .06, 0, .02]);

  // One stage per performance: seats for the players, the room, and a curtain. A stop closes that curtain and strikes the set.
  // Each seat: left or right, how much room, how loud
  const SEATS = { toy: [-.25, .3, 1.6], glock: [.35, .4, 1.8], pipe: [.15, .38, 1.15], kazoo: [-.1, .3, 1.5], second: [.4, .34, 1.2], low: [0, .14, 1.15], band: [-.35, .2, 1.4], pots: [.1, .24, 1.7], squeak: [.45, .5, 1.6] };
  let stage = null;
  const open = () => {
    const st = { live: new Set(), shut: false, out: ctx.createGain(), seat: {} }, wet = ctx.createConvolver(); wet.normalize = true; wet.buffer = room;
    wet.connect(st.out); st.out.connect(master);
    for (const k in SEATS) { const [pan, send, level] = SEATS[k], g = ctx.createGain(), s = ctx.createGain(); g.gain.value = level; s.gain.value = send * 2.2; if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p).connect(st.out); } else g.connect(st.out); g.connect(s).connect(wet); st.seat[k] = g; }
    // The kazoo's nose: less chest, more honk
    for (const k of ['kazoo', 'second']) { const a = filt('peaking', 1150, 1.1, st.seat[k]), b = filt('peaking', 2700, 1.4, a); a.gain.value = 5; b.gain.value = 7; st.seat[k] = b; }
    return st;
  };
  const strike = st => { st.shut = true; if (!st.live.size) st.out.disconnect(); };
  const run = (n, t, end) => { const st = stage; st.live.add(n); n.onended = () => { st.live.delete(n); if (st.shut && !st.live.size) st.out.disconnect(); }; n.start(t); n.stop(end); return n; };

  const env = (t, a, peak, len) => { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + len); return g; };
  // A breath: in slowly, a little fuller by the middle, and gone by the end. The very last chord takes two seconds to go
  const breath = (t, a, peak, len, fall) => { if (len > 4) fall = 2.2; const g = ctx.createGain(), p = g.gain; a = Math.min(a, len * .4); p.setValueAtTime(0, t); p.linearRampToValueAtTime(peak * .8, t + a); p.linearRampToValueAtTime(peak, t + Math.max(a + .01, len * .55)); p.linearRampToValueAtTime(peak * .84, t + len - fall); p.linearRampToValueAtTime(0, t + len); return g; };
  const osc = (type, f, t, len, to, cents = 0) => { const o = ctx.createOscillator(); if (typeof type === 'string') o.type = type; else o.setPeriodicWave(type); o.frequency.setValueAtTime(f, t); o.detune.setValueAtTime(cents, t); o.connect(to); return run(o, t, t + len + .02); };
  const filt = (type, f, q, to) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; };
  const noise = (g, t, len, type, f, q, to) => { const s = ctx.createBufferSource(); s.buffer = hiss; s.loop = true; s.connect(filt(type, f, q, g)); g.connect(to); return run(s, t, t + len + .02); };
  // Late vibrato, shared by the voices of one note
  const wobble = (voices, t, len, rate, cents) => { if (len < .8) return; const v = ctx.createOscillator(), d = ctx.createGain(); v.frequency.value = rate; d.gain.setValueAtTime(0, t); d.gain.setValueAtTime(0, t + .3); d.gain.linearRampToValueAtTime(cents, t + Math.min(len, 1.1)); v.connect(d); voices.forEach(o => d.connect(o.detune)); run(v, t, t + len + .02); };

  const play = {
    toy(m, t, v, to, ring = 1.2) { const f = hz(m), len = ring * (700 / f) ** .4, g = env(t, .003, .2 * v, len); g.connect(to); osc(TINE, f, t, len, g); const h = env(t, .001, .05 * v, .14); h.connect(to); osc('sine', f * 5.02, t, .14, h); },
    glock(m, t, v, to) { const f = hz(m), g = env(t, .002, .13 * v, 1.5); g.connect(to); osc('sine', f, t, 1.5, g); const h = env(t, .001, .035 * v, .2); h.connect(to); osc('sine', f * 2.756, t, .2, h); },
    pipe(m, t, len, v, to) { const f = hz(m), g = breath(t, .07, .15 * v, len, .09); g.connect(to); const o = osc(PIPE, f, t, len, g, -22); o.detune.linearRampToValueAtTime(0, t + .08); wobble([o], t, len, 4.9, 11);
      const b = ctx.createGain(); b.gain.setValueAtTime(0, t); b.gain.linearRampToValueAtTime(.07 * v, t + .025); b.gain.linearRampToValueAtTime(.032 * v, t + .13); b.gain.setValueAtTime(.032 * v, t + len - .08); b.gain.linearRampToValueAtTime(0, t + len); noise(b, t, len, 'bandpass', f * 2, 1.6, to); },
    // Several people humming: each slides up into the note, and the sound opens as they lean on it
    kazoo(m, t, len, v, to, voices, bright = 1) { const g = breath(t, bright > 1 ? .05 : .09, .1 * v, len, .1); g.connect(to); const f = filt('lowpass', 800, .9, g), q = f.frequency; q.setValueAtTime(700, t); q.linearRampToValueAtTime(2300 * bright * v, t + Math.min(.25, len * .5)); q.linearRampToValueAtTime(3100 * bright * v, t + len * .6); q.linearRampToValueAtTime(1000, t + len);
      const os = voices.map(([type, up, cents]) => { const o = osc(type, hz(m + up), t, len, f, cents - 55); o.detune.linearRampToValueAtTime(cents, t + .09); return o; }); if (bright > .85) wobble(os, t, len, 5.4, 12); },
    band(m, t, len, v, to) { const g = env(t, .004, .3 * v, len); g.connect(to); const f = filt('lowpass', 1500, 2, g); f.frequency.setValueAtTime(1900, t); f.frequency.exponentialRampToValueAtTime(420, t + len * .7); const o = osc('sawtooth', hz(m), t, len, f, 30); o.detune.exponentialRampToValueAtTime(1, t + .07); osc('triangle', hz(m + 12), t, len, f); },
    // A saucepan tuned like a kettledrum. The upper rings are all F or C, so it never argues with the chord.
    pan(which, t, v, to, small) { const f = which ? 130.8 : 87.3, len = small ? .3 : .9; [[1, .5, len], [2, .36, len * .9], [4, .24, len * .5], [which ? 8 : 12, .08, .2]].slice(small ? 1 : 0).forEach(([k, a, l]) => { const g = env(t, .003, a * v, l); g.connect(to); const o = osc('sine', f * k * (k < 5 ? 1.09 : 1), t, l, g); if (k < 5) o.frequency.exponentialRampToValueAtTime(f * k, t + .05); });
      if (!small) noise(env(t, .002, .2 * v, .09), t, .09, 'bandpass', 900, .8, to); },
    lids(t, v, to) { noise(env(t, .004, .2 * v, 1.7), t, 1.7, 'highpass', 5200, .6, to); noise(env(t, .003, .15 * v, .7), t, .7, 'bandpass', 2400, 1.2, to); },
    tamb(t, v, to) { [0, .022, .05].forEach((d, i) => noise(env(t + d, .002, .11 * v * [1, .5, .7][i], .06 + i * .03), t + d, .06 + i * .03, 'highpass', 7800, .8, to)); },
    // The leading note is left hanging, and this finds the home note for everybody
    squeak(t, to) { const g = ctx.createGain(), p = g.gain; p.setValueAtTime(0, t); p.linearRampToValueAtTime(.11, t + .02); p.setValueAtTime(.11, t + .19); p.linearRampToValueAtTime(0, t + .27); g.connect(to); [['triangle', 1, 1], ['sine', 2, 1]].forEach(([w, k]) => { const o = osc(w, 1318.5 * k, t, .28, g); o.frequency.setValueAtTime(1000 * k, t); o.frequency.exponentialRampToValueAtTime(1620 * k, t + .06); o.frequency.exponentialRampToValueAtTime(1396.9 * k, t + .12); o.frequency.setValueAtTime(1396.9 * k, t + .2); o.frequency.exponentialRampToValueAtTime(1180 * k, t + .27); }); },
  };
  const LEAD = [['sawtooth', 0, 6], [HONK, 0, -6], ['sawtooth', -12, 2]], PAIR = [['sawtooth', 0, 5], ['sawtooth', 0, -6]], ONE = [['sawtooth', 0, 0]], TUBA = [['sawtooth', 0, 4], ['sawtooth', 12, -4]];

  let step = 0, next = 0, timer = null, beat = null, once = false, over = 0; const calls = new Set();
  // The band leans back a little in the silence and at the end, and more so when it is the real ending
  const pace = n => { const b = n >> 4, late = n % 16 > 7; return b === 11 ? (late ? 1.22 : 1.06) : b === 15 ? (late ? 1.05 : 1) : b === 22 ? (late ? 1.08 : 1.02) * (once ? 1.12 : 1) : b === 23 ? 1.08 : 1; };
  const sixteenth = () => 15 / bpm;
  // Everything that sounds on one sixteenth note
  const at = (n, t) => {
    if (!stage) stage = open();
    n %= STEPS; const S = stage.seat, s = n % 16, bar = n >> 4, no = bar + 1, L = sixteenth() * pace(n), end = once && no === 24, v = end ? 1.15 : force[bar];
    // Nobody is quite together: up to 9 ms late, the same way every time
    const late = k => t + (((n * 73 + k * 151) % 97) / 97) * .009, big = no > 12, ch = chords[bar * 2 + (s >> 3)];
    tune[bar].forEach(([st, m, l]) => { if (st !== s) return; const len = end ? 4.6 : l * L;
      if (no < 5) play.toy(m + 12, late(1), 1.3 * v, S.toy, l > 4 ? 3.4 : 2.4);
      else if (!big) { play.pipe(m + 12, late(2), len * .96, v, S.pipe); if (no > 8 && l > 4) play.glock(m + 24, late(3), .5 * v, S.glock); }
      else { play.kazoo(m, late(4), len * .97, v, S.kazoo, LEAD, 1.35); play.pipe(m + 12, late(2), len * .96, .62 * v, S.pipe); play.glock(m + 24, late(3), .75 * v, S.glock); }
    });
    if (no < 5) alone[bar].forEach(([st, m]) => { if (st === s) play.toy(m, late(5), .75 * v, S.toy, 2.2); });
    second[bar].forEach(([st, m, l]) => { if (st === s) play.kazoo(m, late(6), end ? 4 - st * L : l * L * .95, .62 * v, S.second, PAIR, .9); });
    answer[bar].forEach(([st, m]) => { if (st === s) play.glock(m, late(7), (big ? .7 : .62) * v, S.glock); });
    bass[bar].forEach(([st, m, l]) => { if (st !== s) return; if (big) play.kazoo(m, late(8), end ? 4.6 : l * L * .94, 1.25 * v, S.low, TUBA, .5); else play.band(m, late(8), .9, (no < 9 ? .7 : .95) * v, S.band); });
    if (end && !s) play.kazoo(77, late(14), 4.6, .8 * v, S.kazoo, PAIR);
    // Kazoo chords: far away in bars 11 and 12, then all of them
    if (no > 10 && s % 8 === 0 && !(no === 12 && s)) { const same = s === 0 && chords[bar * 2 + 1] === ch, len = end ? 4.6 : (same && no !== 12 ? 16 : 8) * L * .95, soft = no === 11 ? .32 : no === 12 ? .8 : .56; if (!(s === 8 && chords[bar * 2] === ch)) ch.forEach((m, i) => play.kazoo(m, late(9 + i), len, soft * v, S.second, big ? PAIR : ONE, big ? .8 : no === 12 ? .8 : .55)); }
    // Toy piano ripples under everyone else
    if (no > 4 && no < 24 && s % 2 === 0 && !(no === 12 && s > 6)) play.toy(ch[[0, 1, 2, 1][s / 2 % 4]] + 12 + (big && s % 8 > 3 ? 12 : 0), late(12), (big ? .5 : .55) * v * (s % 8 ? .85 : 1), S.toy);
    if (no === 24 && s > 0 && s < 9 && s % 2 === 0) play.toy([0, 77, 81, 84, 89][s / 2], late(12), .5 * v, S.toy);
    (pans[no] || []).forEach(([st, p, f]) => { if (st === s) play.pan(p, t, f * .9, S.pots, (f < .8 && no < 24) || no === 12); });
    if (s === 0 && (no === 13 || no === 17 || no === 21 || end)) play.lids(t, no === 17 ? 1 : .8, S.pots);
    if (no > 8 && no < 12 && s === 8) play.tamb(t, .5, S.pots); if (big && no < 24 && s % 4 === 0 && s) play.tamb(late(13), s === 8 ? .5 : .85, S.pots); if (big && no < 23 && s === 14) play.tamb(late(13), .5, S.pots);
    if (no === 12 && s === 12) play.squeak(t, S.squeak);
  };
  const curtain = () => { clearInterval(timer); timer = null; calls.forEach(clearTimeout); calls.clear(); const st = stage; stage = null; return st; };
  const pump = () => {
    if (ctx.state !== 'running') return; const now = ctx.currentTime;
    if (over) { if (now > over) { over = 0; strike(curtain()); } return; }
    if (next < now - .3) next = now + .05;
    while (next < now + .14 && !over) {
      at(step, next); if (beat && step % 4 === 0) { const s = step, id = setTimeout(() => { calls.delete(id); beat?.(s); }, Math.max(0, (next - now) * 1000)); calls.add(id); }
      next += sixteenth() * pace(step); step++; if (step === STEPS) { step = 0; if (once) over = next + 4; }
    }
  };
  let secs = 0; for (let n = 0; n < STEPS; n++) secs += sixteenth() * pace(n);

  return {
    name: 'The Smallest Orchestra', bars: BARS, bpm, secs, at,
    // Loops. play(true) plays once and ends on a long last chord.
    play(o) { if (timer) return; once = o === true; over = 0; step = 0; if (stage) strike(stage); stage = open(); next = ctx.currentTime + .08; timer = setInterval(pump, 30); },
    stop() {
      const st = curtain(); over = 0; if (!st) return; const t = ctx.currentTime, d = ctx.state === 'running' ? .26 : 0, g = st.out.gain;
      g.cancelScheduledValues(t); g.setValueAtTime(1, t); g.linearRampToValueAtTime(0, t + d); st.live.forEach(o => o.stop(t + d + .02)); strike(st);
    },
    get playing() { return !!timer; },
    volume(v) { master.gain.setTargetAtTime(v, ctx.currentTime, .15); },
    onBeat(f) { beat = f; },
  };
};
