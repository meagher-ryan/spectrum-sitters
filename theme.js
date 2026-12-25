// The Big Gate, the tune of the title screen: 20 slow bars for a make-believe orchestra, played live by the browser. No audio files.
// A lone horn, then strings, then a hush, then the gates swing open. The tune swings too: down a fifth, up a fifth, wider each time.
window.makeTheme = (ctx, out = ctx.destination) => {
  const BPM = 78, BARS = 20, END = BARS * 16, KEY = 3; // written in C, sounds in E flat
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] ? -1 : 0) + 12 * (+m[3] + 1) + KEY; };
  const hz = m => 440 * 2 ** ((m - 69) / 12); let L = 15 / BPM; // one step

  // One string per bar: start step (of 16), note, length in steps
  const tune = [
    '0G4.8 8C4.6 14D4.2', '0A4.12 12B4.4', '0C5.8 8F4.6 14G4.2', '0D5.13',
    '0G4.8 8C4.6 14D4.2', '0D5.8 8C5.6 14A4.2', '0G4.8 8B4.4 12D5.4', '0C5.13',
    '0C5.4 4Eb5.8 12D5.4', '0Bb4.4 4D5.8 12C5.4', '0Ab4.4 4F5.8 12Eb5.4', '0D5.7 7G4.1 8A4.1 9B4.1 10C5.1 11D5.1 12E5.1 13F5.1',
    '0G5.8 8C5.6 14D5.2', '0A5.12 12B5.4', '0C6.8 8F5.6 14G5.2', '0E5.8 8D5.7',
    '0G4.8 8C4.6 14D4.2', '0D5.8 8C5.6 14A4.2', '0G4.8 8B4.4 12D5.4', '0C5.15',
  ];
  // A second horn that fills the long notes
  const under = [
    '', '', '', '', '0E4.16', '0F4.8 8D4.8', '0C4.8 8B3.8', '0E4.13', '', '', '', '',
    '0E4.16', '4C4.4 8F4.4 12G4.4', '0Ab4.8 8Bb4.8', '0G4.8 8F4.8', '0E4.16', '0F#4.16', '0E4.8 8F4.8', '0F4.6 6E4.9',
  ];
  // start step : bass / strings / choir
  const chords = [
    '0:C3/C3,G3/', '0:C3/C3,G3/', '0:C3/C3,G3,G5/', '0:G2/G3,C4,G5/ 8:G2/G3,B3,G5/',
    '0:C3/E3,G3,C4/ 8:E3/E3,G3,C4/', '0:F2/F3,A3,C4/', '0:G2/G3,C4,D4/ 8:G2/G3,B3,D4/', '0:C3/G3,C4,E4/',
    '0:Ab2/Ab3,C4,Eb4/Eb4,Ab4', '0:Bb2/Bb3,D4,F4/D4,F4', '0:F2/Ab3,C4,F4/F4,C5', '0:G2/G3,C4,D4,G4/G4,C5 8:G2/G3,B3,D4,F4/G4,B4',
    '0:C2/G3,C4,E4,G4/E4,G4,C5 8:E2/G3,C4,E4,G4/E4,G4,C5', '0:F2/A3,C4,F4,A4/F4,A4,C5 12:G2/B3,D4,G4,B4/G4,B4,D5', '0:Ab2/Ab3,C4,Eb4,Ab4/Ab4,C5,Eb5 8:Bb2/Bb3,D4,F4,Bb4/Bb4,D5,F5', '0:C3/G3,C4,E4,G4/G4,C5,E5 8:G2/G3,C4,D4,G4/G4,C5,D5 12:G2/G3,B3,D4,G4/G4,B4,D5',
    '0:C2/G3,C4,E4,G4/G4,C5,E5 8:E2/G3,C4,E4,G4/G4,C5,E5', '0:F#2/A3,C4,D4,F#4/F#4,A4,D5', '0:G2/G3,C4,D4,G4/G4,C5,D5 8:G2/G3,B3,D4,F4/G4,B4,D5', '0:C2/G3,C4,F4/G4,C5 6:C2/G3,C4,E4/G4,C5',
  ];
  // How loud each part plays, bar by bar, 0 to 9. Notes glide from one bar's number to the next.
  const DYN = Object.fromEntries(Object.entries({
    horn:   '7777 0000 0000 8888 7665', violin: '0000 6666 0006 8998 7664', voice: '0000 0000 7777 0000 0000', under: '0000 4454 0000 7777 6543',
    pad:    '4455 5554 3346 8888 7653', bass:   '3444 4554 3346 8888 7653', choir: '0000 0000 3446 8988 7642', harp:  '0000 4444 0000 6666 6430',
  }).map(([k, v]) => [k, [...v.replace(/ /g, '')].map(Number)]));
  const DRUM = { 128: ['C2', .3], 144: ['C2', .34], 160: ['C2', .4], 168: ['C2', .46], 192: ['C2', 1], 220: ['G2', .6], 224: ['C3', .8], 240: ['C3', .7], 248: ['G2', .7], 254: ['G2', .5], 256: ['C2', .9], 288: ['G2', .55], 304: ['C2', .4] };
  const BOX = [[0, 'G6'], [4, 'C6'], [7, 'D6'], [8, 'A6']]; // the wink: the big tune on a toy music box

  // Lay every note out on one long list, tying chord notes that do not move
  const list = Array.from({ length: END }, () => []);
  const lay = (part, rows, shift = () => 0) => rows.forEach((row, bar) => DYN[part][bar] && row && row.split(' ').forEach(x => { const [, s, n, l] = /^(\d+)([A-G][#b]?\d)\.(\d+)$/.exec(x); list[bar * 16 + +s].push({ part, m: midi(n) + shift(bar), len: +l }); }));
  lay('horn', tune, b => b > 11 && b < 16 ? -12 : 0); lay('violin', tune.map((r, b) => b === 11 ? r.slice(6) : r), b => b === 16 ? 12 : 0); lay('voice', tune.map((r, b) => b === 11 ? '0D5.7' : r)); lay('under', under);
  const cells = chords.flatMap((row, bar) => row.split(' ').map(x => { const [s, r] = x.split(':'), [b, p, c] = r.split('/').map(y => y ? y.split(',').map(midi) : []); return { n: bar * 16 + +s, bass: b, pad: p, choir: c }; }));
  cells.forEach((c, i) => c.len = (cells[i + 1]?.n ?? END) - c.n - (c.n === 184 ? 2 : 0)); // everyone stops for one breath before the gates open
  ['bass', 'pad', 'choir'].forEach(part => { let tied = new Map(); cells.forEach(c => { const now = new Map(); if (DYN[part][c.n / 16 | 0]) c[part].forEach(m => { const o = c.n % 64 && tied.get(m); if (o) { o.len += c.len; now.set(m, o); } else { const e = { part, m, len: c.len }; list[c.n].push(e); now.set(m, e); } }); tied = now; }); });
  cells.forEach(c => { const pool = [...c.pad, ...c.pad.map(m => m + 12), ...c.pad.map(m => m + 24)]; for (let s = c.n; s < c.n + c.len; s += 2) if (DYN.harp[s / 16 | 0] && (s < 192 || s % 16)) list[s].push({ part: 'harp', m: pool[[1, 2, 3, 4, 5, 4, 3, 2][s % 16 / 2]] + (s > 190 ? 12 : 0), len: 2 }); });

  // Shared room and output
  const master = ctx.createGain(), squash = ctx.createDynamicsCompressor(), room = ctx.createConvolver(), wet = ctx.createGain(), sum = ctx.createGain(), roof = ctx.createWaveShaper(); // sum holds the mix, master the volume
  master.gain.value = .5; squash.threshold.value = -10; squash.knee.value = 12; squash.ratio.value = 3; squash.attack.value = .012; squash.release.value = .3; wet.gain.value = .5;
  sum.gain.value = .58; room.connect(wet).connect(sum); sum.connect(master); master.connect(squash).connect(roof).connect(out);
  // A soft ceiling: a straight line until it is nearly full, so the loudest setting never clips
  roof.curve = Float32Array.from({ length: 2049 }, (_, i) => { const x = i / 1024 - 1, a = Math.abs(x); return .94 * Math.sign(x) * (a < .6 ? a : .6 + .27 * Math.tanh((a - .6) / .27)); });
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 1073741823 - 1;
  { const sr = ctx.sampleRate, b = ctx.createBuffer(2, sr * 1.9 | 0, sr); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let low = 0; for (let i = 0; i < d.length; i++) { const x = i / sr; low += (rnd() - low) * (.55 * Math.exp(-x * 1.6) + .06); d[i] = x < .018 ? 0 : low * Math.exp(-x * 3.1) * Math.min(1, (d.length - i) / sr / .3); } } room.buffer = b; }
  const hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); { const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd(); }

  const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  const filt = (type, f, q, to, db) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; if (db) n.gain.value = db; n.connect(to); return n; };

  // One rig per play, so a stopped one can fade while the next begins
  let rig = null, fin = false;
  const keep = (o, t, end) => { const r = rig, e = { o, end }; r.live.add(e); o.onended = () => { r.live.delete(e); o.disconnect(); }; o.start(t); o.stop(end); return o; };
  const build = () => {
    const gate = gain(1, sum), r = rig = { gate, live: new Set() }; gate.connect(room);
    // Strings and choir run through two slowly drifting delays: a few players become a section
    const crowd = gain(1); crowd.connect(gain(.72, gate));
    [[.013, .47, -.6], [.021, .61, .6]].forEach(([d, rate, side]) => { const dl = ctx.createDelay(.1), w = ctx.createOscillator(), depth = gain(.0013, dl.delayTime), pan = ctx.createStereoPanner?.() || gain(1); dl.delayTime.value = d; w.frequency.value = rate; w.connect(depth); keep(w, ctx.currentTime, 1e6); if (pan.pan) pan.pan.value = side; crowd.connect(dl).connect(gain(.36, pan)); pan.connect(gate); });
    r.vib = [4.9, 5.7].map(rate => { const v = ctx.createOscillator(); v.frequency.value = rate; keep(v, ctx.currentTime, 1e6); return v; });
    r.string = filt('highpass', 90, .5, filt('peaking', 1300, .8, crowd, -3));
    r.brass = filt('peaking', 520, .9, filt('highpass', 120, .5, gate), 4);
    r.mouth = gain(1); [[680, 4, 1], [1120, 6, .7], [2700, 7, .3]].forEach(([f, q, v]) => r.mouth.connect(filt('bandpass', f, q, gain(v * 1.6, crowd)))); r.mouth.connect(filt('lowpass', 700, .5, gain(.35, crowd)));
    r.hum = filt('peaking', 700, 1, filt('lowpass', 1500, .6, crowd), 4);
    r.metal = filt('highpass', 2600, .5, gate);
    return r;
  };

  const level = (part, n) => { const d = DYN[part], b = Math.min(BARS - 1, n / 16 | 0), up = x => fin && x > 17 && d[x] ? Math.max(d[x], 7) : d[x]; const a = up(b), z = b + 1 < BARS ? up(b + 1) || a : a; return (a + (z - a) * Math.min(1, n / 16 - b)) / 9 * (n > END ? Math.max(.35, 1 - (n - END) / 26) : 1); };
  // A held note: loudness and brightness follow the part's numbers, with a small swell in the middle
  const hold = (part, n, t, len, to, amp, up, off, lo, hi) => {
    const last = fin && n + len >= END - 1; if (last) { len += 14; off = 2.6; } off = Math.min(off, len * L * .7);
    const g = gain(0, to), f = filt('lowpass', lo, .6, g), secs = len * L, a = Math.min(up, secs * .55), put = x => { const v = level(part, n + x / L), s = Math.sin(Math.PI * Math.min(1, x / secs)); g.gain.linearRampToValueAtTime(amp * v ** 1.5 * (.87 + .28 * s), t + x); f.frequency.linearRampToValueAtTime(lo + (hi - lo) * v * (.78 + .5 * s), t + x); };
    g.gain.setValueAtTime(0, t); f.frequency.setValueAtTime(lo * .8, t); put(a); for (let x = a + 4 * L; x < secs - .1; x += 4 * L) put(x); if (secs > a + .02) put(secs);
    const v = amp * level(part, n + len) ** 1.5 * .87; g.gain.linearRampToValueAtTime(v * .3, t + secs + off * .4); g.gain.linearRampToValueAtTime(0, t + secs + off); f.frequency.linearRampToValueAtTime(lo, t + secs + off);
    return [f, t + secs + off + .02];
  };
  const osc = (type, m, cents, t, end, to) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = hz(m); o.detune.value = cents; o.connect(to); return keep(o, t, end); };
  // A section on one note: a leader and softer desk partners, so it shimmers and does not pulse
  const desk = (m, t, end, to, mates) => [osc('sawtooth', m, 0, t, end, to), ...mates.map(([cents, v]) => osc('sawtooth', m, cents, t, end, gain(v, to)))];
  // Late vibrato, borrowed from one of the two shared wobbles
  const wobble = (o, which, cents, t, end) => { if (end - t < .8) return; const r = rig, v = r.vib[which], d = gain(0, o.detune), done = o.onended; d.gain.setValueAtTime(0, t + .28); d.gain.linearRampToValueAtTime(cents, t + .95); v.connect(d); o.onended = () => { done(); if (!r.over) v.disconnect(d); }; };
  const scoop = (os, cents, t, secs) => os.forEach(o => { const to = o.detune.value; o.detune.setValueAtTime(to - cents, t); o.detune.linearRampToValueAtTime(to, t + secs); });
  const noise = (t, len) => { const s = ctx.createBufferSource(); s.buffer = hiss; s.loop = true; return keep(s, t, t + len); };

  const play = {
    horn(m, n, t, len) { const f0 = hz(m), [f, e] = hold('horn', n, t, len * .97, rig.brass, n < 64 ? .27 : .32, .085, .24, f0 * 1.4, f0 * 6.5), os = desk(m, t, e, f, [[7, n < 64 ? .14 : .5]]); scoop(os, 28, t, .08); os.forEach(o => wobble(o, 0, 6, t, e)); },
    under(m, n, t, len) { const f0 = hz(m), [f, e] = hold('under', n, t, len - 1, rig.brass, .2, .12, .25, f0 * 1.3, f0 * 5), os = [osc('sawtooth', m, 3, t, e, f)]; os.forEach(o => wobble(o, 1, 5, t, e)); },
    violin(m, n, t, len) { const [f, e] = hold('violin', n, t, len, rig.string, .6, .13, .26, 1100, 5000), os = desk(m, t, e, f, [[-10, .38], [8, .34]]); scoop(os, 18, t, .09); os.forEach((o, i) => wobble(o, i ? 1 : 0, 12, t, e)); },
    voice(m, n, t, len) { const [f, e] = hold('voice', n, t, len * .98, rig.hum, .235, .16, .4, 700, 2400), os = desk(m, t, e, f, [[-9, .36], [12, .3]]); scoop(os, 22, t, .12); os.forEach((o, i) => wobble(o, i % 2, 15, t, e)); },
    pad(m, n, t, len) { const [f, e] = hold('pad', n, t, len, rig.string, .19, .3, .34, 600, 3000); osc('sawtooth', m, m % 3 * 4 - 4, t, e, f); },
    bass(m, n, t, len) { const [f, e] = hold('bass', n, t, len, rig.string, .29, .16, .3, 380, 1500); osc('sawtooth', m, 2, t, e, f); osc('triangle', m + 12, -3, t, e, f); },
    choir(m, n, t, len) { const [f, e] = hold('choir', n, t, len - 1.3, rig.mouth, .29, .24, .26, 900, 4200); wobble(osc('sawtooth', m, m % 4 * 4 - 6, t, e, f), m % 2, 14, t, e); },
    harp(m, n, t) { const g = gain(0, rig.gate), v = level('harp', n) ** 1.4 * .4; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(.001, t + .7); g.gain.linearRampToValueAtTime(0, t + .73); osc('triangle', m, 0, t, t + .74, g); },
    // Skin, a short knock for small speakers, and the pitch settling
    drum(m, t, v, len = 1.1) { const g = gain(0, rig.gate), k = gain(0, rig.gate); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .9, t + .009); g.gain.exponentialRampToValueAtTime(.0008, t + len); g.gain.linearRampToValueAtTime(0, t + len + .03);
      [[0, 'triangle', 1], [12.1, 'triangle', .5]].slice(0, len < .5 ? 1 : 2).forEach(([up, type, a]) => { const o = osc(type, m + up, 0, t, t + len + .04, gain(a, g)); o.detune.setValueAtTime(90, t); o.detune.exponentialRampToValueAtTime(1, t + .09); });
      if (len > .5) { k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(v * 1.1, t + .006); k.gain.linearRampToValueAtTime(0, t + .07); noise(t, .08).connect(filt('bandpass', 480, .9, k)); } },
    swell(t, len, v) { const g = gain(0, rig.metal); g.gain.setValueAtTime(0, t); [[.3, .02], [.6, .12], [.85, .45], [1, 1]].forEach(([x, y]) => g.gain.linearRampToValueAtTime(v * y, t + len * x)); g.gain.linearRampToValueAtTime(0, t + len + .07); const s = noise(t, len + .09); s.connect(filt('bandpass', 5200, .5, g)); },
    crash(t, v) { const g = gain(0, rig.metal); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); [[.15, .5], [.6, .2], [1.5, .06], [2.8, 0]].forEach(([x, y]) => g.gain.linearRampToValueAtTime(v * y, t + x)); const s = noise(t, 2.82), f = filt('bandpass', 6500, .45, g); f.frequency.setValueAtTime(6500, t); f.frequency.linearRampToValueAtTime(3800, t + 2); s.connect(f); },
    box(m, t, v) { [[0, v, 1.3], [19.05, v * .3, .3]].forEach(([up, a, len]) => { const g = gain(0, rig.gate); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + .002); g.gain.exponentialRampToValueAtTime(.0002, t + len); g.gain.linearRampToValueAtTime(0, t + len + .02); osc('sine', m + up, 0, t, t + len + .03, g); }); },
  };

  // Everything that starts on one sixteenth note. No two players are ever exactly together.
  const at = (step, t) => {
    if (!rig) build(); const n = step % END;
    list[n].forEach(({ part, m, len }, i) => play[part](m, n, t + (n * 31 + m * 17 + i * 7) % 13 / 13 * (part === 'horn' || part === 'violin' ? .012 : .024), len));
    if (DRUM[n]) play.drum(midi(DRUM[n][0]), t, DRUM[n][1]);
    if (n >= 176 && n < 190) [0, .5].forEach(h => play.drum(midi('G2'), t + h * L, .1 + ((n + h - 176) / 14) ** 2 * .6, .3));
    if (n === 176) play.swell(t, 13.9 * L, .5); if (n === 216) play.swell(t, 7.5 * L, .2);
    if (n === 192) play.crash(t, .42); if (n === 224) play.crash(t, .3); if (n === 256) play.crash(t, .2);
    if (n === 304) (fin ? [...BOX, [12, 'G6']] : BOX).forEach(([s, m]) => play.box(midi(m), t + (s + (fin ? 20 : 6)) * L, .2));
  };

  let step = 0, next = 0, timer = null, beat = null, over = 0;
  const halt = secs => { clearInterval(timer); timer = null; if (!rig) return; const r = rig, t = ctx.currentTime; rig = null; r.over = true; r.gate.gain.setValueAtTime(1, t); r.gate.gain.linearRampToValueAtTime(0, t + secs); r.live.forEach(e => e.o.stop(Math.min(e.end, t + secs + .02))); setTimeout(() => r.gate.disconnect(), secs * 1000 + 200); };
  const pump = () => {
    if (ctx.state !== 'running') return; const now = ctx.currentTime;
    if (over) { if (now > over) halt(.05); return; }
    if (next < now - .3) next = now + .05;
    while (next < now + .14) {
      L = 15 / BPM * (fin ? 1 + Math.max(0, step - 288) / 100 : 1); // played once, the last two bars slow down
      at(step, next); if (beat && step % 4 === 0) { const s = step; setTimeout(() => beat?.(s), Math.max(0, (next - now) * 1000)); }
      next += L; step = (step + 1) % END; if (fin && !step) { over = next + 14 * L + 4.6; break; }
    }
  };

  return {
    name: 'The Big Gate', bars: BARS, bpm: BPM, secs: END * 15 / BPM, at,
    play(once) { if (timer) return; fin = !!once; step = 0; over = 0; build(); const t = ctx.currentTime; wet.gain.cancelScheduledValues(t); wet.gain.setTargetAtTime(.5, t, .03); next = t + .08; timer = setInterval(pump, 30); },
    stop() { if (!timer) return; const t = ctx.currentTime; wet.gain.cancelScheduledValues(t); wet.gain.setValueAtTime(wet.gain.value, t); wet.gain.linearRampToValueAtTime(0, t + .3); halt(.28); },
    get playing() { return !!timer; },
    volume(v) { master.gain.setTargetAtTime(v, ctx.currentTime, .15); },
    onBeat(f) { beat = f; },
  };
};
