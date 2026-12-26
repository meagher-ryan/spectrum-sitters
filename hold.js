// Hold the doors! The toddlers have found the three back doors, and the player keeps them shut until the locks catch.
// Press and hold a door to push it shut, keep holding and its three steel bars slide home. It is the last thing in the game, right after the big hack (game.js).
// makeHold({ W, box, ... }) gives { play({ locks, shut, locked, done, fail }), prep(dt), stop(), press(i, on), on, look }. prep builds the room bit by bit while the hack covers the picture. It borrows the camera the way the film does (W.film), so world.js calls film(dt) on every frame.
// Order of this file: the numbers, small tools, the lock, the toddlers, the room, building it in small steps, the camera, what the player sees and hears over it, the rules, one frame.
window.makeHold = ({ W, box, calm, tone: play1, fx, goal: write, say, finger, relaxed, busy, mode, cost, time, quote, bark, loud, flown }) => {
  const K = W?.stage; if (!K) return null;
  const { T, scene, cam, sun, mat, sat, canvasTex } = K, PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z);
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ramp = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };

  // ---------- the numbers that set how hard it is. A door is open from 0 (shut) to 1 (wide open)
  const WARN = 1, CRACK = .3, CREEP = .095, PUSH = 1.25, LOCK = 3;   // secs the handle turns first, how far a door springs open, how much further per sec, how fast a push shuts it, secs of holding until it locks
  const FIRST = [.35, 3.3, 6.4], REST = .7, EARLY = .45, BURST = .6; // when each door is first tried, and how long a door that was let go stays quiet. A door that is held before anybody has tried it: how soon they come, and how long that first bump can't be stopped
  const LINGER = .5, LEAN = .8, SHORT = .4;                          // a door that is let go is leaned on this much longer, so taps add up, but it locks slower than with a finger on it (LEAN). A press shorter than SHORT is a tap, and three in a row bring the hand back
  const STOP = .28, LETGO = .25, PULL = .6, TIRED = 6;              // the tail: where the door stops, how long to let go (it adds up), how long the tail takes, and when its owner pulls it out without being asked
  const BOLD = 1.55, CRACK2 = .46;                                   // for a player who locks the first door without any trouble: how much faster the other two open, and how far they spring open
  const VISIT = 2.1, BACK = .5, COST = 5;                            // a toddler who gets in: secs, how open the door is afterwards, what it costs the door

  // ---------- small tools. Everything that moves together becomes one mesh with its colors in the corners, so a phone draws the room in few goes
  const own = sat(1); own.value = own.to = 1;   // the color of this room never drains
  const kit = () => {
    const bits = [], dum = new T.Object3D(), A = new T.Color(), B = new T.Color(), M = new T.Color();
    // two and f shade a shape between two paints: f(x, y, z) is 0 for the first and 1 for the second
    const add = (geo, color, x = 0, y = 0, z = 0, { r = [0, 0, 0], s = 1, two, f } = {}) => {
      dum.position.set(x, y, z); dum.rotation.set(...r); if (Array.isArray(s)) dum.scale.set(...s); else dum.scale.setScalar(s); dum.updateMatrix();
      const g = geo.clone(), p = g.attributes.position, c = new Float32Array(p.count * 3); A.set(color); if (two) B.set(two);
      for (let i = 0; i < p.count; i++) { M.copy(A); if (two) M.lerp(B, clamp(f(p.getX(i), p.getY(i), p.getZ(i)))); M.toArray(c, i * 3); }
      g.setAttribute('color', new T.BufferAttribute(c, 3)); bits.push(g.applyMatrix4(dum.matrix));
    };
    const done = () => {
      const n = bits.reduce((k, g) => k + g.attributes.position.count, 0), out = { position: new Float32Array(n * 3), normal: new Float32Array(n * 3), color: new Float32Array(n * 3), uv: new Float32Array(n * 2) }, ix = []; let at = 0;
      bits.forEach(g => { const m = g.attributes.position.count; for (const k in out) if (g.attributes[k]) out[k].set(g.attributes[k].array, at * (k === 'uv' ? 2 : 3)); if (g.index) for (const i of g.index.array) ix.push(at + i); else for (let i = 0; i < m; i++) ix.push(at + i); at += m; g.dispose(); });
      const geo = new T.BufferGeometry(); for (const k in out) geo.setAttribute(k, new T.BufferAttribute(out[k], k === 'uv' ? 2 : 3)); geo.setIndex(ix); return geo;
    };
    return { add, done };
  };
  const group = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const mesh = (geo, m, p, x = 0, y = 0, z = 0, shade = true) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = shade; p.add(o); return o; };
  const flat = (o = {}) => new T.MeshBasicMaterial({ fog: false, transparent: true, depthWrite: false, ...o });
  const poly = pts => { const s = new T.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s; };
  const raise = (s, z0, z1, b = .03, n = 1) => new T.ExtrudeGeometry(s, { depth: z1 - z0 - b * 2, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: n, curveSegments: 28 }).translate(0, 0, z0 + b);
  const BALL = new T.SphereGeometry(1, 20, 14), CONE = new T.CylinderGeometry(0, 1, 1, 12), ROD = new T.CylinderGeometry(1, 1, 1, 20), CAP = new T.SphereGeometry(1, 20, 8, 0, PI * 2, 0, PI / 2), CUBE = new T.BoxGeometry(1, 1, 1);
  const INK = '#2b1637', paint = mat('#ffffff', own, { vertexColors: true, shininess: 46 }), matt = mat('#ffffff', own, { vertexColors: true, shininess: 4, specular: '#111111' }), bright = new T.MeshBasicMaterial({ vertexColors: true, fog: false });

  // ---------- the lock. Every number is a pixel on lock-reference.jpg, so the slant, the bars and the screws sit where they do on the real one.
  // x = 0 is the edge of the door and y = 0 is the middle bar. The big plate is on the door (to the right), the small one on the post (to the left), and door 1 is a mirror image
  const makeLock = () => {
    const U = .00402, X = x => (x - 540) * U, Y = y => (361 - y) * U, SLANT = .27, steel = '#605f5b', worn = '#8b8b88', dark = '#4a4a46';
    // a slab with its left side at l and its right side at r (at the height y = 50), from y0 down to y1. Sides lean by SLANT unless they are upright
    const slab = (l, r, y0, y1, up = [0, 0]) => { const a = (x, y, k) => [X(up[k] ? x : x + (y - 50) * SLANT), Y(y)]; return poly([a(l, y1, 0), a(r, y1, 1), a(r, y0, 1), a(l, y0, 0)]); };
    const screw = (k, x, y) => { const o = { r: [PI / 2, 0, 0] }; k.add(ROD, '#262625', X(x), Y(y), .13, { ...o, s: [.109, .02, .109] }); k.add(ROD, '#5a5a55', X(x), Y(y), .134, { ...o, s: [.097, .024, .097] }); k.add(new T.CylinderGeometry(1, 1, 1, 6), '#363634', X(x), Y(y), .137, { ...o, s: [.04, .024, .04] }); };
    const BARS = [[187, 299], [315, 430], [446, 555]], RIDGES = [[126, 184], [558, 607]];
    const field = (k, l, r, up) => { k.add(raise(slab(l + 3, r - 3, 128, 605, up), .05, .25, .01), dark); BARS.forEach(([a, b]) => k.add(raise(slab(l, r, a, b, up), .12, .3, .014, 2), steel)); RIDGES.forEach(([a, b]) => k.add(raise(slab(l, r, a, b, up), .1, .28, .014, 2), steel)); };
    const big = kit(); big.add(raise(slab(600, 1280, 50, 674), 0, .135, .022, 2), steel); field(big, 602, 1222, [0, 0]); [[655, 89], [950, 89], [1243, 89], [808, 638], [1100, 638], [1392, 638], [1329, 367]].forEach(([x, y]) => screw(big, x, y));
    const small = kit(); small.add(raise(slab(400, 513, 130, 600, [1, 1]), 0, .135, .022, 2), steel); field(small, 66, 417, [0, 1]); small.add(raise(poly([[417, 148], [508, 236], [508, 596], [417, 596]].map(([x, y]) => [X(x), Y(y)]).reverse()), .13, .137, 0), '#4b4a46' /* the shade of the bars on the rim, cut off at a slant like in the photo */); [198, 366, 530].forEach(y => screw(small, 465, y));
    // the three fingers, a hair lower than the bars they come out of and go into. TRAVEL carries even the lowest one into the small plate
    const latch = kit(); BARS.forEach(([a, b]) => latch.add(raise(slab(612, 1150, a + 2, b - 2), .168, .285, .013, 2), worn));
    // the white flash on the fingers as they land, and the two-step shadow that lifts the plates off the door. It falls to the right, also on door 1, which is a mirror image
    const glow = kit(); BARS.forEach(([a, b]) => { glow.add(raise(slab(612, 1150, a + 2, b - 2), .288, .292, 0), '#ffffff'); });
    const shadow = (l, r, y0, y1, up, s, most = 9) => { const k = kit(); [[.13, -.12], [.27, -.25]].forEach(([dx, dy], i) => { const a = (x, y, j) => [Math.min(most, X(up[j] ? x : x + (y - 50) * SLANT) + dx * s), Y(y) + dy]; k.add(new T.ShapeGeometry(poly([a(l, y1, 0), a(r, y1, 1), a(r, y0, 1), a(l, y0, 0)])), '#1c1530', 0, 0, .012 + i * .004); }); return k.done(); };
    return { big: big.done(), small: small.done(), latch: latch.done(), glow: glow.done(), under: s => [shadow(600, 1280, 50, 674, [0, 0], s), shadow(66, 513, 130, 606, [0, 1], s, -.02)], travel: 352 * U, peek: 128 * U };   // peek: how far they stick out in the photo
  };
  // Gunmetal: a fine grain, a few old scratches, and only a soft sheen. Lines along the bars would turn it into wood
  const steel = mat('#ffffff', own, { vertexColors: true, shininess: 9, specular: '#3a3b40', map: (() => { const t = canvasTex(512, 512, g => { g.fillStyle = '#efeff0'; g.fillRect(0, 0, 512, 512); const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }; for (let i = 0; i < 9000; i++) { g.fillStyle = i % 2 ? '#ffffff30' : '#33333812'; g.fillRect(rnd(i) * 512, rnd(i + .5) * 512, 1 + rnd(i + .2) * 5, 1.500); } g.lineWidth = 1; for (let i = 0; i < 14; i++) { const x = rnd(i + 9000) * 512, y = rnd(i + 9100) * 512; g.strokeStyle = i % 3 ? '#ffffff40' : '#33333820'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30, y - 40 + i * 5); g.stroke(); } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(.4, .4); return t; })() });
  steel.shadowSide = T.DoubleSide;   // the plates have no backs, and their shadow on the door is half of the look

  // ---------- the toddlers: raptor suits, the same children as in art.js and film.js. The face looks out of the open mouth of the hood. Nobody wears green: that is Marr
  const turned = (pts, seg = 28, n = 22) => new T.LatheGeometry(new T.SplineCurve(pts.map(p => new T.Vector2(...p))).getSpacedPoints(n), seg, PI, PI * 2);
  const bend = (g, f) => { const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setXYZ(i, ...f(a.getX(i), a.getY(i), a.getZ(i))); g.computeVertexNormals(); return g; };
  const SUITS = { orange: ['#f2b284', '#e07b2a', '#ff8a1f', '#d9620b', '#e8382f'], teal: ['#a9694a', '#2b1637', '#22b8b0', '#138a86', '#ffce1f'], purple: ['#f6cba6', '#b9822c', '#a878ea', '#7b46c9', '#ff7eb0'], blue: ['#7d4a30', '#2b1637', '#3f9df0', '#1f6fc4', '#ffce1f'], pink: ['#f2b284', '#5b3a1e', '#ff7eb0', '#d9568c', '#ffce1f'] };   // skin, hair, suit, dark stripes, crest
  const FELT = '#fff0cf', hookOf = k => bend(turned([[.2, 0], [.25, .3], [.2, .66], [.1, .92], [0, 1]], 10, 7), (x, y, z) => [x, y, z + y * y * k]), HOOK = hookOf(.5), GRAB = hookOf(-.3);
  const HOOD = new T.SphereGeometry(1, 48, 12, 0, PI * 2, .93, PI - .93).rotateX(PI / 2), RIM = new T.TorusGeometry(1, .13, 8, 30), FEATHER = turned([[0, 0], [.13, .12], [.21, .42], [.13, .76], [0, 1]], 12, 8), KID = turned([[0, 0], [.72, 0], [.86, .14], [.88, .75], [.74, 1.4], [.45, 1.75], [.3, 1.85]], 26);
  const SNOUT = bend(new T.SphereGeometry(1, 22, 16).rotateX(PI / 2), (x, y, z) => { const k = clamp(z * .5 + .5); return [x * (1 - .36 * k), y * (1 - .16 * k) - .28 * k * k, z]; }), GRIN = new T.CircleGeometry(1, 20, PI, PI), LASH = new T.TorusGeometry(1, .07, 6, 24).rotateX(PI / 2);
  // A striped tail along a path: way(k) is where its middle is, from 0 at the root to 1 at the tip
  const tail = (k, one, two, r, way) => {
    const at = V(0, 0, 0), to = V(0, 0, 0), n = V(0, 0, 0), b = V(0, 0, 0), side = V(1, 0, 1), geo = new T.CylinderGeometry(1, 1, 1, 14, 34), a = geo.attributes.position, was = Float32Array.from(a.array);
    bend(geo, (x, y, z) => { const q = .5 - y, w = r * (.08 + (1 - q) ** .75); at.set(...way(q)); to.set(...way(q + .01)).sub(at).normalize(); n.crossVectors(side, to).normalize(); b.crossVectors(n, to); return [at.x + (b.x * x + n.x * z) * w, at.y + (b.y * x + n.y * z) * w, at.z + (b.z * x + n.z * z) * w]; });
    let i = 0; k.add(geo, one, 0, 0, 0, { two, f: () => (Math.sin((.5 - was[i++ * 3 + 1]) * 27 - 2.6) > .2 ? 1 : 0) });
  };
  const kid = ([skin, hair, suit, deep, crest], style, parent) => {
    const g = group(parent), head = group(g, 0, 2.5, 0), h = kit(), glow = kit(), dots = kit(), lids = kit(), grin = kit(), b = kit(), arms = [kit(), kit()], shut = kit();
    const orb = (k, c, x, y, z, p, q, d, r) => k.add(BALL, c, x, y, z, { s: [p, q, d], r: r || [0, 0, 0] });
    // the suit: striped sides, a cream belly, sleeves with felt claws, feet and a tail
    b.add(KID, suit, 0, 0, 0, { two: deep, f: (x, y, z) => (Math.abs(Math.atan2(x, z)) > 1.5 && Math.sin(y * 11 + .6) > .3 ? 1 : 0) }); orb(b, FELT, 0, .74, .62, .56, .7, .34);
    [.42, .72, 1.02].forEach(y => orb(b, '#eed9a8', 0, y, .62 + .335 * Math.sqrt(1 - ((y - .74) / .7) ** 2), .36, .035, .03));
    [-1, 1].forEach(s => {
      const arm = arms[s < 0 ? 0 : 1]; arm.add(ROD, suit, s * .8, 1.24, .3, { r: [.98, 0, -s * 1.05], s: [.22, .74, .22] }); orb(arm, suit, s * 1.12, 1.36, .54, .28, .28, .28); [-.5, 0, .5].forEach(a => arm.add(HOOK, FELT, s * 1.13 + a * .34, 1.5, .6, { r: [.1, 0, -a], s: .5 }));
      orb(b, deep, s * .42, .1, .5, .34, .2, .46); [-.17, 0, .17].forEach(x => b.add(CONE, FELT, s * .42 + x, .1, 1, { r: [PI / 2, 0, 0], s: [.09, .24, .09] }));
    });
    tail(b, suit, deep, .42, k => [k * k * 1.35, .42 + k ** 2.2 * 1.35, -.5 - Math.sin(k * 1.7) * 1.15]);
    // the hood with its snout, teeth and crest
    orb(h, skin, 0, 0, 0, .98, .94, .94); h.add(HOOD, suit, 0, 0, -.1, { s: [1.22, 1.2, 1.16], two: deep, f: (x, y, z) => (z < .4 && z > -.45 && Math.abs(y) < .72 && Math.cos(Math.atan2(y, x) * 10) > .35 ? 1 : 0) });
    h.add(RIM, '#5d1420', 0, -.02, .56, { s: [.84, .86, 1] }); h.add(RIM, suit, 0, -.02, .56, { s: [1, 1, 1.1] }); orb(h, suit, 0, -.98, .5, .74, .2, .42); orb(h, suit, 0, 1, .08, .86, .7, .76); h.add(SNOUT, suit, 0, .93, .52, { s: [.7, .36, .98] });
    [[1.6, .5, .3], [1.44, .67, .2], [1.2, 1, .3]].forEach(([y, z, w]) => orb(h, deep, 0, y, z, w, .05, .07, [-.5, 0, 0]));
    [-1, 1].forEach(s => {
      [[.2, .56, 1.12, .3, 0], [.52, .5, .98, .3, .12], [.8, .28, .74, .28, .5]].forEach(([x, y, z, q, a]) => h.add(CONE, '#ffffff', s * x, y - .06, z, { r: [PI, 0, s * a], s: [.11, q, .09] })); [[.27, -.78, .8], [.66, -.62, .74]].forEach(([x, y, z]) => h.add(CONE, '#ffffff', s * x, y, z, { r: [0, 0, s * x * .3], s: [.11, .25, .09] }));
      // the hood's own yellow slit eyes. They shine a little, also where it is dark
      orb(glow, '#ffd22e', s * .5, 1.24, .63, .28, .29, .27); orb(glow, INK, s * .53, 1.24, .875, .068, .2, .05, [0, s * .15, 0]); orb(h, deep, s * .53, 1.48, .64, .34, .1, .26, [0, 0, -s * .28]); orb(h, INK, s * .17, .78, 1.43, .06, .045, .04);
      [.5, .1, -.3].forEach(a => orb(h, deep, s * Math.cos(a) * 1.03, Math.sin(a) * 1.03 - .02, .66, .14, .055, .07, [0, 0, s * a])); orb(h, '#f28a7a', s * .6, -.26, .7, .17, .11, .08, [0, s * .7, 0]); h.add(FEATHER, crest, s * .3, 1.34, 0, { r: [-.1, 0, -s * .66], s: [1.1, .76, .6] });
      // the child's own eyes
      orb(glow, '#ffffff', s * .36, .06, .74, .28, .31, .2); orb(dots, INK, s * .36, .06, .88, .175, .2, .08); orb(dots, '#ffffff', s * .36 - .055, .135, .955, .06, .065, .02);
      lids.add(CAP, skin, s * .36, 0, 0, { s: [.3, .33, .24] }); lids.add(LASH, INK, s * .36, 0, 0, { s: [.3, .33, .24] });
      // eyes squeezed shut, like > and <
      orb(shut, skin, s * .36, 0, 0, .32, .34, .235); [-1, 1].forEach(q => shut.add(CUBE, INK, s * .37, q * .075, .225, { r: [q * .2, s * .1, s * q * .52], s: [.33, .075, .06] }));
    }); h.add(FEATHER, crest, 0, 1.46, .04, { s: [1.15, .67, .6] }); orb(h, skin, 0, -.1, .95, .11, .09, .1);
    if (style === 0) [-.42, -.14, .14, .42].forEach(x => orb(h, hair, x, .52 - Math.abs(x) * .22, .76 - Math.abs(x) * .16, .2, .16, .16)); if (style === 1) [[-.3, .5, .3, .5], [.24, .54, .34, -.4]].forEach(([x, y, w, a]) => orb(h, hair, x, y, .74, w, .15, .18, [0, 0, a])); if (style === 2) orb(h, hair, 0, .56, .7, .5, .14, .2);
    grin.add(GRIN, '#7c2430'); grin.add(CUBE, '#ffffff', -.12, -.18, .03, { s: [.36, .36, .06] }); if (style) grin.add(CUBE, '#ffffff', .3, -.16, .03, { s: [.3, .3, .06] });
    mesh(h.done(), paint, head); mesh(glow.done(), bright, head, 0, 0, 0, false); const pupils = mesh(dots.done(), bright, head, 0, 0, 0, false), lid = mesh(lids.done(), paint, head, 0, .06, .74, false), mouth = mesh(grin.done(), bright, head, 0, -.32, .95, false), body = mesh(b.done(), paint, g), sleeves = arms.map(k => mesh(k.done(), paint, g)), squeeze = mesh(shut.done(), paint, head, 0, .06, .76, false); squeeze.visible = false;
    const tk = kit(); orb(tk, '#ff7f8f', 0, -.3, .06, .2, .36, .07); orb(tk, '#e8586e', 0, -.24, .115, .03, .26, .03); const tongue = mesh(tk.done(), bright, head, 0, -.42, .95, false); tongue.visible = false; g.visible = false;
    // lid: 0 wide open, 1 shut. gx, gy: where the child looks. roll tips the head over, for looking round an edge
    g.traverse(o => { o.receiveShadow = false; });   // the wall would keep every face in the dark
    const off = V(0, 0, 0);
    // high: x, y and z are where the middle of the head goes, not the feet. squint: eyes squeezed shut. shoulder(): where the sleeves that reach for the door begin
    return { g, head, body, tongue, sleeves, shoulder(s, to) { g.updateMatrix(); return to.set(s * .78, 1.2, .1).applyMatrix4(g.matrix); }, pose({ x, y = 0, z, size = 1.42, high = false, squint = false, turn = 0, tip = 0, lean = 0, yaw = 0, nod = 0, roll = 0, lids: l = .1, gx = 0, gy = 0, w = .3, gape = .28 }) { g.visible = true; g.scale.setScalar(size); g.rotation.set(lean, turn, tip, 'YXZ'); if (high) off.set(0, 2.5 * size, 0).applyEuler(g.rotation); else off.set(0, 0, 0); g.position.set(x - off.x, y - off.y, z - off.z); squeeze.visible = squint; lid.visible = !squint; head.rotation.set(nod, yaw, roll, 'YXZ'); lid.rotation.x = lerp(-1.05, 1.1, l); pupils.position.set(gx * .1, gy * .1, 0); mouth.scale.set(w, gape, 1); } };
  };
  // A paw with three felt claws that fold round the edge of a door, one finger after the other. Its middle is on the edge itself
  const paw = ([, , suit, deep], parent, unit, y, size) => {
    const g = group(parent, .04, y, -.22), palm = kit(); palm.add(BALL, suit, -.08, 0, .06, { s: [.34, .6, .5] }); palm.add(BALL, suit, -.2, 0, -.2, { s: [.33, .42, .4] }); [.24, 0, -.24].forEach(q => palm.add(BALL, deep, -.36, q, .02, { s: [.08, .05, .24] })); const hand = mesh(palm.done(), paint, g);
    const f = [0, 1, 2].map(i => { const k = kit(), l = [.52, .6, .5][i]; k.add(BALL, suit, l * .5, 0, .43, { s: [l * .86, .225, .225] }); k.add(BALL, deep, l * .4, .02, .63, { s: [.05, .15, .04] }); k.add(GRAB, FELT, l * 1.02, 0, .5, { r: [0, 0, -PI / 2], s: [.92, .98, .92] }); return mesh(k.done(), paint, g, 0, (1 - i) * .43, 0); });
    g.scale.setScalar(size); g.visible = false;
    const sk = kit(); sk.add(new T.CylinderGeometry(.31, .43, 1, 16, 24), suit, 0, .5, 0, { two: deep, f: (x, y) => (Math.sin(y * 26) > .55 ? 1 : 0) }); const sleeve = mesh(sk.done(), paint, unit), from = V(0, 0, 0), up = V(0, 1, 0); sleeve.visible = false;
    // the sleeve runs from the shoulder behind the door to the wrist, however far that is. a: how far the door has swung
    const reach = (pal, a) => { sleeve.visible = g.visible && pal.g.visible; if (!sleeve.visible) return; const lx = -.14 * size - DW, lz = -.36, wx = DW + lx * Math.cos(a) + lz * Math.sin(a), wz = -lx * Math.sin(a) + lz * Math.cos(a); pal.shoulder(1, from); sleeve.position.copy(from); from.set(wx, y, wz).sub(sleeve.position); const l = from.length(); sleeve.scale.set(size, l, size); sleeve.quaternion.setFromUnitVectors(up, from.multiplyScalar(1 / l)); };
    return { g, reach, grab(k, tap) { g.visible = k > .01; if (!g.visible) return; hand.position.z = lerp(-.9, 0, ramp(k, 0, .4)); f.forEach((o, i) => { const e = ramp(k, i * .2, i * .2 + .55); o.rotation.set(0, lerp(2.2, PI * 2, e) + (e > .99 ? -tap * [1, .5, 0][i] : 0), (1 - i) * .13); }); } };
  };

  // ---------- the room: a wall with three doors, and a bright hall behind it. Made the first time it is needed
  // Each door is built as if its lock were on the left, like the photo. s = -1 mirrors it. gap: the edge where the lock is
  const DW = 5, DH = 12.4, LAMP = 4.2, LOCKY = 6.2, GRIPY = 3.55, EYE = 9.95, RING = 1.2, Z0 = -775, HUES = ['#e8382f', '#37a84a', '#2386e0'];
  const DOORS = [{ s: -1, gap: -5.85, hue: 0, who: 'teal' }, { s: 1, gap: -1.65, hue: 1, who: 'orange' }, { s: 1, gap: 5.45, hue: 2, who: 'pink' }], WALL = [-3.75, 4.4];   // WALL: where one door's part of the picture ends and the next begins
  let S = null;
  const build = function* () {   // stops for a moment at every yield, see prep()
    const root = new T.Group(), LOCKS = makeLock(); root.position.z = Z0; root.name = 'hold'; yield;
    // wall, frame, skirting and floor
    const room = kit(), hole = (s, x0, x1, y0, y1) => { const h = new T.Path(); h.moveTo(x0, y0); h.lineTo(x0, y1); h.lineTo(x1, y1); h.lineTo(x1, y0); h.closePath(); s.holes.push(h); };
    const frame = poly([[-11.7, .02], [11.7, .02], [11.7, DH + 1.5], [-11.7, DH + 1.5]]), wall = poly([[-40, -1], [40, -1], [40, 34], [-40, 34]]);
    const at = DOORS.map(d => (d.s < 0 ? [d.gap - DW, d.gap] : [d.gap, d.gap + DW])); at.forEach(([a, b]) => hole(frame, a, b, .03, DH)); hole(wall, -11, 11, -.9, DH + 1);
    room.add(raise(frame, -.9, 0, .05), '#b3a9c9'); room.add(raise(wall, -.9, -.22, 0), '#625a86'); [[-26.4], [26.4]].forEach(([x]) => { room.add(CUBE, '#584f78', x, 2.4, -.2, { s: [29.4, 4.8, .3] }); room.add(CUBE, '#e7dccb', x, 4.9, -.1, { s: [29.4, .3, .5] }); room.add(CUBE, '#3f3759', x, .4, 0, { s: [29.4, .8, .4] }); });
    [[-3.75, 0], [4.35, 0]].forEach(([x]) => room.add(CUBE, '#8d82a8', x, DH / 2 + .7, .01, { s: [.09, DH + 1.4, .04] }));   // where one frame ends and the next begins
    mesh(room.done(), matt, root); yield;
    const lino = mat('#ffffff', own, { shininess: 60, map: (() => { const t = canvasTex(256, 256, g => { ['#7f779c', '#8f87ab'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * 128, 0, 128, 128); g.fillRect(128 - i * 128, 128, 128, 128); }); g.strokeStyle = '#6b6388'; g.lineWidth = 3; g.strokeRect(0, 0, 128, 128); g.strokeRect(128, 128, 128, 128); }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(15, 9); return t; })() });
    const floor = mesh(new T.PlaneGeometry(90, 54).rotateX(-PI / 2), lino, root, 0, .14, 26); floor.castShadow = false;
    // the hall: so bright that a door which is open can't be missed. The other children wait at the back
    const hall = mesh(new T.PlaneGeometry(64, 21), new T.MeshBasicMaterial({ fog: false, map: canvasTex(1024, 336, (g, w, h) => {
      const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, '#ff9d3c'); r.addColorStop(.55, '#ffd45e'); r.addColorStop(1, '#fff0b0'); g.fillStyle = r; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 15; i++) { const x = 40 + i * 68 + (i * 37 % 23), y = 228 + i * 53 % 26, k = .8 + (i * 29 % 10) / 28; g.save(); g.translate(x, y); g.scale(i * 7 % 3 ? k : -k, k); g.fillStyle = '#c4622a'; g.beginPath(); g.moveTo(-20, 140); g.bezierCurveTo(-30, 60, -26, 20, -24, -6); [[-24, -8], [-17, -22], [-6, -29]].forEach(([a, b], j) => { g.lineTo(a - 9 + j * 3, b - 6 - j * 2); g.lineTo(a + 6, b - 3); }); g.bezierCurveTo(10, -30, 20, -22, 26, -15); g.bezierCurveTo(44, -13, 50, -6, 48, 1); g.lineTo(20, 7); g.lineTo(44, 10); g.bezierCurveTo(40, 18, 26, 19, 14, 20); g.bezierCurveTo(16, 50, 24, 90, 22, 140); g.closePath(); g.fill(); g.fillStyle = '#ffe96b'; g.beginPath(); g.ellipse(9, -14, 6, 5.500, -.2, 0, 7); g.fill(); g.fillStyle = '#5d1d08'; g.beginPath(); g.ellipse(10, -14, 1.500, 4.500, 0, 0, 7); g.fill(); g.restore(); }
    }) }), root, 0, 9.4, -11, false); hall.name = 'hall'; yield;
    mesh(new T.PlaneGeometry(64, 10.2).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#f7c766', fog: false }), root, 0, .02, -6, false);
    // signs: 1, 2 and 3 on the doors, which are also the keys, so a door that swings open takes its number along. And a painted board above them
    const late1 = !document.fonts?.check('900 96px Grandstander') && [], sign = (w, h, draw) => { const t = canvasTex(w, h, draw); if (late1) late1.push([t, w, h, draw]); return t; };   // painted before the letters had arrived (a page that comes straight back to the doors)? Then once more when they are there
    if (late1) document.fonts.load('900 96px Grandstander').then(() => late1.forEach(([t, w, h, draw]) => { draw(t.image.getContext('2d'), w, h); t.needsUpdate = true; })).catch(() => {});
    const disc = (n, D, leaf) => { const t = sign(128, 128, g => { g.fillStyle = '#ffce1f'; g.fillRect(0, 0, 128, 128); g.fillStyle = INK; g.font = '900 96px Grandstander, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 64, 72); }), o = mesh(new T.CircleGeometry(.84, 30), mat('#ffffff', own, { map: t, shininess: 4, specular: '#111111' }), leaf, DW / 2, 1.62, .125); o.castShadow = false; o.scale.x = D.s; };
    const board = mesh(new T.BoxGeometry(9.6, 2.2, .4), ['#c98f5a', '#c98f5a', '#c98f5a', '#c98f5a', 0, '#c98f5a'].map(c => c ? mat(c, own) : mat('#ffffff', own, { map: sign(960, 220, (g, w, h) => { g.fillStyle = '#fff3dc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7b46c9'; g.lineWidth = 16; g.strokeRect(16, 16, w - 32, h - 32); g.fillStyle = INK; g.font = '900 118px Grandstander, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BACK DOORS', w / 2, h / 2 + 12); }) })), root, 0, DH + 3, 0); board.rotation.z = -.025; board.name = 'board'; yield;

    const flags = new T.Group(), rope = kit(), five = kit(), late = kit(), pennant = raise(poly([[-.62, 0], [0, -1.5], [.62, 0]]), 0, .08, .02), N = 18; root.add(flags);
    for (let i = 0; i < N; i++) { const u = (i + .5) / N, x = -12.6 + u * 25.2, sag = v => DH + 6.6 - 2 * (1 - (v * 4 % 2 - 1) ** 2) * .55, y = sag(u), a = Math.atan2(sag(u + .01) - sag(u - .01), .504), c = ['#e8382f', '#ff8a1f', '#ffce1f', '#37a84a', '#2386e0', ''][i % 6]; (c ? five : late).add(pennant, c || '#ffffff', x, y, 0, { r: [0, 0, a + (i % 3 - 1) * .05] }); rope.add(CUBE, '#fff3dc', x, y + .02, .05, { r: [0, 0, a], s: [1.46, .09, .06] }); }
    mesh(five.done(), matt, flags); mesh(rope.done(), matt, flags); const violet = mat('#8f8a9c', own, { vertexColors: true, shininess: 4 }); mesh(late.done(), violet, flags); yield;

    // on wide pictures there is bare wall at both sides, so the children have put up what they drew
    [[-14.1, 9.4, .05, g => { [['#22b8b0', 58], ['#ff8a1f', 128], ['#ff7eb0', 198]].forEach(([c, x], i) => { g.strokeStyle = c; g.beginPath(); g.moveTo(x, 118); g.lineTo(x + 3, 172); g.lineTo(x - 13, 208); g.moveTo(x + 3, 172); g.lineTo(x + 17, 207); g.moveTo(x - 34, 138 + i * 4); g.lineTo(x + 35, 142 - i * 3); g.moveTo(x + 3, 168); g.quadraticCurveTo(x + 24, 180, x + 28, 160); g.stroke(); g.beginPath(); g.arc(x, 96, 23, 0, 7); g.stroke(); g.beginPath(); [-14, 0, 14].forEach(q => { g.moveTo(x + q - 5, 74); g.lineTo(x + q, 58); g.lineTo(x + q + 6, 74); }); g.stroke(); g.strokeStyle = g.fillStyle = INK; g.fillRect(x - 11, 88, 6, 8); g.fillRect(x + 6, 88, 6, 8); g.beginPath(); g.arc(x, 101, 10, .2, 2.9); g.stroke(); }); g.strokeStyle = '#ffce1f'; g.beginPath(); g.arc(26, 24, 18, 0, 7); for (let a = 0; a < 6; a++) { g.moveTo(26 + Math.cos(a) * 25, 24 + Math.sin(a) * 25); g.lineTo(26 + Math.cos(a) * 38, 24 + Math.sin(a) * 38); } g.stroke(); g.strokeStyle = '#37a84a'; g.beginPath(); for (let x = 8; x < 250; x += 12) { g.moveTo(x, 236); g.lineTo(x + 5, 216 + x % 7); } g.stroke(); }],
      [14.5, 9.7, -.07, g => { g.strokeStyle = '#8a4be0'; g.strokeRect(56, 66, 144, 172); g.fillStyle = '#8a4be0'; g.beginPath(); g.arc(180, 176, 8, 0, 7); g.fill(); g.fillStyle = '#ff7eb0'; g.beginPath(); g.moveTo(106, 146); g.quadraticCurveTo(100, 212, 124, 212); g.quadraticCurveTo(148, 212, 142, 145); g.fill(); g.strokeStyle = '#d9568c'; g.beginPath(); g.moveTo(124, 152); g.lineTo(124, 190); g.stroke(); g.strokeStyle = INK; g.beginPath(); g.arc(124, 124, 40, 2.4, 7.1); g.moveTo(92, 146); g.lineTo(156, 144); g.stroke(); g.fillStyle = INK; g.fillRect(104, 110, 8, 14); g.fillRect(136, 109, 8, 14); g.font = '900 42px Grandstander, "Arial Black", sans-serif'; g.textAlign = 'center'; g.fillStyle = '#e8382f'; g.fillText('YUM', 128, 48); }]].forEach(([x, y, a, draw]) => {
      const o = mesh(new T.PlaneGeometry(3.9, 3.9), mat('#ffffff', own, { shininess: 2, map: sign(256, 256, g => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 256, 256); g.lineWidth = 6; g.lineCap = g.lineJoin = 'round'; draw(g); }) }), root, x, y, .06); o.rotation.z = a; o.castShadow = false; mesh(new T.PlaneGeometry(1.2, .42), mat('#ffe27a', own, { shininess: 2 }), o, 0, 1.9, .03, false).rotation.z = -.1;
    });

    const beam = canvasTex(64, 256, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, '#ffffff'); r.addColorStop(.35, '#ffffff90'); r.addColorStop(1, '#ffffff00'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
    const halo = canvasTex(128, 128, g => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, '#ffffffff'); r.addColorStop(.3, '#ffffff80'); r.addColorStop(1, '#ffffff00'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
    const units = []; for (const [i, D] of DOORS.entries()) {
      const g = group(root, D.gap, 0, 0); g.scale.x = D.s; const suit = SUITS[D.who];
      // the leaf hangs on its far edge and swings towards the player
      const swing = group(g, DW, 0, 0), leaf = group(swing, -DW, 0, 0), panel = poly([[.05, .16], [DW - .04, .16], [DW - .04, DH - .06], [.05, DH - .06]]), eye = new T.Path(); eye.absellipse(DW / 2, EYE, RING, RING, 0, PI * 2, true); panel.holes.push(eye);
      // The door's color comes back from the floor up while it locks: up to uFill it is painted, above that it is gray. uLit: light from the hall creeps round the edge
      const u = { uFill: { value: -1 }, uHue: { value: new T.Color(HUES[D.hue]) }, uLit: { value: 0 }, uTop: { value: 0 } }, skin = new T.MeshPhongMaterial({ vertexColors: true, shininess: 34, specular: '#232323', fog: false });
      skin.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); sh.vertexShader = 'varying vec2 vAt;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt=position.xy;'); sh.fragmentShader = 'uniform float uFill,uLit,uTop;uniform vec3 uHue;varying vec2 vAt;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat wet=1.-smoothstep(uFill-.05,uFill+.05,vAt.y+sin(vAt.x*2.6+uFill*2.)*.14);diffuseColor.rgb*=mix(vec3(.74,.75,.80),uHue,wet);').replace('#include <fog_fragment>', 'gl_FragColor.rgb+=vec3(1.,.95,.75)*uTop*exp(-abs(vAt.y+sin(vAt.x*2.6+uFill*2.)*.14-uFill)*3.);gl_FragColor.rgb+=vec3(1.,.62,.2)*uLit*(.12+.55*exp(-vAt.x*1.1));'); };
      const wood = kit(); wood.add(raise(panel, -.45, 0, .05), '#ffffff'); wood.add(raise(poly([[.75, .55], [DW - .7, .55], [DW - .7, 2.7], [.75, 2.7]]), -.05, .1, .05), '#e9e9ee'); mesh(wood.done(), skin, leaf); yield;
      const fit = kit(), GX = 1.15; fit.add(new T.TorusGeometry(RING + .02, .19, 10, 40), '#f3eee6', DW / 2, EYE, .02);
      fit.add(ROD, '#a87b34', GX, GRIPY, .1, { r: [PI / 2, 0, 0], s: [.52, .2, .52] }); fit.add(ROD, INK, LAMP, LOCKY, .06, { r: [PI / 2, 0, 0], s: [.38, .16, .38] }); mesh(fit.done(), paint, leaf);
      disc(i + 1, D, leaf);
      // the lock, its bars, the handle and the lamp. Shadows of the plates are painted, because the real one is too thin to see
      const [far, near] = LOCKS.under(D.s), dusk = flat({ vertexColors: true, opacity: .3, side: T.DoubleSide }), big = mesh(LOCKS.big, steel, leaf, 0, LOCKY, 0), latch = mesh(LOCKS.latch, steel, leaf, 0, LOCKY, 0), small = mesh(LOCKS.small, steel, g, 0, LOCKY, 0), glowM = flat({ opacity: 0, side: T.DoubleSide }), glow = mesh(LOCKS.glow, glowM, latch, 0, 0, 0, false); big.castShadow = small.castShadow = false; glow.visible = false;
      const lock = [big, latch, small, mesh(far, dusk, leaf, 0, LOCKY, 0, false), mesh(near, dusk, g, 0, LOCKY, 0, false)];
      const lk = kit(); lk.add(ROD, '#d7a94c', 0, 0, 0, { r: [PI / 2, 0, 0], s: [.27, .62, .27] }); lk.add(ROD, '#d7a94c', 1.05, 0, .26, { r: [0, 0, PI / 2], s: [.24, 2.1, .2] }); lk.add(BALL, '#d7a94c', 0, 0, .26, { s: [.3, .3, .26] }); lk.add(BALL, '#e8c06a', 2.12, -.03, .26, { s: [.3, .3, .25] }); const lever = mesh(lk.done(), paint, leaf, GX, GRIPY, .42);
      const lampM = new T.MeshBasicMaterial({ color: '#ff3b2f', fog: false }), lamp = mesh(new T.SphereGeometry(.25, 16, 12), lampM, leaf, LAMP, LOCKY, .16, false), aura = mesh(new T.PlaneGeometry(1.7, 1.7), flat({ map: halo, color: '#ff3b2f' }), leaf, LAMP, LOCKY, .45, false);
      const barM = new T.MeshBasicMaterial({ color: '#8df03c', fog: false }), bar = mesh(new T.PlaneGeometry(1, .24).translate(.5, 0, 0), barM, leaf, .48, 4.62, .1, false), groove = mesh(new T.PlaneGeometry(3.64, .44).translate(1.82, 0, 0), new T.MeshBasicMaterial({ color: INK, fog: false }), leaf, .38, 4.62, .08, false);
      // the round window: thin glass, and the fog somebody breathes on it
      const glass = mesh(new T.CircleGeometry(RING, 32), flat({ color: '#ffffff', opacity: .1 }), leaf, DW / 2, EYE, -.12, false), mist = mesh(new T.PlaneGeometry(RING * 2, RING * 1.7), flat({ map: halo, opacity: 0 }), leaf, DW / 2, EYE - .25, -.1, false), smear = mesh(new T.PlaneGeometry(.62, 1), flat({ map: halo, color: '#ffffff', opacity: 0 }), leaf, DW / 2, EYE, -.09, false);
      yield; const paws = [paw(suit, leaf, g, 7.95, 1.05), paw(suit, leaf, g, 2.2, 1)];
      yield; const pal = kid(suit, i, g); yield;
      // a toy block to stand on: that is how somebody this small looks round the edge at the height of the lock
      const bk = kit(), tint = ['#ffce1f', '#2386e0', '#ff8a1f'][i]; bk.add(raise(poly([[-1.15, 0], [1.15, 0], [1.15, STOOL], [-1.15, STOOL]]), -1, 1, .1, 2), tint); [-1, 1].forEach(q => bk.add(CUBE, '#fff3dc', 0, STOOL / 2, q * .98, { s: [1.6, STOOL * .66, .08] })); bk.add(CUBE, '#fff3dc', -1.13, STOOL / 2, 0, { s: [.08, STOOL * .66, 1.4] }); const block = mesh(bk.done(), paint, g); block.visible = false;
      // the light that falls into the room through the gap, one unit wide at the wall
      const wedge = new T.BufferGeometry(); wedge.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 1, 0, 0, -.7, 0, 11, 2.1, 0, 11], 3)); wedge.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2)); wedge.setIndex([0, 2, 1, 1, 2, 3]);
      const spill = mesh(wedge, flat({ map: beam, color: '#ffb347', blending: T.AdditiveBlending, side: T.DoubleSide }), g, 0, .17, 0, false); spill.visible = false;
      units.push({ D, g, swing, leaf, u, lock, big, small, latch, glow, glowM, block, lever, lampM, lamp, aura, bar, barM, groove, glass, mist, smear, paws, pal, spill }); yield;
    }
    // the tail that is in the way of the last door, and one more claw to wave goodbye with
    const tails = units.map((n, i) => { const [, , suit, deep] = SUITS[DOORS[i].who], k = kit(), g = group(n.g); tail(k, '#' + new T.Color(suit).lerp(new T.Color('#ffffff'), .22).getHexString(), deep, .76, q => [2.7 - 2 * ramp(q, 0, .42) - 2.7 * ramp(q, .4, 1), 1.7 - .75 * Math.sin(Math.min(1, q * 1.5) * PI) * .9 + 2.7 * ramp(q, .58, 1), -1.5 + 3.4 * ramp(q, .05, .7) + .3 * Math.sin(q * 3.1)]); mesh(k.done(), paint, g).receiveShadow = false; g.visible = false; return g; }); yield;
    const wave = units.map((n, i) => { const [, , suit, deep] = SUITS[DOORS[i].who], k = kit(), g = group(n.leaf, DW / 2, EYE - 1.5, -1.1); k.add(ROD, suit, 0, -.35, 0, { s: [.3, 1.9, .3] }); [-.5, -.1, .3].forEach(y => k.add(ROD, deep, 0, y, 0, { s: [.31, .1, .31] })); k.add(BALL, suit, 0, .95, 0, { s: [.58, .5, .36] }); k.add(BALL, FELT, 0, .88, .2, { s: [.34, .28, .2] });
      [-.62, 0, .62].forEach(a => { const sx = Math.sin(a), sy = Math.cos(a); k.add(BALL, suit, sx * .68, .95 + sy * .66, 0, { r: [0, 0, -a], s: [.215, .46, .21] }); k.add(BALL, deep, sx * .74, .95 + sy * .72, .17, { r: [0, 0, -a], s: [.13, .04, .06] }); k.add(HOOK, FELT, sx * .98, .95 + sy * .98, 0, { r: [0, 0, -a], s: [.62, .46, .62] }); }); mesh(k.done(), paint, g).receiveShadow = false; g.scale.setScalar(.98); g.visible = false; return g; });
    const sparks = new T.InstancedMesh(CUBE, new T.MeshBasicMaterial({ color: '#fff3a8', fog: false }), N); sparks.frustumCulled = false; sparks.visible = false; sparks.userData.t = 0; root.add(sparks);
    return { root, units, tails, wave, sparks, board, flags, violet, lock: LOCKS };
  };

  // ---------- building it in small steps. Making the room and showing it to the graphics chip for the first time takes a phone a good part of a second, and that must not be the second in which a handle turns.
  // So it happens while the hack covers the picture: prep() does one small step per frame. First the pieces are made, and then each is painted once, into a single pixel, because only then does the chip work out how to paint it
  let making = null, rest = .35, known = false;   // rest: secs until the next step. At first the hack still has to unfold
  const finish = () => { making = making || build(); for (;;) { const r = making.next(); if (r.done) { S = r.value; making = null; return; } } };
  const rehearse = function* () {
    const list = [], all = [], lights = scene.children.filter(o => o.isLight); S.root.traverse(o => { all.push(o); if (o.isMesh) list.push(o); });
    const paints = new Set(), isNew = o => { const n = paints.size; [o.material].flat().forEach(m => paints.add(m)); return paints.size > n; };
    while (list.length) {   // five at a time, but never two new paints in one go: a new paint is what takes long
      const some = [list.shift()]; isNew(some[0]); while (list.length && some.length < 5 && paints.has([list[0].material].flat()[0])) some.push(list.shift());
      const was = all.map(o => o.visible), cull = some.map(o => o.frustumCulled);   // layer 1 is only used here: the camera sees nothing but these few
      all.forEach(o => { o.visible = true; }); some.forEach(o => { o.layers.set(1); o.frustumCulled = false; }); lights.forEach(o => o.layers.enable(1)); cam.layers.set(1); scene.add(S.root);
      try { W.draw(); } finally { scene.remove(S.root); cam.layers.set(0); lights.forEach(o => o.layers.disable(1)); some.forEach((o, k) => { o.layers.set(0); o.frustumCulled = cull[k]; }); all.forEach((o, k) => { o.visible = was[k]; }); }
      yield;
    }
  };
  const prep = dt => {
    if (known || G || (rest -= dt) > 0) return; const t = performance.now(), r = (making = making || (S ? rehearse() : build())).next(); rest = performance.now() - t > 9 ? .06 : 0;   // after a long step the hack gets a few frames for itself
    if (r.done) { making = null; if (S) { known = true; W.draw(true); } else S = r.value; }
  };

  // ---------- the camera. One wide shot that fits the three doors into the part of the picture that is free, and one close-up of the lock
  let wide = { w: 1, h: 1, f: 1, cx: 0, cy: 0, D: 26, y: 4.6 };
  const measure = () => {
    const s = getComputedStyle(box), em = parseFloat(s.fontSize) || 16, [t, r, b, l] = s.getPropertyValue('--hold').trim().split(/\s+/).map(n => parseFloat(n) * em), w = Math.max(1, box.clientWidth), h = Math.max(1, box.clientHeight), fw = w - l - r, fh = h - t - b, u = Math.min(fw / 21.9, fh / (DH + 2.5));
    const spare = fh - u * (DH + 2.5);   // whatever height is left over goes mostly to the floor, where the light falls
    if (S) { S.board.visible = spare > u * 3.4; S.flags.visible = spare > u * 8; }   // only where there is wall to hang it on
    wide = { w, h, u, f: u * 26, cx: l + fw / 2, cy: h - b - spare * .38 - u * (.9 + 4.6), D: 26, y: 4.6 };
    knobs.forEach((b, i) => { const D = DOORS[i], far = D.gap + D.s * DW, [x0, y0] = spot(Math.min(D.gap, far), DH), [x1, y1] = spot(Math.max(D.gap, far), .1); place(b, x0, y0); b.style.width = (x1 - x0).toFixed(1) + 'px'; b.style.height = (y1 - y0).toFixed(1) + 'px'; });
    if (was.heli) was.heli.position.set(flown() && (w - wide.cx) / u * .885 > HELI[0] + 1.7 ? HELI[0] : 200, ...HELI.slice(1));   // all of the helicopter or nothing. Whoever walked here left it on its pad
  };
  const lens = (f, cx, cy) => { cam.aspect = wide.w / wide.h; const h = 2 * f * Math.tan(cam.fov * PI / 360), w = h * cam.aspect; cam.setViewOffset(w, h, w / 2 - cx, h / 2 - cy, wide.w, wide.h); };
  const spot = (x, y, z = 0) => { const k = wide.f / (wide.D - z); return [wide.cx + x * k, wide.cy - (y - wide.y) * k]; };   // where a point of the room is in the wide shot, in pixels
  // How far a door has to swing until the gap looks g wide from where the camera is
  const angle = (D, g) => { const cx = -D.gap * D.s; let a = 0, b = 1.5; for (let i = 0; i < 14; i++) { const m = (a + b) / 2, x = DW - DW * Math.cos(m), z = DW * Math.sin(m); if (cx + (x - cx) * wide.D / (wide.D - z) < g) a = m; else b = m; } return (a + b) / 2; };
  const GAP = 3.5, STOOL = 1.75;   // how wide the gap looks when a door is all the way open
  const gapOf = o => GAP * (1 - (1 - Math.min(1, o)) ** 1.7);

  // ---------- what lies over the picture: it takes the fingers, shows a hand the first time, and carries a few words
  const el = document.createElement('section'); el.id = 'hold'; el.hidden = true; el.tabIndex = -1; el.setAttribute('aria-label', 'Hold the doors shut. Press and hold a door, or the keys 1, 2 and 3.');
  // One button per door, in the order they stand there, for Tab, Enter, Space and screen readers. Fingers and the mouse go right through them and press the picture
  el.innerHTML = [1, 2, 3].map(n => `<button type="button" class="hd-door" aria-label="Door ${n}"></button>`).join('') + '<p class="hd-ears" role="status"></p><div class="hd-hand" hidden><i></i><svg viewBox="0 0 64 72" aria-hidden="true"><path d="M23 8c4 0 6 3 6 6v18l2-4c2-3 8-2 8 2 3-3 8-1 8 3 3-2 8 0 8 4v12c0 12-7 20-19 20-9 0-13-4-17-11L8 40c-2-4 3-8 7-5l2 3V14c0-3 2-6 6-6z" fill="#fffaf0" stroke="#2b1637" stroke-width="4" stroke-linejoin="round"/></svg></div><b class="hd-tag" hidden></b><b class="hd-tag hd-say" hidden></b>';
  box.append(el); const knobs = [...el.querySelectorAll('.hd-door')], ears = el.querySelector('.hd-ears'), hand = el.querySelector('.hd-hand'), [tagA, tagB] = el.querySelectorAll('.hd-tag');
  const place = (e, x, y) => { e.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`; };
  const show = (e, on) => { if (e.hidden === on) e.hidden = !on; };
  const tag = (e, text, x, y, secs) => {
    e.textContent = text; e.hidden = false; const q = e.offsetWidth / 2 + 6; place(e, e.at = clamp(x, q, wide.w - q), y); e.half = q; e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); G.tags.set(e, secs);
    if (!tagA.hidden && !tagB.hidden && Math.abs(tagA.at - tagB.at) < tagA.half + tagB.half - 6) tagA.hidden = true;   // on a phone two of them don't fit side by side, and then the tail is what matters
  };

  // ---------- for ears: what a player who can't see the doors has to know. One short thing at a time, not the same again right away, and nothing that the sign says too
  // The bubble is not read out here: it is mostly jokes, and with them everything else would come many seconds too late. (Its id is "line", but so is the terminal's typing line)
  const bubble = document.getElementById('words')?.parentElement, aloud = on => bubble?.setAttribute('aria-live', on ? 'polite' : 'off');
  let news = [], newsAt = 0, signed = ''; const goal = t => { signed = t; write(t); };
  const tell = (d, what) => { if (G.t - (d.told[what] ?? -9) < 5) return; news = news.filter(n => n[0] !== d); if (what === 'tail') { news.unshift([d, what]); newsAt = Math.min(newsAt, G.t + .5); } else news.push([d, what]); };   // the tail can't wait: that door has to be let go
  const speakUp = () => {
    if (!news.length || G.t < newsAt) return; const [d, what] = news.shift(), n = d.i + 1; if (what === 'opening' && d.stage !== 'open' || what === 'shut' && (d.stage !== 'shut' || !d.held) || what === 'tail' && d.tail !== 'in') return;   // too late, that is over
    d.told[what] = G.t; newsAt = G.t + 1.5; const text = what === 'tail' ? `There's a tail in door ${n}.` : `Door ${n} is ${what}.${what === 'shut' && signed !== WORDS.keep ? ' Keep holding.' : ''}`; ears.setAttribute('aria-live', what === 'tail' ? 'assertive' : 'polite'); ears.textContent = ears.textContent === text ? text + '\u00a0' : text;   // assertive: before anything that is still waiting to be read out
  };
  // A button's name also says how its door is doing, but it never changes while the player is on it, or it would be read out again
  const nameOf = d => { if (d.called === d.stage || document.activeElement === knobs[d.i]) return; d.called = d.stage; const t = `Door ${d.i + 1}${d.stage === 'locked' ? ', locked' : d.stage === 'open' || d.stage === 'visit' ? ', open' : ''}`; if (knobs[d.i].getAttribute('aria-label') !== t) knobs[d.i].setAttribute('aria-label', t); };

  // ---------- fingers, mouse and keys. A door is held while anything presses it, and a thumb that slides on takes the next door
  let G = null, done = null, was = {}; const touches = new Map();
  const doorAt = x => { const [a, b] = WALL.map(v => spot(v, 0)[0]); return x < a ? 0 : x < b ? 1 : 2; };
  const here = e => e.clientX - G.left;
  const down = e => { if (!G || busy() || e.button > 0) return; e.preventDefault(); const r = box.getBoundingClientRect(); G.left = r.left; G.top = r.top; G.py = e.clientY - r.top; touches.set(e.pointerId, doorAt(here(e))); try { el.setPointerCapture(e.pointerId); } catch (x) { /* it has already gone */ } touch(); };
  const moveTo = e => { if (!G || !touches.has(e.pointerId)) return; const x = here(e), n = doorAt(x), o = touches.get(e.pointerId); G.py = e.clientY - G.top; if (n !== o && doorAt(x + (n > o ? -14 : 14)) === n) { touches.set(e.pointerId, n); touch(); } };
  const up = e => { if (touches.delete(e.pointerId)) touch(); };
  // Which key it is comes from its place on the keyboard: with Shift held down, 1 is called "!". Letting go always counts, also while a question is open
  const key = e => { if (!G) return; const n = +(/^(?:Digit|Numpad)([123])$/.exec(e.code)?.[1] || (/^[123]$/.test(e.key) ? e.key : 0)); if (!n) return; if (e.type === 'keyup') { if (touches.delete('k' + n)) touch(); } else if (!busy() && !e.ctrlKey && !e.metaKey && !e.altKey) { touches.set('k' + n, n - 1); if (!e.repeat) G.py = 0; touch(); } };
  const letGo = () => { touches.clear(); touch(); G?.doors.forEach(d => { d.linger = 0; }); };
  // down: a finger is on the door. held: it is being pushed, which step() works out from that
  const touch = () => { if (!G) return; const on = new Set(touches.values()); G.doors.forEach((d, i) => { const h = on.has(i); if (h === d.down) return; d.down = h; knobs[i].setAttribute('aria-pressed', h); if (h) { d.turnNo = ++G.presses; d.since = G.t; grip(d); return; } d.linger = LINGER; if (G.stage !== 'play' || d.stage === 'locked' || d.tail === 'in') return; G.short = G.t - d.since < SHORT ? G.short + 1 : 0; if (G.short > 2) { G.short = 0; G.help = 4; goal(WORDS.tap); } }); };
  el.addEventListener('pointerdown', down); el.addEventListener('pointermove', moveTo); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => el.addEventListener(n, up)); el.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', key); addEventListener('keyup', key); addEventListener('blur', letGo); document.addEventListener('visibilitychange', () => { if (document.hidden) letGo(); });

  // The buttons: Enter or Space holds the door for as long as the key is down. A screen reader or a switch can only click, so there one click holds it and the next lets go
  let typedAt = -1e4; const isGo = e => e.key === 'Enter' || e.key === ' ';
  el.addEventListener('keydown', e => { const i = knobs.indexOf(e.target); if (i < 0 || !isGo(e)) return; e.preventDefault(); typedAt = performance.now(); if (!G || busy() || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; touches.set('b' + i, i); G.py = 0; touch(); });
  const offKnob = i => { if (touches.delete('b' + i)) touch(); };
  addEventListener('keyup', e => { if (!isGo(e)) return; if (knobs.includes(e.target)) { e.preventDefault(); typedAt = performance.now(); } knobs.forEach((b, i) => offKnob(i)); });
  el.addEventListener('pointerdown', () => { if (knobs.includes(document.activeElement)) document.activeElement.blur(); });   // a finger or the mouse takes over: no ring any more
  knobs.forEach((b, i) => { b.addEventListener('blur', () => offKnob(i)); b.addEventListener('click', e => { if (!G || busy() || e.detail || performance.now() - typedAt < 300) return; if (!touches.delete('c' + i)) touches.set('c' + i, i); touch(); }); });
  // An iPhone answers a long press with a magnifier, a selection or a menu, and a finger that starts at the left edge with a swipe back to the last page. It all begins with touchstart, so that ends here: on the doors, and on the bare rim around the picture. Every other button keeps its taps
  const noPress = e => { if (e.cancelable) e.preventDefault(); }, rim = e => { if (e.target === e.currentTarget) noPress(e); }, page = box.parentElement;
  el.addEventListener('touchstart', noPress, { passive: false });

  // ---------- sounds, all from the game's own tones. What is still ringing stops with the scene, with the Sound button, and when the page is hidden
  let ringing = []; const tone = (...a) => { const g = play1(...a); if (g) { ringing.push([g, g.context.currentTime + (a[4] || 0)]); if (ringing.length > 40) ringing.shift(); } };
  const hush = () => { for (const [g, at] of ringing.splice(0)) { const t = g.context.currentTime, p = g.gain; if (at > t) { g.disconnect(); continue; } (p.cancelAndHoldAtTime || p.cancelScheduledValues).call(p, t); p.setTargetAtTime(0, t, .012); } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); }); addEventListener('click', () => { if (!loud()) hush(); });   // on the window, so after the Sound button has done its work
  const hear = {
    rattle: () => [0, .09, .21, .3].forEach((at, i) => tone([1500, 1180, 1620, 1050][i], .05, 'square', .045, at, 700)), creak: () => { tone(150, .5, 'sawtooth', .075, 0, 260); tone(236, .32, 'sawtooth', .055, .2, 170); }, push: () => { tone(120, .16, 'sine', .3, 0, 60); tone(210, .22, 'sawtooth', .03, .02, 130); },
    shut: () => { tone(84, .22, 'sine', .42, 0, 38); tone(300, .06, 'triangle', .12, 0, 120); }, tick: k => tone(420 + k * 520, .05, 'square', .065 + k * .035, 0, 300 + k * 400), bump: () => tone(76, .2, 'sine', .34, 0, 34),
    // Three clicks, each one higher and bigger than the last, and the third gets the top note too
    click: n => { const v = [.5, .7, 1][n]; tone(1900, .035, 'square', .14 * v, 0, 500); tone(980, .05, 'square', .12 * v, .035, 240); tone(70, .3, 'sine', .5 * v, .03, 32); (n > 1 ? [0, 4, 7, 12] : [0, 4, 7]).forEach((s, i) => tone([392, 494, 587][n] * 2 ** (s / 12), .4 + n * .05, 'triangle', .13 * (.7 + .3 * v), .1 + i * .06)); },
    squeak: () => { tone(1150, .13, 'sine', .11, 0, 1750); tone(1600, .1, 'sine', .08, .12, 1200); }, giggle: () => [0, .11, .22, .36, .47].forEach((at, i) => tone(780 + (i % 2) * 190, .1, 'triangle', .1, at, 980 - i * 40)), slurp: () => { tone(300, .34, 'sine', .14, 0, 860); tone(900, .08, 'triangle', .06, .34, 500); }, pop: () => tone(300, .2, 'triangle', .14, 0, 900),
  };

  // ---------- the rules
  const WORDS = {
    start: 'Hold the doors shut!', hint: () => (finger ? 'Press and hold a door!' : 'Press and hold a door, or 1, 2, 3!'), keep: 'Keep holding until it clicks!', click: ['CLICK! One down, two to go!', 'CLICK! One more door!', 'CLICK! All three!'],
    tail: 'Let go for a second!', free: 'Now push it shut!', in: 'Oh no, one got in!', tap: 'Don\'t tap! Press and HOLD!',
  };
  const left = () => G.doors.filter(d => d.stage !== 'locked').length;
  const talk = (at, ...line) => { G.lines.push([G.t + at, line]); G.lines.sort((a, b) => a[0] - b[0]); };
  const grip = d => { G.quiet = 0; if (d.stage === 'locked') { tone(900, .05, 'square', .05, 0, 600); d.rattle = .25; return; } hear.push(); d.shove = 1; if (!G.kept) { G.kept = true; goal(WORDS.keep); } };
  const lockUp = d => {
    d.stage = 'locked'; d.at = 0; d.k = 1; d.o = 0; const n = 3 - left() - 1; hear.click(n); tell(d, 'locked'); locked?.(G.doors.filter(x => x.stage === 'locked').map(x => x.i)); if (touches.delete('c' + d.i)) touch(); goal(WORDS.click[n]); spark(d); if (!calm) { G.shake = 1; if (n < 2) { G.push = PUSHIN; G.hit = d; } }
    if (n === 0) { talk(.7, 'al', quote() || 'That\'s ONE! My shoes are sliding!'); d.lick = .9; G.bold = !relaxed() && !G.visits && G.widest < .47; }
    if (n === 1) { const e = G.doors.find(x => x.stage !== 'locked'); e.tail = 'in'; if (e.stage === 'warn' || e.stage === 'shut') { if (e.held || e.stage === 'warn') spring(e, STOP + .16); else e.rest = Math.min(e.rest, .3); } else e.o = Math.max(e.o, STOP + .1); }
    if (n === 2) { G.stage = 'bye'; G.at = 0; G.bye = d; G.lines.length = 0; say(['al', 'WOOO! We did it, Billybob!']); }
  };
  const spring = (d, to) => { d.stage = 'open'; d.at = 0; d.to = to; d.seen = true; d.burst = d.held ? BURST : 0; hear.creak(); tell(d, 'opening'); if (G.barked || G.t < 6) return; G.barked = true; bark(); };
  const step = dt => {
    G.t += dt; time(dt);
    while (G.lines.length && G.lines[0][0] <= G.t) say(G.lines.shift()[1]);
    if (G.stage === 'drop' && G.t > G.drop) { G.stage = 'play'; goal(WORDS.start); }
    if (G.stage !== 'play') { G.at += dt; G.doors.forEach(d => { d.at += dt; }); return; }
    const slow = relaxed() ? .5 : G.bold ? BOLD : 1; let hands = 0, late = null; G.quiet += dt; G.help = Math.max(0, G.help - dt);
    for (const d of G.doors) if (d.down && d.stage !== 'locked') { hands++; if (!late || d.turnNo > late.turnNo) late = d; G.quiet = 0; if (G.t - d.since > SHORT) G.help = 0; if (G.t - d.since > 1) G.learnt = true; }
    if (hands > 2 && !G.three) { G.three = true; talk(.1, 'al', 'You\'ve only got two hands, Billybob!'); }   // three at once is one too many: the last one slips
    for (const d of G.doors) {
      d.at += dt; if (d.stage === 'locked') { d.held = d.down; continue; } const stuck = d.tail === 'in' || d.tail === 'pull', low = stuck ? STOP : 0;
      if (!d.down) d.linger -= dt; d.held = d.down ? hands < 3 || d !== late : d.linger > 0 && !(stuck && d.said); if (d.stage === 'open') G.widest = Math.max(G.widest, d.o);
      if (d.tail === 'pull' && (d.pull += dt) > PULL) { d.tail = 'gone'; goal(WORDS.free); hear.pop(); }
      // Nothing locks before somebody has tried that door, so everybody meets a raptor on each of them
      if (d.stage === 'warn') { if (d.held && d.seen) { d.stage = 'shut'; d.rest = REST; } else if (d.at > (d.held ? WARN * .6 : WARN)) spring(d, G.bold ? CRACK2 : CRACK); }
      if (d.stage === 'shut') {
        if (stuck && d.held) { spring(d, STOP + .16); continue; }
        if (d.held && !d.seen) d.rest = Math.min(d.rest, EARLY);
        if (d.held && d.seen) {
          const n = Math.floor(d.k * 9); d.k = Math.min(1, d.k + dt / LOCK * (d.down ? 1 : LEAN)); if (Math.floor(d.k * 9) !== n) hear.tick(d.k); d.rest = REST; if ((d.beat -= dt) < 0) { d.beat = 1.05; d.bump = 1; hear.bump(); }
          if (left() === 1 && !calm && d.k > .93) { G.stage = 'snap'; G.at = 0; G.bye = d; G.lines.length = 0; shade(d.D.gap, LOCKY, 5); return; }   // the last one: a close look at the lock while its bars shoot home
          if (d.k >= 1) { lockUp(d); if (G.stage !== 'play') return; }
        } else if ((d.rest -= dt) < 0) { d.stage = 'warn'; d.at = 0; hear.rattle(); if (!G.asked) { G.asked = true; goal(WORDS.hint()); talk(.5, 'me', 'They can work door handles now?'); talk(2.9, 'al', 'Since TUESDAY!'); } }
        continue;
      }
      if (d.stage === 'visit') {
        if (d.at > VISIT) { d.stage = 'open'; d.o = BACK; d.to = 0; goal(left() < 3 ? WORDS.start : WORDS.hint()); } continue;
      }
      if (d.stage !== 'open') continue;
      if (d.held && (d.burst -= dt) <= 0) {
        d.to = 0; d.o = Math.max(low, d.o - PUSH * dt * (d.tail === 'pull' ? 0 : 1));
        if (d.tail === 'in' && d.o <= low) { const n = Math.floor(d.squeak / .55); d.squeak += dt; if (Math.floor(d.squeak / .55) !== n || !d.said) hear.squeak(); if (!d.said) { d.said = true; tell(d, 'tail'); goal(WORDS.tail); talk(.1, 'al', 'Hold on, that\'s a TAIL!'); } if (d.squeak > TIRED) free(d); }
        if (d.o <= 0) { d.stage = 'shut'; d.rest = REST; d.bump = 1; d.beat = .8; hear.shut(); tell(d, 'shut'); }
      } else {
        if (d.o < d.to) d.o = Math.min(d.to, d.o + dt * 1.1); else if (d.tail !== 'pull') { d.to = 0; d.o += CREEP * slow * dt * (.4 + 1.2 * Math.max(0, Math.sin(d.at * 3.1))) * 1.27; }   // it gives way in heaves
        if (d.tail === 'in' && d.said && !d.down && (d.off += dt) > LETGO) free(d);
        if (d.o >= 1) { d.o = 1; d.stage = 'visit'; d.at = 0; if (!relaxed()) cost(COST); goal(WORDS.in); hear.giggle(); G.lines.length = 0; talk(.1, 'al', G.visits++ ? 'ANOTHER one! Out, out, out!' : 'Shoo! Shoo! Back you go!'); }
      }
    }
  };
  const free = d => { d.tail = 'pull'; d.pull = 0; hear.giggle(); const [x, y] = spot(d.D.gap, EYE + RING + .7, 1); tag(tagB, 'Oops! My tail!', x, y, 1.5); talk(1.2, 'me', 'Sorry about your tail!'); };

  // ---------- one frame: turn the numbers above into a picture
  const smooth = (dt, k) => 1 - Math.exp(-dt * k), BIG = 1.55, across = (cx, x, z) => cx + (x - cx) * (wide.D - z) / wide.D;   // BIG: how big the children are in a doorway. across: x of something at depth z that should look as if it were x units from the frame
  // sparks from a lock that shoots home: one mesh, thrown up and falling back down
  const N = 16, dot = new T.Object3D(), fly = dt => { const s = S.sparks, t = s.userData.t += dt; if (t > .55) { s.visible = false; return; } for (let i = 0; i < N; i++) { const a = i * 2.4, v = 3.2 + i * 7 % 5 * .9; dot.position.set(Math.cos(a) * v * t, (i % 3 - 1) * .55 + Math.abs(Math.sin(a)) * v * t - 9 * t * t, .5 + t * (2 + i % 4)); dot.scale.set(.05, .3, .05).multiplyScalar(s.userData.size * (1 - t / .55) * (1 + i % 2)); dot.rotation.set(0, 0, Math.atan2(Math.abs(Math.sin(a)) * v - 18 * t, Math.cos(a) * v) - PI / 2); dot.updateMatrix(); s.setMatrixAt(i, dot.matrix); } s.instanceMatrix.needsUpdate = true; };
  const spark = d => { if (calm) return; const s = S.sparks; s.position.set(d.D.gap - d.D.s * .3, LOCKY, .2); s.userData.t = 0; s.userData.size = G.stage === 'snap' ? .5 : 1.3; s.visible = true; };
  const drawDoor = (d, dt) => {
    const n = d.n, D = d.D, t = G.t + D.gap, open = d.stage === 'open' || d.stage === 'visit', locked = d.stage === 'locked', warn = d.stage === 'warn', held = d.held && !locked;
    // the door follows its number with a little spring, and jolts when somebody bumps into the other side
    d.shown += (d.o - d.shown) * smooth(dt, d.stage === 'open' && !held ? 14 : 26); d.bump = Math.max(0, d.bump - dt * 4.5); d.shove = Math.max(0, d.shove - dt * 5); d.rattle = Math.max(0, d.rattle - dt);
    const jolt = calm ? 0 : d.bump * d.bump * .035 * (held && d.stage === 'shut' ? 1 : 0), caught = d.tail === 'in' && held && open && d.o <= STOP + .01, o = Math.max(0, d.shown + jolt + (caught && !calm ? Math.abs(Math.sin(G.t * 8.5)) * .07 : 0) - (calm ? 0 : d.shove * .03 * (d.shown > .06 ? 1 : 0))), g = gapOf(o), a = angle(D, g) * ramp(o, 0, .045); n.swing.rotation.y = a; d.g = g;
    // the handle: it turns, slips, and turns again
    const turn = warn ? ramp(d.at, .05, .4) * (d.at > .55 && d.at < .72 ? .35 : 1) : open && d.at < .5 ? 1 - d.at * 2 : 0; d.turn += (turn - d.turn) * smooth(dt, 20); n.lever.rotation.z = -d.turn * .85 + (calm || !warn ? 0 : Math.sin(G.t * 46) * .05);
    // the bars: while it locks they come out as far as in the photo, then they shoot
    const L = S.lock, last = d === G.bye, out = locked ? lerp(L.peek * .25, L.travel, clamp(d.at / (last ? .16 : .1)) ** 1.6) : d.k > 0 ? lerp(.12, 1, ramp(d.k, 0, .8)) * L.peek * (calm ? 1 : lerp(1, .25, ramp(d.k, .9, .97))) : .03; d.out += (out - d.out) * (locked ? 1 : smooth(dt, 22));
    // the click: the lock jumps in size, its fingers flash white and sparks fly
    const hit = locked && d.at < .6 ? d.at : 9, jump = calm || hit > .5 ? 1 : 1 + (last ? .1 : .34) * ramp(hit, 0, .07) * (1 - ramp(hit, .14, .5)); n.big.scale.set(jump, jump, 1); n.small.scale.copy(n.big.scale); n.latch.scale.copy(n.big.scale); n.latch.position.x = -d.out * jump; n.big.position.z = n.latch.position.z = n.small.position.z = (jump - 1) * .5; n.glow.visible = hit < .5; if (hit < .5) n.glowM.opacity = (last ? .55 : 1) * (1 - ramp(hit, last ? .14 : .1, .5));   // up close less is enough, and the steel has to stay in sight
    const shiver = locked && !calm && d.at < .35 ? Math.sin(d.at * 95) * .035 * (1 - d.at / .35) : d.rattle > 0 && !calm ? Math.sin(d.rattle * 80) * .04 : 0; n.leaf.position.x = -DW + shiver; n.leaf.position.y = shiver * .6;
    // lamp, bar and color
    const busyLamp = held && d.stage === 'shut', blink = locked ? 1 : busyLamp ? (Math.sin(G.t * 16) > 0 ? 1 : .25) : open ? .6 + .4 * Math.sin(G.t * lerp(7, 15, d.o)) : warn ? .8 : .35; n.lampM.color.set(locked ? '#45e052' : busyLamp ? '#ffd21f' : '#ff3b2f').multiplyScalar(locked ? 1 : .4 + .6 * blink); n.aura.material.color.set(locked ? '#5df06a' : busyLamp ? '#ffe04a' : '#ff5a4a'); n.aura.material.opacity = blink * (locked ? .8 : open || busyLamp ? .6 : .2);
    d.fill += ((locked ? 1.1 : d.k * .68) - d.fill) * smooth(dt, locked ? 11 : 9);   // the last third stays gray, and floods in with the click
    d.bar += (d.k - d.bar) * smooth(dt, 12); n.u.uFill.value = lerp(-.4, DH + .3, d.fill); n.u.uTop.value = busyLamp || locked && d.at < .3 ? .55 : 0; n.groove.visible = n.bar.visible = d.k > 0 && !(locked && d.at > .9); n.bar.scale.x = Math.max(.001, 3.44 * clamp(d.bar)); n.barM.color.set(locked ? '#45e052' : busyLamp && blink === 1 ? '#fff09a' : '#ffd21f');
    n.u.uLit.value += ((open ? .55 + (calm ? 0 : .2 * Math.sin(G.t * 6)) : warn ? .25 : 0) * (held ? .5 : 1) - n.u.uLit.value) * smooth(dt, 9);
    // light through the gap
    n.spill.visible = g > .02; n.spill.scale.set(Math.max(.001, g), 1, 1); n.spill.material.opacity = .85 * ramp(o, 0, .12);
    // claws round the edge. When the player pushes they let go, one finger after the other
    const grab = open && d.stage !== 'visit' ? held ? clamp((o - .03) / .22) : ramp(o, .1, CRACK * .9) : 0; d.claw += clamp(grab - d.claw, -dt * 6, dt * (calm ? 9 : 2.1));
    const in1 = (d.tail === 'in' && open && d.stage !== 'visit') || d.tail === 'pull';   // the tail is in the way
    // the child behind it. jump: 0 while they stand on their block and look round the edge, 1 once the door is so wide open that they have hopped down into the doorway
    const pal = n.pal, cx = -D.gap * D.s, mid = across(cx, g * .5, -2), look = clamp((held ? .4 : 0) + (calm ? 0 : Math.sin(t * .9) * .6), -1, 1), wink = calm ? .1 : Math.sin(t * 1.7) > .985 ? 1 : .1; pal.tongue.visible = n.block.visible = false; d.jump += clamp((open && o > (in1 ? .9 : d.jump > .5 ? .5 : .62) ? 1 : 0) - d.jump, -dt * 3.4, dt * 2.6); const squint = held && open; n.mist.material.opacity = 0;
    if (d.stage === 'visit') {   // one step in, claws up, a giggle, and back out again
      const k = d.at / VISIT, go = ramp(k, 0, .3) - ramp(k, .68, 1), hop = calm ? 0 : Math.abs(Math.sin(d.at * 9)) * .45 * go; pal.pose({ size: BIG, squint: k > .3 && k < .6, x: lerp(mid, -.75, ramp(k, 0, .15) - ramp(k, .85, 1)) /* aside first, then forward, so nobody walks through the door */, y: hop, z: lerp(-2, 3.2, go), tip: calm ? 0 : Math.sin(d.at * 9) * .12, turn: 0, roll: calm ? 0 : Math.sin(d.at * 9 + 1) * .12, lids: .05, w: .42, gape: .5 });
    } else if (o > .03) {   // looking round the edge: body behind the door, head out in front of the frame, snout first
      const out = ramp(o, .07, .27), j = ramp(d.jump, 0, 1), hop = calm ? 0 : Math.sin(d.jump * PI) * .9, bob = calm ? 0 : Math.sin(t * 2.3) * .1, hz = lerp(-3.4, Math.min(.7, (Math.sin(a) * (DW - g + .5) - 2.55) / Math.cos(a)), out), hx = across(cx, lerp(g + 1.4, g - .5, out), hz), tip = .36 + bob * .3, lean = .3;   // as far forward as the door leaves room for a head
      pal.pose({ size: BIG, high: true, squint, x: lerp(hx, mid, j), y: lerp(5.35 + bob, 2.5 * BIG, j) + hop, z: lerp(hz, -2, j), tip: tip * (1 - j) + bob * .4 * j, lean: lean * (1 - j), roll: bob * .5, nod: held ? -.1 : .04, yaw: lerp(-.32, 0, j) + (calm ? 0 : Math.sin(t * 1.3) * .1), lids: wink, gx: look, gy: -.2, w: squint ? .2 : .32, gape: squint ? .14 : .3 });
      if (out > .15) { const b = n.block; b.visible = true; b.position.set(hx + Math.sin(.36) * 2.5 * BIG, 0, hz - 1); }   // the block stays where they jumped off
    } else if (warn || locked || d.stage === 'shut') {   // at the round window: breathing on it, hopping up to it, licking it
      const lick = d.lick > 0 && d.at > d.lick && d.at < d.lick + 2.2, l = lick ? (d.at - d.lick) / 2.2 : 0, up = warn ? ramp(d.at, 0, .25) : lick ? ramp(l, 0, .12) - ramp(l, .9, 1) : locked ? (d.at > 3.6 && !calm ? ramp(Math.sin(d.at * .8 + D.gap), .1, .7) * .92 : 0) : held && !calm ? ramp(Math.sin(G.t * 5.2), .1, .9) * .8 : 0; if (up < .02) pal.g.visible = false; else pal.pose({ size: 1.22, high: true, x: across(cx, DW / 2, -1.9), y: across(wide.y, EYE, -1.9) + .1 - 3.6 * (1 - up), z: -2.4, roll: calm ? 0 : Math.sin(t * 2.1) * .1, lids: lick ? .45 : wink, gx: warn ? -.35 : look * .7, gy: warn ? -.7 : 0, w: lick ? .34 : .3, gape: lick ? .34 : .26 });
      if (warn && !calm) n.mist.material.opacity = .75 * Math.max(0, Math.sin(clamp(d.at / .8) * PI));
      if (lick) { const s = Math.sin(clamp((l - .12) / .7) * PI * 3) ** 2; pal.tongue.visible = true; pal.tongue.scale.set(1, .5 + s * .9, 1); pal.tongue.position.y = -.5 + s * .24; n.smear.material.opacity = ramp(l, .12, .4) * .55; n.smear.scale.set(1.1, 1.2, 1); if (!d.licked && l > .1) { d.licked = true; hear.slurp(); const [x, y] = spot(D.gap + D.s * DW / 2, EYE + RING + 1.1); tag(tagA, 'lick_doors.sh', x, y, 1.9); } } else n.smear.material.opacity = Math.max(0, n.smear.material.opacity - dt * .3);
    } else pal.g.visible = false;
    // the tail
    const tl = S.tails[d.i]; tl.visible = in1; if (in1) { const p = d.tail === 'pull' ? ramp(d.pull, PULL * .5, PULL) : 0, wag = calm ? 0 : Math.sin(G.t * (d.tail === 'pull' ? 30 : held ? 17 : 5)) * (d.tail === 'pull' ? .16 : held ? .07 : .16), slide = ramp(o, .05, STOP); tl.position.set(lerp(2.4, 0, slide) + p * 3.4, 0, lerp(-3, 0, slide) - p * 2.4); tl.rotation.set(0, wag * .5, wag * .8); }
    n.paws.forEach((p, i) => { p.grab(i ? in1 ? 0 : clamp(d.claw * 1.25 - .25) : clamp(d.claw * 1.25) * (1 - d.jump), calm ? 0 : Math.max(0, Math.sin(G.t * 5 + i * 2)) * .16); p.reach(pal, a); pal.sleeves[i].visible = !p.g.visible && !in1; });
  };
  const film = dt0 => {
    const m = mode(); if (!G || m !== 'hold' && m !== 'won') { stop(); return; } if (K.w !== wide.w || K.h !== wide.h) measure(); /* turned or folded */ if (touches.size && busy()) letGo(); const dt = busy() && m === 'hold' ? 0 : dt0;
    if (m === 'hold') step(dt); else { G.t += dt; G.at += dt; G.doors.forEach(d => { d.at += dt; }); } if (!G) return;
    S.violet.color.lerp(GRAPE, G.stage === 'bye' ? smooth(dt, 4) : 0); for (const [e, s] of G.tags) { if (s - dt <= 0) { G.tags.delete(e); e.hidden = true; } else G.tags.set(e, s - dt); }
    if (G.stage === 'snap') {
      const d = G.bye; d.k = Math.max(d.k, ramp(G.at, 0, .25) * .08 + .92); if (d.stage !== 'locked' && G.at > SNAP) { const at = G.at; lockUp(d); G.stage = 'snap'; G.at = at; } if (d.stage === 'locked') d.at = G.at - SNAP;
      if (G.at > CLOSE) { G.stage = 'bye'; G.at = 0; shade(0, 7, 17); }
    }
    const alone = G.stage === 'snap'; if (alone !== G.alone) { G.alone = alone; el.classList.toggle('near', alone); G.doors.forEach(d => d.n.lock.forEach(o => { o.visible = !alone || d === G.bye; })); }   // no other lock in the close-up
    G.shake = Math.max(0, G.shake - dt * 3.4); G.push = Math.max(0, G.push - dt); G.doors.forEach(d => { drawDoor(d, dt); nameOf(d); }); speakUp(); if (S.sparks.visible) fly(dt);
    if (G.stage === 'bye' && m === 'hold') {   // everything is shut. One last claw waves in the round window
      const w = S.wave[G.bye.i], k = G.at / BYE; w.visible = true; w.position.x = across(-G.bye.D.gap * G.bye.D.s, DW / 2, -1.1); w.position.y = EYE - 1.3 - 2.6 * (1 - (ramp(k, .12, .35) - ramp(k, .82, 1))); w.rotation.z = calm ? 0 : Math.sin(G.at * 11) * .32; if (G.at > .5 && !G.byed) { G.byed = true; hear.giggle(); } if (k >= 1) { w.visible = false; touches.clear(); el.style.pointerEvents = 'none'; show(hand, false); aloud(true); const f = done; done = null; f?.(); }
    }
    // the hand: at the door that is open the widest, until the player has really held one, and again when nothing has been pressed for a while. For the tail it lifts off, above the finger, where a thumb does not cover it
    let first = null, off = false; if (G.stage === 'play') for (const d of G.doors) { if (d.tail === 'in' && d.said && d.down) { first = d; off = true; break; } if (d.stage === 'open' && d.at > .3 && d.tail !== 'pull' && (G.help > 0 || G.quiet > (!G.learnt ? .25 : d.tail === 'gone' ? 2 : 4)) && (!first || d.o > first.o)) first = d; }
    show(hand, !!first); if (first) { const [x, y] = spot(first.D.gap + first.D.s * (off ? 2.9 : 3.5), off ? 9 : 4.1); place(hand, x, off && G.py ? Math.max(70, G.py - 104) : y); hand.classList.toggle('off', off); }
    shoot(dt);
  };
  const shade = (x, y, size) => { const sc = sun.shadow.camera; sc.left = sc.bottom = -size; sc.right = sc.top = size; sc.updateProjectionMatrix(); sun.target.position.set(x, y, Z0); sun.position.set(x - 26, y + 35, Z0 + 50); };   // how much of the room the shadows are worked out for
  const PUSHIN = .46, SNAP = .28, CLOSE = .98, BYE = 1.9, target = V(0, 0, 0);
  const shoot = dt => {
    const k = calm ? 0 : G.shake * G.shake, sx = Math.sin(G.t * 71) * .09 * k, sy = Math.sin(G.t * 53 + 1) * .12 * k; scene.fog.near = 300; scene.fog.far = 600;
    if (G.stage === 'snap') {   // the close-up: both plates fill the picture, seen a little from the side, so the bars stand out
      const D = G.bye.D, x = D.gap + D.s * 1.24, near = 9, u = Math.min(wide.w / 7, wide.h / 5.2); cam.position.set(x - D.s * 1.7 + sx, LOCKY + 1 + sy * 1.4, Z0 + near); target.set(x + sx * .5, LOCKY + sy, Z0 + .2); cam.lookAt(target); lens(u * near, wide.w / 2, wide.h * .5); return;
    }
    const e = G.stage === 'drop' && !calm ? ramp(G.t, .1, G.drop) : 1; cam.position.set(sx, lerp(17, wide.y, e) + sy, Z0 + lerp(37, wide.D, e)); target.set(sx, lerp(3.4, wide.y, e) + sy, Z0); cam.lookAt(target);
    const p = G.push > 0 ? ramp(PUSHIN - G.push, 0, .1) * ramp(G.push, 0, .26) : 0, z = 1 + .17 * p; if (p > 0) { const [lx, ly] = spot(G.hit.D.gap, LOCKY); lens(wide.f * z, lx + (wide.cx - lx) * z, ly + (wide.cy - ly) * z); } else lens(wide.f * lerp(.92, 1, e), wide.cx, wide.cy);   // a click pulls the picture towards its lock for a moment. Fingers still land where the doors were
  };

  // ---------- begin and end
  const GRAPE = new T.Color('#8a4be0');
  const HELI = [13.05, .14, Z0 + 3];   // the helicopter waits beside the doors. It is only there on wide pictures (heli.js)
  const seen = new ResizeObserver(() => { if (G) measure(); });
  // locks: how many doors are locked already, in a game that comes back after a reload, and shut: which ones. locked(list) is told about every new one. fail: something broke on the way, and the room is gone again
  let locked = null, fail = null;
  const play = cb => {
    if (G) stop(); if (!S) finish(); done = cb.done; locked = cb.locked; fail = cb.fail; scene.add(S.root); aloud(false); W.ground?.('doors', false); touches.clear(); W.fit?.(); measure(); seen.observe(box);
    const sc = sun.shadow.camera, hemi = scene.children.find(o => o.isHemisphereLight); was = { sun: sun.intensity, tint: sun.color.clone(), hemi, power: hemi?.intensity, sky: hemi?.color.clone(), earth: hemi?.groundColor.clone(), side: sc.right, bias: sun.shadow.normalBias, heli: W.heli?.still.g, spot: W.heli?.still.g.position.clone(), size: W.heli?.still.g.scale.x };
    sun.intensity = .56; sun.color.set('#fff4e6'); if (hemi) { hemi.intensity = .62; hemi.color.set('#eceaff'); hemi.groundColor.set('#aaa4c8'); } sun.shadow.normalBias = .02; shade(0, 7, 17);
    const order = [1, 0, 2]; if (Math.random() < .5) order.reverse(); if (Math.random() < .5) order.push(order.shift());
    const have = Math.min(2, cb.locks || 0), ready = cb.shut?.length === have ? cb.shut : order.slice(0, have), todo = order.filter(i => !ready.includes(i)), old = i => (ready.includes(i) ? { stage: 'locked', at: 99, k: 1, seen: true, fill: 1.1, bar: 1, out: S.lock.travel } : have === 2 ? { tail: 'in' } : null);
    G = { t: 0, at: 0, stage: 'drop', drop: calm ? .3 : 1.5, shake: 0, push: 0, hit: null, alone: null, lines: [], tags: new Map(), learnt: false, quiet: 0, help: 0, short: 0, presses: 0, three: false, bold: false, widest: 0, visits: 0, left: 0, top: 0, py: 0, doors: DOORS.map((D, i) => ({ D, i, n: S.units[i], o: 0, shown: 0, to: 0, k: 0, stage: 'shut', at: 0, rest: FIRST[Math.max(0, todo.indexOf(i))], down: false, held: false, linger: 0, since: 0, turnNo: 0, seen: false, burst: 0, tail: '', squeak: 0, off: 0, pull: 0, bump: 0, beat: .6, shove: 0, rattle: 0, turn: 0, out: 0, fill: 0, bar: 0, claw: 0, jump: 0, lick: 0, g: 0, told: {}, called: '', ...old(i) })) }; news = []; newsAt = 0; ears.textContent = '';
    S.sparks.visible = false; S.violet.color.set('#8f8a9c'); S.wave.forEach(w => { w.visible = false; }); S.tails.forEach(w => { w.visible = false; }); S.units.forEach(n => { n.smear.material.opacity = 0; n.pal.g.visible = false; n.u.uLit.value = 0; });
    el.hidden = false; el.style.pointerEvents = ''; [hand, tagA, tagB].forEach(e => { e.hidden = true; }); goal(WORDS.start); say(['al', 'They found the back doors, Billybob! Hold them SHUT!']); el.focus({ preventScroll: true }); if (was.heli) was.heli.scale.setScalar(.3); measure(); page.addEventListener('touchstart', rim, { passive: false }); W.film(safe);
  };
  const safe = dt => { try { film(dt); } catch (e) { const f = fail; try { stop(); } catch (x) { W.film(null); } f?.(e); } };
  const stop = () => {
    if (!G && !S?.root.parent) return;   // a room without a game: play() broke on the way
    G = null; done = locked = fail = null; touches.clear(); hush(); aloud(true); page.removeEventListener('touchstart', rim); seen.disconnect(); el.hidden = true; scene.remove(S.root); W.ground?.('doors', true);
    if (was.tint) { const sc = sun.shadow.camera; sun.intensity = was.sun; sun.color.copy(was.tint); if (was.hemi) { was.hemi.intensity = was.power; was.hemi.color.copy(was.sky); was.hemi.groundColor.copy(was.earth); } sc.left = sc.bottom = -was.side; sc.right = sc.top = was.side; sc.updateProjectionMatrix(); sun.shadow.normalBias = was.bias; } if (was.heli) { was.heli.position.copy(was.spot); was.heli.scale.setScalar(was.size); } cam.clearViewOffset(); was = {}; W.film(null);
  };
  return { play, prep, stop, get ready() { return known; }, get on() { return !!G; }, press(i, on) { if (on) touches.set('t' + i, i); else touches.delete('t' + i); touch(); }, spot: (i, y = 5) => spot(DOORS[i].gap + DOORS[i].s * DW / 2, y), get look() { return G && { t: G.t, at: G.at, stage: G.stage, used: G.learnt, bold: G.bold, doors: G.doors.map(d => ({ o: d.o, k: d.k, stage: d.stage, at: d.at, held: d.down, pushed: d.held, seen: d.seen, tail: d.tail, squeak: d.squeak })) }; }, get S() { return S; }, shade };
};
