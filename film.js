// The 3D intro: a very serious short film, shot in the game's own toy world with a cast of painted wooden peg dolls.
// Every frame is worked out from t, the seconds into the beat, so any beat can be entered at any time and always looks the same.
// Order of this file: small tools, the cast, the props and sets, the camera, then the eleven beats.
// The cast follow the MODEL SHEET notes and portraits in art.js.
window.makeFilm = ({ W, calm }) => {
  const { T, scene, cam, sun, mat, sat, slab, put, canvasTex, aspect } = W.stage;
  const PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z);
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ramp = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };          // 0 before a, 1 after b, smooth between
  const swell = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin((t - a) / (b - a) * PI));                    // up and back down again
  const thud = (t, at, f = 30, fade = 7) => (t < at ? 0 : Math.sin((t - at) * f) * Math.exp((at - t) * fade));   // a wobble that dies away
  const rnd = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const pick = (v, i) => (Array.isArray(v) ? v[i] : v);

  const root = new T.Group(); root.name = 'film'; scene.add(root);
  const group = (x = 0, y = 0, z = 0, p = root) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };

  // ---------- paint and wood
  // The cast keep their colour when the world loses its own, and catch a soft edge of light so they stand out from the set
  const cast = sat(1);
  const edge = m => { const first = m.onBeforeCompile; m.onBeforeCompile = sh => { first(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', 'float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6)*smoothstep(-.5,.7,normal.y);gl_FragColor.rgb+=(gl_FragColor.rgb*.8+.08)*rim*.6;\n#include <fog_fragment>'); }; return m; };
  const actor = (c, o) => edge(mat(c, cast, o));
  const tins = {}, tin = (key, make) => (tins[key] ||= make());
  const plain = (m, stock) => { m.userData.stock = stock; return m; };
  const paint = c => tin(c, () => plain(actor(c), 'cast')), dull = c => tin('world ' + c, () => plain(mat(c), 'world'));   // dull paint belongs to the world and goes grey with it
  const STOCK = { cast: actor('#ffffff', { vertexColors: true }), world: mat('#ffffff', undefined, { vertexColors: true }) };
  const flat = (c, o = {}) => new T.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, ...o });
  const SPHERE = new T.SphereGeometry(1, 28, 20), ROD = new T.CylinderGeometry(1, 1, 1, 24), CONE = new T.CylinderGeometry(0, 1, 1, 14), CAP = new T.SphereGeometry(1, 26, 10, 0, PI * 2, 0, PI / 2);
  const LASH = new T.TorusGeometry(1, .06, 6, 30).rotateX(PI / 2), PLANE = new T.PlaneGeometry(1, 1), CUBE = new T.BoxGeometry(1, 1, 1);
  const shape = geo => (m, x, y, z, a, b, c, p) => { const o = put(geo, m, x, y, z, p); o.scale.set(a, b, c); return o; };
  const orb = shape(SPHERE), cone = shape(CONE);
  const rod = (m, r, h, x, y, z, p) => { const o = put(ROD, m, x, y, z, p); o.scale.set(r, h, r); return o; };
  const board = (m, w, h, d, x, y, z, p) => { const o = put(CUBE, m, x, y, z, p); o.scale.set(w, h, d); return o; };
  const sheet = (m, w, h, x, y, z, p) => { const o = put(PLANE, m, x, y, z, p); o.scale.set(w, h, 1); o.castShadow = false; return o; };
  const quiet = o => { o.castShadow = o.receiveShadow = false; return o; };
  const quietShadow = o => { o.castShadow = false; };
  const live = o => { o.userData.live = true; return o; };                      // moves on its own, so bake() leaves it alone

  // Join everything in a group that never moves on its own into as few meshes as possible
  const bake = g => {
    const piles = new Map(), take = (o, m) => {
      const s = o.material.userData.stock, key = [s || o.material.uuid, o.castShadow, o.receiveShadow, o.renderOrder].join();
      if (!piles.has(key)) piles.set(key, { stock: s, sample: o, parts: [] });
      piles.get(key).parts.push([o, m]);
    };
    const walk = (o, m) => o.children.forEach(c => { if (c.userData.live) return; c.updateMatrix(); const here = m.clone().multiply(c.matrix); if (c.isMesh && !c.isInstancedMesh && !Array.isArray(c.material)) take(c, here); walk(c, here); });
    walk(g, new T.Matrix4());
    piles.forEach(({ stock, sample, parts }) => {
      if (parts.length < 2 && !sample.geometry.attributes.color) return;
      const pos = [], nor = [], uv = [], col = [], ix = [], v = V(0, 0, 0), n3 = new T.Matrix3();
      parts.forEach(([o, m]) => {
        const a = o.geometry.attributes, base = pos.length / 3, n = a.position.count, c = o.material.color; n3.getNormalMatrix(m);
        for (let i = 0; i < n; i++) {
          v.fromBufferAttribute(a.position, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(a.normal, i).applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z);
          if (stock) a.color ? col.push(a.color.getX(i), a.color.getY(i), a.color.getZ(i)) : col.push(c.r, c.g, c.b); else uv.push(a.uv.getX(i), a.uv.getY(i));
        }
        if (o.geometry.index) for (const i of o.geometry.index.array) ix.push(base + i); else for (let i = 0; i < n; i++) ix.push(base + i);
        o.parent.remove(o);
      });
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); stock ? geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)) : geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(ix);
      const o = put(geo, stock ? STOCK[stock] : sample.material, 0, 0, 0, g); o.castShadow = sample.castShadow; o.receiveShadow = sample.receiveShadow; o.renderOrder = sample.renderOrder;
    });
    return g;
  };

  // ---------- shapes
  const curve = pts => new T.SplineCurve(pts.map(p => new T.Vector2(...p)));
  // A shape turned on a lathe, with the middle of its texture facing the front
  const turned = (pts, seg = 40, n = 30) => new T.LatheGeometry(curve(pts).getSpacedPoints(n), seg, PI, PI * 2);
  const bend = (g, f, seamless) => {
    const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setXYZ(i, ...f(a.getX(i), a.getY(i), a.getZ(i))); g.computeVertexNormals();
    if (seamless) { const n = g.attributes.normal, at = {}, key = i => [a.getX(i), a.getY(i), a.getZ(i)].map(v => Math.round(v * 500)).join(); for (let i = 0; i < a.count; i++) { const s = (at[key(i)] ||= V(0, 0, 0)); s.x += n.getX(i); s.y += n.getY(i); s.z += n.getZ(i); } for (let i = 0; i < a.count; i++) { const s = at[key(i)].clone().normalize(); n.setXYZ(i, s.x, s.y, s.z); } }
    return g;
  };
  // Shade a shape between two paints. f(x, y, z) gives 0 for the first and 1 for the second. Such a shape must be baked
  const shaded = (g, one, two, f) => { const a = g.attributes.position, c = [], A = new T.Color(one), B = new T.Color(two), m = new T.Color(); for (let i = 0; i < a.count; i++) { m.copy(A).lerp(B, clamp(f(a.getX(i), a.getY(i), a.getZ(i)))); c.push(m.r, m.g, m.b); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g; };
  const soft = v => Math.sign(v) * Math.abs(v) ** .6, BOXY = bend(new T.SphereGeometry(1, 40, 28), (x, y, z) => [soft(x), soft(y), soft(z)], true), chunk = shape(BOXY);   // a box with very round corners
  const plate = (w, h, d, r) => { const s = new T.Shape(), x = w / 2 - .02, y = h / 2 - .02; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 2, curveSegments: 6 }); };   // a flat card with round corners, facing front
  // Stretch a rod between two points
  const UP = V(0, 1, 0), dir = V(0, 0, 0);
  const span = (o, a, b, r) => { dir.subVectors(b, a); const l = dir.length() || .001; o.position.lerpVectors(a, b, .5); o.scale.set(r, l, r); o.quaternion.setFromUnitVectors(UP, dir.divideScalar(l)); return o; };
  // A handful of small identical bits in one mesh
  const dum = new T.Object3D();
  const bits = (geo, m, n, p = root) => { const o = new T.InstancedMesh(geo, m, n); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; p.add(o); return { o, at(i, x, y, z, rx, ry, rz, s, sy = s, sz = s) { dum.position.set(x, y, z); dum.rotation.set(rx, ry, rz); dum.scale.set(s, sy, sz); dum.updateMatrix(); o.setMatrixAt(i, dum.matrix); o.instanceMatrix.needsUpdate = true; }, tint(i, c) { o.setColorAt(i, new T.Color(c)); } }; };

  // ---------- faces that can act
  const INK = '#2b1637', white = paint('#ffffff'), ink = paint(INK);
  const eye = (p, x, y, z, r, skin) => {
    const g = live(group(x, y, z, p)); g.scale.setScalar(r); quiet(orb(white, 0, 0, 0, 1, 1, 1, g));
    const gaze = group(0, 0, 0, g), dot = quiet(orb(ink, 0, 0, .87, .52, .52, .2, gaze)), shine = quiet(orb(white, -.17, .2, 1.04, .15, .15, .06, gaze));
    const up = quiet(put(CAP, skin, 0, 0, 0, g)), low = quiet(put(CAP, skin, 0, 0, 0, g)); up.scale.setScalar(1.09); low.scale.setScalar(1.06); quiet(put(LASH, ink, 0, 0, 0, up));
    // lid: 0 wide open, 1 shut. low: how far the lower lid has crept up. size: pupil size
    return (lid, lo, gx, gy, size) => { up.rotation.x = lerp(-1, 1.12, lid); low.rotation.x = PI - lerp(-1.1, .55, lo); gaze.rotation.set(-gy * .6, gx * .6, 0); dot.scale.set(.52 * size, .52 * size, .2); shine.scale.setScalar(.15 * Math.min(1, size * 1.15)); shine.position.set(-.17 * size, (.2 - .34 * clamp(lid * 1.6)) * size, 1.04); };
  };
  // A mouth drawn from a few numbers. depth(x, y) says how far out the face is at that point, and home is the mouth's usual height
  const lips = (p, depth, line = INK, home = 0) => {
    const N = 24, both = (c, o) => mat(c, cast, { side: T.DoubleSide, ...o });
    const strip = (m, lift) => {
      const g = new T.BufferGeometry(), a = new Float32Array((N + 1) * 6), n = new Float32Array((N + 1) * 6), ix = [];
      for (let i = 0; i <= N; i++) n[i * 6 + 2] = n[i * 6 + 5] = 1;
      for (let i = 0; i < N; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
      g.setAttribute('position', new T.BufferAttribute(a, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setIndex(ix);
      const o = live(quiet(put(g, m, 0, 0, 0, p))); o.frustumCulled = false;
      return f => { for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, [x, top, bottom] = f(u); a.set([x, top, depth(x, top) + lift, x, bottom, depth(x, bottom) + lift], i * 6); } g.attributes.position.needsUpdate = true; };
    };
    const hole = strip(both('#5d1420'), .01), teeth = strip(both('#ffffff'), .022), lipA = strip(both(line), .034), lipB = strip(both(line), .034);
    return ({ w = .9, smile = .3, open = 0, round = 0, tooth = 0, wob = 0, skew = 0, x = 0, y = 0, line: th = .06, phase = 0 } = {}) => {
      const arc = u => Math.sqrt(Math.max(0, 1 - u * u)), X = u => x + u * w / 2;
      const top = u => home + y + smile * u * u * w * .5 + skew * u * .3 + wob * Math.sin(u * 9 + phase) * .09 + open * round * .5 * arc(u), low = u => top(u) - open * (1 + round * .5) * arc(u);
      const thick = u => th * (.45 + .55 * arc(u));
      hole(u => [X(u), top(u), low(u)]); teeth(u => [X(u), top(u), Math.max(low(u), top(u) - tooth * (.35 + .65 * arc(u)))]);
      lipA(u => [X(u), top(u) + thick(u) / 2, top(u) - thick(u) / 2]); lipB(u => [X(u), low(u) + thick(u) / 2, low(u) - thick(u) / 2]);
    };
  };
  // An arm with an elbow. It reaches for a point, and stretches a little if it has to
  const arm = (p, side, sleeve, skin, bare) => {
    const S = V(side * .86, 2.95, .1), E = V(0, 0, 0), H = V(0, 0, 0), D = V(0, 0, 0), B = V(0, 0, 0);
    const a = live(put(ROD, sleeve, 0, 0, 0, p)), b = live(put(ROD, bare ? skin : sleeve, 0, 0, 0, p)), j = live(orb(sleeve, 0, 0, 0, .27, .27, .27, p)), hand = live(group(0, 0, 0, p)), palm = group(0, 0, 0, hand);
    orb(sleeve, S.x, S.y, S.z, .36, .36, .36, p).castShadow = false; orb(skin, 0, 0, 0, .38, .38, .34, palm); orb(skin, -side * .3, .16, .1, .15, .22, .15, palm); bake(palm);
    return { hand, reach([x, y, z], elbow = [side * .8, -1, -.35]) {
      H.set(x, y, z); D.subVectors(H, S); let u = 1.2, l = 1.1; const d = D.length() || .001; if (d > u + l - .02) { const s = d / (u + l - .02); u *= s; l *= s; } D.divideScalar(d);
      const along = clamp((u * u - l * l + d * d) / (2 * d), -u, u), out = Math.sqrt(Math.max(0, u * u - along * along));
      B.set(...elbow).addScaledVector(D, -B.dot(D)).normalize(); E.copy(S).addScaledVector(D, along).addScaledVector(B, out);
      span(a, S, E, .26); span(b, E, H, bare ? .2 : .23); j.position.copy(E); hand.position.copy(H); hand.rotation.set(0, 0, 0);
    } };
  };

  // ---------- the cast: three grown-ups on one turned body, each with a pose() that sets everything every time
  const FIGURE = [[0, 0], [1.02, 0], [1.17, .14], [1.24, .95], [1.15, 1.95], [.98, 2.75], [.7, 3.2], [.42, 3.42], [.36, 3.75]], BODY = turned(FIGURE);
  const cloth = draw => canvasTex(1024, 512, draw);
  const REST = { x: 0, y: 0, z: 0, turn: 0, lean: 0, tip: 0, yaw: 0, nod: 0, roll: 0, lid: .22, lo: .1, gx: 0, gy: 0, pupil: 1, brow: 0, frown: 0, mouth: {}, L: [1.5, 1.72, .5], R: [-1.5, 1.72, .5], squash: 1 };
  const doll = ({ dress, outfit, skin, sleeve, bare, face }) => {
    const g = group(), trunk = live(group(0, 0, 0, g)), neck = live(group(0, 3.5, 0, trunk)), skull = group(0, 1.1, 0, neck);
    put(BODY, actor('#ffffff', { map: cloth(dress), shininess: 24 }), 0, 0, 0, trunk); const extra = outfit?.(trunk) || {};
    const L = arm(trunk, 1, sleeve, skin, bare), R = arm(trunk, -1, sleeve, skin, bare), f = face(skull); bake(skull); bake(trunk);
    return { g, trunk, neck, skull, L, R, ...extra, ...f, pose(p) {
      const q = { ...REST, ...p }, s = Math.sqrt(q.squash); g.visible = true; g.position.set(q.x, q.y, q.z); g.rotation.y = q.turn; g.scale.set(1 / s, q.squash, 1 / s);
      trunk.rotation.set(q.lean, 0, q.tip); neck.rotation.set(q.nod, q.yaw, q.roll, 'YXZ');
      f.eyes.forEach((e, i) => e(pick(q.lid, i), pick(q.lo, i), pick(q.gx, i), pick(q.gy, i), pick(q.pupil, i)));
      f.brows.forEach((b, i) => { b.position.y = f.browY + pick(q.brow, i) * .3; b.rotation.z = (i ? 1 : -1) * (pick(q.frown, i) * .6 + f.browTilt); });
      f.mouth(q.mouth); L.reach(q.L, q.elbowL); R.reach(q.R, q.elbowR); return q;
    } };
  };
  const wash = (g, c, w = 1024, h = 512) => { g.fillStyle = c; g.fillRect(0, 0, w, h); };
  const poly = (g, c, ...pts) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
  const dot = (g, c, x, y, r, ry = r, turn = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, ry, turn, 0, PI * 2); g.fill(); };
  // A beard carved in one piece, with combed grooves that calm down around the mouth. Returns where each point of a ball ends up
  const carved = ({ wide, tall, deep, drop, point, comb }) => (x, y, z) => {
    const a = Math.atan2(x, z), down = clamp((.3 - y) / 1.3), still = z > 0 ? 1 - Math.exp(-x * x * 7 - (y - .1) ** 2 * 9) : 1, g = 1 + .055 * Math.cos(a * comb + y * 2.4) * clamp((1 - Math.abs(y)) * 4) * still, slim = 1 - point * down ** 2.2;
    return [x * wide * slim * g, y * tall - down ** 2 * drop - .5, z * deep * (1 - .3 * down) * g + down ** 3 * .16];
  };
  const beardOf = (p, y, z, like, dark, lit) => { const b = live(group(0, y, z, p)), g = new T.SphereGeometry(1, 72, 44); shaded(g, dark, lit, (x, y, z) => (.5 + .5 * Math.cos(Math.atan2(x, z) * like.comb + y * 2.4)) ** 2); put(bend(g, carved(like), true), paint('#ffffff'), 0, 0, 0, b); return b; };
  const moustache = (m, p, curl = 0) => [-1, 1].forEach(s => { orb(m, s * .35, .03, 1.1, .43, .2, .2, p).rotation.set(0, s * .3, -s * .3); orb(m, s * .82, -.05 + curl * .06, .94, .28, .12, .13, p).rotation.set(0, s * .7, s * (.5 + curl * .3)); if (curl) orb(m, s * 1.02, .12, .8, .1, .1, .1, p); });

  // The snack as a small picture, for a photo frame and for the shine on somebody's glasses
  const drawSnack = (g, x, y, k) => { [['#dd9b45', 120, 214, 30], ['#6cc04a', 140, 200, 16], ['#ffce1f', 128, 186, 18], ['#8a2433', 118, 166, 22], ['#dd9b45', 104, 142, 26], ['#ee4a38', 90, 122, 22], ['#fff6e4', 74, 96, 30]].forEach(([c, w, t, h]) => { g.fillStyle = c; g.fillRect(x - w / 2 * k, y + (t - 146) * k, w * k, h * k); dot(g, c, x - w / 2 * k, y + (t + h / 2 - 146) * k, h / 2 * k); dot(g, c, x + w / 2 * k, y + (t + h / 2 - 146) * k, h / 2 * k); }); g.fillStyle = '#8f5a35'; g.fillRect(x - 2 * k, y - 98 * k, 5 * k, 50 * k); poly(g, '#e8382f', [x + 3 * k, y - 98 * k], [x + 48 * k, y - 84 * k], [x + 3 * k, y - 68 * k]); };

  // Billybob: a sandbox attendant who dresses like a tech founder
  const rows = 4, bulge = y => { const k = (y - .92) / 2.18 * rows; return Math.sqrt(Math.abs(Math.sin(k * PI))); }, girth = curve(FIGURE).getSpacedPoints(120), waist = y => { let r = 1; for (const p of girth) if (p.y <= y) r = p.x; return r; };
  const quilt = (grow, from, long, seg) => new T.LatheGeometry([...Array(rows * 9 + 1).keys()].map(i => { const y = .92 + i / (rows * 9) * 2.18; return new T.Vector2(waist(y) + .05 + .13 * bulge(y) + grow, y); }), seg, from, long);
  const KNIT = [[1.33, -.05], [1.47, .4], [1.45, .92], [1.24, 1.42], [.76, 1.78], [0, 1.9]], knit = curve(KNIT), slouch = (x, y, z) => { const k = clamp(y / 1.9); return [x + .3 * k ** 2.2, y - .16 * k * k * Math.exp(-((x - .5) ** 2) * 3), z - .5 * k ** 2]; };
  const rib = (n, deep) => (x, y, z) => { const k = 1 + deep * Math.cos(Math.atan2(x, z) * n) * clamp(Math.hypot(x, z) * 1.6); return [x * k, y, z * k]; }, ribbed = (g, n, a, b) => shaded(g, a, b, (x, y, z) => .5 + .5 * Math.cos(Math.atan2(x, z) * n));
  const pale = paint('#b3b8c7');
  const billy = doll({
    skin: paint('#f2b284'), sleeve: pale,
    dress(g) {
      wash(g, '#b3b8c7'); g.fillStyle = '#979dae'; g.fillRect(0, 366, 1024, 14); g.fillStyle = '#c4a473'; g.fillRect(0, 392, 1024, 120); g.fillStyle = '#a9885a'; g.fillRect(509, 392, 5, 120); g.fillRect(0, 392, 1024, 8);   // hoodie, then chinos
      for (let i = 0; i < 200; i++) dot(g, i % 3 ? '#e3b768' : '#f9e7bd', rnd(i) * 1024, 512 - rnd(i + 300) ** 2 * 150, 2 + rnd(i + 600) * 5);
      for (let x = 0; x < 1100; x += 70) dot(g, '#f0cb85', x, 512, 60, 14 + rnd(x) * 22);
    },
    outfit(p) {
      // navy puffer vest, hood, lanyard and badge
      put(shaded(quilt(0, PI, PI * 2, 48), '#16284a', '#2c4d84', (x, y) => bulge(y) * 1.1 - .1), paint('#ffffff'), 0, 0, 0, p); put(quilt(.03, -.045, .09, 2), paint('#dfe2ea'), 0, 0, 0, p);
      const hood = new T.TorusGeometry(.7, .25, 12, 30).rotateX(PI / 2); put(hood, paint('#c6cad6'), 0, 3.22, .02, p).scale.set(1.1, 1, 1.02); orb(pale, 0, 3.16, -.78, .8, .52, .42, p);
      const red = paint('#e8382f'); [-1, 1].forEach(s => { span(put(ROD, red, 0, 0, 0, p), V(s * .62, 3.2, .72), V(s * .05, 2.36, 1.3), .055); });
      const badge = live(group(0, 2.36, 1.3, p)); board(paint('#ff6a5e'), .16, .16, .08, 0, -.04, .03, badge); put(plate(.68, .84, .06, .08), paint('#fffaf0'), 0, -.48, .05, badge);
      sheet(actor('#ffffff', { map: canvasTex(200, 240, g => { wash(g, '#fffaf0', 200, 240); g.fillStyle = '#7cc6ee'; g.fillRect(26, 40, 74, 92); dot(g, '#f2b284', 63, 84, 22); g.fillStyle = '#e8543c'; g.fillRect(40, 54, 46, 20); dot(g, '#6b4226', 63, 104, 20, 14); g.fillStyle = INK; [[116, 48, 60], [116, 76, 46], [116, 104, 56], [26, 160, 148], [26, 190, 110]].forEach(a => g.fillRect(...a, 13)); }) }), .6, .74, 0, -.48, .15, badge); bake(badge);
      const sand = paint('#e3b768'); for (let i = 0; i < 16; i++) { const a = (rnd(i) - .5) * 2.6, y = 1.1 + rnd(i + 20) * 1.7, r = waist(y) + .05 + .13 * bulge(y); orb(sand, Math.sin(a) * r, y, Math.cos(a) * r, .045, .045, .045, p); }
      return { badge };
    },
    face(h) {
      const skin = paint('#f2b284'), hair = paint('#5a3620'), tache = paint('#80532f'), frame = paint('#1f4f96'), R = 1.32; orb(skin, 0, 0, 0, R, R * 1.02, R, h);
      [-1, 1].forEach(s => { orb(paint('#e8a272'), s * 1.33, -.02, -.08, .2, .34, .27, h); orb(hair, s * 1.12, .12, .42, .15, .62, .22, h); }); orb(hair, 0, .02, -.32, 1.27, 1.12, 1.12, h);
      const like = { wide: 1.27, tall: 1.08, deep: 1.06, drop: .34, point: .44, comb: 15 }, beard = beardOf(h, -.32, .3, like, '#4c2c18', '#74482a'), lie = carved(like);
      moustache(tache, beard, 1); const mouth = lips(beard, (x, y) => 1.1 - x * x * .3, '#5d1420', -.43);
      put(plate(.25, .27, .08, .06), white, 0, -.6, 1.08, beard); bake(beard);
      const grit = bits(new T.IcosahedronGeometry(.05, 1), paint('#f9e7bd'), 40, beard); for (let i = 0; i < 40; i++) { const a = (rnd(i) - .5) * 2.7, y = -.92 + rnd(i + 50) * .8, r = Math.sqrt(1 - y * y); grit.at(i, ...lie(Math.sin(a) * r, y, Math.cos(a) * r), 0, 0, 0, .6 + rnd(i + 80) * .7); }
      orb(paint('#ec7a5c'), 0, -.12, 1.36, .36, .3, .32, h); quiet(orb(paint('#f9b79e'), -.12, 0, 1.63, .1, .07, .05, h));
      const eyes = [-.49, .49].map(x => eye(h, x, .2, .98, .41, paint('#e09a69'))), brows = [-.5, .5].map(x => live(orb(paint('#4c2c18'), x, .7, 1.24, .36, .09, .1, h)));
      // square glasses
      const specs = live(group(0, 0, 0, h)), rim = new T.Shape(), hole = new T.Path(), box = (s, a, b, c) => { s.moveTo(-a + .1, b); s.lineTo(a - .1, b); s.quadraticCurveTo(a, b, a - .01, b - .1); s.lineTo(c, -b + .1); s.quadraticCurveTo(c - .02, -b, c - .14, -b); s.lineTo(-c + .14, -b); s.quadraticCurveTo(-c + .02, -b, -c, -b + .1); s.lineTo(-a + .01, b - .1); s.quadraticCurveTo(-a, b, -a + .1, b); };
      box(rim, .57, .5, .5); box(hole, .44, .37, .38); rim.holes.push(hole); const RIM = new T.ExtrudeGeometry(rim, { depth: .1, bevelEnabled: true, bevelThickness: .035, bevelSize: .035, bevelSegments: 2, curveSegments: 6 });
      const glare = [-1, 1].map(s => { const g = group(s * .575, .17, 1.35, specs); g.rotation.y = s * .16; put(RIM, frame, 0, 0, -.05, g); span(put(ROD, frame, 0, 0, 0, specs), V(s * 1.13, .42, 1.3), V(s * 1.36, .2, .1), .06); quiet(put(new T.CircleGeometry(.5, 4, PI / 4), flat('#dff6ff', { opacity: .12 }), 0, 0, .02, g)).scale.set(1.2, 1, 1); const o = live(quiet(sheet(tin('snack glare', () => flat('#ffffff', { map: canvasTex(256, 288, g => { const r = g.createRadialGradient(128, 150, 20, 128, 150, 128); r.addColorStop(0, '#fff9d8'); r.addColorStop(.6, '#fff3c0c0'); r.addColorStop(1, '#fff3c000'); g.fillStyle = r; g.fillRect(0, 0, 256, 288); drawSnack(g, 128, 158, .95); }) })), .62, .7, -.02, -.02, .07, g))); o.renderOrder = 4; return o; });
      const bridge = rod(frame, .06, .22, 0, .3, 1.44, specs); bridge.rotation.z = PI / 2; bake(specs);
      // slouchy coral beanie with a folded cuff and a prompt on the patch
      const hat = live(group(0, .82, -.06, h)); hat.rotation.order = 'YXZ'; const n = 30;
      put(bend(bend(ribbed(new T.LatheGeometry(knit.getSpacedPoints(26), 150, PI, PI * 2), n, '#c23c27', '#ee5b42'), rib(n, .022)), slouch, true), paint('#ffffff'), 0, .3, 0, hat);
      put(bend(ribbed(turned([[1.3, -.06], [1.42, -.1], [1.5, .06], [1.53, .28], [1.5, .5], [1.42, .64], [1.3, .6]], 150, 16), n, '#d24a33', '#f7795f'), rib(n, .016), true), paint('#ffffff'), 0, 0, 0, hat);
      put(plate(.92, .56, .05, .1), ink, 0, .29, 1.5, hat); const prompt = canvasTex(256, 150, g => { g.lineCap = g.lineJoin = 'round'; g.lineWidth = 21; g.strokeStyle = '#7ee08f'; g.beginPath(); g.moveTo(62, 40); g.lineTo(106, 74); g.lineTo(62, 108); g.stroke(); });
      quiet(sheet(flat('#ffffff', { map: prompt, depthWrite: true }), .88, .52, 0, .29, 1.585, hat)); const cursor = live(quiet(sheet(flat('#7ee08f', { depthWrite: true }), .27, .075, .13, .16, 1.588, hat)));
      const litter = bits(new T.DodecahedronGeometry(.13, 0), actor('#ffffff'), 44, hat); bake(hat);
      // one white earbud, in the right ear
      orb(white, -1.5, -.02, .16, .15, .15, .15, h); const stem = orb(white, -1.53, -.28, .26, .075, .3, .08, h); stem.rotation.x = -.25;
      return { eyes, brows, browY: .7, browTilt: 0, mouth, hat, specs, glare, beard, litter, cursor };
    },
  });

  // Josh Salami: one thick slice of salami, round black glasses, a loud shirt
  const sliceTex = canvasTex(1024, 1024, (g, S) => {
    wash(g, '#7d1f2e', S, S); dot(g, '#8a2433', 512, 512, 484); dot(g, '#d2596a', 512, 512, 458);
    for (let i = 0; i < 260; i++) { const a = rnd(i) * 7, r = Math.sqrt(rnd(i + 400)) * 440; dot(g, i % 2 ? '#c64c5e90' : '#de6c7c90', 512 + Math.cos(a) * r, 512 + Math.sin(a) * r, 8 + rnd(i + 700) * 22, 6 + rnd(i + 800) * 12, a); }
    [[-265, -270, 58, 36, -.7], [-20, -385, 54, 32, .1], [255, -285, 60, 37, .7], [-395, -40, 34, 56, .1], [398, 30, 34, 58, -.1], [-330, 232, 48, 30, .7], [325, 245, 50, 32, -.6], [120, -400, 22, 16, .3], [-150, -330, 20, 14, 0], [-60, 416, 46, 20, .1], [160, 395, 22, 15, 0], [-400, 120, 18, 24, 0], [395, -130, 22, 28, .2], [385, 160, 15, 13, 0], [-350, -165, 18, 15, 0], [10, -300, 17, 13, .4]].forEach(([x, y, a, b, t]) => { dot(g, '#b8455655', 512 + x + 4, 512 + y + 6, a + 5, b + 5, t); dot(g, '#f8dcd3', 512 + x, 512 + y, a, b, t); dot(g, '#fff1ea', 512 + x - a * .15, 512 + y - b * .2, a * .5, b * .4, t); });
  });
  const josh = doll({
    skin: paint('#d2596a'), sleeve: paint('#1d9a8f'), bare: true,
    dress(g) {
      wash(g, '#1d9a8f');
      for (let i = 0; i < 46; i++) { const x = (i % 12) * 88 + (i / 12 | 0) % 2 * 44 + rnd(i) * 22, y = (i / 12 | 0) * 98 + 50 + rnd(i + 9) * 24, a = rnd(i + 4) * 6; if (i % 3 === 2) dot(g, '#ff7e5f', x, y, 18); else [-.3, .3].forEach(k => dot(g, '#ffce1f', x + Math.cos(a) * 6, y + Math.sin(a) * 6 + k * 12, 34, 13, a + k)); }
      g.fillStyle = '#4a3563'; g.fillRect(0, 430, 1024, 82); g.fillStyle = '#ffce1f'; g.fillRect(0, 422, 1024, 12);
      g.fillStyle = '#0f766d'; g.fillRect(509, 90, 6, 336); [150, 222, 294, 366].forEach(y => dot(g, '#fff3dc', 526, y, 9));
      poly(g, '#c43a4b', [420, 0], [604, 0], [512, 132]); poly(g, '#3fc4b6', [420, 0], [512, 134], [452, 150], [372, 40], [372, 0]); poly(g, '#3fc4b6', [604, 0], [512, 134], [572, 150], [652, 40], [652, 0]); g.fillStyle = '#d2596a'; g.fillRect(0, 0, 1024, 14);
    },
    face(h) {
      const skin = paint('#d2596a'), R = 1.7, slice = turned([[0, -.36], [1.45, -.36], [1.62, -.3], [1.7, 0], [1.62, .3], [1.45, .36], [0, .36]], 60, 60).rotateX(PI / 2), uv = slice.attributes.uv, a = slice.attributes.position;
      for (let i = 0; i < a.count; i++) uv.setXY(i, a.getX(i) / R / 2 + .5, a.getY(i) / R / 2 + .5);
      const c = live(group(0, .35, 0, h)); put(slice, actor('#ffffff', { map: sliceTex, shininess: 60 }), 0, 0, 0, c); rod(skin, .4, .7, 0, -1.65, 0, c);
      const eyes = [-.6, .6].map(x => eye(c, x, .24, .3, .45, paint('#b84557'))), brow = plate(.96, .23, .16, .1), brows = [-.64, .64].map(x => live(put(brow, paint('#5d1420'), x, 1.1, .5, c))), mouth = lips(c, () => .39, '#5d1420', -.8);
      const specs = live(group(0, 0, 0, c)), hoop = new T.TorusGeometry(.62, .085, 10, 40), lens = new T.CircleGeometry(.6, 30); [-.63, .63].forEach(x => { put(hoop, ink, x, .24, .74, specs).castShadow = false; quiet(put(lens, tin('lens', () => flat('#dff6ff', { opacity: .14 })), x, .24, .75, specs)).renderOrder = 2; const arm = rod(ink, .06, .75, x * 2, .3, .42, specs); arm.rotation.x = PI / 2; }); const bridge = rod(ink, .07, .3, 0, .3, .76, specs); bridge.rotation.z = PI / 2;
      const crack = live(quiet(sheet(flat('#ffffff', { map: canvasTex(256, 256, g => {
        g.lineCap = g.lineJoin = 'round'; const rays = [...Array(9).keys()].map(i => { const a = i * .7 + rnd(i) * .4, pts = [[148, 108]]; for (let k = 1; k < 5; k++) pts.push([148 + Math.cos(a + (rnd(i * 9 + k) - .5) * .5) * k * 34, 108 + Math.sin(a + (rnd(i * 9 + k) - .5) * .5) * k * 34]); return pts; });
        const draw = (w, c) => { g.strokeStyle = c; g.lineWidth = w; rays.forEach(p => { g.beginPath(); p.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }); g.beginPath(); rays.concat([rays[0]]).forEach((p, k) => (k ? g.lineTo(...p[1 + k % 2]) : g.moveTo(...p[1]))); g.stroke(); };
        g.beginPath(); g.arc(128, 128, 126, 0, 7); g.clip(); draw(8, INK); draw(3.4, '#ffffff');
      }) }), 1.2, 1.2, .63, .24, .79, specs))); crack.renderOrder = 3;
      const crumb = live(orb(paint('#e2a653'), 0, 0, 0, .13, .11, .1, specs)), sweat = live(quiet(orb(paint('#bfefff'), 1.1, .9, .42, .09, .14, .07, c))); bake(specs); bake(c);
      return { eyes, brows, browY: 1.1, browTilt: 0, mouth, specs, crack, crumb, sweat, disc: c };
    },
  });
  // Josh's pointing finger, for one very important key
  const finger = live(group(0, 0, 0, josh.R.hand)); rod(paint('#d2596a'), .15, .8, 0, -.5, .02, finger); orb(paint('#d2596a'), 0, -.9, .02, .155, .16, .155, finger); quiet(orb(paint('#f3b3ab'), 0, -.86, .13, .1, .13, .05, finger)); bake(finger);

  // Unc Al: brown tweed, gold glasses, a purple hat, and a full black beard with its own reputation
  const al = doll({
    skin: paint('#d29a68'), sleeve: paint('#6b4a35'),
    dress(g) {
      wash(g, '#6b4a35'); g.lineWidth = 3; for (let x = 0; x < 1024; x += 16) for (let y = 0; y < 512; y += 10) { g.strokeStyle = (x / 16) % 2 ? '#7f5b43' : '#5a3c2a'; g.beginPath(); g.moveTo(x, y + ((x / 16) % 2 ? 0 : 8)); g.lineTo(x + 16, y + ((x / 16) % 2 ? 8 : 0)); g.stroke(); }
      g.fillStyle = '#3b2a4a'; g.fillRect(0, 404, 1024, 108); g.fillStyle = '#59392a'; g.fillRect(509, 250, 6, 154); [290, 350].forEach(y => { dot(g, '#3a2418', 534, y + 3, 13); dot(g, '#c98f5a', 534, y, 12); });
      poly(g, '#fffaf0', [410, 0], [614, 0], [512, 262]); poly(g, '#c43a4b', [492, 44], [532, 44], [546, 196], [512, 236], [478, 196]); poly(g, '#a92f41', [484, 20], [540, 20], [528, 58], [496, 58]);
      poly(g, '#85604a', [410, 0], [512, 266], [440, 208], [400, 150], [432, 140], [356, 70], [370, 0]); poly(g, '#85604a', [614, 0], [512, 266], [584, 208], [624, 150], [592, 140], [668, 70], [654, 0]);
      poly(g, '#ffce1f', [622, 196], [648, 168], [668, 192], [690, 170], [700, 200]); g.fillStyle = '#4a2f20'; g.fillRect(616, 198, 90, 7); g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 1024, 10);
    },
    face(h) {
      const skin = paint('#d29a68'), shade = paint('#c68d5a'), black = paint('#26202c'), gold = tin('gold', () => actor('#ffce1f', { shininess: 90, specular: '#8a7430' })), R = 1.3; orb(skin, 0, 0, 0, R, R * 1.05, R, h);
      [-1, 1].forEach(s => { orb(shade, s * 1.31, .02, -.05, .22, .34, .25, h); orb(black, s * 1.13, .3, .2, .19, .55, .36, h); }); orb(black, 0, .08, -.34, 1.25, 1.08, 1.08, h);
      // The beard hangs from the chin so it can swing. Its mouth moves with it
      const like = { wide: 1.27, tall: 1.12, deep: 1.05, drop: .5, point: .52, comb: 13 }, beard = beardOf(h, -.3, .32, like, '#1d1923', '#4a4156'), mouth = lips(beard, (x, y) => 1.06 - x * x * .35, '#5d2a22', -.46); moustache(paint('#4a4157'), beard); bake(beard);
      orb(shade, 0, .02, 1.36, .27, .32, .32, h); quiet(orb(paint('#e6b98a'), -.09, .13, 1.62, .08, .07, .05, h));
      const eyes = [-.48, .48].map(x => eye(h, x, .34, .94, .4, shade)), brows = [-.5, .5].map(x => { const b = live(group(x, .98, 1.3, h)), m = paint('#1b1621'); orb(m, 0, 0, 0, .42, .13, .15, b); orb(m, x * .5, -.05, -.05, .2, .1, .12, b); return bake(b); });
      const hoop = new T.TorusGeometry(.53, .062, 10, 36); [-.52, .52].forEach(x => { put(hoop, gold, x, .33, 1.4, h).castShadow = false; const t = rod(gold, .045, 1.05, x * 2.18, .38, .9, h); t.rotation.set(PI / 2, 0, x * .4); }); const bar = quiet(rod(gold, .05, .16, 0, .42, 1.42, h)); bar.rotation.z = PI / 2;
      const hat = live(group(0, 1.1, -.04, h)), brim = turned([[.9, -.05], [1.5, -.07], [2.02, -.02], [2.07, .04], [2.02, .1], [1.5, .07], [.9, .07]], 50);
      put(bend(brim, (x, y, z) => [x, y + .16 * x * x / 2 - (z > 0 ? .01 : .05) * z * z, z], true), paint('#3b2a4a'), 0, 0, 0, hat);
      put(bend(turned([[1.24, 0], [1.2, .5], [1.1, 1.05], [.86, 1.3], [0, 1.3]]), (x, y, z) => { const k = clamp(y / 1.3); return [x * (1 - .24 * k * clamp(z + .2)), y - .34 * k * k * Math.exp(-x * x * 7), z]; }, true), paint('#5d477a'), 0, 0, 0, hat);
      rod(gold, 1.235, .42, 0, .42, 0, hat); const f = new T.Shape(); f.moveTo(0, 0); f.quadraticCurveTo(.5, .7, .18, 1.6); f.quadraticCurveTo(-.4, .9, 0, 0);
      put(new T.ExtrudeGeometry(f, { depth: .05, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 1 }), paint('#e8382f'), 1.12, .16, .35, hat).rotation.set(-.1, .3, -.32); hat.children.forEach(quietShadow); bake(hat);
      return { skin, eyes, brows, browY: .98, browTilt: -.12, mouth, hat, beard };
    },
  });
  const radio = live(group(0, 0, 0, al.R.hand)); { const b = paint(INK); put(plate(.74, 1.35, .36, .14), b, 0, .06, .04, radio); rod(b, .07, .95, .22, 1.1, .22, radio); orb(paint('#e8382f'), .22, 1.6, .22, .1, .1, .1, radio); board(paint('#7cc6ee'), .46, .3, .04, 0, .38, .44, radio); [0, .1, .2].forEach(y => board(paint('#8a7a9a'), .42, .05, .04, 0, .1 - y, .44, radio)); ; [0, 1, 2, 3].forEach(i => orb(al.skin, .02, -.18 - i * .17, .42, .36, .1, .13, radio)); orb(al.skin, -.42, -.4, .2, .14, .36, .24, radio); bake(radio); }

  // ---------- the toddlers
  const KID = turned([[0, 0], [.72, 0], [.86, .14], [.88, .75], [.74, 1.4], [.45, 1.75], [.3, 1.85]], 30), GRIN = new T.CircleGeometry(1, 24, PI, PI), CURL = new T.TorusGeometry(.2, .09, 8, 18, 4.6), wine = tin('grin', () => mat('#7c2430', cast, { side: T.DoubleSide }));
  // A small face: two big eyes and a grin with a tooth or two in it
  const small = (head, skin, z, r = 1, teeth = 1) => {
    const eyes = [-.36, .36].map(x => { const e = live(group(x * r, .06, z, head)); e.scale.setScalar(r); quiet(orb(white, 0, 0, 0, .27, .3, .2, e)); const p = live(group(0, 0, .14, e)); quiet(orb(ink, 0, 0, 0, .16, .185, .08, p)); quiet(orb(white, -.05, .07, .075, .05, .055, .02, p)); bake(p); const l = live(group(0, 0, 0, e)); quiet(put(CAP, skin, 0, 0, 0, l)); quiet(put(LASH, ink, 0, 0, 0, l)); l.scale.set(.295, .325, .235); bake(l); bake(e); return { p, l }; });
    const mouth = live(group(0, -.34, z + .195, head)); quiet(put(GRIN, wine, 0, 0, 0, mouth)); teeth > 1 ? [-.2, .2].forEach(x => quiet(board(white, .32, .34, .06, x, -.17, .03, mouth))) : quiet(board(white, .34, .36, .06, -.1, -.18, .03, mouth)); if (teeth > 1) quiet(orb(paint('#e8786a'), 0, -.72, .01, .5, .24, .05, mouth)); bake(mouth);
    return ({ lid = .1, gx = 0, gy = 0, grin = .26, gape = .26 }) => { eyes.forEach(e => { e.l.rotation.x = lerp(-1.05, 1.1, lid); e.p.position.set(gx * .1, gy * .1, .14); }); mouth.scale.set(grin, gape, 1); };
  };
  const stand = (g, head, { x = 0, y = 0, z = 0, turn = 0, tip = 0, lean = 0, yaw = 0, nod = 0, roll = 0, s = 1 }) => { g.visible = true; g.position.set(x, y, z); g.rotation.set(lean, turn, tip, 'YXZ'); g.scale.setScalar(s); head.rotation.set(nod, yaw, roll, 'YXZ'); };
  // Everyone but Marr wears a raptor onesie: a slim hood with a feather crest, the face looking out of the mouth. The same child has the same suit everywhere.
  // [skin, hair, suit, dark stripes, crest]
  const SUITS = { orange: ['#f2b284', '#e07b2a', '#ff8a1f', '#d9620b', '#e8382f'], teal: ['#a9694a', '#2b1637', '#22b8b0', '#138a86', '#ffce1f'], purple: ['#f6cba6', '#b9822c', '#a878ea', '#7b46c9', '#ff7eb0'], blue: ['#7d4a30', '#2b1637', '#3f9df0', '#1f6fc4', '#ffce1f'], pink: ['#f2b284', '#5b3a1e', '#ff7eb0', '#d9568c', '#ffce1f'] };
  const pea = shape(new T.SphereGeometry(1, 16, 10)), stripe = shape(new T.SphereGeometry(1, 12, 6)), felt = paint('#fff0cf'), HOOK = bend(turned([[.2, 0], [.25, .3], [.2, .66], [.1, .92], [0, 1]], 12, 8), (x, y, z) => [x, y, z + y * y * .5]);   // a soft hook claw: it stands on 0 and curls forward
  const hook = (x, y, z, s, rx, ry, rz, p) => { const o = put(HOOK, felt, x, y, z, p); o.scale.setScalar(s); o.rotation.set(rx, ry, rz); return o; };
  const HOOD = new T.SphereGeometry(1, 54, 14, 0, PI * 2, .93, PI - .93).rotateX(PI / 2), RIM = new T.TorusGeometry(1, .13, 8, 36), FEATHER = turned([[0, 0], [.13, .12], [.21, .42], [.13, .76], [0, 1]], 14, 9);
  const SNOUT = bend(new T.SphereGeometry(1, 26, 20).rotateX(PI / 2), (x, y, z) => { const k = clamp(z * .5 + .5); return [x * (1 - .36 * k), y * (1 - .16 * k) - .28 * k * k, z]; });
  // A striped tail along a path: way(k) is where its middle is, from 0 at the root to 1 at the tip
  const tail = (one, two, r, way, p) => {
    const at = V(0, 0, 0), to = V(0, 0, 0), n = V(0, 0, 0), b = V(0, 0, 0), side = V(1, 0, 1), geo = shaded(new T.CylinderGeometry(1, 1, 1, 14, 30), one, two, (x, y) => (Math.sin((.5 - y) * 25 - 2.6) > .25 ? 1 : 0));
    put(bend(geo, (x, y, z) => { const k = .5 - y, w = r * (.08 + (1 - k) ** .75); at.set(...way(k)); to.set(...way(k + .01)).sub(at).normalize(); n.crossVectors(side, to).normalize(); b.crossVectors(to, n); return [at.x + (b.x * x + n.x * z) * w, at.y + (b.y * x + n.y * z) * w, at.z + (b.z * x + n.z * z) * w]; }), white, 0, 0, 0, p);
  };
  const banded = (geo, one, two, f, p) => put(shaded(geo.clone(), one, two, f), white, 0, 0, 0, p);
  const kid = ([skinC, hairC, suitC, deepC, crestC], style) => {
    const g = group(), skin = paint(skinC), hair = paint(hairC), suit = paint(suitC), deep = paint(deepC), wineRed = paint('#5d1420'), head = live(group(0, 2.5, 0, g)), body = live(group(0, 0, 0, g)), limbs = live(group(0, 0, 0, g));
    // the suit: striped sides, a cream belly, sleeves with felt claws, a tail
    banded(KID, suitC, deepC, (x, y, z) => (Math.abs(Math.atan2(x, z)) > 1.5 && Math.sin(y * 11 + .6) > .3 ? 1 : 0), body); orb(felt, 0, .74, .62, .56, .7, .34, body); const line = paint('#' + new T.Color('#fff0cf').lerp(new T.Color(deepC), .55).getHexString());
    [.42, .72, 1.02].forEach(y => { stripe(line, 0, y, .62 + .335 * Math.sqrt(1 - ((y - .74) / .7) ** 2), .36, .035, .03, body); }); [-1, 1].forEach(s => { [[.38, .88], [.72, .88], [1.06, .82]].forEach(([y, w]) => { stripe(deep, s * Math.sin(.98) * w, y, Math.cos(.98) * w, .25, .055, .05, body).rotation.set(0, s * .98, s * .16); }); });
    [-1, 1].forEach(s => { span(put(ROD, suit, 0, 0, 0, limbs), V(s * .5, 1.18, .1), V(s * 1.08, 1.3, .5), .21); pea(suit, s * 1.12, 1.36, .54, .27, .27, .27, limbs); [-.5, 0, .5].forEach(a => hook(s * 1.13 + a * .3, 1.5, .6, .4, .1, 0, -a, limbs)); });
    tail(suitC, deepC, .42, k => [k * k * 1.35, .42 + k ** 2.2 * 1.35, -.5 - Math.sin(k * 1.7) * 1.15], limbs);
    // the hood, and the face looking out of its mouth
    orb(skin, 0, 0, 0, .98, .94, .94, head); const hood = banded(HOOD, suitC, deepC, (x, y, z) => (z < .4 && z > -.45 && Math.abs(y) < .72 && Math.cos(Math.atan2(y, x) * 10) > .35 ? 1 : 0), head); hood.scale.set(1.22, 1.2, 1.16); hood.position.z = -.1;
    put(RIM, wineRed, 0, -.02, .56, head).scale.set(.84, .86, 1); put(RIM, suit, 0, -.02, .56, head).scale.set(1, 1, 1.1); orb(suit, 0, -.98, .5, .74, .2, .42, head);
    orb(suit, 0, 1, .08, .86, .7, .76, head); const snout = put(SNOUT, suit, 0, .93, .52, head); snout.scale.set(.7, .36, .98);
    [[1.6, .5, .3], [1.44, .67, .2], [1.2, 1, .3]].forEach(([y, z, w]) => { quiet(stripe(deep, 0, y, z, w, .05, .07, head)).rotation.x = -.5; });
    [-1, 1].forEach(s => {
      [[.2, .56, 1.12, .3, 0], [.52, .5, .98, .3, .12], [.8, .28, .74, .28, .5]].forEach(([x, y, z, h, a]) => { cone(white, s * x, y - .06, z, .11, h, .09, head).rotation.set(PI, 0, s * a); }); [[.27, -.78, .8], [.66, -.62, .74]].forEach(([x, y, z]) => cone(white, s * x, y, z, .11, .25, .09, head).rotation.z = s * x * .3);
      orb(paint('#ffce1f'), s * .5, 1.24, .63, .26, .27, .25, head); quiet(pea(ink, s * .53, 1.24, .86, .065, .18, .05, head)).rotation.y = s * .15; pea(deep, s * .53, 1.46, .64, .32, .09, .24, head).rotation.z = -s * .28; quiet(pea(ink, s * .17, .78, 1.43, .06, .045, .04, head));
      [.5, .1, -.3].forEach(a => { quiet(stripe(deep, s * Math.cos(a) * 1.03, Math.sin(a) * 1.03 - .02, .66, .14, .055, .07, head)).rotation.z = s * a; });
      quiet(pea(paint('#f28a7a'), s * .6, -.26, .7, .17, .11, .08, head)).rotation.y = s * .7;
      const f = put(FEATHER, paint(crestC), s * .3, 1.34, 0, head); f.scale.set(1.1, .76, .6); f.rotation.set(-.1, 0, -s * .66);
    }); put(FEATHER, paint(crestC), 0, 1.46, .04, head).scale.set(1.15, .67, .6); quiet(pea(skin, 0, -.1, .95, .11, .09, .1, head));
    // hair peeks out under the hood, each in their own way
    if (style === 0) [-.42, -.14, .14, .42].forEach(x => pea(hair, x, .52 - Math.abs(x) * .22, .76 - Math.abs(x) * .16, .2, .16, .16, head));
    if (style === 1) [[-.3, .5, .3, .5], [.24, .54, .34, -.4]].forEach(([x, y, w, a]) => { pea(hair, x, y, .74, w, .15, .18, head).rotation.z = a; });
    if (style === 2) { pea(hair, 0, .56, .7, .5, .14, .2, head); const c = put(CURL, hair, .1, .46, .9, head); c.rotation.z = -1; c.scale.set(.75, .75, .75); }
    const act = small(head, skin, .74); bake(head); bake(body); bake(limbs);
    // tucked: only the head shows, for a child in bed or behind the window
    return { g, head, body, pose(p) { stand(g, head, p); body.visible = !p.tucked; limbs.visible = !p.tucked; act(p); } };
  };
  const kids = [kid(SUITS.orange, 1), kid(SUITS.teal, 0), kid(SUITS.purple, 2), kid(SUITS.blue, 1), kid(SUITS.pink, 0)];


  // Marr: a toddler in a T. rex onesie. The face looks out from between the jaws, and the top jaw can open
  const marr = (() => {
    const g = group(), body = live(group(0, 0, 0, g)), head = live(group(0, 2.62, .1, g)), jaw = live(group(0, .35, -1, head)), C = { top: paint('#4bbf62'), mid: paint('#3aa94e'), deep: paint('#2f9440'), dark: '#1f7031', claw: paint('#fff3dc'), arm: paint('#5fd077'), spike: paint('#ff8a1f') };
    put(KID, C.mid, 0, 0, 0, body); orb(paint('#ffe08a'), 0, .8, .7, .6, .74, .22, body);
    [-1, 1].forEach(s => { chunk(C.deep, s * .46, .2, .42, .42, .22, .52, body); [-.2, 0, .2].forEach(x => { cone(C.claw, s * .46 + x, .1, .98, .1, .26, .1, body).rotation.x = PI / 2; }); });
    put(shaded(bend(new T.CylinderGeometry(.03, .72, 1, 18, 26), (x, y, z) => { const k = y + .5, a = k * 1.25; return [x + k * k * .9, .55 + 1.5 * k ** 2.4 + z * Math.sin(a), -.35 - 2.3 * k * (1 - k * .18) + z * Math.cos(a)]; }, true), '#2f9440', C.dark, (x, y, z) => (Math.sin(z * 9) > .55 ? 1 : 0)), white, 0, 0, 0, body);
    const tag = sheet(actor('#ffffff', { map: canvasTex(260, 165, g => { g.fillStyle = '#e8382f'; g.beginPath(); g.moveTo(24, 0); g.lineTo(236, 0); g.quadraticCurveTo(260, 0, 260, 24); g.lineTo(260, 141); g.quadraticCurveTo(260, 165, 236, 165); g.lineTo(24, 165); g.quadraticCurveTo(0, 165, 0, 141); g.lineTo(0, 24); g.quadraticCurveTo(0, 0, 24, 0); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(0, 48, 260, 86); dot(g, '#ffffff', 24, 134, 24, 28); dot(g, '#ffffff', 236, 134, 24, 28); g.fillRect(20, 120, 220, 42); [52, 104, 156, 190].forEach((x, i) => g.fillRect(x, 20, [40, 40, 22, 22][i], 11)); g.font = '900 92px Grandstander, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText('Marr', 130, 112); }), transparent: true }), .96, .61, .02, .78, .95, body); tag.rotation.set(-.08, 0, .1);
    const arms = [-1, 1].map(s => { const a = live(group(s * .68, 1.12, .4, body)); orb(C.arm, 0, -.02, .26, .17, .17, .38, a); [-.09, .09].forEach(x => { cone(C.claw, x, -.02, .68, .075, .22, .075, a).rotation.x = PI / 2; }); return bake(a); });
    // hood, jaws and the face between them
    const skin = paint('#f6cba6'); chunk(C.deep, 0, .1, -.5, 1.5, 1.5, .95, head); chunk(paint('#5d1420'), 0, -.08, -.02, 1.3, 1.12, .68, head); orb(skin, 0, -.04, .16, 1, .92, .74, head); chunk(C.mid, 0, -1.16, .28, 1.46, .4, 1, head);
    [-1, 1].forEach(s => { [[1.12, .8, .5], [.68, 1.08, .42]].forEach(([x, z, h]) => cone(white, s * x, -.68, z, .15, h, .13, head)); quiet(orb(paint('#ec7a6a'), s * .62, -.3, .7, .17, .12, .08, head)).rotation.y = s * .7; const b = quiet(orb(paint('#8f5a28'), s * .37, .44, .84, .22, .055, .06, head)); b.rotation.z = s * .28; });
    quiet(orb(paint('#e8ad80'), 0, -.12, .9, .1, .08, .08, head)); const act = small(head, skin, .7, 1.05, 2);
    const J = (x, y, z) => [x, y - .35, z + 1]; chunk(C.top, ...J(0, 1.32, .2), 1.62, .7, 1.12, jaw);
    [-1, 1].forEach(s => {
      [[1.34, .55, .62, .19], [.98, 1.05, .56, .18], [.52, 1.16, .42, .15]].forEach(([x, z, h, r]) => { cone(white, ...J(s * x, .66 - h * .32, z), r, h, r * .8, jaw).rotation.x = PI; });
      orb(paint('#ffce1f'), ...J(s * .86, 1.62, 1.12), .34, .34, .3, jaw); quiet(orb(ink, ...J(s * .83, 1.6, 1.4), .13, .15, .06, jaw)); const b = orb(C.deep, ...J(s * .88, 1.9, 1.2), .5, .14, .24, jaw); b.rotation.z = s * .34; quiet(orb(paint('#1f5f2c'), ...J(s * .4, 1.2, 1.3), .13, .085, .05, jaw));
      cone(C.spike, ...J(s * .66, 2.2, .1), .34, .72, .26, jaw).rotation.z = -s * .18;
    }); cone(C.spike, ...J(0, 2.3, .2), .4, .86, .3, jaw); [[-.75, 1.95, .7], [-1.35, 1.4, .6]].forEach(([z, y, h]) => { cone(C.spike, 0, y, z, .28, h, .34, head).rotation.x = -.7; });
    jaw.traverse(o => { if (o.isMesh) o.castShadow = false; }); bake(jaw); bake(head); bake(body);
    return { g, head, body, pose(p) { stand(g, head, p); act(p); jaw.rotation.x = -(p.open || 0) * .42; arms.forEach((a, i) => { a.rotation.set(-.2 + pick(p.paw || 0, i), (i ? 1 : -1) * .85, 0); }); } };
  })();

  // A raptor sleeve with three felt claws that can fold round the edge of a door, one finger at a time. The palm comes round with the middle finger. Orange has a bandage, and a last claw that is all stuffing and flops
  const paw = ([, , suitC, deepC], who) => { const g = group(), m = paint(suitC), deep = paint(deepC), f = [0, 1, 2].map(i => { const o = live(group(0, 0, 0, g)), l = [.4, .46, .38][i], limp = !who && i === 2; orb(m, 0, 0, 0, l, .2, .19, o);
      hook(-l * .72, limp ? -.03 : .03, .02, .5, .35, 0, PI / 2 + (limp ? 1.05 : 0), o); if (i === 1) { orb(m, .42, -.02, -.1, .3, .56, .24, o); [.22, -.04, -.3].forEach(y => { stripe(deep, .56, y, .06, .13, .05, .07, o).rotation.set(0, .5, .1); }); if (!who) { const b = put(ROD, paint('#ff7eb0'), -.02, 0, 0, o); b.scale.set(.215, .24, .205); b.rotation.z = PI / 2; pea(white, -.02, .03, .2, .06, .06, .02, o); } }
      return bake(o); });
    return { g, grab(x, y, z, turn, k) { g.visible = k > 0; g.position.set(x, y, z); g.rotation.y = turn; f.forEach((o, i) => { const e = ramp(k, i * .2, i * .2 + .5); o.position.set(lerp(.45, -.22, e), -i * .38, lerp(-.15, .19, e)); o.rotation.set(0, lerp(1.7, 0, e), (1 - i) * -.14); }); } }; };
  const paws = [SUITS.orange, SUITS.blue, SUITS.purple, SUITS.teal].map(paw);


  // ---------- props
  // The snack: seven layers on a stand, on a low table
  const TOP = 1.95, table = group(); rod(paint('#fff3dc'), 2.5, .3, 0, 1.3, 0, table); rod(paint('#ffce1f'), 2.53, .14, 0, 1.24, 0, table); [0, 1, 2].forEach(i => { const a = i * 2.1 + .5, l = rod(paint('#2386e0'), .24, 1.4, Math.sin(a) * 1.8, .55, Math.cos(a) * 1.8, table); l.rotation.set(Math.cos(a) * -.14, 0, Math.sin(a) * .14); });
  put(turned([[0, 0], [.85, 0], [.8, .1], [.3, .18], [.3, .3], [1.2, .36], [1.85, .42], [1.88, .5], [0, .47]]), paint('#ffffff'), 0, 1.45, 0, table);
  const layer = (geo, m, y, turn = 0) => { const o = live(put(geo, m, 0, y, 0, table)); o.rotation.y = turn; return { o, y, turn }; };
  const ripple = (r, h, n, amp) => bend(new T.CylinderGeometry(r, r * .97, h, 90, 3), (x, y, z) => { const a = Math.atan2(x, z), k = Math.min(1, Math.hypot(x, z) / r); return [x * (1 + Math.sin(a * n) * .03), y + Math.sin(a * n) * amp * k * k * k, z * (1 + Math.sin(a * n) * .03)]; });
  const droop = bend(new T.BoxGeometry(2.75, .17, 2.75, 12, 1, 12), (x, y, z) => [x, y - .07 * Math.max(0, Math.hypot(x, z) - 1.15) ** 2 * 5, z]), biscuit = slab(2.55, .42, 2.55, .5, .1);
  const rind = actor('#8a2433', { shininess: 60 }), meat = canvasTex(256, 256, g => { wash(g, '#d2596a', 256, 256); for (let i = 0; i < 16; i++) dot(g, '#f8dcd3', rnd(i) * 256, rnd(i + 40) * 256, 10, 7, i); }), cut = actor('#ffffff', { map: meat });
  const layers = [
    layer(biscuit, paint('#dd9b45'), TOP, .12), layer(ripple(1.62, .1, 11, .12), paint('#6cc04a'), TOP + .56), layer(droop, paint('#ffce1f'), TOP + .78, .8), layer(new T.CylinderGeometry(1.42, 1.42, .3, 40), [rind, cut, cut], TOP + 1.04),
    layer(slab(2.2, .4, 2.2, .9, .1), paint('#dd9b45'), TOP + 1.2, .4), layer(new T.CylinderGeometry(1.12, 1.16, .32, 36), paint('#ee4a38'), TOP + 1.77), layer(turned([[0, 0], [.92, 0], [1.06, .2], [.8, .42], [.62, .5], [.68, .66], [.4, .86], [.2, 1], [0, 1.08]]), paint('#fff6e4'), TOP + 1.93),
  ]; bake(table);
  const flag = group(); { const p = new T.Shape(); p.moveTo(0, 0); p.lineTo(1.1, -.36); p.lineTo(0, -.72); rod(paint('#8f5a35'), .045, 1.7, 0, .15, 0, flag); orb(paint('#ffce1f'), 0, 1.02, 0, .09, .09, .09, flag); put(new T.ExtrudeGeometry(p, { depth: .05, bevelEnabled: false }), paint('#e8382f'), .03, .96, -.025, flag); orb(paint('#ffce1f'), .34, .6, .03, .14, .14, .03, flag); bake(flag); }
  // What the snack becomes
  const crumbs = bits(new T.DodecahedronGeometry(.15, 0), actor('#ffffff'), 90), squares = bits(new T.BoxGeometry(.62, .1, .5), actor('#ffce1f'), 16), coins = bits(new T.CylinderGeometry(.36, .36, .09, 20), [rind, cut, cut], 14), CRUMB = i => ['#e2a653', '#c98634', '#f3cf8e', '#fff6e4', '#e2a653', i % 2 ? '#6cc04a' : '#ee4a38'][i % 6];
  for (let i = 0; i < 90; i++) crumbs.tint(i, CRUMB(i));
  // and where some of it ends up: all over a beanie
  for (let i = 0; i < 44; i++) { const a = rnd(i + 5) * PI * 2, s = .55 + rnd(i) * .8, k = .42 + rnd(i + 60) * .55; billy.litter.tint(i, CRUMB(i)); if (i < 22) { const p = knit.getPointAt(k), [x, y, z] = slouch(Math.sin(a) * p.x, p.y, Math.cos(a) * p.x); billy.litter.at(i, x * 1.03, y + .33, z * 1.03, i, i * 2, 0, s); } else billy.litter.at(i, Math.sin(a) * (1.46 + rnd(i + 9) * .08), .62 + rnd(i + 30) * .08, Math.cos(a) * (1.46 + rnd(i + 9) * .08), i, i * 2, 0, s * .9); }
  const dust = flat('#fff3dc', { opacity: .94 }), puffs = bits(SPHERE, dust, 14); quiet(puffs.o);
  const spiky = (n, a, b) => { const s = new T.Shape(); for (let i = 0; i <= n * 2; i++) { const r = i % 2 ? a : b * (i % 4 ? .8 : 1), k = i / n * PI; i ? s.lineTo(Math.sin(k) * r, Math.cos(k) * r) : s.moveTo(0, r); } return new T.ShapeGeometry(s); };
  const pow = group(); quiet(put(spiky(13, 1.7, 3.6), flat('#ff8a1f', { opacity: 1 }), 0, 0, 0, pow)); quiet(put(spiky(13, 1.3, 2.7), flat('#fff6c8', { opacity: 1 }), 0, 0, .05, pow));
  // The path of a falling spade, there and gone
  const swoosh = quiet(put(new T.RingGeometry(2.9, 4.9, 30, 1, -.05, 1.5), flat('#fff6dc', { map: canvasTex(128, 128, g => { const r = g.createRadialGradient(64, 64, 34, 64, 64, 64); r.addColorStop(0, '#ffffff00'); r.addColorStop(1, '#ffffffff'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }) }), 0, 0, 0, root));
  const glint = quiet(put(spiky(4, .12, 1), flat('#ffffff', { opacity: 1 }), 0, 0, 0, root)); glint.renderOrder = 6;
  const rays = quiet(sheet(flat('#ffffff', { map: canvasTex(512, 512, g => { const r = g.createRadialGradient(256, 256, 20, 256, 256, 250); r.addColorStop(0, '#fff3b0ff'); r.addColorStop(.5, '#ffe58ab0'); r.addColorStop(1, '#ffe58a00'); g.fillStyle = r; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(256, 256); g.arc(256, 256, 250, i / 14 * PI * 2, (i + .5) / 14 * PI * 2); g.fill(); } }) }), 30, 30, 0, 0, 0, root));

  // The toy spade: grip at the origin, blade hanging down
  const spade = group(), SPADE = .8; { const y = paint('#ffce1f'), r = paint('#e8382f'); rod(y, .15, .95, 0, 0, 0, spade).rotation.z = PI / 2; rod(y, .13, 1.9, 0, -.95, 0, spade);
    // the blade: square shoulders, a round tip, dished across and a touch thinner at the rim
    const blade = bend(new T.BoxGeometry(2, 1, 1, 16, 22, 1), (u, v, w) => { const k = .5 - v, round = Math.max(0, (k - .45) / .55) * PI / 2, x = u * (.93 + Math.min(k, .45) * .2) * Math.max(.02, Math.cos(round)); return [x, -(k < .45 ? k / .45 * 1.2 : 1.2 + 1.25 * Math.sin(round)), w * .22 * (1 - .45 * u ** 4) + .2 * x * x]; });
    put(blade, r, 0, -1.7, 0, spade); rod(r, .2, .6, 0, -1.72, 0, spade); [-1, 1].forEach(s => orb(r, 0, -2.05, s * .1, .15, .95, .08, spade)); bake(spade); spade.scale.setScalar(SPADE); }
  // Billybob's sandbox
  const box = group(); { const wood = dull('#b9774a'), sand = dull('#f0cb85'), wet = dull('#dfae5e'); [[0, 4.2, 13, .7], [0, -4.2, 13, .7]].forEach(([x, z, w, d]) => board(wood, w, 1.1, d, x, .3, z, box)); [-6.4, 6.4].forEach(x => board(wood, .7, 1.1, 8.6, x, .3, 0, box)); board(sand, 12.4, .8, 8, 0, .1, 0, box); [[-3.4, 1.4, 2.2, 1.1], [3.6, -1.6, 2.6, 1.3], [1, 1.8, 1.6, .6]].forEach(([x, z, r, h]) => orb(sand, x, .4, z, r, h, r * .8, box)); [[-3.9, -1.8], [-1.6, -2.4]].forEach(([x, z]) => { rod(sand, .95, 1.7, x, 1.2, z, box); const c = put(CAP, wet, x, 2, z, box); c.scale.set(1.05, .9, 1.05); }); put(turned([[0, 0], [.7, 0], [1, 1.5], [1.08, 1.55], [.95, 1.5], [.68, .1], [0, .1]]), dull('#2386e0'), 4.3, .5, 2, box); bake(box); }
  const grains = bits(new T.IcosahedronGeometry(.06, 0), paint('#d9a95c'), 40);
  // Every stand-off needs a tumbleweed. This is a daycare, so it is yarn
  const yarn = group(); orb(paint('#7b46c9'), 0, 0, 0, .9, .9, .9, yarn); { const g = new T.TorusGeometry(.9, .07, 6, 34), m = paint('#a678ea'); [[0, 0], [.5, .4], [1.1, .2], [1.6, .9], [.8, 1.4], [2.2, .5]].forEach(([a, b]) => { put(g, m, 0, 0, 0, yarn).rotation.set(a, b, a * b); }); bake(yarn); }

  // Nap time: a mat, a pillow and a blanket each, and one bear
  const nap = group(), beds = [['#7cc6ee', '#2386e0', '#a9dcf7'], ['#ffb3c7', '#ffce1f', '#fff0a8'], ['#b8e6a8', '#ff8a1f', '#ffc68a'], ['#ffd98a', '#7b46c9', '#b793ec'], ['#ffb3a8', '', '']].map(([mat, cover, fold], i) => {
    const g = group(0, 0, 0, nap); if (i === 4) { put(slab(4.6, .5, 6, .5), paint(mat), 0, -.3, .4, g); return { g: bake(g) }; }
    put(slab(6.6, .5, 3.5, .5), paint(mat), -1.4, -.3, 0, g); chunk(paint('#fffaf0'), -3.1, .5, 0, 1.05, .38, 1.3, g); const c = live(group(-.25, .2, .1, g)); chunk(paint(cover), 0, .95, 0, 1.6, 1.2, 1.45, c); chunk(paint(fold), -1.3, .98, 0, .32, 1.24, 1.5, c);
    const [, , suit, deep] = Object.values(SUITS)[i]; pea(paint(suit), -1.2, 1.2, 1.52, .42, .3, .24, c); [0, 1, 2].forEach(k => hook(-.96 + k * .02, 1.38 - k * .18, 1.58, .4, .3, 0, -1.4 - k * .16, c));   // a paw on the blanket, and a tail out of the end of it
    tail(suit, deep, .34, k => [.9 + Math.sin(k * 1.9) * 1.5, .42 + k ** 2.4 * 1.1, .3 + k * k * .9], g); bake(c); bake(g); return { g, c };
  });
  const teddy = group(0, 0, 0, nap); { const b = paint('#b9774a'), l = paint('#e8c49a'), t = teddy; orb(b, 0, 0, 0, .75, .8, .65, t); orb(l, 0, 0, .35, .45, .5, .4, t); orb(b, 0, 1.15, .05, .62, .56, .55, t); orb(l, 0, 1.02, .5, .26, .2, .2, t); quiet(orb(ink, 0, 1.1, .69, .09, .06, .05, t)); [-1, 1].forEach(s => { orb(b, s * .48, 1.6, 0, .22, .22, .14, t); orb(b, s * .5, -.5, .55, .28, .28, .42, t); orb(b, s * .72, .2, .2, .2, .42, .22, t).rotation.z = s * .6; quiet(orb(ink, s * .22, 1.25, .56, .07, .07, .04, t)); }); bake(t); }
  const zed = canvasTex(128, 128, g => { g.font = '900 120px Grandstander, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.lineJoin = 'round'; g.strokeStyle = '#fffaf0'; g.strokeText('z', 64, 58); g.fillStyle = INK; g.fillText('z', 64, 58); });
  const zeds = [...Array(8).keys()].map(() => quiet(sheet(flat('#ffffff', { map: zed }), 1, 1, 0, 0, 0, nap)));

  // Josh's office, a long way off to the side. The card must match the caption of this beat in intro.js
  const DEN = 320, den = group(DEN, 0, 0), words = (g, c, size, x, ...rows) => { g.fillStyle = c; g.font = `900 ${size}px Grandstander, "Arial Black", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; rows.forEach(([t, y]) => g.fillText(t, x, y)); };
  const tub = live(group(0, 0, 0, den)), lid = live(group(0, 0, 0, den)), card = live(group(0, 0, 0, den)), pad = live(group(0, 0, 0, den)), key = live(group(0, 0, 0, pad)), lights = []; {
    board(paint('#5a3f78'), 60, 16, .5, 0, 7, -7, den); for (let x = -27; x < 30; x += 3) board(paint('#4d3569'), 1.4, 16, .1, x, 7, -6.72, den); board(paint('#2f2144'), 60, 1.2, .3, 0, .4, -6.6, den);
    put(slab(17, .5, 5.4, .5), paint('#b9774a'), 0, 1.7, .6, den); board(paint('#8f5a35'), 15.6, 1.9, 4.2, 0, .7, .4, den);
    // a framed photo, in loving memory of a snack
    const f = group(4.6, 6.9, -6.4, den); board(paint(INK), 3.1, 3.5, .25, 0, 0, 0, f); sheet(actor('#ffffff', { map: canvasTex(256, 300, g => { wash(g, '#cdeefb', 256, 300); g.fillStyle = '#6cbf5a'; g.fillRect(0, 230, 256, 70); drawSnack(g, 128, 146, 1); poly(g, '#2b1637', [190, 0], [256, 66], [256, 26], [230, 0]); }) }), 2.6, 3, 0, 0, .14, f);
    const s = group(-5.6, 6.2, -5.9, den); board(paint('#8f5a35'), 6.4, .3, 1.6, 0, 0, 0, s); [['#ff8a1f', -2.3], ['#37a84a', -.7], ['#fffaf0', 1], ['#2386e0', 2.4]].forEach(([c, x], i) => { rod(paint(c), .62, 1.3 + i % 2 * .5, x, .85 + i % 2 * .25, 0, s); rod(paint(INK), .5, .22, x, 1.6 + i % 2 * .5, 0, s); });
    // the toy computer
    const c = group(5.4, 2.2, -1.5, den); c.rotation.y = -.55; put(slab(3.8, 3.5, 2.6, .6, .2), paint('#ffc629'), 0, 0, 0, c); board(paint('#e09c00'), 3.1, 2.4, .2, 0, 1.95, 1.28, c); sheet(mat('#0d3b3a', cast, { emissive: '#5ff0c0', emissiveIntensity: .75, emissiveMap: canvasTex(128, 96, g => { wash(g, '#0c2f33', 128, 96); g.fillStyle = '#ffffff'; for (let y = 12; y < 90; y += 13) g.fillRect(12, y, 20 + rnd(y) * 80, 5); }) }), 2.75, 2.05, 0, 1.95, 1.4, c); bake(den);
    // the tub, its lid and the card
    const wrap = rod(actor('#ffffff', { map: canvasTex(2048, 512, g => { wash(g, '#fffaf0', 2048, 512); g.fillStyle = '#7cc6ee'; g.fillRect(0, 60, 2048, 392); g.fillStyle = '#2386e0'; g.fillRect(0, 60, 2048, 16); g.fillRect(0, 436, 2048, 16); words(g, INK, 178, 1024, ['Diaper', 168], ['cream', 338]); [-430, 430].forEach(x => { dot(g, '#ffce1f', 1024 + x, 260, 70); dot(g, '#ffce1f', 1024 + x + 46, 200, 44); dot(g, INK, 1024 + x + 56, 194, 8); poly(g, '#ff8a1f', [1024 + x + 84, 194], [1024 + x + 126, 206], [1024 + x + 84, 218]); }); }) }), 1.4, 2.1, 0, 1.05, 0, tub); wrap.rotation.y = PI;
    quiet(put(new T.TorusGeometry(1.38, .07, 8, 40), paint('#fffaf0'), 0, 2.1, 0, tub)).rotation.x = PI / 2; quiet(put(turned([[1.3, 0], [.9, .05], [.6, .14], [.3, .06], [0, .1]]), paint('#ffffff'), 0, 1.98, 0, tub)); bake(tub);
    put(turned([[0, 0], [1.46, 0], [1.5, .08], [1.5, .4], [1.42, .5], [0, .52]]), paint('#2386e0'), 0, 0, 0, lid); orb(paint('#7cc6ee'), 0, .5, 0, .9, .08, .9, lid); bake(lid);
    put(plate(1.98, 2.13, .05, .12), paint('#fff3dc'), 0, 0, -.05, card); sheet(actor('#ffffff', { map: canvasTex(480, 512, g => { wash(g, '#fff3dc', 480, 512); g.strokeStyle = '#e8382f'; g.lineWidth = 14; g.strokeRect(16, 16, 448, 480); words(g, '#c43a4b', 104, 240, ['Crypto', 92]); words(g, '#c43a4b', 104, 240, ['keys', 194]);
      // a big toy key with a coin for a head
      g.save(); g.translate(240, 366); g.rotate(-.1); [['#a86f00', 7], ['#ffce1f', 0]].forEach(([c, y]) => { g.fillStyle = c; g.fillRect(-60, y - 15, 210, 30); g.fillRect(74, y, 28, 58); g.fillRect(122, y, 28, 44); dot(g, c, -92, y, 74); }); dot(g, '#e09c00', -92, 0, 52); dot(g, '#ffe27a', -92, 0, 44); g.fillStyle = '#a86f00'; [[-116, -26, 12, 52], [-116, -26, 40, 11], [-116, -5, 40, 11], [-116, 16, 40, 11], [-82, -18, 12, 16], [-82, 4, 12, 16], [-106, -36, 9, 12], [-90, -36, 9, 12], [-106, 24, 9, 12], [-90, 24, 9, 12]].forEach(a => g.fillRect(...a)); g.restore(); }) }), 1.86, 2, 0, 0, .045, card); bake(card);
    // the control pad and its one big red key
    put(slab(5.6, .55, 3.5, .5, .12), paint('#fff3dc'), .9, 0, 0, pad); [...Array(6).keys()].forEach(i => { put(slab(.66, .3, .66, .16, .06), paint('#b9aac4'), 2.05 + i % 2 * .85, .5, -.95 + (i / 2 | 0) * .9, pad); }); W.stage.ORDER.forEach((_, i) => { const c = ['#e8382f', '#ff8a1f', '#ffce1f', '#37a84a', '#2386e0', '#7b46c9'][i]; lights.push(live(quiet(orb(mat(c, cast, { emissive: c, emissiveIntensity: .5 }), -1.35 + i * .42, .55, 1.5, .13, .13, .13, pad)))); });
    put(slab(2.5, .16, 2.5, .4, .05), paint(INK), -.3, .5, -.1, pad); bake(pad); key.position.set(-.3, .62, -.1); const red = actor('#e8281f', { emissive: '#ff2a10', emissiveIntensity: 0, shininess: 80 }); key.userData.red = red; put(slab(2.1, .8, 2.1, .42, .16), red, 0, 0, 0, key);
    quiet(sheet(flat('#ffffff', { map: canvasTex(256, 256, g => { [[-30, -.12], [30, .12]].forEach(([x, a]) => { dot(g, '#ffffff', 128 + x, 74, 21, 60, a); dot(g, '#ff9a94', 128 + x, 80, 9, 40, a); }); dot(g, '#ffffff', 128, 168, 68, 60); dot(g, '#c41f16', 104, 160, 9); dot(g, '#c41f16', 152, 160, 9); dot(g, '#ff9a94', 128, 182, 10, 7); }) }), 1.7, 1.7, 0, .82, 0, key)).rotation.x = -PI / 2;
  }

  // The corridor, a long way off to the other side. It belongs to the world, so it is grey by now. The door is not.
  // The door opens towards us, hinged on the left. x = 3.12 is the right side of the doorway
  const HALL = -320, hall = group(HALL, 0, 0), HINGE = -3, WIDE = 6, leaf = live(group(HINGE, 0, 0, hall)), knob = live(group(5.1, 3.75, .3, leaf)); let beam, spill, ghost; {
    const set = o => { o.castShadow = false; return o; };      // film-set walls: they let the key light in
    const wall = dull('#e6dab8'), low = dull('#5fa6d0'), trim = dull('#fffaf0'), wood = dull('#8f5a35');
    set(board(wall, 6.4, 3, .6, 0, 10.6, -.3, hall)); [-1, 1].forEach(s => { set(board(wall, 4.4, 12, .6, s * 5.32, 6, -.3, hall)); set(board(wall, .5, 12, 44, s * 7.6, 6, 22, hall)); }); set(board(wall, 16, .5, 45, 0, 11.4, 22, hall));
    const lino = canvasTex(256, 256, g => { [['#e6d6ae', 0, 0], ['#8fb0a8', 128, 0], ['#8fb0a8', 0, 128], ['#e6d6ae', 128, 128]].forEach(([c, x, y]) => { g.fillStyle = c; g.fillRect(x, y, 128, 128); }); }); lino.wrapS = lino.wrapT = T.RepeatWrapping; lino.repeat.set(4, 12); set(sheet(mat('#ffffff', undefined, { map: lino, shininess: 60 }), 15, 45, 0, .01, 22, hall)).rotation.x = -PI / 2;
    [-1, 1].forEach(s => { set(board(low, .16, 3.4, 44, s * 7.32, 1.7, 22, hall)); set(board(trim, .26, .28, 44, s * 7.28, 3.5, 22, hall)); set(board(low, 3.9, 3.4, .16, s * 5.4, 1.7, .08, hall)); set(board(trim, 3.9, .28, .24, s * 5.4, 3.5, .1, hall)); board(wood, .7, 9.6, .5, s * 3.45, 4.8, .12, hall); }); board(wood, 7.6, .75, .5, 0, 9.45, .12, hall);
    // little coats, two drawings, and a duck that has seen things
    [['#e8382f', 7], ['#ffce1f', 9.6], ['#37a84a', 12.2]].forEach(([c, z]) => { const o = put(KID, dull(c), -6.9, 3.6, z, hall); o.scale.set(.55, 1.15, .95); rod(trim, .12, .7, -7, 6, z, hall).rotation.z = PI / 2; });
    [[-5.4, 6.6, 0], [5.45, 6.4, 1]].forEach(([x, y, i]) => { const o = sheet(mat('#ffffff', undefined, { map: canvasTex(256, 200, g => { wash(g, '#fffaf0', 256, 200); if (i) { ['#e8382f', '#ff8a1f', '#ffce1f', '#37a84a', '#2386e0'].forEach((c, k) => { g.strokeStyle = c; g.lineWidth = 13; g.beginPath(); g.arc(128, 170, 110 - k * 15, PI, 0); g.stroke(); }); } else { dot(g, '#d29a68', 90, 90, 34); dot(g, INK, 90, 118, 30, 34); g.fillStyle = '#54406a'; g.fillRect(52, 44, 76, 16); g.fillRect(66, 18, 48, 30); dot(g, INK, 80, 86, 5); dot(g, INK, 100, 86, 5); g.strokeStyle = '#6b4a35'; g.lineWidth = 9; g.beginPath(); g.moveTo(90, 150); g.lineTo(90, 190); g.stroke(); dot(g, '#ffce1f', 206, 48, 26); dot(g, '#37a84a', 190, 150, 30, 22); poly(g, '#ff8a1f', [172, 132], [182, 112], [192, 130], [202, 112], [210, 134]); dot(g, INK, 184, 146, 3); dot(g, INK, 200, 146, 3); } }) }), 2.7, 2.1, x, y, .06, hall); o.rotation.z = x * .012; });
    const duck = group(-4.9, 0, 3.4, hall), y = dull('#ffce1f'); duck.rotation.y = .5; orb(y, 0, .55, 0, .62, .55, .85, duck); orb(y, 0, 1.3, .45, .46, .44, .46, duck); orb(dull('#ff8a1f'), 0, 1.22, .95, .24, .1, .24, duck); [-1, 1].forEach(s => quiet(orb(ink, s * .2, 1.42, .84, .06, .08, .05, duck))); orb(y, 0, .85, -.8, .2, .3, .25, duck).rotation.x = -.6;
    // the bright nap room behind
    const sunny = flat('#ffe9ae', { transparent: false, depthWrite: true }); quiet(sheet(sunny, 17, 14, 0, 5, -5, hall)); quiet(sheet(flat('#f3c877', { transparent: false, depthWrite: true }), 17, 6, 0, -.02, -3, hall)).rotation.x = -PI / 2; bake(hall);
    // the door
    const shape = new T.Shape(); shape.moveTo(0, .08); shape.lineTo(WIDE, .08); shape.lineTo(WIDE, 8.95); shape.lineTo(0, 8.95); const port = new T.Path(); port.absarc(4.2, 6.9, 1.05, 0, PI * 2, true); shape.holes.push(port); const red = paint('#e8543c'), deep = paint('#c23c27');
    put(new T.ExtrudeGeometry(shape, { depth: .4, bevelEnabled: false, curveSegments: 30 }), red, 0, 0, -.1, leaf); put(new T.TorusGeometry(1.1, .16, 10, 40), deep, 4.2, 6.9, .3, leaf); put(plate(3, 2.5, .1, .3), deep, 2.1, 2.2, .3, leaf); put(plate(2.6, 2.6, .1, .3), deep, 1.7, 6.4, .3, leaf); bake(leaf);
    // a round brass handle with a star on it, so you can see it turn
    const gold = tin('gold'), star = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .13 : .3, a = i / 5 * PI; i ? star.lineTo(Math.sin(a) * r, Math.cos(a) * r) : star.moveTo(0, r); }
    rod(paint('#b98200'), .72, .12, 0, 0, .05, knob).rotation.x = PI / 2; rod(gold, .22, .5, 0, 0, .25, knob).rotation.x = PI / 2; put(turned([[0, -.3], [.36, -.28], [.56, -.1], [.58, .08], [.44, .24], [.2, .31], [0, .32]], 48).rotateX(PI / 2), gold, 0, 0, .72, knob); put(new T.ExtrudeGeometry(star, { depth: .05, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 1 }), paint('#a86f00'), 0, 0, 1, knob).castShadow = false; bake(knob);
    // a small shadow that crosses the window. It has a snout, three feathers and a claw
    ghost = live(quiet(sheet(flat('#ffffff', { map: canvasTex(256, 256, g => {
      const c = '#a8622e', leaf = (x, y, l, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 10); g.quadraticCurveTo(-24, -l * .4, 0, -l); g.quadraticCurveTo(24, -l * .4, 0, 10); g.fill(); g.restore(); };
      g.translate(16, 10); g.scale(.93, .93); leaf(46, 128, 58, -1.45); leaf(48, 98, 66, -1.02); leaf(66, 72, 66, -.6); dot(g, c, 92, 108, 58, 56); poly(g, c, [100, 54], [150, 62], [214, 84], [240, 100], [234, 116], [150, 122]); dot(g, c, 226, 101, 18, 17); dot(g, c, 148, 154, 62, 13, -.12); dot(g, c, 126, 60, 25, 21); poly(g, c, [40, 130], [122, 130], [144, 270], [20, 270]); dot(g, c, 46, 226, 34, 60); dot(g, c, 138, 220, 40, 13, -.5);
      dot(g, c, 172, 200, 20); leaf(166, 194, 46, -.3); leaf(178, 192, 48, .25); leaf(188, 200, 44, .8); [158, 184, 210].forEach(x => poly(g, c, [x - 9, 112], [x + 9, 112], [x, 134]));
      g.globalCompositeOperation = 'destination-out'; dot(g, c, 130, 62, 13); g.globalCompositeOperation = 'source-over'; dot(g, c, 132, 62, 4, 11);
    }) }), 2, 2, 4.2, 5, -.16, leaf))); ghost.renderOrder = 1;
    // light from the gap, lying across the floor and glowing at the edge
    beam = quiet(sheet(flat('#ffe08a', { map: canvasTex(128, 128, g => { const r = g.createLinearGradient(0, 0, 0, 128); r.addColorStop(0, '#fff3c800'); r.addColorStop(1, '#fff3c8ff'); g.fillStyle = r; g.beginPath(); g.moveTo(52, 128); g.lineTo(76, 128); g.lineTo(128, 0); g.lineTo(0, 0); g.fill(); }) }), 5, 13, 3.4, .04, 6.6, hall)); beam.rotation.x = -PI / 2;
    spill = quiet(sheet(flat('#ffe9ae', { map: canvasTex(64, 8, g => { const r = g.createLinearGradient(0, 0, 64, 0); r.addColorStop(0, '#fff3c800'); r.addColorStop(.5, '#fff3c8ff'); r.addColorStop(1, '#fff3c800'); g.fillStyle = r; g.fillRect(0, 0, 64, 8); }) }), 2, 9.2, 3.1, 4.5, .5, hall)); spill.renderOrder = 3;
  }

  // The sky: a painted dome that follows the camera and greys with the world
  const sky = quiet(put(new T.SphereGeometry(700, 24, 24), mat('#000000', undefined, { emissive: '#ffffff', emissiveMap: canvasTex(4, 512, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, '#1f8fdc'); r.addColorStop(.36, '#5cb7ec'); r.addColorStop(.5, '#d6f1fb'); r.addColorStop(1, '#d6f1fb'); g.fillStyle = r; g.fillRect(0, 0, w, h); }), specular: '#000000', side: T.BackSide, fog: false, depthWrite: false }), 0, 0, 0, root)); sky.renderOrder = -1;
  // The dark that closes in behind somebody having a moment, and the soft dark corners of a serious film
  const shade = quiet(sheet(flat('#2b1637', { opacity: 0 }), 90, 60, 0, 0, 0, root)); shade.renderOrder = -.5;
  const corners = quiet(sheet(flat('#ffffff', { map: canvasTex(256, 256, g => { const r = g.createRadialGradient(128, 128, 38, 128, 128, 128); r.addColorStop(0, '#1d0f2b00'); r.addColorStop(.42, '#1d0f2b30'); r.addColorStop(1, '#1d0f2be0'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }), depthTest: false }), 1, 1, 0, 0, 0, root)); corners.renderOrder = 20;

  // ---------- camera and light. Everything borrowed here is given back in end()
  const hemi = scene.children.find(o => o.isHemisphereLight), sc = sun.shadow.camera;
  const was = { hemi: hemi?.intensity, sun: sun.intensity, colour: sun.color.clone(), side: sc.right, bias: sun.shadow.normalBias };
  let tall = false, bar = .24, seen = 0, said = '';
  const caption = document.getElementById('cap');
  const measure = () => { seen = aspect(); tall = seen < 1; said = caption?.textContent; const c = caption?.offsetHeight, h = document.getElementById('screen')?.clientHeight; bar = c && h ? clamp(c / h + .01, .1, .45) : tall ? .33 : .24; };
  const lens = (from, at, fov, roll = 0) => { cam.position.set(...from); cam.position.y = Math.max(.35, cam.position.y); cam.lookAt(...at); if (roll) cam.rotateZ(roll); cam.fov = fov; cam.setViewOffset(seen, 1, 0, bar / 2, seen, 1); sky.position.copy(cam.position); };
  // On a very narrow screen, zoom out until the picture is as wide as it was drawn to be
  const roomy = fov => (tall && seen < .68 ? Math.atan(Math.tan(fov * PI / 360) * .68 / seen) * 360 / PI : fov);
  const skyward = (fov, far) => far * Math.tan((roomy(fov) - fov) * .34 * PI / 180);   // and tilt up, so the extra is sky and not floor
  // Frame a shot: at = what sits mid-picture, w and h = what must fit above the caption, az and el = where the camera stands,
  // lift = how much of any spare height goes to the sky instead of the floor
  const shot = ({ at, w, h, fov = 30, az = 0, el = 0, roll = 0, shake = 0, t = 0, lift = 0 }) => {
    const f = Math.tan(fov * PI / 360) * 2, d = Math.max(h / (f * (1 - bar)), w / (f * seen)), c = Math.cos(el), a = [at[0] + Math.sin(t * 71) * shake, at[1] + Math.sin(t * 93 + 1) * shake + Math.max(0, d * f * (1 - bar) - h) * lift, at[2]];
    lens([a[0] + Math.sin(az) * c * d, a[1] + Math.sin(el) * d, a[2] + Math.cos(az) * c * d], a, fov, roll); return d;
  };
  // Darken the corners of whatever the camera now sees
  const vignette = k => { const h = Math.tan(cam.fov * PI / 360) * 4; corners.visible = k > .01; corners.material.opacity = k; corners.quaternion.copy(cam.quaternion); corners.position.set(0, 0, -2).applyQuaternion(cam.quaternion).add(cam.position); corners.scale.set(h * seen * 1.35, h * (1 - bar) * 1.35, 1); };
  // The key light sits high over the camera's left shoulder. az turns it with the camera, so faces are always lit
  const light = ({ at, r = 14, hemi: h = .74, sun: s = .5, colour = '#fff2d4', az = 0, from = [-46, 62, 70], near = 150, far = 460 }) => {
    if (hemi) hemi.intensity = h; sun.intensity = s; sun.color.set(colour); const [x, y, z] = from, c = Math.cos(az), n = Math.sin(az); sun.target.position.set(...at); sun.position.set(at[0] + x * c + z * n, at[1] + y, at[2] + z * c - x * n);
    if (sc.right !== r) { sc.left = sc.bottom = -r; sc.right = sc.top = r; sc.updateProjectionMatrix(); sun.shadow.normalBias = clamp(r / 500, .02, .12); } scene.fog.near = near; scene.fog.far = far;
  };

  // ---------- helpers the beats share
  const sets = { nap, table, box, yarn, den, hall, flag, spade, pow, swoosh, glint, rays, sky, shade, corners, litter: billy.litter.o, crumbs: crumbs.o, squares: squares.o, coins: coins.o, puffs: puffs.o, grains: grains.o };
  const show = (...names) => names.forEach(n => { sets[n].visible = true; });
  // Clear the stage and put every loose part back where it belongs
  const strike = () => {
    for (const n in sets) sets[n].visible = n === 'sky'; [billy, josh, al, marr, ...kids, ...paws].forEach(a => { a.g.visible = false; });
    josh.crack.visible = josh.crumb.visible = josh.sweat.visible = finger.visible = radio.visible = false; josh.specs.rotation.z = 0;
    billy.hat.rotation.set(-.1, 0, .02); billy.hat.position.y = .82; billy.badge.rotation.set(0, 0, 0); billy.specs.position.y = 0; billy.cursor.visible = calm || (at % 1.1) < .62; billy.glare.forEach(g => { g.visible = false; });
    al.beard.rotation.set(0, 0, 0); al.hat.position.y = 1.1; al.hat.rotation.set(-.06, 0, 0); if (spade.parent !== root) root.add(spade);
  };
  const tower = s => layers.forEach(({ o, y, turn }, i) => {       // s < 0: standing. After that: not
    const k = s < 0 ? 0 : 1; o.position.set(k * (rnd(i + 3) - .5) * .9, k ? TOP + i * .085 : y, k * (rnd(i + 8) - .5) * .7); o.scale.set(1 + k * (.1 + rnd(i) * .3), k ? .22 : 1, 1 + k * (.1 + rnd(i + 5) * .3)); o.rotation.set(k * (rnd(i + 20) - .5) * .16, turn + k * rnd(i), k * (rnd(i + 30) - .5) * .16);
  });
  const plant = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { flag.visible = true; flag.position.set(x, y, z); flag.rotation.set(rx, ry, rz); flag.scale.setScalar(s); };
  const puff = p => Math.sin(Math.min(1, p * 1.25 + .2) ** .7 * PI) ** .8;   // cartoon dust: it swells, then shrinks to nothing
  // Where a thrown bit is, s seconds after it was thrown
  const throwBit = (set, i, s, seed, x0, y0, z0, r) => {
    const a = rnd(seed) * PI * 2, out = 2 + rnd(seed + 100) * 7, up = 4 + rnd(seed + 200) * 10, y1 = y0 + rnd(seed + 300) * 1.6, land = (up + Math.sqrt(up * up + 44 * (y1 - r))) / 22, f = Math.min(s, land), after = Math.max(0, s - land);
    const slide = out * .14 * (1 - Math.exp(-after * 4)), hop = Math.max(0, up * .24 * after - 11 * after * after), spin = Math.min(s, land + .15), flatten = after > .1 && r < .1 ? 0 : 1;
    set.at(i, x0 + Math.cos(a) * (out * f + slide), s < land ? y1 + up * s - 11 * s * s : r + hop, z0 + Math.sin(a) * (out * f + slide) * .75, spin * (5 + rnd(seed + 1) * 9) * flatten, spin * 4, spin * (3 + rnd(seed + 2) * 9) * flatten, .7 + rnd(seed + 6) * .8);
  };
  const glance = (t, ...keys) => { let v = keys[0][1]; keys.forEach(([at, to]) => { v = lerp(v, to, ramp(t, at, at + .14)); }); return v; };    // eyes jump, then hold
  const sparkle = (x, y, z, s, turn) => { glint.visible = s > .01; glint.position.set(x, y, z); glint.scale.setScalar(Math.max(.01, s)); glint.quaternion.copy(cam.quaternion); glint.rotateZ(turn); };
  const talk = (t, ...words) => words.reduce((v, [at, len, big = 1]) => v + swell(t, at, at + len) * big, 0);
  const Z = 42;                                                    // the stage: the wooden floor in front of the rug
  // Hold the spade in the world: its grip, which way the blade points, and which way the flat of the blade faces
  const SP = { x: V(0, 0, 0), y: V(0, 0, 0), z: V(0, 0, 0), m: new T.Matrix4() };
  const heft = (along, face) => { SP.y.set(...along).normalize().negate(); SP.z.set(...face); SP.z.addScaledVector(SP.y, -SP.z.dot(SP.y)).normalize(); SP.x.crossVectors(SP.y, SP.z); return new T.Quaternion().setFromRotationMatrix(SP.m.makeBasis(SP.x, SP.y, SP.z)); };
  const grasp = (who, hand, at, elbow) => { who.trunk.updateWorldMatrix(true, false); const p = who.trunk.worldToLocal(at.clone()); who[hand].reach([p.x, p.y, p.z], elbow); };
  // A grown-up with a spade in the right hand, its tip resting on the floor like a cane
  const cane = (who, x, z, turn) => { show('spade'); spade.position.set(x, 3.3, z).applyAxisAngle(UP, turn).add(who.g.position); spade.rotation.set(-.06, turn, 0, 'YXZ'); return [x, 3.25, z]; };

  // ---------- the eleven beats
  const beats = {
    // Sunshine. A crane shot comes down over the toy town to a row of sleeping toddlers: raptors, and one T. rex
    calm(t) {
      const tall = seen < 1.3;      // a squarish screen gets the narrow row too, so nobody is cut off
      show('nap'); const k = ramp(t, 0, 3.2), end = tall ? [0, 8.4, 79] : [0, 5.6, 62.5], look = tall ? 5 : 1.9;
      lens([lerp(30, end[0], k), lerp(44, end[1], k), lerp(76, end[2], k)], [0, lerp(4, look + skyward(41, end[2]) * tall, k), lerp(-40, 0, k)], roomy(lerp(tall ? 50 : 40, tall ? 41 : 45.5, k))); light({ at: [0, 0, k > .55 ? 40 : 0], r: lerp(75, 24, ramp(t, 1.2, 2.2)), near: 130, far: 420 });
      const spots = tall ? [[-1.1, 50.2], [6.6, 48.6], [-2.9, 42.2], [40, 43], [1.7, 43.6]] : [[-3.6, 47.6], [7.4, 48], [-1.9, 42.6], [-8.7, 43], [2.1, 43.4]];
      const doze = [{ grin: .1, gape: .16, nod: .02 }, { grin: .2, gape: .1, nod: -.36 }, { grin: .1, gape: .2, nod: -.05 }, { grin: .18, gape: .1, nod: .12 }];
      beds.forEach((b, i) => { const [x, z] = spots[i], up = Math.sin(t * 2.1 + i * 1.4) * .5 + .5; b.g.position.set(x, 0, z); if (i > 3) return; b.c.scale.y = .96 + up * .1; kids[i].pose({ x, y: 1.4, z, tip: PI / 2, tucked: true, lid: 1, roll: -.55, nod: -.08, ...doze[i], gape: doze[i].gape * (.8 + up * .4) }); });
      const [mx, mz] = spots[4], up = Math.sin(t * 2.1 + 3) * .5 + .5; marr.pose({ x: mx + 1.5, y: .95 + up * .05, z: mz - 1.1, lean: PI / 2, turn: -1.05, lid: 1, grin: .14, gape: .16 + up * .06, open: up * .16, s: .92 }); marr.head.quaternion.setFromEuler(new T.Euler(-PI / 2 + .06, .95, .12, 'XYZ'));
      teddy.position.set(tall ? 5.4 : -9.9, .8, tall ? 43.6 : 48.4); teddy.rotation.set(-.1, tall ? -.2 : .35, .08);
      zeds.forEach((z, i) => { const n = (t * .32 + i / 8 * 1.5 + rnd(i)) % 1, [x, zz] = spots[[0, 1, 2, 4][i % 4]], s = .45 + n * .8; z.position.set(x - (i % 4 === 3 ? -2 : 2) + n * 1.4 + Math.sin(n * 7) * .3, 2.6 + n * 3.4 + (i % 4 === 3 ? 1.2 : 0), zz + .6); z.scale.set(s, s, 1); z.material.opacity = Math.sin(n * PI); z.rotation.z = Math.sin(n * 6) * .2; });
    },
    // The snack, shot like a cathedral
    snack(t) {
      show('table', 'rays'); table.position.set(0, 0, Z); tower(-1);
      const drop = ramp(t, .35, 1.35), set = 1.4, pride = ramp(t, 2, 2.5), back = ramp(t, 1.5, 2), y = lerp(6.7, 5.75, drop) + swell(t, set, set + .16) * -.06;
      plant(0, y, Z, 0, .25, thud(t, set, 26, 6) * .12);
      const hold = [-1.95 + .1 * back, lerp(y - .15, 5.6, back), 1.1];
      josh.pose({ x: 2.75, y: .25 * (1 - pride), z: 40.7, turn: lerp(-.45, -.12, pride), yaw: lerp(-.25, 0, pride), nod: lerp(.12, -.12, pride), roll: lerp(.06, -.05, pride), gx: lerp(-.7, 0, pride), gy: lerp(-.1, .1, pride), lid: lerp(.1, .42, pride), lo: lerp(.1, .72, pride), brow: lerp(.1, .5, pride), squash: 1 + swell(t, 2, 2.4) * .05,
        mouth: t < 1.95 ? { w: .5, smile: .1, open: .16, round: .6, y: -.05 } : { w: lerp(.7, 1.75, pride), smile: .42, open: lerp(.1, .52, pride), tooth: .2, y: .02 }, R: pride ? [lerp(hold[0], -1.5, pride), lerp(hold[1], 3.6, pride), 1] : hold, L: [lerp(1.2, 1.5, pride), lerp(4.1, 3.6, pride), 1] });
      const m = ramp(t, .2, 2.4); shot({ at: [lerp(tall ? 1.05 : .2, tall ? 1.1 : 1.5, m), lerp(5.75, 3.95, m), Z], w: lerp(tall ? 6.3 : 4.6, tall ? 6.9 : 10, m), h: lerp(4.2, 7, m), fov: 34, az: lerp(-.1, -.03, m), el: lerp(tall ? -.26 : -.1, -.15, m) + ramp(t, 2.4, 4.6) * .02 });
      light({ at: [0, 2, Z], r: 11 }); rays.position.set(0, 4.2, 35); rays.scale.setScalar(lerp(8, 30, ramp(t, 1.5, 2.6))); rays.material.opacity = ramp(t, 1.5, 2.4) * .75; rays.rotation.z = t * .1; sparkle(-.9, 5, Z + 1.7, swell(t, 1.9, 2.8) * 1.5 + swell(t, 3.2, 3.9) * .8, t * 1.2);
    },
    // Digging stops. The beanie comes up. Seven layers light up in two square lenses
    saw(t) {
      show('table', 'box', 'spade', 'grains'); box.position.set(-15, 0, 43); const X = -13, face = 1.2, up = ramp(t, .55, 1.3), m = ramp(t, .2, 2.3), f = [Math.sin(face), Math.cos(face)], side = tall ? 1.9 : 4.2;
      table.position.set(X + f[0] * 8.5 + f[1] * side, 0, 43 + f[1] * 8.5 - f[0] * side); tower(-1); plant(table.position.x, 5.75, table.position.z, 0, face, 0);
      const dig = t < .5 ? Math.sin(t * 9) * .12 : thud(t, .5, 14, 6) * .04, see = ramp(t, 1.45, 1.75);
      billy.pose({ x: X, y: .35, z: 43, turn: face, nod: lerp(.5, -.04, up), lean: lerp(.16, 0, up), lid: lerp(.75, .4, up), lo: lerp(.1, .4, ramp(t, 1.9, 2.4)), gx: lerp(0, .12, see), gy: lerp(-.6, .05, up), brow: -.05, frown: .12, mouth: { w: .6, smile: -.06, open: .16 }, R: [-.85, 2.4 + dig, 1.35], L: [.35, 1.9 + dig, 1.5] });
      // the toy spade comes slowly up beside the face
      const arm = ramp(t, 1.85, 2.75), grip = V(lerp(-.72, tall ? -2.2 : -2.4, Math.min(1, arm * 1.8)), lerp(2.5 + dig, 2.75, arm), 1.42).applyAxisAngle(UP, face).add(billy.g.position), out = (x, y, z) => { const v = V(x, y, z).applyAxisAngle(UP, face); return [v.x, v.y, v.z]; }, a = lerp(-.28, PI - .06, arm);
      spade.position.copy(grip); spade.quaternion.copy(heft(out(-Math.sin(a), -Math.cos(a), .1), out(.1, 0, 1))); grasp(billy, 'R', grip, [-1, -.6, 0]);
      billy.glare.forEach(g => { g.visible = see > 0; g.material.opacity = see * .92; g.position.y = lerp(.25, -.02, see); }); billy.hat.rotation.x = lerp(.1, -.1, up) + thud(t, 1.3, 14, 5) * .05; billy.badge.rotation.x = lerp(-.3, 0, up);
      for (let i = 0; i < 40; i++) { const n = (t * 1.3 + rnd(i)) % 1; grains.at(i, X + f[0] * 1.6 + (rnd(i + 9) - .5) * .7, 1.7 - n * n * 1.2, 43 + f[1] * 1.6 + (rnd(i + 5) - .5) * .7 + .4, 0, 0, 0, t > .3 && t < 2.6 ? 1.2 : .01); }
      const aside = arm * (tall ? .9 : .45); shot({ at: [X - f[1] * aside, lerp(4, 4.95, m), 43 + f[0] * aside], w: lerp(tall ? 9 : 14, 4, m) + arm * 1.3, h: lerp(8, 3.9, m) + arm * .1, fov: 30, az: face + .04, el: lerp(.05, -.02, m) }); light({ at: [X, 2, 43], r: 13, az: face });
      sparkle(...[0, 1, 2].map(i => [X, 5.3, 43][i] + [f[0] * 1.5 + f[1] * .95, 0, f[1] * 1.5 - f[0] * .95][i]), swell(t, 1.6, 2.2) * .55, t);
    },
    // High noon at the daycare
    eyes(t) {
      const cut = calm ? 0 : t < .9 ? 0 : t < 1.75 ? 1 : t < 2.5 ? 2 : t < 3.05 ? 3 : 4, know = ramp(t, 3.05, 3.45);
      show('table', 'box', 'yarn'); table.position.set(-.6, 0, Z); tower(-1); plant(-.6, 5.75, Z); box.position.set(-19, 0, 43);
      const BX = -6, JX = 4.9, bt = calm || !cut ? .75 : 1.05, jt = calm || !cut ? -.7 : -1;
      billy.pose({ x: BX, z: Z, turn: bt, lid: cut === 3 ? .44 : .42, lo: .42, gx: cut === 3 ? glance(t, [0, 0], [2.6, .55], [2.86, 0]) : 0, gy: cut === 3 ? glance(t, [0, 0], [2.6, -.5], [2.86, 0]) : 0, brow: -.08, frown: .14, mouth: { w: .6, smile: -.05, open: .16 }, R: [-1.6, 3.25, .75], elbowR: [-1, -.6, -.2] }); cane(billy, -1.6, .8, bt);
      josh.pose({ x: JX, z: Z, turn: jt, gx: calm ? -.2 : cut === 4 ? 0 : glance(t, [0, 0], [1.95, -.75], [2.25, 0]), gy: cut === 4 || calm ? 0 : glance(t, [0, 0], [1.95, -.55], [2.25, 0]), lid: calm ? 0 : lerp(.24, 0, cut === 4 ? 1 : ramp(t, 2.25, 2.4) * .6), lo: 0, pupil: calm ? .62 : lerp(1, .5, know), brow: calm ? .8 : lerp(.05, .95, Math.max(know, ramp(t, 2.25, 2.4) * .4)), frown: calm ? -.5 : lerp(0, -.6, know),
        mouth: calm || cut === 4 ? { w: .6, smile: -.3, open: calm ? .3 : .1 + know * .34, round: .7 } : { w: .95, smile: cut === 0 ? .3 : .1, wob: cut === 2 ? .35 : 0, phase: t * 9 }, L: [1.3, 2.6, 1], R: [-1.3, 2.6, 1] });
      josh.sweat.visible = cut >= 2 || calm; josh.sweat.position.set(1.32, lerp(1.0, .1, ramp(t, 1.8, 3.8)), .42);
      yarn.position.set(lerp(-9.5, 11, t / 1.7), .62 + Math.abs(Math.sin(t * 5)) * .35, 46.4); yarn.rotation.z = -t * 7; if (calm) yarn.position.set(-2.6, .6, 46);
      const push = calm ? 0 : [t / .9, (t - .9) / .85, (t - 1.75) / .75, (t - 2.5) / .55, (t - 3.05) / .75][cut]; let az = 0;
      if (cut === 0) shot({ at: [-.6, 3.55, Z], w: tall ? 15.5 : 17, h: 7.9 - push * .3, fov: 26, el: -.05, lift: tall ? .17 : 0 });
      else { const b = cut % 2 === 1, tight = cut > 2; az = (b ? bt : jt) + (b ? -.1 : .1); shot({ at: [b ? BX + .35 : JX - .2, cut === 4 ? 4.85 : b ? 4.88 : 5.16, Z + .3], w: (cut === 4 ? 3.8 : tight ? 2.7 : 3.4) - push * .12, h: (cut === 4 ? 3.6 : tight ? 1.1 : 1.75) - push * .06, fov: 20, az, el: -.02 }); }
      light({ at: [-.7, 2, Z], r: 13, hemi: .7, sun: .56, colour: '#ffe6b0', az }); vignette(cut ? .55 : .35);
    },
    // The spade goes up, high enough for everyone to see it. The spade comes down. Billybob never once looks at it
    smash(t, b) {
      const s = t - b.hit, hit = s >= 0, sim = s < .08 ? s : .08 + (s - .08) * .62, BX = tall ? -3.7 : -4, JX = tall ? 3.9 : 4.4, start = b.hit - .15;
      show('table', 'box', 'spade'); box.position.set(-19, 0, 43); table.position.set(0, 0, Z); tower(s); if (hit) table.position.y = -Math.abs(thud(t, b.hit, 34, 9)) * .12;
      const up = ramp(t, -.1, .34), fall = hit ? 1 : clamp((t - start) / (b.hit - start)) ** 2, ring = thud(t, b.hit, 30, 7);
      billy.pose({ x: BX, z: Z, turn: .8, yaw: -.12, lean: hit ? .1 : lerp(-.03 - up * .07, .1, fall), lid: .42, lo: .4, gx: .75, gy: .05, brow: -.05, frown: .1, mouth: { w: .6, smile: -.04, open: .16 }, squash: hit ? 1 - Math.abs(thud(t, b.hit, 20, 9)) * .06 : 1 + up * .04 * (1 - fall), L: [1.42, 1.8, .35] });
      const grip = V(lerp(BX - (tall ? 1.8 : 2.1), BX + 1.45, fall), lerp(lerp(3.9, 5.2, up), 3.2, fall) + Math.sin(fall * PI) * .9 + Math.abs(ring) * .12, lerp(Z + 1.2, Z + .75, fall));
      spade.position.copy(grip); spade.quaternion.copy(heft([-.12, 1, 0], [.12, 0, 1]).slerp(heft([1, -.12 + ring * .06, -.16], [0, .9, .46]), fall)); grasp(billy, 'R', grip, [lerp(-1, .1, fall), lerp(-.5, -1, fall), .3]);
      swoosh.visible = !calm && t > start + .05 && s < .12; swoosh.position.set(BX - .5, 3.5, Z - 1.4); swoosh.rotation.z = lerp(1.2, 0, fall); swoosh.material.opacity = s < 0 ? .75 * fall : .75 * (1 - s / .12);
      billy.hat.position.y = .82 + (hit ? Math.abs(thud(t, b.hit, 14, 6)) * .3 : 0); billy.badge.rotation.set(-Math.abs(thud(t, b.hit, 12, 4)) * 1.3, 0, thud(t, b.hit, 15, 4) * .7);
      const no = ramp(t, .15, .45), after = ramp(s, 0, .12);
      josh.pose({ x: JX + after * .3, z: 41.4, turn: -.45, lean: hit ? -.12 : .1 * no, lid: 0, lo: 0, pupil: lerp(.8, .42, after), gx: -.5, gy: hit ? -.35 : lerp(.65, .1, fall), brow: 1, frown: -.7, mouth: { w: lerp(.6, 1.05, after), smile: -.1, open: lerp(.3, .62, after), round: .6, y: .06, tooth: .1 }, L: [lerp(1.3, 1.9, no), lerp(2.7, 3.6, no) + after * .9, 1.3], R: [lerp(-1.3, -1.95, no), lerp(2.7, 3.4, no) + after * .9, 1.3], elbowL: [1, -.6, 0], elbowR: [-1, -.6, 0], y: hit ? Math.max(0, .55 * Math.sin(clamp(s / .5) * PI)) : 0 });
      if (hit) {
        show('crumbs', 'squares', 'coins', 'puffs'); for (let i = 0; i < 90; i++) throwBit(crumbs, i, sim, i + 1, 0, 2.6, Z, .1); for (let i = 0; i < 16; i++) throwBit(squares, i, sim, i + 501, 0, 2.6, Z, .05); for (let i = 0; i < 14; i++) throwBit(coins, i, sim, i + 701, 0, 2.6, Z, .05);
        plant(.3 - sim * 1.2, 5.2 + 6.6 * sim - 3.6 * sim * sim, Z + 1, sim * 9, sim * 3, sim * 13, 1.15); const p = ramp(s, 0, .9); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2 + rnd(i), r = 2.1 + p * (1.3 + rnd(i + 3) * 1.1); puffs.at(i, Math.cos(a) * r, 1.6 + rnd(i + 9) * .3 + p * .3, Z + Math.sin(a) * r * .8, 0, 0, 0, .01 + puff(p) * (.24 + rnd(i) * .26)); }
        pow.visible = s < .17; pow.position.set(0, 3.1, Z - 2.2); pow.scale.setScalar(.7 + s * 5); pow.rotation.z = .2;
      } else plant(0, 5.75, Z);
      // the camera drops back to fit the raised spade, then comes down with it
      const k = ramp(s, .1, 2.2), quake = calm ? 0 : hit ? .3 * Math.exp(-s * 5.5) : 0; shot({ at: [lerp(tall ? -.7 : -.3, tall ? .35 : 0, fall), lerp(4.85, lerp(4.2, 3.95, k), fall), Z], w: lerp(tall ? 14 : 15, tall ? 12.1 : lerp(13, 12, k), fall), h: lerp(9.7, lerp(8.8, 7.9, k), fall), fov: 32, el: lerp(.02, .17, fall), lift: tall ? .16 : 0, shake: quake, t, roll: calm ? 0 : hit ? thud(t, b.hit, 40, 8) * .02 : 0 });
      light({ at: [0, 2, Z], r: 13 });
    },
    // A portrait, with a halo. The camera creeps in and Billybob does not mind
    purpose(t) {
      show('squares', 'litter'); const land = .9, blink = Math.min(ramp(t, 1.35, 1.6), 1 - ramp(t, 1.85, 2.15)), bonk = Math.abs(thud(t, land, 24, 10)) * .1, y = 43;
      billy.pose({ z: y, lid: lerp(.4, 1, blink), lo: lerp(.28, .4, blink), mouth: { w: .6, smile: -.03, open: .16 }, frown: .06, brow: -.05 }); billy.hat.position.y = .82 - bonk; billy.hat.rotation.x = 0;
      // one last crumb slips off the cuff as the eyes open, and is ignored
      crumbs.o.visible = true; const s = Math.max(0, t - 1.6); for (let i = 0; i < 90; i++) i < 12 ? crumbs.at(i, (i % 2 ? 1 : -1) * (.66 + rnd(i) * .5), 3.36 + rnd(i + 3) * .1 - rnd(i) * .12, y + .1 + rnd(i + 4) * .5, i, i, 0, .8) : crumbs.at(i, 0, -5, 0, 0, 0, 0, .01); crumbs.at(12, 1.02 + s * .3, Math.max(-1, 6.12 - 11 * s * s), y + 1.2, s * 7, s * 4, 0, 1);
      squares.at(0, -.98, 6.02 - bonk, y + 1.12, .5, -.7, .14, 1.7, 1.3, 1.9); for (let i = 1; i < 16; i++) squares.at(i, 0, -5, 0, 0, 0, 0, .01);
      const fall = Math.max(0, land - t); plant(.34, 7.86 - bonk + fall * 13, y - .3, fall * 5, .15 + fall * 4, -.16 - fall * 11 + thud(t, land, 30, 5) * .25, .72);
      const creep = ramp(t, .2, 3); shot({ at: [0, lerp(5.5, 5.75, creep), y], w: lerp(5.6, 5, creep), h: lerp(6.8, 5.7, creep), fov: 34 }); light({ at: [0, 3, y], r: 8 });
    },
    // The walls close in. One crumb. One small click
    snap(t, b) {
      const s = t - b.hit, hit = s >= 0, k = ramp(t, 0, b.hit), land = 1.2, shiver = calm ? 0 : hit ? 0 : .012 + k * .045, buzz = Math.sin(t * 57) * shiver, late = ramp(s, .55, 1.4);
      const tw = calm ? 0 : swell(s, 0, .13) + swell(s, .2, .3) + swell(s, .62, .74) + swell(s, .8, .88) + swell(s, 1.08, 1.18);
      josh.pose({ x: buzz * 1.4, z: 43, roll: buzz * .8 + (hit ? .07 * late : 0), nod: .02, lid: hit ? [tw * .62, .06 + .26 * late] : [.02, .02], lo: hit ? [.1 + tw * .8, .34 * late] : .06, gx: hit ? 0 : t > .85 ? [lerp(0, .55, ramp(t, .85, land)), lerp(0, .15, ramp(t, .85, land))] : 0, gy: hit ? 0 : lerp(0, .72, swell(t, .75, 1.9)), pupil: hit ? [.3, .42] : lerp(.95, .55, k), brow: hit ? [.75, lerp(.5, -.2, late)] : lerp(.3, .8, k), frown: hit ? [-.2, lerp(-.3, .7, late)] : lerp(-.5, -.8, k),
        mouth: hit ? { w: lerp(.7, 1.6, late), smile: lerp(-.1, .42, late), skew: lerp(0, .3, late), open: lerp(.02, .2, late), tooth: .3, wob: tw * .3, y: -.04 } : { w: .95, smile: -.35, wob: .5 + k * .5, phase: calm ? 0 : t * 26 }, L: [.62, 2.75, 1.4], R: [-.62, 2.75, 1.4], elbowL: [1, -.5, 0], elbowR: [-1, -.5, 0] });
      josh.crack.visible = hit; josh.crumb.visible = t > .5; const f = Math.max(0, land - t); josh.crumb.position.set(-.5, .97 + f * f * 11 + Math.abs(thud(t, land, 15, 8)) * .3, .78); josh.crumb.rotation.z = f * 6; josh.specs.rotation.z = thud(t, land, 30, 12) * .03 + thud(t, b.hit, 34, 9) * .07;
      // the old thriller trick: walk in while zooming out, so the face stays put and the world falls away
      const fov = hit ? lerp(56, 50, ramp(s, 0, 1.6)) : lerp(15, 58, k); shot({ at: [0, 4.85, 43.3], w: hit ? 4.1 : 4.6, h: hit ? 4.1 : 4.5, fov, el: 0, shake: calm ? 0 : Math.exp(-Math.max(0, s) * 9) * (hit ? .07 : 0), t });
      show('shade'); shade.position.set(0, 6, 40.6); shade.material.opacity = hit ? lerp(.55, .88, ramp(s, 0, .5)) : ramp(t, .6, b.hit) * .45; light({ at: [0, 3, 43], r: 8, hemi: lerp(.72, .6, k), sun: lerp(.5, .62, k) }); vignette(hit ? .75 : k * .6);
    },
    // The office. A card, a tub, a key
    heist(t, b) {
      show('den'); const press = t >= 2.75, s = t - b.hit; light({ at: [DEN, 3, 0], r: 12, hemi: .46, sun: .74, colour: '#ffe2b8', from: [-44, 66, 72] });
      if (!press) {
        const slide = ramp(t, .85, 1.65), shut = ramp(t, 1.8, 2.25), pat = Math.abs(thud(t, 2.27, 16, 5)) * .1, tx = -1.95, tz = 1.5, wary = glance(t, [0, -.75], [.35, .85], [.72, 0]);
        tub.position.set(tx, 2.2, tz); card.position.set(tx, lerp(5.72, 3.2, slide), tz + .05); card.rotation.set(0, 0, lerp(-.07, 0, slide)); lid.position.set(lerp(1.3, tx, shut), lerp(2.22, 4.25, shut) + swell(t, 1.8, 2.25) * 1.3 - pat * .5, lerp(1.6, tz, shut)); lid.rotation.z = -swell(t, 1.8, 2.25) * .3; pad.position.set(4.3, 2.2, 1.2); key.position.y = .62; key.userData.red.emissiveIntensity = .1;
        const J = [1.35, 0, -1.1], onCard = [card.position.x + 1.05 - J[0], card.position.y + .95, tz + .1 - J[2]], onLid = [lid.position.x + .2 - J[0], lid.position.y + .62, lid.position.z - J[2]], go = ramp(t, 1.45, 1.8), R = onCard.map((v, i) => lerp(v, onLid[i], go));
        josh.pose({ x: DEN + J[0], z: J[2], turn: -.08, yaw: lerp(wary * .22, -.16, ramp(t, .7, 1)), nod: ramp(t, .8, 1.1) * .1, gx: t < .95 ? wary : lerp(-.75, 0, ramp(t, 2.25, 2.4)), gy: t < .95 ? 0 : lerp(-.45, .05, ramp(t, 2.25, 2.4)), lid: [.34, .4], lo: .4, pupil: [.62, .75], brow: [.25, -.1], frown: .55, mouth: { w: lerp(.8, 1.45, ramp(t, 1.7, 2.4)), smile: .36, skew: .12, open: ramp(t, 2.2, 2.45) * .2, tooth: .3, y: -.02 }, R, L: [1.35, 2.45, 2] });
        shot({ at: [DEN - .1, 4.55, .6], w: lerp(7.7, 7.1, t / 2.75), h: 5.5, fov: 28, el: .07, az: -.04 });
      } else {
        const hover = ramp(t, 2.8, 3.7), fall = ramp(t, b.hit - .16, b.hit), down = s < 0 ? 0 : 1, lift = lerp(2.9, .95, hover) * (1 - fall) + (calm ? 0 : Math.sin(t * 31) * .025 * ramp(t, 3.6, 4) * (1 - fall)), kx = -1.5, kz = 1.7;
        tub.position.set(-5.2, 2.2, -.9); lid.position.set(-5.2, 4.25, -.9); lid.rotation.z = 0; card.position.set(-5.2, 3.2, -.9); pad.position.set(kx + .3, 2.2, kz + .1); key.position.y = .62 - fall * .4; key.userData.red.emissiveIntensity = down ? .75 * Math.exp(-s * 1.2) + .15 : .08;
        const J = [1.15, 0, -1.6], tip = 2.2 + .62 + .84 + lift - fall * .4;
        josh.pose({ x: DEN + J[0], z: J[2], turn: -.12, lean: .1, yaw: -.12, nod: .12, gx: lerp(-.75, 0, ramp(s, .25, .4)), gy: lerp(-.7, .1, ramp(s, .25, .4)), lid: [lerp(.12, .3, down), .36], lo: lerp(.2, .55, down), pupil: [.55, .7], brow: [lerp(.5, .3, down), 0], frown: .6, mouth: { w: lerp(.9, 1.8, ramp(s, .05, .4)), smile: .42, skew: .1, open: lerp(.05, .5, ramp(s, .05, .4)), tooth: .22, y: .02 }, R: [kx - J[0], tip + 1.04, kz - J[2] + .1], elbowR: [-1, .7, -.6], L: [1.3, 2.7, 1.7] });
        finger.visible = true; shot({ at: [DEN + .1, 4.35, .8], w: lerp(6.9, 6.2, ramp(t, 2.75, 5.4)), h: lerp(5.3, 4.9, ramp(t, 2.75, 5.4)), fov: 30, el: .13, az: -.06, shake: calm ? 0 : down * .05 * Math.exp(-s * 9), t });
        sparkle(DEN + J[0] + .95, 5.7, 0, swell(s, .42, .95) * 1.1, s * 2);
      }
      vignette(.7); josh.crack.visible = true; const on = s < 0 ? 6 : 6 - Math.floor(s / .13); lights.forEach((l, i) => { l.material.emissiveIntensity = i >= 6 - on ? .55 : 0; l.material.color.set(i >= 6 - on ? l.material.emissive : '#5a4a66'); });
    },
    // Josh conducts. The rainbow stops playing, one band at a time. Then a look over the shoulder
    drain(t, b, real) {
      const n = clamp(Math.floor((real - b.hit) / b.every) + 1, 0, 6), last = b.hit + (n - 1) * b.every, beat = n ? Math.exp(-(t - last) * 5) : 0, side = n % 2 ? 1 : -1, over = b.hit + 5 * b.every, end = ramp(t, over + .1, over + .4), look = ramp(t, over + .45, over + .75);
      if (n !== lit) W.arches(6 - (lit = n));
      const k = calm ? 1 : ramp(t, 0, 3.4), z = lerp(tall ? 76 : 72, tall ? 85 : 81, k); lens([lerp(2.4, 0, k), lerp(3.2, 4.4, k), z - look * (tall ? 12.5 : 7)], [0, lerp(lerp(8, tall ? 9 : 7.6, k) + skyward(44, z), 5, look), 0], roomy(lerp(tall ? 52 : 38, tall ? 44 : 32, k)) - look * (roomy(44) - 44) * tall);
      const wait = ramp(t, last + .22, last + .56), rub = calm ? 0 : Math.sin(t * 16) * .12, up = [1, -1].map(i => (n < 6 ? lerp(3.6, 5.6, n && i === side ? wait : 1) : lerp(3.6, 2.2, end)));
      josh.pose({ x: 0, z: 58, turn: PI - look * (PI - .5), yaw: -look * .4, lean: beat * .12, nod: beat * .14, L: [lerp(lerp(2.2, 1.5, end), .3, look), lerp(up[0], 2.75 + rub, look), lerp(.7, 1.55, look)], R: [lerp(lerp(-2.2, -1.5, end), -.3, look), lerp(up[1], 2.75 - rub, look), lerp(.7, 1.55, look)], elbowL: [1, -.3 - look * .3, 0], elbowR: [-1, -.3 - look * .3, 0], y: beat * .14, squash: 1 - beat * .04, lid: .36, lo: .5, frown: .6, brow: [.2, 0], pupil: [.55, .7], mouth: { w: 1.7, smile: .42, open: .42, tooth: .22 } }); josh.crack.visible = true;
      const day = 1 - n / 6; light({ at: [0, 2, 56], r: 24, hemi: lerp(.54, .72, day), sun: lerp(.3, .5, day), near: z + 70, far: z + 340 }); vignette(lerp(.75, .15, day));
    },
    // A closed door. It should stay closed
    handle(t, b) {
      show('hall'); const ajar = ramp(t, 2.2, 2.75) * .3 + ramp(t, 3, 3.6) * .12, turn = ramp(t, b.hit, b.hit + .85), rattle = calm ? 0 : thud(t, b.hit - .45, 60, 9) * .05; door(ajar, rattle + turn * 2.1);
      const cut = t < .95 ? 0 : t < 2.15 ? 1 : 2, X = HALL + HINGE + Math.cos(ajar) * WIDE, ZZ = Math.sin(ajar) * WIDE, peek = ramp(t, 3.1, 3.5);
      light({ at: [HALL, 3, 3], r: 16, hemi: [.5, .56, .66][cut], sun: [.34, .46, .5][cut], colour: '#dfe6ff', from: [-40, 60, 60], near: 900, far: 1000 });
      ghost.visible = cut === 0; ghost.position.set(4.2 + lerp(-.5, .5, t / .95), 5 + swell(t, .12, .92) * 1.75, -.16); ghost.rotation.z = lerp(.25, -.25, t / .95);
      paws[0].grab(X, 2.55, ZZ + .3, -ajar, ramp(t, 2.7, 3.1) * 1.05);
      if (cut === 2) kids[0].pose({ x: X + lerp(-1.3, .62, peek), y: .05, z: ZZ - lerp(2.5, 1.1, peek), yaw: .12, turn: .1, roll: lerp(.1, -.24, peek), lid: Math.max(.02, swell(t, 3.72, 3.88)), gx: 0, gy: .1, grin: .22, gape: .18, s: 1.06 });
      if (cut === 0) shot({ at: [HALL, 4.7, 0], w: tall ? 9.4 : 13, h: lerp(10.6, 9.6, t), fov: 42 }); else if (cut === 1) shot({ at: [HALL + 2.1, 3.75, .6], w: 3, h: lerp(2.7, 2.35, (t - .95) / 1.2), fov: 26, az: .12, el: .05 });
      else shot({ at: [HALL + lerp(2.5, 2.9, peek), 2.75, 1.6], w: lerp(5.6, 4.9, ramp(t, 2.15, 4)), h: lerp(5, 4.2, ramp(t, 2.15, 4)), fov: 36, az: .2, el: .03 });
      vignette([1, .9, lerp(.85, .5, peek)][cut]);
    },
    // Unc Al, back to the door, beard first
    call(t, b) {
      show('hall'); ghost.visible = false; const s = t - b.hit, hit = s >= 0, fly = ramp(t, .1, b.hit), close = t >= b.then[0], bump = calm ? 0 : [1.5, 2.5, 4.05, 5.3, 6.2].reduce((v, at) => v + swell(s, at - .4, at - .08), 0), ajar = hit ? .42 + bump * .06 - Math.abs(thud(t, b.hit, 16, 6)) * .06 : .62; door(ajar, 2.1);
      const c = Math.cos(ajar), n = Math.sin(ajar), X = HALL + HINGE + c * WIDE, ZZ = n * WIDE, bob = i => (calm ? 0 : Math.sin(t * (4 + i * .7) + i * 2) * .07);
      light({ at: [HALL + 1, 3, 3], r: 14, hemi: .76, sun: .54, colour: '#fff0dc', from: [-36, 58, 72], near: 900, far: 1000 });
      const say = clamp(talk(t, [.8, .15, .7], [.96, .13, .6], [1.1, .24], [1.75, .18, .8], [1.95, .15, .6], [2.12, .18, .7], [2.34, .7, 1.5], [3.45, .2, .7], [3.68, .32, .8], [4.35, .18, .8], [4.55, .14, .6], [4.72, .16, .7], [4.92, .13, .5], [5.08, .18, .8], [5.28, .2, .9], [5.5, .22, .7]), 0, 1.5);
      const cross = ramp(t, .5, .7) * (1 - ramp(t, 3.05, 3.4)), hope = ramp(t, 3.95, 4.3), sigh = swell(t, 3.05, 3.9);
      al.pose({ x: HALL + HINGE + c * 3 - n * 1.62 + (1 - fly) * -9, z: n * 3 + c * 1.62 + .1, turn: lerp(1, -.05, fly), lean: hit ? -.12 + bump * .06 + thud(t, b.hit, 18, 6) * .06 : .16, y: hit ? 0 : .3 * Math.sin(fly * PI), tip: hit ? 0 : -.1, yaw: hit ? .22 : 0, nod: hit ? .06 + cross * .06 + sigh * .1 - hope * .06 : 0, roll: hit ? cross * -.05 + hope * .12 : 0,
        lid: hit ? Math.max(lerp(lerp(.2, .1, hope), .3, cross), sigh * .6, swell(t, 6.05, 6.2)) : 0, lo: lerp(lerp(.15, .3, hope), .38, cross), gx: glance(t, [0, .02], [2.95, .7], [3.35, .02]), gy: .04, pupil: lerp(lerp(1, 1.18, hope), .78, cross), brow: hit ? lerp(lerp(.15, .8, hope), -.12, cross) + say * .12 : .8, frown: hit ? lerp(lerp(-.1, -.62, hope), .85, cross) : -.3,
        mouth: { w: lerp(.7, .95, hope) - say * .12, smile: lerp(lerp(-.1, .42, hope), -.25, cross), open: .06 + hope * .1 + say * .3, round: clamp(say) * .5, tooth: .12 }, R: hit ? [-1.5, 3.4 + say * .03, 1.65] : [-1.7, 3, 1], L: hit ? [2.1, 4.35, -.25] : [1.8, 4, .6], elbowR: [-1, -.8, .2], elbowL: [.6, -1, .2] });
      radio.visible = true; al.R.hand.rotation.set(-.1, .45, .2); al.beard.rotation.set((hit ? 0 : -.16) - thud(t, b.hit, 11, 3.2) * .4 - bump * .06, 0, hit ? thud(t, b.hit, 9, 3) * .12 : -.2); al.hat.position.y = 1.1 + (hit ? Math.max(0, swell(s, 0, .3) * .5) : 0) + bump * .06; al.hat.rotation.z = thud(t, b.hit, 14, 4) * .1 - .03;
      // the toddlers, squeezing through the gap, with Marr in the middle and roaring
      const roar = calm ? .55 : clamp(swell(t, .55, 1.5) + swell(t, 2.55, 3.4) + swell(t, 4.2, 5) + swell(t, 5.7, 6.6)) , at = (who, x, y, z, more) => who.pose({ x: X + x, y, z: ZZ + z, ...more }), blink = i => Math.max(.04, swell((t * .45 + i * .37) % 1, .94, 1));
      at(marr, 1.35 + bump * .25, 1.5 + bob(1), -.5, { turn: .1, yaw: -.12 + bob(2), roll: -.14 + bob(4) * 1.4, nod: .02 - roar * .2, open: .15 + roar * .85, lid: .04, gx: -.3, gape: .24 + roar * .14, grin: .3, paw: calm ? [.2, -.2] : [Math.sin(t * 13) * .5, Math.sin(t * 13 + 2) * .5], s: .9 });
      at(kids[0], (tall ? 2.95 : 3.1) + bump * .25, -.1 + Math.abs(bob(0)), -.9, { turn: -.05, yaw: -.25 + bob(0), roll: -.16 + bob(3), lid: blink(0), gx: -.4, gy: .3, grin: .3, gape: .3 }); at(kids[1], .72 + bump * .15, 4.45 + Math.abs(bob(2)), -1.5, { turn: .05, yaw: -.1, roll: .12 + bob(5), lid: blink(1), gx: -.5, gy: -.3, grin: .32, gape: .3, s: .85 });
      at(kids[2], (tall ? 2.5 : 2.72) + bump * .2, 4.2 + Math.abs(bob(3)), -1.7, { turn: -.05, yaw: -.2, roll: -.26 + bob(7), lid: blink(3), gx: -.5, gy: -.2, grin: .26, gape: .28, s: .85 }); at(kids[3], .35, .45 + bob(6), -2.4, { turn: .1, lean: 1.15, nod: -1.1, roll: .1 + bob(6), lid: blink(5), gx: -.3, gy: .5, grin: .28, gape: .3, s: .9 });
      const [pu, py, pyaw, proll] = tall ? [4.52, 5.68, -.2, .42] : close ? [4.38, 5.7, -.2, .42] : [3.4, 5.8, .1, -.2];   // a different corner of the window for each shot, clear of the hat's feather
      behind(kids[4], ajar, pu, py + Math.abs(bob(7)), { s: .56, yaw: pyaw, roll: proll + bob(2) * 2, lid: blink(4), gx: -.4, gy: -.2, grin: .24, gape: .2 });
      [[0, 1.05, 0], [1, 3.2, .3], [3, 5.2, .5]].forEach(([p, y, d]) => paws[p].grab(X, y + bob(p) * .4, ZZ + .3, -ajar, calm ? 1.2 : ramp(t, .2 + d * .3, .7 + d) * 1.2));
      if (hit) { show('puffs'); const p = ramp(s, 0, .8); for (let i = 0; i < 14; i++) puffs.at(i, HALL - .9 + (i / 13 - .5) * (5 + p * 5), .3 + rnd(i) * .5 + p * .6, 4 + rnd(i + 4) * 1.2 + p, 0, 0, 0, .01 + puff(p) * (.55 + rnd(i + 2) * .42)); }
      const m = close ? ramp(t, b.then[0], 6.9) : ramp(s, .1, 3), shake = calm ? 0 : (hit ? .24 * Math.exp(-s * 6) : 0) + bump * .03;
      if (close) shot({ at: [HALL + (tall ? 1.2 : lerp(1.25, 1.1, m)), tall ? 4.75 : 5.05, 2.4], w: tall ? lerp(10.2, 9.8, m) : lerp(10, 9.6, m), h: tall ? lerp(5.2, 4.8, m) : lerp(6.8, 6.4, m), fov: 30, az: tall ? .09 : .14, el: .01, lift: tall ? .1 : 0, shake, t }); else shot({ at: [HALL + (tall ? 1.15 : 1.1), lerp(4.1, 4.3, m) + (tall ? 0 : .35), 2.2], w: lerp(10.9, 10.4, m), h: lerp(8, tall ? 7 : 7.6, m), fov: 34, az: tall ? .1 : .2, el: .02, lift: tall ? .1 : 0, shake, t, roll: calm ? 0 : -.02 }); vignette(.45);
    },
  };
  // Somebody behind the round window: u along the door, y up it
  const behind = (who, ajar, u, y, more) => { const c = Math.cos(ajar), n = Math.sin(ajar); who.pose({ x: HALL + HINGE + c * u + n, y, z: n * u - c, turn: -ajar, tucked: true, ...more }); };
  const door = (ajar, turn) => { leaf.rotation.y = -ajar; knob.rotation.z = -turn; beam.visible = spill.visible = ajar > .01; beam.scale.x = 1 + ajar * 26; beam.material.opacity = clamp(ajar * 5) * .6; beam.position.x = 3.1 + ajar * 2; beam.rotation.z = -.35; spill.material.opacity = clamp(ajar * 5) * .55; spill.scale.x = 1 + ajar * 6; spill.position.set(HINGE + Math.cos(ajar) * WIDE + .3, 4.5, .45); };
  // Reduced motion: for each beat, [from this second, hold this moment]
  const STILL = { calm: [[0, 4.1]], snack: [[0, 3.3]], saw: [[0, 3]], eyes: [[0, 3.6]], smash: [[0, .4], [.6, 1.15]], purpose: [[0, 1.3]], snap: [[0, 1.7], [2.2, 3.7]], heist: [[0, .8], [4.4, 5]], drain: [[0, 3.1], [3.6, 4.9]], handle: [[0, .52], [1.2, 2.1], [2.7, 3.6]], call: [[0, .2], [.4, 2.75], [3.3, 6.5]] };

  // ---------- the renderer the intro asks for
  let now = window.INTRO[0], at = 0, lit = -1;
  const sats = new Set(); scene.traverse(o => { if (!o.isMesh) return; [].concat(o.material).forEach(m => { const s = o.userData.sat || (() => { const p = { uniforms: {}, fragmentShader: '' }; try { m.onBeforeCompile(p); } catch (e) { return null; } return p.uniforms.uSat; })(); if (s) sats.add(s); }); });
  const draw = () => { if (aspect() !== seen || caption?.textContent !== said) measure(); strike(); beats[now.id](calm ? STILL[now.id].reduce((v, [from, hold]) => (at >= from - .001 ? hold : v), 0) : at, now, at); };
  W.film(draw);
  return {
    show(i, beat) { now = beat; at = 0; lit = i <= 8 ? 0 : 6; W.arches(6 - lit); sats.forEach(s => { s.value = s.to; }); measure(); },   // a cut is a cut: colours do not fade across it
    tick(t) { at = t; },
    end() {
      scene.remove(root); const done = new Set(); root.traverse(o => { if (o.geometry) done.add(o.geometry); [].concat(o.material || []).forEach(m => { done.add(m); if (m.map) done.add(m.map); if (m.emissiveMap) done.add(m.emissiveMap); }); if (o.isInstancedMesh) o.dispose(); }); done.forEach(d => d.dispose());
      if (hemi) hemi.intensity = was.hemi; sun.intensity = was.sun; sun.color.copy(was.colour); sc.left = sc.bottom = -was.side; sc.right = sc.top = was.side; sc.updateProjectionMatrix(); sun.shadow.normalBias = was.bias;
      cam.clearViewOffset(); cam.aspect = aspect(); cam.fov = 50; cam.updateProjectionMatrix(); W.film(null);
    },
  };
};
