// The intro: one script, two ways of drawing it (book.js and film.js).
// This file owns the words, timing, sound and controls. A renderer only draws.
// The picture book waits for Next, like a real book, and Back turns the page the other way. The film plays by itself. Neither can be skipped; Home still leaves.
//   renderer.show(i, beat, back)   a beat begins. back = the reader turned back to it
//   renderer.tick(t, k, dt)   t = seconds into the beat (it runs on past beat.secs while a page waits or a shot holds), k = t / beat.secs (0 to 1)
//   renderer.end()            clean up everything it made
// Cast looks: follow the MODEL SHEET notes in art.js. Marr, the toddler in the T. rex onesie, is ART.marr.
window.INTRO = [
  // then: [second, a second caption].
  // film: [speed, hold]. The film plays the beat at this speed, sounds and all, then holds the last moment for this many seconds.
  // band: parts of the music playing (5 = everyone, 0 = music box alone, -1 = silence). hit: the second something happens.
  { id: 'calm', secs: 4.4, film: [.85, 1], band: 5, cap: 'It was nap time at Spectrum Sitters, and everything was fine.' },
  { id: 'snack', secs: 4.6, film: [.8, 1], band: 5, cap: 'Josh Salami had spent all morning building the perfect tower of snacks.' },
  { id: 'saw', secs: 3.2, film: [.8, .6], band: 1, cap: 'Billybob Sandyturds saw it.' },
  { id: 'eyes', secs: 3.8, film: [.65, .5], band: -1, cap: 'Billybob looked Josh Salami right in the eye.' },
  { id: 'smash', secs: 2.8, film: [.85, 1], band: -1, hit: .6, cap: 'Then Billybob smashed the snacks.' },
  { id: 'purpose', secs: 3, film: [.85, .7], band: -1, cap: 'On purpose.' },
  { id: 'snap', secs: 3.8, film: [.75, .9], band: -1, hit: 2.2, cap: 'Something inside Josh Salami snapped like a breadstick.' },
  { id: 'heist', secs: 5.4, film: [.65, .8], band: 5, hit: 4.4, cap: 'So Josh hid the keys to the daycare\'s crypto wallets in a tub of diaper cream, then pressed one big red button.' },
  { id: 'drain', secs: 5, film: [.8, .8], band: 5, hit: .5, every: .62, cap: 'The lights went out, the phones went dead, and all the color drained away.' },
  { id: 'handle', secs: 4.2, film: [.75, .6], band: -1, hit: 1.2, cap: 'And then the door handle started to turn.' },
  { id: 'call', secs: 7, film: [.8, 1], band: 0, hit: .4, cap: '"Billybob. What did you DO?"', then: [3.3, '"...Never mind. How are you with computers?"'] },
];

window.makeIntro = ({ el, renderers, band, calm, foley = () => null }) => {
  const B = window.INTRO, $ = id => el.querySelector('#' + id);
  let r = null, i = -1, t = 0, done = null, cues = [], book = false, turnedAt = 0, waiting = 0;   // waiting: 1 = the page has finished moving, 2 = and has been sitting for a while
  $('dots').innerHTML = B.map(() => '<li></li>').join('');
  // Sounds: [seconds into the beat, function]. s(second, name of a sound in foley.js, loudness, ...anything else that sound needs)
  // Each second is when book.js draws it. calm: the picture holds still, so sounds that only fit something moving are left out
  let hush = null;   // stops the sounds of this page
  const s = (at, name, ...more) => [at, () => { const f = foley(); if (f) { hush = f.stop; f[name](0, ...more); } }];
  const hearts = [.5, 1.5, 2.5].map(at => s(at, 'heart')), row = (list, name, ...more) => list.map(at => s(at, name, ...more));
  const SOUND = {
    calm: () => [s(.75, 'phew'), s(1.75, 'toy'), s(2.75, 'snore'), s(4.05, 'phew')],   // in time with Marr's hood
    snack: () => [...calm ? [] : [523, 587, 659, 784, 880, 1047].map((hz, k) => s(.45 + k * .155, 'plink', 1, hz)), s(calm ? .8 : 1.52, 'ting'), ...calm ? [] : [s(3.05, 'peek'), s(4.12, 'peek', .8, true)]],
    saw: () => calm ? [s(.5, 'whistle', 1, 420, 1500, .5)] : [s(.15, 'whistle', 1, 420, 640, .3), s(.8, 'whistle', 1, 640, 860, .22), s(1.1, 'blink'), s(1.6, 'whistle', 1, 860, 1650, .3), s(2.04, 'shing'), s(2.71, 'blink')],
    eyes: () => [s(.3, 'wind'), ...hearts, ...calm ? [] : [s(1.13, 'slam'), ...[[2.05, .5], [2.39, .9], [2.74, 1], [3.09, .8], [3.44, .45]].map(([at, v]) => s(at, 'weed', v))]],
    smash: b => [s(.38, 'whoosh'), s(b.hit, 'splat'), s(1.05, 'crumbs'), ...calm ? [] : [s(1.02, 'twirl'), s(b.hit + 1.62, 'land')]],
    purpose: () => [...calm ? [] : [s(1.05, 'squeak'), s(1.68, 'squeak', .7, true)], s(2.71, 'crumb')],   // and nothing else. That is the joke
    snap: b => [s(1.05, 'tink'), s(1.22, 'bend'), s(b.hit, 'snap'), ...calm ? [] : [s(3.05, 'twitch'), s(3.75, 'twitch', .7)]],
    heist: b => [...calm ? [] : [s(.4, 'step', 1.3, 330), s(.85, 'step', 1.3, 311), s(1.15, 'step', 1.3, 370)], s(.5, 'keys', 1.5), s(1.62, 'squelch', 1.3), ...calm ? [] : [s(2.3, 'lid', 1.2), s(2.54, 'lid', .7), s(2.78, 'lid', .45)], s(b.hit, 'clunk')],
    drain: b => [...[0, 1, 2, 3, 4, 5].flatMap(k => [[b.hit + k * b.every, () => band(Math.max(0, 4 - k))], s(b.hit + k * b.every, 'power', 1, k)]), ...[[0, 330], [.12, 392], [.25, 440], [.4, 523]].map(([at, hz]) => s((calm ? 3.65 : 4.05) + at, 'pop', 1, hz)), s(5, 'chirp')],
    handle: b => calm ? [s(.3, 'creak', 1, [[0, 34], [.4, 62], [.85, 41]], .9), s(b.hit, 'latch'), s(b.hit + .1, 'pad'), s(1.7, 'giggle', 1, 560, 4), s(2.3, 'giggle', .8, 680, 3)]
      : [...row([.55, .78, 1], 'pad', .8), s(b.hit, 'creak', .9, [[0, 38], [.4, 66]], .42), s(b.hit + .5, 'latch', .7), s(b.hit + .75, 'creak', 1, [[0, 30], [.4, 58], [.6, 44], [1, 82]], 1.02), s(2.82, 'pad'), s(2.93, 'pad', .85), s(3.04, 'pad', .7), s(3.5, 'giggle', 1, 560, 4), s(3.86, 'giggle', .8, 680, 3), ...row([4.55, 4.85, 5.15], 'tap')],
    call: b => [calm ? s(b.hit, 'shove') : s(b.hit, 'door'), s(.62, 'radio', 1.2), ...calm ? [] : row([1.35, 4.35, 6.35], 'shove', .8), s(3.08, 'radio', 1, true), s(3.42, 'radio'), s(6.2, 'radio', 1, true)],
  };
  const beat = (n, back) => {
    hush?.(); i = n; t = 0; waiting = 0; turnedAt = performance.now(); if (i >= B.length) { finish(); return; }
    const b = B[i]; cues = SOUND[b.id]?.(b) || []; if (book && (i || back)) cues.push(s(0, 'turn', b.id === 'smash' ? .6 : 1, back)); band(b.band); $('cap').textContent = b.cap; $('b-on').className = 'key'; $('b-on').textContent = i === B.length - 1 ? 'Play' : 'Next';
    [...$('dots').children].forEach((d, k) => { d.className = k < i ? 'was' : k === i ? 'now' : ''; });
    r.show(i, b, back); r.tick(0, 0, 0);
    const first = book && !i; if (first && document.activeElement === $('b-back')) $('b-on').focus({ preventScroll: true }); $('b-back').style.visibility = first ? 'hidden' : '';   // keeps its place, so Next never moves
  };
  const finish = () => { if (!r) return; hush?.(); hush = null; const q = r, f = done; r = null; done = null; i = -1; el.hidden = true; try { q.end(); } catch (e) { console.error(e); } f?.(); };
  $('b-on').onclick = e => { e.stopPropagation(); if (r) beat(i + 1); };
  $('b-back').onclick = e => { e.stopPropagation(); if (r && i > 0) beat(i - 1, true); };
  // A swipe turns the page of the book too, and so does a tap on the picture, but not a second one by accident
  let from = null;
  el.addEventListener('pointerdown', e => { const b = !!e.target.closest('button'); from = e.isPrimary && !(b && e.pointerType === 'mouse') ? [e.clientX, e.clientY, b] : null; });
  el.addEventListener('pointerup', e => {
    if (!from || !r || !book) return; const dx = e.clientX - from[0], dy = e.clientY - from[1], key = from[2]; from = null; if (performance.now() - turnedAt < 700) return;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (dx < 0) beat(i + 1); else if (i > 0) beat(i - 1, true); } else if (!key && Math.hypot(dx, dy) < 12) beat(i + 1);
  });
  return {
    get playing() { return !!r; }, get covers() { return !!r && book; }, get beat() { return i; }, get t() { return t; },
    // Returns false if that style cannot run here
    play(style, whenDone) {
      try { r = renderers[style]?.() || null; } catch (e) { console.error(e); r = null; } if (!r) return false;
      done = whenDone; book = style === 'book'; el.hidden = false; el.dataset.style = style; $('b-on').hidden = $('b-back').hidden = !book; beat(0); (book ? $('b-on') : el).focus({ preventScroll: true }); return true;
    },
    quit() { done = null; finish(); }, go(n) { if (r) beat(n); },
    tick(dt) {
      if (!r) return; const b = B[i], [speed, hold] = book ? [1, 0] : b.film; dt *= speed; t += dt;
      if (hush && !foley()) { hush(); hush = null; }   // the player turned the sound off
      cues = cues.filter(([at, f]) => { if (t < at) return true; f(); return false; }); r.tick(t, Math.min(1, t / b.secs), dt);
      // The book adds the second line under the first, so nothing disappears while someone is reading it
      const cap = b.then && t >= b.then[0] ? (book ? b.cap + '\n' : '') + b.then[1] : b.cap; if ($('cap').textContent !== cap) $('cap').textContent = cap;
      if (!book) { if (t >= b.secs + (hold + (calm ? 1.2 : 0)) * speed) beat(i + 1); return; }
      if (!waiting && t >= b.secs) { waiting = 1; $('b-on').classList.add('ready'); }
      if (waiting === 1 && t >= b.secs + 2) { waiting = 2; if (b.band < 0) band(0); }   // the music box tiptoes back in, so a page left open is never silent
    },
  };
};
