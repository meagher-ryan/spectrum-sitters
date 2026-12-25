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

window.makeIntro = ({ el, renderers, tone, band, calm }) => {
  const B = window.INTRO, $ = id => el.querySelector('#' + id);
  let r = null, i = -1, t = 0, done = null, cues = [], book = false, turnedAt = 0, waiting = 0;   // waiting: 1 = the page has finished moving, 2 = and has been sitting for a while
  $('dots').innerHTML = B.map(() => '<li></li>').join('');
  // Sounds: [seconds into the beat, function]
  const boom = () => { tone(120, .5, 'sine', .4, 0, 32); };
  const crunch = () => { boom(); [0, .03, .07, .12, .19, .28].forEach((at, k) => tone(900 - k * 110, .06, 'sawtooth', .09, at, 160)); };
  const heart = at => [[at, () => tone(70, .16, 'sine', .3, 0, 44)], [at + .2, () => tone(62, .16, 'sine', .22, 0, 40)]];
  const SOUND = {
    eyes: () => [...heart(.5), ...heart(1.5), ...heart(2.5)],
    smash: b => [[.12, () => tone(240, .42, 'sine', .1, 0, 900)], [b.hit, crunch]],
    purpose: () => [[.9, () => tone(2100, .05, 'triangle', .05)], [1.6, () => tone(1700, .05, 'triangle', .04)]],
    snap: b => [[.3, () => tone(48, 2, 'sawtooth', .05, 0, 76)], [b.hit, () => tone(1300, .05, 'square', .1, 0, 300)]],
    heist: b => [[b.hit, () => { tone(180, .05, 'square', .16); tone(90, .3, 'sine', .3, .02, 40); }]],
    drain: b => [0, 1, 2, 3, 4, 5].map(k => [b.hit + k * b.every, () => { band(Math.max(0, 4 - k)); tone(620 - k * 80, .4, 'triangle', .12, 0, 90); }]),
    handle: b => [[b.hit, () => { tone(300, .3, 'sawtooth', .04, 0, 420); tone(420, .3, 'sawtooth', .04, .4, 330); }], [2.7, () => tone(140, .14, 'sine', .3, 0, 60)]],
    call: b => [[b.hit, boom], [.9, () => tone(1500, .06, 'square', .05)], [1, () => tone(1500, .06, 'square', .05)]],
  };
  const beat = (n, back) => {
    i = n; t = 0; waiting = 0; turnedAt = performance.now(); if (i >= B.length) { finish(); return; }
    const b = B[i]; cues = SOUND[b.id]?.(b) || []; band(b.band); $('cap').textContent = b.cap; $('b-on').className = 'key'; $('b-on').textContent = i === B.length - 1 ? 'Play' : 'Next';
    [...$('dots').children].forEach((d, k) => { d.className = k < i ? 'was' : k === i ? 'now' : ''; });
    r.show(i, b, back); r.tick(0, 0, 0);
    const first = book && !i; if (first && document.activeElement === $('b-back')) $('b-on').focus({ preventScroll: true }); $('b-back').style.visibility = first ? 'hidden' : '';   // keeps its place, so Next never moves
  };
  const finish = () => { if (!r) return; const q = r, f = done; r = null; done = null; i = -1; el.hidden = true; try { q.end(); } catch (e) { console.error(e); } f?.(); };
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
    get playing() { return !!r; }, get covers() { return !!r && book; }, get beat() { return i; },
    // Returns false if that style cannot run here
    play(style, whenDone) {
      try { r = renderers[style]?.() || null; } catch (e) { console.error(e); r = null; } if (!r) return false;
      done = whenDone; book = style === 'book'; el.hidden = false; el.dataset.style = style; $('b-on').hidden = $('b-back').hidden = !book; beat(0); (book ? $('b-on') : el).focus({ preventScroll: true }); return true;
    },
    quit() { done = null; finish(); }, go(n) { if (r) beat(n); },
    tick(dt) {
      if (!r) return; const b = B[i], [speed, hold] = book ? [1, 0] : b.film; dt *= speed; t += dt;
      cues = cues.filter(([at, f]) => { if (t < at) return true; f(); return false; }); r.tick(t, Math.min(1, t / b.secs), dt);
      // The book adds the second line under the first, so nothing disappears while someone is reading it
      const cap = b.then && t >= b.then[0] ? (book ? b.cap + '\n' : '') + b.then[1] : b.cap; if ($('cap').textContent !== cap) $('cap').textContent = cap;
      if (!book) { if (t >= b.secs + (hold + (calm ? 1.2 : 0)) * speed) beat(i + 1); return; }
      if (!waiting && t >= b.secs) { waiting = 1; $('b-on').classList.add('ready'); }
      if (waiting === 1 && t >= b.secs + 2) { waiting = 2; if (b.band < 0) band(0); }   // the music box tiptoes back in, so a page left open is never silent
    },
  };
};
