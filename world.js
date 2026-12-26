// The 3D toy-block file system. Knows how to draw and move things; game.js decides what they mean.
// makeWorld returns null when 3D is unavailable, and the game then runs in the terminal alone.

window.makeWorld = ({ canvas, box, labels, dirs, onDir, onFile, onMarr, onArch, onEmpty, calm, onChase, chaseMood }) => {
  const T = window.THREE;
  if (!T) return null;
  let R;
  try { R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { return null; }

  const HUE = { red: '#e8382f', orange: '#ff8a1f', yellow: '#ffce1f', green: '#37a84a', blue: '#2386e0', violet: '#7b46c9', sand: '#e3b768', salami: '#c9505c', teal: '#1fa5a0' };
  const ORDER = ['snacks', 'naptime', 'phones', 'playground', 'bubbles', 'doors'];
  const SLAB = 1.2, GAP = 5, V = (x, y, z) => new T.Vector3(x, y, z);
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t);

  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, 1, 900);
  scene.fog = new T.Fog('#cdeefb', 120, 330);
  scene.add(new T.HemisphereLight('#ffffff', '#d9cfae', .72));
  const sun = new T.DirectionalLight('#fff2d4', .5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 1, far: 260 });
  sun.shadow.bias = -.0006; sun.shadow.normalBias = .12;
  scene.add(sun, sun.target);

  // ---- colour that can drain away: every material shares its group's saturation value
  const sats = [];
  const sat = (off = .16) => { const s = { value: 1, to: 1, off }; sats.push(s); return s; };
  const world = sat(.3);
  const hook = (m, s) => {
    m.onBeforeCompile = sh => {
      sh.uniforms.uSat = s;
      sh.fragmentShader = 'uniform float uSat;\n' + sh.fragmentShader.replace('#include <fog_fragment>',
        'float lum=dot(gl_FragColor.rgb,vec3(.3,.59,.11));gl_FragColor.rgb=mix(vec3(lum)*vec3(.80,.81,.94)*.9+.03,gl_FragColor.rgb,uSat);\n#include <fog_fragment>');
    };
    return m;
  };
  const mat = (color, s = world, o = {}) => hook(new T.MeshPhongMaterial({ color, shininess: 42, specular: '#2c2c2c', ...o }), s);

  // ---- geometry helpers
  const slab = (w, h, d, r = .5, b = .16) => {
    const s = new T.Shape(), x = w / 2 - b, y = d / 2 - b;
    s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
    s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
    const g = new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 4 });
    g.rotateX(-Math.PI / 2); g.translate(0, b, 0);
    return g;
  };
  const put = (g, m, x = 0, y = 0, z = 0, parent = scene) => {
    const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o;
  };
  const ball = (r, m, x, y, z, p) => put(new T.SphereGeometry(r, 22, 16), m, x, y, z, p);
  const tube = (r1, r2, h, m, x, y, z, p, n = 24) => put(new T.CylinderGeometry(r1, r2, h, n), m, x, y, z, p);
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 8; return t; };

  // ---- ground: maple floor with a road-map play rug on it
  const planks = canvasTex(512, 512, (g, w, h) => {
    const tones = ['#eabf83', '#e4b678', '#eec68d', '#e0b072'];
    for (let r = 0; r < 8; r++) for (let c = -1; c < 3; c++) { g.fillStyle = tones[(r * 3 + c * 5 + 8) % 4]; g.fillRect(c * 256 + (r % 2) * 128, r * 64, 254, 62); }
    g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#cf9c5c'; g.fillRect(0, 0, w, h);
  });
  planks.wrapS = planks.wrapT = T.RepeatWrapping; planks.repeat.set(46, 46);
  const floor = put(new T.PlaneGeometry(2200, 2200), mat('#ffffff', world, { map: planks, shininess: 8 }), 0, -.35, -300);
  floor.rotation.x = -Math.PI / 2; floor.castShadow = false;

  const RW = 116, RD = 122, RZ = -36;
  const rugTex = canvasTex(2048, 2048, (g, S) => {
    const X = x => (x + RW / 2) / RW * S, Z = z => (z - RZ + RD / 2) / RD * S, k = S / RW;
    g.fillStyle = '#69b95c'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 26000; i++) { g.fillStyle = i % 2 ? '#ffffff14' : '#0f4a1a16'; g.fillRect((i * 7919) % S, (i * 104729 >> 3) % S, 4, 4); }
    const road = (x1, z1, x2, z2) => {
      const line = (w, c, dash) => { g.strokeStyle = c; g.lineWidth = w * k; g.setLineDash(dash || []); g.beginPath(); g.moveTo(X(x1), Z(z1)); g.lineTo(X(x2), Z(z2)); g.stroke(); };
      g.lineCap = 'round'; line(6.4, '#f7f0dc'); line(5.5, '#6b6f80'); g.lineCap = 'butt'; line(.45, '#fff', [2 * k, 2 * k]);
    };
    [16, -18, -54, -88].forEach(z => road(-50, z, 50, z)); [-50, -16, 16, 50].forEach(x => road(x, 16, x, -88));
    g.setLineDash([]);
    [[-16, 16], [16, 16], [-16, -18], [16, -18], [-16, -54], [16, -54], [-16, -88], [16, -88]].forEach(([x, z]) => { g.fillStyle = '#6b6f80'; g.fillRect(X(x - 2.7), Z(z - 2.7), 5.4 * k, 5.4 * k); g.fillStyle = '#fff'; for (let i = 0; i < 5; i++) g.fillRect(X(x - 2.3 + i), Z(z + 3.2), .55 * k, 1.8 * k); });
    g.lineWidth = 1.5 * k; g.strokeStyle = '#e8382f'; g.strokeRect(.75 * k, .75 * k, S - 1.5 * k, S - 1.5 * k);
    g.lineWidth = .6 * k; g.strokeStyle = '#ffce1f'; g.strokeRect(2.2 * k, 2.2 * k, S - 4.4 * k, S - 4.4 * k);
  });
  const rug = put(new T.PlaneGeometry(RW, RD), mat('#ffffff', world, { map: rugTex, shininess: 2 }), 0, 0, RZ);
  rug.rotation.x = -Math.PI / 2; rug.castShadow = false;
  const RUN0 = -128, RUN1 = -720;
  put(slab(26, .5, 700, 2), mat('#6b6f80', world, { shininess: 6 }), 0, -.45, -128 - 350).castShadow = false;
  for (let z = -140; z > -740; z -= 14) put(new T.BoxGeometry(.8, .1, 6), mat('#ffffff'), 0, .06, z).castShadow = false;

  // ---- the wooden rainbow: one arch per system
  const arches = {};
  ORDER.forEach((id, i) => {
    const r = 45 - i * 4.3, s = new T.Shape(), hue = HUE[dirs.find(d => d.id === id).hue];
    s.absarc(0, 0, r, 0, Math.PI, false); s.absarc(0, 0, r - 3.9, Math.PI, 0, true);
    const g = new T.ExtrudeGeometry(s, { depth: 9, bevelEnabled: true, bevelThickness: .4, bevelSize: .3, bevelSegments: 2, curveSegments: 40 });
    const a = sat(.05); a.arch = true;
    arches[id] = put(g, mat(hue, a, { emissive: hue, emissiveIntensity: .1 }), 0, -.3, -112);
    arches[id].userData.sat = a; arches[id].userData.dir = 'doors';
  });
  const mouth = new T.Mesh(new T.CircleGeometry(23, 24, 0, Math.PI), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })); mouth.position.set(0, 0, -108); mouth.userData.dir = 'doors'; scene.add(mouth);

  // ---- scenery
  const cloudM = mat('#ffffff', world, { emissive: '#8fa6b8', emissiveIntensity: .35 }), clouds = [];
  [[-92, 44, -150, 1.5], [88, 52, -170, 1.8], [-52, 64, -210, 1.4], [120, 30, -120, 1.1], [-130, 26, -110, 1.2], [36, 76, -230, 1.6]].forEach(([x, y, z, s]) => {
    const g = new T.Group(); [[0, 0, 7], [8, -1.5, 5.4], [-8, -1.6, 5], [3, 4, 5], [14, -2.6, 3.4], [-13, -2.6, 3.2]].forEach(([a, b, r]) => { const c = ball(r, cloudM, a, b, 0, g); c.castShadow = false; });
    g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g); clouds.push(g);
  });
  const crayon = (x, z, h, c, tilt = 0) => { const g = new T.Group(), m = mat(c), dark = mat('#2b1637'); tube(1.9, 1.9, h, m, 0, h / 2, 0, g); tube(1.94, 1.94, h * .62, mat('#fff3dc'), 0, h * .46, 0, g); tube(1.97, 1.97, h * .5, m, 0, h * .46, 0, g); [.18, .74].forEach(k => tube(1.98, 1.98, .5, dark, 0, h * k, 0, g)); tube(.45, 1.55, 3, m, 0, h + 1.5, 0, g); g.position.set(x, 0, z); g.rotation.z = tilt; scene.add(g); };
  [[-66, 4, 17, '#e8382f'], [-71, -10, 22, '#ff8a1f'], [-67, -26, 14, '#ffce1f'], [68, 2, 19, '#7b46c9'], [73, -14, 24, '#2386e0'], [68, -30, 15, '#37a84a'], [-70, -60, 20, '#1fa5a0'], [71, -62, 18, '#ff7eb0'], [-66, -84, 25, '#7b46c9'], [67, -90, 26, '#e8382f']].forEach(a => crayon(...a));
  const abc = (ch, x, z, s, c, ry) => {
    const t = canvasTex(256, 256, g => { g.fillStyle = '#fbe6bd'; g.fillRect(0, 0, 256, 256); g.strokeStyle = c; g.lineWidth = 22; g.strokeRect(19, 19, 218, 218); g.fillStyle = c; g.font = '900 170px Grandstander, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 128, 142); });
    const b = put(new T.BoxGeometry(s, s, s), mat('#ffffff', world, { map: t }), x, s / 2 - .2, z); b.rotation.y = ry; return b;
  };
  document.fonts?.load('900 170px Grandstander').catch(() => {}).then(() => { abc('S', -84, 12, 10, '#e8382f', .5); abc('S', -90, -2, 10, '#2386e0', .2); abc('S', -86, 5, 9, '#37a84a', .8).position.y = 14.3; abc('B', 86, 10, 11, '#ff8a1f', -.5); abc('Z', 92, -36, 9, '#7b46c9', -.2); });
  ball(5, mat('#e8382f'), -60, 5, 22); ball(3.4, mat('#ffce1f'), 62, 3.4, 20); ball(6, mat('#2386e0'), 88, 6, -52);

  // toy cars on the rug roads
  const cars = [['#e8382f', 0], ['#2386e0', .4], ['#ffce1f', .73]].map(([c, at]) => {
    const g = new T.Group(); put(slab(2.6, 1.3, 4.6, .5), mat(c), 0, .5, 0, g); put(slab(2.1, 1.2, 2.3, .4), mat('#fff3dc'), 0, 1.7, -.2, g);
    [[-1.3, 1.4], [1.3, 1.4], [-1.3, -1.4], [1.3, -1.4]].forEach(([x, z]) => { const w = tube(.62, .62, .5, mat('#2b1637'), x, .62, z, g); w.rotation.z = Math.PI / 2; });
    scene.add(g); return { g, at };
  });
  const loop = [[-48.6, 14.6], [48.6, 14.6], [48.6, -86.6], [-48.6, -86.6]];
  let pulled = 0;   // how far the cars on the front road have pulled over, 0 to 1

  // ---- a landmark on each folder so you can tell them apart from far away
  const landmark = {
    snacks(g, m) { put(slab(5, 8, 3.6, .4), m('#ff7eb0'), -1, 0, 0, g); put(slab(5.1, 2.4, 3.7, .4), m('#fff3dc'), -1, 2.6, 0, g); ball(1.05, m('#7b46c9'), -1.8, 3.8, 1.2, g); ball(1.05, m('#7b46c9'), -.3, 3.8, 1.2, g); ball(1.05, m('#7b46c9'), -1, 4.5, 1.2, g); const s = tube(.3, .3, 5, m('#ffffff'), .4, 9.6, 0, g); s.rotation.z = -.25; const f = ball(1.7, m('#ff8a1f'), 5, 1.7, .6, g); f.scale.set(1.4, 1, .6); const tl = tube(0, 1.3, 1.8, m('#ff8a1f'), 7.4, 1.7, .6, g, 4); tl.rotation.z = Math.PI / 2; tl.scale.z = .5; },
    naptime(g, m) { const s = new T.Shape(); s.absarc(0, 0, 4.6, .9, Math.PI * 2 - .9, false); s.absarc(2.7, 0, 3.7, Math.PI * 2 - 1.35, 1.35, true); const o = put(new T.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: true, bevelThickness: .3, bevelSize: .3, curveSegments: 30 }), m('#ffe07a'), -1.4, 6, -.8, g); o.rotation.z = .3; [[4, 1.6, 1.9], [6, 1.2, 1.3], [2, 1.2, 1.4]].forEach(([x, y, r]) => ball(r, m('#ffffff'), x, y, .3, g)); },
    phones(g, m) { put(slab(8, 3, 5, 1), m('#fff3dc'), 0, 0, 0, g); const d = tube(1.8, 1.8, .7, m('#2386e0'), 0, 3.2, .5, g); d.rotation.x = .2; [0, 1, 2, 3, 4, 5].forEach(i => ball(.33, m('#ffffff'), Math.cos(i * 1.05) * 1.15, 3.7 - Math.sin(i * 1.05) * .2, .5 + Math.sin(i * 1.05) * 1.15, g)); const b = m('#e8382f'); const h = tube(.8, .8, 8, b, 0, 5.4, -1.6, g); h.rotation.z = Math.PI / 2; [-4, 4].forEach(x => tube(1.3, 1.6, 1.9, b, x, 4.5, -1.6, g)); },
    playground(g, m) { const p = m('#ffce1f'), r = m('#e8382f'); [[-5, -1.4], [-5, 1.4], [-2, -1.4], [-2, 1.4]].forEach(([x, z]) => tube(.3, .3, 7, p, x, 3.5, z, g)); put(slab(3.8, .5, 3.6, .3), r, -3.5, 5, 0, g); const s = put(slab(9, .5, 2.8, .3), m('#2386e0'), 1.4, 2.4, 0, g); s.rotation.z = -.62; const roof = tube(0, 3.4, 2.6, r, -3.5, 8.3, 0, g, 4); roof.rotation.y = Math.PI / 4; },
    bubbles(g, m) { tube(2.6, 3.2, 4, m('#fff3dc'), -2, 2, 0, g); const c = tube(2.6, 1.2, 2.4, m('#ff7eb0'), 1.4, 4.2, .4, g); c.rotation.z = -.9; const b = m('#bfefff'); b.transparent = true; b.opacity = .62; b.shininess = 120; [[4.4, 5.6, 1.5], [6.4, 7.6, 1], [3.6, 8.4, 1.2], [6.8, 4.4, .7], [5, 10.4, .8]].forEach(([x, y, r]) => { const o = ball(r, b, x, y, .4, g); o.castShadow = false; o.userData.float = x; floats.push(o); }); },
    sandyturds(g, m) { const s = m('#f0cb85'), d = m('#dfae5e'); put(slab(10, 2.4, 4.6, .8), s, 0, 0, 0, g); [[-3.8, 1.5, 5], [3.8, 1.5, 5], [0, 1.9, 7]].forEach(([x, r, h]) => { tube(r, r * 1.12, h, s, x, h / 2, 0, g); tube(0, r * 1.25, 2.4, d, x, h + 1.2, 0, g); }); tube(.12, .12, 3, m('#8f5a35'), 0, 10.6, 0, g); const f = put(new T.BoxGeometry(2, 1.2, .1), m('#e8382f'), 1, 11.4, 0, g); f.castShadow = false; tube(1.5, 1, 2.2, m('#2386e0'), 6.6, 1.1, 1, g); },
    salami(g, m) { const r = m('#8a2433'), f = m('#d2596a'), w = m('#f8dcd3'); const a = tube(2.6, 2.6, 9, r, -1, 2.6, 0, g); a.rotation.z = Math.PI / 2; const e = ball(2.6, r, -5.5, 2.6, 0, g); e.scale.x = .7; [3.6, 5.2].forEach((x, i) => { const s = tube(2.6, 2.6, .5, r, x + .1, 2.6 - i * .1, 0, g); s.rotation.z = Math.PI / 2 + .12 + i * .16; const c = tube(2.3, 2.3, .56, f, x + .1, 2.6 - i * .1, 0, g); c.rotation.z = s.rotation.z; }); [[.8, .9], [-1, .4], [.2, -1.2], [-1, -1], [1.5, -.4]].forEach(([y, z]) => { const s = ball(.34, w, 5.55, 2.6 + y, z, g); s.scale.x = .3; }); [-4, -1.6, .8].forEach(x => { const t = put(new T.TorusGeometry(2.66, .13, 6, 26), w, x, 2.6, 0, g); t.rotation.y = Math.PI / 2; }); },
    lost(g, m) { put(slab(9, 4, 5, .3), m('#c98f5a'), 0, 0, 0, g); put(slab(8.2, .3, 4.2, .2), m('#6d4527'), 0, 3.9, 0, g); const a = m('#e8382f'); const mt = put(slab(2.6, 3.6, 1.4, .6), a, -2, 3.2, .3, g); mt.rotation.z = .2; ball(.9, a, -.4, 5, .3, g); put(slab(2.7, 1, 1.5, .4), m('#ffffff'), -2.1, 3.1, .3, g).rotation.z = .2; const s = m('#2386e0'); put(slab(2, 3, 1.8, .5), s, 2.2, 3.4, 0, g).rotation.z = -.25; ball(1, m('#ffce1f'), 3.4, 4.6, .8, g); },
    doors(g, m) { [-6, 0, 6].forEach((x, i) => { put(slab(5, 9, 1.4, .3), m('#fff3dc'), x, 0, 0, g); put(slab(4, 8, 1.8, .3), m(['#e8382f', '#37a84a', '#2386e0'][i]), x, 0, .1, g); ball(.42, m('#ffce1f'), x + 1.3, 4, 1.2, g); }); },
  };
  const floats = [];

  // ---- folders and files
  const D = {}, dirHit = [mouth, ...Object.values(arches)], fileHit = [];
  dirs.forEach(d => {
    const g = new T.Group(), hue = new T.Color(HUE[d.hue]), s = d.sys ? sat() : world, m = c => mat(c, s);
    g.position.set(d.at[0], 0, d.at[1]); scene.add(g);
    const base = put(slab(19, SLAB, 24, 2), m(hue), 0, 0, -2.2, g); base.userData.dir = d.id; dirHit.push(base);
    const lm = new T.Group(); lm.position.set(0, SLAB, -10.5); g.add(lm); landmark[d.id](lm, m);
    lm.traverse(o => { if (o.isMesh) { o.userData.dir = d.id; dirHit.push(o); } });
    const el = document.createElement('button');
    el.className = 'dir'; el.style.setProperty('--c', HUE[d.hue]); el.textContent = d.name; el.onclick = e => { if (!e.detail || moved <= 12) onDir(d.id); }; labels.append(el);
    const files = {};
    d.files.forEach((f, i) => {
      const [c, r] = f.g || [i % 3, i / 3 | 0], h = f.act === 'lamp' ? 2.6 : f.act === 'pad' ? 1.8 : clamp(.5 + 1.12 * Math.log10(f.kb + 1), 1.2, 9.2);
      const col = f.tint ? new T.Color(f.tint) : i % 2 ? new T.Color('#f2d3a0') : hue.clone().lerp(new T.Color('#ffffff'), .42);
      const mt = f.act === 'pad' ? mat(col, sat(1)) : m(col), o = put(slab(3.1, h, 3.1, .45), mt, (c - 1) * GAP, SLAB, (r - 1) * GAP + 2.4, g);
      mt.emissive = new T.Color(f.tint || '#ffb52e'); mt.emissiveIntensity = 0;
      o.userData.dir = d.id; o.userData.file = f.n; fileHit.push(o);
      const b = document.createElement('button'); b.className = 'f'; b.onclick = e => { if (e.detail && (moved > 12 || quick)) return; const h = e.detail ? pick(e) : null; if (h?.mole) onFile(h.dir, h.file, true); else onFile(d.id, f.n); };
      f.n.replace(/_|(?=\.)|(?:voice|switch|sand)(?=mail|board|box)/g, '$& ').split(' ').forEach((part, k) => { if (k) b.append(document.createElement('wbr')); if (part[0] !== '.') { b.append(part); return; } const x = document.createElement('span'); x.className = 'ext'; x.textContent = part; b.append(x); });   // .ext: left out where names have little room
      labels.append(b);
      files[f.n] = { o, h, tx: o.position.x, slide: 1, el: b, pad: f.act === 'pad', sy: 1, toy: 1, glow: 0, toGlow: 0, pulse: 0, col: c, row: r };
    });
    D[d.id] = { d, g, el, files, sat: s };
  });

  // ---- the sausage
  const mole = new T.Group();
  {
    const b = mat('#c43a4b', sat(1)), w = mat('#ffffff', sat(1)), k = mat('#2b1637', sat(1)), fat = mat('#f8dcd3', sat(1));
    tube(1.15, 1.15, 2.2, b, 0, 2.1, 0, mole); ball(1.15, b, 0, 3.2, 0, mole); ball(1.15, b, 0, 1, 0, mole);
    [[-.45, 3.3], [.45, 3.3]].forEach(([x, y]) => { ball(.4, w, x, y, .95, mole); ball(.2, k, x, y, 1.28, mole); });
    [[-.5, .32], [.5, -.32]].forEach(([x, r]) => { const e = put(new T.BoxGeometry(.85, .18, .2), k, x, 3.85, 1.05, mole); e.rotation.z = -r; });
    const mo = put(new T.TorusGeometry(.42, .1, 8, 16, Math.PI), k, 0, 2.35, 1.12, mole); mo.rotation.x = -.1; mo.rotation.z = Math.PI;
    [[.8, 1.6, .8], [-.7, 1.2, .9], [-.2, 1.7, 1.1], [.3, .9, 1.1]].forEach(([x, y, z]) => { const f = ball(.17, fat, x, y, z, mole); f.scale.z = .4; });
    [-1.35, 1.35].forEach(x => ball(.36, b, x, 2, .3, mole));
    mole.visible = false; scene.add(mole);
  }
  // He wears his own name, and tapping it goes through to him
  const badge = document.createElement('span'); badge.className = 'f exe'; badge.textContent = 'salami.exe'; badge.style.display = 'none'; labels.append(badge);
  // What the chase (chase.js) has to know about the picture. at: where a spot in the world is on the screen. names: where the folders' names are, as [left, top, right, bottom], and a fifth 1 for the arrow over one, at the top of its bounce.
  // open: the player is looking at the map. still: and the camera has arrived. free: the part between the top row and the bottom edge, for words
  // lane: how near the front anybody may run. On a wide screen the radio and the door camera float over what is in front of the road
  const eye = { box: labels, get w() { return W; }, get h() { return H; }, get open() { return !where && !run && !film; }, get still() { return !where && !run && !film && flyT >= 1; }, look() { cam.updateMatrixWorld(); }, at: (x, y, z) => spot(x, y, z), free: () => [taken.map[0], H - 2], get lane() { return W > H && taken.map[2] > 40 ? 16.5 : 27; },
    names() { const all = [], ar = (parseFloat(getComputedStyle(labels).getPropertyValue('--ar')) || 46) * 1.1 + 21; for (const id in D) { const el = D[id].el, p = el.style.transform.match(/-?[\d.]+/g); if (!p || el.style.display === 'none' || el.style.visibility === 'hidden') continue; const q = sizeOf(el, el.className), x = +p[0], y = +p[1], c = el.classList.contains('clue') ? 10 : 0; all.push([x, y - c, x + q.w + c, y + q.h]); if (el.classList.contains('first')) all.push([x + q.w / 2 - ar / 2, y - ar, x + q.w / 2 + ar / 2, y, 1]); } return all; } };
  const marr = window.makeMarr?.({ T, scene, mat, sat, calm, folders: dirs, eye, mood: chaseMood || (() => 'go'), onChase: onChase || (() => {}) });
  const heli = window.makeHeli?.({ T, scene, mat, sat, slab, canvasTex, calm });   // the toy helicopter on its pad (heli.js)
  const hop = { from: V(0, 0, 0), to: V(0, 0, 0), t: 1, dir: null, file: null };
  const topOf = (id, n) => { const f = D[id].files[n]; return V(D[id].d.at[0] + f.o.position.x, SLAB + f.h * f.toy, D[id].d.at[1] + f.o.position.z); };

  // ---- camera
  // The picture fills its box, and the goal, the way back, the radio and the door camera float over it. So every view is framed inside
  // the part they leave free. style.css says how much they take, in em, as "top right bottom left": --map on the map, --dir in a folder,
  // --file in a folder with a file open.
  // f = how long the lens is, in pixels. cx, cy = the spot on the picture the camera points at.
  const cur = { x: 0, y: 4, z: -40, dist: 150, yaw: 0, pitch: .4, f: 500, cx: 0, cy: 0 };
  let from = null, goal = null, flyT = 1, flyDur = 1.4, where = null, idle = true, aspect = 1, W = 1, H = 1, taken = { map: [0, 0, 0, 0], dir: [0, 0, 0, 0], file: [0, 0, 0, 0] };
  const aside = { k: 0, to: 0, dist: 1, cx: 0, cy: 0 };   // k = how far the blocks have moved over to make room for an open file, 0 to 1
  const TAN = Math.tan(cam.fov * Math.PI / 360);
  const measure = () => { const s = getComputedStyle(box), em = parseFloat(s.fontSize) || 16; ['map', 'dir', 'file'].forEach(k => { const v = s.getPropertyValue('--' + k).trim().split(/\s+/).map(n => parseFloat(n) * em); taken[k] = v.length === 4 && v.every(isFinite) ? v : k === 'file' ? taken.dir : [0, 0, 0, 0]; }); };
  const lens = (f, cx, cy) => { const h = 2 * f * TAN, w = h * aspect; cam.setViewOffset(w, h, w / 2 - cx, h / 2 - cy, W, H); };
  const plain = () => { cam.clearViewOffset(); cam.aspect = aspect; cam.updateProjectionMatrix(); };   // the film, the flight and Marr's pen use the whole picture
  const viewOf = (id, file) => {
    const [t, r, b, l] = taken[id ? file ? 'file' : 'dir' : 'map'], w = Math.max(80, W - l - r), h = Math.max(80, H - t - b), a = w / h, cx = l + w / 2;
    if (!id) return { x: 0, y: a < 1 ? 10 : 9, z: -26, dist: clamp(50 / (TAN * a) + 8, H < 400 ? 88 : 85, 175), yaw: 0, pitch: a < 1 ? .5 : H < 400 ? .44 : .37, f: h / 2 / TAN, cx, cy: t + h / 2 };
    // In a folder: come as close as its rows of blocks and their names allow, and where the sausage hops about, leave room for his head. Whatever height is left over goes to the landmark behind them.
    const [x, z] = D[id].d.at, tall = aspect < 1.05, pitch = tall ? clamp(.86 - (.62 - h / w), .74, .86) : .74, s = Math.sin(pitch), c = Math.cos(pitch), f = H * (tall ? 1.7 : 1.5);
    const at = (d, y, z) => f * (y * c - z * s) / (d - y * s - z * c), rows = Math.max(1, ...Object.values(D[id].files).map(q => q.row)), near = rows * GAP - 3.2, head = id === 'playground' ? 5.9 : 3, half = (d, q) => f * q / (d - (near - .25) * c - s);
    let d = 22; while (d < 90 && (half(d, rows < 2 ? 7.6 : 7) > w / 2 || at(d, head, -6.55) - at(d, 0, near) > h)) d += .25;
    const top = at(d, head, -6.55), low = at(d, 0, near);
    return { x, y: SLAB, z: z + 2.4, dist: d, yaw: 0, pitch, f, cx, cy: t + (h - top + low) * (tall || rows < 2 ? .62 : .8) + top };
  };
  // turned: the player has moved the picture. level() glides back to the normal view, with the names in sight all the way, and says whether there was anything to do
  let turned = false, glide = false;
  const crooked = () => { if (!turned || run || film || flyT < 1) return false; const v = viewOf(where); return Math.abs(cur.yaw) > .06 || Math.abs(cur.pitch - v.pitch) > .05 || Math.abs(cur.dist / v.dist - 1) > .04 || Math.hypot(cur.x - v.x, cur.z - v.z) > 1; };
  const level = () => { if (!crooked()) return false; from = { ...cur }; goal = viewOf(where); flyT = 0; flyDur = calm ? .01 : .5; glide = true; turned = false; return true; };
  const been = new Set();   // the second trip anywhere is quicker, and so is every trip back
  const go = (id, instant) => {
    if (instant) marr?.settle();   // no way there to be seen, so the chase is over at once
    where = id; idle = turned = glide = false; from = { ...cur }; goal = viewOf(id); flyT = instant || calm ? 1 : 0;
    flyDur = clamp(Math.hypot(goal.x - cur.x, goal.z - cur.z) / 60 + .7, .9, 1.7) * (id && !been.has(id) ? .85 : .6); been.add(id);
    if (flyT === 1) Object.assign(cur, goal); aside.to = 0;
  };
  const refit = () => { measure(); worn++; if (!run && !film) go(where); };   // console: the free part of the picture has changed
  const makeRoom = () => { if (!where) return; const a = viewOf(where), b = viewOf(where, true); aside.dist = b.dist / a.dist; aside.cx = b.cx - a.cx; aside.cy = b.cy - a.cy; };
  const place = () => {
    const c = Math.cos(cur.pitch), k = ease(aside.k), dist = cur.dist * lerp(1, aside.dist, k);
    cam.position.set(cur.x + Math.sin(cur.yaw) * c * dist, cur.y + Math.sin(cur.pitch) * dist, cur.z + Math.cos(cur.yaw) * c * dist);
    cam.lookAt(cur.x, cur.y, cur.z); lens(cur.f, cur.cx + aside.cx * k, cur.cy + aside.cy * k);
    scene.fog.near = cur.dist + 60; scene.fog.far = cur.dist + 330;
    sun.target.position.set(cur.x, 0, cur.z); sun.position.set(cur.x - 50, 90, cur.z + 56);
  };
  const resize = quiet => {
    const w = Math.max(1, box.clientWidth), h = Math.max(1, box.clientHeight); if (w === W && h === H) return;
    const old = viewOf(where); W = w; H = h; aspect = W / H; measure(); worn++;
    R.setPixelRatio(Math.min(devicePixelRatio || 1, W > 900 ? 1.75 : 2)); R.setSize(W, H, false);
    if (run || film) plain(); else {
      const v = viewOf(where);
      if (flyT < 1) goal = v; else { ['x', 'y', 'z', 'pitch'].forEach(k => { cur[k] += v[k] - old[k]; }); cur.dist *= v.dist / old.dist; ['f', 'cx', 'cy'].forEach(k => { cur[k] = v[k]; }); }
      makeRoom(); place();
    }
    if (quiet === true) return; if (film) film(0);   // hold: it aims the camera again, for the new size
    R.render(scene, cam);
  };

  // ---- pointer: drag to look around, wheel or pinch to zoom, click to open
  const ray = new T.Raycaster(), P = new T.Vector2();
  let down = null, moved = 0, openAt = 0, start = [0, 0], quick = false;
  const mine = e => e.target === canvas || labels.contains(e.target);
  const aimAt = e => { const r = canvas.getBoundingClientRect(); run.aim = ((e.clientX - r.left) / r.width * 2 - 1) * 13; };
  const pick = e => {
    const r = canvas.getBoundingClientRect(); P.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(P, cam);
    if (where && mole.visible && hop.dir === where && ray.intersectObject(mole, true).length) return { dir: hop.dir, file: hop.file, mole: true };
    const hits = ray.intersectObjects([...dirHit, ...fileHit.filter(o => o.visible)]);
    const m = marr?.hit(ray.ray); if (m && !(hits[0]?.distance < m - 1)) return { marr: true };   // only when nothing stands in front of Marr
    const b = marr?.pet(ray.ray); if (b && !(hits[0]?.distance < b - 1)) return { pup: true };   // Biscuit, while he is out on the map
    const a = where ? null : heli?.hit(ray.ray); if (a && !(hits[0]?.distance < a)) return { dir: 'heli' };   // the sandcastle in front of it, Marr and the rainbow around it still get their own taps
    const h = hits[0]?.object.userData;
    return h ? { dir: h.dir, file: h.dir === where ? h.file : undefined } : null;
  };
  const hold = e => { try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* the pointer has already gone */ } };
  const zoom = k => { const b = viewOf(where).dist; cur.dist = clamp(cur.dist * k, b * .35, b * (Math.min(W, H) < 560 ? 1.15 : 1.5)); turned = true; };
  const slide = (dx, dz) => { turned = true; const b = viewOf(where), r = where ? 6 : 34; cur.x = clamp(cur.x + dx, b.x - r, b.x + r); cur.z = clamp(cur.z + dz, b.z - r * 1.4, b.z + r * .8); };
  // The spot on the floor under a point on the screen, or null for the sky
  const floorAt = ([x, y]) => {
    const r = canvas.getBoundingClientRect(); P.set((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1);
    cam.updateMatrixWorld(); ray.setFromCamera(P, cam); const { origin: o, direction: d } = ray.ray, t = -o.y / d.y;
    return d.y < 0 && t < 400 ? [o.x + d.x * t, o.z + d.z * t] : null;
  };
  // Two fingers: spread to zoom, move together to slide. The floor stays under the fingers.
  const fingers = new Map(); let pinch = null;
  const span = () => { const [a, b] = [...fingers.values()]; return { d: Math.max(24, Math.hypot(a[0] - b[0], a[1] - b[1])), mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; };
  const pinchTo = () => {
    const now = span(), was = pinch; pinch = now; if (run || film || flyT < 1) return;
    place(); const a = floorAt(was.mid); zoom(was.d / now.d); place(); const b = floorAt(now.mid);
    if (a && b) { slide(a[0] - b[0], a[1] - b[1]); place(); }
  };
  const lift = e => { fingers.delete(e.pointerId); if (!pinch) return false; if (fingers.size === 2) pinch = span(); else { pinch = null; down = [...fingers.values()][0] || null; } return true; };
  box.addEventListener('pointerdown', e => {
    if (!mine(e)) return;
    if (e.pointerType === 'touch') { if (e.isPrimary) fingers.clear(); fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size === 2 && !run) { pinch = span(); moved = 99; return; } if (fingers.size > 2) return; }
    down = start = [e.clientX, e.clientY]; moved = 0; quick = false; if (e.target === canvas) hold(e);
    if (!run && enabled && (flyT >= .95 || glide) && (where === 'playground' || where === 'bubbles') && D[where].sat.to < 1) {   // moving targets count when the finger lands, not when it lifts
      const h = pick(e), b = e.target !== canvas && Object.keys(D[where].files).find(n => D[where].files[n].el === e.target), n = h?.mole ? h.file : b || h?.file;
      if (n && (where === 'bubbles' || h?.mole || n === hop.file)) { quick = true; down = null; onFile(where, n, !!h?.mole); return; }
    } if (run && e.pointerType === 'mouse') aimAt(e); });
  box.addEventListener('pointermove', e => {
    if (!mine(e)) return;
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch) { if (fingers.size === 2) pinchTo(); return; }
    if (run) { if (e.pointerType === 'mouse') aimAt(e); return; }
    if (down) {
      const dx = e.clientX - down[0], dy = e.clientY - down[1]; moved = Math.max(moved, Math.hypot(e.clientX - start[0], e.clientY - start[1])); down = [e.clientX, e.clientY];
      if (moved > 12 && e.target !== canvas) hold(e);
      if (moved > 12 && flyT >= 1 && !film) { turned = true; { const most = Math.min(W, H) < 480 ? .43 : .8; cur.yaw = clamp(cur.yaw - dx * .005, -most, most); } cur.pitch = clamp(cur.pitch + dy * .004, viewOf(where).pitch * .8, 1.35); }   /* any lower, and the names pile up */
    } else canvas.classList.toggle('hot', !!pick(e));
  });
  box.addEventListener('pointerup', e => { if (!down || pinch || moved > 12 || e.target !== canvas || run || film || !enabled || performance.now() - openAt < 350 || !pick(e)?.pup) return; down = null; marr.pat(); });   // before the next one, which then has nothing left to press
  // A second click of a double-click lands while the camera is still flying: it must not press anything
  box.addEventListener('pointerup', e => { if (lift(e)) return; const tap = down && moved <= 12 && e.target === canvas; down = null; if (run || !tap || !enabled || performance.now() - openAt < 350) return; const h = pick(e); if (!h || !h.marr && !h.file && h.dir === where) { onEmpty?.(); return; } if (h.marr) { if (marr.spook()) onMarr?.(); } else if (h.file) { if (flyT >= .95 || glide) onFile(h.dir, h.file, h.mole); } else if (h.dir !== where) onDir(h.dir); });
  box.addEventListener('pointercancel', e => { lift(e); down = null; });
  box.addEventListener('wheel', e => { if (!mine(e)) return; e.preventDefault(); if (!run && !film && flyT >= 1) zoom(1 + clamp(e.deltaY, -60, 60) * (e.ctrlKey ? .01 : .002)); }, { passive: false });
  let enabled = false;
  // The flight listens to the whole window, so a thumb can rest anywhere. It steers by how far the thumb slides, not by where it is.
  let grip = null;
  addEventListener('pointerdown', e => { if (run && e.pointerType !== 'mouse' && !e.target.closest('button')) grip = [e.pointerId, e.clientX]; }, true);
  addEventListener('pointermove', e => { if (!run || e.pointerType === 'mouse') return; if (!grip) grip = [e.pointerId, e.clientX]; if (grip[0] !== e.pointerId) return; run.aim = clamp(run.aim + (e.clientX - grip[1]) / Math.min(W, 420) * 35, -12, 12); grip[1] = e.clientX; }, true);
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, e => { if (grip?.[0] === e.pointerId) grip = null; }, true));

  // ---- the salami run
  let run = null, film = null;
  const plane = new T.Group(); plane.add(heli?.craft || new T.Group()); plane.visible = false; scene.add(plane);   // whatever flies. For now that is the helicopter
  const startRun = cb => {
    const g = new T.Group(), rows = [], own = sat(1); own.value = own.to = 1;
    const skin = [mat('#a92f41', own), mat('#c9505c', own), mat('#8a2433', own)], end = mat('#e58a93', own), fat = mat('#f8dcd3', own), box = mat('#7b46c9', own), white = mat('#ffffff', own);
    let open = 2, n = 0;
    for (let z = RUN0 - 34; z > RUN1 + 50; z -= 23, n++) {
      const cans = []; open = clamp(open + [1, -1, 1, 1, -1, -1, 0, -1, 1, 1, -1, 1][(n * 5 + (Math.random() * 3 | 0)) % 12], 0, 4);
      const lanes = [0, 1, 2, 3, 4].filter(l => l !== open && (n > 2 || Math.random() < .5) && Math.random() < .5 + n * .018);
      lanes.forEach(l => {
        const h = 3.6 + Math.random() * 3.8, x = (l - 2) * 5, k = new T.Group(); k.position.set(x, 0, z); g.add(k); cans.push({ k, l }); tube(2, 2, h, skin[(l + n) % 3], 0, h / 2, 0, k); tube(1.7, 1.7, .3, end, 0, h + .1, 0, k);
        [[.6, .5], [-.7, .2], [.1, -.8]].forEach(([a, b]) => tube(.28, .28, .1, fat, a, h + .3, b, k, 10));
      });
      const row = { z, lanes, cans, near: 99, done: false };
      if (n % 3 === 1) { const j = new T.Group(); put(slab(1.7, 2.5, 1.2, .2), box, 0, 0, 0, j); put(slab(1.75, .9, 1.25, .2), white, 0, .8, 0, j); j.position.set((open - 2) * 5, 2.6, z); g.add(j); row.juice = j; row.jl = open; }
      rows.push(row);
    }
    scene.add(g); plane.visible = true;
    run = { g, rows, x: 0, aim: 0, z: -76, v: 0, key: 0, hurt: 0, shake: 0, cb, roll: 0, spin: 1, tilt: 0, loose: [], end: RUN1 + 6 }; grip = null;
    down = null; where = 'doors'; canvas.style.cursor = 'none'; plain();
    heli?.lift();
  };
  const stopRun = () => { if (!run) return; scene.remove(run.g); run.g.traverse(o => o.geometry?.dispose()); run = null; where = null; plane.visible = false; heli?.land(); canvas.style.cursor = ''; };
  const tickRun = dt => {
    const r = run, top = calm ? 19 : 26 + 12 * clamp((r.z + 76) / (r.end + 76), 0, 1);
    for (const c of r.loose) { c.v[1] -= 60 * dt; ['x', 'y', 'z'].forEach((q, i) => { c.k.position[q] += c.v[i] * dt; }); c.k.rotation.z -= c.v[0] * .5 * dt; c.k.rotation.x -= 7 * dt; }
    r.roll = Math.max(0, r.roll - dt * 2.6);
    r.v = lerp(r.v, top, dt * 1.2); r.z -= r.v * dt;
    if (r.key) r.aim = clamp(r.aim + r.key * 24 * dt, -12, 12);
    r.x += clamp(clamp(r.aim, -12, 12) - r.x, -26 * dt, 26 * dt); r.hurt = Math.max(0, r.hurt - dt); r.shake = Math.max(0, r.shake - dt * 2);
    const bank = clamp((r.aim - r.x) * .12, -.6, .6);
    plane.position.set(r.x, 4 + (calm ? 0 : Math.sin(r.z * .08) * .3), r.z); r.tilt = lerp(r.tilt, -bank, .2); plane.rotation.z = calm ? 0 : r.tilt + r.spin * ease(r.roll) * Math.PI * 2;
    plane.children[0].visible = calm || !(r.hurt > 0 && (r.hurt * 12 | 0) % 2);
    heli?.fly(plane, r, dt);
    for (const w of r.rows) {
      if (w.done) continue;
      if (w.juice) { w.juice.rotation.y += dt * 2; if (Math.abs(w.z - r.z) < 2 && Math.abs((w.jl - 2) * 5 - r.x) < 2.4) { w.juice.visible = false; w.juice = null; r.cb.juice(); if (!run) return; } }
      if (Math.abs(r.z - w.z) < 2.4) w.lanes.forEach(l => { const d = (l - 2) * 5 - r.x; if (Math.abs(d) < w.near) { w.near = Math.abs(d); w.side = Math.sign(d) || 1; } });
      if (r.z < w.z + 2.4 && r.z > w.z - 2.4 && !r.hurt && w.lanes.some(l => Math.abs((l - 2) * 5 - r.x) < 2.7)) { r.hurt = 1.2; r.shake = calm ? 0 : 1; r.v *= .45; w.bump = true; if (!calm) { const c = w.cans.reduce((a, b) => Math.abs((a.l - 2) * 5 - r.x) < Math.abs((b.l - 2) * 5 - r.x) ? a : b); c.v = [((c.l - 2) * 5 >= r.x ? 1 : -1) * 16, 24, -34]; r.loose.push(c); } r.cb.hit(); if (!run) return; }
      if (r.z < w.z - 3) { w.done = true; if (!w.bump && !r.hurt && w.near < 3.7) { r.roll = 1; r.spin = w.side; r.cb.near(); if (!run) return; } }
    }
    const s = r.shake * Math.sin(r.z * 9) * .5, back = aspect < 1 ? 19 : 15;
    cam.position.set(r.x * .55 + s, 9.5 + s, r.z + back); cam.lookAt(r.x * .7, 4.5, r.z - 16);
    scene.fog.near = 70; scene.fog.far = 250; sun.target.position.set(0, 0, r.z - 30); sun.position.set(-50, 90, r.z + 26);
    r.cb.progress(clamp((r.z + 76) / (r.end + 76), 0, 1));
    if (r.z <= r.end) down = null;   // the thumb is often still sliding when the flight ends. That slide was for the plane, and must not turn the picture
    if (r.z <= r.end) { const cb = r.cb; stopRun(); Object.assign(cur, { x: 0, y: 5, z: RUN1 - 10, dist: 26, yaw: 0, pitch: .24 }); go('doors'); cb.done(); }
  };

  // ---- confetti
  const N = 220, conf = new T.InstancedMesh(new T.PlaneGeometry(.7, 1), new T.MeshBasicMaterial({ side: T.DoubleSide }), N), bits = [], dum = new T.Object3D();
  conf.visible = false; conf.frustumCulled = false; scene.add(conf);
  for (let i = 0; i < N; i++) { conf.setColorAt(i, new T.Color(Object.values(HUE)[i % 6])); bits.push([Math.random() * 60 - 30, Math.random() * 40, Math.random() * 40 - 20, Math.random() * 6, 5 + Math.random() * 6]); }

  // ---- labels sit on top of the canvas so they stay sharp and can be reached by keyboard
  const pv = V(0, 0, 0); let worn = 0;   // worn goes up whenever every label has to be measured again
  const spot = (x, y, z) => { pv.set(x, y, z).project(cam); return [(pv.x + 1) / 2 * W, (1 - pv.y) / 2 * H, pv.z]; };
  // How big a label is. Reading that from the page is slow, so it is only read when something about the label changed
  document.fonts?.ready.then(() => { worn++; });
  const sizes = new Map(), sizeOf = (el, key) => { const k = worn + key, q = sizes.get(el); if (q?.k === k && q.w) return q; const n = { k, w: el.offsetWidth, h: el.offsetHeight }; sizes.set(el, n); return n; };
  // (sx, sy) is where the middle of the label's top edge goes
  // edge: a folder's name on the map. It stays in the picture even when its folder is just outside, unless the player has zoomed in
  const pin = (el, q, sx, sy, on, edge) => {
    const far = edge && cur.dist > viewOf('').dist * .85 ? 90 : 0; on = on && sx > -40 - far && sx < W + 40 + far && sy > -10 && sy < H - 6 + far; const v = on ? 'visible' : 'hidden'; if (el.style.visibility !== v) el.style.visibility = v;
    if (on) { const t = `translate(${clamp(sx - q.w / 2, 5, Math.max(5, W - q.w - 5)).toFixed(1)}px,${(edge ? Math.min(sy, H - q.h - 7) : sy).toFixed(1)}px)`; if (el.style.transform !== t) el.style.transform = t; }
  };
  const flag = (f, name, v) => { if (!!f[name] !== v) { f[name] = v; f.el.toggleAttribute('data-' + name, v); } };
  // Where the sausage stands, or is about to land, on the screen: left, top, right, bottom. Names under him step out of the way.
  const shadowOf = () => { const p = hop.to, [l, b] = spot(p.x - 1.5, p.y, p.z + 1.6), [r] = spot(p.x + 1.5, p.y, p.z + 1.6), [, t] = spot(p.x, p.y + 4.35, p.z); return [l + 3, t + 3, r - 3, b + 8]; };
  // A giant block (hello, raisin) hides the names of the files right behind it. Otherwise tapping the giant would open those instead.
  const behind = (files, f, d) => {
    const c = cam.position, ax = d.at[0] + f.o.position.x, ay = f.o.position.y + f.h * f.sy * .7, az = d.at[1] + f.o.position.z + 1.6;
    for (const n in files) {
      const g = files[n]; if (g === f || !(g.toy > 0) || g.h * g.sy < f.h + 5 || g.o.position.z <= f.o.position.z) continue;
      const gx = d.at[0] + g.o.position.x, gz = d.at[1] + g.o.position.z;
      for (const e of [1.8, 0, -1.8]) { const t = (gz + e - c.z) / (az - c.z), y = c.y + (ay - c.y) * t; if (t > 0 && t < 1 && Math.abs(c.x + (ax - c.x) * t - gx) < 2.2 && y < SLAB + g.h * g.sy - .6) return true; }
    }
    return false;
  };
  // A file's name is a sticker on the front of its own block, just under the top edge. If the block in front hides that part, the
  // sticker moves up a little, so a name is never on somebody else's block. The giant wears its name halfway up.
  const sticker = (d, files, f) => {
    const x = d.at[0] + f.o.position.x, z = d.at[1] + f.o.position.z, high = f.o.position.y + f.h * f.sy, big = f.h * f.sy > 6;
    const at = big ? f.o.position.y + f.h * f.sy * .55 : high, [l] = spot(x - GAP / 2, at, z + 1.6), [r] = spot(x + GAP / 2, at, z + 1.6), room = Math.floor(clamp(r - l - (big ? 14 : 3), 56, 190) / 2) * 2;
    if (f.room !== room) { f.room = room; f.el.style.maxWidth = room + 'px'; f.el.classList.toggle('slim', room < 84); }
    const q = sizeOf(f.el, room + f.el.className), [mid, sy, sz] = spot(x, at, z + 1.6); let sx = mid, y = big ? sy - q.h / 2 : Math.min(sy + 2, spot(x, f.o.position.y, z + 1.6)[1] - q.h + 2);
    for (const n in files) { const g = files[n]; if (g === f || !(g.toy > 0) || Math.abs(g.o.position.x - f.o.position.x) > 1 || g.row !== f.row + 1 || g.h * g.sy > 6) continue; y = Math.min(y, spot(d.at[0] + g.o.position.x, g.o.position.y + g.h * g.sy, d.at[1] + g.o.position.z - 1.5)[1] - q.h - 1); }
    // ...and it steps aside, so that every bit of the giant can be pressed
    if (!big) for (const n in files) { const g = files[n], side = Math.sign(g.o.position.x - f.o.position.x); if (!(g.toy > 0) || g.h * g.sy < 6 || !side || Math.abs(g.o.position.x - f.o.position.x) > GAP + 1) continue; const gx = d.at[0] + g.o.position.x - side * 1.7, gz = d.at[1] + g.o.position.z + 1.6, e = [g.o.position.y, g.o.position.y + g.h * g.sy].map(v => side * spot(gx, v, gz)[0]); sx = side * clamp(Math.min(...e) - q.w / 2 - 2, side * mid - 18, side * mid); }
    pin(f.el, q, sx, y, sz < 1); return [sx - q.w / 2, y, sx + q.w / 2, y + q.h];
  };
  const show = (el, v) => { const k = v ? '' : 'none'; if (el.style.display !== k) el.style.display = k; };
  const tickLabels = () => {
    const flying = flyT < .95 && !glide || !!film, map = !where && !run && !flying;
    for (const id in D) {
      const { d, el, files } = D[id], here = where === id && !run && !flying, exe = here && mole.visible && hop.dir === id ? shadowOf() : null;
      if (id === 'playground') { show(badge, !!exe); if (exe) { const q = sizeOf(badge, ''), [sx, sy, sz] = spot(mole.position.x, mole.position.y, mole.position.z + 1.6); pin(badge, q, sx, sy - q.h * .4, sz < 1); } }
      show(el, map);
      if (map) {   // a folder's name hangs on the front edge of its own mat
        const doors = id === 'doors', q = sizeOf(el, el.className), [sx, sy, sz] = doors ? spot(0, H < 440 ? 9 : 15, -104) : spot(d.at[0], SLAB, d.at[1] + 9.8); pin(el, q, sx, doors ? sy - q.h : sy - q.h * .3, sz < 1, true);
      }
      for (const n in files) { const f = files[n], on = here && f.toy > 0 && !behind(files, f, d); show(f.el, on); if (on) { const b = sticker(d, files, f); flag(f, 'under', !!exe && b[0] < exe[2] && b[2] > exe[0] && b[1] < exe[3] && b[3] > exe[1]); } }
    }
  };

  const skyOn = ['#2f9fe6', '#d6f1fb'].map(c => new T.Color(c)), skyOff = ['#5b5f7d', '#b3b5c8'].map(c => new T.Color(c)), mix = new T.Color();
  let marrIn = null, lastSky = -1, lastHz = -1, sky = ['#2f9fe6', '#d6f1fb'], time = 0;
  const owed = [];   // arches to light when the player gets back to the map and can see them
  const tick = (dt, unseen) => {   // unseen: the picture book lies on top, so everything moves on but nothing is drawn
    time += dt;
    if (owed.length && !where && !run && !film && flyT >= .8) { const id = owed.shift(), a = arches[id]; a.userData.sat.to = 1; a.userData.flash = 1; onArch?.(id); }
    for (const id in arches) { const a = arches[id], u = a.userData; if (u.flash > 0) { u.flash = Math.max(0, u.flash - dt * 1.1); a.material.emissiveIntensity = .22 + u.flash * .8; const k = calm ? 1 : 1 + Math.sin(u.flash * Math.PI) * .05; a.scale.set(k, k, 1); } }
    for (const s of sats) if (s.value !== s.to) s.value = Math.abs(s.to - s.value) < .004 ? s.to : lerp(s.value, s.to, Math.min(1, dt * 2.6));
    if (Math.abs(world.value - lastSky) > .002) {
      lastSky = world.value; const k = clamp((world.value - world.off) / (1 - world.off), 0, 1);
      const [a, b] = [0, 1].map(i => '#' + mix.copy(skyOff[i]).lerp(skyOn[i], k).getHexString());
      sky = [a, b]; scene.fog.color.set(b); lastHz = -1;
    }
    // The bottom of the sky meets the floor at the horizon, wherever the camera has put it
    const hz = Math.round(run || film ? 50 - Math.tan(run ? .16 : cur.pitch) / Math.tan(cam.fov * Math.PI / 360) * 50 : (cur.cy - Math.tan(cur.pitch) * cur.f) / H * 100);
    if (hz !== lastHz) { lastHz = hz; box.style.background = `linear-gradient(${sky[0]} ${hz - 46}%,${sky[1]} ${hz}%)`; }
    if (run) tickRun(dt);
    if (film) film(dt); else if (!run) {
      if (flyT < 1) {
        flyT = Math.min(1, flyT + dt / flyDur); const e = ease(flyT), up = glide ? 0 : Math.sin(e * Math.PI) * 14;
        for (const k in goal) cur[k] = lerp(from[k], goal[k], e);
        cur.dist += up; aside.k = Math.max(0, aside.k - dt / .3); place();
      } else { if (aside.k !== aside.to) aside.k = calm ? aside.to : clamp(aside.k + Math.sign(aside.to - aside.k) * dt / .3, 0, 1); if (idle && !calm) cur.yaw = Math.sin(time * .16) * .22; place(); }
    }
    for (const id in D) for (const n in D[id].files) {
      const f = D[id].files[n];
      if (f.slide < 1) { f.slide = Math.min(1, f.slide + dt / .42); f.o.position.x = lerp(f.fx, f.tx, ease(f.slide)); f.o.position.y = SLAB + Math.sin(f.slide * Math.PI) * f.up; }
      if (f.sy !== f.toy || f.pulse > 0 || f.glow !== f.toGlow) {
        f.sy = Math.abs(f.sy - f.toy) < .01 ? f.toy : lerp(f.sy, f.toy, Math.min(1, dt * 11)); f.pulse = Math.max(0, f.pulse - dt * 2.8);
        f.glow = Math.abs(f.glow - f.toGlow) < .01 ? f.toGlow : lerp(f.glow, f.toGlow, Math.min(1, dt * 11));
        f.o.scale.set(1 + f.pulse * .14, Math.max(.001, f.sy * (1 + f.pulse * .5)), 1 + f.pulse * .14); f.o.visible = f.sy > .01; f.o.material.emissiveIntensity = Math.max(f.glow, f.pulse * .8); if (f.pad) flag(f, 'hit', f.pulse > .02);
      }
    }
    if (hop.bye) { hop.bye[1] -= 40 * dt; ['x', 'y', 'z'].forEach((k, i) => { mole.position[k] += hop.bye[i] * dt; }); mole.rotation.z -= 13 * dt; if (mole.position.y < -6) { hop.bye = null; mole.visible = false; mole.rotation.z = 0; } }
    else if (mole.visible) {
      hop.t = Math.min(1, hop.t + dt * 3.4); mole.position.lerpVectors(hop.from, hop.to, hop.t); mole.position.y += Math.sin(hop.t * Math.PI) * 3.4;
      hop.ouch = Math.max(0, (hop.ouch || 0) - dt * 3.2); const q = calm ? 1 : (1 + Math.sin(time * 9) * .05) * (1 - hop.ouch * .5); mole.scale.set(1 / q, q, 1 / q);
    }
    if (!calm) {
      cars.forEach(c => { c.at = (c.at + dt * .016) % 1; const p = c.at * 4, i = p | 0, a = loop[i], b = loop[(i + 1) % 4]; c.g.position.set(lerp(a[0], b[0], p - i), 0, lerp(a[1], b[1], p - i)); c.g.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); });
      if (pulled = clamp(pulled + (marr?.hunt?.on ? 2.5 : -1.2) * dt, 0, 1)) cars.forEach(c => { const p = c.g.position; if (c.at < .25) p.z -= 3.1 * pulled * Math.min(1, (48.6 - Math.abs(p.x)) / 8); });   // the chase needs the front road: pull over to the kerb
      floats.forEach(o => { o.position.x = o.userData.float + Math.sin(time + o.userData.float) * .3; }); clouds.forEach((c, i) => { c.position.x += dt * (.4 + i * .08); if (c.position.x > 170) c.position.x = -170; });
    }
    heli?.tick(dt, !where && !run && !film && flyT >= .8, H < 440, W > 700 && H > 500);
    if (marr) { const a = cur.pitch + Math.atan(Math.max(20, H - taken[where ? 'dir' : 'map'][2] - cur.cy) / cur.f) * .92, gone = !!run || !!film && !film.marr; marr.tick(dt, flyT > .45 ? where && D[where].d : marrIn, gone, { tall: aspect < 1, dist: cur.dist, bottom: cur.z + Math.cos(cur.pitch) * cur.dist - (cur.y + Math.sin(cur.pitch) * cur.dist) / Math.tan(Math.min(1.5, a)) }); if (flyT > .45) marrIn = where ? D[where].d : null; }
    if (conf.visible) { const k = Math.min(1, cur.dist / 62); bits.forEach((b, i) => { b[1] -= b[4] * dt; if (b[1] < 0) b[1] = 34; dum.position.set(cur.x + b[0] * k * Math.min(1, aspect * 1.2), b[1] * k, cur.z + b[2] * k); dum.scale.setScalar(k); dum.rotation.set(time * 2 + b[3], time * 3 + b[3], 0); dum.updateMatrix(); conf.setMatrixAt(i, dum.matrix); }); conf.instanceMatrix.needsUpdate = true; }
    if (unseen) return;
    R.render(scene, cam); tickLabels();
  };

  resize(); Object.assign(cur, viewOf(null)); place();
  if (calm) cars.forEach((c, i) => c.g.position.set(-30 + i * 28, 0, 14.6));
  const ro = new ResizeObserver(resize); ro.observe(box);

  return {
    tick, go, startRun, stopRun, level, get crooked() { return crooked(); },
    enable(v) { enabled = v; openAt = performance.now(); }, refit /* console */,
    // The label to focus: a folder's first file, one file, or (map) the folder itself. false = not on screen yet.
    label(id, n, map) { const d = D[id]; if (!d) return null; const f = n && d.files[n]?.toy > 0 ? d.files[n] : Object.values(d.files).find(x => x.toy > 0), e = map ? d.el : f?.el; return !e ? null : e.style.display === 'none' || e.style.visibility === 'hidden' ? false : e; },
    steer(k) { if (run) run.key = k; },
    pan(dx, dz) { if (!run && flyT >= 1) slide(dx, dz); },
    // fixed: {id: true} — colours come back one folder and one arch at a time
    colours(fixed, all, now) {
      const n = ORDER.filter(id => fixed[id]).length;
      world.to = all ? 1 : lerp(world.off, 1, n / 6); if (all || now) owed.length = 0;
      ORDER.forEach(id => { const v = all || fixed[id] ? 1 : D[id].sat.off, a = arches[id].userData.sat; D[id].sat.to = v; if (!now && !all && fixed[id] && a.to < 1 && (where || owed.includes(id))) { if (!owed.includes(id)) owed.push(id); return; } a.to = all || fixed[id] ? 1 : a.off; arches[id].material.emissiveIntensity = all || fixed[id] ? .22 : 0; });
      heli?.power(ORDER.filter(id => id !== 'doors' && fixed[id]).length, all, now);
      if (now) sats.forEach(s => { s.value = s.to; });
    },
    status(id, cls, text) { const e = D[id].el; if (e.className !== 'dir ' + cls) e.className = 'dir ' + cls; e.setAttribute('aria-label', `${D[id].d.name}, ${text}`); },
    file(id, n, o) { const f = D[id].files[n]; if ('h' in o) f.toy = o.h; if ('glow' in o) f.toGlow = o.glow; if (o.pulse) f.pulse = 1; if ('lamp' in o && f.el.dataset.lamp !== o.lamp) f.el.dataset.lamp = o.lamp; if ('star' in o) f.el.classList.toggle('star', o.star); if ('say' in o) f.el.setAttribute('aria-label', o.say); },
    // Deal the blocks of one folder into new columns. `key` always moves, so tapping the same spot twice never works.
    shuffle(id, key, now) { const fs = Object.entries(D[id].files), xs = fs.map(([, f]) => f.tx), was = D[id].files[key].tx; let p; do p = [...xs].sort(() => Math.random() - .5); while (!now && p[fs.findIndex(([n]) => n === key)] === was); fs.forEach(([, f], i) => { f.fx = f.o.position.x; f.tx = p[i]; f.up = 1.5 + i * 2.6; f.slide = now || calm ? 1 : 0; if (f.slide) f.o.position.x = f.tx; }); },
    select(id, n) { for (const k in D) for (const m in D[k].files) D[k].files[m].el.classList.toggle('sel', k === id && m === n); },
    // An open file takes the right-hand side of a wide picture, so the blocks move over
    aside(v) { aside.to = v ? 1 : 0; if (v) makeRoom(); },
    // The arrow over the one file to press next, or none
    point(id, n) { for (const k in D) for (const m in D[k].files) flag(D[k].files[m], 'point', k === id && m === n); },
    ouch() { hop.ouch = 1; },
    bye() { hop.dir = hop.file = null; if (calm || !mole.visible) { mole.visible = false; return; } mole.scale.set(1, 1, 1); hop.bye = [mole.position.x < D.playground.d.at[0] ? 9 : -9, 24, 7]; },
    mole(id, n, now) { if (!n) { if (!hop.bye) mole.visible = false; hop.file = null; return; } if (hop.bye) { hop.bye = null; mole.rotation.z = 0; mole.visible = false; } hop.from.copy(mole.visible ? mole.position : topOf(id, n)); hop.to.copy(topOf(id, n)); hop.t = now || calm || !mole.visible ? 1 : 0; hop.dir = id; hop.file = n; mole.visible = true; },
    // The 3D intro borrows the scene. film(fn) hands it the camera, film(null) gives it back.
    stage: { T, scene, cam, sun, mat, sat, slab, put, ball, tube, canvasTex, HUE, ORDER, aspect: () => aspect, get w() { return W; }, get h() { return H; } },
    film(fn) { film = fn; if (fn) plain(); else go(null, true); },
    // light just some arches: how many are still on, counted from the top
    arches(n) { ORDER.forEach((id, i) => { const a = arches[id], s = a.userData.sat; s.to = i >= 6 - n ? 1 : s.off; a.material.emissiveIntensity = i >= 6 - n ? .22 : 0; }); world.to = lerp(world.off, 1, n / 6); ORDER.forEach(id => { D[id].sat.to = lerp(D[id].sat.off, 1, n / 6); }); },
    // Marr on the map: 'loose' while the fence is down, 'pen' behind it, or 'off'
    marr(v) { marr?.set(v); }, marrAway(s, run) { marr?.away(s, run); }, get marrAt() { return marr; },
    party(v) { conf.visible = v && !calm; },
    heli,   // heli.js: park('pad' or 'doors'), rattle()
    ground(id, v) { D[id].g.visible = v; },   // hold.js puts its own room where the door locks are
    fit() { resize(true); },   // hold: take on a new size now, without drawing. The observer would do it a moment later, and draw the picture twice
    // hold: paint only one pixel. For the graphics chip that is enough to get to know new shapes and colors, while the hack covers the picture. The rest of the picture is gone then, so draw(true) paints all of it again
    draw(all) { if (!all) { R.setScissor(0, 0, 1, 1); R.setScissorTest(true); } R.render(scene, cam); R.setScissorTest(false); },
  };
};
