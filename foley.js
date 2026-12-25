// Sound effects for the picture book, made live by the browser. No audio files.
// makeFoley(ctx, out) returns named sounds; each takes (delay in seconds, loudness). intro.js decides when they play.
// Everything a page plays goes through that page's own gain. stop() fades it out in .15 s, so no page is ever heard over the next one.
window.makeFoley = (ctx, out) => {
  let page = null, seed = 5;   // page: { g: its gain, live: what is still sounding and when each ends, over: the page was turned }
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, TAU = Math.PI * 2;

  // ---------- building blocks
  // Start a source and clear it away when it ends. last = the gain at the end of its chain, if it has one
  const run = (s, t, len, last) => {
    if (!page) { page = { g: ctx.createGain(), live: new Map() }; page.g.connect(out); } const p = page;
    last?.connect(p.g); p.live.set(s, t + len + .03); s.onended = () => { s.disconnect(); last?.disconnect(); p.live.delete(s); if (p.over && !p.live.size) p.g.disconnect(); }; s.start(t); s.stop(t + len + .03); return s;
  };
  // Loudness: up to v in a seconds, stay there for hold, and gone at len
  const env = (t, v, len, a = .003, hold = 0) => { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); if (hold) g.gain.setValueAtTime(v, t + a + hold); g.gain.exponentialRampToValueAtTime(.0001, t + len); return g; };
  const line = (param, t, hz) => { if (hz.length) hz.forEach(([at, f], i) => i ? param.exponentialRampToValueAtTime(f, t + at) : param.setValueAtTime(f, t + at)); else param.setValueAtTime(hz, t); };   // hz: a number, or [[seconds, hz], ...]
  const filt = (t, type, hz, q, to) => { const n = ctx.createBiquadFilter(); n.type = type; n.Q.value = q; line(n.frequency, t, hz); n.connect(to); return n; };
  const wobble = (param, t, len, speed, depth, type = 'sine') => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; line(o.frequency, t, speed); line(g.gain, t, depth); o.connect(g).connect(param); run(o, t, len, null); };
  const note = (t, type, hz, len, v, { a, hold, via, shake } = {}) => { const o = ctx.createOscillator(), g = env(t, v, len, a, hold); o.type = type; line(o.frequency, t, hz); if (shake) wobble(o.frequency, t, len, ...shake); o.connect(via ? filt(t, ...via, g) : g); run(o, t, len, g); };
  const air = (t, buf, type, hz, q, len, v, { a, hold, speed = 1, rattle } = {}) => {
    const s = ctx.createBufferSource(), g = env(t, v, len, a, hold); s.buffer = buf; s.loop = len > buf.duration / speed; s.playbackRate.value = speed; let to = g;
    if (rattle) { const m = ctx.createGain(); m.gain.value = .5; m.connect(g); wobble(m.gain, t, len, rattle, .5); to = m; }
    s.connect(filt(t, type, hz, q, to)); run(s, t, len, g);
  };
  const make = (secs, f) => { const b = ctx.createBuffer(1, Math.ceil(secs * ctx.sampleRate), ctx.sampleRate); f(b.getChannelData(0), ctx.sampleRate); return b; };
  const hiss = make(2, d => { for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; });
  // Lots of tiny clicks: n of them, when(0..1) = where each one goes, between lo and hi hz, each gone after about tail seconds
  const grains = (secs, n, when, lo, hi, tail, size = () => 1) => make(secs, (d, rate) => {
    for (let k = 0; k < n; k++) { const u = when((k + rnd()) / n), from = Math.floor(u * (secs - tail * 4) * rate), f = lo * (hi / lo) ** rnd(), v = (.35 + .65 * rnd()) * size(u); for (let i = 0; i < tail * 4 * rate; i++) d[from + i] += v * Math.exp(-i / rate / tail) * (.7 * Math.sin(TAU * f * i / rate) + .3 * (rnd() * 2 - 1)); }
  });
  const crisp = grains(.4, 90, u => u ** 1.6, 1300, 5200, .004, u => 1 - u * .7), patter = grains(1.7, 26, u => u ** .8, 1900, 5600, .005, u => 1 - u * .75), strain = grains(1, 34, u => 1 - (1 - u) ** 2, 900, 3000, .003, u => .3 + .7 * u);
  // Paper: hiss that comes and goes quickly and unevenly, like a sheet bending
  const paper = make(.5, (d, rate) => { let v = 0, to = 0; for (let i = 0; i < d.length; i++) { if (i % Math.round(rate / 90) === 0) to = rnd() ** 2; v += (to - v) * .012; d[i] = (rnd() * 2 - 1) * v * Math.sin(Math.PI * i / d.length) ** .7; } });

  // ---------- the sounds
  const S = {
    // Every page: the sheet lifts and lands. Turning back is lower and slower
    turn(t, v, back) { air(t, paper, 'bandpass', back ? [[0, 3400], [.38, 1500]] : [[0, 1900], [.34, 4200]], .7, back ? .46 : .38, .21 * v, { a: .02, hold: .2, speed: back ? 1.05 : 1.3 }); air(t + (back ? .32 : .27), hiss, 'bandpass', back ? 700 : 950, .9, .07, .05 * v); },

    // 1. Nap time. In like a tiny saw, out like a tiny whistle
    snore(t, v) { air(t, hiss, 'bandpass', [[0, 480], [1.1, 800]], 2.2, 1.25, .3 * v, { a: .75, hold: .2, rattle: [[0, 24], [1.2, 33]] }); note(t, 'sawtooth', [[0, 88], [1.1, 118]], 1.25, .05 * v, { a: .8, hold: .2, via: ['bandpass', 620, 2] }); },
    phew(t, v) { note(t, 'sine', [[0, 1180], [.18, 1420], [1, 760]], 1.05, .034 * v, { a: .12, hold: .3, shake: [6, 14] }); air(t, hiss, 'bandpass', [[0, 1500], [1, 800]], 1.4, 1, .07 * v, { a: .1, hold: .2 }); },
    // Somebody rolls over on a rubber duck. In, and slowly out again
    toy(t, v) { note(t, 'sawtooth', [[0, 820], [.09, 1500], [.2, 1240]], .24, .1 * v, { a: .02, hold: .1, via: ['bandpass', 1900, 1.4], shake: [52, 60] }); note(t + .34, 'sawtooth', [[0, 1050], [.42, 610]], .46, .055 * v, { a: .06, hold: .16, via: ['bandpass', 1500, 1.4], shake: [38, 45] }); },

    // 2. One plink for each layer, then the flag
    plink(t, v, hz) { note(t, 'sine', hz, .16, .13 * v); note(t, 'sine', hz * 2.76, .06, .05 * v); air(t, hiss, 'bandpass', 2600, 2, .014, .1 * v); },
    ting(t, v) { [[2349, .058, 1.1], [2355, .042, 1.1], [6340, .022, .4]].forEach(([hz, k, len]) => note(t, 'sine', hz, len, k * v, { a: .001 })); },
    peek(t, v, down) { note(t, 'sine', down ? [[0, 720], [.13, 270]] : [[0, 280], [.12, 780]], .15, .08 * v, { a: .008, hold: .06 }); },

    // 3. A slide whistle, and two eyelids
    whistle(t, v, from, to, len) { note(t, 'sine', [[0, from], [len, to]], len + .1, .048 * v, { a: .03, hold: len - .04, shake: [[[0, 5], [len, 9]], [[0, .5], [len, to * .012]]] }); note(t, 'sine', [[0, from * 3], [len, to * 3]], len + .08, .007 * v, { a: .03, hold: len - .05 }); air(t, hiss, 'bandpass', [[0, from * 1.5], [len, to * 1.5]], 3, len + .08, .06 * v, { a: .02, hold: len - .04 }); },
    blink(t, v) { [[0, 1500], [.085, 2100]].forEach(([at, hz]) => { note(t + at, 'triangle', [[0, hz], [.02, hz * .6]], .03, .14 * v, { a: .001 }); air(t + at, hiss, 'bandpass', hz * 1.6, 3, .012, .2 * v, { a: .001 }); }); },
    // The deadliest little toy spade in the West
    shing(t, v) { air(t, hiss, 'bandpass', [[0, 2600], [.22, 5600]], 9, .3, .3 * v, { a: .16 }); [[3730, .022], [5210, .014]].forEach(([hz, k]) => note(t + .12, 'sine', hz, .5, k * v, { a: .03 })); },

    // 4. High noon
    slam(t, v) { S.whoosh(t, .5 * v, .13); note(t + .12, 'sine', [[0, 150], [.2, 44]], .3, .32 * v); note(t + .12, 'triangle', [[0, 360], [.09, 150]], .13, .13 * v); air(t + .12, hiss, 'lowpass', [[0, 2200], [.12, 400]], .7, .16, .24 * v); },
    wind(t, v, len = 3.6) { air(t, hiss, 'bandpass', [[0, 420], [len * .3, 820], [len * .55, 560], [len * .75, 760], [len, 380]], 6, len, .3 * v, { a: len * .3, hold: len * .3 }); air(t, hiss, 'bandpass', [[0, 900], [len * .35, 1500], [len * .6, 1050], [len, 800]], 22, len, .3 * v, { a: len * .35, hold: len * .15 }); },
    heart(t, v) { [[0, 1], [.2, .72]].forEach(([at, k]) => { note(t + at, 'sine', [[0, 70], [.16, 42]], .17, .3 * k * v, { a: .012 }); note(t + at, 'triangle', [[0, 360], [.06, 170]], .1, .18 * k * v, { a: .006 }); }); },   // the low half is the original; the other half is for phones
    weed(t, v) { air(t, crisp, 'bandpass', 2300, .8, .1, .28 * v, { speed: 1.4 }); air(t, hiss, 'bandpass', [[0, 1500], [.07, 700]], 1.2, .09, .24 * v, { a: .012 }); },

    // 5. The smash
    whoosh(t, v, len = .2) { air(t, hiss, 'bandpass', [[0, 420], [len, 2600]], 1.3, len + .05, .4 * v, { a: len }); },
    splat(t, v) {
      note(t, 'sine', [[0, 120], [.5, 32]], .5, .38 * v, { a: .012 }); air(t, crisp, 'highpass', 900, .6, .38, .34 * v, { hold: .16 }); air(t + .03, crisp, 'bandpass', 1500, .8, .3, .26 * v, { speed: .7, hold: .1 });
      air(t, hiss, 'bandpass', [[0, 2100], [.06, 900], [.24, 260]], 2.4, .28, .5 * v, { hold: .05 }); note(t + .02, 'sine', [[0, 820], [.12, 210]], .14, .13 * v); note(t + .27, 'sine', [[0, 240], [.08, 620]], .1, .1 * v, { a: .02 });   // juicy, and then one last blup
    },
    crumbs(t, v) { air(t, patter, 'highpass', 1200, .6, 1.6, .2 * v, { hold: 1.2 }); },
    twirl(t, v, len = 1.2) { note(t, 'sine', [[0, 980], [len * .32, 1620], [len, 620]], len, .03 * v, { a: .05, hold: len * .8, shake: [[[0, 13], [len, 8]], 70] }); },
    land(t, v) { air(t, hiss, 'bandpass', 2400, 3, .016, .2 * v, { a: .001 }); note(t, 'triangle', [[0, 470], [.4, 400]], .42, .09 * v, { shake: [15, [[0, 110], [.4, 8]]] }); },

    // 6. Rubber eyelids, and one crumb
    squeak(t, v, open) { note(t, 'triangle', open ? [[0, 2250], [.1, 1900], [.22, 1350]] : [[0, 1300], [.12, 1750], [.24, 2350]], .26, .04 * v, { a: .03, hold: .15, shake: [64, 90] }); },
    crumb(t, v) { [[0, 1, 2500], [.1, .4, 2900], [.16, .16, 3200]].forEach(([at, k, hz]) => { note(t + at, 'triangle', [[0, hz], [.02, hz * .7]], .035, .17 * k * v, { a: .001 }); air(t + at, hiss, 'bandpass', hz * 1.3, 2, .012, .28 * k * v, { a: .001 }); }); },

    // 7. The breadstick
    tink(t, v) { note(t, 'sine', 3140, .3, .055 * v, { a: .001 }); note(t, 'sine', 4790, .14, .03 * v, { a: .001 }); },
    bend(t, v, len = .9) { air(t, strain, 'bandpass', [[0, 1100], [len, 2300]], .7, len, .4 * v, { a: len * .9, speed: 1 / len }); note(t, 'sawtooth', [[0, 31], [len, 74]], len, .22 * v, { a: len * .9, via: ['bandpass', [[0, 620], [len, 1250]], 5], shake: [9, 5] }); note(t, 'sine', [[0, 340], [len, 690]], len, .03 * v, { a: len * .9, shake: [[[0, 7], [len, 15]], 10] }); },
    snap(t, v) { air(t, hiss, 'highpass', 1900, .7, .035, .5 * v, { a: .001 }); air(t + .016, hiss, 'bandpass', 1300, 1.2, .06, .5 * v, { a: .001 }); note(t, 'triangle', [[0, 1300], [.05, 300]], .07, .22 * v, { a: .001 }); air(t + .05, crisp, 'highpass', 1500, .7, .2, .14 * v); },
    twitch(t, v) { [0, .075].forEach(at => note(t + at, 'triangle', [[0, 560], [.045, 1050]], .055, .11 * v, { a: .006 })); },

    // 8. The heist
    step(t, v, hz) { note(t, 'sawtooth', [[0, hz * 1.03], [.03, hz]], .19, .19 * v, { via: ['lowpass', [[0, 2600], [.12, 420]], 3] }); air(t, hiss, 'bandpass', 1300, 1.5, .012, .15 * v, { a: .001 }); },   // tiptoe, plucked
    keys(t, v) { [[0, 3520], [.045, 4410], [.1, 3050], [.15, 5030], [.23, 3770], [.33, 4620]].forEach(([at, hz], i) => { const k = v * (1 - i * .12); note(t + at, 'sine', hz, .14, .06 * k, { a: .001 }); note(t + at, 'sine', hz * 1.48, .07, .03 * k, { a: .001 }); }); },
    squelch(t, v) { air(t, hiss, 'bandpass', [[0, 480], [.14, 1500], [.42, 340]], 4.5, .46, .5 * v, { a: .05, hold: .18, rattle: [[0, 17], [.4, 30]] }); [[.07, 300], [.2, 250], [.31, 330], [.45, 210]].forEach(([at, hz]) => note(t + at, 'sine', [[0, hz], [.06, hz * 2.5]], .075, .1 * v, { a: .01 })); },
    lid(t, v) { air(t, hiss, 'bandpass', 1050, 1.6, .045, .36 * v, { a: .001 }); note(t, 'triangle', [[0, 520], [.06, 290]], .09, .22 * v); },
    clunk(t, v) { note(t, 'sine', [[0, 105], [.35, 36]], .5, .36 * v); [[331, .1], [547, .075], [823, .05], [1290, .035]].forEach(([hz, k], i) => note(t, 'triangle', [[0, hz * 1.04], [.05, hz]], .34 - i * .06, k * v, { a: .001 })); air(t, hiss, 'bandpass', 1100, .8, .05, .36 * v, { a: .001 }); air(t + .085, hiss, 'bandpass', 2300, 2, .025, .22 * v, { a: .001 }); note(t + .085, 'square', [[0, 420], [.03, 260]], .04, .05 * v); },

    // 9. The power goes, one colour at a time (k = 0 to 5): a big switch, and something winding down
    power(t, v, k) { const f = 700 - k * 85; air(t, hiss, 'bandpass', 1500 - k * 120, 1.6, .03, .3 * v, { a: .001 }); note(t, 'triangle', [[0, 260], [.05, 120]], .07, .14 * v); [1, 1.013].forEach(d => note(t + .02, 'sawtooth', [[0, f * d], [.42, f * d * .2]], .46, .07 * v, { a: .01, hold: .1, via: ['lowpass', [[0, 2400], [.42, 380]], 2] })); },
    pop(t, v, hz) { note(t, 'sine', [[0, hz], [.05, hz * 2.3]], .07, .15 * v, { a: .004, hold: .02 }); air(t, hiss, 'bandpass', hz * 3, 2, .012, .12 * v, { a: .001 }); },
    chirp(t, v) { note(t, 'sine', [[0, 880], [.08, 1450], [.2, 1150]], .22, .05 * v, { a: .015, hold: .1, shake: [44, 240] }); note(t + .27, 'sine', [[0, 1180], [.12, 2050]], .15, .042 * v, { a: .012, hold: .06, shake: [44, 170] }); },   // prrp... eep?

    // 10. The door
    pad(t, v) { note(t, 'triangle', [[0, 340], [.04, 170]], .06, .19 * v); air(t, hiss, 'bandpass', 750, 1, .05, .26 * v); },
    // A dry hinge is a lot of little sticks and slips: a slow buzz through a wooden box. hz = how fast it slips
    creak(t, v, hz, len) { [[640, 9, .5], [1180, 11, .42], [2250, 9, .22]].forEach(([f, q, k]) => note(t, 'sawtooth', hz, len, k * v, { a: .04, hold: len * .7, via: ['bandpass', f, q], shake: [[[0, 11], [len, 6]], 7] })); air(t, hiss, 'bandpass', 1500, 2, len, .025 * v, { a: .05, hold: len * .6 }); },
    latch(t, v) { note(t, 'triangle', [[0, 760], [.03, 330]], .05, .15 * v, { a: .001 }); air(t, hiss, 'bandpass', 2100, 1.6, .022, .28 * v, { a: .001 }); },
    tap(t, v) { note(t, 'triangle', [[0, 980], [.025, 560]], .06, .17 * v, { a: .001 }); air(t, hiss, 'bandpass', 2600, 2, .012, .26 * v, { a: .001 }); },
    // Tee-hee-hee: n short breaths with a happy little voice in each, through the mouth shape of an "ee"
    giggle(t, v, hz, n) { for (let i = 0; i < n; i++) { const at = t + i * .125, k = v * (1 - i * .1), f = hz * [1, 1.13, 1.06, .97, .9][i % 5]; air(at, hiss, 'bandpass', 2900, 1.5, .05, .05 * k, { a: .015 }); [[620, 2, .16], [2700, 5, .13]].forEach(([m, q, g]) => note(at + .025, 'sawtooth', [[0, f * 1.12], [.07, f * .9]], .09, g * k, { a: .014, hold: .03, via: ['bandpass', m, q] })); } },

    // 11. Unc Al holds the door, and gets on the radio
    door(t, v) { note(t, 'sine', [[0, 120], [.5, 32]], .5, .38 * v, { a: .008 }); note(t, 'triangle', [[0, 390], [.1, 150]], .16, .2 * v); air(t, hiss, 'bandpass', [[0, 1100], [.12, 380]], .8, .17, .42 * v, { a: .002 }); S.latch(t + .1, .5 * v); },
    shove(t, v) { note(t, 'sine', [[0, 105], [.16, 48]], .2, .26 * v); note(t, 'triangle', [[0, 380], [.07, 190]], .12, .22 * v); [.04, .1].forEach((at, i) => air(t + at, hiss, 'bandpass', 1700, 2.5, .02, (.2 - i * .06) * v, { a: .001 })); },
    radio(t, v, off) {   // on: click, krrsh. off: krsh, click
      const len = off ? .11 : .24, at = off ? 0 : .025; air(t + at, hiss, 'bandpass', 1900, .9, len, .15 * v, { a: .006, hold: len * .6, rattle: 47 }); air(t + at, crisp, 'bandpass', 2400, 1, len, .12 * v, { hold: len * .5 });
      const c = t + (off ? len : 0); note(c, 'square', [[0, 1500], [.012, 700]], .022, .06 * v, { a: .001 }); air(c, hiss, 'bandpass', 3000, 2, .012, .22 * v, { a: .001 });
    },
  };

  const stop = () => {
    const p = page, t = ctx.currentTime; page = null; if (!p) return; p.over = true; if (!p.live.size) { p.g.disconnect(); return; }
    p.g.gain.setValueAtTime(1, t); p.g.gain.linearRampToValueAtTime(0, t + .15); p.live.forEach((end, s) => { if (end > t + .16) s.stop(t + .16); });
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  return Object.assign(Object.fromEntries(Object.entries(S).map(([name, f]) => [name, (at = 0, v = 1, ...more) => f(ctx.currentTime + at, v, ...more)])), { stop });
};
