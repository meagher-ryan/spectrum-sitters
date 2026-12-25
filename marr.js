// Marr, loose on the map: a small 3D toddler in a T. rex onesie. Marr runs along the roads, hides behind buildings
// and blocks, peeks out, and goes back into the pen beside the playground once the fence is up.
// world.js calls tick() every frame and hit() on every tap. Everything here is decoration: no puzzle depends on it.
window.makeMarr = ({ T, scene, mat, sat, calm, folders, eye, mood, onChase }) => {
  const alive = sat(1), made = {}, m = c => made[c] = made[c] || mat(c, alive);   // Marr keeps their color when the world loses its own
  const PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), any = a => a[Math.random() * a.length | 0], rnd = (a, b) => a + Math.random() * (b - a);

  // ---------- the model: about 4 units tall, feet at zero, facing the camera
  const round = new T.SphereGeometry(1, 16, 12), spike = new T.ConeGeometry(1, 1, 10);
  const node = (x, y, z, p) => { const g = new T.Group(); g.position.set(x, y, z); p?.add(g); return g; };
  const put = (geo, c, x, y, z, sx, sy, sz, p) => { const o = new T.Mesh(geo, m(c)); o.position.set(x, y, z); o.scale.set(sx, sy, sz); p.add(o); return o; };
  const orb = (...a) => put(round, ...a), cone = (...a) => put(spike, ...a);
  // One mesh per color in each moving part, so a phone has less to draw
  const bake = (g, shade) => {
    const by = new Map(); g.children.filter(o => o.isMesh).forEach(o => { o.updateMatrix(); const q = o.geometry.toNonIndexed().applyMatrix4(o.matrix); by.set(o.material, [...(by.get(o.material) || []), q]); g.remove(o); });
    by.forEach((list, material) => { const q = new T.BufferGeometry(); ['position', 'normal'].forEach(k => { const all = new Float32Array(list.reduce((n, x) => n + x.attributes[k].array.length, 0)); let at = 0; list.forEach(x => { all.set(x.attributes[k].array, at); at += x.attributes[k].array.length; }); q.setAttribute(k, new T.BufferAttribute(all, 3)); }); const o = new T.Mesh(q, material); o.castShadow = !!shade; g.add(o); });
    return g;
  };
  const C = { top: '#4bbf62', mid: '#3aa94e', deep: '#2f9440', claw: '#fff3dc', arm: '#5fd077', spike: '#ff8a1f', skin: '#f6cba6', ink: '#2b1637', gum: '#5d1420' };
  const root = node(0, 0, 0, scene), body = node(0, 0, 0, root), head = node(0, 2.75, .1, body), jaw = node(0, .35, -.7, head), tail = node(0, 1, -.6, body);
  orb(C.mid, 0, 1.35, 0, 1, 1.05, .88, body); orb('#ffe08a', 0, 1.3, .36, .72, .82, .62, body);
  [[0, 0, .62], [-.6, -.12, .5], [-1.15, -.1, .38], [-1.62, .05, .27], [-2, .28, .17]].forEach(([z, y, r]) => orb(C.deep, 0, y, z, r, r, r * 1.15, tail)); [[-.5, .42], [-1.1, .32]].forEach(([z, y]) => cone(C.spike, 0, y, z, .16, .42, .2, tail));
  const legs = [-1, 1].map(s => { const g = node(s * .5, .62, 0, root); orb(C.deep, 0, -.06, 0, .42, .56, .48, g); orb(C.deep, 0, -.42, .2, .4, .2, .54, g); [-.2, 0, .2].forEach(x => { cone(C.claw, x, -.46, .74, .09, .24, .09, g).rotation.x = PI / 2; }); return bake(g); });
  const arms = [-1, 1].map(s => { const g = node(s * .82, 1.72, .45, body); orb(C.arm, 0, 0, .24, .16, .16, .36, g); [-.09, .09].forEach(x => { cone(C.claw, x, 0, .64, .07, .22, .07, g).rotation.x = PI / 2; }); return bake(g); });
  // the hood, the dark of the mouth, and a very pleased face between the jaws
  orb(C.mid, 0, .02, -.3, 1.26, 1.18, 1.02, head); orb(C.gum, 0, -.02, .32, 1.08, .92, .66, head); orb(C.skin, 0, -.04, .5, .86, .78, .6, head); orb(C.mid, 0, -.86, .42, 1.12, .3, .88, head);
  [-1, 1].forEach(s => { orb('#ffffff', s * .33, .08, 1.02, .19, .23, .1, head); orb(C.ink, s * .31, .06, 1.1, .1, .13, .05, head); orb('#ec7a6a', s * .56, -.22, .9, .15, .1, .08, head); }); orb('#a83448', 0, -.36, 1.02, .23, .15, .07, head);
  [-60, -36, -12, 12, 36, 60].forEach(a => { const k = a * PI / 180; cone('#ffffff', Math.sin(k) * 1.02, -.62, .42 + Math.cos(k) * .78, .13, .34, .12, head); });
  orb(C.top, 0, .56, 1.02, 1.18, .5, 1.26, jaw); [-64, -40, -14, 14, 40, 64].forEach(a => { const k = a * PI / 180; cone('#ffffff', Math.sin(k) * 1.02, .12, 1.02 + Math.cos(k) * 1.08, .14, .42, .13, jaw).rotation.x = PI; });
  [-1, 1].forEach(s => { orb('#ffce1f', s * .58, 1, .78, .32, .32, .3, jaw); orb(C.ink, s * .56, 1, 1.05, .12, .17, .06, jaw); orb(C.deep, s * .6, 1.25, .84, .38, .11, .26, jaw).rotation.z = s * .32; orb('#1f5f2c', s * .27, .84, 2.02, .1, .07, .06, jaw); });
  [[0, 1.12, .2, .56], [0, .98, -.32, .5]].forEach(([x, y, z, h]) => cone(C.spike, x, y, z, .24, h, .3, jaw)); [[.72, -1.2, -.9], [.1, -1.36, -1.3]].forEach(([y, z, r]) => { cone(C.spike, 0, y, z, .22, .5, .28, head).rotation.x = r; });
  [jaw, head, body].forEach(g => bake(g, g !== jaw)); bake(tail); root.visible = false;

  // ---------- the pen: pickets that lie scattered while the fence is down and stand up when it is fixed
  const HOME = [-44.5, -36], pen = node(HOME[0], 0, HOME[1], scene), pickets = [];
  { const w = 2.9, d = 7.4, line = (x1, z1, x2, z2, n) => { for (let i = 0; i < n; i++) { const k = i / (n - 1), i7 = pickets.length * 7919 % 97 / 97; pickets.push({ x: lerp(x1, x2, k), z: lerp(z1, z2, k), turn: x1 === x2 ? PI / 2 : 0, out: x1 === x2 ? Math.sign(x1) : 0, front: x1 === x2 ? 0 : Math.sign(z1), fall: PI / 2 - .1 - i7 * .25, skew: (i7 - .5) * 1.6 }); } };
    line(-w, -d, w, -d, 6); line(-w, d, w, d, 6); line(-w, -d, -w, d, 13); line(w, -d, w, d, 13); }
  const post = new T.BoxGeometry(.75, 2.5, .24); post.translate(0, 1.25, 0); const tip = new T.ConeGeometry(.52, .55, 4); tip.rotateY(PI / 4); tip.translate(0, 2.75, 0); tip.scale(1, 1, .34);
  const parts = [post, tip].map(g => { const o = new T.InstancedMesh(g, mat('#fffaf0', alive), pickets.length); o.castShadow = true; o.frustumCulled = false; pen.add(o); return o; }), dum = new T.Object3D(); dum.rotation.order = 'YXZ';
  let up = 0, upTo = 0, drawn = -1;
  const drawPen = () => { if (up === drawn) return; drawn = up; pickets.forEach((p, i) => { const k = up; dum.position.set(p.x + p.out * (1 - k) * .4, 0, p.z + p.front * (1 - k) * .4); dum.rotation.set((1 - k) * p.fall * (p.turn ? 1 : p.front), p.turn ? p.turn * p.out : p.skew * (1 - k), 0); if (p.turn) dum.rotation.y += p.skew * (1 - k) * .5; dum.updateMatrix(); parts.forEach(o => o.setMatrixAt(i, dum.matrix)); }); parts.forEach(o => { o.instanceMatrix.needsUpdate = true; }); };

  // ---------- where Marr can go. Every hiding place knows which way to lean out of it.
  const near = folders.filter(f => f.at[1] > -50 && f.at[1] < 10);
  // An upright phone hides most of the map behind its labels, so there Marr keeps to the gaps: the castle, the ends of the rainbow and the floor in front
  const castle = near.find(f => f.at[0] === 0 && f.at[1] < -20) || near[0], edge = s => ({ x: s * (view.tall ? 62 : 80), z: front, gone: true });
  const gap = () => view.tall ? rnd(-6, 6) : any([-18, 18]);   // where the labels leave room to be seen in the front row
  const mapSpots = () => view.tall
    ? [{ x: castle.at[0], z: castle.at[1] - 17.5, side: 8.5 }, { x: -36, z: -120, lean: -15 }, { x: 36, z: -120, lean: 15 }, edge(-1), edge(1)]
    : [...near.map(f => ({ x: f.at[0], z: f.at[1] - 16.6, side: 6.4 })), { x: -27, z: -120, lean: 11 }, { x: 27, z: -120, lean: -11 }, edge(-1), edge(1)];
  const inside = [-5, 0, 5].map(x => ({ x, z: -6.1, side: 2.5 })).concat({ x: -21, z: 12.8, gone: true }, { x: 21, z: 12.8, gone: true });
  // Walk the roads, not through the buildings
  const wayMap = (a, b) => { if (Math.abs(a.z - b.z) < 6) return [[b.x, b.z]]; const c = Math.abs(a.x + b.x) < 1 ? any([-16, 16]) : a.x + b.x < 0 ? -16 : 16; return [[c, a.z], [c, b.z], [b.x, b.z]]; };
  const wayIn = (a, b) => { if (Math.abs(a.z - b.z) < 1) return [[b.x, b.z]]; const s = Math.sign(b.gone ? b.x : a.gone ? a.x : 1) * 8.3; return a.gone ? [[s, a.z], [s, b.z], [b.x, b.z]] : [[s, a.z], [s, b.z], [b.x, b.z]]; };

  // pen.js can borrow the moving parts for its own game. Their usual places are kept here so they always go back
  const joints = [body, head, jaw, tail, ...legs, ...arms], rest = joints.map(o => o.position.clone());
  let driven = false, mode = 'off', dash = false, here, spot = null, todo = [], step = null, off = 0, t = 0, front = 14, view = { tall: false, dist: 88, bottom: 17 };
  const at = { x: 0, z: 0, y: 0, face: 0, size: 1.7 }, now = { duck: 1, lean: 0, open: 0, run: 0, wave: 0 }, aim = { ...now };
  const floor = () => here && Math.abs(at.x) < 9.6 && at.z > -14.4 && at.z < 9.9 ? 1.2 : 0;
  const plan = () => {
    if (mode === 'pen') { todo.push({ go: [HOME[0], HOME[1] + rnd(-4.4, 4.4)], v: 6 }, { say: any(['look', 'look', 'roar', 'hop']), s: rnd(1.2, 2.6) }); return; }
    if (!here && hunt?.soon) { if (spot.gone) todo.push({ hide: true, s: .4 }); else { const to = edge(any([-1, 1])); todo.push(...wayMap(spot, to).map(p => ({ go: p, v: 17 })), { reach: to }); } return; }   // he goes off to one side, and comes back with Biscuit after him
    const all = here ? inside : mapSpots(), shy = here ? 2.2 : 1;
    todo.push({ hide: true, s: rnd(1.4, 3) * shy });
    if (!spot.gone) for (let i = 1 + (Math.random() * 2 | 0); i--;) { const s = spot.lean || any([-1, 1]) * spot.side; todo.push({ peek: s, s: rnd(1.3, 2.2) }, { hide: true, s: rnd(.7, 1.6) * shy }); }
    const to = any(all.filter(p => p !== spot && Math.hypot(p.x - spot.x, p.z - spot.z) > 2 && !(p.gone && spot.gone && !here && Math.random() < .3))), way = here ? wayIn(spot, to) : wayMap(spot, to), stop = way.length > 1 ? 1 : 0;
    way.forEach((p, i) => { todo.push({ go: p, v: here ? 7.5 : 17 }); if (i === stop && way.length > 1 && Math.random() < (view.tall ? .85 : .5)) todo.push({ say: any(['look', 'roar']), s: 1.3 }); });
    if (way.length === 1 && to.gone && spot.gone) { todo.pop(); todo.push({ go: [here ? rnd(-6, 6) : gap(), to.z], v: here ? 7.5 : 17 }, { say: 'roar', s: 1.5 }, { go: way[0], v: here ? 7.5 : 17 }); }
    todo.push({ reach: to });
  };
  const enter = () => {
    todo = []; step = null; at.size = mode === 'pen' ? 1.4 : here ? .85 : clamp(view.dist * .021, 1.75, 2.7);
    if (mode === 'pen') { spot = { x: HOME[0], z: HOME[1] }; now.duck = 0; } else { spot = any((here ? inside : mapSpots()).filter(p => !p.gone)); now.duck = 1; todo.push({ hide: true, s: here ? rnd(2, 4) : rnd(.6, 1.6) }); }
    at.x = spot.x; at.z = spot.z; at.face = 0; Object.assign(aim, { duck: now.duck, lean: 0, open: 0, run: 0, wave: 0 });
    if (dash && !calm && !here && mode === 'loose') { spot = edge(1); at.x = spot.x; at.z = spot.z; now.duck = aim.duck = 0; todo = [{ go: [gap(), front], v: 34 }, { say: 'roar', s: 1.4 }, { go: [edge(-1).x, front], v: 28 }, { reach: edge(-1) }]; }
    else if (!here && mode === 'loose' && hunt?.soon) { spot = edge(any([-1, 1])); at.x = spot.x; at.z = spot.z; todo = [{ hide: true, s: .4 }]; }
    dash = false; if (calm && mode === 'loose') { at.x += here ? 2.5 : 6.4; now.duck = aim.duck = .1; }
  };
  const walk = (x, z, v, dt) => { const dx = x - at.x, dz = z - at.z, d = Math.hypot(dx, dz), s = v * dt; if (d > .05) turn(Math.atan2(dx, dz), dt * 10); if (d <= s) { at.x = x; at.z = z; return true; } at.x += dx / d * s; at.z += dz / d * s; return false; };
  const turn = (to, k) => { let d = (to - at.face) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; at.face += d * Math.min(1, k); };
  const act = dt => {
    if (!step) { if (!todo.length) plan(); step = todo.shift(); step.t = 0; }
    step.t += dt; Object.assign(aim, { duck: 0, lean: 0, open: .12, run: 0, wave: 0 });
    if (step.go) { aim.run = 1; if (walk(step.go[0], step.go[1], step.v, dt)) step = null; return; }
    if (step.reach) { spot = step.reach; step = null; return; }
    if (step.hide) { aim.duck = 1; walk(spot.x, spot.z, here ? 6 : 14, dt); if (step.t > .35) turn(0, dt * 6); }
    if (step.peek) { const k = clamp(Math.min(step.t / .3, (step.s - step.t) / .25), 0, 1); aim.duck = .12; aim.lean = -Math.sign(step.peek) * .22 * k; at.x = lerp(at.x, spot.x + step.peek * k, Math.min(1, dt * 14)); turn(0, dt * 8); aim.open = step.t > .5 ? .35 : .1; }
    if (step.say) { turn(0, dt * 9); if (step.say === 'roar') { aim.open = step.t > .15 && step.t < step.s - .25 ? 1 : .1; aim.wave = 1; } if (step.say === 'hop') { aim.open = .5; aim.wave = 1; } }
    if (step.t >= step.s) step = null;
  };
  const pose = dt => {
    const k = Math.min(1, dt * 12); for (const n in now) now[n] = lerp(now[n], aim[n], k);
    const s = at.size, beat = t * 13, stride = now.run, hop = step?.say && now.wave > .4 && !calm ? Math.abs(Math.sin(t * 9)) * .35 : 0;
    at.y = lerp(at.y, floor(), Math.min(1, dt * 14)); const o = here ? here.at : [0, 0];
    root.position.set(o[0] + at.x, at.y + (Math.abs(Math.sin(beat)) * .28 * stride + hop) * s, o[1] + at.z); root.rotation.set(0, at.face, now.lean); root.scale.set(s, s * lerp(1, .6, now.duck), s);
    body.rotation.set(stride * .14, Math.sin(beat) * .12 * stride, Math.sin(beat) * .13 * stride); head.rotation.set(-now.open * .16, 0, now.lean * .8); jaw.rotation.x = -now.open * .52; tail.rotation.y = Math.sin(calm ? 0 : beat * .5) * lerp(.22, .5, stride);
    legs.forEach((g, i) => { g.rotation.x = Math.sin(beat + i * PI) * .95 * stride; }); arms.forEach((g, i) => { g.rotation.x = -.25 - Math.sin(t * (now.wave > .4 ? 26 : 13) + i * PI) * (.5 * now.wave + .3 * stride); });
  };

  // ---------- now and then Biscuit chases him along the front, and then he chases Biscuit (chase.js). me: all that the chase may do with Marr
  const GO = { go: [0, 0] }, ROAR = { say: 'roar', s: 9, t: 0 };
  const hunt = !calm && eye && window.makeChase?.({ T, eye, mood, tell: onChase, model: { node, orb, bake, scene }, me: { at, aim, turn,
    begin() { todo = []; step = null; now.duck = aim.duck = 0; }, say(v) { step = v === 'go' ? GO : v ? ROAR : null; }, fresh() { here = undefined; todo = []; step = null; },
    leave() { const to = edge(at.x < 0 ? -1 : 1); step = null; todo = [{ go: [to.x, at.z], v: 30 }, { reach: to }]; },
    side: () => !here && spot?.gone && step?.hide && Math.abs(at.x - spot.x) < 1 ? Math.sign(spot.x) : 0,   // where he waits outside the picture, or 0
  } }) || null;

  const middle = new T.Vector3(), P = new T.Vector3(), ball = new T.Sphere();
  return {
    // folder: the open folder or null. away: the flight or the film has the screen.
    // v: {tall: an upright phone, dist: how far the camera is, bottom: where the lower edge of the screen meets the floor}
    tick(dt, folder, away, v) {
      if (driven) { pen.visible = false; return; }
      const led = hunt ? hunt.tick(dt, away || !!folder || mode !== 'loose', off > 0) : 0; if (led > 1) return;   // the chase holds its breath, and Marr too
      t += dt; pen.visible = !away; if (up !== upTo) { up = calm || Math.abs(up - upTo) < .004 ? upTo : lerp(up, upTo, Math.min(1, dt * 5)); } if (pen.visible) drawPen();
      off = Math.max(0, off - dt); if (away || mode === 'off' || off || folder?.id === 'doors') { root.visible = false; here = undefined; return; }
      const next = mode === 'pen' ? null : folder; if (next !== here) { here = next; view = v; front = clamp(v.bottom - (v.tall ? 2 : 4), 12.5, 30); enter(); }
      if (led) { root.visible = true; pose(dt); return; }
      root.visible = true; if (!calm) act(dt); else if (step?.say) { step.t += dt; aim.open = step.t < step.s ? 1 : .1; if (step.t >= step.s) step = null; } pose(dt);
    },
    // loose, pen or off
    set(v) { if (v === mode) return; hunt?.reset(); mode = v; upTo = v === 'loose' ? 0 : 1; here = undefined; },
    // How far along a ray Marr is, or null. Easier to tap on the map, where Marr is tiny.
    hit(ray) { if (driven || !root.visible || now.duck > .75) return null; middle.set(0, 2.3, .2).applyMatrix4(root.matrixWorld); ball.set(middle, (here ? 1.7 : 2.6) * at.size); return ray.intersectSphere(ball, P) ? P.distanceTo(ray.origin) : null; },
    // Caught! Roar, then run and hide. false = Marr is already doing that
    spook() { hunt?.solo(); if (step?.caught) return false; if (calm || mode === 'pen') { step = { say: 'roar', s: 1.2, t: 0, caught: true }; return true; } const all = (here ? inside : mapSpots()).filter(p => !p.gone), to = any(all.filter(p => p !== spot && Math.hypot(p.x - at.x, p.z - at.z) > 2)), from = { x: at.x, z: at.z, gone: here && at.z > 9 }; todo = [...(here ? wayIn(from, to) : wayMap(from, to)).map(p => ({ go: p, v: here ? 13 : 30, caught: true })), { reach: to, caught: true }]; step = { say: 'roar', s: 1.05, t: 0, caught: true }; return true; },
    // Out of sight for a moment, while the big Marr has the screen. run = then come racing out across the front of the map
    away(s, run) { hunt?.solo(); off = s; dash = !!run; },
    // Catch Marr: drive(true) hands over his parts to pose by hand, drive(false) puts him back on the map as if nothing happened
    drive(v) {
      hunt?.cut(); driven = !!v; here = undefined; todo = []; step = null; root.visible = driven; root.position.set(0, 0, 0); root.rotation.set(0, 0, 0); root.scale.setScalar(1);
      joints.forEach((o, i) => { o.position.copy(rest[i]); o.rotation.set(0, 0, 0); o.scale.setScalar(1); });
      return driven ? { root, body, head, jaw, tail, legs, arms } : null;
    },
    // The chase. chase(side) starts one now, 1 = in from the left, and says whether it could. settle() ends it at once. pet: is Biscuit on this ray, and how far? pat: he was tapped
    chase: side => !driven && !off && mode === 'loose' && !here && hunt?.start(side) || false, settle() { hunt?.cut(); }, pet: ray => hunt ? hunt.hit(ray) : null, pat() { hunt?.pat(); }, get hunt() { return hunt; },
    get now() { return !step ? '' : step.go ? 'go' : step.peek ? 'peek' : step.say || 'hide'; }, root, at,
  };
};
