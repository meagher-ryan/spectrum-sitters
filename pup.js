// Unc Al's corgi beside the radio: his moods, his bark, his trips to the door camera, and the reach scene where he helps.
// corgi.js draws him, woof.js is his voice, his name and what Unc Al says about him are in story.js (STORY.pup, STORY.pupSays).
// There is only ever one of him. He is at the 'radio', at the 'door' (the little camera), on the 'map' (the 3D chase), in the 'reach' scene, or asleep in the 'end' picture.
(() => {
  const K = window.CORGI, TOP = 134, WOOF = (x, y, s, r) => `<g class="pup-word" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><text text-anchor="middle" fill="#2b1637" stroke="#fffaf0" stroke-width="7" stroke-linejoin="round" paint-order="stroke">WOOF!</text></g>`;
  const Z = '<g class="pup-z" fill="#fffaf0" stroke="#2b1637" stroke-width="4" stroke-linejoin="round" paint-order="stroke"><text x="16" y="-60" font-size="24">z</text><text x="36" y="-78" font-size="33">z</text><text x="60" y="-99" font-size="42">z</text></g>';
  const LOVE = '<g class="pup-love"><path transform="translate(84 22) scale(.62)" d="M12 21C-6 9 3-3 12 5 21-3 30 9 12 21z" fill="#e8382f" stroke="#fffaf0" stroke-width="3" paint-order="stroke"/></g>';      // from the raptor kid in the little window. They love him
  const FIT = { bark: .88, alert: .96 };      // two poses are taller than the rest, and right above him is somebody's portrait
  const POSE = { happy: f => K.stand('happy', f), alert: f => K.stand('alert', f), bark: f => K.bark(f), asleep: () => K.sleep() };

  window.makePup = ({ $, app, dlg, calm, snd, say, S: state, free, count }) => {
    const NAME = window.STORY.pup, SAYS = window.STORY.pupSays.map(t => t.replace(/\{P\}/g, NAME)), any = (a, b) => a + Math.random() * (b - a);
    const el = document.createElement('button'), talk = $('talk'), cam = $('camera'); el.id = 'pup'; el.type = 'button'; el.setAttribute('aria-label', `${NAME}, Unc Al's corgi. Pet him.`);
    el.innerHTML = `<svg viewBox="-86 -${TOP} 172 ${TOP}" aria-hidden="true"></svg><i aria-hidden="true"><svg viewBox="0 0 24 22"><path d="M12 21C-6 9 3-3 12 5 21-3 30 9 12 21z" fill="#e8382f" stroke="#fffaf0" stroke-width="2.600" stroke-linejoin="round" paint-order="stroke"/></svg></i>`;
    $('app').querySelector('footer').append(el);      // the last thing in there, so Tab reaches Next, Hint and the crackers first
    const svg = el.firstElementChild, heart = el.lastElementChild, made = {};
    let t = 0, at = 'radio', shown = '', spot = -1, held = null, act = '', actEnd = 0, then = null, idle = 0, last = -99, who = '', josh = 0, low = 3, trip = 0, ring = 0, seen = null, was = {}, gone = false, taps = 0, said = -99, awake = -99, quiet = 0, petted = -99, fedAt = -99, wagTo = 0, wagAt = 0, turns = 0, busy = null;

    // ---------- the drawing. Every pose is built once, the first time it is needed, and from then on only shown or hidden
    // Under each pose lies the same shape a little fatter in the radio's green, so he stands out from the yellow case. A filter would do the same, but slowly
    const build = (name, flip) => {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), art = `<g transform="scale(${FIT[name] || 1})">${POSE[name](flip)}</g>`; g.setAttribute('class', 'pup-' + name); g.innerHTML = `<g class="pup-all"><g class="pup-rim">${art}</g>${art}</g>${name === 'asleep' ? Z : ''}`;
      g.querySelectorAll('.pup-rim [stroke-width]').forEach(e => { const w = +e.getAttribute('stroke-width'); if (w > 9) { e.style.strokeWidth = w + 9 + 'px'; e.style.vectorEffect = 'none'; } }); svg.append(g); return g;
    };
    let poseIs = '', turned = null; const show = (name, flip) => { if (name === poseIs && flip === turned) return; poseIs = name; turned = flip; const k = name + (flip && name !== 'asleep' ? '2' : ''); if (k === shown) return; if (made[shown]) made[shown].style.display = 'none'; made[k] = made[k] || build(name, flip); made[k].style.display = ''; shown = k; el.dataset.mood = name; el.toggleAttribute('data-flip', !!flip); };
    const move = (frames, ms) => { if (!calm && svg.animate) svg.animate(frames, { duration: ms, easing: 'ease-out' }); };
    const HOP_IN = [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.06,.9)', opacity: 1, offset: .55 }, { transform: 'scale(.98,1.02)', offset: .8 }, { transform: 'none' }], HOP_OUT = [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.08,.84)', offset: .35 }, { transform: 'translateX(26%) scale(.2)', opacity: 0 }];
    const LUNGE = [{ transform: 'none' }, { transform: 'scale(1.03,.93)', offset: .12 }, { transform: 'translateY(-2%) scale(.98,1.02)', offset: .3 }, { transform: 'none', offset: .5 }, { transform: 'scale(1.03,.94)', offset: .6 }, { transform: 'translateY(-1%) scale(.99,1.01)', offset: .76 }, { transform: 'none' }];

    // Is he, or the little camera, really on the screen? Asked only when something happens, never in every frame
    const onScreen = e => { const r = e.getBoundingClientRect(); return r.width > 20 && r.height > 20 && getComputedStyle(e).visibility !== 'hidden'; };
    // now: he shows up somewhere else in this very moment, so there is no time to hop off, or there would be two of him
    const leave = now => { if (gone) return; gone = true; clearTimeout(leave.id); const off = () => { if (gone) el.classList.add('gone'); }; if (now || calm) { off(); return; } move(HOP_OUT, 190); leave.id = setTimeout(off, 170); };
    const come = () => { if (!gone) return; gone = false; clearTimeout(leave.id); el.classList.remove('gone'); wagTo = t + 2; move(HOP_IN, 300); };

    // ---------- the voice: three barks, never the same one twice in a row
    let voice = [], lastKind = -1, on = null;
    const hush = () => { try { on?.stop(); } catch (e) { /* it was over already */ } on = null; };
    const woof = (loud = 1) => {
      if (!snd.on || snd.ctx?.state !== 'running' || document.hidden || !window.makeWoof) return false;
      const c = snd.ctx, k = lastKind = (lastKind + 1 + (Math.random() * 2 | 0)) % 3; if (!voice[k] || voice.rate !== c.sampleRate) { voice.rate = c.sampleRate; const d = window.makeWoof(c.sampleRate, k); voice[k] = c.createBuffer(1, d.length, c.sampleRate); voice[k].getChannelData(0).set(d); }
      hush(); const s = c.createBufferSource(), g = c.createGain(); s.buffer = voice[k]; s.playbackRate.value = any(.97, 1.04); g.gain.value = .1 * loud; s.connect(g).connect(snd.loud); s.start(); on = s; s.onended = () => { if (on === s) on = null; }; return true;
    };
    document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
    const pose = (name, secs, next) => { act = name; actEnd = t + secs; then = next || null; };      // next: [name, secs], the pose after this one
    const bark = (loud = 1, next) => { last = t; woof(loud); if (at === 'radio' && !gone) { idle = 0; pose('bark', .85, next); draw(); move(LUNGE, 620); } return true; };
    const ready = () => t - last >= 8 && !listening();                       // nobody wants a dog that never stops
    const auto = (loud, next) => at === 'radio' && !gone && ready() && onScreen(el) && bark(loud, next);
    const listening = () => { const s = state(); return s.cwd === 'bubbles' && !!s.tune && !s.fixed.bubbles; };      // the player is trying to hear a tune

    // ---------- the little door camera: he comes in from the right and stands where this size of the picture can show him
    let visit = null;
    const camera = () => {
      const s = cam.querySelector('svg'); if (!s) return false; if (!visit) { visit = document.createElementNS('http://www.w3.org/2000/svg', 'g'); visit.setAttribute('class', 'pup-visit'); }
      if (visit.parentNode !== s) s.append(visit); if (!onScreen(cam) || app.dataset.hud === 'float' && talk.dataset.who === 'salami' && !onLeft()) return false;      // Josh has taken over the monitor
      const c = cam.getBoundingClientRect(), m = $('meter').getBoundingClientRect(), k = Math.max(c.width / 220, c.height / 118), right = 110 + c.width / k / 2, wide = c.width / k, over = m.left < c.right - 4 && m.right > c.left + 4 && m.top < c.bottom - 4 && m.bottom > c.top, foot = over ? (m.top - c.top) / k : 118, size = over ? .5 : Math.min(.46, wide / 340);
      // with the door's percentage across the bottom of the picture, he looks over the top of it
      const y = over ? foot + 40 * size : 114, x = Math.min(right - 62 * size, 190), big = Math.min(.56, Math.max(.4, 13.500 / k / 21));
      visit.innerHTML = `<ellipse cx="${x + 4}" cy="${y}" rx="${72 * size}" ry="3" fill="#2b1637" opacity=".25"/><g transform="translate(${x} ${y}) scale(${size})"><g class="pup-in"><g class="pup-hops">${K.bark()}</g></g></g>${WOOF(Math.min(right - 52 * big - 6, x + 6), Math.max(24 * big + 3, y - 143 * size), big, 6)}${LOVE}`; return true;
    };
    const onLeft = () => app.dataset.at === 'dir' && (app.dataset.shell === 'on' || !$('file').hidden);      // then Josh talks from Unc Al's side
    const goDoor = () => { if (at !== 'radio' || !camera()) return false; at = 'door'; trip = t + 3.400; act = ''; leave(); visit.classList.remove('out'); visit.style.display = ''; cam.classList.add('glee'); ring = t + .42; return true; };
    const endDoor = () => { ring = 0; cam.classList.remove('glee'); if (visit) { visit.style.display = 'none'; visit.innerHTML = ''; } };

    let away = false; const inScene = () => !$('reach').hidden;      // away: he was out on the map when the crackers scene began, so that scene goes on without him
    // go('door'): he helps at the door for about 3 seconds and comes back by himself. go('map'): he is out on the map until go('radio'). Answers whether he went
    const go = place => {
      if (place === 'door') return goDoor();
      if (place === 'map') { if (at === 'reach' || at === 'end') return false; if (at === 'door') endDoor(); at = 'map'; act = ''; leave(); return true; }
      if (at === 'reach' || at === 'end') return true;      // he will be back when that is over
      if (at === 'door') endDoor(); if (at !== 'radio') { idle = 0; if (inScene()) at = 'reach'; else { at = 'radio'; come(); } } return true;
    };

    // ---------- petting him
    const pet = () => {
      const s = state(); if (at !== 'radio' || gone || ['intro', 'film', 'hack', 'lost'].includes(s.mode)) return; awake = t;
      if (t - petted < .45) return; petted = t;      // small fingers drum. Every bark and every heart gets the time to be heard and seen
      taps++; bark(1, ['happy', 1.500]);
      heart.classList.remove('on'); void heart.offsetWidth; heart.classList.add('on'); clearTimeout(pet.id); pet.id = setTimeout(() => heart.classList.remove('on'), 1100);
      // the first time Unc Al says who he is. After that he says something now and then, and never over a line nobody has read yet
      if (s.mode === 'play' && free() && (!s.met || taps % 4 === 0 && t - said > 12)) { const i = s.met ? 1 + (s.pets = (s.pets || 0) + 1) % (SAYS.length - 1) : 0; s.met = true; said = t; say(['al', SAYS[i]]); }
    };
    el.onclick = e => { e.stopPropagation(); pet(); };
    // anything the player does counts as being awake
    ['pointerdown', 'pointermove', 'keydown', 'wheel'].forEach(n => addEventListener(n, () => { idle = 0; }, { passive: true, capture: true }));

    // ---------- which way he looks, and which mood fits
    const flipped = () => { const hud = app.dataset.hud, j = who === 'salami'; return hud === 'side' ? j : hud === 'float' ? app.dataset.mode !== 'title' && (app.dataset.at !== 'dir' || j && !onLeft()) : false; };
    // Now and then he wags, blinks and sometimes tilts his head. In between he stands still: that costs the phone nothing, and nobody has to read next to a tail that never stops
    const fidget = () => { if (t > wagAt) { wagTo = t + 2; wagAt = t + any(5, 8); turns++; } const b = act || t < wagTo ? turns % 2 ? 'wag' : 'wag tilt' : ''; if (b !== busy) { busy = b; el.dataset.fidget = b; } };
    const base = s => held || (s.mode === 'title' ? t - awake < 9 ? 'happy' : 'asleep' : s.mode === 'lost' ? 'alert' : s.mode === 'play' && idle > 40 && (s.relaxed || s.door >= 50) ? 'asleep' : 'happy');
    const draw = () => { const s = state(); if (act && t >= actEnd) { act = ''; if (then) pose(...then); } show(act || base(s), flipped()); fidget(); };
    // The number of the place he stands in. When it changes, he hops up in the new one
    const where = () => { const d = app.dataset, j = who === 'salami' ? 1 : 0; return d.hud === 'under' ? j : d.hud === 'side' ? 2 + j : d.mode === 'title' ? 4 : d.at === 'dir' ? 5 : 6; };

    // The ending: he sleeps next to "Play again", because Unc Al is finally asleep too
    const nap = () => { const row = $('d-body').querySelector('.row'); if (!row || row.querySelector('.pup-nap')) return; const e = document.createElement('span'); e.className = 'pup-nap'; e.innerHTML = `<svg viewBox="-88 -112 200 114" role="img" aria-label="${NAME} is asleep."><g class="pup-asleep"><g class="pup-all"><g class="pup-rim">${K.sleep()}</g>${K.sleep()}</g>${Z}</g></svg>`; row.append(e); };

    const reset = s => { seen = s; endDoor(); at = 'radio'; held = null; act = ''; idle = 0; low = 3; josh = 0; taps = 0; was = { oops: s.oops, door: s.door, treat: s.treatT }; hush(); come(); };
    let onAir = false; const PLAYING = ['play', 'run', 'hold'], OUT = ['play', 'intro'];
    const tick = dt => {
      const s = state(), m = s.mode; t += dt; idle += dt; if (s !== seen) reset(s); if (!snd.on && on) hush();
      const scene = inScene(); if (scene !== onAir) { onAir = scene; away = scene && at === 'map'; } if (scene && at !== 'reach' && at !== 'map') { if (at === 'door') endDoor(); at = 'reach'; act = ''; leave(true); } else if (!scene && at === 'reach') { at = 'radio'; come(); }
      if (m === 'won' && dlg.open) { if (at !== 'end') { endDoor(); at = 'end'; leave(true); } nap(); } else if (at === 'end') { at = 'radio'; come(); }
      if (at === 'map' && !OUT.includes(m)) go('radio');      // the flight, the pen or the title came up in the middle of a chase
      if (at === 'door' && (t > trip || !PLAYING.includes(m))) { endDoor(); at = 'radio'; come(); }

      const now = talk.dataset.who; if (now !== who) { who = now; josh = who === 'salami' ? t + .9 : 0; }
      const w = where(); if (w !== spot) { spot = w; if (at === 'radio' && !gone) move(HOP_IN, 300); }
      const hit = s.oops > was.oops || was.door - s.door > .9, dip = was.door >= 50 && s.door < 50 && !s.relaxed, fed = s.treatT > was.treat + 1; was.oops = s.oops; was.door = s.door; was.treat = s.treatT;
      if (PLAYING.includes(m) && !dlg.open) {
        if (hit || dip) { if (at === 'radio' && !act) pose('alert', 2.600); if (dip) idle = 0; }
        if (fed) fedAt = t; if (s.treatT > 2 && t - fedAt < 9 && ready()) { fedAt = -99; help(); }      // if he has only just barked at Josh, he gets there while they are still eating
        if (m === 'play' && !s.relaxed && s.door < 25 && !s.treatT) { if ((low -= dt) <= 0 && ready()) { low = any(14, 24); help(); } }
        if (josh && t > josh) { josh = 0; if (at === 'radio') { idle = 0; if (!auto(.8, ['alert', 3])) pose('alert', 4); } }
        // his name, once, at a quiet moment on the map after the first repair, unless they have met
        if (m === 'play' && !s.met && !s.cwd && at === 'radio' && count() && count() < 5 && free() && t - quiet > 9) { s.met = true; said = t; say(['al', SAYS[0]]); }
      }
      if (!free() || s.cwd || dlg.open) quiet = t;
      if (ring && t > ring) { ring = 0; last = t; woof(.9); }
      if (at === 'radio') draw();
    };
    const help = () => { if (!ready()) return; if (!go('door')) auto(.9); };      // where the camera is out of sight, he barks from beside the radio

    // ---------- the reach scene. reach.js gives him a layer behind everything that moves, and calls this for every picture it draws
    window.pupInReach = (g, n, clock, still, v, eating, scene) => {
      if (g.hid !== (at === 'map' || away)) { g.hid = at === 'map' || away; g.style.display = g.hid ? 'none' : ''; } if (g.hid) return;
      if (g.dataset.n !== String(n)) { g.dataset.n = n; const f = scene.dir < 0; g.innerHTML = `<ellipse cx="0" cy="177.500" rx="38" ry="3" fill="#2b1637" opacity=".25"/><g data-p="hop">${['happy', 'alert', 'bark'].map(p => `<g data-p="${p}" transform="translate(0 178) scale(.53)">${POSE[p](f)}</g>`).join('')}</g>${WOOF(f ? -30 : 30, 100, .62, f ? -7 : 7)}`; g.parts = Object.fromEntries([...g.querySelectorAll('[data-p]')].map(e => [e.dataset.p, e])); g.word = g.querySelector('.pup-word'); g.on = ''; }
      const beat = performance.now() / 1000 % 1.700, right = scene.dir > 0, friends = right && v.pw > .01, wild = !eating && !friends && v.hug < .5 && (v.bang > .1 || v.gap > 13.500), p = wild && (still || beat < .8) ? 'bark' : wild ? 'alert' : 'happy';
      if (p !== g.on) { g.on = p; ['happy', 'alert', 'bark'].forEach(q => { g.parts[q].style.display = q === p ? '' : 'none'; }); g.word.style.display = p === 'bark' ? '' : 'none'; if (p === 'bark' && ready()) { last = t; woof(.8); } }
      // Where he stands. With the bag on the left he stays clear of Unc Al's hand, also in the hug at the end, and is out of the picture in the close-up of the toe. With the bag on the right a child comes out to push it back,
      // so he trots after the bag, lets the child have the floor, peeks over the bag, and comes back at the end
      const far = Math.min(1, Math.max(0, friends ? (292 - v.bx) / 62 : (v.bx - 250) / 42)), x = !right ? 104 + Math.min(180, Math.max(0, v.z - 1.500) * 1200) : friends ? 189 + 41 * Math.min(1, v.k3) + 16 * far : 180 + 50 * far;
      const y = still ? 0 : p === 'bark' ? -Math.abs(Math.sin(beat / .8 * Math.PI * 2)) * 4 : Math.abs(x - g.x) > .05 ? -Math.abs(Math.sin(x * .3)) * 3 : 0; if (x !== g.x) g.setAttribute('transform', `translate(${g.x = x} 0)`); if (y !== g.y) g.parts.hop.setAttribute('transform', `translate(0 ${(g.y = y).toFixed(1)})`);
    };

    spot = where(); who = talk.dataset.who || ''; reset(state()); draw();
    return { go, mood: m => { held = m || null; if (at === 'radio') draw(); }, bark, tick, name: NAME, get ready() { return ready(); }, get at() { return at; }, get shown() { return at === 'radio' ? shown.replace('2', '') : ''; } };
  };
})();
