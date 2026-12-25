// Catch Marr: lead him home with snacks, then flip the fence breakers in rainbow order before he wanders out again.
// It builds a small backyard far from the town, borrows the camera and the real Marr, and gives everything back at the end.
// Order of this file: numbers, words, the set, the camera, Marr, part 1 (snacks), part 2 (breakers), the ending, input, start and stop.
window.makePen = ({ W, box, el, calm, tone, fx, roar, goal, say, relaxed, keys }) => {
  const K = W?.stage, marr = W?.marrAt; if (!K || !marr?.drive || !el) return null;
  const { T, scene, cam, sun, mat, sat, slab, canvasTex, HUE } = K, PI = Math.PI;
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), any = a => a[Math.random() * a.length | 0], rnd = (a, b) => a + Math.random() * (b - a);
  const ramp = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); }, swell = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin((t - a) / (b - a) * PI)), spring = k => (calm || k >= 1 ? clamp(k) : 1 - Math.cos(k * 7.5) * Math.exp(-k * 5));
  const far2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  // ---------- numbers. Marr starts at z = 0 and walks toward the camera. The gate is at z = 20, and the pen is behind it
  const O = { x: -640, z: -1050 }, SIZE = 1.2, RING = 7.4, CLOSE = 2.4, STEP = 1.45, GATE = 20, BACK = 28.5, HALF = 5, MOUTH = 2.3, WIDE = 6.4, HAND = 5;
  const COLORS = ['red', 'orange', 'yellow', 'green', 'blue', 'violet'], NOTES = [523, 587, 659, 698, 784, 880], PUMPS = 5, SLIP = 14;   // SLIP: seconds Marr needs to reach the gap if nothing holds him up
  // Where the ducks can sit. Each layout blocks the straight line and leaves a way around. Half the time it is mirrored
  const LAYOUTS = [[[0, 6], [-4.4, 11], [4.4, 11.5], [0, 14.8]], [[-1, 5.5], [3.6, 8.5], [-3.6, 12], [1, 14.6]], [[1, 5.5], [-4.6, 8], [0, 11.5], [4.2, 14.5]], [[0, 7], [4.8, 6.5], [-2.6, 13.5], [2.8, 14.6]]];
  const DOOR = { x: 0, z: GATE }, SNEAK = [[-2.4, 22.4], [1.4, 23.4], [2.6, 25.6], [2.6, BACK - .3]];   // the gap is in the back fence on the right, so he crosses the whole picture to reach it

  // ---------- words
  const L = {
    start: 'Click the grass to drop a snack. Lead Marr to his pen.', keys: 'Arrow keys aim the snack, Enter drops it. Lead Marr to his pen.',
    good: ['Good. Now steer him around the ducks. They squeak.', 'It\'s working. Keep going toward the pen.', 'That\'s it. Keep the snacks coming.'], trail: 'Nice trail. Let him follow it.', near: 'Nearly there. Drop one inside the pen.',
    far: 'He can\'t smell that one. Drop it inside his ring.', close: 'Too close! He startles easily.', duck: 'Squeaky duck! Hold and slide to see his path.', off: 'Too far out. Drop it on the grass.', empty: 'Bag\'s empty. Another one is on its way.', bored: 'He\'s getting bored. Drop a snack inside his ring.',
    inside: 'He\'s in!', pump: 'Prime the pump! Click the handle.', pumpKeys: 'Prime the pump! Press Enter on the handle.', pumping: n => n > 1 ? `Keep pumping. ${n} more.` : 'One more!', flip: 'Flip them in rainbow order. Red first.', on: (c, n) => `${c} is on. ${n > 1 ? n + ' to go.' : 'One to go!'}`,
    next: (c, was) => was ? `After ${was} comes ${c}.` : `Rainbows start with ${c}.`, hurry: 'He\'s at the gap. Quick!', wrong: (c, was) => `Not that one yet. ${was ? `After ${was} comes ${c}.` : `Rainbows start with ${c}.`}`, dead: 'No power yet. Pump the handle first.', out: 'He\'s out! Lead him back in.', again: 'Quick, back to the breakers.', six: 'That\'s all six. Stand back!', done: 'The fence is back up!',
  };
  const TALK = { start: ['me', 'Here, Marr. It\'s artisanal. It\'s gluten-curious. It\'s a cookie.'], duck: ['al', 'Who left all those ducks out? Never mind, it was me.'], inside: ['al', 'Clever boy. Now get that power on before he remembers there\'s a gap.'], back: ['al', 'In he goes. Again. I\'d hurry this time.'], pumped: ['al', 'Charged! Follow the rainbow behind him. I painted it for exactly this.'], hurry: ['al', 'He\'s found the gap. Act natural. And fast.'], done: ['me', 'Unc Al, I think we\'re back in business.'], out: ['me', 'He giggled at me. He looked me right in the eye and giggled.'], wrong: ['al', 'Same order as the rainbow, Billybob. It\'s right there. It\'s huge.'] };
  // How it went, in Unc Al's opinion
  const verdict = () => ['al', G.outs ? 'Second time\'s the charm, Billybob.' : !G.squeaks ? 'Not one duck. I\'m almost impressed.' : G.squeaks > 2 ? 'Every duck out there knows your name now.' : 'The ducks are talking about you. It\'s mostly nice.'];

  // ---------- small tools for building
  const alive = sat(1), yard = sat(.5), dum = new T.Object3D(), V = (x, y, z) => new T.Vector3(x, y, z), INK = '#2b1637'; dum.rotation.order = 'YXZ';
  const pose1 = (o, i, x, y, z, rx, ry, rz, sx, sy = sx, sz = sx) => { dum.position.set(x, y, z); dum.rotation.set(rx, ry, rz); dum.scale.set(sx, sy, sz); dum.updateMatrix(); o.setMatrixAt(i, dum.matrix); };
  // Collects shapes in any color and joins them into one mesh, so the whole yard is a handful of draw calls
  const pile = () => {
    const parts = []; return {
      add(geo, color, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) { dum.position.set(x, y, z); dum.rotation.set(rx, ry, rz); dum.scale.set(sx, sy, sz); dum.updateMatrix(); parts.push([geo, new T.Color(color), dum.matrix.clone()]); return this; },
      geo() {
        const pos = [], nor = [], col = [], v = V(0, 0, 0), n3 = new T.Matrix3();
        parts.forEach(([g, c, m]) => { const q = g.index ? g.toNonIndexed() : g, p = q.attributes.position, n = q.attributes.normal; n3.getNormalMatrix(m); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); } });
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g;
      },
    };
  };
  const bubble = (ch, ink, fill) => canvasTex(128, 128, g => { g.fillStyle = fill; g.beginPath(); g.arc(64, 56, 48, 0, PI * 2); g.fill(); g.beginPath(); g.moveTo(44, 92); g.lineTo(64, 126); g.lineTo(82, 92); g.fill(); g.fillStyle = ink; g.font = '900 78px Grandstander, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 64, 62); });

  // ---------- the set. Built when the game starts and thrown away when it ends
  const build = () => {
    const root = new T.Group(); root.name = 'pen'; root.position.set(O.x, 0, O.z);
    const orb = new T.SphereGeometry(1, 14, 10), rod = new T.CylinderGeometry(1, 1, 1, 14), cone = new T.CylinderGeometry(0, 1, 1, 14), cube = new T.BoxGeometry(1, 1, 1), brick = slab(1, 1, 1, .14, .07), spare = [orb, rod, cone, cube, brick];
    const paint = mat('#ffffff', alive, { vertexColors: true }), dull = mat('#ffffff', yard, { vertexColors: true });
    const mesh = (geo, m, p = root, shade = true) => { const o = new T.Mesh(geo, m); o.castShadow = shade; o.receiveShadow = true; p.add(o); return o; };
    const many = (geo, m, n, shade, p = root) => { const o = new T.InstancedMesh(geo, m, n); o.castShadow = !!shade; o.frustumCulled = false; for (let i = 0; i < n; i++) pose1(o, i, 0, -9, 0, 0, 0, 0, .001); p.add(o); return o; };
    const flat = (o = {}) => new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, ...o });

    // sky, grass and what stands around the yard
    const dome = mesh(new T.SphereGeometry(280, 20, 20), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, depthWrite: false, map: canvasTex(4, 256, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, '#2f8fd8'); r.addColorStop(.36, '#6fc0ee'); r.addColorStop(.5, '#dff4fb'); r.addColorStop(1, '#dff4fb'); g.fillStyle = r; g.fillRect(0, 0, w, h); }) }), root, false); dome.renderOrder = -2; dome.receiveShadow = false;
    const lawn = canvasTex(512, 512, g => {
      g.fillStyle = '#6fc25a'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#7bcd64'; g.fillRect(0, 0, 512, 128); g.fillRect(0, 256, 512, 128);
      for (let i = 0; i < 2600; i++) { const x = i * 7919 % 512, y = (i * 104729 >> 3) % 512; g.strokeStyle = i % 3 ? '#4fa04438' : '#d3f59a40'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + i % 5 - 2, y - 8); g.stroke(); }
      [[60, 90, '#fff'], [310, 60, '#ffe07a'], [430, 200, '#fff'], [150, 330, '#ffb3d1'], [260, 210, '#fff'], [470, 440, '#ffe07a'], [70, 460, '#fff'], [350, 390, '#fff']].forEach(([x, y, c]) => { g.fillStyle = c; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.257) * 5, y + Math.sin(k * 1.257) * 5, 4, 0, 7); g.fill(); } g.fillStyle = '#ff9d1f'; g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); });
    }); lawn.wrapS = lawn.wrapT = T.RepeatWrapping; lawn.repeat.set(36, 36);
    const grass = mesh(new T.PlaneGeometry(576, 576), mat('#ffffff', yard, { map: lawn, shininess: 4, specular: '#000000' }), root, false); grass.rotation.x = -PI / 2;
    const p = pile(); [[62, -120, 60, 16], [-30, -130, 70, 13], [140, -60, 60, 18], [150, 40, 55, 15], [-120, -90, 60, 14], [10, -90, 26, 7], [104, -84, 30, 9]].forEach(([x, z, r, h], i) => p.add(orb, ['#7fcf6d', '#6fc05f', '#8ad676'][i % 3], x, -1, z, r, h, r));
    [[-14, -9, .3], [-9, -13, -.2], [-20, -4, .1], [12, -22, .2], [26, -8, .1], [27, 6, .3], [27, 18, .1], [-24, -18, .2]].forEach(([x, z, k], i) => { const s = 1 + k; p.add(rod, '#a9713f', x, 2 * s, z, .7 * s, 4.4 * s, .7 * s); [[0, 6.6, 0, 3], [1.6, 5.2, .6, 2.1], [-1.7, 5.4, .3, 2.2]].forEach(([a, b, c, r]) => p.add(orb, i % 2 ? '#58ad4d' : '#4b9f48', x + a * s, b * s, z + c * s, r * s)); });
    const log = (x, z, h, c, tilt) => { p.add(rod, c, x, h / 2, z, .8, h, .8, 0, 0, tilt).add(cone, c, x - Math.sin(tilt) * (h / 2 + .6), h / 2 + Math.cos(tilt) * (h / 2 + .6), z, .8, 1.3, .8, 0, 0, tilt).add(rod, '#fff3dc', x, h / 2, z, .83, h * .5, .83, 0, 0, tilt); };
    Object.values(HUE).slice(0, 6).concat('#ff7eb0', '#1fa5a0', HUE.red, HUE.orange, HUE.yellow, HUE.green, HUE.blue).forEach((c, i) => log(-10.5 + i * 1.9, -12.6 + Math.sin(i * 1.7) * .3, 3 + (i * 5 % 4) * .45, c, Math.sin(i * 3) * .06)); [HUE.violet, HUE.blue, '#1fa5a0', HUE.green, HUE.yellow, HUE.orange, HUE.red, '#ff7eb0', HUE.violet, HUE.blue, HUE.green, HUE.yellow].forEach((c, i) => log(15.5, -9.5 + i * 1.9, 3 + (i * 3 % 4) * .45, c, Math.sin(i * 2) * .05));
    p.add(rod, '#e8cf9a', -11, .18, 4, 3.2, .5, 3.2).add(rod, '#f4dfae', -11, .4, 4, 2.7, .3, 2.7).add(cone, '#efd59b', -11.6, 1.2, 4, 1.2, 1.7, 1.2).add(rod, HUE.blue, -9.7, .9, 4.9, .55, 1, .55).add(brick, HUE.red, 9.6, 0, .6, 2, 2, 2, 0, .4).add(brick, HUE.yellow, 11, 0, 2.6, 1.8, 1.8, 1.8, 0, -.3).add(brick, HUE.blue, 10, 2, 1.4, 1.7, 1.7, 1.7, 0, .9).add(orb, HUE.red, -9.6, 1.1, 13, 1.1).add(orb, '#ffffff', -9.6, 1.1, 13, 1.14, .3, 1.14, .5, 0, .4);
    mesh(p.geo(), dull).receiveShadow = false;
    // The rainbow behind the yard is a clue: each stripe wakes up with its breaker
    const bow = new T.Group(), stripes = COLORS.map((c, i) => { const r = 10.4 - i * 1.15, s = new T.Shape(); s.absarc(0, 0, r, 0, PI, false); s.absarc(0, 0, r - 1.08, PI, 0, true); const g = new T.ExtrudeGeometry(s, { depth: 1.8, bevelEnabled: true, bevelThickness: .15, bevelSize: .1, bevelSegments: 1, curveSegments: 26 }), o = mesh(g, mat(HUE[c], alive, { emissive: HUE[c], emissiveIntensity: 0 }), bow); o.receiveShadow = false; return o; });
    bow.position.set(4.5, -.2, -9.5); bow.rotation.y = -.26; root.add(bow);

    // the pen: posts and rails that stay put, pickets that lie about until the power is on, and one stretch that is missing
    const b = pile(), posts = [[-HALF, GATE], [HALF, GATE], [-HALF, (GATE + BACK) / 2], [HALF, (GATE + BACK) / 2], [-HALF, BACK], [0, BACK], [HALF, BACK]];
    posts.forEach(([x, z]) => b.add(brick, '#ffe9c4', x, 0, z, .62, 3.2, .62).add(orb, '#c9b48c', x, 3.3, z, .36)); [-2.5, 2.5].forEach(x => b.add(brick, '#8f5a35', x, 0, GATE, 1.2, 1, 1.2));
    b.add(rod, '#d8c08e', 0, .02, (GATE + BACK) / 2, HALF, .06, (BACK - GATE) / 2).add(rod, HUE.teal, -3.9, .3, 25.7, .8, .6, .8).add(rod, '#bfeaff', -3.9, .59, 25.7, .65, .06, .65);
    // The six stretches, in the order they light up. The last one is the gap
    const runs = [[-2.5, GATE, -HALF, GATE], [-HALF, GATE, -HALF, BACK], [0, BACK, -HALF, BACK], [HALF, BACK, HALF, GATE], [HALF, GATE, 2.5, GATE], [0, BACK, HALF, BACK]], pickets = [], bulbs = [];
    runs.forEach(([x1, z1, x2, z2], i) => {
      const len = Math.hypot(x2 - x1, z2 - z1), side = Math.abs(x2 - x1) < .1, n = Math.round(len / .98), out = side ? [Math.sign(x1), 0] : [0, z1 > 24 ? 1 : -1], m = i === 1 || i === 3 ? 9 : len > 4 ? 6 : 4;
      if (i < 5) [.95, 2].forEach(y => b.add(cube, '#e9d2a6', (x1 + x2) / 2, y, (z1 + z2) / 2, side ? .16 : len, .3, side ? len : .16));
      for (let k = 0; k < n; k++) { const f = (k + .5) / n, r = (pickets.length * 7919 % 97) / 97; pickets.push({ x: lerp(x1, x2, f), z: lerp(z1, z2, f), out, turn: Math.atan2(out[0], out[1]), fall: PI / 2 - .03 - r * .12, skew: (r - .5) * 1.5, slide: .5 + r * .9, k: 0, at: 0 }); }
      for (let k = 0; k < m; k++) { const f = (k + .5) / m; bulbs.push({ run: i, f, x: lerp(x1, x2, f) + out[0] * .3, z: lerp(z1, z2, f) + out[1] * .3, y: 3.15 - Math.sin(f * PI) * .5 }); }
    });
    mesh(b.geo(), paint);
    const picket = pile().add(brick, '#fffaf0', 0, 0, 0, .72, 2.5, .2).add(new T.CylinderGeometry(0, .5, .55, 4).rotateY(PI / 4), '#fffaf0', 0, 2.7, 0, 1.02, 1, .28).geo(), fence = many(picket, paint, pickets.length, true); fence.receiveShadow = true;
    const bar = mesh(pile().add(cube, '#e9d2a6', HALF / 2, .1, 0, HALF, .3, .16).add(cube, '#e9d2a6', HALF / 2, 1.15, 0, HALF, .3, .16).geo(), paint); bar.position.set(0, .85, BACK);   // hangs down across the gap
    const gate = new T.Group(); gate.position.set(-2.1, 0, GATE); root.add(gate); { const q = pile(); for (let i = 0; i < 5; i++) q.add(picket.clone(), ['#e8382f', '#ff8a1f', '#ffce1f', '#37a84a', '#2386e0'][i], .42 + i * .84, .15, 0, 1); q.add(cube, '#8f5a35', 2.1, 1, -.05, 4.2, .34, .3).add(cube, '#8f5a35', 2.1, 2.1, -.05, 4.2, .34, .3).add(rod, '#fff3dc', 3.7, 1.55, .3, .3, .22, .3, PI / 2); mesh(q.geo(), paint, gate); }
    // The gate posts are short and the sign lies against the fence until the power is back, so nothing hides the grass behind them
    const mast = mesh(pile().add(brick, '#a9713f', -2.5, 0, 0, .85, 7.7, .85).add(brick, '#a9713f', 2.5, 0, 0, .85, 7.7, .85).geo(), paint); mast.position.set(0, 0, GATE);
    const sign = mesh(new T.BoxGeometry(6.4, 1.75, .5), [0, 1, 2, 3, 4, 5].map(i => i === 4 ? mat('#ffffff', alive, { emissive: '#ffffff', emissiveIntensity: 0, map: canvasTex(640, 176, (g, w, h) => { g.fillStyle = INK; g.fillRect(0, 0, w, h); g.strokeStyle = HUE.yellow; g.lineWidth = 12; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = HUE.yellow; g.font = '900 122px Grandstander, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MARR', w / 2, h / 2 + 12); }) }) : paint)); sign.material[4].emissiveMap = sign.material[4].map;
    { const c = new Float32Array(sign.geometry.attributes.position.count * 3); for (let i = 0; i < c.length; i += 3) c.set([.42, .25, .14], i); sign.geometry.setAttribute('color', new T.BufferAttribute(c, 3)); }

    // lamps: plain bulbs, and a soft glow around each one that is on. Two gate lamps come last
    bulbs.push({ run: 6, x: -2.5, y: 8.2, z: GATE, big: 1 }, { run: 6, x: 2.5, y: 8.2, z: GATE, big: 1 });
    const lamp = many(orb, new T.MeshBasicMaterial({ fog: false }), bulbs.length), halo = many(new T.PlaneGeometry(1, 1), flat({ blending: T.AdditiveBlending, map: canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#ffffff99'); r.addColorStop(.3, '#ffffff33'); r.addColorStop(1, '#ffffff00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }) }), bulbs.length); halo.renderOrder = 4;
    bulbs.forEach((q, i) => { lamp.setColorAt(i, new T.Color('#8b8398')); halo.setColorAt(i, new T.Color('#ffffff')); });

    // ducks
    const duckGeo = pile().add(orb, '#ffd21f', 0, .62, 0, .82, .66, 1.02).add(orb, '#ffd21f', 0, .85, -.95, .3, .42, .34, -.6).add(orb, '#ffd21f', 0, 1.55, .5, .58, .56, .58).add(orb, '#ff8a1f', 0, 1.44, 1.1, .32, .12, .32).add(orb, INK, -.26, 1.7, .94, .1, .13, .07).add(orb, INK, .26, 1.7, .94, .1, .13, .07).add(orb, '#f5b800', -.74, .72, -.1, .2, .36, .6).add(orb, '#f5b800', .74, .72, -.1, .2, .36, .6).geo();
    const ducks = [0, 1, 2, 3].map(() => mesh(duckGeo, paint));

    // three kinds of snack, each about the size of Marr's head so they read on a phone
    const cookie = pile().add(rod, '#c98544', 0, .2, 0, .95, .34, .95).add(rod, '#dd9c58', 0, .3, 0, .82, .22, .82); [[.35, .2], [-.4, .35], [-.1, -.45], [.5, -.35], [-.55, -.15], [0, .1]].forEach(([x, z]) => cookie.add(orb, '#5a3020', x, .42, z, .15, .1, .15));
    const tart = pile().add(brick, '#d89a55', 0, 0, 0, 1.9, .3, 1.35).add(brick, '#ff9ac4', 0, .22, 0, 1.6, .18, 1.06); COLORS.concat(COLORS).forEach((c, i) => tart.add(cube, HUE[c], (i * 37 % 13 - 6) * .1, .43, (i * 23 % 9 - 4) * .1, .2, .08, .07, 0, i, 0));
    const juice = pile().add(brick, '#2386e0', 0, 0, 0, 1.15, 1.7, .85).add(cube, '#ffffff', 0, .85, 0, 1.18, .62, .88).add(orb, '#e8382f', 0, .85, .44, .24, .24, .05).add(orb, '#e8382f', 0, .85, -.44, .24, .24, .05).add(rod, '#e8382f', .3, 2, 0, .1, .8, .1, 0, 0, -.25);   // blue, so it never looks like part of a duck
    const food = [cookie.geo(), tart.geo(), juice.geo()];

    // drawings on the grass: the ring he can smell inside, the aim spot, and the dots he would walk along
    const ringTex = canvasTex(1024, 1024, g => { const c = 512, r = c / 1.04; g.lineCap = 'round'; g.fillStyle = '#fff7b81f'; g.beginPath(); g.arc(c, c, r - 12, 0, 7); g.fill(); g.strokeStyle = '#fffbe0'; g.lineWidth = 17; for (let i = 0; i < 28; i++) { g.beginPath(); g.arc(c, c, r - 12, i * PI / 14, i * PI / 14 + .145); g.stroke(); } g.strokeStyle = '#ff5b4a'; g.lineWidth = 11; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(c, c, r * CLOSE / RING, i * PI / 7, i * PI / 7 + .24); g.stroke(); } });
    const ring = mesh(new T.PlaneGeometry(RING * 2.08, RING * 2.08), flat({ map: ringTex }), root, false); ring.rotation.x = -PI / 2; ring.position.y = .07; ring.renderOrder = 1; ring.receiveShadow = false;
    const spot = mesh(new T.RingGeometry(.95, 1.25, 30), flat(), root, false); spot.rotation.x = -PI / 2; spot.position.y = .09; spot.renderOrder = 2; spot.receiveShadow = false; spot.visible = false;
    const dots = many(new T.CircleGeometry(.2, 12), flat({ opacity: .9 }), 14); dots.renderOrder = 2; dots.visible = false;
    const ghost = mesh(food[0], new T.MeshPhongMaterial({ vertexColors: true, transparent: true, opacity: .6, emissive: '#ffffff', emissiveIntensity: .25 }), root, false); ghost.visible = false;

    // bits that fly: crumbs, dust, and the thoughts over his head
    const crumbs = many(cube, mat('#ffffff', alive), 70, true), dust = many(orb, flat({ opacity: .75, color: '#fff8e6' }), 18); for (let i = 0; i < 70; i++) crumbs.setColorAt(i, new T.Color('#c98544'));
    const card = (ch, ink, fill) => { const s = new T.Sprite(new T.SpriteMaterial({ map: bubble(ch, ink, fill), depthTest: false, fog: false })); s.renderOrder = 6; s.center.set(.5, 0); s.visible = false; root.add(s); return s; };
    const huh = [0, 1, 2, 3, 4, 5].map(() => card('?', INK, '#fffaf0')), wow = card('!', '#ffffff', HUE.red);
    scene.add(root); spare.push(duckGeo, picket, ...food);
    return { root, dome, bow, stripes, gate, bar, mast, sign, fence, pickets, lamp, halo, bulbs, ducks, food, paint, ring, spot, dots, ghost, crumbs, dust, huh, wow,
      drop() {
        scene.remove(root); const gone = new Set(spare); root.traverse(o => { if (o.geometry) gone.add(o.geometry); [].concat(o.material || []).forEach(m => { gone.add(m); if (m.map) gone.add(m.map); }); if (o.isInstancedMesh) o.dispose(); }); gone.forEach(d => d.dispose());
      } };
  };

  // ---------- one round of the game. G holds everything that changes, so a new round always starts clean
  let G = null, S = null, R = null, was = null;   // G: the round, S: the set, R: Marr's parts, was: the lights and camera to give back
  const after = (s, fn) => G.jobs.push({ at: G.t + s, fn });
  const smooth = (dt, rate) => 1 - Math.exp(-dt * rate);

  // ---------- the camera: the closest spot that keeps every point inside the free part of the screen. A point can ask for its own top margin
  const fit = (pts, az, el2, fov, pad) => {
    const ky = Math.tan(fov * PI / 360), kx = ky * K.aspect(), sa = Math.sin(az), ca = Math.cos(az), se = Math.sin(el2), ce = Math.cos(el2);
    const l = (2 * pad.l / pad.w - 1) * kx, r = (1 - 2 * pad.r / pad.w) * kx, bo = (2 * pad.b / pad.h - 1) * ky, tops = []; let a = 1e9, b = -1e9, c = 1e9;
    pts.forEach(([x, y, z, t = pad.t]) => { const to = (1 - 2 * t / pad.h) * ky, px = x * ca - z * sa, py = -x * sa * se + y * ce - z * ca * se, pz = -x * sa * ce - y * se - z * ca * ce; a = Math.min(a, px - l * pz); b = Math.max(b, px - r * pz); c = Math.min(c, py - bo * pz); tops.push([to, py - to * pz]); });
    const cz = Math.min((a - b) / (r - l), ...tops.map(([to, d]) => (c - d) / (to - bo))), cx = (a + l * cz + b + r * cz) / 2, cy = (c + bo * cz + Math.max(...tops.map(([to, d]) => d + to * cz))) / 2;
    return { x: cx * ca - cy * sa * se - cz * sa * ce, y: cy * ce - cz * se, z: -cx * sa - cy * ca * se - cz * ca * ce, az, el: el2, fov };
  };
  // Pixels from the top of Marr's head to his feet in a given shot
  const tall = (v, p, h) => { const f = -(p.x - v.x) * Math.sin(v.az) * Math.cos(v.el) - (0 - v.y) * Math.sin(v.el) - (p.z - v.z) * Math.cos(v.az) * Math.cos(v.el); return SIZE * 4.7 * Math.cos(v.el) / (2 * Math.tan(v.fov * PI / 360) * f) * h; };
  const goalBox = document.getElementById('sign') || document.getElementById('goal'), boardOf = () => el.querySelector('.board');
  const measure = () => {   // what covers the picture: the goal, the snack bag and the breaker panel
    const r = box.getBoundingClientRect(), g = goalBox && goalBox.textContent ? goalBox.getBoundingClientRect() : null, w = Math.max(1, box.clientWidth), h = Math.max(1, box.clientHeight), side = w / h > 1.1, m = G.ui;
    m.short = side && h < 240; if (m.w !== w || m.h !== h) { m.cut = true; el.dataset.side = side ? 'right' : 'bottom'; if (m.short) el.dataset.short = h < 120 ? 'tiny' : ''; else delete el.dataset.short; }   // short: a phone on its side under a lot of browser
    const bar = g ? Math.max(0, g.bottom - r.top) : 0, b = boardOf(); Object.assign(m, { w, h, side, full: bar, goal: g && g.width > w * .55 ? bar : bar * .5, bw: b ? b.offsetWidth : 0, bh: b ? b.offsetHeight : 0, t: G.t });
    // on a short picture a small box in the corner takes room on the left, not off the top, or he would be tiny
    m.left = 10; if (g && m.short && g.width < w * .45) { m.left = ['pump', 'breakers'].includes(G.stage) ? 10 : g.right - r.left + 6; m.full = m.goal = m.left > 10 ? 0 : Math.min(bar, h * .3); }
  };
  const shot = () => {
    const m = G.ui, M = G.M, pad = { w: m.w, h: m.h, l: m.left, r: 10, t: m.goal + 8, b: 12 };
    // he is out: hold on his face for the giggle, then watch him bolt along the fence and around the corner
    if (G.stage === 'escape' && M.way.length > 2) { const far = G.cheek < CHEEK * .75 ? -1.4 : -9; return fit([[far, 0, BACK + 3.2], [HALF + .6, 0, BACK + 3.2], [far, SIZE * 5, BACK + 1.4], [M.x, SIZE * 5.4, M.z], [HALF, 3, GATE + 2]], m.side ? -.34 : -.24, .32, 34, { ...pad, t: m.full + 8, b: 20 }); }
    if (G.stage === 'trail' || G.stage === 'escape') {
      const az = m.short ? -1.38 : m.side ? -1.12 : -.2, el2 = m.side ? .56 : .66, z = Math.min(M.z, GATE - 6), wide = m.side ? 4.6 : 5; pad.b = 26; let v;
      for (const [end, s, ahead] of [[25.5, wide, 9], [23.5, wide, 9], [21, wide, 9], [18.5, wide, 9], [16, wide, 9], [13.5, wide, 9], [11, 3.4, 8.4], [9, 2, 7.8], [8, .5, 7]]) { const to = Math.max(end, z + ahead); v = fit([[M.x - 1.6, 0, z - 1.2], [M.x + 1.6, 0, z - 1.2], [M.x, SIZE * lerp(6.2, 5, ramp(z, 2, 6)), z, 8 + m.full], [-s, 0, clamp(z + 3, 0, to)], [s, 0, clamp(z + 3, 0, to)], [-Math.min(4, s), 0, to], [Math.min(4, s), 0, to], ...(to > GATE ? [[-3, 3.8, GATE], [3, 3.8, GATE]] : [])], az, el2, 34, pad); if (tall(v, M, m.h) >= (m.short ? m.h * .24 : m.side && m.h < 300 ? 52 : 64)) break; }
      return v;
    }
    const up = G.stage === 'ending'; if (!up) { if (m.side) { pad.r = m.bw + 14; pad.t = m.full + 8; } else pad.b = m.bh + 12; }
    if (up && G.et > 1.7) return fit([[M.x - 3.6, 0, M.z + 1.6], [M.x + 3.6, 0, M.z + 1.6], [M.x, SIZE * 5.3, M.z]], -.24, .3, 34, { ...pad, t: m.full + 8 });   // his big moment
    const L = m.side && !up ? -4.6 : -HALF - .4, X = HALF + .4;
    return fit([[L, 0, BACK + .6], [X, 0, BACK + .6], [L, 0, GATE + 1], [X, 0, GATE + 1], [-2.5, SIZE * 4.9, 24], [2.6, SIZE * 4.9, 23], ...(up ? [[-2.8, 8.6, GATE], [2.8, 8.6, GATE]] : [])], up ? -.24 : -.34, up ? .42 : .3, 34, pad);
  };
  const camera = dt => {
    if (G.t - G.ui.t > .25 || G.ui.w !== box.clientWidth || G.ui.h !== box.clientHeight) measure();
    const to = shot(), v = G.view; if (G.ui.cut || !v.fov) { Object.assign(v, to); G.ui.cut = false; } else { G.pace = Math.min(3.4, G.pace + dt * 2.4); const k = smooth(dt, calm ? 9 : G.pace); for (const n in to) v[n] = lerp(v[n], to[n], k); }
    G.shake = Math.max(0, G.shake - dt * 3); const j = calm ? 0 : G.shake * G.shake, a = K.aspect();
    if (cam.fov !== v.fov || cam.aspect !== a) { cam.fov = v.fov; cam.aspect = a; cam.updateProjectionMatrix(); }
    const sx = Math.sin(G.t * 71) * j * .35, sy = Math.sin(G.t * 93) * j * .35; cam.position.set(O.x + v.x + sx, v.y + sy, O.z + v.z);
    cam.lookAt(cam.position.x - Math.sin(v.az) * Math.cos(v.el), cam.position.y - Math.sin(v.el), cam.position.z - Math.cos(v.az) * Math.cos(v.el)); cam.updateMatrixWorld();
    const c = G.M.z > 18 ? 24 : 12; sun.target.position.set(O.x, 0, O.z + c); sun.position.set(O.x - 34, 80, O.z + c + 46); scene.fog.near = 90; scene.fog.far = 420;
  };
  const V3 = V(0, 0, 0), toScreen = (x, y, z) => { V3.set(O.x + x, y, O.z + z).project(cam); const r = document.getElementById('gl').getBoundingClientRect(); return { x: r.left + (V3.x + 1) / 2 * r.width, y: r.top + (1 - V3.y) / 2 * r.height }; };

  // ---------- small effects
  const burst = (x, y, z, colors, n, v = 6) => { for (let i = 0; i < n; i++) { const c = G.crumbs[G.crumb = (G.crumb + 1) % 70], a = Math.random() * PI * 2, s = Math.random() * v; Object.assign(c, { x, y, z, vx: Math.cos(a) * s, vy: rnd(.5, 1.1) * v, vz: Math.sin(a) * s, life: rnd(.55, 1), s: rnd(.12, .27), r: Math.random() * 6 }); S.crumbs.setColorAt(G.crumb, new T.Color(any(colors))); } S.crumbs.instanceColor.needsUpdate = true; };
  const puff = (x, z, n, r = 1, y = .3) => { if (!calm) for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + Math.random(); Object.assign(G.dust[G.mote = (G.mote + 1) % 18], { x: x + Math.cos(a) * r * .4, z: z + Math.sin(a) * r * .4, y, vx: Math.cos(a) * r * 2.6, vz: Math.sin(a) * r * 2.6, life: 1, s: rnd(.3, .6) }); } };
  const CRUMB = [['#c98544', '#dd9c58', '#5a3020'], ['#d89a55', '#ff9ac4', '#ffffff', '#ffce1f'], ['#2386e0', '#8fd0ff', '#ffffff']];
  const clunk = (deep = 1) => { tone(88 * deep, .2, 'sine', .34, 0, 40); tone(210 * deep, .09, 'square', .1, 0, 70); tone(1400, .04, 'square', .035, .005, 500); };
  const crunch = () => { tone(190, .08, 'square', .11, 0, 60); [0, .025, .05, .08].forEach(at => tone(rnd(700, 2100), .03, 'square', .035, at, 300)); };
  const flying = dt => {
    G.crumbs.forEach((c, i) => { if (c.life <= 0) { if (c.s) { c.s = 0; pose1(S.crumbs, i, 0, -9, 0, 0, 0, 0, .001); } return; } c.life -= dt; c.vy -= 24 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; if (c.y < .1) { c.y = .1; c.vy *= -.35; c.vx *= .6; c.vz *= .6; } const s = c.s * Math.min(1, c.life * 4); pose1(S.crumbs, i, c.x, c.y, c.z, c.r + c.life * 9, c.r, 0, Math.max(.001, s)); }); S.crumbs.instanceMatrix.needsUpdate = true;
    G.dust.forEach((c, i) => { if (c.life <= 0) { if (c.s) { c.s = 0; pose1(S.dust, i, 0, -9, 0, 0, 0, 0, .001); } return; } c.life -= dt * 2.3; c.x += c.vx * dt; c.z += c.vz * dt; c.y += dt * 1.2; pose1(S.dust, i, c.x, c.y, c.z, 0, 0, 0, Math.max(.001, c.s * swell(clamp(1 - c.life) * .85 + .15, 0, 1.0001) * 1.5)); }); S.dust.instanceMatrix.needsUpdate = true;
  };

  // ---------- the fence, the gate and the lamps
  const tint = new T.Color(), power = dt => {
    S.pickets.forEach((p, i) => { if (G.stage === 'ending' && G.et > p.at) p.k = Math.min(1, p.k + dt / (calm ? .3 : .5)); const u = spring(p.k), d = 1 - p.k; pose1(S.fence, i, p.x + p.out[0] * d * p.slide, .1 * d, p.z + p.out[1] * d * p.slide, Math.max(-.25, 1 - u) * p.fall, p.turn + p.skew * d, 0, 1); }); S.fence.instanceMatrix.needsUpdate = true;
    S.bar.rotation.z = lerp(-.38, 0, spring(G.bar)); S.bar.position.y = lerp(.45, .85, clamp(G.bar)); S.bar.rotation.y = lerp(.12, 0, clamp(G.bar));
    // the posts shoot up, and the sign flies back to where it belongs
    G.rise = G.stage === 'ending' ? clamp((G.et - .3) / .85) : 0; const u = ramp(G.rise, 0, .7), a = G.rise ** 1.5; S.mast.scale.y = lerp(.47, 1, u); S.sign.position.set(lerp(-2.55, 0, a), lerp(.66, 7.3, a) + Math.sin(a * PI) * 3.2, lerp(BACK + .8, GATE + .1, a)); S.sign.rotation.set(lerp(-.28, 0, a) - (calm ? 0 : a * PI * 2), lerp(-.05, 0, a), lerp(-.05, 0, a)); S.sign.scale.setScalar(lerp(.72, 1, a));
    const f = G.gate; f.t = Math.min(1, f.t + dt / f.s); const k = f.shut ? f.t ** 2.4 : ramp(f.t, 0, 1), swing = lerp(f.from, f.shut ? 0 : 1, k); if (f.shut && f.t >= 1 && !f.hit) { f.hit = true; f.jolt = calm ? 0 : 1; clunk(.8); fx.thump(); G.shake = Math.max(G.shake, .8); puff(0, GATE, 8, 1.6); }
    f.jolt = Math.max(0, f.jolt - dt * 2.2); S.gate.rotation.y = 1.95 * swing + Math.abs(Math.sin(f.jolt * 14)) * f.jolt * .16 + (f.rattle || 0);
    const chase = G.stage === 'ending' && G.et > .35, alarm = G.stage === 'breakers' && G.slip > .7 ? (calm ? .8 : .5 + .5 * Math.sin(G.t * 6)) : 0;   // the dead lamps over the gap blink red when he is close
    S.bulbs.forEach((q, i) => {
      const on = q.run === 6 ? G.sign : G.lit[q.run]; G.glow[i] = lerp(G.glow[i], on ? 1 : 0, smooth(dt, 9)); const fresh = q.run < 6 ? Math.max(0, 1 - (G.t - G.litAt[q.run]) * 1.4) : 0, g = G.glow[i];
      tint.set(q.run === 6 ? HUE.yellow : chase && !calm ? HUE[COLORS[(i + 60 - Math.floor(G.et * 9)) % 6]] : HUE[COLORS[q.run]]); S.halo.setColorAt(i, tint); const lit = tint.clone(); tint.lerp(OFF, .62); if (q.run === 5 && alarm) tint.lerp(HOT, alarm); tint.lerp(lit, g); if (g > .5) tint.lerp(WHITE, .12 + fresh * .5); S.lamp.setColorAt(i, tint);
      let y = q.big ? q.y * S.mast.scale.y : q.y, z = q.z; if (q.run === 5) { const d = 1 - clamp(spring(G.bar), 0, 1.1); y = Math.max(.25, q.y - d * (1 + q.f * 5)); z += d * q.f * .7; } const s = q.big ? .5 : .23; pose1(S.lamp, i, q.x, y, z, 0, 0, 0, s * (1 + fresh * .5)); const h = g * (q.big ? 3 : 1.35) * (1 + fresh * 1.6 + (calm ? 0 : Math.sin(G.t * 5 + i) * .06)) + .001;
      dum.position.set(q.x, y, z); dum.quaternion.copy(cam.quaternion); dum.translateZ(.3); dum.scale.setScalar(h); dum.updateMatrix(); S.halo.setMatrixAt(i, dum.matrix);
    }); dum.rotation.set(0, 0, 0); [S.lamp, S.halo].forEach(o => { o.instanceMatrix.needsUpdate = o.instanceColor.needsUpdate = true; });
    S.sign.material[4].emissiveIntensity = lerp(S.sign.material[4].emissiveIntensity, G.sign ? .85 : 0, smooth(dt, 8));
    S.stripes.forEach((o, i) => { const next = G.stage === 'breakers' && i === G.next, v = G.stage === 'trail' || G.stage === 'escape' ? .1 : next ? (calm ? .25 : .2 + .2 * Math.sin(G.t * 4)) : 0, on = G.lit[i];   // the next stripe glows softly, a clue without words
      o.material.emissiveIntensity = lerp(o.material.emissiveIntensity, on ? .42 : v, smooth(dt, 5)); const fresh = Math.max(0, 1 - (G.t - G.litAt[i]) * 1.6); o.scale.setScalar(1 + (calm ? 0 : Math.sin(fresh * PI) * .05)); });
    const n = G.lit.filter(Boolean).length, d = G.stage === 'trail' || G.stage === 'escape' ? 0 : G.sign ? 0 : 1 - n * .1; yard.to = G.sign ? 1 : .62 + n * .05; G.dusk = lerp(G.dusk, d, smooth(dt, 2.6));   // the yard gets a little darker while the power is off, so the lamps show
    if (was.hemi) { was.hemi.intensity = lerp(.74, .66, G.dusk); was.hemi.color.copy(was.sky).lerp(tint.set('#9fa4ff'), G.dusk); } sun.intensity = lerp(.52, .4, G.dusk); S.dome.material.color.setRGB(lerp(1, .5, G.dusk), lerp(1, .48, G.dusk), lerp(1, .85, G.dusk));
  };
  const WHITE = new T.Color('#ffffff'), OFF = new T.Color('#3a2a4a'), HOT = new T.Color('#ff4a3d');
  const swingGate = (shut, s) => { G.gate = { ...G.gate, from: G.gate.shut ? 0 : 1, shut, t: 0, s, hit: false }; if (!shut) { tone(240, .5, 'triangle', .07, 0, 420); clunk(1.3); } else tone(420, s, 'triangle', .06, 0, 220); };

  // ---------- Marr. "to" is the pose he is heading for, "now" is where he is
  const REST = { run: 0, tip: 0, open: .12, nod: 0, yaw: 0, roll: 0, lean: 0, sway: 0, squash: 1, wave: .15, sit: 0, up: 0 };
  const turn = (to, k) => { const M = G.M; let d = (to - M.face) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; M.face += d * Math.min(1, k); return Math.abs(d); };
  const facing = p => Math.atan2(p.x - G.M.x, p.z - G.M.z), toCam = () => Math.atan2(G.view.x - G.M.x, G.view.z - G.M.z);
  const mood = (s, more) => { Object.assign(G.M, { s, t: 0, did: 0 }, more); };
  const pose = dt => {
    const M = G.M, n = M.now, to = M.to; for (const k in n) n[k] = lerp(n[k], to[k], smooth(dt, k === 'open' ? 26 : k === 'squash' ? 20 : 13));
    const gait = Math.max(n.run, n.tip); M.beat += dt * lerp(8.5, calm ? 11 : 15.5, n.run) * (gait > .1 ? 1 : 0); const b = M.beat, foot = Math.floor(b / PI);
    if (foot !== M.foot) { M.foot = foot; if (n.run > .5) { tone(foot % 2 ? 92 : 78, .09, 'sine', .17, 0, 42); puff(M.x, M.z, 2, .7); } else if (n.tip > .5) tone(foot % 2 ? 640 : 560, .035, 'triangle', .035); }
    const q = clamp(n.squash, .5, 1.4), w = SIZE / Math.sqrt(q), bob = calm ? 0 : Math.abs(Math.sin(b)) * (.3 * n.run + .16 * n.tip), breathe = calm ? 0 : Math.sin(G.t * 3.1) * .012;
    R.root.position.set(O.x + M.x, (M.y + bob - n.sit * .5) * SIZE, O.z + M.z); R.root.rotation.set(0, M.face, 0); R.root.scale.set(w * (1 - breathe), SIZE * q * (1 + breathe), w * (1 - breathe)); R.root.visible = true;
    R.body.rotation.set(n.lean + n.run * .15 + n.tip * .1, Math.sin(b) * .12 * n.run, Math.sin(b) * (.13 * n.run + .1 * n.tip) + n.sway); R.head.rotation.set(n.nod - n.open * .17 - n.lean * .35, n.yaw, n.roll); R.jaw.rotation.x = -n.open * .6;
    R.tail.rotation.y = (calm ? 0 : Math.sin(b * .5 + G.t * 2.4)) * lerp(.2, .5, n.run); R.tail.rotation.x = n.sit * .35;
    R.legs.forEach((g, i) => { const s = Math.sin(b + i * PI); g.rotation.x = s * .95 * n.run + s * .5 * n.tip - n.sit * 1.35; g.position.y = .62 + Math.max(0, s) * .3 * n.tip; }); R.arms.forEach((g, i) => { g.rotation.x = -.25 - n.up * .9 - Math.sin(G.t * 24 + i * PI) * .5 * n.wave * (calm ? .3 : 1) - Math.sin(b + i * PI) * .35 * n.run; g.rotation.y = (i ? -1 : 1) * n.up * .4; });
  };
  const pen = p => p.z > GATE + .6;
  // Walking away from a duck never counts as stepping on it, so he can always get out from between them
  const toward = (d, a, b) => (d.x - a.x) * (b.x - a.x) + (d.z - a.z) * (b.z - a.z) > 0;
  const clear = (a, b, r = STEP + .15) => !G.ducks.some(d => { if (!d.on || far2(a, d) < r && !toward(d, a, b)) return false; const dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz, k = l ? clamp(((d.x - a.x) * dx + (d.z - a.z) * dz) / l) : 0; return Math.hypot(a.x + dx * k - d.x, a.z + dz * k - d.z) < r; });
  const walk = (p, v, dt, stop = 0) => { const M = G.M, d = far2(M, p) - stop; if (d <= .02) return true; turn(facing(p), dt * 12); const s = Math.min(d, v * dt), a = facing(p); M.x += Math.sin(a) * s; M.z += Math.cos(a) * s; return d - s <= .02; };
  // The way to a snack: straight there, or through the gate when it is inside the pen
  const wayTo = (p, M = G.M) => pen(p) && !pen(M) ? [...(Math.abs(M.x) > 1.5 && M.z > GATE - 3 ? [{ x: clamp(M.x, -3, 3) * .5, z: GATE - 2.6 }] : []), { x: 0, z: GATE - .6 }, { x: clamp(p.x, -1.2, 1.2), z: GATE + 2.6 }, p] : [p];
  // Somewhere clear of ducks to back off to, away from whatever scared him and toward the start
  const backOff = (from, dist) => {
    const M = G.M, a0 = from ? Math.atan2(M.x - from.x, M.z - from.z - 1.5) : PI; for (const d of [dist, dist * .7, dist * .45]) for (const da of [0, .4, -.4, .8, -.8, 1.25, -1.25, 1.8, -1.8]) { const p = { x: M.x + Math.sin(a0 + da) * d, z: M.z + Math.cos(a0 + da) * d }; if (Math.abs(p.x) < WIDE - .6 && p.z > -1 && p.z < GATE - 2 && clear(M, p, STEP + .25)) return p; } return { x: clamp(M.x + Math.sin(a0) * 2.2, -WIDE, WIDE), z: clamp(M.z + Math.cos(a0) * 2.2, -1, GATE - 2) };
  };

  // ---------- part 1: the snacks
  // The best next spot from here: a search over the grass for the fewest snacks that miss every duck
  // A spot you can really tap: on the picture, and not behind Marr, the bag or the instructions
  const tappable = b => { const q = toScreen(b.x, 0, b.z), e = { clientX: q.x, clientY: q.y }; return within(e, gl, -10) && !inBag(e) && !within(e, goalBox) && !spotAt(e).on; };
  const route = from => (G.M && G.t > 1.5 && search(from, tappable)) || search(from, () => true);
  const search = (from, ok) => {
    const pts = [{ x: from.x, z: from.z, d: 0 }]; for (let z = 0; z <= GATE - 1.5; z += 1.5) for (let x = -6; x <= 6; x += 1.5) pts.push({ x, z }); const goalAt = { x: 0, z: GATE + 3.4 }; pts.push(goalAt);
    let edge = [pts[0]]; while (edge.length && !goalAt.via) { const next = []; edge.forEach(a => pts.forEach(b => { if (b.d !== undefined) return; const l = far2(a, b === goalAt ? DOOR : b); if (b !== goalAt && l < CLOSE + 1 || l > RING - .7 || a === pts[0] && !ok(b) || (b === goalAt ? Math.abs(a.x) > 3 || !clear(a, { x: 0, z: GATE - .6 }) : !clear(a, b, STEP + .35))) return; b.d = a.d + 1; b.via = a; next.push(b); })); edge = next.sort((p, q) => Math.abs(p.x) - Math.abs(q.x)); }
    if (!goalAt.via) return null; const way = []; for (let p = goalAt; p.via; p = p.via) way.unshift({ x: p.x, z: p.z }); return way;
  };
  // A tap anywhere becomes a spot a snack can lie on: the yard, or well inside the pen
  const tidy = p => { let { x, z } = p; if (z > GATE - .8 && Math.abs(x) < HALF + 1) return { x: clamp(x, -HALF + 1.4, HALF - 1.4), z: clamp(z, GATE + 3.4, BACK - 1.6) }; return { x: clamp(x, -WIDE, WIDE), z: clamp(z, -1.5, GATE - 1.8) }; };
  // Two ducks' width from any duck, so a snack never disappears inside one
  const offDuck = p => { const d = pen(p) ? null : G.ducks.find(d => d.on && far2(d, p) < 2); if (!d) return p; const a = Math.atan2(p.x - d.x || .01, p.z - d.z || .01); return { x: clamp(d.x + Math.sin(a) * 2, -WIDE, WIDE), z: clamp(d.z + Math.cos(a) * 2, -1.5, GATE - 1.8) }; };
  // How far away a snack smells from a spot. One in the pen smells through the open gate, so the gate is what counts
  const whiff = (from, q) => far2(from, pen(q) && !pen(from) ? DOOR : q), smells = q => q.s === 'rest' && whiff(G.M, q) <= RING;
  // Every snack he will get to by himself: the ones he smells now, and the ones he will smell from those
  const linked = () => { const rest = G.food.filter(q => q.s === 'rest'), set = new Set(rest.filter(smells)); for (const a of set) for (const b of rest) if (whiff(a, b) <= RING) set.add(b); return set; };
  const bag = () => { const n = el.querySelector('.bag'); if (!n) return; n.setAttribute('aria-label', `${G.hand} snack${G.hand === 1 ? '' : 's'} left`); [...n.children].forEach((c, i) => { c.className = i < G.hand ? 'on' : ''; if (i < G.hand) c.dataset.k = (G.kind + G.hand - 1 - i) % 3; }); };
  const lose = (q, how) => { if (q.s === 'gone') return; q.s = how; q.t = 0; };
  const toss = p => {
    if (G.stage !== 'trail' || G.M.s === 'home') return; if (!G.hand) { tone(150, .09, 'triangle', .1, 0, 90); nope(); G.refill = Math.min(G.refill, .9); goal(L.empty); return; }
    const M = G.M, still = ['idle', 'look', 'wander'].includes(M.s), on = p.on || far2(p, M) < CLOSE && !pen(tidy(p)); let to = p.on ? { x: M.x, z: M.z } : offDuck(tidy(p));
    if (on && !still) { const a = p.on ? M.face : Math.atan2(to.x - M.x, to.z - M.z); to = offDuck(tidy({ x: M.x + Math.sin(a) * 3, z: M.z + Math.cos(a) * 3 })); }   // he is busy, so it rolls off beside him
    G.hand--; if (!G.hand) G.refill = 1.1; G.used = true; G.quiet = 0; const k = G.kind; G.kind = (k + 1) % 3; bag();
    const f = G.view, from = { x: f.x - Math.sin(f.az) * 17 + rnd(-1, 1), y: f.y - 17, z: f.z - Math.cos(f.az) * 17 }, o = new T.Mesh(S.food[k], S.paint); o.castShadow = true; S.root.add(o);
    const live = G.food.filter(q => q.s === 'rest' && q !== M.want); if (live.length > 5) lose(live[0], 'poof');
    G.food.push({ o, k, x: to.x, z: to.z, y: 0, from: calm ? { x: to.x, y: 2.4, z: to.z } : from, s: 'fly', t: 0, fly: calm ? .28 : .5, up: 0, hop: 0, sq: 0, spin: rnd(-5, 5), ry: rnd(0, 6), bonk: on && still, size: 1, lone: 0 }); if (!on) G.trace = { ...to, till: G.t + .5 }; tone(480, .22, 'sine', .08, 0, 980);
  };
  const land = q => {
    if (!q.hop) puff(q.x, q.z, 5, 1.7, .15); q.sq = 1; const M = G.M;
    if (q.hop === 0) { q.hop = 1; q.up = calm ? 0 : 7.5; tone(250, .1, 'triangle', .17, 0, 120); tone(90, .09, 'sine', .16, 0, 50); if (q.bonk || far2(q, M) < CLOSE - .3) { if (['idle', 'look', 'wander', 'notice'].includes(M.s) && !pen(q)) { startle(q); return; } } else if (!smells(q) && G.stage === 'trail') { if (linked().has(q)) { goal(L.trail); tone(520, .1, 'triangle', .09, .06, 780); } else { goal(L.far); tone(440, .12, 'sine', .08, .12, 330); } } }
    else { q.hop++; q.up = q.hop === 2 && !calm ? 3.4 : 0; tone(230, .06, 'triangle', .09 / q.hop, 0, 130); }
  };
  const eatStuff = dt => {
    for (const q of G.food) {
      q.t += dt; q.sq = Math.max(0, q.sq - dt * 6); const o = q.o;
      if (q.s === 'fly') { const k = clamp(q.t / q.fly); q.px = lerp(q.from.x, q.x, k); q.pz = lerp(q.from.z, q.z, k); q.y = lerp(q.from.y, 0, k * k) + (calm ? 0 : Math.sin(k * PI) * 3.4); if (k >= 1) { q.s = 'rest'; q.t = 0; q.y = 0; q.px = q.x; q.pz = q.z; land(q); } }
      else if (q.s === 'rest' && (q.up || q.y > 0)) { q.y += q.up * dt; q.up -= 42 * dt; if (q.y <= 0) { q.y = 0; land(q); } }
      else if (q.s === 'poof') { q.size = Math.max(0, 1 - q.t * 4); if (q.t > .26) q.s = 'gone'; }
      const air = q.s === 'fly' ? 1 - q.t / q.fly : 0, s = q.sq * (calm ? 0 : .35), z = q.size * 1.12; o.visible = q.s !== 'gone' && q.size > .01; o.position.set(q.px, q.y + .06, q.pz); o.rotation.set(air * q.spin, q.ry, air * q.spin * .6); o.scale.set(z * (1 + s), z * (1 - s), z * (1 + s));
      if (q.s === 'gone') S.root.remove(o);
    } if (G.food.some(q => q.s === 'gone')) G.food = G.food.filter(q => q.s !== 'gone');
    // question marks over the ones he cannot smell yet
    const near = G.stage === 'trail' ? linked() : null; G.food.forEach(q => { q.lone = near && q.s === 'rest' && !near.has(q) ? q.lone + dt : 0; }); const lost = G.food.filter(q => q.lone > .5); S.huh.forEach((h, i) => { const q = lost[i]; h.visible = !!q; if (q) { const s = 1.9 * Math.min(1, (q.lone - .5) * 6); h.position.set(q.x, 1.3 + (calm ? 0 : Math.sin(G.t * 4 + i) * .15), q.z); h.scale.set(s, s, 1); } });
    if (!G.hand && G.stage === 'trail' && (G.refill -= dt) <= 0) { G.hand = HAND; bag(); [0, .06, .12, .18, .24].forEach((at, i) => tone(500 + i * 90, .07, 'triangle', .08, at)); }
  };
  const wow = s => { G.wow = s; };
  const startle = q => { goal(L.close); q.y = Math.max(q.y, SIZE * 3); q.up = calm ? 0 : 5; if (calm) q.y = 0; spook(q, 3.6); tone(420, .22, 'sawtooth', .07, 0, 1100); roar(.12, .3); };
  const spook = (from, dist) => { const M = G.M; mood('jump', { to: { ...REST, open: 1, up: 1, squash: 1.22, wave: 1 }, vy: calm ? 0 : 6.6, back: backOff(from, dist), want: null }); wow(.9); G.shake = Math.max(G.shake, .5); };
  const squeak = d => {
    d.sq = 1; [[1500, .08, 0, 2300], [2300, .2, .08, 1050]].forEach(([f, s, at, to]) => tone(f, s, 'square', .075, at, to)); goal(L.duck); if (!G.said.duck) { G.said.duck = 1; say(TALK.duck); }
    const w = G.M.want; if (w && w.s === 'rest') { lose(w, 'poof'); puff(w.x, w.z, 6); } puff(d.x, d.z, 7, 1.3); spook(d, 5); G.squeaks++;
  };
  const praise = () => { goal(linked().size ? L.trail : far2(G.M, DOOR) < RING - 1 && clear(G.M, { x: 0, z: GATE - .6 }) ? L.near : L.good[G.ate % 3]); G.ate++; };
  const chomp = (q, last) => { const M = G.M, a = M.face, d = MOUTH + .1; crunch(); burst(M.x + Math.sin(a) * d, 1.3, M.z + Math.cos(a) * d, CRUMB[q.k], last ? 16 : 9, last ? 7 : 5); G.shake = Math.max(G.shake, .3); q.size = last ? 0 : q.size - .28; if (last) q.s = 'gone'; };
  // One meal, from the first bite to the happy wiggle. The same every time, so it is shared by the trail and the ending
  const meal = (q, t, dt) => {
    const M = G.M, hold = t < .16 ? 0 : t < .27 ? 1 : 2; M.to = { ...REST, lean: .62, nod: .5 };
    if (t < .16) { M.to.open = 1.25; M.to.squash = 1.08; } else if (t < .3) { M.to.open = 0; M.to.squash = .84; } else if (t < .5) { M.to.open = .8; } else if (t < .64) { M.to.open = 0; M.to.squash = .88; } else if (t < .86) M.to.open = .95; else if (t < 1) { M.to.open = 0; M.to.squash = .82; }
    else { M.to = { ...REST, open: Math.sin(t * 26) > 0 ? .3 : 0, sway: calm ? 0 : Math.sin(t * 17) * .2, wave: .8, up: .5, squash: 1 + (calm ? 0 : Math.sin(t * 17) * .05) }; turn(toCam(), dt * 7); if (far2(M, q) > .8 && !G.treat) { const a = facing(q); M.x += Math.sin(a) * dt * 4.5; M.z += Math.cos(a) * dt * 4.5; } }   // and he skips onto the spot where it was
    [[.16, 0], [.52, 0], [.88, 1]].forEach(([at, last], i) => { if (t >= at && M.did === i) { M.did++; chomp(q, last); if (last) [392, 494, 587].forEach((f, k) => tone(f, .12, 'triangle', .1, .16 + k * .09)); } });
    if (hold === 1) M.now.open = 0;   // the jaws snap: no easing on the first bite
  };
  const trail = dt => {
    const M = G.M, near = G.food.filter(smells).filter(q => q.t > .12).sort((a, b) => far2(a, M) - far2(b, M))[0], up = G.food.find(q => q.s === 'fly'), look = p => { const d = facing(p) - M.face; M.to.yaw = clamp(Math.atan2(Math.sin(d), Math.cos(d)), -.75, .75); };
    M.t += dt * (M.s === 'eat' && G.ate && !pen(M) ? 1.5 : 1);   // the first meal is a show, the ones after it are quicker
    const seen = () => { if (!near) return false; mood('notice', { want: near, to: { ...REST, squash: .8, open: .25, lean: -.1, up: .3 } }); tone(330, .09, 'sine', .11, 0, 560); tone(560, .1, 'sine', .1, .1, 700); return true; };
    if (M.s === 'idle' || M.s === 'look') {
      if (seen()) return; M.bored += dt; G.quiet += dt; M.to = { ...REST }; const lost = G.food.filter(q => q.s === 'rest').sort((a, b) => far2(a, M) - far2(b, M))[0], k = M.t % 6.6;
      if (up) { turn(facing(up), dt * 5); look(up); M.to.nod = -.25; M.to.open = .5; }
      else if (lost) { turn(facing(lost), dt * 5); M.to.roll = Math.sin(M.t * 1.3) > 0 ? .34 : -.34; M.to.nod = -.05; M.to.open = .2; }
      else if (k < 1.5) { turn(toCam(), dt * 5); M.to.nod = -.32 + (calm ? 0 : Math.sin(M.t * 22) * .07); M.to.yaw = Math.sin(M.t * 2.6) * .4; if (Math.floor(k * 3.4) !== M.did) { M.did = Math.floor(k * 3.4); if (G.used) tone(1500, .05, 'sine', .016, 0, 1900); } }   // sniff, sniff
      else if (k < 3) { turn(toCam(), dt * 6); M.to.roll = .16; }                                                                        // looks at you
      else if (k < 4.6) { turn(toCam() + .9, dt * 4); M.to.yaw = -.5; }
      else { turn(toCam(), dt * 5); const st = Math.floor((k - 4.6) / .5); M.to.squash = (k * 2) % 1 < .4 && !calm ? .88 : 1.04; M.to.wave = .9; M.to.open = .4; if (st !== M.did) { M.did = st; if (G.used) tone(76, .1, 'sine', .15, 0, 42); } }   // stomps: well? where is it?
      if (M.bored > M.patience && !M.strolled && M.z > 1.2 && far2(M, DOOR) > RING && !G.food.some(q => q.s === 'fly')) { const p = backOff({ x: M.x, z: M.z + 4 }, 1.8); mood('wander', { back: p, strolled: true });   // once per meal, not far, and never from the gate, so a slow player always gets there
        if (G.ate) goal(L.bored); tone(300, .3, 'triangle', .06, 0, 200); }
    } else if (M.s === 'notice') {
      if (!M.want || M.want.s !== 'rest') { mood('idle'); return; } turn(facing(M.want), dt * 14); if (M.t > (calm ? .45 : .34)) { mood('run', { way: wayTo(M.want), v: 0, brushed: [] }); puff(M.x, M.z, 6, 1.1); tone(140, .16, 'sine', .15, 0, 300); }
    } else if (M.s === 'run') {
      if (!M.want || M.want.s !== 'rest') { mood('idle', { bored: 0 }); return; }
      M.to = { ...REST, run: 1, open: .35 + (calm ? 0 : Math.sin(M.t * 9) * .15), wave: .5 }; M.v = lerp(M.v, calm ? 6 : 9.6, smooth(dt, 7)); const last = M.way.length === 1, d = far2(M, M.way[0]);
      if (walk(M.way[0], last && d < MOUTH + 1.6 ? Math.max(3, M.v * .6) : M.v, dt, last ? MOUTH : .1)) { if (last) { mood('eat'); return; } M.way.shift(); }
      const duck = !pen(M) && G.ducks.find(d => d.on && far2(d, M) < STEP && toward(d, M, M.way[0])); if (duck) { squeak(duck); return; }
      if (!pen(M)) G.ducks.forEach(d => { if (d.on && far2(d, M) < 2 && !M.brushed.includes(d)) { M.brushed.push(d); d.sq = Math.max(d.sq, .5); tone(1900, .05, 'square', .025, 0, 2300); } });   // a close shave
      if (pen(M) && !G.gate.shut && M.z > GATE + 1.9) { swingGate(true, .42); goal(L.inside); }
      if (M.t > 9) { M.x = M.want.x; M.z = M.want.z - 1; mood('eat'); }   // a safety net: he always gets there
    } else if (M.s === 'eat') {
      if (M.t < .1 && M.want) turn(facing(M.want), dt * 16); meal(M.want, M.t, dt); const under = M.t > 1 && !pen(M) && G.ducks.find(d => d.on && far2(d, M) < STEP - .15 && toward(d, M, M.want)); if (under) { squeak(under); return; }
      if (G.ate === 2 && M.did === 3 && M.t > 1.08) { M.did = 4; M.now.open = 1.1; M.now.squash = .8; const a = M.face; tone(165, .3, 'sawtooth', .07, 0, 92); tone(82, .26, 'square', .05, .03, 60); burst(M.x + Math.sin(a) * 1.6, 2.6, M.z + Math.cos(a) * 1.6, CRUMB[M.want.k], 7, 4); }   // excuse him
      if (M.t > 1.42) { M.want = null; if (pen(M)) { mood('home'); caught(); } else { praise(); mood('idle', { bored: 0, patience: 3.6, strolled: false }); M.t = 1.5; } }
    } else if (M.s === 'wander') {
      if (seen()) return; M.to = { ...REST, tip: 1, nod: .22, sway: Math.sin(M.t * 4) * .05 }; if (walk(M.back, calm ? 2 : 2.7, dt) || M.t > 4) mood('idle', { bored: 0, patience: 6 });
    } else if (M.s === 'jump') {
      M.vy -= 26 * dt; M.y = Math.max(0, M.y + M.vy * dt); if (M.t > .2 && !M.y) { if (!M.did) { M.did = 1; M.now.squash = .72; puff(M.x, M.z, 6); tone(80, .12, 'sine', .2, 0, 40); } if (M.t > (calm ? .5 : .62)) mood('flee'); }
    } else if (M.s === 'flee') {
      M.to = { ...REST, run: 1.15, open: .7, up: 1, wave: 1 }; if (walk(M.back, calm ? 6 : 10.5, dt) || M.t > 2) mood('idle', { bored: 0, patience: 4.5 });
    }
  };
  const caught = () => {
    if (G.stage !== 'trail') return; G.stage = 'caught'; G.pace = .4; G.food.forEach(q => q.s !== 'gone' && lose(q, 'poof')); say(G.outs ? TALK.back : TALK.inside); mood('pen'); G.slip = 0; S.ring.visible = S.spot.visible = S.dots.visible = S.ghost.visible = false; el.querySelector('.bag').hidden = true;
    after(calm ? .3 : .7, () => { G.stage = G.pumped >= PUMPS ? 'breakers' : 'pump'; G.pace = .6; showBoard(true); goal(G.pumped >= PUMPS ? L.again : G.keys ? L.pumpKeys : L.pump); if (G.pumped >= PUMPS) after(1.4, () => { if (G.stage === 'breakers') goal(nextLine()); }); });
  };

  // ---------- part 2: the pump and the breakers
  const nextLine = () => L.next(COLORS[G.next], COLORS[G.next - 1]), Cap = c => c[0].toUpperCase() + c.slice(1);
  const showBoard = v => { const b = boardOf(); b.inert = !v; b.classList.toggle('up', v); if (v) { b.hidden = false; void b.offsetWidth; b.classList.add('up'); tone(120, .35, 'triangle', .09, 0, 260); after(.3, () => clunk(1.1)); measure(); if (G.keys) after(.05, () => { const t = G.pumped >= PUMPS ? b.querySelector('.brk:not(.on)') : b.querySelector('.pump'); t?.focus({ preventScroll: true }); }); } else { if (b.contains(document.activeElement)) el.focus({ preventScroll: true }); tone(260, .3, 'triangle', .07, 0, 110); } };
  const jolt = b => { if (calm) return; b.classList.remove('jolt'); void b.offsetWidth; b.classList.add('jolt'); };
  const paint = () => {
    const b = boardOf(); if (!b) return; const live = G.pumped >= PUMPS; b.classList.toggle('live', live); const pump = b.querySelector('.pump'); pump.style.setProperty('--fill', G.pumped / PUMPS); pump.setAttribute('aria-label', live ? 'Pump, full' : `Pump handle, ${G.pumped} of ${PUMPS} pumps`); pump.classList.toggle('full', live);
    b.querySelectorAll('.brk').forEach(k => { const i = +k.dataset.i, on = G.lit[i]; k.classList.toggle('on', on); k.setAttribute('aria-label', `${Cap(COLORS[i])} breaker, ${on ? 'on' : 'off'}`); k.classList.toggle('hint', live && !on && i === G.next && (G.idle > 6 || G.miss > 0)); });
    b.querySelectorAll('.arc i').forEach((k, i) => k.classList.toggle('on', G.lit[i]));
  };
  const pumpIt = () => {
    if (G.stage !== 'pump' && G.stage !== 'breakers') return; const k = el.querySelector('.pump'); if (G.t - G.pushed < .1) return; G.pushed = G.t; k.classList.remove('down'); void k.offsetWidth; k.classList.add('down'); after(.17, () => k.classList.remove('down')); jolt(boardOf());
    if (G.pumped >= PUMPS) { tone(120, .1, 'triangle', .1, 0, 80); return; } G.pumped++; G.idle = 0; clunk(1 + G.pumped * .08); tone(150 + G.pumped * 60, .22, 'triangle', .12, .05, 260 + G.pumped * 90);
    if (G.pumped < PUMPS) goal(L.pumping(PUMPS - G.pumped)); else { G.stage = 'breakers'; goal(L.flip); say(TALK.pumped); [0, .08, .16].forEach((at, i) => tone(330 * (1 + i * .25), .2, 'triangle', .13, .2 + at)); if (G.keys) after(.1, () => el.querySelector('.brk:not(.on)')?.focus({ preventScroll: true })); } paint();
  };
  const flip = i => {
    if (G.stage !== 'breakers' && G.stage !== 'pump' || G.lit[i] || G.sprung[i] > G.t) return; const k = el.querySelector(`.brk[data-i="${i}"]`); jolt(boardOf());
    if (G.stage === 'pump') { tone(110, .1, 'square', .07, 0, 80); goal(L.dead); k.classList.add('try'); G.sprung[i] = G.t + .2; after(.12, () => k.classList.remove('try')); const p = el.querySelector('.pump'); p.classList.remove('look'); void p.offsetWidth; p.classList.add('look'); return; }
    G.idle = 0; clunk();
    if (i !== G.next) {
      G.sprung[i] = G.t + .55; k.classList.add('try', 'bad'); tone(62, .34, 'sawtooth', .12, .04, 48); tone(1900, .05, 'square', .04, .05, 700); fx.bad(); after(.3, () => { k.classList.remove('try'); clunk(.7); }); after(.6, () => k.classList.remove('bad')); goal(L.wrong(COLORS[G.next], COLORS[G.next - 1])); G.wrongs++; G.miss++; if (G.wrongs === 2) say(TALK.wrong);
      if (G.stage === 'breakers' && G.M.s === 'pen') { G.leap = .1; G.hold = 0; } paint(); return;
    }
    G.miss = 0; G.lit[i] = true; G.litAt[i] = G.t; G.next++; tone(NOTES[i], .5, 'triangle', .17, .05); tone(NOTES[i] * 1.5, .4, 'sine', .07, .09); G.hold = .5; G.gaze = i; const left = 6 - G.next; paint();
    if (left) goal(L.on(Cap(COLORS[i]), left)); else finish();
    if (G.keys && left) { const all = [...el.querySelectorAll('.brk')], at = all.indexOf(k), n = all.slice(at + 1).concat(all.slice(0, at)).find(x => !x.classList.contains('on')); n?.focus({ preventScroll: true }); }
  };
  const along = p => { const seg = SNEAK.slice(1).map(([x, z], i) => Math.hypot(x - SNEAK[i][0], z - SNEAK[i][1])), all = seg.reduce((a, b) => a + b); let d = clamp(p) * all, i = 0; while (i < seg.length - 1 && d > seg[i]) d -= seg[i++]; const k = d / seg[i], a = SNEAK[i], b = SNEAK[i + 1]; return { x: lerp(a[0], b[0], k), z: lerp(a[1], b[1], k) }; };
  // Marr behind the fence with no power: a few tiptoe steps toward the gap, a look around, a few more
  const sneak = dt => {
    const M = G.M; M.t += dt; const seconds = SLIP * (1 + G.outs * .35); G.idle += dt; if (G.stage === 'breakers' && G.idle > 6 && !G.hinted) { G.hinted = true; goal(nextLine()); paint(); } if (G.idle < 1) G.hinted = false;
    // he keeps pace with the player: quicker when he is behind, slower when he is ahead, and slowest of all at the gap itself
    const lead = G.slip - G.next / 6 * .8, rate = (G.stage === 'pump' ? .25 : clamp(1.35 - lead * 2.4, .25, 1.9) * (G.slip > .75 ? .6 : 1)) / seconds, step = G.t % 2.1, move = step < 1.3 && G.hold <= 0; G.hold -= dt; let to = { ...REST }; const top = relaxed() ? .84 : 1;
    if (G.leap > 0) { const s = Math.min(G.leap, dt * .42); G.leap -= s; G.slip += s; to = { ...REST, run: .8, open: .6, up: 1, wave: 1 }; if (!G.hop) { G.hop = true; giggle(3); } } else { G.hop = false; if (move) G.slip += rate * dt * 2.1 / 1.3; }
    G.slip = clamp(G.slip, 0, top); const p = along(G.slip), d = far2(M, p);
    if (d > .03) { const a = facing(p), v = Math.min(d, dt * Math.max(2, d * 7)); M.x += Math.sin(a) * v; M.z += Math.cos(a) * v; if (G.hold <= 0) turn(a, dt * 7); if (G.leap <= 0) to.tip = d > .06 || move ? 1 : 0; }
    if (G.hold > 0) { const q = S.bulbs.filter(b => b.run === G.gaze)[1]; const c = toCam(), w = facing(q) - c, d = Math.atan2(Math.sin(w), Math.cos(w)), k = clamp(d, -1.05, 1.05); turn(c + k, dt * 9); to.yaw = clamp(d - k, -.4, .4); to.open = .75; to.nod = -.3; to.up = .5; to.tip = 0; }   // ooh, lights
    else if (!move && G.leap <= 0) { turn(toCam(), dt * 8); to.roll = Math.sin(G.t * .9) > 0 ? .2 : -.2; to.tip = 0; to.open = .06; to.nod = .06; }          // who, me?
    else if (to.tip) { to.nod = .12; to.up = .7; to.squash = .93; }
    if (G.hold <= 0 && G.leap <= 0 && G.slip > .72) { to.lean = lerp(.16, .46, clamp((G.slip - .72) / .28)); to.up = 1; if (!move) to.yaw = Math.sin(G.t * 5) * (calm ? .25 : .5); turn(toCam() + .25, dt * 6); }   // leaning out: left, right, is anybody looking?
    if (G.slip >= top && relaxed()) { to.tip = 0; turn(toCam(), dt * 6); }
    if (G.slip > .78 && G.stage === 'breakers' && !relaxed() && G.t - G.warned > 5) { G.warned = G.t; goal(L.hurry); if (!G.said.hurry) { G.said.hurry = 1; say(TALK.hurry); } [0, .2].forEach(at => tone(96, .14, 'sine', .3, at, 48)); }
    M.to = to; if (G.slip >= 1 && !relaxed()) escape();
  };
  const giggle = n => { for (let i = 0; i < n; i++) tone(740 + (i % 2) * 120, .09, 'triangle', .11, i * .13, 980 + (i % 2) * 90); };
  const CHEEK = .95;   // seconds he spends giggling at you before he runs
  const escape = () => {
    const M = G.M; G.stage = 'escape'; G.outs++; showBoard(false); goal(L.out); say(TALK.out); giggle(6); G.pace = 2.4; G.cheek = 0; const s = any([-1, 1]), end = { x: s * 2.2, z: 7.6 };
    G.ducks.forEach((d, i) => { d.on = i === 0; if (!i) { d.hide = true; } }); after(.7, () => { const d = G.ducks[0]; d.x = s * 1.1; d.z = 13.6; d.hide = false; d.size = 0; }); after(.5, () => swingGate(false, .6));
    mood('out', { way: [{ x: 2.6, z: BACK + 1.4 }, { x: -6.6, z: BACK + 1.6 }, { x: -7, z: GATE - 2 }, end], v: 0, to: { ...REST, run: 1.1, open: .8, up: 1, wave: 1 } }); after(.25, () => { if (G.stage === 'escape') roar(0, .35); }); oops();
  };
  const outside = dt => {
    const M = G.M; M.t += dt;
    if (M.way.length === 3 && (G.cheek += dt) < CHEEK) { turn(toCam(), dt * 14); const w = Math.sin(G.cheek * 24); M.v = 0; M.to = { ...REST, open: w > 0 ? .55 : .15, up: 1.2, wave: 1, squash: 1 + (calm ? 0 : w * .07), sway: calm ? 0 : Math.sin(G.cheek * 12) * .12, roll: .15 }; return; }
    if (M.way.length < 3) G.pace = Math.min(G.pace, 2.2); M.v = lerp(M.v, calm ? 9 : 15, smooth(dt, 5)); M.to = { ...REST, run: 1.1, open: .8, up: 1, wave: 1 };
    if (walk(M.way[0], M.v, dt, .15)) { M.way.shift(); if (!M.way.length) { G.stage = 'trail'; G.hand = HAND; G.refill = 0; G.slip = 0; G.leap = G.hold = 0; G.quiet = 0; bag(); el.querySelector('.bag').hidden = false; S.ring.visible = true; mood('idle', { bored: 0, patience: 7 }); } }
  };

  // ---------- the ending: up goes the fence, clunk goes the gate, and Marr has feelings about it
  const finish = () => {
    G.stage = 'ending'; G.et = 0; G.pace = 1; showBoard(false); goal(L.six); const M = G.M, n = S.pickets.length; S.pickets.forEach((p, i) => { p.at = .2 + i / n * .95; }); for (let i = 0; i < 9; i++) tone(523 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12, 16][i] / 12), .22, 'triangle', .12, .25 + i * .115);
    mood('shut', { from: { x: M.x, z: M.z }, to: { ...REST, open: .7, up: .6 } }); G.leap = 0;
  };
  const ending = dt => {
    const M = G.M, was0 = G.et, t = G.et += dt, at = s => was0 < s && t >= s; M.t = t; if (t > .3) G.bar = Math.min(1, G.bar + dt / .5);
    if (t < .45) { turn(facing({ x: 0, z: GATE }), dt * 9); M.to = { ...REST, open: .8, up: .7, nod: -.2 }; }
    else if (t < 1.15) { M.to = { ...REST, run: 1, open: .4 }; walk({ x: 0, z: GATE + 2.7 }, calm ? 9 : 12, dt); }
    else if (t < 1.65) { turn(PI, dt * 14); M.to = { ...REST, up: 1.3, lean: .18, open: .3, wave: 1 }; G.gate.rattle = calm ? 0 : Math.sin(t * 60) * .05; if (at(1.24) || at(1.4) || at(1.55)) { tone(170, .07, 'square', .09, 0, 90); tone(85, .09, 'sine', .2, 0, 45); } }
    else if (t < 2.75) { G.gate.rattle = 0; turn(toCam(), dt * 13); const r = t > 1.95 && t < 2.6; M.to = { ...REST, open: r ? 1.15 : .1, squash: r ? 1.1 : t < 1.95 ? .86 : 1, wave: r ? 1 : 0, up: r ? .8 : .2, nod: r ? -.12 : .1 }; }
    else { turn(toCam(), dt * 8); M.to = { ...REST, sit: 1, nod: t < 3 ? .42 : .2, open: 0, wave: 0, squash: t < 2.95 ? .86 : 1 }; if (t > 3.3) { M.to.nod = .32; M.to.open = t < 3.42 || (t > 3.62 && t < 3.74) ? .8 : 0; } }
    if (at(1.15)) { G.sign = true; goal(L.done); say(TALK.done); clunk(.75); fx.thump(); fx.good(); G.shake = .9; G.gate.jolt = calm ? 0 : .7; for (let i = 0; i < 3; i++) burst(rnd(-3, 3), 7.5, GATE + .5, Object.values(HUE).slice(0, 6), 12, 8); }
    if (at(1.75)) roar(0, .55); if (at(2.65)) say(verdict()); if (at(2.8)) { tone(240, .35, 'triangle', .1, 0, 150); puff(M.x, M.z, 5); }
    if (at(2.9)) { const a = toCam(), o = new T.Mesh(S.food[0], S.paint); o.castShadow = true; S.root.add(o); G.treat = { o, k: 0, x: M.x + Math.sin(a) * 2.3, z: M.z + Math.cos(a) * 2.3 }; tone(480, .22, 'sine', .08, 0, 980); }
    const q = G.treat; if (q) { const k = clamp((t - 2.9) / .32), a = M.face, up = t > 3.24 ? 2.1 : lerp(8, 1.6, k * k), d = t > 3.24 ? 1.75 : 2.3; q.o.position.set(M.x + Math.sin(a) * d, up, M.z + Math.cos(a) * d); q.o.rotation.set(lerp(3, .7, k), a, 0); const s = t > 3.78 ? .001 : t > 3.44 ? .62 : .95; q.o.scale.setScalar(s); if (at(3.44) || at(3.78)) { crunch(); burst(q.o.position.x, 2.1, q.o.position.z, CRUMB[0], 12, 5); } }
    if (t > 4.15) { const d = done; stop(); d(); }
  };

  // ---------- ducks, ring, aim and the helpful ghost
  const ground = dt => {
    // the ducks keep an eye on him, and shuffle aside when he brushes past
    G.ducks.forEach((d, i) => { const o = S.ducks[i]; d.size = clamp(d.size + (d.on && !d.hide ? dt * 4 : -dt * 5)); d.sq = Math.max(0, d.sq - dt * 1.5); const w = calm ? 0 : Math.sin(d.sq * 26) * d.sq, s = Math.max(.001, spring(d.size)); o.visible = d.size > 0; const g = Math.atan2(G.M.x - d.x, G.M.z - d.z), q = g - d.turn, away = d.on ? clamp((2.1 - far2(d, G.M)) / .65) * .45 : 0; d.turn += Math.atan2(Math.sin(q), Math.cos(q)) * smooth(dt, 3); o.position.set(d.x - Math.sin(g) * away, 0, d.z - Math.cos(g) * away); o.rotation.set(0, d.turn + w * .5, w * .22); o.scale.set(s * (1 + w * .3), s * (1 - w * .42), s * (1 + w * .3)); });
    G.wow = Math.max(0, G.wow - dt); S.wow.visible = G.wow > 0; if (G.wow > 0) { const s = 2.3 * Math.min(1, (.9 - G.wow) * 12 + .2, G.wow * 8); const a = G.view.az; S.wow.position.set(G.M.x + Math.cos(a) * 2.3, SIZE * 3 + G.M.y, G.M.z - Math.sin(a) * 2.3); S.wow.scale.set(s, s, 1); }
    if (G.stage !== 'trail') {
      S.ring.visible = S.spot.visible = S.ghost.visible = false; const plot = S.dots.visible = G.stage === 'pump' || G.stage === 'breakers'; if (!plot) return;   // the way he means to go: out through the gap
      const left = 1 - G.slip, near = clamp((G.slip - .55) * 3); S.dots.material.color.set('#ffce1f').lerp(HOT, near); for (let i = 0; i < 14; i++) { const k = (i + (calm ? 0 : G.t * .8 % 1)) / 12, p = k < 1 ? along(G.slip + left * k) : { x: SNEAK[3][0], z: BACK - .5 + (k - 1) * 12 }; pose1(S.dots, i, p.x, .12, p.z, -PI / 2, 0, 0, far2(p, G.M) < 1.3 ? .001 : 1.6); } S.dots.instanceMatrix.needsUpdate = true; return;
    }
    const M = G.M, open = ['idle', 'look', 'wander', 'notice'].includes(M.s); S.ring.visible = true; S.ring.position.x = M.x; S.ring.position.z = M.z; S.ring.rotation.z = calm ? 0 : G.t * .12; G.ring = lerp(G.ring, open ? 1 : .35, smooth(dt, 6)); S.ring.material.opacity = G.ring * (calm ? .95 : .86 + Math.sin(G.t * 4) * .14); S.ring.scale.setScalar(calm ? 1 : 1 + Math.sin(G.t * 4) * .006);
    // the ghost: shown until the first snack, and again if nothing has happened for a while
    if (G.hover && G.finger === null && !G.keys) G.aim = spotAt(G.hover);   // the picture moves under a mouse that rests
    const help = (!G.used || G.quiet > (G.food.length ? 2 : 5)) && (!G.aim || G.hover && G.finger === null && !G.keys) && open && G.hand > 0 && !G.food.some(q => q.s === 'fly' || smells(q)); if (help && !G.ghost) G.ghost = route(M)?.[0] || null; if (!help) G.ghost = null; const g = G.ghost; S.ghost.visible = !!g; if (g) { const k = calm ? 0 : Math.abs(Math.sin(G.t * 3)); S.ghost.position.set(g.x, .1 + k * 1.1, g.z); S.ghost.rotation.y = calm ? 0 : G.t; S.ghost.scale.setScalar(1.2); S.ghost.material.opacity = .5 + k * .3; }
    // the aim spot, with the way he would take. Red where it goes wrong
    if (G.keys && G.aim) { const k = G.held, dx = (k.has('ArrowRight') ? 1 : 0) - (k.has('ArrowLeft') ? 1 : 0), dy = (k.has('ArrowDown') ? 1 : 0) - (k.has('ArrowUp') ? 1 : 0); if (dx || dy) { const a = G.view.az, c = Math.cos(a), s = Math.sin(a), v = 9 * dt; G.aim = { x: clamp(G.aim.x + (dx * c + dy * s) * v, -WIDE, WIDE), z: clamp(G.aim.z + (dy * c - dx * s) * v, -1.5, BACK - 1.6) }; } }
    const aim = G.aim || (G.trace && G.trace.till > G.t ? G.trace : null), a = aim && (aim.on ? { x: M.x, z: M.z, on: 1 } : offDuck(tidy(aim))), at = a || g; S.spot.visible = !!at; S.dots.visible = false; if (!at) return; const d = far2(at, M), bad = a && (a.on || d < CLOSE && !pen(a));
    // past his ring, the way starts at the last snack of the trail that reaches this far
    const from = whiff(M, at) <= RING ? M : [...linked()].filter(q => whiff(q, at) <= RING && far2(q, at) > .5).sort((p, q) => whiff(p, at) - whiff(q, at))[0], off = a && !from, start = from || M, way = bad ? null : [start, ...wayTo(at, start)], quack = way && way.some((p, i) => i && !clear(way[i - 1], p, STEP)); S.dots.visible = !!way && (open || start !== M || aim === G.trace);
    S.spot.position.x = at.x; S.spot.position.z = at.z; S.spot.scale.setScalar(calm ? 1 : 1 + Math.sin(G.t * 7) * .08); S.spot.material.color.set(bad || quack ? '#ff4a3d' : off ? '#c9c3d6' : '#ffffff');
    if (S.dots.visible) { const len = way.slice(1).reduce((s, p, i) => s + far2(way[i], p), 0); S.dots.material.color.set(quack ? '#ff4a3d' : off ? '#c9c3d6' : '#ffffff'); let seg = 1, gone = 0; for (let i = 0; i < 14; i++) { let e = (i + .6 + (calm ? 0 : G.t * 1.6 % 1)) / 14 * len; if (e > len) e -= len; seg = 1; gone = 0; while (seg < way.length - 1 && e > gone + far2(way[seg - 1], way[seg])) { gone += far2(way[seg - 1], way[seg]); seg++; } const p = way[seg - 1], q = way[seg], k = clamp((e - gone) / (far2(p, q) || 1)); pose1(S.dots, i, lerp(p.x, q.x, k), .1, lerp(p.z, q.z, k), -PI / 2, 0, 0, e < 1.6 ? .001 : 1); } S.dots.instanceMatrix.needsUpdate = true; }
  };

  // ---------- every frame. dt is 0 while a dialog is open
  const step = dt => {
    G.t += dt; const due = G.jobs.filter(j => j.at <= G.t); if (due.length) { G.jobs = G.jobs.filter(j => j.at > G.t); for (const j of due) { j.fn(); if (!G) return; } }
    if (G.stage === 'trail') trail(dt); else if (G.stage === 'pump' || G.stage === 'breakers') sneak(dt); else if (G.stage === 'escape') outside(dt); else if (G.stage === 'caught') { G.M.t += dt; turn(toCam(), dt * 5); G.M.to = { ...REST, open: .2, roll: .15 }; } else if (G.stage === 'ending') { ending(dt); if (!G) return; }
    pose(dt); eatStuff(dt); flying(dt); power(dt); ground(dt);
  };
  const film = dt => { if (!G) return; let left = dt; while (left > 1e-6) { const d = Math.min(left, 1 / 30); step(d); if (!G) return; left -= d; } if (!dt) { pose(0); power(0); } camera(dt); };
  film.marr = true;

  // ---------- input
  const ray = new T.Raycaster(), P = new T.Vector2(), ball = new T.Sphere(V(0, 0, 0), 1), gl = document.getElementById('gl');
  const spotAt = e => {
    const r = gl.getBoundingClientRect(); P.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); cam.updateMatrixWorld(); ray.setFromCamera(P, cam); const { origin: o, direction: d } = ray.ray, M = G.M;
    ball.center.set(O.x + M.x, SIZE * 2.5 + M.y, O.z + M.z); ball.radius = SIZE * 1.35; if (ray.ray.intersectsSphere(ball)) return { x: M.x, z: M.z, on: true };
    const t = d.y < -.01 ? -o.y / d.y : 200; return { x: o.x + d.x * t - O.x, z: o.z + d.z * t - O.z };
  };
  const shutDialog = () => !document.getElementById('dlg')?.open;
  const within = (e, b, more = 0) => { const r = b?.getBoundingClientRect(); return !!r?.width && e.clientX > r.left - more && e.clientX < r.right + more && e.clientY > r.top - more && e.clientY < r.bottom + more; }, inBag = e => within(e, el.querySelector('.bag'), 6);
  const nope = (cls = 'no') => { const b = el.querySelector('.bag'); b.classList.remove('no', 'bop'); void b.offsetWidth; b.classList.add(cls); };
  // The newest finger is the one that counts, so a thumb resting on the picture does not block the other hand. The map never hears about it
  const onDown = e => {
    if (!G || e.target !== gl || e.button > 0) return; e.stopPropagation(); G.keys = false; G.hover = null; G.held.clear();
    if (G.stage === 'trail') { if (performance.now() - G.born < 350) return; G.finger = e.pointerId; G.grab = inBag(e); G.aim = G.grab ? null : spotAt(e); tone(620, .05, 'triangle', .06); }
    else if (['pump', 'breakers'].includes(G.stage) && G.t - G.poked > 1.5 && spotAt(e).on) { G.poked = G.t; giggle(2); G.M.now.squash = .8; }
  };
  const onMove = e => { if (!G) return; if (G.finger === e.pointerId) G.aim = G.grab && inBag(e) ? null : spotAt(e); else if (e.pointerType === 'mouse' && G.finger === null) { G.hover = e.target === gl ? { clientX: e.clientX, clientY: e.clientY } : null; if (G.stage === 'trail' && !G.keys) G.aim = G.hover && spotAt(G.hover); } };
  const onUp = e => {
    if (!G || G.finger !== e.pointerId) return; G.finger = null; const r = gl.getBoundingClientRect(), inside = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
    if (e.type === 'pointerup' && inside && shutDialog() && G.stage === 'trail' && !within(e, goalBox)) {
      const p = spotAt(e); if (G.grab && inBag(e)) { nope('bop'); fx.tap(); G.quiet = 9; }   // tapping the bag shows a good spot instead of throwing one away
      else if (!p.on && (pen(tidy(p)) ? p.z > BACK + 2.5 : far2(p, tidy(p)) > 3)) { nope(); tone(150, .09, 'triangle', .1, 0, 90); goal(L.off); } else toss(p);
    } G.aim = G.hover = null;   // a mouse shows its spot again as soon as it moves
  };
  const onKey = e => {
    if (!G || !shutDialog() || e.ctrlKey || e.metaKey || e.altKey) return; const btn = e.target.closest?.('button,input,a');
    if (G.stage === 'trail') {
      if (e.key.startsWith('Arrow')) { e.preventDefault(); if (document.activeElement !== el) el.focus({ preventScroll: true }); if (!G.keys || !G.aim) { if (!G.keys && !G.used) goal(L.keys); G.keys = true; G.aim = G.aim && !G.aim.on ? G.aim : route(G.M)?.[0] || { x: G.M.x, z: G.M.z + 4 }; } G.held.add(e.key); }
      else if ((e.key === 'Enter' || e.key === ' ') && (!btn || !btn.offsetParent)) { e.preventDefault(); if (e.repeat) return; G.keys = true; if (!G.aim) G.aim = route(G.M)?.[0] || { x: G.M.x, z: G.M.z + 4 }; else toss(G.aim); }
    } else { G.keys = true; if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); if (e.key.startsWith('Arrow') && G.stage === 'breakers' && el.contains(e.target)) { const all = [...el.querySelectorAll('.board button')], i = all.indexOf(btn), at = b => { const q = b.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }, up = e.key === 'ArrowUp' ? -1 : 1, [x, y] = at(btn || el), n = /Up|Down/.test(e.key) ? all.map(b => [b, ...at(b)]).filter(q => (q[2] - y) * up > 8).sort((p, q) => Math.hypot(p[1] - x, p[2] - y) - Math.hypot(q[1] - x, q[2] - y))[0]?.[0] : all[(i + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length]; e.preventDefault(); n?.focus({ preventScroll: true }); } }
  };
  const onKeyUp = e => G?.held.delete(e.key), onBlur = () => { if (G) { G.held.clear(); G.finger = G.hover = null; if (!G.keys) G.aim = null; } };
  // Switches answer the moment a finger lands. Keyboards and screen readers send only a click, which counts if no finger did it first
  const press = b => { if (b.classList.contains('pump')) pumpIt(); else flip(+b.dataset.i); };
  const onPress = e => { const b = e.target.closest('.board button'); if (!G || !b || e.button > 0) return; G.keys = false; G.byHand = b; press(b); };
  const onClick = e => { const b = e.target.closest('.board button'); if (!G || !b) return; if (e.detail && G.byHand === b) { G.byHand = null; return; } if (G.stage === 'breakers' && G.t - G.pushed < .5 && !b.matches('.pump')) return; press(b);   // one pump too many must not flip a switch
  };
  const LISTEN = [[box, 'pointerdown', onDown, true], [window, 'pointermove', onMove], [window, 'pointerup', onUp], [window, 'pointercancel', onUp], [window, 'keydown', onKey], [window, 'keyup', onKeyUp], [window, 'blur', onBlur], [el, 'pointerdown', onPress], [el, 'click', onClick]];

  // ---------- start and stop
  const ICON = ['<circle cx="12" cy="12" r="9" fill="#c98544"/><g fill="#5a3020"><circle cx="9" cy="8.500" r="1.600"/><circle cx="15" cy="10" r="1.500"/><circle cx="8.500" cy="14" r="1.400"/><circle cx="13.500" cy="15.500" r="1.600"/></g>', '<rect x="2.500" y="5" width="19" height="14" rx="3" fill="#d89a55"/><rect x="5" y="7.500" width="14" height="9" rx="2.500" fill="#ff9ac4"/><path d="M8 10l1.500 1M13 9.500l1.500 1M10 14l1.700-.6M15.500 13l1 1.200" stroke="#7b46c9" stroke-width="1.500" stroke-linecap="round"/>', '<rect x="6" y="7" width="12" height="14" rx="2" fill="#2386e0"/><rect x="6" y="11" width="12" height="5.500" fill="#fff"/><circle cx="12" cy="13.700" r="2" fill="#e8382f"/><path d="M14 7l1.500-4.500h3" fill="none" stroke="#e8382f" stroke-width="1.800" stroke-linecap="round"/>'];
  const html = order => `<div class="bag" role="img">${Array(HAND).fill(`<i>${ICON.map((d, k) => `<svg viewBox="0 0 24 24" class="k${k}" aria-hidden="true">${d}</svg>`).join('')}</i>`).join('')}</div>
    <div class="board" role="group" aria-label="Fence power" hidden><button type="button" class="pump"><span class="gauge" aria-hidden="true"><i></i></span><span class="rod" aria-hidden="true"><i></i></span><b>Pump</b></button><div class="rows">${order.map(i => `<button type="button" class="brk" data-i="${i}" style="--c:var(--${COLORS[i]})"><span class="slot" aria-hidden="true"><i></i></span><b>${Cap(COLORS[i])}</b></button>`).join('')}</div><div class="arc" aria-hidden="true">${COLORS.map(c => `<i style="--c:var(--${c})"></i>`).join('')}</div></div>`;
  const shuffled = () => { let a; do { a = [0, 1, 2, 3, 4, 5]; for (let i = 5; i; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } } while (a.filter((v, i) => i && v === a[i - 1] + 1).length > 1); return a; };
  let done = () => {}, oops = () => {}, last = null;   // last: the ducks of the round before, so the same yard never comes twice running
  const play = cb => {
    stop(); try {
      done = cb.done; oops = cb.oops; const s = any([-1, 1]), order = shuffled(), sc = sun.shadow.camera, yardOf = last = any(LAYOUTS.filter(l => l !== last));
      G = { t: 0, born: performance.now(), stage: 'trail', jobs: [], ui: { t: -1, cut: true, left: 10 }, view: {}, pace: 1.2, shake: 0, food: [], hand: HAND, refill: 0, kind: 0, used: false, quiet: 0, ate: 0, aim: null, hover: null, finger: null, keys: false, held: new Set(), ghost: null, ring: 1, wow: 0, said: {}, squeaks: 0, ducks: yardOf.map(([x, z], i) => ({ x: x * s, z, on: true, size: 1, sq: 0, turn: -.4 + i * 1.7 * s })), crumbs: Array.from({ length: 70 }, () => ({ life: 0, s: 0 })), dust: Array.from({ length: 18 }, () => ({ life: 0, s: 0 })), crumb: 0, mote: 0,
        gate: { from: 1, shut: false, t: 1, s: 1, jolt: 0, hit: false }, lit: Array(6).fill(false), litAt: Array(6).fill(-9), glow: [], sign: false, bar: 0, dusk: 0, order, next: 0, pumped: 0, pushed: -1, sprung: Array(6).fill(-1), slip: 0, leap: 0, hold: 0, gaze: 0, idle: 0, outs: 0, wrongs: 0, miss: 0, cheek: 0, grab: false, trace: null, byHand: null, warned: -9, poked: -9, et: 0, treat: null,
        M: { x: 0, z: 0, y: 0, face: -.2, beat: 0, foot: 0, s: 'idle', t: 0, did: 0, bored: 0, patience: 1e9, want: null, now: { ...REST }, to: { ...REST } } };
      const hemi = scene.children.find(o => o.isHemisphereLight); was = { hemi, sky: hemi?.color.clone(), power: hemi?.intensity, sun: sun.intensity, side: sc.right, bias: sun.shadow.normalBias, fov: cam.fov };
      S = build(); G.glow = S.bulbs.map(() => 0); R = marr.drive(true); yard.value = yard.to = .62; sc.left = sc.bottom = -30; sc.right = sc.top = 30; sc.updateProjectionMatrix(); sun.shadow.normalBias = .05;
      el.innerHTML = html(order); el.hidden = false; el.tabIndex = -1; bag(); paint(); boardOf().inert = true; LISTEN.forEach(([o, n, f, first]) => o.addEventListener(n, f, !!first)); W.film(film); el.focus({ preventScroll: true });
      goal(keys?.() ? L.keys : L.start); say(TALK.start); measure(); film(0);
      // a first look at the pen, then back to Marr
      if (!calm) { const v = fit([[-HALF, 0, BACK], [HALF, 0, BACK], [0, 4, GATE], [-HALF, 0, GATE - 4], [HALF, 0, GATE - 4]], G.view.az, .5, 34, { w: G.ui.w, h: G.ui.h, l: 8, r: 8, t: 40, b: 20 }); Object.assign(G.view, v); G.pace = .2; camera(0); }
      return true;
    } catch (e) { console.error(e); stop(); return false; }
  };
  const stop = () => {
    if (!G && !S) return; LISTEN.forEach(([o, n, f, first]) => o.removeEventListener(n, f, !!first)); G = null; el.hidden = true; el.innerHTML = ''; delete el.dataset.side; delete el.dataset.short; if (R) { marr.drive(false); R = null; } if (S) { S.drop(); S = null; }
    const sc = sun.shadow.camera; if (was.hemi) { was.hemi.intensity = was.power; was.hemi.color.copy(was.sky); } sun.intensity = was.sun; sc.left = sc.bottom = -was.side; sc.right = sc.top = was.side; sc.updateProjectionMatrix(); sun.shadow.normalBias = was.bias; cam.fov = was.fov; cam.aspect = K.aspect(); cam.updateProjectionMatrix(); W.film(null);
  };
  return {
    play, stop, get playing() { return !!G; }, get stage() { return G ? G.stage : 'off'; },
    // For tests: where things are on the page, and what to do next
    get state() {
      if (!G) return null; const M = G.M, feet = toScreen(M.x, M.y, M.z), top = toScreen(M.x, M.y + SIZE * 4.7, M.z); return { stage: G.stage, t: G.t, marr: { x: M.x, z: M.z, doing: M.s, feet, top, px: feet.y - top.y }, snacks: G.food.map(q => ({ s: q.s, wx: q.x, wz: q.z, ...toScreen(q.x, 0, q.z) })), ducks: G.ducks.filter(d => d.on).map(d => ({ wx: d.x, wz: d.z, ...toScreen(d.x, .6, d.z) })), hand: G.hand, squeaks: G.squeaks, pumped: G.pumped, order: G.order.map(i => COLORS[i]), next: COLORS[G.next], lit: G.lit.slice(), slip: G.slip, outs: G.outs, wrongs: G.wrongs };
    },
    get aim() { return G?.aim && { x: G.aim.x, z: G.aim.z }; }, best: () => G && route(G.M), at: (x, z, y = 0) => toScreen(x, y, z), tick: film, put(x, z) { if (G) Object.assign(G.M, { x, z }); },
    layouts: LAYOUTS, solve(ducks, from = { x: 0, z: 0 }) { const g = G; G = { ducks: ducks.map(([x, z]) => ({ x, z, on: true })) }; const r = route(from), direct = clear(from, { x: 0, z: GATE }, STEP); G = g; return { way: r, direct }; },
  };
};
