// The chase on the map, now and then while the fence is down. Biscuit (pup3d.js) chases Marr along the front road, Marr turns round with a big
// RAWR, Biscuit jumps right out of his hat, and then it goes the other way. marr.js calls tick() every frame and lends his Marr (me).
// It works out from the camera (eye) where the road leaves the picture, and where between the folders' names there is room for a roar.
window.makeChase = ({ T, model, eye, mood, tell, me }) => {
  const PI = Math.PI, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + Math.random() * (b - a);
  const SCENE = 1.75, REST = [50, 90], FIRST = [15, 20], SPOT = 14.7;   // seconds the roar takes, seconds of map time between chases, and before the first one, and how far from the middle the gaps between the front names are
  const at = me.at, aim = me.aim, dog = { x: 0, z: 0, face: 0, size: 1, run: 0, hop: 0, open: 0, lift: 0, t: 0, v: 0 };   // v: how fast he goes, to the right
  let pup = null, on = '', s = 0, P = null, left = null, quiet = 0, here = 0, late = 0, wide = 0, high = 0, bark = 0, glad = 0, roared = 0, bored = 0;
  // on: '' nothing, 'run' he chases Marr, 'roar', 'back' Marr chases him, 'solo' he runs off alone. s: seconds into that. P: the plan
  // left: seconds of map time to go, null until the player has had a first quiet moment. quiet: seconds without anything to read. here: seconds on the map. bored: seconds that Marr has been waiting for a good moment

  // ---------- the words: plain pictures of text in the names' own layer, so they are sharp and always in front of the 3D
  const word = (text, fill, tilt, big) => { const el = document.createElement('i'); el.className = 'shout'; el.hidden = true; el.setAttribute('aria-hidden', 'true'); el.innerHTML = `<svg viewBox="-60 -26 120 52"><text transform="rotate(${tilt})" y="11" fill="${fill}">${text}</text></svg>`; eye.box.append(el); return { el, big, tilt, w: 0, h: 0, t: 0, secs: 0, dx: 0, dy: 0 }; };
  const WOOF = word('WOOF!', '#2b1637', 7, 1), RAWR = word('RAWR!', '#2f9440', -5, 1.16);
  const hush = q => { if (q.secs) { q.secs = 0; q.el.hidden = true; } };
  // The point on the screen that a word belongs to: just above his ears, or above the hood with the jaws open
  const mouth = q => q === RAWR ? eye.at(at.x, 5.3 * at.size, at.z) : eye.at(dog.x + Math.sin(dog.face) * 1.2 * dog.size, 3.55 * dog.size, dog.z);
  // picky: only if there is a free place right beside the head
  const shout = (q, secs, picky) => {
    if (!eye.open) return; const [x, y0] = mouth(q), far = q === RAWR ? 0 : eye.at(dog.x + dog.v * secs, 0, dog.z)[0] - eye.at(dog.x, 0, dog.z)[0], names = eye.names(), [top, low] = eye.free();
    q.w = Math.round(clamp(40 + eye.w * .068, 60, 122) * q.big); q.h = q.w * 52 / 120; q.el.style.width = q.w + 'px'; const y = y0 - q.h / 2, hw = q.w / 2, hh = q.h / 2, side = v => clamp(v, hw + 3, eye.w - hw - 3);
    // Right above the head is best. If a folder's name is in the way, now or on the way there, take the nearest place that is free
    const xs = [0], ys = [0]; for (const n of names) { xs.push(n[0] - 3 - hw - Math.max(0, far) - x, n[2] + 3 + hw - Math.min(0, far) - x); ys.push(n[1] - 3 - hh - y, n[3] + 3 + hh - y); }
    let best = 1e9, bx = q.dx, by = q.dy; for (const dx of xs) for (const dy of ys) {
      const a = side(x + dx), b = side(x + dx + far), l = Math.min(a, b) - hw, r = Math.max(a, b) + hw, t = y + dy - hh, u = y + dy + hh; if (t < top || u > low) continue;
      let cost = Math.abs(dx) + (dy > 12 ? 200 + dy : dy > 0 ? dy * 3 : -dy * .8);   // not down: that is where his face is
      for (const n of names) if (l < n[2] + 2 && r > n[0] - 2 && t < n[3] + 2 && u > n[1] - 2) cost += n[4] && !picky ? 60 : 900;   // n[4]: not a name but the arrow over one
      if (cost < best) { best = cost; bx = dx; by = dy; }
    }
    if (picky && best > q.w * .55) return; q.dx = bx; q.dy = by; q.t = 0; q.secs = secs; q.el.hidden = false; draw(q, 0);
  };
  const draw = (q, dt) => {
    if (!q.secs) return; q.t += dt; if (q.t >= q.secs || !eye.open) { hush(q); return; } const [x, y] = mouth(q), pop = Math.min(1, q.t / .12), k = .6 + pop * .4 + Math.sin(pop * PI) * .16;
    q.el.style.transform = `translate(${(clamp(x + q.dx, q.w / 2 + 3, eye.w - q.w / 2 - 3) - q.w / 2).toFixed(1)}px,${(y + q.dy - q.h).toFixed(1)}px) rotate(${(Math.sin(q.t * 30) * 2.4).toFixed(1)}deg) scale(${k.toFixed(2)})`;
  };

  // ---------- the plan: which lane, where it leaves the picture, and where the two of them stop
  // Out of the picture on that side (-1 or 1), tail and shadow too. The sun stands on the left, so shadows fall to the right and away from us
  const out = (x, side, z, size) => { const p = eye.at(x - side * size * (side < 0 ? 5.4 : 4.3), 0, z - (side < 0 ? 3 * size : 0)); return p[2] > 1 || (side < 0 ? p[0] < 0 : p[0] > eye.w); };
  // The middle of the free stretch nearest to want, at least need wide, between the names that lie from top to low (share: a name counts if it covers that much of the height). null: no room within reach
  const room = (names, want, need, top, low, reach, share = .15) => {
    let from = 4, best = null; const hit = names.filter(n => !n[4] && Math.min(low, n[3]) - Math.max(top, n[1]) > (low - top) * share).sort((a, b) => a[0] - b[0]);
    for (const n of [...hit, [eye.w - 4, 0, 0]]) { const l = from, r = n[0]; from = Math.max(from, n[2]); if (r - l < need) continue; const c = clamp(want, l + need / 2, r - need / 2); if (Math.abs(c - want) <= reach) { best = c; reach = Math.abs(c - want); } } return best;
  };
  const xAt = (px, y, z) => { let a = -110, b = 110; for (let i = 0; i < 24; i++) { const m = (a + b) / 2, p = eye.at(m, y, z); if (p[2] > 1 ? m < 0 : p[0] < px) a = m; else b = m; } return (a + b) / 2; };
  // d: which way he runs at first, 1 = in from the left
  const plan = d => {
    eye.look(); const S = at.size, q = S * .92, names = eye.names(), y = (up, z) => eye.at(0, up, z)[1];
    // The lane: in front of the names if the picture is tall enough, so that both can be seen all the way. If not, the road
    let z = eye.lane; while (z > 13 && y(0, z + .8 * S) > eye.h - 2) z -= .25; if (z <= 13) return null;
    const under = Math.max(0, ...names.map(n => n[4] ? 0 : n[3])), clear = z => y(4.4 * S, z) >= under - .12 * (y(0, z) - y(4.4 * S, z)); if (clear(z)) while (z > 16.5 && clear(z - .25)) z -= .25; else z = Math.min(16.5, z);
    const rim = side => { for (let x = 14; x < 105; x++) if (out(side * x, side, z, S)) return side * x; return null; }, L = rim(-1), R = rim(1), unit = (eye.at(1, 2, z)[0] - eye.at(-1, 2, z)[0]) / 2; if (L === null || R === null || !(unit > 0)) return null;
    const mid = (need, share) => room(names, eye.at(d * SPOT, 2 * S, z)[0], need * S * unit, y(4.8 * S, z), y(0, z), 9 * unit, share), c = mid(2.3, .02) ?? mid(1.9, .02) ?? mid(2.5); if (c === null) return null; const stop = xAt(c, 2 * S, z);
    // Biscuit runs a little nearer to us, if that leaves his paws in the picture. His head goes in the other gap. Where that is too narrow for the rest of him, he jumps so high that all of him can be seen over the names
    const h = y(0, z + 1 + .7 * S) > eye.h - 2 ? z : z + 1, want = eye.at(-d * SPOT, 2 * q, h)[0], hair = y(3.1 * q, h), chin = y(1.2 * q, h), gap = need => room(names, want, need * q * unit, hair, chin, 9 * unit), hc = gap(1.9), sit = (hc === null ? -d * SPOT : xAt(hc, 2 * q, h)) - d * 1.1 * q; let leap = 2.1;
    if (gap(3.6) === null) names.forEach(n => { if (!n[4] && n[3] > hair && n[1] < chin) leap = Math.max(leap, Math.min(7, (chin + 4 - n[1]) / (y(0, h) - y(q, h)))); });
    if (d * (stop - sit) < 11) return null; const start = d > 0 ? L : R, v = clamp(Math.abs(stop - start) / 2.45, 18, 36);
    return { d, z, h, start, stop, sit, leap, air: Math.min(.8, .5 * Math.sqrt(leap / 2.1)), v, back: v * 1.14, gap: clamp((R - L) * .15, 12.5, 16.5), T: Math.abs(stop - start) / v };
  };

  // ---------- the show
  const ready = () => { if (!pup) pup = window.makePup3d?.(model) || null; return !!pup?.more(); };
  const take = p => { P = p; at.z = p.z; dog.z = p.h; dog.size = at.size * .92; wide = eye.w; high = eye.h; };
  const start = side => {
    if (on || !eye.open) return false; const p = plan(side) || plan(-side); if (!p) return false; while (!ready()) if (!pup) return false;
    take(p); on = 'run'; s = bark = glad = roared = late = 0; dog.t = 0; me.begin(); at.x = p.start; at.face = p.d * PI / 2; tell('start'); play(0); return true;
  };
  const end = () => { on = ''; s = 0; left = rnd(...REST); pup.root.visible = false; hush(WOOF); hush(RAWR); tell('end'); };
  // At once, because the player is looking at something else by now. Marr starts afresh, wherever he is wanted next
  const cut = () => { if (!on) return; const both = on !== 'solo'; end(); if (both) me.fresh(); };
  // Marr has something else to do, so Biscuit runs off by himself, the way he was going or the shorter way
  const solo = () => { if (!on || on === 'solo') return; hush(RAWR); P.off = on === 'back' ? -P.d : eye.at(dog.x, 0, dog.z)[0] < eye.w / 2 ? -1 : 1; on = 'solo'; s = 0; };
  const woof = picky => { if (!eye.open) return; tell('woof'); shout(WOOF, .5, picky); };
  const play = dt => {
    s += dt; dog.t += dt; const { d, z, stop, sit } = P, q = dog.size; let hop = 0; dog.lift = 0; dog.v = 0; if (on !== 'solo') { aim.duck = aim.lean = aim.run = aim.wave = 0; aim.open = .12; me.say(''); }
    if (on === 'run' && s >= P.T) { on = 'roar'; s -= P.T; roared = 0; }
    if (on === 'roar' && s >= SCENE) { on = 'back'; s -= SCENE; }
    if (on === 'run') {
      at.x = P.start + d * P.v * s; at.face = d * PI / 2; aim.run = 1; aim.open = .3; me.say('go');
      const x = at.x - d * P.gap, there = d * (sit - x) <= 0; dog.x = there ? sit : x; dog.v = there ? 0 : d * Math.min(P.v, Math.abs(sit - x) / .5); dog.face = d * PI / 2; dog.run = there ? 0 : 1; dog.open = Math.sin(dog.t * 16) > -.2 ? 1 : .2; if (there) hop = Math.abs(Math.sin(dog.t * 8)) * .3;
      // The first bark comes while he runs past the first name. With no room for the word there, it is only heard
      bark -= dt; if (bark <= 0 && P.T - s > .3) { const px = mouth(WOOF)[0]; if (px > 8 && px < eye.w - 8) { bark = .8; woof(P.T - s > 1); } }
    } else if (on === 'roar') {
      const big = s > .3 && s < 1.5, k = clamp((s - .55) / P.air, 0, 1); at.x = stop; me.turn(-d * PI / 4.5, dt * 13); aim.open = big ? 1 : .1; aim.wave = big ? 1 : 0; if (big) me.say('roar');
      if (!roared && s > .2) { roared = 1; if (eye.open) tell('rawr'); } if (roared === 1 && big) { roared = 2; shout(RAWR, 1.2); }
      dog.x = sit; dog.run = 0; dog.face = s < 1.1 ? lerp(d * PI / 2, d * PI / 2.6, clamp(s / .2, 0, 1)) : lerp(d * PI / 2.6, -d * PI / 2, clamp((s - 1.1) / .3, 0, 1)); hop = Math.sin(k * PI) * P.leap; dog.lift = Math.sin(clamp((s - .55) / (P.air + .12), 0, 1) * PI) * 1.1; dog.open = s > .5 && s < 1.1 ? .7 : .1;
    } else if (on === 'back') {
      const far = 1 + Math.max(0, s - 2) * .5;   // the player has turned the map and can see a long way down the road: get a move on
      at.x = stop - d * Math.max(0, s - .1) * P.back * 1.15 * far; at.face = -d * PI / 2; aim.run = 1; aim.open = .9; aim.wave = 1; me.say('go'); dog.v = -d * P.back * .95 * far; dog.x = sit - d * s * P.back * .95 * far; dog.face = -d * PI / 2; dog.run = 1; dog.open = .5;
      if (Math.abs(at.x) > 230 || out(at.x, -d, z, at.size) && out(dog.x, -d, z, at.size)) { end(); me.fresh(); return; }
    } else { dog.v = P.off * P.back * 1.1; dog.x += dog.v * dt; dog.face = lerp(dog.face, P.off * PI / 2, Math.min(1, dt * 14)); dog.run = 1; dog.open = .5; if (s > 9 || out(dog.x, P.off, z, at.size)) { end(); return; } }
    if (glad > 0) { glad = Math.max(0, glad - dt); hop = Math.max(hop, .01) + Math.sin(glad / .5 * PI) * 1.3; dog.open = 1; }
    dog.hop = hop; pup.root.visible = true; pup.pose(dog); draw(WOOF, dt); draw(RAWR, dt);
  };
  // The picture has a new shape: the same moment, in the new picture. If there is no room for it now, it is over
  const again = () => { const f = s / P.T, p = on !== 'solo' && (plan(P.d) || plan(-P.d)); if (!p) { cut(); return; } hush(WOOF); hush(RAWR); take(p); if (on !== 'roar') s = f * p.T; };

  const ball = new T.Sphere(), hitAt = new T.Vector3();
  return {
    // gone: the player isn't on the map, or Marr isn't loose. shy: the big Marr has the screen
    // 0: Marr does as he likes. 1: the chase moves him. 2: everybody holds still, because a dialog has stopped the clock
    tick(dt, gone, shy) {
      if (gone) { cut(); quiet = here = 0; return 0; } const m = mood();
      if (on) {
        if (m === 'door') { if (on !== 'solo') me.leave(); end(); return 0; }   // he is needed at the door camera, and he can't be in two places
        if (m === 'wait') return on === 'solo' ? 0 : 2; if (m === 'stop' && on !== 'solo') { solo(); me.leave(); }
        if (wide !== eye.w || high !== eye.h) { wide = eye.w; high = eye.h; late = 3; } if (late && !--late) again();   // the names need a moment to find their new places
        eye.look(); if (on) play(dt); return on && on !== 'solo' ? 1 : 0;
      }
      if (!eye.open) quiet = here = 0; if (!eye.still || m === 'wait') { quiet = 0; return 0; }
      here += dt; quiet = m === 'go' && !shy ? quiet + dt : 0; if (left === null) { if (quiet) left = rnd(...FIRST); return 0; }
      if (left >= 9 && left - dt < 9 && !plan(1) && !plan(-1)) { left = rnd(12, 18); return 0; }   // the map is zoomed or turned so that there is no room for a chase: Marr doesn't wait for one, he gets on with his day
      left -= dt; if (left < 6) ready(); if (left > 0) { bored = 0; return 0; }
      const side = me.side(); if (!side) return 0; if (quiet > 2 && here > 2.5 && start(side)) return 1;
      if ((bored += dt) > 9) left = rnd(12, 18); return 0;   // not a good moment, so Marr gets on with his day and it is tried again later
    },
    // It is nearly time, so Marr goes and waits outside the picture
    get soon() { return !on && left !== null && left < 9; }, get on() { return on; }, get left() { return left; }, set left(v) { left = v; },
    start: (side = Math.random() < .5 ? -1 : 1) => start(side), cut, solo, reset() { cut(); left = null; quiet = here = 0; },
    // How far along a ray Biscuit is, or null. pat: somebody tapped him
    hit(ray) { if (!on || !pup.root.visible) return null; ball.center.set(dog.x, (1.5 + dog.hop) * dog.size, dog.z); ball.radius = 2.3 * dog.size; return ray.intersectSphere(ball, hitAt) ? hitAt.distanceTo(ray.origin) : null; },
    pat() { if (!on || glad > .15) return; glad = .5; woof(); },
    dog, get plan() { return P; }, get root() { return pup?.root || null; }, words: [WOOF, RAWR],
  };
};
