// The toy helicopter: crayons for blades, a stacking-ring tail and a bubble nose, on a play helipad behind the sandcastle.
// It wakes up a little with every repair, and once all five are done it is the way to the doors.
// makeHeli draws and moves it (world.js calls it), makeChop is what it sounds like (game.js calls it).
window.makeHeli = ({ T, scene, mat, sat, slab, canvasTex, calm }) => {
  const PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t), part = (v, a, b) => ease(clamp((v - a) / (b - a), 0, 1));
  const own = sat(.08), PAD = [0, -72], TOP = 1.45, TURN = .8, BIG = 1.25;

  // ---------- the model. Everything that moves together is one mesh with its colors in the corners, so a phone draws the whole thing in four goes: pad, body, blades, tail blades
  const kit = () => {
    const bits = [], dum = new T.Object3D(), hue = new T.Color();
    const add = (geo, color, x = 0, y = 0, z = 0, { r = [0, 0, 0], s = [1, 1, 1], turn = 0 } = {}) => { dum.position.set(x, y, z); dum.rotation.set(...r); dum.scale.set(...s); dum.updateMatrix(); const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(dum.matrix); if (turn) g.rotateY(turn); bits.push([g, color]); geo.dispose(); };
    const done = () => {
      const n = bits.reduce((k, [g]) => k + g.attributes.position.count, 0), out = { position: new Float32Array(n * 3), normal: new Float32Array(n * 3), color: new Float32Array(n * 3) }; let at = 0;
      bits.forEach(([g, c]) => { const m = g.attributes.position.count; hue.set(c); out.position.set(g.attributes.position.array, at * 3); out.normal.set(g.attributes.normal.array, at * 3); for (let i = at; i < at + m; i++) hue.toArray(out.color, i * 3); at += m; g.dispose(); });
      const geo = new T.BufferGeometry(); for (const k in out) geo.setAttribute(k, new T.BufferAttribute(out[k], 3)); return geo;
    };
    return { add, done, ball: (r, c, x, y, z, s) => add(new T.SphereGeometry(r, 20, 14), c, x, y, z, { s }), tube: (a, b, h, c, x, y, z, o, n = 14) => add(new T.CylinderGeometry(a, b, h, n), c, x, y, z, o) };
  };
  const C = { cream: '#fff3dc', ink: '#2b1637', red: '#e8382f', orange: '#ff8a1f', yellow: '#ffce1f', green: '#37a84a', blue: '#2386e0', violet: '#7b46c9' };
  const paint = mat('#ffffff', own, { vertexColors: true, shininess: 80 });

  const padGeo = (() => {
    const { add, done, ball, tube } = kit();
    tube(11.6, 12, 1.1, C.violet, 0, .55, 0, {}, 40); tube(10.7, 10.7, .3, C.cream, 0, 1.2, 0, {}, 40); tube(9.6, 9.6, .3, '#5b6b8c', 0, 1.28, 0, {}, 40);
    [[-3.4, 1.7, 9], [3.4, 1.7, 9], [0, 5.4, 1.7]].forEach(([x, w, d]) => add(slab(w, .4, d, .3), '#ffffff', x, 1.3, 0));
    for (let i = 0; i < 8; i++) { const k = i * PI / 4 + .39; ball(.62, [C.yellow, C.red][i % 2], Math.cos(k) * 11, 1.5, Math.sin(k) * 11); }
    return done();
  })();
  const bodyGeo = (() => {   // stands on y = 0, looks along +z, and its middle is at (0, 4.6, 1)
    const { add, done, ball, tube } = kit(), flat = { r: [-PI / 2, 0, 0] };
    const egg = { s: [.95, .92, 1.25] }; add(new T.SphereGeometry(3.3, 28, 20), C.cream, 0, 4.6, 1, egg);
    add(new T.SphereGeometry(3.42, 28, 9, 0, 2 * PI, 0, 1.08).rotateX(PI / 2 - .2), '#7cc6ee', 0, 4.62, 1.12, egg);   // the bubble: a cap of the same egg, so its edge is a clean curve
    [C.red, C.orange, C.yellow, C.green, C.blue, C.violet].forEach((c, i) => { const r = 1.75 - i * .2; tube(r - .2, r, 1.25, c, 0, 5.2 + i * .1, -3.1 - i * 1.22, flat, 20); });
    add(slab(.4, 2.9, 1.7, .15), C.red, 0, 5.6, -10.6);
    [-2.1, 2.1].forEach(x => { tube(.32, .32, 9, C.red, x, .5, .8, { r: [PI / 2, 0, 0] }, 10); [-1.4, 3].forEach(z => tube(.22, .22, 2.4, C.ink, x * .85, 1.5, z, { r: [0, 0, x > 0 ? .3 : -.3] }, 8)); });
    tube(.45, .6, 1.4, C.ink, 0, 7.7, .8); ball(.76, C.red, 0, 8.35, .8, [1, .6, 1]);   // the cap on the mast, for when the blades are only a blur
    return done();
  })();
  const HUB = [0, 8.5, .8], REACH = 8.9;   // where the blades sit, and how far they reach
  const bladeGeo = (() => {
    const { done, ball, tube } = kit(); ball(.8, C.red, 0, .2, 0);
    [C.red, C.yellow, C.green, C.blue].forEach((c, i) => { const turn = i * PI / 2 + .35, on = { r: [0, 0, PI / 2], turn }; tube(.52, .52, 7, c, 4.2, 0, 0, on, 10); tube(.12, .5, 1.3, c, 8.3, 0, 0, { r: [0, 0, -PI / 2], turn }, 10); [1.6, 6.6].forEach(x => tube(.56, .56, .3, C.ink, x, 0, 0, on, 10)); });
    return done();
  })();
  const tailGeo = (() => { const { add, done, ball } = kit(); [.5, .5 + PI / 2].forEach(k => add(new T.BoxGeometry(.14, 3.2, .5), C.yellow, 0, 0, 0, { r: [k, 0, 0] })); ball(.3, C.ink, .03, 0, 0); return done(); })();   // the little one at the back
  // Blades at full speed: a see-through disc. The rim is strong, so it still says helicopter from behind, and the middle is thin, so the road shows through
  const blur = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, opacity: .5, map: canvasTex(256, 256, g => {
    g.translate(128, 128); const smear = [C.red, C.yellow, C.green, C.blue], N = 180;
    for (let i = 0; i < N; i++) { const k = i / N * 4, a = i / N * 2 * PI, b = (i + 1.15) / N * 2 * PI, tail = (1 - k % 1) ** 2.2; g.fillStyle = g.strokeStyle = smear[k | 0]; g.globalAlpha = .06 + .5 * tail; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 106, a, b); g.fill(); g.globalAlpha = .6 + .4 * tail; g.lineWidth = 18; g.beginPath(); g.arc(0, 0, 115, a, b); g.stroke(); }
    g.globalAlpha = .8; g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 125, 0, 2 * PI); g.stroke();
  }) });
  const discGeo = new T.CircleGeometry(REACH, 40).rotateX(-PI / 2);

  // Two of them share all that: one stands about (on the pad, later at the doors), one flies
  const make = () => {
    const g = new T.Group(), body = new T.Mesh(bodyGeo, paint), rotor = new T.Group(), blades = new T.Mesh(bladeGeo, paint), disc = new T.Mesh(discGeo, blur.clone()), tail = new T.Mesh(tailGeo, paint);
    body.castShadow = body.receiveShadow = true; rotor.position.set(...HUB); rotor.add(blades, disc); disc.visible = false; disc.renderOrder = 2; tail.position.set(.42, 7.2, -10.6); body.add(tail); g.add(body, rotor); return { g, body, rotor, blades, disc, tail };
  };
  const pad = new T.Mesh(padGeo, paint); pad.position.set(PAD[0], 0, PAD[1]); pad.receiveShadow = true; scene.add(pad);
  const still = make(), air = make(); scene.add(still.g);
  // In the air it is smaller, flatter and lower, so nobody has to look past it to see the road. It hangs from its own middle, so a roll goes round that.
  const craft = new T.Group(), SHAPE = [.62, .46, .5]; craft.add(air.g); air.body.scale.set(...SHAPE); air.body.position.set(0, -4.6 * SHAPE[1], -SHAPE[2]);
  const HIGH = (8.05 - 4.6) * SHAPE[1], WIDE = 2.85 / REACH; air.rotor.position.set(0, HIGH, .1); air.rotor.scale.setScalar(WIDE);

  // ---------- on the pad
  const SPEED = [0, .8, 1.8, 3.6, 6.5, 11];   // how fast the blades turn after 0 to 5 repairs
  let want = 0, level = 0, spin = 0, hop = 0, shake = 0, at = 'pad', flying = false, small = false, wide = false, t = 0;
  const place = () => {
    still.g.visible = !flying && !!SPOT[at] && (at === 'pad' || wide); if (!still.g.visible) return; const [x, y, z, turn, size] = SPOT[at];
    still.g.position.set(x, y, z); still.g.rotation.set(0, turn, 0); still.g.scale.setScalar(size); still.g.updateMatrixWorld();
  };
  const SPOT = { pad: [PAD[0], TOP, PAD[1], TURN, BIG], doors: [13.6, 0, -769, -.6, .45] };

  // ---------- in the air
  let up = 1, dip = 0, was = 0;
  const lift = () => { flying = true; up = calm ? 1 : 0; dip = was = 0; place(); };
  const land = () => { flying = false; craft.visible = true; place(); };
  // r is the run in world.js: where it is, how fast, and what the player steers. Only the looks are decided here
  const fly = (plane, r, dt) => {
    up = Math.min(1, up + dt / 1.8); const rise = part(up, .12, .66), turn = part(up, .08, .8), size = lerp(1.5, 1, part(up, .08, .9));
    const pull = (r.v - was) / Math.max(dt, .001); was = r.v; dip = calm ? 0 : lerp(dip, clamp(pull / 30, -1, 1) * .2 + .05, Math.min(1, dt * 7));
    plane.position.y -= .5; plane.rotation.x = -dip * rise;
    craft.scale.setScalar(size); craft.position.set(0, lerp(TOP + 4.6 * SHAPE[1] * 1.5 - plane.position.y, 0, rise) + Math.sin(rise * PI) * 1.5, lerp(-76 - r.z, 0, part(up, 0, .72)));
    craft.rotation.y = lerp(TURN, PI, turn) - (calm ? 0 : clamp((r.aim - r.x) * .03, -.16, .16)) * turn;
    const fast = calm ? 1 : part(up, .1, .62); air.disc.visible = fast > .02; air.disc.material.opacity = .72 * fast; air.blades.visible = fast < 1; air.blades.scale.set(1, 1 - fast * .8, 1);
    if (!calm) { air.tail.rotation.x += dt * 21; air.rotor.rotation.y += dt * lerp(11, 24, fast); air.disc.rotation.y -= dt * lerp(11, 24, fast) * .35 * fast; }   // it sits on the blades' own hub, so this only holds it back: at their full speed it would flicker
  };

  place();

  // ---------- a finger or the mouse on it. Worked out by hand, so nothing extra is drawn
  const back = new T.Matrix4(), near = new T.Ray(), P = new T.Vector3(), belly = new T.Sphere(new T.Vector3(0, 4.7, 1.5), 4.1), tail = new T.Box3(new T.Vector3(-1.9, 3.4, -11.8), new T.Vector3(1.9, 8, -1)), feet = new T.Box3(new T.Vector3(-2.7, 0, -4), new T.Vector3(2.7, 3, 5.6)), over = new T.Plane(new T.Vector3(0, 1, 0), -HUB[1]);

  return {
    craft, pad, still, air, lift, land, fly,
    // n of the five things are fixed. all: every color is back (title screen and ending). now: at once
    power(n, all, now) { want = all ? 5 : n; if (now) { level = want; own.to = lerp(own.off, 1, want / 5); } },
    // 'pad', 'doors', or anything else for out of sight
    park(v) { if (v === at) return; at = v; place(); },
    rattle() { if (!calm) shake = 1; },
    // How far along a ray it is, or null: the helicopter itself, or the pad under it
    hit(ray) {
      if (at !== 'pad' || flying) return null; let far = Infinity; const o = still.g.matrixWorld;
      near.copy(ray).applyMatrix4(back.copy(o).invert()); const near1 = p => { if (p) far = Math.min(far, p.applyMatrix4(o).distanceTo(ray.origin)); };
      near1(near.intersectSphere(belly, P)); near1(near.intersectBox(tail, P)); near1(near.intersectBox(feet, P)); { const p = near.intersectPlane(over, P); if (p && Math.hypot(p.x - HUB[0], p.z - HUB[2]) < REACH) near1(p); }
      const k = (1.4 - ray.origin.y) / ray.direction.y; if (k > 0 && Math.hypot(ray.origin.x + ray.direction.x * k - PAD[0], ray.origin.z + ray.direction.z * k - PAD[1]) < 13) far = Math.min(far, k);
      return far < Infinity ? far : null;
    },
    // seen: the player is looking at the map. New color and speed wait for that, like the arches do.
    // low: the picture is not very high, and a smaller helicopter keeps its blades out from under the Door locks label. roomy: there is space beside the doors to park
    tick(dt, seen, low, roomy) {
      if (low !== small || roomy !== wide) { small = low; wide = roomy; SPOT.pad[4] = low ? 1.1 : BIG; place(); }
      t += dt; if (seen && level !== want) { if (want > level && !calm) hop = 1; level = want; own.to = lerp(own.off, 1, level / 5); }
      if (!still.g.visible) return; const home = at === 'pad', y = SPOT[at][1], turn = SPOT[at][3];
      if (calm) return; spin = lerp(spin, home ? SPEED[level] : 2, Math.min(1, dt * 1.6)); still.rotor.rotation.y = (still.rotor.rotation.y + spin * dt) % (2 * PI); still.tail.rotation.x = (still.tail.rotation.x + spin * 1.3 * dt) % (2 * PI);
      const fast = clamp((spin - 6) / 5, 0, 1); still.disc.visible = fast > .02; still.disc.material.opacity = fast * .3; still.disc.rotation.y -= spin * dt * .3;
      hop = Math.max(0, hop - dt * 1.7); shake = Math.max(0, shake - dt * 2);
      still.g.position.y = y + Math.sin(hop * PI) * 2.6 + (home && level === 5 ? Math.abs(Math.sin(t * 2.2)) * .7 : 0) + Math.abs(Math.sin(shake * 14)) * shake * .5;
      still.g.rotation.set(0, turn + Math.sin(shake * 30) * shake * .07, Math.sin(shake * 34) * shake * .06);
    },
  };
};

// Its sound, made by the browser like all the others: a soft chop-chop that goes round and round while it flies, and a tiny rattle of crayons.
window.makeChop = (ctx, out) => {
  const rate = ctx.sampleRate, PI2 = Math.PI * 2; let on = null, seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 1073741823.5 - 1;
  // Eight chops, all a little different, at the speed of the sixteenth notes in the flight's music. Each one is a puff of air with a soft knock in it
  const EACH = 60 / 148 / 4, loop = (() => {
    const n = Math.round(EACH * rate), all = n * 8, b = ctx.createBuffer(1, all, rate), d = b.getChannelData(0);
    for (let k = 0; k < 8; k++) {
      const loud = [1, .66, .84, .62, .94, .66, .8, .7][k], hz = 430 + k * 7919 % 9 * 9, damp = Math.exp(-PI2 * 260 / rate), c1 = 2 * damp * Math.cos(PI2 * hz / rate), c2 = -damp * damp; let y1 = 0, y2 = 0;
      for (let i = 0; i < n * 1.6; i++) { const s = i / rate, puff = (1 - Math.exp(-s / .009)) * Math.exp(-s / .03), y = rnd() * .06 + c1 * y1 + c2 * y2; y2 = y1; y1 = y; d[(k * n + i) % all] += loud * puff * (y + .3 * Math.sin(PI2 * (150 * s - 260 * s * s)) + .1 * Math.sin(PI2 * 310 * s)); }
    }
    return b;
  })();
  const rattle = (() => {   // seven crayons knocking together in a box
    const b = ctx.createBuffer(1, Math.ceil(rate * .4), rate), d = b.getChannelData(0);
    [[0, 1900, .8], [.045, 2500, .6], [.08, 1650, 1], [.13, 2800, .5], [.165, 2100, .75], [.225, 1750, .5], [.27, 2350, .3]].forEach(([at, hz, v]) => { const from = Math.round(at * rate); for (let i = 0; i < rate * .06; i++) { const s = i / rate; d[from + i] += v * Math.min(1, s / .0008) * Math.exp(-s / .009) * (Math.sin(PI2 * hz * s) + .45 * Math.sin(PI2 * hz * 2.7 * s) + .3 * rnd()); } });
    return b;
  })();
  const source = (buffer, to) => { const s = ctx.createBufferSource(); s.buffer = buffer; s.connect(to); return s; };
  return {
    ctx, get playing() { return !!on; },
    // quick: it is already in the air (the sound was off for a while). Otherwise it winds up from the pad first
    play(quick) {
      if (on) return; const t = ctx.currentTime, g = ctx.createGain(), f = ctx.createBiquadFilter(), s = source(loop, f); s.loop = true; f.type = 'lowpass'; f.Q.value = .4; f.connect(g).connect(out);
      const v = [[g.gain, .0001, .21, .125], [s.playbackRate, .45, .8, 1], [f.frequency, 700, 1500, 1200]]; v.forEach(([p, a, b, c]) => { if (quick) { p.setValueAtTime(p === g.gain ? .0001 : c, t); p.linearRampToValueAtTime(c, t + .25); } else { p.setValueAtTime(a, t); p.linearRampToValueAtTime(b, t + .9); p.linearRampToValueAtTime(c, t + 2.4); } });
      s.start(t); on = { s, g, f };
    },
    stop() { if (!on) return; const { s, g, f } = on, t = ctx.currentTime; on = null; s.onended = () => { s.disconnect(); f.disconnect(); g.disconnect(); }; if (ctx.state !== 'running') { s.stop(); g.disconnect(); return; } g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .04); s.stop(t + .25); },
    rattle() { const g = ctx.createGain(), s = source(rattle, g); g.gain.value = .16; g.connect(out); s.onended = () => g.disconnect(); s.start(); },
  };
};
