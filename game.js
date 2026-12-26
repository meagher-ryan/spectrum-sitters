// Rules, puzzles, terminal and story beats. Drawing lives in world.js, words in story.js.
{
  const { dirs, meats, gloats, wrong, door: DOOR, treats, ranks, marr: MARR, yelps, fly: TAUNTS, ouch, tip, pops } = window.STORY, ART = window.ART;
  const $ = id => document.getElementById(id), app = $('app'), dlg = $('dlg');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HOLD = 180;                       // seconds the door lasts if you do nothing
  const FIVE = ['snacks', 'naptime', 'phones', 'playground', 'bubbles'], SIX = [...FIVE, 'doors'];
  const FOLDERS = Object.fromEntries(dirs.map(d => [d.id, 1]));
  const dirOf = id => dirs.find(d => d.id === id), fileOf = (id, n) => dirOf(id)?.files.find(f => f.n === n);
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } } };

  // Everything that has to survive a reload is in S, as plain JSON
  // The password: any lunch meat but the one from the last game played.
  let lastMeat = store.get('ss-meat');
  const pickMeat = () => { const ok = meats.map((_, i) => i).filter(i => String(i) !== lastMeat); return ok[Math.random() * ok.length | 0]; };
  // Snack vault: two of the snacks are fakes, picked anew for each game. Until the vault is open, a fake has Josh's text and Josh's name on it
  const RAISIN = 'one_raisin.txt', VAULT = dirOf('snacks'), CAN = VAULT.files.filter(f => f.fake), pickFakes = () => CAN.map(f => [Math.random(), f.n]).sort((a, b) => a[0] - b[0]).slice(0, 2).map(x => x[1]);
  const giant = () => !S.gone['snacks/' + RAISIN], fakesLeft = () => S.fakes.filter(n => !S.gone['snacks/' + n]);
  CAN.forEach(f => { const { t, m, o } = f, josh = fileOf('snacks', RAISIN), is = () => S.fakes.includes(f.n) && !S.fixed.snacks, live = (k, a, b) => Object.defineProperty(f, k, { get: () => is() ? a : b, enumerable: true }); live('t', f.fake.t, t); live('m', josh.m, m); live('o', josh.o, o); live('virus', true, false); });
  { const f = fileOf('snacks', 'vault.sh'), { t, run } = f; Object.defineProperty(f, 't', { get: () => giant() ? t : f.still, enumerable: true }); Object.defineProperty(f, 'run', { get: () => giant() ? run : f.stillRun, enumerable: true }); }
  { const f = fileOf('playground', 'gate.lock'), { t } = f; Object.defineProperty(f, 't', { get: () => S.out ? f.loose : t, enumerable: true }); }
  const fresh = () => ({ fakes: pickFakes(), take: Math.random() * 2 | 0 /* door tunes: version A or B for this game */, mode: 'title', relaxed: false, door: 100, t: 0, fixed: {}, treats: 3, reach: { n: 0, rest: 0, on: false } /* reach */, treatT: 0, oops: 0, cwd: null, gone: {}, seen: {}, clues: {}, hint: {}, meat: pickMeat(), lamps: null, sol: null, star: false, pops: 0, locks: 0, song: 0, hits: 0, out: false, lured: 0, flipped: 0, fence: 'down', round: 0, tune: null, doorSaid: 0, arrived: false, grep: false, losses: 0 });
  let S = fresh(), W = null, open = null, mole = { file: null, t: 0 }, simon = { on: false, step: 0, id: 0 };

  // Five phrases from the game's own song (music.js), four pads each
  const TUNES = [{ hz: [392, 523, 659, 784], seq: [0, 1, 2, 1, 3] }, { hz: [440, 523, 587, 740], seq: [3, 2, 0, 1, 2] }, { hz: [523, 698, 880, 1047], seq: [2, 1, 0, 1, 2] }, { hz: [587, 698, 880, 1047], seq: [0, 1, 2, 0, 1] }, { hz: [523, 698, 831, 1047], seq: [2, 1, 0, 2, 3] }];

  // ---------- sound
  // effects -> loud -> limit -> speakers, and music -> limit -> speakers. The limiter lets both be loud without crackling.
  const snd = { ctx: null, loud: null, limit: null, on: store.get('ss-sound') !== 'off' };
  const tone = (f, t = .14, type = 'triangle', v = .13, at = 0, to = f) => {
    if (!snd.on || snd.ctx?.state !== 'running') return;
    const c = snd.ctx, s = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(Math.max(30, to), s + t);
    g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .012); g.gain.exponentialRampToValueAtTime(.0008, s + t);
    o.connect(g).connect(snd.loud); o.start(s); o.stop(s + t + .02); return g;
  };
  // ---------- music: the band comes back one part per repair
  let tunes = null, mood = '', hush = 0, duck = [0, 0], filmBand = 5;
  const BAND = window.STORY.band; let heard = [];
  // Three tunes play without the band: The Big Gate on the title screen (theme.js), and The Smallest Orchestra (toys.js) and the tiptoe tune (dread-a.js) in the picture book.
  // One at a time: the old one fades out, then the next one starts
  const MAKE = { gate: 'makeTheme', toys: 'makeToys', tiptoe: 'dreadA' }, acts = {}, FULL = [1.5, 1.25, 1.05, .9, .8, .7]; let act = '', actAt = 0, actLoud = 0, actBand = -1;
  const solo = (want, loud, n = 5) => {   // true = the speakers are taken, so no band yet. want: '' = the band, 'hush' = nobody
    const t = performance.now(); if (want === 'hush') { want = act; loud = 0; if (!act) { hushBand(); return true; } }
    if (act && act !== want) { if (!actAt) { actAt = t + (!actLoud ? 0 : act === 'gate' ? 650 : 350); acts[act].volume(actLoud = 0); } if (t < actAt) return true; acts[act].stop(); act = ''; actAt = 0; }
    if (!window[MAKE[want]]) { actAt = 0; return false; }
    hushBand();
    if (act) actAt = 0; else {
      // On the title screen it waits a moment, so a press on Start, quick or slow, never sets off half a note. Each tune is only built once it is needed
      if (want === 'gate') { if ($('b-start').matches(':active')) actAt = 0; else actAt = actAt || t + 450; if (!actAt || t < actAt) return true; }
      try { acts[want] = acts[want] || window[MAKE[want]](snd.ctx, snd.limit); actAt = 0; actLoud = actBand = -1; if (want === 'tiptoe') tiptoe(n, true); acts[want].play(want === 'tiptoe' ? 1 : false); act = want; } catch (e) { console.error(e); window[MAKE[want]] = null; return false; }
    }
    if (act === 'tiptoe') tiptoe(n); if (loud !== actLoud) acts[act].volume(actLoud = loud); return true;
  };
  const hushBand = () => { if (tunes.playing) { tunes.stop(); mood = ''; } }, unsolo = () => { if (act) acts[act].stop(); act = ''; actAt = 0; };
  const tiptoe = (n, now) => { if (n !== actBand) { actBand = n; for (let i = 0; i < 6; i++) acts.tiptoe.part(i, i <= n, now); } };
  // The picture book: a proud toy orchestra for the snack tower, silence for the crime, tiptoes for the heist until the instruments drop out one by one, and at the end the band's music box, which leads into the game
  // The numbers leave room for the page's own sounds: it ducks for the flag, and goes silent for the big button, the eyes in the windows and "...Never mind"
  const bookTune = () => {
    const i = intro.beat, t = intro.t, n = filmBand, gap = (a, b) => t > a && t < b;
    if (i < 3) return solo('toys', [.42, gap(1.3, 2.2) ? .3 : .5, .3][i]);
    return i > 9 ? solo('') : n < 0 || i === 7 && gap(3.7, 5.8) || i === 8 && gap(3.6, 7) ? solo('hush') : solo('tiptoe', FULL[n] * (i === 7 ? .4 : i === 8 ? 1 : .6), n);
  };
  const callQuiet = () => S.mode !== 'film' || !intro?.covers ? 1 : intro.t > 2.8 && intro.t < 3.6 ? .04 : .55;
  // No sound before the first touch: that is the browser's rule, so the title screen mentions it
  const tapTune = () => { const e = $('tap-tune'), no = S.mode !== 'title' || !snd.on || snd.ctx?.state === 'running' || !(window.AudioContext || window.webkitAudioContext); if (e.hidden !== no) { e.hidden = no; e.textContent = tapWords('Click for music'); } };
  const music = () => {
    tapTune(); if (!snd.on || document.hidden) { tunes?.stop(); unsolo(); mood = ''; return; } if (snd.ctx?.state !== 'running' || !window.makeMusic) return;
    try { tunes = tunes || (window.makeDoorMusic && window.dreadA && window.dreadB ? window.makeDoorMusic(snd.ctx, snd.limit, [window.dreadA, window.dreadB]) : window.makeMusic(snd.ctx, snd.limit)); } catch (e) { return; }
    if (S.mode === 'title' ? solo('gate', dlg.open ? .3 : .5) : S.mode === 'film' && intro?.covers ? bookTune() : solo('')) return;
    // Darker tunes as the door gives way. The flight and the ending keep the original.
    if (tunes.door) { tunes.door(S.mode === 'hold' ? 20 /* hold: "Hold the door!" */ : S.relaxed || ['title', 'intro', 'film', 'run', 'won'].includes(S.mode) ? 100 : S.door); tunes.take(S.take); }
    if (!tunes.playing) tunes.play();
    const n = S.mode === 'film' ? Math.max(0, filmBand) : S.mode === 'title' || S.mode === 'won' ? 5 : FIVE.filter(id => S.fixed[id]).length, hb = S.mode === 'hack' ? hack.beat : 0 /* hack: faster with each beat, nearly silent for the giant key, then everything */, hurry = !S.relaxed && (S.mode === 'play' || S.mode === 'hack') && S.door < 25 || hb === 2 || hb === 4;
    const t = performance.now(), full = FULL[n] * (t > duck[0] && t < duck[1] ? .3 : 1) * (hb === 3 ? .14 : 1);   // fewer parts playing, so each one is turned up
    const quiet = performance.now() < hush || (S.mode === 'film' && filmBand < 0) ? 0 : S.mode === 'film' ? full * callQuiet() : S.cwd === 'bubbles' && !S.fixed.bubbles && S.tune ? 0 : S.mode === 'lost' ? full * .4 : dlg.open && S.mode !== 'won' ? full * .6 : full;
    // In play, each repaired system brings back its own instrument. The music box never stops.
    const all = S.mode === 'film' || S.mode === 'title' || S.mode === 'won', parts = [0, 1, 2, 3, 4, 5].map(i => all ? i <= n : !i || FIVE.some(id => BAND[id].part === i && S.fixed[id]));
    const now = [parts, S.mode === 'run', hurry, quiet, S.mode === 'won', hb].join(); if (now === mood) return; mood = now;
    parts.forEach((v, i) => { if (v !== heard[i]) tunes.part(i, v); }); heard = parts; tunes.volume(quiet); tunes.feel(S.mode === 'run' ? { bpm: 148, key: 2, rush: true } : { bpm: S.mode === 'won' ? 132 : hb ? [0, hurry ? 138 : 130, 138, 138, 148][hb] : hurry ? 138 : 104 + n * 4, key: 0, rush: hurry });
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && snd.ctx) wake(); music(); });
  // The helicopter chops along under the music while it flies, and at no other time: this looks again on every frame, so every way out of the flight stops it
  let chops = null, chopAt = 0;
  const chopper = () => { if (snd.ctx?.state !== 'running' || !window.makeChop) return null; if (chops?.ctx !== snd.ctx) chops = window.makeChop(snd.ctx, snd.limit); return chops; };
  const chop = gone => { if (gone === true || S.mode !== 'run' || !snd.on || document.hidden || dlg.open) chops?.stop(); else if (!chops?.playing) chopper()?.play(performance.now() - chopAt > 1500); };
  document.addEventListener('visibilitychange', () => chop()); addEventListener('pagehide', () => chop(true));
  const wake = () => { try {
    if (!snd.ctx) {
      const c = new (window.AudioContext || window.webkitAudioContext)(), l = c.createDynamicsCompressor(), g = c.createGain();
      l.threshold.value = -9; l.knee.value = 6; l.ratio.value = 16; l.attack.value = .002; l.release.value = .14; g.gain.value = 2.2;
      g.connect(l).connect(c.destination); snd.ctx = c; snd.limit = l; snd.loud = g;
    }
    snd.ctx.resume?.().catch?.(() => {}); } catch (e) { snd.ctx = null; } };
  const unlock = () => { if (snd.on && snd.ctx?.state !== 'running') wake(); };
  // Browsers disagree about which of these counts as permission to make noise, so listen for all of them
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(e => addEventListener(e, unlock, true));
  // Marr's roar: made once, then replayed
  let roar = null;
  const rawwwr = (at, loud = 1.15) => {
    if (!snd.on || snd.ctx?.state !== 'running' || !window.makeRawr) return;
    const c = snd.ctx; if (!roar) { const d = window.makeRawr(c.sampleRate); roar = c.createBuffer(1, d.length, c.sampleRate); roar.getChannelData(0).set(d); }
    const s = c.createBufferSource(), g = c.createGain(); g.gain.value = loud; s.buffer = roar; s.connect(g).connect(snd.limit); s.start(c.currentTime + at); duck = [performance.now() + at * 1000 - 120, performance.now() + at * 1000 + 1350]; return s;
  };
  const fx = {
    tap: () => tone(520, .07, 'triangle', .08, 0, 660), bad: () => { tone(190, .22, 'sawtooth', .07, 0, 110); }, whoosh: () => tone(180, .5, 'sine', .09, 0, 420),
    good: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .2, 'triangle', .13, i * .09)), thump: (k = 1) => { tone(95, .16, 'sine', .3, 0, 45); tone(260, .09, 'triangle', .03 + .13 * k, 0, 140); }, hit: () => tone(320, .13, 'square', .08, 0, 120),
    laugh: () => [330, 294, 330, 294, 262].forEach((f, i) => tone(f, .13, 'square', .05, i * .13, f * .86)), down: () => tone(620, 1.5, 'sawtooth', .06, 0, 50),
    win: () => [523, 523, 523, 698, 880, 784, 698, 880, 1047].forEach((f, i) => tone(f, .26, 'triangle', .14, i * .14)), pad: i => tone(TUNES[S.song].hz[i], .32, 'sine', .22),
    song: () => [392, 440, 494, 392, 392, 440, 494, 392, 494, 523, 587].forEach((f, i) => tone(f, .24, 'square', .045, i * .25)),
  };

  // ---------- one press does one thing
  // twice: this is the second tap of a double tap, so whatever the first one brought up or used is not to be pressed again. Puzzle pieces don't ask
  let last1 = [-1e4, 0, 0], twice = false, changed = -1e4;   // changed: when a folder, a file or a dialog last went away from under the finger
  addEventListener('pointerdown', e => { const [t, x, y] = last1; last1 = [performance.now(), e.clientX, e.clientY]; twice = last1[0] - t < 500 && Math.hypot(e.clientX - x, e.clientY - y) < 30; }, true);
  const dbl = e => twice && e.detail > 0, stale = () => twice && performance.now() - changed < 500;
  // A key that is held down presses a button once
  addEventListener('keydown', e => { if (e.repeat && e.key === 'Enter' && e.target.closest?.('button')) e.preventDefault(); }, true);

  // ---------- talking
  // One line at a time, in a bubble with a tail that points at whoever is on the radio. Josh cuts in from the right.
  let queue = [], saidAt = 0, local = false;   // local = the line is only about this folder, so it isn't worth finishing in the next one
  const BLIP = { al: [[165, 'triangle', .2], [196, 'triangle', .2]], me: [[294, 'triangle', .17], [349, 'triangle', .17]], salami: [[620, 'sawtooth', .035], [233, 'sawtooth', .06], [277, 'sawtooth', .06]] };
  const floats = () => app.dataset.hud === 'float' && W && !['run', 'pen', 'title', 'film'].includes(app.dataset.mode);   // the bubble is on top of the picture
  const showLine = again => {
    saidAt = performance.now(); const [who, text] = queue[0], t = $('talk'), f = $('face'), next = $('b-next'), had = document.activeElement === next;
    if (t.dataset.who !== who) { t.dataset.who = who; f.innerHTML = ART[who]; } f.setAttribute('aria-label', `${ART.names[who]}. Hear that again.`);
    t.classList.toggle('big', text.length < 34); t.classList.remove('off'); $('who').textContent = ART.names[who]; $('words').textContent = text; next.hidden = queue.length < 2; if (had && next.hidden) $('b-hint').focus();
    if (['title', 'film'].includes(S.mode)) return;
    if (!again) BLIP[who].forEach(([hz, wave, v], i) => tone(hz, .075, wave, v, i * .07, hz * 1.06));
    if (calm || !t.animate) return;
    $('speech').animate([{ transform: 'scale(.72)', opacity: 0 }, { transform: 'scale(1.05)', opacity: 1, offset: .55 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'ease-out' });
    f.animate([{ transform: 'none' }, { transform: 'translateY(-9%) rotate(-3deg)', offset: .35 }, { transform: 'translateY(2%) rotate(1deg)', offset: .7 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
  };
  const onward = () => { if (queue.length > 1) { queue.shift(); fx.tap(); showLine(); } else if (floats()) $('talk').classList.add('off'); };
  const finger = matchMedia('(pointer:coarse)'), tapWords = t => finger.matches ? t.replace(/\bClick\b/g, 'Tap').replace(/\bclick\b/g, 'tap') : t;
  const say = (...lines) => { queue = lines.map(([who, t]) => [who, tapWords(t)]); local = false; showLine(); };
  // Nobody has had time to read the line in the bubble yet
  const reading = () => queue.length > 0 && performance.now() - saidAt < 1800 + queue[0][1].length * 45;
  // Wait until the line in the bubble has been read, and the answer that belongs to it. Any older chatter is dropped.
  const sayNext = line => { const now = reading(), keep = local ? [] : queue.slice(now ? 0 : 1, count() ? 2 : 1); if (!keep.length) { say(line); return; } queue = [...keep, [line[0], tapWords(line[1])]]; if (now) $('b-next').hidden = false; else showLine(); };
  $('b-next').onclick = e => { e.stopPropagation(); onward(); };
  $('speech').onclick = onward;
  $('face').onclick = () => { if (queue.length) showLine(); };

  // ---------- dialogs. The clock stops while one is open.
  let onEsc = null, rush = 0;   // rush: it came up while the player was typing in the terminal. Until the hands have stopped, Space and Enter press nothing
  dlg.addEventListener('keydown', e => { if (!rush) return; const t = performance.now(); if (e.key.length === 1 && e.key !== ' ') rush = t; else if ((e.key === ' ' || e.key === 'Enter') && e.target.matches('button') && t - rush < 900) e.preventDefault(); }, true);
  const ask = ({ pic, tint, title, html, buttons, esc }) => {
    $('d-pic').innerHTML = pic; const wide = pic === ART.caught; dlg.classList.toggle('scene', wide); if (wide) $('d-pic').firstElementChild.setAttribute('preserveAspectRatio', 'xMidYMax slice'); dlg.style.setProperty('--dc', tint || '#f6b8a8');
    const b = $('d-body'); b.innerHTML = `<h2 id="d-title">${title}</h2>${html || ''}<div class="row"></div>`; dlg.setAttribute('aria-labelledby', 'd-title');
    buttons.forEach(([text, fn, cls], i) => { const k = document.createElement('button'); k.className = 'key ' + (cls || ''); k.textContent = text; k.type = 'button'; k.id = 'd-b' + i; k.onclick = e => { if (!dbl(e)) fn(); }; b.lastElementChild.append(k); });
    onEsc = esc || buttons[buttons.length - 1][1];
    rush = $('shell').contains(document.activeElement) ? performance.now() : 0; if (!dlg.open) dlg.showModal();
    ((!finger.matches && b.querySelector('input')) || b.querySelector('.key')).focus({ preventScroll: true }); dlg.scrollTop = 0;
  };
  const shut = () => { if (dlg.open) dlg.close(); changed = performance.now(); };
  dlg.addEventListener('cancel', e => { e.preventDefault(); onEsc?.(); });

  // ---------- heads-up display
  // The band: a music box that never stops, then one light per system. Lit = that color and that instrument are back.
  const ICON = {
    box: 'M4 11h16v8H4zM4 11l3-6h10l3 6M12 5V2.500M8 15h.01M12 15h.01M16 15h.01', snacks: 'M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM9 18V4l10-1v5L9 9', naptime: 'M4 9c0-2 16-2 16 0v8c0 2.500-16 2.500-16 0zM4 9c0 2 16 2 16 0M9 6 5 2M15 6l4-4',
    phones: 'M3 5h18v14H3zM8 5v9M13 5v9M18 5v9', playground: 'M3 12c2-8 4-8 6 0s4 8 6 0 4-8 6 0', bubbles: 'M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800zM19 16v4M17 18h4', doors: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3',
  };
  const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
  $('bands').innerHTML = `<li class="box on">${icon('box')}<span>Music box</span></li>` + SIX.map(id => `<li style="--c:var(--${dirOf(id).hue})">${icon(id)}<span>${BAND[id].name}</span></li>`).join('');
  $('camera').innerHTML = ART.cam;
  const leaf = $('camera').querySelector('#leaf'), push = $('camera').querySelector('#alpush');
  $('camera').firstElementChild.setAttribute('preserveAspectRatio', 'xMidYMin slice');
  // Three layouts: everything floats over the picture (computers and tablets), a panel under it (phones), a column beside it (phones on their side)
  const hud = () => { const w = innerWidth, h = innerHeight; app.dataset.hud = w > 760 && h > 620 ? 'float' : h <= 620 && w >= 560 && w >= h * 1.25 ? 'side' : 'under'; };
  hud(); addEventListener('resize', hud);
  const goal = raw => { notes(); const text = tapWords(raw); if ($('goal').textContent !== text) $('goal').textContent = text; };
  // The tune game: whose turn it is, and one dot for each note
  const notes = (n = simon.step) => {
    const all = S.mode === 'play' && S.cwd === 'bubbles' && S.tune && !S.fixed.bubbles ? 3 + S.round : 0, el = $('notes'), key = [all, n].join(); $('sign').dataset.turn = all && simon.on || ''; if (el.dataset.key === key) return;
    el.dataset.key = key; el.hidden = !all; el.innerHTML = Array.from({ length: all }, (x, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('');
  };
  const count = () => FIVE.filter(id => S.fixed[id]).length;
  const goalOf = id => !id ? mapGoal() : id === 'playground' && S.out && !S.fixed[id] ? (W ? dirOf(id).outGoal : dirOf(id).outTgoal) : S.fixed[id] ? 'Fixed, and working again.' : id === 'snacks' && !giant() ? VAULT.goals[fakesLeft().length] : id === 'phones' && known() > 2 ? `You have all 3 clues. ${W ? 'Click switchboard.sh and type the password.' : 'Type "run switchboard.sh PASSWORD" to unlock it.'}` : id === 'doors' && S.locks ? `${S.locks} of 3 doors locked. Read the names carefully.` : clueGoal(id) || !W && dirOf(id).tgoal || dirOf(id).goal;
  // While the phones need a password, the three folders with a clue say so
  const known = () => [0, 1, 2].filter(i => S.clues[i]).length, clueIn = id => dirOf(id).files.find(f => f.clue !== undefined)?.clue;
  const clueGoal = id => { const i = clueIn(id); return i === undefined || S.fixed.phones ? '' : S.clues[i] ? known() > 2 ? 'Got it! That\'s all 3 phone clues.' : `Got it! That\'s ${known()} of 3 phone clues.` : S.seen.phones ? 'There\'s a phone clue in one of these files.' : ''; };
  const mapGoal = () => { const n = 5 - count(), c = known(); return n && !S.fixed.phones && (S.seen.phones || c) ? c > 2 ? 'You have all 3 phone clues. Click Phones.' : `Phone clues found: ${c} of 3. Look in the folders with a "?".` : n ? 'Click a folder with a red light.' : W ? S.arrived ? 'Click the door locks, under the rainbow.' : 'Click the helicopter or the door locks.' : 'Type "cd /doors".'; };
  const left = () => 5 - count(), title = () => { const n = left(); return S.cwd ? dirOf(S.cwd).name : n ? `${n} thing${n > 1 ? 's' : ''} to fix` : 'One last thing'; };
  // Done in here: the folder is fixed, or its phone clue is found
  const done = id => !!S.fixed[id] || !S.fixed.phones && !!S.clues[clueIn(id)];
  const state = d => !d.sys ? 'folder' : S.fixed[d.id] ? 'working' : d.id === 'doors' && count() < 5 ? 'locked' : 'down';
  const paint = now => {
    const intact = S.mode === 'title' || S.mode === 'film'; $('bands').classList.toggle('mute', !snd.on);
    SIX.forEach((id, i) => { const on = intact || !!S.fixed[id]; $('bands').children[i + 1].classList.toggle('on', on); });
    $('b-band').setAttribute('aria-label', `The rainbow band: ${S.mode === 'title' ? 'everyone is ready' : intact ? 'everyone is playing' : count() + ' of 5 instruments are playing'}. Show the list.`);
    const n = S.treats; $('b-treat').textContent = `Toss crackers (${n})`; $('b-treat').disabled = !n || S.mode !== 'play' || S.relaxed;
    $('b-hint').disabled = S.mode !== 'play'; $('b-shell').disabled = S.mode !== 'play';
    const here = S.mode === 'play' && S.cwd, up = $('b-up'), n5 = left(); up.hidden = !here; up.classList.toggle('done', !!here && done(here));
    const way = here && S.fixed[here] && here !== 'doors' ? n5 ? `Back to the map: ${n5} to go` : 'Back to the map: doors next' : here && !S.fixed.phones && done(here) && known() > 2 ? 'Back to the map: phones next' : 'Back to the map'; if (up.lastElementChild.textContent !== way) up.lastElementChild.textContent = way;
    app.dataset.at = here && W ? 'dir' : 'map'; $('spot').textContent = title(); $('sign').dataset.hue = here ? dirOf(here).hue : 'map'; if (here) $('way').dataset.hue = dirOf(here).hue;
    if (S.mode !== 'run') $('pct').textContent = '';
    // One arrow at a time, over the one thing to press: the first folder, then wherever there is only one right answer
    const all3 = known() > 2 && !S.fixed.phones; dots(); const first = S.mode !== 'play' || here ? null : !n5 ? 'doors' : !Object.keys(S.seen).length ? FIVE.find(id => !S.fixed[id]) : all3 ? 'phones' : null;
    W?.point(here, here === 'phones' && all3 ? 'switchboard.sh' : here === 'playground' && S.out && !S.fixed[here] ? 'gate.lock' : here === 'bubbles' && !S.tune && !S.fixed[here] ? 'bubble_machine.sh' : null);
    const fe = $('fence'); fe.className = S.fence; fe.hidden = S.mode !== 'play' || !!S.cwd || S.fence === 'gone';
    const alarm = S.fence === 'down' ? 'The Marr containment fence is down!' : 'The Marr containment fence is back up.'; if (!fe.hidden && fe.textContent !== alarm) fe.textContent = alarm;
    W?.marr(S.fence === 'down' && ['play', 'lost', 'run', 'pen'].includes(S.mode) ? 'loose' : 'pen');
    W?.heli?.park(S.flown ? 'doors' : 'pad');   // it stays where the player left it
    if (W) dirOf('doors').files.forEach(f => W.file('doors', f.n, { h: hold ? 0 : 1 }));   // hold: the three script blocks only stand there when they are the puzzle
    if (W) { W.colours(S.fixed, ['title', 'won', 'film'].includes(S.mode), now); dirs.forEach(d => { const st = state(d), clue = S.mode === 'play' && S.seen.phones && !S.fixed.phones && d.files.some(f => f.clue !== undefined && !S.clues[f.clue]); W.status(d.id, S.mode === 'title' || S.mode === 'film' ? '' : clue ? 'clue' : ({ working: 'ok', down: 'down' }[st] || '') + (d.id === first ? ' first' : ''), d.id === first ? st + ', go here next' : clue ? 'has a phone clue' : st); }); }
  };
  let shown = -1;
  const meter = () => {
    const p = Math.max(0, Math.ceil(S.door)), eat = Math.ceil(S.treatT), key = [p, eat, S.mode].join(); if (key === shown) return; shown = key;
    $('camera').classList.toggle('munch', eat > 0); if (!eat) $('camera').querySelectorAll('.fish').forEach(e => e.remove()); $('b-treat').classList.toggle('urge', S.mode === 'play' && !S.relaxed && !eat && p < 30 && S.treats > 0);
    const m = $('meter'); m.firstElementChild.style.transform = `scaleX(${p / 100})`; m.lastElementChild.textContent = S.relaxed ? 'No time limit' : eat ? `Snacking: ${eat}` : `Door: ${p}%`;
    m.setAttribute('aria-valuenow', p); m.setAttribute('aria-valuetext', m.lastElementChild.textContent); m.className = p < 25 ? 'low' : p < 55 ? 'mid' : '';
    const w = .97 - (1 - p / 100) * .72; leaf.setAttribute('transform', `translate(72 0) scale(${w.toFixed(3)} 1) translate(-72 0)`); push.setAttribute('transform', `translate(${((1 - p / 100) * -12).toFixed(1)} 0)`);
  };
  const nudge = (d, why) => { if (d < 0 && S.mode === 'play') stuck.bad++; if (S.relaxed) { if (d < 0) S.oops++; return; } if (d < 0) { S.oops++; fx.thump(); if (!calm) { $('cam').classList.remove('shake'); void $('cam').offsetWidth; $('cam').classList.add('shake'); } } S.door = Math.min(100, S.door + d); if (S.door <= 0 && S.mode !== 'lost') lose(); };

  // Going nowhere for 40 seconds, or two mistakes in a row, and the hint button starts to wave
  const stuck = { t: 0, bad: 0 }, unstick = () => { stuck.t = stuck.bad = 0; };

  // ---------- clues
  const word = () => meats[S.meat].words[0];
  const fill = t => t.replace('{L}', word()[0].toUpperCase()).replace('{N}', word().length).replace('{T}', meats[S.meat].tease);
  const clueText = ['It is a lunch meat, but not salami.', () => `It starts with ${word()[0].toUpperCase()}.`, () => `It has ${word().length} letters.`].map(c => typeof c === 'string' ? () => c : c);

  // ---------- files
  const SIZE = kb => kb >= 1e6 ? (kb / 1e6).toFixed(0) + ' GB' : kb >= 1000 ? (kb / 1000).toFixed(1) + ' MB' : kb + ' KB';
  const alive = (id, n) => !S.gone[id + '/' + n];
  const found = i => { if (S.clues[i]) return; S.clues[i] = true; unstick(); if (S.fixed.phones) return; const n = known(); tone(660, .14, 'triangle', .14, .08); tone(990, .3, 'triangle', .14, .2); paint(); say(['me', `Phone clue ${n} of 3! ${clueText[i]()}${n === 3 ? ' That\'s all of them. Back to the phones!' : ''}`]); goal(goalOf(S.cwd)); due = i; if (!open) clueCard(); };
  // The same pop-up as after a repair, once the file with the clue in it is closed
  let due = null;
  const clueCard = () => { const i = due; due = null; if (i === null || S.mode !== 'play' || !S.cwd || clueIn(S.cwd) !== i || S.fixed.phones) return; popUp('<em>?</em>', 'yellow', `Phone clue ${known()} of 3!`, clueText[i]()); };
  const read = (id, f) => { if (f.clue !== undefined) found(f.clue); return fill(S.fixed[id] && f.ok || f.t); };
  const closeFile = () => { changed = performance.now(); if (open && app.dataset.hud !== 'float') upAt = changed; $('file').hidden = true; open = null; W?.select(); W?.aside(false); clueCard(); };
  const showFile = (id, f) => {
    if (!W) { print(read(id, f)); return; }
    open = { id, n: f.n }; $('f-name').textContent = f.n; $('f-meta').textContent = `${SIZE(f.kb)}, changed ${f.m} by ${f.o}`; $('f-text').textContent = read(id, f);
    $('f-trash').hidden = !dirOf(id).sys || S.fixed[id]; $('file').dataset.hue = dirOf(id).hue; $('file').hidden = false; $('f-text').scrollTop = 0; /* only counts once it shows */ more(); W.select(id, f.n); W.aside(true); W.file(id, f.n, { pulse: true }); fx.tap(); if (kb && !typing()) $('file').focus();
  };
  // Text that goes on below the edge of its box fades away there
  const more = () => { const t = $('f-text'); t.classList.toggle('more', t.scrollHeight - t.clientHeight - t.scrollTop > 6); };
  $('f-text').addEventListener('scroll', more, { passive: true }); new ResizeObserver(more).observe($('f-text'));
  $('f-close').onclick = e => { if (dbl(e)) return; const o = open; closeFile(); fx.tap(); focusFile(o); };
  // Keyboard players: put focus somewhere sensible once the labels for the new view are up
  let kb = false, focusNext = null; const typing = () => { const s = $('shell'); return s.contains(document.activeElement) && getComputedStyle(s).visibility === 'visible'; };   // and leave it alone while it is in the terminal
  addEventListener('keydown', () => { kb = true; }, true); addEventListener('pointerdown', () => { kb = false; focusNext = null; }, true);
  const focusFile = o => { if (o && kb && !typing()) focusNext = () => W?.label(o.id, o.n) || W?.label(o.id); };
  const trash = (id, n) => {
    const f = fileOf(id, n);
    if (f.virus && !S.fixed[id]) {
      const out = `removed ${n} (${SIZE(f.kb)} freed)`, F = f.fake; S.gone[id + '/' + n] = true; closeFile(); W?.file(id, n, { h: 0 }); const left = fakesLeft().length;
      if (!left && !giant()) { fix(id, F && count() < 4 && VAULT.josh[0], F && ['al', F.al]); return F ? `${out}\nIt was ${F.was}!` : out; }
      // One down, but the vault is still full. The door gets a little back for all the reading
      unstick(); tone(660, .14, 'triangle', .14, .08); tone(990, .3, 'triangle', .14, .2); if (!S.relaxed) S.door = Math.min(100, S.door + 4); focusFile({ id, n }); if (S.cwd === id) goal(goalOf(id)); paint();
      const more = giant() ? 'Something huge is still in here.' : `${left === 1 ? 'One fake' : 'Two fakes'} left.`; if (F) popUp('<em>!</em>', 'red', F.head, `It was ${F.was}. ${more}`, 2600);
      if (F) say(['al', F.al]); else { setTimeout(fx.laugh, 500); say(['salami', VAULT.josh[left]], ['al', VAULT.al]); }
      return `${out}\n${F ? `It was ${F.was}! ` : 'The vault is still full. '}${F ? more : VAULT.goals[left].replace('Still full! ', '')}`;
    }
    closeFile(); focusFile({ id, n }); nudge(-4); fx.bad(); const t = !S.fixed[id] && f.nope || f.o === 'jsalami' && 'That\'s evidence! Leave it right where it is.' || 'Hey! That one\'s real, and somebody needs it. Put it back.'; say(['al', t]); local = true; return `rm: ${n}: ${t}`;
  };
  $('f-trash').onclick = e => { if (open && !dbl(e)) trash(open.id, open.n); };

  // The three door scripts trade places after every press, so the names have to be read
  let settle = 0;
  const shuffle = now => { settle = performance.now() + (now ? 0 : 480); W?.shuffle('doors', 'lock_doors.sh', now); };

  // Opening a file is the one verb. It returns a line for the terminal.
  const use = (id, n, viaMole) => {
    if (S.mode !== 'play') return '';
    const f = fileOf(id, n); if (!f || !alive(id, n)) return `${n}: no such file`;
    if (id === 'playground' && S.out && !S.fixed.playground && f.o === 'jsalami') { catchMarr(); return W ? '' : dirOf(id).outTgoal; }
    if (id === 'playground' && !S.out && !S.fixed.playground) { const hit = viaMole || n === mole.file, out = whack(n, viaMole); if (!hit) goal(W ? `Missed! ${5 - S.hits} to go.` : out); return out; }
    if (f.act === 'lamp') return S.fixed.naptime ? (showFile(id, f), '') : lamp(f.i);
    if (f.act === 'password' && !S.fixed.phones) { password(); return ''; }
    if (f.act === 'music') { hush = performance.now() + 3300; fx.song(); showFile(id, f); return 'dee dee dee, dee dee dee, dee dee deeee'; }
    if (f.act === 'pad') return S.fixed.bubbles ? (fx.pad(f.i), W?.file(id, n, { pulse: true }), f.t) : pad(f.i);
    if (f.act === 'machine' && !S.fixed.bubbles) return playTune();
    if (tdoors && ['lock', 'unlock'].includes(f.act)) return tdoors.script(f.act);   // hold-text
    if (f.act === 'lock') {
      unstick(); if (++S.locks >= 3) { win(); return 'CLICK. All three doors are locked.'; }
      fx.thump(); tone(330 + S.locks * 110, .22, 'triangle', .16, .05); W?.file(id, n, { pulse: true }); goal(S.locks === 1 ? 'CLICK! 1 of 3 doors locked. Hey, the blocks are moving!' : 'CLICK! 2 of 3 doors locked. One more!'); if (S.quote && S.mode === 'play') { say(['al', S.quote]); S.quote = ''; } /* hack */ shuffle(); return `CLICK. ${S.locks} of 3 doors locked.`;
    }
    if (f.act === 'unlock') { const had = S.locks; S.locks = Math.max(0, S.locks - 1); nudge(-10); fx.bad(); goal(`${S.locks} of 3 doors locked. Read the names!`); shuffle(); if (S.mode === 'play') say(['al', 'WHY did it just get EASIER for them? Billybob! The OTHER one!']); return had ? `One door unlocked. Oh no. ${S.locks} of 3 doors locked.` : 'All doors unlocked. Oh no.'; }
    if (f.act === 'lick') { nudge(-5); fx.bad(); shuffle(); if (S.mode === 'play') say(['al', 'Something just licked the door. I thought that was the toddlers\' job.']); return 'Doors licked. Tastes like doors.'; }
    showFile(id, f); return '';
  };

  // ---------- folders
  const cd = (id, now) => {
    if (S.mode !== 'play') return;
    if (id === 'heli') { tapHeli(); return; }   // not a folder: the helicopter on the map
    if (id && performance.now() - rattled < 450) return;   // an iPhone also gives a tap to the nearest name, and the helicopter stands close to four of them
    const was = S.cwd;
    if (id === S.cwd && !now) return;
    if (id === 'doors' && count() < 5) { fx.laugh(); const n = 5 - count(); say(['salami', `Nope! ${n} thing${n > 1 ? 's' : ''} to fix first. I built it that way on purpose. It's terrible design.`]); return; }
    if (id === 'doors' && !S.arrived && W) { ready(); return; }
    if (id === 'doors') { S.arrived = true; shuffle(true); }
    if (id === 'doors' && (hold || !S.hacked && hack)) S.seen.doors = true;   // hack: Billybob's line about the three scripts comes after it, and with hold.js never
    due = null; closeFile(); upAt = performance.now(); stuck.bad = 0; if (id && !S.seen[id]) unstick(); simon.on = false; simon.id++; if (id && !S.cwd && S.fence === 'up') S.fence = 'gone'; S.cwd = id; fx.whoosh(); W?.go(id, now);
    goal(id === 'doors' && hold ? '' : goalOf(id));
    if (id === 'snacks' && !S.seen.snacks && !S.fixed.snacks && !now && !calm) { const n = 'one_raisin.txt'; W?.file(id, n, { h: .16 }); setTimeout(() => { if (S.cwd === id && !S.gone[id + '/' + n]) tone(140, .5, 'triangle', .14, 0, 720); if (!S.gone[id + '/' + n]) W?.file(id, n, { h: 1, pulse: true }); }, 2000); }
    if (id && !S.seen[id]) { S.seen[id] = true; if (!S.fixed[id]) sayNext(dirOf(id).enter); }
    if (kb && !$('shell').contains(document.activeElement)) focusNext = () => id ? W?.label(id) : W?.label(was in FOLDERS ? was : 'snacks', null, true);
    uncheer(); W?.party(false); hideMarr(); if (!id && !now) { clearTimeout(rawrWait); rawrWait = setTimeout(rawr, 1500); }
    paint(); sync(); if (!calm && !now) $('sign').animate?.([{ transform: 'translateY(-70%)', opacity: 0 }, { transform: 'translateY(5%) scale(1.05)', opacity: 1, offset: .3 }, { transform: 'scale(1.05)', offset: .85 }, { transform: 'none' }], { duration: id ? 1900 : 700, easing: 'ease-out' });
    if (id === 'doors' && !S.hacked) breakIn();   // hack
    else if (id === 'doors') holdOn();   // hold: a game that comes back after a reload
  };
  // The second tap of a double tap often lands on a Back button that has only just appeared. That one doesn't count.
  let upAt = -1e4;
  $('b-up').onclick = e => { if (!e.detail || performance.now() - upAt > 550) cd(null); };

  // Push puzzle state into the world, used on arrival and after a reload
  const sync = () => {
    if (S.lamps) dirOf('naptime').files.forEach((f, i) => W?.file('naptime', f.n, { lamp: S.fixed.naptime ? '' : S.lamps[i] ? 'on' : 'off', h: S.lamps[i] ? 1 : .3, glow: S.lamps[i] ? .62 : 0, star: S.star && !!S.sol[i] && !S.fixed.naptime, say: `${f.n}, ${S.lamps[i] ? 'on' : 'off'}${S.star && S.sol[i] && !S.fixed.naptime ? ', marked with a star' : ''}` }));
    VAULT.files.forEach(f => { if (!alive('snacks', f.n)) W?.file('snacks', f.n, { h: 0 }); });
    if (S.fixed.playground || S.out || S.mode === 'title') W?.mole(null); else W?.mole('playground', mole.file = mole.file || 'sandbox.cfg', true);
  };

  let cheerOff = 0;
  const cheer = id => {
    const b = BAND[id]; if (!b.back) return;
    $('way').dataset.hue = dirOf(id).hue; popUp(icon(id), dirOf(id).hue, `${b.color} is back!`, b.back + (count() === 5 ? ' That\'s the whole band!' : ''));
  };
  // In a folder the card grows out of the way back and stays until the player leaves. After a moment it shrinks, so the blocks can be seen.
  // On the map it takes the place of the goal for a moment.
  const popUp = (pic, hue, head, text, ms = 5600) => {
    const c = $('cheer'), at = S.cwd; $('way').className = 'card'; c.dataset.hue = hue; c.innerHTML = `<i>${pic}</i><p><b>${head}</b> <span>${text}</span></p>`; c.hidden = false;
    if (!calm) $('way').animate?.([{ transform: 'translateY(45%) scale(.6)', opacity: 0 }, { transform: 'translateY(-5%) scale(1.06)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'ease-out' });
    clearTimeout(cheerOff); cheerOff = setTimeout(() => { if (at && S.cwd === at && S.mode === 'play') $('way').classList.add('small'); else uncheer(); }, at ? ms : 3800);
  };
  const uncheer = () => { clearTimeout(cheerOff); $('cheer').hidden = true; $('way').className = ''; };
  const showBand = () => {
    const intact = S.mode === 'title' || S.mode === 'film';
    ask({ pic: ART.al, tint: '#268988', title: 'The rainbow band', html: `<p>Every system you fix brings back one color of the rainbow and one instrument.</p><ul class="band"><li class="on box"><i>${icon('box')}</i><b>Music box</b><span>Never stopped</span></li>${SIX.map(id => { const on = intact || S.fixed[id]; return `<li class="${on ? 'on' : ''}" style="--c:var(--${dirOf(id).hue})"><i>${icon(id)}</i><b>${id === 'doors' ? 'Violet' : BAND[id].name}</b><span>${on ? id === 'doors' ? 'Doors locked' : S.mode === 'title' ? 'Ready' : 'Playing' : id === 'doors' ? 'Lock the doors last' : 'Fix: ' + dirOf(id).name}</span></li>`; }).join('')}</ul>`, buttons: [['Close', shut, 'big']] });
  };
  $('b-band').onclick = () => { fx.tap(); showBand(); };
  const fix = (id, line, first) => {
    S.fixed[id] = true; S.star = false; unstick(); fx.good(); if (id === 'playground') { S.fence = 'up'; print('The Marr containment fence is back up.', true); } if (!S.relaxed) S.door = Math.min(100, S.door + 12);
    goal(id === 'doors' ? '' : goalOf(S.cwd)); paint(); sync(); upAt = performance.now(); const at = S.cwd; clearTimeout(cheerOff); cheerOff = setTimeout(() => { if (S.cwd === at && S.fixed[id] && S.mode === 'play') cheer(id); }, calm ? 0 : 550);   /* first the player sees what changed, then the card */ W?.party(true); setTimeout(() => { if (S.mode !== 'won') W?.party(false); }, 2400); if (kb && S.cwd === id && $('shell').hidden) $('b-up').focus();
    const n = count(), taunt = n === 5 ? gloats.last : id === 'phones' && !S.clues[0] ? gloats.lucky : gloats[id]; setTimeout(fx.laugh, 650); say(...(first ? [first] : []), ['salami', line || taunt], dirOf(id).fixed, ...(n === 5 ? [['al', 'That is everything but the locks! Go, Billybob! Hold on to your juice boxes!']] : []));
    print(`${dirOf(id).name}: working again.${BAND[id].back ? ` ${BAND[id].color} is back! ${BAND[id].back}` : ''}`, true);
  };

  // ---------- nap lights: press one, its neighbours flip too
  const around = i => [i, i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i - 3, i + 3].filter(j => j >= 0 && j < 9);
  const newLamps = () => { S.lamps = Array(9).fill(0); S.sol = Array(9).fill(0); const picks = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - .5).slice(0, 4); picks.forEach(i => { S.sol[i] = 1; around(i).forEach(j => { S.lamps[j] ^= 1; }); }); if (!S.lamps.some(Boolean)) newLamps(); };
  const lamp = i => {
    S.sol[i] ^= 1; around(i).forEach(j => { S.lamps[j] ^= 1; }); fx.tap(); tone(S.lamps[i] ? 700 : 350, .1, 'sine', .1); sync(); W?.file('naptime', dirOf('naptime').files[i].n, { pulse: true });
    if (!S.lamps.some(Boolean)) fix('naptime');
    return lampMap();
  };
  const lampMap = () => [0, 3, 6].map(r => [0, 1, 2].map(c => (dirOf('naptime').files[r + c].n + (S.lamps[r + c] ? ' ON' : ' off') + (S.star && S.sol[r + c] ? ' *' : ''))).join('\t')).join('\n');

  // ---------- phones: guess the lunch meat
  // How many letters apart two words are. Josh can't spell either, so two is close enough.
  const off = (a, b) => { let r = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(r[j] + 1, q[j - 1] + 1, r[j - 1] + (a[i - 1] !== b[j - 1])); r = q; } return r[b.length]; };
  const guess = v => { const g = v.toLowerCase().replace(/[^a-z]/g, ''); return meats[S.meat].words.includes(g) ? 1 : g.length > 4 && meats[S.meat].words.some(w => off(g, w) <= 2) ? 2 : 0; };
  const password = () => {
    const found = [0, 1, 2].filter(i => S.clues[i]); fx.laugh();
    ask({ pic: ART.salami, title: 'Say the magic word', html: `<div class="quote"><p>"This is my switchboard now. No password, no phones."</p><p id="pw-no" role="alert"></p></div><ul class="notes" aria-label="Phone clues">${[0, 1, 2].map(i => found.includes(i) ? `<li>${clueText[i]()}</li>` : `<li class="no"><b>?</b> ${['Look in Salami\'s folder', 'Look in your folder', 'Look in the lost and found'][i]}</li>`).join('')}</ul><input id="pw" aria-label="Password" placeholder="${S.clues[2] ? [...word()].map((c, i) => !i && S.clues[1] ? c.toUpperCase() : '_').join(' ') : S.clues[1] ? word()[0].toUpperCase() + '...' : ''}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="24">`,
      buttons: [['Try it', tryPw, 'go'], found.length < 3 ? ['Go and look for clues', () => { shut(); cd(null); }] : ['Not yet', shut]], esc: shut });
    $('pw').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) tryPw(); } };
  };
  let tried = '', triedAt = 0;
  const tryPw = () => {
    const v = $('pw').value; if (!v.trim()) { $('pw').focus(); return; }
    if (v === tried && performance.now() - triedAt < 700) return; tried = v; triedAt = performance.now();   // the same press twice
    const ok = guess(v); if (ok) { shut(); fix('phones', ok === 2 && 'That\'s not how you spell it! ...Fine. I can\'t spell it either.'); return; }
    const g = v.toLowerCase().trim(); $('pw-no').textContent = wrong[S.oops % wrong.length] + (g === 'salami' ? ' Everybody tries salami.' : g === 'please' ? ' Nice manners, though.' : ''); $('pw').select(); fx.laugh(); if (Object.keys(S.clues).length) nudge(-4); else stuck.bad++; if (S.mode === 'lost') return;
    if (!calm) { $('d-pic').classList.remove('shake'); void $('d-pic').offsetWidth; $('d-pic').classList.add('shake'); }
  };

  // ---------- playground: five hits on the sausage
  const hopAway = () => { if (mole.skip > 0) mole.skip--; const fs = dirOf('playground').files.map(f => f.n).filter(n => n !== mole.file); mole.file = fs[Math.random() * fs.length | 0]; mole.t = 0; W?.mole('playground', mole.file); };
  const whack = (n, onIt) => {
    if (!onIt && n !== mole.file) { fx.tap(); W?.file('playground', n, { pulse: true }); return `${n} is just ${n}. salami.exe is on ${mole.file}.`; }
    S.hits++; unstick(); fx.hit(); W?.ouch(); W?.file('playground', mole.file, { pulse: true });
    if (S.hits >= 5) { W?.bye(); tone(300, .9, 'triangle', .1, .1, 1100); setTimeout(fx.laugh, 650); say(['salami', yelps[4]]); S.out = true; fx.good(); goal(goalOf('playground')); paint(); if (W) setTimeout(() => { if (S.mode === 'play' && S.cwd === 'playground' && !dlg.open) catchMarr(); }, 1900); return 'salami.exe: terminated\n\n' + dirOf('playground').outTgoal; }
    mole.skip = S.hits; mole.easy = 0; hopAway(); goal(`salami.exe: "${yelps[S.hits - 1]}" ${5 - S.hits} to go.`); return `Hit ${S.hits} of 5. It hopped to ${mole.file}.`;
  };

  // ---------- the sausage is gone, so now catch Marr and get his fence working. pen.js plays it, this starts it and scores it
  let pen = null;
  const caged = () => { S.mode = app.dataset.mode = 'play'; W?.enable(true); S.cwd = 'x'; cd(null, true); fix('playground'); goal(mapGoal()); };
  const catchMarr = () => {
    if (S.mode !== 'play' || S.fixed.playground || !W) return; if (!pen) { caged(); return; }
    ask({ pic: ART.me, tint: '#7cc6ee', title: 'Marr is still out there', html: `<p>The sausage is gone, but Marr's pen is empty and the power is off.</p><p><b>First</b>, ${finger.matches ? 'tap' : 'click'} the ground to drop snacks and lead him home. He startles easily, so don't drop one right on top of him.</p><p><b>Then</b> flip the breakers to switch his fence back on, before he wanders out again.</p>`,
      buttons: [['Go get him', () => { shut(); hunt(); }, 'big'], [S.relaxed ? 'Let Unc Al do it' : 'Let Unc Al do it (door -10%)', () => { shut(); if (!S.relaxed) S.door = Math.max(5, S.door - 10); caged(); }], ['Not yet', shut]] });
  };
  const ENDING = ['ending', 'off'];   // the fence is back up: too late to leave, he's caught
  const leaveMarr = () => { shut(); if (S.mode !== 'pen') return; pen.stop(); S.mode = app.dataset.mode = 'play'; W.enable(true); S.cwd = 'x'; cd(null, true); goal(mapGoal()); };
  const hunt = () => {
    closeFile(); toggleShell(false); hideMarr(); S.mode = app.dataset.mode = 'pen'; W.enable(false); paint(); goal('');
    // oops: Marr got startled or got out. It costs a little, but never the last of the door
    if (!pen.play({ done: caged, oops: () => { if (S.relaxed || S.door > 8) nudge(-4); } })) caged();
  };

  // ---------- bubbles: copy the tune
  const PADS = () => dirOf('bubbles').files.filter(f => f.act === 'pad');
  const playTune = () => {
    const names = () => 'The tune: ' + S.tune.slice(0, 3 + S.round).map(p => PADS()[p].t).join(', ');
    if (simon.on === 'show') return names();
    if (!S.tune) { S.song = Math.random() * TUNES.length | 0; S.tune = [...TUNES[S.song].seq]; S.round = 0; paint(); }
    const seq = S.tune.slice(0, 3 + S.round), id = ++simon.id, gap = 620 - S.round * 80; simon.on = 'show'; simon.step = 0; goal(`Round ${S.round + 1} of 3. Watch and listen.`); W?.file('bubbles', 'bubble_machine.sh', { pulse: true });
    seq.forEach((p, i) => setTimeout(() => { if (simon.id !== id) return; notes(i + 1); W?.file('bubbles', PADS()[p].n, { pulse: true }); fx.pad(p); }, 700 + i * gap));
    setTimeout(() => { if (simon.id !== id) return; simon.on = 'play'; goal(`Round ${S.round + 1} of 3. Your turn!`); }, 700 + seq.length * gap);
    return names();
  };
  // Nobody hears a tune while the game is in the background, so it starts over when the player is back
  document.addEventListener('visibilitychange', () => { if (document.hidden) { simon.cut = simon.on === 'show'; if (simon.cut) { simon.on = false; simon.id++; } } else if (simon.cut) { simon.cut = false; again(600); } });
  const again = ms => { const id = ++simon.id; setTimeout(() => { if (simon.id !== id || S.cwd !== 'bubbles' || S.mode !== 'play') return; if (document.hidden) simon.cut = true; else print(playTune()); }, ms); };
  const pad = i => {
    if (simon.on === 'show') return 'Wait for the tune to finish.';
    W?.file('bubbles', PADS()[i].n, { pulse: true }); fx.pad(i);
    if (simon.on !== 'play') { goal('Open bubble_machine.sh in the middle to hear the tune first.'); return PADS()[i].t; }
    if (S.tune[simon.step] !== i) { simon.on = false; simon.step = 0; nudge(-2); if (S.mode !== 'play') return ''; setTimeout(fx.bad, 180); goal('Wrong note. Listen again.'); again(1100); return 'Wrong note. Listen again.'; }
    simon.step++; unstick();
    if (simon.step < 3 + S.round) { notes(); return PADS()[i].t; }
    simon.on = false; simon.step = 0; S.round++;
    if (S.round >= 3) { fix('bubbles'); return ''; }
    goal('Yes! Next round coming up.'); again(900);
    return `Round ${S.round} done. Here comes the next one.`;
  };

  // ---------- the flight to the doors
  const ready = () => ask({ pic: ART.me, tint: '#7cc6ee', title: 'It\'s a long way to the doors', html: '<p>Josh has covered the road in salami. ' + (finger.matches ? 'Put a thumb anywhere and slide it left or right to steer the helicopter.' : 'Steer the helicopter with the arrow keys or the mouse.') + '</p><p>' + (S.relaxed ? 'Grab the juice boxes if you like. They\'re just a bonus.' : 'Every salami you hit weakens the door, and every juice box makes it stronger.') + '</p>',
    buttons: [['Fly', () => { shut(); fly(); }, 'big'], [S.relaxed ? 'Walk around the side' : 'Walk instead (door -10%)', () => { shut(); if (!S.relaxed) S.door = Math.max(5, S.door - 10); S.arrived = true; cd('doors'); }], ['Not yet', shut]] });
  // Tapping the helicopter on the map: too soon and it only rattles, otherwise it is the same as pressing the door locks
  // Whatever was still waiting to be said comes after it: the first thing in line may be how to play
  let rattled = -1e4;
  const tapHeli = () => { if (twice) return; const n = left(); if (!n) { cd('doors'); return; } rattled = performance.now(); W?.heli?.rattle(); if (snd.on) chopper()?.rattle(); say(['al', window.STORY.heli.early[n]], ...queue.slice(1)); };
  const fly = () => {
    closeFile(); toggleShell(false); hideMarr(); S.mode = 'run'; app.dataset.mode = 'run'; paint(); goal('Fly! Dodge the salami.'); fx.whoosh(); chopAt = performance.now(); say(['me', window.STORY.heli.off]);
    let told = 0, hits = 0, juice = 0, flash = 0;
    W.startRun({
      hit() { fx.hit(); nudge(-Math.max(.01, Math.min(6, S.door - 8))); if (S.mode === 'run' && performance.now() - saidAt > 1500) say(['me', ouch[hits++ % ouch.length]]); },
      near() { tone(300, .22, 'sawtooth', .05, 0, 900); flash = performance.now() + 900; if (!S.relaxed) S.door = Math.min(100, S.door + 1); },
      juice() { tone(880, .12, 'sine', .15); tone(1175, .16, 'sine', .15, .08); if (!juice++) say(['me', 'Hydration is a growth strategy.']); if (!S.relaxed) S.door = Math.min(100, S.door + 2); },
      progress(p) { if (told < 3 && p * 4 > told + 1) say(['salami', TAUNTS[told++]]); goal(performance.now() < flash ? 'Ooh, close one!' : 'Fly! Dodge the salami.'); const far = `${Math.round(p * 20) * 5}% of the way there.`; if ($('pct').textContent !== far) $('pct').textContent = far; },
      done() { S.mode = app.dataset.mode = 'play'; S.arrived = S.flown = true; S.cwd = null; cd('doors'); },
    });
  };

  // ---------- hack: on arrival at the locks, once per game, Billybob types anything at all while Unc Al holds the door. hack.js plays it
  let hack = null;
  const breakIn = () => {
    if (!hack) { holdOn(); return; } if (W) toggleShell(false); hideMarr(); focusNext = null; S.mode = app.dataset.mode = 'hack'; W?.enable(false); W?.go('doors', true); paint(); goal('');
    hack.play({ done: () => {
      S.hacked = true; S.quote = hack.read; if (holdOn()) return;   // hold
      S.hacked = true; S.mode = app.dataset.mode = 'play'; W?.enable(true); shuffle(true); S.quote = hack.read; paint(); goal(goalOf('doors')); say(dirOf('doors').enter); W?.party(true); setTimeout(() => { if (S.mode !== 'won') W?.party(false); }, 2400);
      print('$ cat what_i_typed.js\n' + (hack.typed.slice(W ? -24 : -9).join('\n').trim() || '// nothing at all')); if (!W) { print(tdoors ? 'ACCESS GRANTED. The locks work again!' /* hold-text */ : 'ACCESS GRANTED. The three locks are in here: "ls" lists them, "run" runs one.', true); $('log').scrollTop = 1e6; } $('labels').tabIndex = -1; if (W && kb) focusNext = () => $('labels') /* Enter does nothing there, and Tab goes to the first script */; else if (!W && !finger.matches) focusNext = () => $('line').offsetParent ? $('line') : false;   // hold-text: the next thing to do is typing, but the terminal only comes back with the next frame
    } });
  };

  // ---------- hold: after the hack the player holds the three back doors shut until their locks catch (hold.js). holdOn says whether that has begun
  // If it can't be made, or breaks, it is thrown away, and the three script blocks are the last puzzle, as they are in the terminal
  let hold = null;
  const holdOn = () => {
    if (!hold) return false; if (S.locks > 2) { S.mode = 'play'; win(); return true; }   // it was locking up when the page went away
    toggleShell(false); hideMarr(); closeFile(); uncheer(); focusNext = null; S.hacked = true; S.treatT = 0; S.mode = 'hold'; app.dataset.mode = 'run' /* the same layout as the flight: a big picture and a small panel */; S.cwd = 'doors'; W.enable(false); W.go('doors', true); paint();
    try { hold.play({ locks: S.locks, shut: S.shut, locked: l => { S.locks = l.length; S.shut = l; }, done: () => { S.mode = 'play'; win(); }, fail: noHold }); } catch (e) { noHold(e); return false; } return true;
  };
  const noHold = e => { console.error(e); const was = hold; hold = null; try { was?.stop(); } catch (x) { /* it is broken anyway */ } paint(); if (S.mode !== 'hold') return; S.mode = app.dataset.mode = 'play'; W.ground('doors', true); W.go('doors', true); if (S.locks > 2) { win(); return; } /* nothing left to lock */ W.enable(true); shuffle(true); paint(); goal(goalOf('doors')); say(dirOf('doors').enter); };

  // ---------- the intro
  let foley = null, style = 'book', intro = null;   // the picture book. 'film' is the 3D film, which is hidden for now

  // ---------- start, lose, win
  const start = () => {
    wake(); const relaxed = $('relaxed').checked; S = fresh(); store.set('ss-meat', lastMeat = String(S.meat)); S.relaxed = relaxed; newLamps(); mole = { file: 'sandbox.cfg', t: 0 }; shown = -1; $('log').textContent = '';
    dirs.forEach(d => d.files.forEach(f => W?.file(d.id, f.n, { h: 1, glow: 0, star: false }))); W?.party(false); shut();
    S.mode = 'film'; app.dataset.mode = 'film'; goal(''); filmBand = 5; meter(); paint(true); W?.mole(null);
    if (style === 'none' /* only tests */ || !intro?.play(style, taunt) && !intro?.play('book', taunt)) taunt();   // no 3D, no film: then it's the book
  };
  const taunt = () => {
    S.mode = 'intro'; app.dataset.mode = 'play'; W?.go(null, true); fx.down(); paint(); sync(); meter(); setTimeout(fx.laugh, 900);
    ask({ pic: ART.salami, title: 'Nuh-uh-uh!', html: '<div class="quote"><p>"You smashed my snacks, Sandyturds, so I smashed your daycare. The lights, the phones, all of it. I even took your colors."</p><p>"By the time you fix it, I\'ll be across the street with the keys to the daycare\'s crypto wallets. You\'ll never catch Josh Salami!"</p></div>', buttons: [['Get to work', begin, 'big']] });
  };
  const begin = () => { shut(); if (S.mode !== 'intro') return; paint(); if (!reach?.opening(work)) work(); };   // reach: first Unc Al explains the door
  const work = () => {
    if (S.mode !== 'intro') return; S.mode = 'play'; unstick(); paint(); goal(mapGoal()); W?.enable(true); [0, .32, .64].forEach(at => { tone(740, .15, 'square', .06, at); tone(554, .15, 'square', .06, at + .16); }); print('The Marr containment fence is down!', 'alert') /* console: it says hello by itself */; rawrT = -1e6; clearTimeout(rawrWait); rawrWait = setTimeout(rawr, 3500);
    say(['me', 'It\'s a UNIX system! I know this! ...Okay, I don\'t know this. I\'m more in the sand space.'], ['al', W ? 'Buildings are folders. Click one with a red light, and fix what\'s inside.' : 'Every folder is a building, Billybob. Type "ls" to see what\'s down, "cd" to go there, and "help" if you get lost.']);
    if (kb) focusNext = () => W?.label('snacks', null, true);
    if (!W) { toggleShell(true); print('No 3D on this device, so you get the terminal. Real UNIX people prefer it.', true); }
  };
  const lose = () => {
    const wasRun = S.mode === 'run'; W?.stopRun(); S.mode = 'lost'; S.losses++; simon.on = false; simon.id++; closeFile(); paint(); meter(); [0, .12, .24, .36, .5].forEach(at => tone(90, .15, 'sine', .3, at, 45));
    const again = () => { shut(); S.door = 65; const spare = !S.treats; if (spare) S.treats = 1; S.spare = spare; S.doorSaid = 1; S.mode = app.dataset.mode = 'play'; if (wasRun) { S.cwd = 'x'; cd(null, true); } paint(); goal(goalOf(S.cwd)); say(['al', 'We got them all out. One of them was in the ceiling. Everything you fixed is still fixed, so keep going!'], ...(spare ? [['al', spareLine]] : [])); };
    ask({ pic: ART.sticky, tint: '#ffce1f', title: 'The toddlers got in', html: '<p>Now the keyboard is sticky, and so is the ceiling. Somebody is wearing the router as a hat.</p>', buttons: [['Herd them out and keep going', again, 'big']] });
  };
  const spareLine = window.STORY.spare;
  const clock = t => `${t / 60 | 0}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const win = () => {
    if (S.mode !== 'play') return;
    S.fixed.doors = true; S.mode = 'won'; S.door = 100; closeFile(); toggleShell(false); paint(); goal('Doors locked.'); fx.thump(); setTimeout(fx.win, 350); W?.party(true); W?.enable(false); say(dirOf('doors').fixed);
    const best = +store.get('ss-best') || 0, record = !S.relaxed && !S.losses && (!best || S.t < best); if (record) store.set('ss-best', Math.floor(S.t * 10) / 10 /* never rounded up, or the title says a second more than the card */); S.record = record;
    setTimeout(result, calm ? 300 : 2200);
  };
  const result = () => {
    if (S.mode !== 'won') return;
    const r = S.losses ? 3 : S.oops > 6 ? 2 : S.oops > 2 || S.t > 420 ? 1 : 0;
    ask({ pic: ART.caught, tint: '#7cc6ee', title: 'The daycare is safe', html: `<p>Josh Salami only made it as far as the sandbox, where a toddler in a raptor suit and a tutu was waiting with a juice box. Marr found the keys to the crypto wallets in the diaper cream and traded them for a rainbow poptart.</p><p>Billybob promised to make Josh some new snacks and not to smash these ones. Nobody believes it.</p><p>Billybob is now <b>${ranks[r][1]}</b>, and Unc Al is finally asleep.${S.grep ? ' You used grep, which is a lot faster than flying.' : ''}</p>${con.found ? `<p>Console secrets found: ${con.found} of ${con.total}.</p>` /* console */ : ''}<dl><div><dt>Time</dt><dd>${clock(S.t)}</dd></div><div><dt>Goofs</dt><dd>${S.oops}</dd></div><div><dt>Crackers left</dt><dd>${S.treats}</dd></div></dl>${S.record ? '<p>That is your best time on this device.</p>' : ''}`,
      buttons: [['Play again', home, 'big']] });
  };
  const home = () => { shut(); hack?.stop(); /* hack */ hold?.stop(); /* hold */ pen?.stop(); W?.stopRun(); hideMarr(); closeFile(); uncheer(); simon.on = false; simon.id++; hush = 0; focusNext = null; S = fresh(); goal(''); app.dataset.mode = 'title'; W?.party(false); W?.enable(false); W?.go(null, true); W?.mole(null); dirs.forEach(d => d.files.forEach(f => W?.file(d.id, f.n, { h: 1, glow: 0, star: false }))); toggleShell(false); shown = -1; meter(); paint(true); greet(); $('b-start').focus(); };
  const greet = () => { const b = +store.get('ss-best'); $('best').hidden = !b; if (b) $('best').textContent = `Your best time: ${clock(b)}`; say(['al', 'Unc Al here. Everybody\'s asleep and nothing\'s on fire. I might even close my own eyes for a minute.']); };
  $('b-start').onclick = start;

  // ---------- something got through the fence
  let rawrT = 0, rawrOff = 0, rawrWait = 0;
  // now = the player tapped the fence sign, so Marr comes straight away, then the little Marr runs out across the map
  const rawr = now => {
    if (S.fence !== 'down' || S.mode !== 'play' || S.cwd || (now === true ? !$('marr').hidden : performance.now() - rawrT < 22000)) return;
    if (now !== true && (queue.length > 1 || reading() || dlg.open)) { clearTimeout(rawrWait); rawrWait = setTimeout(rawr, 500); return; }   // he waits for a gap in the conversation
    rawrT = performance.now(); if (now !== true) say(pops[S.pops++ % pops.length]); W?.marrAway(now === true ? 2.3 : 3.4, now === true); stomp();   // console
    [.3, .68, 1].forEach(at => tone(78, .3, 'sine', .42, at, 30)); rawwwr(calm ? .1 : .98);   // boom, boom, boom, RAWWWWR as the jaws open
  };
  const stomp = () => { const r = $('marr'); r.innerHTML = ART.marr; r.hidden = true; void r.offsetWidth; r.hidden = false; clearTimeout(rawrOff); rawrOff = setTimeout(hideMarr, calm ? 3200 : 2600); };   // console: shared with the terminal
  const hideMarr = () => { clearTimeout(rawrOff); $('marr').hidden = true; $('marr').innerHTML = ''; };

  $('fence').onclick = () => { wake(); if (S.fence === 'down') rawr(true); else if (!W || W.marrAt?.spook()) caught(); };

  // Tapping the little Marr on the map: a small roar, a line, and crackers on every third catch if there is room for them
  const caught = () => {
    rawwwr(.12, .6); if (S.mode !== 'play') return; const loose = S.fence === 'down', n = loose ? S.caught = (S.caught || 0) + 1 : 0, gift = loose && n % 3 === 0 && S.treats + S.reach.on < 3 /* reach: one may be on its way */ && !S.relaxed;
    if (gift) { S.treats++; fx.good(); paint(); } if (gift || queue.length < 2) say(['me', !loose ? MARR.pen : gift ? MARR.gift : MARR.found[(n - 1) % MARR.found.length]]);
  };

  // ---------- Biscuit chases Marr across the map, and Marr chases him back (chase.js)
  // go: a good moment to start. busy: there is something to read or to watch, so none starts. wait: the clock has stopped. stop: something covers the map, so Biscuit runs off. door: Unc Al reaches for crackers, and Biscuit is in that picture
  const chaseMood = () => dlg.open || document.hidden || S.mode === 'lost' ? 'wait' : S.mode !== 'play' || con.shown === 'on' ? 'stop' : $('reach')?.hidden === false ? 'door' : queue.length > 1 || reading() || floats() && innerHeight > innerWidth && !$('talk').classList.contains('off') /* on an upright tablet the bubble hides the road */ || !$('cheer').hidden || !$('marr').hidden ? 'busy' : 'go';
  // There is only one Biscuit: while he is out on the map he isn't beside the radio
  let growl = null; const noGrowl = () => { try { growl?.stop(); } catch (e) { /* over already */ } growl = null; };
  const chased = what => {
    const pup = window.game?.pup; if (what === 'woof') (fx.woof || pup?.bark)?.(.5); else if (what === 'rawr') growl = rawwwr(0, .4);
    else if (what === 'start') pup?.go?.('map'); else if (!pup?.at || pup.at === 'map') pup?.go?.('radio');   // unless he has been called away to the door already
    if (what === 'end' && S.mode !== 'play') noGrowl();   // gone Home
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) noGrowl(); }); addEventListener('click', () => { if (!snd.on) noGrowl(); });   // on the window, so after the Sound button has done its work

  // ---------- helpers on the console
  $('b-treat').onclick = e => { if (dbl(e) || !S.treats || S.mode !== 'play') return; if (S.door > 88) { fx.tap(); say(['al', 'Save the crackers. The door is fine. I\'m the one who\'s hungry.']); return; }
    const cb = $('camera'); cb.querySelectorAll('.fish').forEach(e => e.remove()); for (let i = 0; i < 7; i++) { const e = document.createElement('i'); e.className = 'fish'; e.style.animationDelay = i * 70 + 'ms'; e.style.setProperty('--x', 50 + i * 4 % 17 + 'px'); cb.append(e); }
    say(['al', S.spare ? treats[1] : treats[3 - S.treats]], ...(S.treats === 1 && !S.spare ? [['al', window.STORY.reachTip]] : []) /* reach */); S.treats--; S.treatT = 12; S.door = Math.min(100, S.door + 12); fx.good(); const had = document.activeElement === $('b-treat'); paint(); if (had && !S.treats) $('b-hint').focus(); };
  const hints = () => {
    if (S.cwd === 'snacks' && !S.fixed.snacks && !giant()) return ['fakes', VAULT[W ? 'fakeHints' : 'fakeThints'].map(t => t.replace('{F}', fakesLeft()[0]))];
    if (known() > 2 && !S.fixed.phones && (!S.cwd || S.cwd === 'phones')) return ['clues-' + S.cwd, [S.cwd ? dirOf('phones').hints[2] : W ? mapGoal() : 'You have all 3 phone clues. Type "cd /phones".']];
    const k = S.cwd || (count() < 5 ? 'map' : 'last'), next = FIVE.find(i => !S.fixed[i]) || 'doors', list = k === 'playground' && S.out && !S.fixed[k] ? dirOf(k)[W ? 'outHints' : 'outThints'] : k === 'map' ? [`Anything ${W ? 'with a red light' : 'marked DOWN'} is broken, and you can fix them in any order. Try this one next: ${dirOf(next).name}.`, `Still down: ${FIVE.filter(i => !S.fixed[i]).map(i => dirOf(i).name).join(', ')}.`] : k === 'last' ? [W ? 'Click "Door locks", under the rainbow.' : 'Type "cd /doors".'] : S.fixed[k] || (!dirOf(k).sys && S.fixed.phones) ? [W ? 'Nothing left to do in here. Head back to the map.' : 'Nothing left to do in here. Type "ls /" to see what\'s still down.'] : !dirOf(k).sys && done(k) ? [`You've got the clue from in here. ${W ? 'Head back to the map.' : 'Type "ls /" to see what\'s still down.'}`] : !W && dirOf(k).thints || dirOf(k).hints;
    return [k, list];
  };
  // One dot for each hint that is left in here
  const dots = () => { if (S.mode !== 'play') { $('left').textContent = ''; return; } const [k, list] = hints(), n = Math.max(0, list.length - (S.hint[k] || 0)); $('left').innerHTML = list.map((x, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join(''); $('b-hint').setAttribute('aria-label', `Hint: ask Unc Al. ${n ? `${n} new one${n > 1 ? 's' : ''} for this` : 'Hear the last one again'}`); };
  const hint = () => {
    const [k, list] = hints(); unstick();
    const n = Math.min(S.hint[k] || 0, list.length - 1); S.hint[k] = n + 1; dots(); if (k === 'naptime' && n === list.length - 1 && !S.fixed.naptime) { S.star = true; sync(); }
    if (k === 'phones' && n === 2) S.clues[1] = S.clues[2] = true; paint();
    const t = fill(list[n]); say(['al', t]); local = true; return t + (k === 'naptime' && S.star ? ' (' + S.sol.map((v, i) => v ? dirOf('naptime').files[i].n : '').filter(Boolean).join(', ') + ')' : '');
  };
  $('b-hint').onclick = e => { if (dbl(e)) return; fx.tap(); const t = hint(); if (!W) print(t); };
  let asked = false, woke = -1e4; ['pointerdown', 'keydown'].forEach(n => $('b-sound').addEventListener(n, () => { asked = !$('tap-tune').hidden; }));   // "Tap for music" points at this button, so that tap starts the music and never mutes it
  $('b-sound').onclick = () => { if (performance.now() - woke < 1000) return; /* an eager second tap */ if (asked || !$('tap-tune').hidden) { asked = false; woke = performance.now(); wake(); fx.tap(); return; } snd.on = !snd.on; store.set('ss-sound', snd.on ? 'on' : 'off'); soundKey(); wake(); fx.tap(); music(); paint(); };
  const soundKey = () => { $('b-sound').title = snd.on ? 'Sound is on' : 'Sound is off'; $('b-sound').setAttribute('aria-pressed', snd.on); };

  // ---------- terminal: everything about it is in console.js, and this is what it may use (console)
  const con = window.makeConsole({
    $, app, dlg, calm, dirs, dirOf, say, fx, tone, SIZE, alive, count, state, goalOf, done, guess, off, cd, use, fix, nudge, hint, trash, read, paint, lampMap, catchMarr: () => catchMarr(), five: FIVE,
    S: () => S, W: () => W, mole: () => mole.file, whack: () => whack(mole.file, true), wrong: () => wrong[S.oops % wrong.length], clueText: i => clueText[i](), peek: (id, f) => fill(S.fixed[id] && f.ok || f.t),
    far: d => d.id === 'doors' && (!!hold || !S.arrived && (count() < 5 || !!W)), idle: () => queue.length < 2 && !dlg.open && performance.now() - saidAt > Math.max(4500, 1500 + (queue[0]?.[1].length || 0) * 45),
    clues: () => { unstick(); paint(); if (!S.cwd) goal(mapGoal()); if (S.fixed.phones) return; tone(660, .14, 'triangle', .14, .08); tone(990, .3, 'triangle', .14, .2); if ([0, 1, 2].every(i => S.clues[i])) say(['me', 'All three phone clues at once! I love this grep person. Back to the phones!']); },
    party: () => { W?.party(true); setTimeout(() => { if (S.mode !== 'won') W?.party(false); }, 2400); const at = S.cwd; if (at) dirOf(at).files.forEach((f, i) => [0, 9].forEach(k => setTimeout(() => { if (S.cwd === at && alive(at, f.n)) W?.file(at, f.n, { pulse: true }); }, (i + k) * 130))); },
    rawr: loose => { if (loose && !S.cwd) { rawr(true); return; } rawwwr(calm ? .1 : loose ? .98 : .1, loose ? 1.15 : .5); if (loose) stomp(); },
    doors: () => tdoors,   // hold-text
    extra: { reach: () => { const no = reach?.why() ?? 'Not right now.'; if (!no) reach.start(); return no; } },   // commands from other parts of the game (reach)
  }), { print, toggle: toggleShell } = con;
  $('b-home').onclick = () => {
    fx.tap(); if (S.mode === 'film') { intro.quit(); home(); return; }
    if (S.mode === 'pen' && !ENDING.includes(pen?.stage)) { ask({ pic: ART.me, tint: '#7cc6ee', title: 'Leave Marr for now?', html: '<p>You can go back to the map and catch him later. He\'ll wait. Probably.</p><p>Going to the title screen ends this game.</p>', buttons: [['Keep playing', shut, 'big'], ['Back to the map', leaveMarr], ['Title screen', home]], esc: shut }); return; }
    ask({ pic: ART.me, tint: '#7cc6ee', title: 'Back to the title screen?', html: '<p>This game will end, and anything you\'ve fixed will be broken again.</p>', buttons: [['Keep playing', shut, 'big'], ['Title screen', home]], esc: shut });
  };

  // The page itself never zooms, two fingers only zoom the picture. style.css says so too, but older iPhones ask here
  ['gesturestart', 'gesturechange'].forEach(n => document.addEventListener(n, e => e.preventDefault(), { passive: false }));

  // ---------- keyboard
  const held = new Set(), KEY = { ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r', ArrowUp: 'u', w: 'u', ArrowDown: 'n', s: 'n' }, keyOf = e => KEY[e.key?.length === 1 ? e.key.toLowerCase() : e.key];
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !dlg.open && S.mode === 'play') {   // close the innermost thing first
      if (con.esc(e.target, open)) { /* console: it folded */ } else if (open) { const o = open; closeFile(); focusFile(o); } else if (S.cwd && W) cd(null);
      return;
    }
    if (e.key === 'Escape' && ['pen', 'hold'].includes(S.mode) && !dlg.open) { e.preventDefault(); $('b-home').click(); return; }
    if (e.target.matches('input,pre,#log') || dlg.open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (keyOf(e)) { held.add(keyOf(e)); if (e.key.startsWith('Arrow')) e.preventDefault(); }
    else if (S.mode === 'play' && (e.key === '`' || e.key === '/')) { e.preventDefault(); toggleShell(true); }
  });
  addEventListener('keyup', e => held.delete(keyOf(e)));
  addEventListener('blur', () => held.clear());

  // ---------- the loop
  let last = 0, thump = 0, waving = false, reach = null;   // reach
  let tdoors = null;   // hold-text: without 3D the player holds the doors in the terminal (hold-text.js)
  let pup = null;   // Unc Al's corgi beside the radio. pup.js runs him. Other parts of the game may use pup.go('map' | 'door' | 'radio'), pup.mood(m) and pup.bark(loud)
  const frame = now => {
    requestAnimationFrame(frame);
    const dt = Math.min(.1, (now - last) / 1000 || 0); last = now;
    if (!dlg.open && (S.mode === 'play' || S.mode === 'run')) {
      S.t += dt; if (S.mode === 'play') stuck.t += dt; S.treatT = Math.max(0, S.treatT - dt);
      if (S.mode === 'play' && !S.relaxed && !S.treatT) {
        S.door -= 100 / HOLD * dt * Math.min(open ? .5 : 1, con.pace());   // console: slower while the player types
        const d = DOOR[S.doorSaid]; if (d && S.door < d[0] && queue.length < 2 && performance.now() - saidAt > 7000) { while (DOOR[S.doorSaid + 1] && S.door < DOOR[S.doorSaid + 1][0]) S.doorSaid++; say(['al', DOOR[S.doorSaid++][1]], ...(S.treats === 3 && !S.tip ? [['al', tip]] : [])); S.tip = true; }
        if ((thump += dt) > .6 + S.door / 18) { thump = 0; fx.thump(1 - S.door / 100); if (!calm) { const k = $('camera'); k.classList.remove('knock'); void k.offsetWidth; k.classList.add('knock'); } }
        if (S.door <= 0) lose();
      }
      if (S.cwd === 'playground' && !S.out && !S.fixed.playground && (mole.t += dt) > (mole.skip > 0 ? .34 : 1.7 - S.hits * .12 + (mole.easy || 0) * .2)) { if (!mole.skip) mole.easy = (mole.easy || 0) + 1; hopAway(); }
      const x = (held.has('r') ? 1 : 0) - (held.has('l') ? 1 : 0), z = (held.has('n') ? 1 : 0) - (held.has('u') ? 1 : 0);
      if (S.mode === 'run') W?.steer(x); else if (x || z) W?.pan(x * dt * 26, z * dt * 26);
    }
    if (S.mode === 'hack' && !dlg.open) hack.tick(dt);   // hack
    if (S.mode === 'hack' && !dlg.open && hold && hack.beat < 3) try { hold.prep(dt); } catch (e) { noHold(e); }   // hold: the room behind the doors, one small piece per frame, and not while the giant ENTER key comes down
    if (S.mode === 'lost') S.door = 0;
    if (queue.length > 1 && !dlg.open && !open && S.mode === 'play' && performance.now() - saidAt > 1800 + queue[0][1].length * 45) { queue.shift(); showLine(); }
    // A bubble on top of the picture leaves once it has been read. Pressing the portrait brings it back.
    if (queue.length === 1 && !dlg.open && !$('talk').classList.contains('off') && performance.now() - saidAt > 4000 + queue[0][1].length * 70 && floats() && !$('speech').matches(':hover')) $('talk').classList.add('off');
    if (W?.crooked && !S.level && S.mode === 'play' && !dlg.open && !open && queue.length < 2 && !reading() && performance.now() - saidAt > 4500) { S.level = 1; say(['al', window.STORY.crooked]); }
    const wave = S.mode === 'play' && (stuck.t > 40 || stuck.bad > 1); if (wave !== waving) { waving = wave; $('b-hint').classList.toggle('wave', wave); }
    if (focusNext && typing()) focusNext = null;   /* the cursor is back on the terminal's line, and stays there */
    if (focusNext && !dlg.open) { const f = focusNext(); if (f === null || f === undefined) focusNext = null; else if (f !== false) { focusNext = null; f.focus({ preventScroll: true }); } }
    if (S.mode === 'film') intro.tick(dt);
    con.tick(dt);   // console
    tdoors?.tick(dt);   // hold-text
    pup?.tick(dt);   // pup
    reach?.tick(dt);   // reach
    chop();
    meter(); music(); if (S.mode !== 'hack') /* hack: it covers the picture */ W?.tick(dlg.open && ['run', 'pen', 'hold'].includes(S.mode) ? 0 : dt, intro.covers);
  };

  // ---------- boot, with the game put back if the page reloads
  const boot = data => {
    try { W = window.makeWorld({ canvas: $('gl'), box: $('screen'), labels: $('labels'), dirs, calm, onChase: chased, chaseMood, onDir: id => { if (!stale()) cd(id); }, onFile: (d, n, m) => stale() || d === 'doors' && performance.now() < settle ? '' : use(d, n, m), onMarr: () => caught(), onEmpty: () => { if (stale()) return; if (open) { closeFile(); fx.tap(); } else if (W.level()) fx.tap(); }, onArch: id => [0, 4, 7, 12].forEach((k, n) => tone([392, 440, 494, 523, 587][FIVE.indexOf(id)] * 2 ** (k / 12), .35, 'triangle', .12, n * .08)) }); } catch (e) { W = null; console.error(e); }
    intro = window.makeIntro({ el: $('intro'), calm, foley: () => { if (!snd.on || snd.ctx?.state !== 'running') return null; return foley = foley || window.makeFoley?.(snd.ctx, snd.loud); }, band: n => { filmBand = n; }, renderers: { book: () => window.makeBook?.({ box: $('stage'), ART, calm }), film: () => W && window.makeFilm?.({ W, calm }) } });
    pen = W && window.makePen?.({ W, box: $('screen'), el: $('pen'), calm, tone, fx, roar: rawwwr, goal, say, relaxed: () => S.relaxed, keys: () => kb }) || null;
    reach = window.makeReach?.({ box: $('screen'), button: $('b-reach'), ART, calm, tone, paint, print: (...l) => { print(...l); $('log').scrollTop = 1e6; }, state: () => S, busy: () => dlg.open, words: () => !W });   // reach
    hack = window.makeHack?.({ box: app, ART, calm, tone, fx, finger: finger.matches, door: () => S.door, sag: d => { if (!S.relaxed) S.door = Math.min(100, Math.max(5, S.door - d)); }, busy: () => dlg.open }) || null;   // hack
    try { hold = W && window.makeHold?.({ W, box: $('screen'), calm, tone, fx, goal, say, finger: finger.matches, relaxed: () => S.relaxed, busy: () => dlg.open, mode: () => S.mode, cost: d => { S.door = Math.max(5, S.door - d); S.oops++; }, time: dt => { S.t += dt; }, quote: () => { const q = S.quote; S.quote = ''; return q; }, bark: () => pup?.bark(1), loud: () => snd.on, flown: () => S.flown }) || null; } catch (e) { console.error(e); }   // hold
    try { pup = window.makePup?.({ $, app, dlg, calm, snd, say, S: () => S, count, free: () => queue.length < 2 && !reading() && !dlg.open && !open }) || null; } catch (e) { console.error(e); }   // pup
    if (!W) try { tdoors = window.makeHoldText?.({ S: () => S, con, dirOf, ready: open => count() === 5 && (!open || S.hacked || !hack), cd, say, queue: () => queue, tone, fx, nudge, unstick, goal, paint, win, bark: () => pup?.bark(1), finger: finger.matches, busy: () => dlg.open }) || null; } catch (e) { console.error(e); }   // hold-text
    app.dataset['3d'] = W ? 'on' : 'off'; $('loading').remove(); soundKey(); if (snd.on && !finger.matches) wake();   // some computers allow sound straight away
    const old = data?.S;
    const title = () => { S = fresh(); app.dataset.mode = 'title'; greet(); paint(true); sync(); };
    if (old?.mode === 'won') { S = Object.assign(fresh(), old); app.dataset.mode = 'play'; paint(true); goal('Doors locked.'); say(dirOf('doors').fixed); result(); }
    else if (old && old.lamps && ['play', 'run', 'lost', 'pen', 'hack', 'hold'].includes(old.mode)) try {
      S = Object.assign(fresh(), old); if (!FOLDERS[S.cwd]) S.cwd = null; if (S.sol?.length !== 9 || S.lamps.length !== 9) newLamps(); if (S.mode === 'run') S.cwd = null; if (S.mode === 'lost') S.door = 65; S.mode = app.dataset.mode = 'play'; mole.file = 'sandbox.cfg';
      W?.enable(true); paint(true); sync(); const id = S.cwd; S.cwd = 'x'; cd(id, true); if (S.mode !== 'won') say(['al', 'The lights flickered for a second there, but you\'re right where you left off.']); if (!W) toggleShell(true);
    } catch (e) { console.error(e); title(); }
    else title();
    meter(); requestAnimationFrame(frame);
  };
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({ S }));
  window.game = { get S() { return S; }, get W() { return W; }, get intro() { return intro; }, get pen() { return pen; }, get hack() { return hack; }, get mole() { return mole.file; }, use, cd };   // handy in the browser console
  Object.defineProperty(window.game, 'pup', { get: () => pup });   // pup
  Object.defineProperty(window.game, 'hold', { get: () => hold });   // hold
  if (hot?.ready) hot.ready(boot); else boot(hot?.data ?? {});
}
