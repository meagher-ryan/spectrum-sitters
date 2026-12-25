// Reaching for more crackers: Unc Al holds the door with his back and fishes for the box with one foot.
// makeReachFilm draws the three little scenes, makeReach runs them inside the game.
(() => {
  // ---------- timing and small maths
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, p) => a + (b - a) * p, n2 = v => +v.toFixed(2);
  const EASE = {
    l: p => p, s: p => p * p * (3 - 2 * p), o: p => 1 - (1 - p) ** 3, i: p => p * p * p,
    p: p => p <= 0 ? 0 : 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2,                         // overshoots, then settles
    a: p => p * p * (2.6 * p - 1.6),                                                           // winds up the wrong way first
    b: p => { const q = 1 - p; return p < .6 ? (p / .6) ** 2 : 1 - .22 * Math.sin((q / .4) * Math.PI); },   // lands and bounces once
  };
  const pulse = (t, at, w) => Math.exp(-(((t - at) / w) ** 2));

  // ---------- drawing
  const INK = '#2b1637', PAPER = '#fffaf0', TAN = '#d29a68', SUIT = '#6b4a35', PANTS = '#54406a';
  // The same children as in art.js: skin, hair, suit, face
  const KID = { orange: ['#f2b284', '#e07b2a', '#ff8a1f', 0], teal: ['#a9694a', '#2b1637', '#22b8b0', 1], purple: ['#f6cba6', '#b9822c', '#a878ea', 2], pink: ['#f2b284', '#5b3a1e', '#ff7eb0', 0] };
  const at = (x = 0, y = 0, r = 0, sx = 1, sy = sx) => `translate(${n2(x)} ${n2(y)}) rotate(${n2(r)}) scale(${+sx.toFixed(3)} ${+sy.toFixed(3)})`;
  const FLOOR = 160, SOLE = 177, WIDE = 104, K = .8, HIP = 132;      // HIP: his hips, in the 100-wide box his portrait is drawn in

  // His head comes from the portrait in ART.busts.al, so it always matches. Eyes, brows and mouth are drawn here, because they act.
  const cut = (s, a, b) => { const i = s.indexOf(a), j = b ? s.indexOf(b, i) : s.length; return i < 0 || j < 0 ? '' : s.slice(i, j); };
  const head = al => `${cut(al, '<path d="M42 64h16', '<path d="M41 63.5')}<path d="M28 40q-1-20 22-20t22 20q-3-7-8-8-14-3-28 0-5 1-8 8z" fill="#26202c"/><path data-k="m" fill="#5d2a22" stroke="#5d2a22" stroke-width="2.200" stroke-linejoin="round"/><path data-k="teeth" fill="#fff"/><g data-k="tache">${cut(al, '<path d="M50 58q-6', '<circle cx="41"')}</g>
    ${[41, 59].map((x, i) => `<circle cx="${x}" cy="45" r="4.900" fill="#fff"/><circle data-k="p${i}" r="2.600" fill="${INK}"/><path data-k="u${i}" fill="#b97f4e"/><path data-k="c${i}" fill="none" stroke="${INK}" stroke-width="1.300" stroke-linecap="round"/>`).join('')}
    ${[0, 1].map(i => `<path data-k="b${i}" d="M-6 1q6-4.500 12 0" stroke="#1b1621" stroke-width="3.400" stroke-linecap="round" fill="none"/>`).join('')}<g data-k="specs">${cut(al, '<g fill="none" stroke="#ffce1f"', '<path d="M18 32')}</g><g data-k="hat">${cut(al, '<path d="M18 32', '<g><rect')}</g>`;
  // Pupils px py (cx crosses them), size ps, lids, brows up bu and tilted bt (positive is cross), mouth: half-width w, curve c, opening o, teeth th, skew sk
  const FACES = {
    calm: { px: 0, py: 0, cx: .3, ps: 1, lid: 0, lid2: 0, bu: 0, bt: 0, w: 7, c: 2.500, o: 1, th: 0, sk: 0 },
    spot: { px: -2, py: 1.400, bu: 2, bt: -6, w: 5, c: 0, o: 2 },
    plan: { px: -2, py: 1.200, lid: .28, lid2: .42, bu: 1, bt: 7, w: 7, c: 3.500, o: 1, sk: 1.500 },
    strain: { px: -1.800, py: 1.500, lid: .3, lid2: .3, bu: -1.500, bt: 15, w: 9, c: -1.500, o: 7, th: 6.400 },
    squeeze: { lid: 1, lid2: 1, bu: -2, bt: 17, w: 10, c: -2, o: 7.500, th: 7 },
    aim: { px: -1.500, py: 1.900, lid: .1, lid2: 1, bu: 0, bt: 9, w: 5, c: 1, o: 5, sk: -1 },          // one eye shut, like someone threading a needle
    yikes: { ps: .6, bu: 5, bt: -8, w: 8, c: -1, o: 11, th: 2.500 },
    hmm: { px: 0, py: 0, ps: .85, lid: .34, lid2: .34, bu: .5, bt: 0, w: 6, c: 0, o: .5 },              // straight at the camera
    hope: { px: -1.500, py: 1.500, ps: 1.200, bu: 4, bt: -14, w: 6, c: 2.500, o: 4, th: 2 },
    up: { px: 0, py: -2.300, bu: 5, bt: -4, w: 5, c: 0, o: 4 },
    joy: { px: 0, py: 0, ps: 1.150, bu: 5, bt: -8, w: 10.500, c: 5, o: 6.500, th: 4.500 },
    smug: { px: 0, py: -.2, lid: .42, lid2: .42, bu: 3.500, bt: -6, w: 9.500, c: 5.500, o: 2.500, th: 2.300, sk: 1.500 },
  };
  for (const k in FACES) FACES[k] = { ...FACES.calm, ...FACES[k] };

  const claws = (n, c, d) => `<g data-k="${n}"><path d="M1-9q8 1 8 9t-8 9z" fill="${d}"/>${[0, 1, 2].map(i => `<path d="M-6 ${-7.300 + i * 6}q-6.500.200-8.500 4.400 5 1.300 8.500.300z" fill="#fff3dc"/><rect x="-8" y="${-8.700 + i * 6}" width="13" height="5.600" rx="2.800" fill="${c}"/>`).join('')}<path data-k="${n}fish" transform="translate(-4 -9) rotate(62)" d="M-19 0q5-7 12-3 2 1 3 2.500l5-4v11l-5-4q-1 1.500-3 2.500-7 4-12-5z" fill="#ff8a1f" stroke="#b85a08" stroke-width="1"/></g>`;
  const paw = (n, c) => `<path data-k="${n}arm" stroke="${c}" stroke-width="10" stroke-linecap="round" fill="none"/><g data-k="${n}"><path d="M3-6q9-2 11 2-5 2.500-10 1.500zM4-1.500q9 0 10.500 4-5 1.500-10.500-.5zM3 3q7 2.500 7 6.500-5-.5-9-4z" fill="#fff3dc"/><circle r="6.500" fill="${c}"/><path data-k="fish" d="M8-1q5-7 12-3 2 1 3 2.500l5-4v11l-5-4q-1 1.500-3 2.500-7 4-12-5z" fill="#ff8a1f" stroke="#b85a08" stroke-width="1"/></g>`;
  const hand = n => `<g data-k="${n}"><path d="M-5-2l-7-7M-2-4l-3-10M2-4l2-10M5-2l7-6M5 2l8 2" stroke="${TAN}" stroke-width="4.400" stroke-linecap="round"/><ellipse rx="7.500" ry="7" fill="${TAN}"/><path d="M-4 3q4 2.500 8 0" stroke="#b97f4e" stroke-width="1.400" stroke-linecap="round" fill="none"/></g>`;
  // Shoe, sock foot and box all face left; the ankle is at (0, 0), the box stands on (0, 0)
  const shoe = n => `<g data-k="${n}"><path d="M-14 9.500L-14-1Q-10-1.500-6-7L7-7Q10 1 8.500 9.500z" fill="${INK}"/><path d="M-6-7L7-7l.6 3.200h-13.600z" fill="#4c2f5e"/><path d="M-14.500 8H9v3.200q0 1-1 1h-22.500z" fill="#fff3dc"/><path d="M-9.500-3.500l3.500 3.500M-12-1.500l3 3.200" stroke="#ffce1f" stroke-width="1.900" stroke-linecap="round"/><g data-k="${n}toe"><path d="M1.500-9.500Q-11.500-10-12.500 0V1H1.500z" fill="${INK}"/><path d="M1.500-9.500q-5-.2-8.500 2 4.500 1 6 7.300l2.500.2z" fill="#4c2f5e"/><path d="M-13 0H1.500v3.200h-12.500q-2 0-2-2z" fill="#fff3dc"/></g></g>`;
  const sockfoot = `<g data-k="bare"><path d="M7-7Q10 2 7 9 1 12-9 10.500q-8-.5-9-5.500-.5-5 5-6.500 6-1.500 9-5.500z" fill="#ffce1f"/><path d="M1-6.500l4.500 16.500M-7-2.500l3 13" stroke="#e8382f" stroke-width="3.600"/><path d="M-13-1.400q-6 1-5 6.400.6 4 6 5.200 2.500-5-1-11.600z" fill="#e8382f"/><g data-k="toe"><path d="M1 5.500q-9 1.500-11.500-1.500Q-13 0-9-3.500-5-6 1-4z" fill="${TAN}"/><path d="M-10.800-1.800q3-3 5-2.600 0 2.800-3.700 4.600z" fill="#f6d3b0"/></g><path d="M-14.500-1.500q-2.500 5 1 11.500" stroke="#b3261f" stroke-width="1.800" stroke-linecap="round" fill="none"/></g>`;
  const crackers = `<path d="M-19-44H19V0H-19z" fill="#ffce1f"/><path d="M11-44h8V0h-8z" fill="#e09c00"/><path d="M-19-44l4-7h30l4 7z" fill="#ff8a1f"/><path d="M11-44l0-7h4l4 7z" fill="#d9620b"/><path d="M-19-9H11v5H-19z" fill="#e8382f"/><path d="M11-9h8v5h-8z" fill="#b3261f"/>
    <path d="M-15.500-25q5-9.500 13.500-7.500 4 1 6 4.500l5-4.500v15l-5-4.500q-2.500 4-6 4.500-8.500 1.500-13.500-7.500z" fill="#ff8a1f"/><path d="M-11-22.500q3 3.500 7 1.500" stroke="#7c2430" stroke-width="1.900" stroke-linecap="round" fill="none"/><circle cx="-9" cy="-27.500" r="2.100" fill="${INK}"/><circle cx="-1" cy="-27.500" r="1.200" fill="#d9620b"/><circle cx="2" cy="-23" r="1.500" fill="#d9620b"/>`;

  const stage = ART => `<defs><clipPath id="reach-door"><rect data-k="inDoor" y="14" height="146"/></clipPath><clipPath id="reach-out"><rect data-k="outDoor" y="0" width="400" height="200"/></clipPath><clipPath id="reach-window"><circle cx="38" cy="44" r="15"/></clipPath></defs>
    <g data-k="cam"><path d="M-60-40H380V100H-60z" fill="#f7dc9b"/><path d="M-60 98H380v62H-60z" fill="#7cc6ee"/><path d="M-60 95H380v5H-60zM-60 153H380v7H-60z" fill="#fff"/><path d="M-60 160H380v80H-60z" fill="#b9774a"/><path d="M-60 172H380M-60 188H380" stroke="#a4633b" stroke-width="1.500"/>
    <g data-k="decor"></g>
    <g data-k="set"><path d="M-9 4H113V160H-9z" fill="#8f5a35"/><path d="M-9 4H113v4H-9z" fill="#b07a4e"/><path d="M0 14H104V160H0z" fill="#3b2148"/><path d="M0 160l20-16h64l20 16z" fill="#5c3a6b"/></g>
    <g clip-path="url(#reach-door)"><g data-k="k0"><g transform="scale(1.900)">${ART.kid(0, 0, ...KID.purple, 'c', { look: -1 })}</g></g><g data-k="k1"><g transform="scale(1.900)">${ART.kid(0, 0, ...KID.teal, 'b', { l: 'up', look: -1 })}</g></g><g data-k="k2"><g transform="scale(1.900)">${ART.kid(0, 0, ...KID.orange, '', { look: -1 })}</g></g></g>
    <g clip-path="url(#reach-out)"><g data-k="k3"><g transform="scale(1.900)">${ART.kid(0, 0, ...KID.purple, '', { l: '', r: '', look: 1 })}</g></g></g>
    <g data-k="leaf"><path d="M0 14H104V160H0z" fill="#e8543c"/><path d="M0 14H104v3H0z" fill="#f47a63"/><path d="M95 14h9V160h-9z" fill="#c23c27"/><path d="M12 84H86v62H12z" fill="#d2432d"/><circle cx="38" cy="44" r="20" fill="#c23c27"/><circle cx="38" cy="44" r="15" fill="#cdeefb"/><g clip-path="url(#reach-window)"><g data-k="wk"><g transform="scale(1.050)">${ART.kid(0, 0, ...KID.pink, '', { look: 0 })}</g></g></g><path d="M29 38q4-7 11-7" stroke="#fff" stroke-width="2.200" stroke-linecap="round" fill="none" opacity=".8"/><circle cx="96" cy="92" r="5" fill="#ffce1f"/></g>
    ${claws('g0', '#22b8b0', '#138a86')}${claws('g1', '#ff8a1f', '#d9620b')}
    <g data-k="pup"></g>
    <g data-k="bang"><path d="M-10-30l-9-8M-13-14l-13-3M-12 4l-12 4" stroke="${PAPER}" stroke-width="4" stroke-linecap="round"/></g>
    <ellipse data-k="shade" cy="${SOLE}" ry="4" fill="${INK}" opacity=".25"/><ellipse data-k="bshade" cy="${SOLE}" rx="23" ry="3.500" fill="${INK}" opacity=".25"/>
    <path data-k="leg0" stroke="${PANTS}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" fill="none"/>${shoe('s0')}
    <path data-k="strap0" stroke="#7b46c9" stroke-width="4.600" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path data-k="sock" stroke="#ffce1f" stroke-width="9.500" fill="none"/><path data-k="stripe" stroke="#e8382f" stroke-width="9.500" stroke-dasharray="4 6" fill="none"/><path data-k="leg1" stroke="${PANTS}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path data-k="hem" stroke="#3b2a4a" stroke-width="15.500" fill="none"/>
    ${shoe('s1')}${sockfoot}
    <g data-k="al"><path d="M12 139q-2-34 6-51 6-9 19-13h26q13 4 19 13 8 17 6 51-38 7-76 0z" fill="${SUIT}"/><path d="M63 75q13 4 19 13 8 17 6 51-8 1.500-17 2.300Q76 100 63 75z" fill="#59392a"/><path d="M37 74l13 36 13-36z" fill="${PAPER}"/><path d="M46.500 80h7l3.500 24-7 9-7-9z" fill="#c43a4b"/><path d="M45 78l5 3.500 5-3.500v7l-5-2.500-5 2.500z" fill="#a92f41"/><path d="M37 74l-6 9 9 4 9 27M63 74l6 9-9 4-9 27" fill="#7d583f"/><path d="M50 113v28" stroke="#59392a" stroke-width="1.600"/><circle cx="46" cy="121" r="1.800" fill="#ffce1f"/><circle cx="46" cy="130" r="1.800" fill="#ffce1f"/><path d="M68 101l9-2 2 9h-10z" fill="#ffce1f"/></g>
    <g data-k="box">${crackers}</g><path data-k="strap1" stroke="#a878ea" stroke-width="4.600" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <g data-k="face">${head(ART.busts.al)}</g>
    ${paw('paw', '#a878ea')}
    ${[0, 1].map(i => `<path data-k="arm${i}" stroke="${i ? '#59392a' : SUIT}" stroke-width="13" stroke-linecap="round" fill="none"/><path data-k="cuff${i}" stroke="${PAPER}" stroke-width="11" fill="none"/>${hand('h' + i)}`).join('')}
    ${shoe('fly')}
    <g data-k="fx"></g></g>`;

  // Two bones, or a leg that has decided to be longer than that. Returns the middle joint
  const BONE = 31, knee = (x0, y0, x1, y1, side) => { const d = Math.hypot(x1 - x0, y1 - y0) || 1, h = d < 2 * BONE ? Math.sqrt(BONE * BONE - d * d / 4) : -Math.min(5, (d - 2 * BONE) * .06); return [(x0 + x1) / 2 + (y1 - y0) / d * h * side, (y0 + y1) / 2 - (x1 - x0) / d * h * side]; };

  // Everything a scene can move, and where it rests. dir: which way the leg goes. Things on the door count from its hinge.
  const REST = { cx: 160, cy: 100, z: 1, gap: 9, hx: 0, hy: 119, lean: 0, hr: 0, hd: 0, hatx: 0, haty: 0, hatr: 0, fx: 0, fy: 166, fr: 0, toe: 0, sx: 0, h0x: -27, h0y: 20, h1x: 27, h1y: 20, hug: 0, bx: 0, by: SOLE, br: 0, tx: 0, ty: 0, hook: 0, k3: 0, kr: 0, kx: 0, pw: 0, px: 0, py: 0, off: 0, wx: 0, wy: 0, wr: 0, look: 0, wig: 0, shake: 0, bang: 0, fish: 0, perch: 0 };

  window.makeReachFilm = (ART, scenes = window.REACH_SCENES) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 320 200'); svg.setAttribute('aria-hidden', 'true'); svg.innerHTML = stage(ART);
    const P = {}; svg.querySelectorAll('[data-k]').forEach(e => { P[e.dataset.k] = e; });
    const move = (k, ...a) => P[k].setAttribute('transform', at(...a)), see = (k, on) => { P[k].style.display = on ? '' : 'none'; }, d = (k, v) => P[k].setAttribute('d', v), pt = (x, y) => `${n2(x)} ${n2(y)}`;
    let on = null, marks = '';
    const set = s => { on = s; P.decor.innerHTML = s.decor || ''; move('set', s.door, 0); P.inDoor.setAttribute('x', s.door); P.inDoor.setAttribute('width', WIDE); };
    // Where everything is at time t: every step [from, to, ease, {what: where}] pulls its values towards their new place
    const pose = (s, t) => {
      const v = { ...REST, ...s.start }; let f = { ...FACES[s.face || 'calm'] };
      for (const [a, b, e, to] of s.steps) { if (t < a) continue; const p = EASE[e](b > a ? clamp((t - a) / (b - a)) : 1); for (const k in to) if (k === 'face') { const g = FACES[to.face]; for (const q in f) f[q] = lerp(f[q], g[q], clamp(p, 0, 1.15)); } else v[k] = lerp(v[k], to[k], p); }
      return [v, f];
    };
    // low: how far gone the door is, 0 to 1. eating: the children have crackers of their own right now
    const draw = (n, t, still, low = 0, eating = false) => {
      const s = scenes[n]; if (on !== s) set(s); const [v, f] = pose(s, t); v.gap = Math.min(54, v.gap + 15 * low * clamp((v.gap - 4) / 5)); const { door, dir } = s, tr = still ? 0 : 1, edge = door + WIDE - v.gap;
      const buzz = tr * v.shake * Math.sin(t * 67), hx = v.hx - (v.gap - 9) * .45 + buzz * .4, hy = v.hy, rad = v.lean * Math.PI / 180, body = (x, y) => { const a = (x - 50) * K, b = (y - HIP) * K; return [hx + a * Math.cos(rad) - b * Math.sin(rad), hy + a * Math.sin(rad) + b * Math.cos(rad)]; };
      P.cam.setAttribute('transform', `translate(${n2(160 - v.cx * v.z + tr * v.bang * 3 * Math.sin(t * 60))} ${n2(100 - v.cy * v.z + tr * v.bang * 2 * Math.cos(t * 47))}) scale(${v.z.toFixed(3)})`);
      // the door and the children behind it
      P.leaf.setAttribute('transform', `translate(${door} 0) scale(${((WIDE - v.gap) / WIDE).toFixed(4)} 1)`); P.outDoor.setAttribute('x', n2(edge));
      const heave = v.bang * 5, w = i => tr * Math.sin(t * 6.500 + i * 2); move('k0', door + 98, 112 - heave, -6 + w(0) * 2); move('k1', door + 94 - v.gap * .12, 162 - heave, -5 + w(1) * 2); move('k2', door + 97 - v.gap * .1, 200 - heave, -8 + w(2) * 2);
      move('g0', edge, 74 + w(0) * 1.500, 0, 1); move('g1', edge, 128 + w(1) * 1.500, 0, 1); see('g1', v.k3 < .1); see('g0fish', eating); see('g1fish', eating); see('k0', !s.helper); see('k3', !!s.helper); const kx = lerp(door + 74, door + 97, v.k3) + v.kx, ky = 164, ka = lerp(-6, 32, v.k3) + v.kr + w(0); move('k3', kx, ky, ka);
      move('wk', 38 + v.look * 2.500, 66 + (1 - Math.abs(v.look)) * 1.500 + w(2) * .6, v.look * 9);
      P.bang.setAttribute('opacity', n2(clamp(v.bang * 1.500))); move('bang', hx - 26, hy - 50);
      // legs
      const [q0x, q0y] = [hx - dir * 9, hy - 3], [q1x, q1y] = [hx + dir * 9, hy - 3], fx = v.fx + dir * buzz * .8, fy = v.fy + buzz * .5, s0x = v.sx, s0y = SOLE - 12.200;
      const a0 = knee(q0x, q0y, s0x, s0y - 5, dir * (s0x > q0x ? 1 : -1) * dir); d('leg0', `M${pt(q0x, q0y)}L${pt(...a0)}L${pt(s0x, s0y - 5)}`); move('s0', s0x, s0y, 0, dir, 1);
      const a1 = knee(q1x, q1y, fx, fy - 2, dir < 0 ? -1 : 1), D = Math.hypot(fx - q1x, fy - q1y), full = Math.max(D, 1), wear = D < 58 ? 1 : (58 + (D - 58) * .32) / full;      // past a point the trousers stay behind and the sock does the rest
      const bez = p => { const q = 1 - p; return [q * q * q1x + 2 * q * p * a1[0] + p * p * fx, q * q * q1y + 2 * q * p * a1[1] + p * p * (fy - 2)]; };
      if (D < 58) { d('leg1', `M${pt(q1x, q1y)}L${pt(...a1)}L${pt(fx, fy - 7)}`); d('sock', ''); d('stripe', ''); d('hem', ''); }
      else { const m = bez(wear * .5), e = bez(wear), e2 = bez(wear - .02), mid = bez((1 + wear) / 2); d('leg1', `M${pt(q1x, q1y)}Q${pt(m[0], m[1])} ${pt(...e2)}`); d('hem', `M${pt(...bez(wear - 5 / full))}L${pt(...e)}`); const line = `M${pt(...e2)}Q${pt(...mid)} ${pt(fx, fy - 1)}`; d('sock', line); d('stripe', line); }
      const foot = v.off ? 'bare' : 's1', wig = v.toe + tr * v.wig * Math.sin(t * 24); see('s1', !v.off); see('bare', v.off); see('fly', v.off > 0 && v.wx !== 0); move(foot, fx, fy, v.fr * -dir, -dir, 1);
      const toe = foot === 's1' ? 's1toe' : 'toe'; move(toe, foot === 's1' ? -13 : -15, foot === 's1' ? 9 : 4, wig); move('s0toe', -13, 9, 0); move('flytoe', -13, 9, 0); if (v.off && !v.perch) move('fly', v.wx, v.wy, v.wr, -dir, 1);
      // the tip of the toe, for the strap
      const fa = v.fr * -dir * Math.PI / 180, tx0 = -14 * -dir, ty0 = 6, tipx = fx + tx0 * Math.cos(fa) - ty0 * Math.sin(fa), tipy = fy + tx0 * Math.sin(fa) + ty0 * Math.cos(fa) - 6;
      // Unc Al
      P.al.setAttribute('transform', `translate(${n2(hx)} ${n2(hy)}) rotate(${n2(v.lean)}) scale(${K}) translate(-50 -${HIP})`);
      const [nx, ny] = body(50, 76); P.face.setAttribute('transform', `translate(${n2(nx)} ${n2(ny + v.hd)}) rotate(${n2(v.lean + v.hr + buzz)}) scale(${K}) translate(-50 -76)`);
      P.hat.setAttribute('transform', `translate(${n2(v.hatx)} ${n2(v.haty)}) rotate(${n2(v.hatr)} 50 30)`);
      if (v.perch) { const a = (v.lean + v.hr + v.hatr) * Math.PI / 180, up = 66 * K - v.haty * K + 10; move('fly', nx + Math.sin(a) * up + 1, ny + v.hd - Math.cos(a) * up, v.lean + v.hr + v.hatr - 6, -dir, 1); }
      const px = f.px * (dir > 0 ? -1 : 1), R = 5.200, lid = a => { if (a <= .01) return ['', '']; const y = -R + 2 * R * Math.min(a, .985), h = Math.sqrt(R * R - y * y); return [`M${n2(-h)} ${n2(y)}A${R} ${R} 0 ${a > .5 ? 1 : 0} 1 ${n2(h)} ${n2(y)}z`, a > .9 ? 'M-4.200.800Q0 4.200 4.200.800' : a > .16 ? `M${n2(-h)} ${n2(y)}H${n2(h)}` : '']; };
      [41, 59].forEach((x, i) => { const g = i ? -1 : 1, X = px + f.cx * g, far = Math.min(1, 4.900 * (1 - .5 * f.ps) / (Math.hypot(X, f.py) || 1)), [a, b] = lid(clamp((i === (dir > 0 ? 0 : 1)) ? f.lid2 : f.lid)); move('p' + i, x + X * far, 45 + f.py * far, 0, f.ps); d('u' + i, a); d('c' + i, b); move('u' + i, x, 45); move('c' + i, x, 45); move('b' + i, x, 37.600 - f.bu, f.bt * g); });
      const L = pt(50 - f.w, 65 + f.sk), Q = pt(50 + f.w, 65 - f.sk), line = (g, back) => { const a = pt(50 - f.w * .7, 65 + g), b = pt(50 + f.w * .7, 65 + g); return back ? `C${b} ${a} ${L}` : `C${a} ${b} ${Q}`; }; d('m', `M${L}${line(f.c)}${line(f.c + f.o, 1)}z`); d('teeth', f.th > .2 ? `M${L}${line(f.c)}${line(f.c + f.th, 1)}z` : ''); move('tache', 0, -Math.max(0, f.c) * .15);
      // arms: flat on the door, or round the box
      [[19, 93, v.h0x, v.h0y, -1], [81, 93, v.h1x, v.h1y, 1]].forEach(([x, y, a, b, g], i) => { const [X, Y] = body(x, y), HX = X + a, HY = Y + b, hugs = i === (dir < 0 ? 0 : 1) ? v.hug : 0, ex = X + a * .5 + g * lerp(2, 24, hugs), ey = Y + b * .5 + lerp(9, 6, hugs), len = Math.hypot(HX - ex, HY - ey) || 1, ux = (HX - ex) / len, uy = (HY - ey) / len; d('arm' + i, `M${pt(X, Y)}Q${pt(ex, ey)} ${pt(HX - ux * 9, HY - uy * 9)}`); d('cuff' + i, `M${pt(HX - ux * 7, HY - uy * 7)}L${pt(HX - ux * 3.500, HY - uy * 3.500)}`); move('h' + i, HX, HY, lerp(g * 38, -g * 80, hugs), g * .92, .92); });
      // the box and its strap: free on the floor, or hooked on a toe
      const bx = v.bx, by = v.by, br = v.br * Math.PI / 180, on2 = (x, y) => [bx + x * Math.cos(br) - y * Math.sin(br), by + x * Math.sin(br) + y * Math.cos(br)]; move('box', bx, by, v.br); see('bshade', by > SOLE - 25); P.bshade.setAttribute('cx', n2(bx));
      // The loop at the end of the strap: flat on the floor, or standing up round a shoe. One half goes behind the foot and one in front
      const m0 = on2(-12, -50), m1 = on2(10, -50), out = -dir, lx = lerp(bx + v.tx - out * 13, tipx, v.hook), ly = lerp(by + v.ty - 2, tipy + 4, v.hook), rx = lerp(13, 5, v.hook), ry = lerp(5, 11, v.hook), slack = 1 - v.hook, nx1 = lx - out * rx;
      const strand = (m, k, half) => `M${pt(...m)}C${pt(m[0] + out * 8 * slack, m[1] - 13 * slack)} ${pt(lerp(m[0], nx1, .75), lerp(m[1], ly, slack ? .7 : .9) + k)} ${pt(nx1, ly)}C${pt(nx1, ly + half * ry * 1.33)} ${pt(lx + out * rx, ly + half * ry * 1.33)} ${pt(lx + out * rx, ly)}`;
      if (v.hook || by > SOLE - 12) { d('strap0', strand(m0, 0, -1)); d('strap1', strand(m1, 0, 1)); } else { d('strap0', ''); d('strap1', `M${pt(...m0)}C${pt(...on2(-13, -70))} ${pt(...on2(11, -70))} ${pt(...m1)}`); }
      P.shade.setAttribute('cx', n2((hx + s0x) / 2)); P.shade.setAttribute('rx', 34);
      // a little claw, lending a hand
      see('paw', v.pw > .01); see('pawarm', v.pw > .01); if (v.pw > .01) { const kr = ka * Math.PI / 180, ax = kx + 18 * Math.cos(kr) + 22 * Math.sin(kr), sx = Math.max(ax, edge + 6), sy = lerp(v.py + 5, ky + 18 * Math.sin(kr) - 22 * Math.cos(kr), clamp(v.k3 * 1.6)); d('pawarm', `M${pt(sx, sy)}Q${pt((sx + v.px) / 2 + 4, Math.min(sy, v.py) - 8)} ${pt(v.px, v.py)}`); move('paw', v.px, v.py, v.fish ? -50 : 20); see('fish', v.fish > .5); }
      const bits = still ? '' : (s.fx || []).map(([a, b, x, y, g]) => t < a || t > b ? '' : `<g transform="${at(x, y, 0, .7 + .5 * EASE.o((t - a) / (b - a)))}" opacity="${n2(1 - EASE.i((t - a) / (b - a)))}">${g}</g>`).join(''); if (bits !== marks) P.fx.innerHTML = marks = bits;
      window.pupInReach?.(P.pup, n, t, still, v, eating, s);   // pup: the corgi, behind everything that moves
      return v;
    };
    return { el: svg, draw, pose, scenes };
  };
})();
// ---------- the scenes
// steps: [from, to, ease, {what: where}]. say: [when, line, line for later visits]. hear: [when, sound]. calm: the still moments shown with reduced motion.
window.REACH_SCENES = (() => {
  const P = '#fffaf0', G = '#ffce1f', lines = (d, c = P, w = 3) => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const TINK = lines('M0-12v-9M9-9l6-6M12 0h9M-9-9l-6-6M-12 0h-9', G, 3.400), SWISH = lines('M-10-12Q2-16 10-6M-6-18Q8-22 17-9'), SWEAT = '<path d="M0-6q5 6 0 9-5-3 0-9zM12-1q5 6 0 9-5-3 0-9zM-12-1q5 6 0 9-5-3 0-9z" fill="#2386e0"/>';
  const PUFF = '<path d="M-14 0q-1-8 6-8 3-6 9-3 8-2 8 5 6 2 3 6z" fill="#fffaf0"/>', WAG = lines('M-13-8q-6 7 0 15M-6-13q5-5 11-2', P, 2.600);
  const picture = (x, y, art) => `<g transform="translate(${x} ${y}) rotate(-3)"><path d="M-20-15h40v30h-40z" fill="#fffaf0"/>${art}<circle cy="-13" r="2" fill="#e8382f"/></g>`;
  const RAINBOW = ['#e8382f', '#ff8a1f', '#ffce1f', '#37a84a', '#2386e0'].map((c, i) => `<path d="M${-13 + i * 2} 9a${13 - i * 2} ${14 - i * 2} 0 0 1 ${26 - i * 4} 0" stroke="${c}" stroke-width="2.200" fill="none"/>`).join('');
  return [
    {   // 1. The movie one: a miss by a hair, a shove from behind, one long slide, and the toe gets there
      secs: 6.300, plays: 6, door: 178, dir: -1, start: { hx: 224, sx: 250, fx: 206, bx: 38, tx: 46, ty: -3 }, decor: picture(108, 48, RAINBOW),
      steps: [
        [.1, .3, 's', { face: 'spot', hr: -5 }], [.55, .75, 's', { face: 'plan' }],
        [.6, .9, 's', { fx: 214, fy: 146, fr: 20, hy: 124, lean: -3 }], [.92, 1.120, 'p', { fx: 116, fy: 164, fr: 4, hy: 127, lean: 7, hr: -10 }], [.95, 1.050, 's', { face: 'strain' }],
        [1.150, 1.400, 's', { z: 2.100, cx: 92, cy: 148 }], [1.250, 1.300, 'l', { shake: .8 }], [1.350, 1.700, 's', { fx: 112, toe: 26 }], [1.720, 1.800, 'i', { toe: -14, fx: 111 }], [1.740, 1.840, 'o', { ty: -9, tx: 43 }], [1.840, 2, 'b', { ty: -3, tx: 46 }], [1.850, 1.950, 's', { toe: 4 }],
        [2.050, 2.200, 's', { z: 1, cx: 160, cy: 100, shake: 0 }], [2.050, 2.150, 's', { face: 'hmm', hr: 0 }],
        [2.450, 2.530, 'o', { bang: 1, gap: 46, haty: -20, hatr: -12, lean: -6, fx: 150, fy: 160, face: 'yikes' }], [2.530, 2.800, 'o', { bang: 0 }],
        [2.780, 2.950, 'i', { gap: 5, haty: 3, hatr: 9, lean: 5, face: 'squeeze' }], [2.950, 3, 'l', { bang: .5 }], [3, 3.200, 'l', { bang: 0, gap: 9 }],
        [3.100, 3.750, 's', { hy: 156, h0y: -20, h1y: -20, h0x: -31, h1x: 31, hatr: 15, hatx: 3, haty: 5, lean: 10, fx: 106, fy: 164, fr: 0, look: -1, sx: 256 }], [3.200, 3.350, 's', { face: 'aim', hr: -12 }],
        [3.600, 3.800, 's', { z: 1.300, cx: 146, cy: 122, shake: .7 }], [3.750, 4, 's', { toe: 34, fx: 98, fr: 6 }], [4.050, 4.130, 'i', { toe: -6, fr: 0, hook: 1, shake: 0 }], [4.150, 4.250, 's', { face: 'hope' }],
        [4.300, 4.450, 's', { z: 1, cx: 160, cy: 100 }], [4.350, 4.550, 'o', { fx: 134, bx: 72, face: 'strain' }], [4.600, 4.780, 'o', { fx: 166, bx: 104, hy: 143 }], [4.820, 5, 'o', { fx: 200, bx: 138, hy: 134, face: 'joy' }],
        [5.020, 5.120, 'o', { fy: 142, fr: 25, by: 120, bx: 158, br: -25 }], [5.120, 5.200, 'l', { hook: 0, tx: -27, ty: -18 }], [5.140, 5.350, 'i', { by: 150, bx: 184, br: -7, fy: 166, fr: 0, fx: 206 }], [5.150, 5.330, 's', { hug: 1, h0x: -13, h0y: 47, h1y: 20, h1x: 27, hy: 119, lean: 0, hr: 0 }], [5.350, 5.450, 'b', { hy: 123 }], [5.450, 5.600, 's', { hy: 119 }], [5.350, 5.500, 's', { face: 'smug', hr: 5, haty: 0, hatx: 0, hatr: 4, look: 0 }], [5.250, 5.550, 's', { z: 1.400, cx: 190, cy: 92 }],
      ],
      fx: [[1.780, 2.050, 84, 158, SWISH], [2.900, 3.300, 224, 34, SWEAT], [4.110, 4.450, 84, 162, TINK], [4.380, 4.700, 60, 174, PUFF], [4.640, 4.920, 92, 174, PUFF], [4.860, 5.150, 126, 174, PUFF], [5.480, 5.900, 184, 92, TINK]],
      say: [[.15, 'Hold on. I\'ve seen this in a movie.', 'Stretching is important at my age.'], [2.150, 'So close. Come on, toes.', 'Toes, we\'ve talked about this.'], [4.500, 'Clever foot.', 'Still got it.']], shelf: ['One for the shelf.', 'Another one for the shelf.'],
      hear: [[.62, 'strain'], [.94, 'swoosh'], [1.300, 'creak'], [1.760, 'miss'], [2.460, 'bump'], [2.930, 'slam'], [3.120, 'squeak'], [3.780, 'strain'], [4.090, 'tink'], [4.350, 'scrape'], [4.600, 'scrape'], [4.820, 'scrape'], [5.050, 'swoosh'], [5.360, 'yay']],
      calm: [.5, 1.700, 4.200, 6], land: 5.350,
      words: ['Unc Al leans on the door and points one shoe at the box.\n"{0}"', 'He stretches. He wiggles. The toe misses the strap by one hair.', 'WHAM. The door bumps open, his hat hops, and he shoves it shut again.', 'He slides down the door, very slowly, squeaking all the way.\n"{1}"', 'Tink. The toe has the strap! Scrape, scrape, scrape.\n"{2}"'],
    },
    {   // 2. The helpful one: the box slides off, and a small claw brings it back
      secs: 7.300, plays: 6.400, door: 22, helper: true, dir: 1, start: { hx: 68, sx: 42, fx: 86, bx: 250, tx: -46, ty: -3 }, decor: picture(212, 46, '<path d="M-10 8q-2-14 6-14l3-5 3 5q9 2 7 14z" fill="#37a84a"/><circle cx="1" r="1.500" fill="#2b1637"/>'),
      steps: [
        [.1, .3, 's', { face: 'spot', hr: 5 }], [.5, .7, 's', { face: 'plan' }], [.55, .8, 's', { fx: 78, fy: 146, fr: 20, hy: 124, lean: 3 }], [.82, 1, 'p', { fx: 168, fy: 164, fr: 2, hy: 130, lean: -7, hr: 10 }], [.85, .95, 's', { face: 'strain', shake: .5 }],
        [1.050, 1.300, 's', { fx: 184, hy: 136, toe: 28 }], [1.350, 1.450, 'i', { toe: -10, fx: 196, fr: -4, shake: 0 }], [1.430, 1.800, 'o', { bx: 292, tx: -34, ty: -8 }], [1.480, 1.560, 's', { face: 'yikes', toe: 0 }], [1.850, 2, 's', { face: 'hmm', hr: 0 }],
        [2.150, 2.230, 'o', { bang: .6, gap: 34, haty: -10, face: 'yikes' }], [2.230, 2.450, 'l', { bang: 0 }], [2.300, 2.450, 'b', { haty: 1, hatr: -7 }], [2.250, 2.700, 'p', { k3: 1, h1x: 26, h1y: -18 }], [2.500, 2.650, 's', { face: 'spot', hr: 9, look: 1 }],
        [2.650, 2.660, 'l', { pw: 1, px: 152, py: 142 }], [2.700, 3.050, 'o', { px: 301, py: 121, kr: 9 }], [3.120, 3.400, 's', { px: 272, bx: 263, kr: 3 }], [3.500, 3.780, 's', { px: 239, bx: 230, kr: 0, tx: -42, ty: -3 }], [3.300, 3.500, 's', { face: 'hope' }],
        [3.850, 3.920, 'o', { py: 113 }], [3.920, 3.990, 'i', { py: 122 }], [4, 4.070, 'o', { py: 113 }], [4.070, 4.140, 'i', { py: 122 }], [4.250, 4.600, 's', { px: 182, py: 136 }],
        [3.450, 3.700, 's', { z: 1.300, cx: 152, cy: 116 }], [4.450, 4.650, 's', { z: 1, cx: 160, cy: 100 }], [4.150, 4.300, 's', { fx: 162, toe: 30, fr: 6, face: 'aim' }], [4.330, 4.420, 'i', { toe: -6, fr: 0, hook: 1, fx: 172 }], [4.450, 4.650, 'o', { fx: 138, bx: 199, face: 'joy', hy: 132 }], [4.680, 4.880, 'o', { fx: 104, bx: 165, hy: 126 }],
        [4.900, 5, 'o', { fy: 142, fr: 25, by: 118, bx: 138, br: 25 }], [5, 5.060, 'l', { hook: 0, tx: 27, ty: -18 }], [5.020, 5.220, 'i', { by: 150, bx: 108, br: 7, fy: 166, fr: 0, fx: 86 }], [5.020, 5.200, 's', { hug: 1, h1x: 13, h1y: 47, hy: 119, lean: 0, hr: 4 }], [5.220, 5.320, 'b', { hy: 123 }], [5.320, 5.450, 's', { hy: 119 }],
        [5.250, 5.400, 's', { face: 'spot', hatr: 0, haty: 0 }], [5.350, 5.360, 'l', { fish: 1 }], [5.150, 5.400, 's', { kx: 10, kr: 5 }], [5.350, 5.500, 'p', { px: 198, py: 104 }], [5.250, 5.550, 's', { z: 1.300, cx: 123, cy: 97 }],
        [5.650, 5.950, 's', { k3: 0, kx: 0, kr: 0, px: 152, py: 62 }], [5.650, 5.950, 's', { cy: 84 }], [5.620, 5.820, 's', { hx: 60, lean: 5, face: 'plan' }], [5.850, 5.990, 'i', { hx: 76, lean: -9, gap: 5 }], [5.990, 6.040, 'l', { bang: .5 }], [6.040, 6.250, 'l', { bang: 0, gap: 9 }], [6.060, 6.300, 's', { hx: 68, lean: 0 }], [6.250, 6.400, 's', { face: 'smug', hr: 6, look: 0 }],
        [6.350, 6.450, 'o', { px: 157 }], [6.450, 6.550, 's', { px: 152 }], [6.550, 6.650, 'o', { px: 157 }], [6.650, 6.750, 's', { px: 152 }],
      ],
      fx: [[1.420, 1.750, 226, 168, PUFF], [3.140, 3.400, 300, 172, PUFF], [3.520, 3.800, 262, 172, PUFF], [3.850, 4.200, 236, 104, TINK], [4.400, 4.700, 190, 160, TINK], [4.500, 4.750, 222, 174, PUFF], [4.720, 4.980, 190, 174, PUFF], [5.420, 5.700, 210, 92, TINK]],
      say: [[.15, 'Watch closely. This is all hips.', 'I waxed this floor. That was a mistake.'], [1.500, 'No, no, no. Come back!', 'Every single time.'], [3.450, '...Oh. Thank you?', 'You again! Thank you.'], [6, 'Lovely manners. You still can\'t come in.', 'One for the helper. Door stays shut.']],
      hear: [[.57, 'strain'], [.83, 'swoosh'], [1.050, 'creak'], [1.430, 'slide'], [2.160, 'bump'], [2.350, 'peep'], [3.120, 'scrape'], [3.500, 'scrape'], [3.900, 'pat'], [4.050, 'pat'], [4.400, 'tink'], [4.450, 'scrape'], [4.680, 'scrape'], [4.900, 'swoosh'], [5.220, 'yay'], [5.450, 'peep'], [5.980, 'slam'], [6.400, 'peep']],
      calm: [.4, 1.800, 3.900, 7], land: 5.220,
      words: ['Unc Al aims a long leg at the box.\n"{0}"', 'His toe gives it a poke, and the box slides even farther away.\n"{1}"', 'The door creaks. A small claw comes out and feels its way across the floor.', 'It pushes the box closer. Then it pats the box twice.\n"{2}"', 'Scrape, scrape. The claw goes home with one cracker, and his hip shuts the door. Click.\n"{3}"'],
    },
    {   // 3. The sock one: the shoe goes its own way, and one bare toe saves the day
      secs: 7.350, plays: 6.400, door: 178, dir: -1, start: { hx: 224, sx: 250, fx: 206, bx: 38, tx: 46, ty: -3 }, decor: picture(108, 48, '<circle r="9" fill="#ffce1f"/><path d="M-4-2h.1M4-2h.1" stroke="#2b1637" stroke-width="3" stroke-linecap="round"/><path d="M-4 3q4 3 8 0" stroke="#2b1637" stroke-width="1.600" fill="none"/>'),
      steps: [
        [.1, .3, 's', { face: 'plan', hr: -5 }], [.45, .75, 's', { fx: 216, fy: 142, fr: 26, hy: 124, lean: -4 }], [.78, .95, 'p', { fx: 126, fy: 156, fr: 14, hy: 126, lean: 8, face: 'strain' }],
        [.86, .861, 'l', { off: 1, wx: 126, wy: 150, wr: 20 }], [.861, 1.300, 'o', { wy: -34 }], [.861, 1.900, 'l', { wx: 231, wr: 728 }], [1.350, 1.900, 'i', { wy: 12 }], [1.050, 1.200, 's', { face: 'up' }], [1.900, 1.901, 'l', { perch: 1 }], [1.900, 1.960, 'o', { haty: 4, hd: 3 }], [1.960, 2.100, 's', { haty: 0, hd: 0 }], [1.950, 2.050, 's', { face: 'hmm', hr: 0, fy: 164, fr: 2 }],
        [2.350, 2.550, 's', { z: 2.100, cx: 104, cy: 148, wig: 16, fx: 112, face: 'aim' }], [3.5, 3.65, 's', { z: 1, cx: 160, cy: 100, wig: 0 }],
        [3.7, 3.78, 'o', { bang: 1, gap: 42, lean: -5, haty: -9, face: 'yikes', fx: 146 }], [3.78, 4, 'l', { bang: 0 }], [3.95, 4.1, 'i', { gap: 7, haty: 0, lean: 6, face: 'squeeze' }],
        [4.1, 4.55, 's', { hy: 149, h0y: -19, h1y: -19, h0x: -31, h1x: 31, lean: 10, fx: 100, fy: 164, fr: 0, look: -1, sx: 256, hatr: 6 }], [4.2, 4.35, 's', { face: 'aim', hr: -12 }], [4.5, 4.65, 's', { toe: 30, fx: 97 }], [4.7, 4.78, 'i', { toe: -8, hook: 1 }], [4.8, 4.88, 's', { face: 'joy' }],
        [4.9, 5.4, 's', { hx: 232, lean: 16, hy: 140, face: 'squeeze', shake: 1.200 }], [5.43, 5.57, 'i', { fx: 190, bx: 132, shake: 0, fy: 150, fr: 20 }], [5.51, 5.65, 'o', { by: 96 }], [5.55, 5.61, 'l', { hook: 0, tx: -27, ty: -18 }], [5.57, 5.9, 'l', { bx: 184, br: -367 }], [5.65, 5.9, 'i', { by: 150 }], [5.45, 5.55, 's', { face: 'yikes' }],
        [5.65, 5.87, 's', { hug: 1, hx: 224, h0x: -13, h0y: 47, h1x: 27, h1y: 20, hy: 119, lean: 0, hr: 0, fx: 206, fy: 166, fr: 0, hatr: 0 }], [5.9, 5.98, 'o', { hy: 125 }], [5.98, 6.13, 's', { hy: 123 }], [5.95, 6.1, 's', { face: 'up' }], [5.9, 6.15, 's', { z: 1.300, cx: 184, cy: 78 }], [6.35, 6.5, 's', { face: 'smug', hr: 5, look: 0 }],
      ],
      fx: [[.86, 1.200, 100, 140, SWISH], [1.900, 2.250, 226, 26, TINK], [2.550, 2.780, 82, 164, WAG], [2.800, 3.030, 82, 164, WAG], [3.050, 3.280, 82, 164, WAG], [4.07, 4.45, 224, 26, SWEAT], [4.76, 5.05, 84, 162, TINK], [5.45, 5.8, 70, 174, PUFF], [5.93, 6.3, 184, 92, TINK]],
      say: [[.15, 'One more. Easy as tying my shoes.', 'I tied it this time. I think.'], [1.950, 'Did anyone see where my shoe went?', 'I did not tie it.'], [2.550, 'This little piggy gets the crackers.', 'Go on, little piggy. Be brave.'], [5.950, 'Found my shoe.', 'It lives up there now.']],
      hear: [[.47, 'strain'], [.8, 'swoosh'], [.9, 'whistle'], [1.900, 'bonk'], [2.550, 'squeak'], [3.050, 'squeak'], [3.71, 'bump'], [4.08, 'slam'], [4.15, 'squeak'], [4.74, 'tink'], [4.9, 'stretch'], [5.45, 'boing'], [5.9, 'yay']],
      calm: [.4, 2.200, 4.790, 6.850], land: 5.900,
      words: ['Unc Al takes a big swing at the box.\n"{0}"', 'His shoe keeps going. It sails up, and up, and out of sight.\n"{1}"', 'There is one big toe sticking out of his sock. It wiggles.\n"{2}"', 'Tink. The toe has the strap! The sock stretches, and stretches, and...', 'BOING. The box flies into his arms. The shoe has been on his hat this whole time.\n"{3}"'],
    },
  ];
})();

// ---------- in the game
// The rules live in S.reach as plain JSON, so a reload in the middle still pays out: { n: how many so far, rest: seconds until the next, full: how long this rest was, on: a box is on its way }
window.makeReach = ({ box, button, ART, calm, tone, print, paint, state, busy, words }) => {
  const COST = 4, FLOOR = 5, STILL = 1.350, SCENES = window.REACH_SCENES;
  const $ = (tag, cls, to, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; to?.append(e); return e; };
  let film = null, live = null, off = 0, label = ''; button.hidden = false;      // the button always has its place, so "Toss crackers" never moves
  const el = $('section'); el.id = 'reach'; el.hidden = true; el.setAttribute('aria-label', 'Door camera'); box.append(el);
  const tv = $('div', 'tv', el), set = $('div', 'set', tv), pic = $('div', 'pic', set), rec = $('span', 'rec', set, 'REC'), tip = $('span', 'tip', set, matchMedia('(pointer:coarse)').matches ? 'Tap to skip' : 'Click to skip'), cap = $('p', '', set), skip = $('button', '', tv); tip.setAttribute('aria-hidden', 'true'); skip.setAttribute('aria-label', 'Skip to the end'); rec.setAttribute('aria-hidden', 'true');
  $('b', '', cap, 'Unc Al'); const line = $('span', '', cap); cap.setAttribute('aria-live', 'polite'); skip.type = 'button';

  const hear = k => ({
    strain: () => { tone(150, .34, 'sawtooth', .045, 0, 235); tone(302, .3, 'triangle', .04, .02, 460); },
    swoosh: () => tone(240, .22, 'sine', .1, 0, 760),
    creak: () => [0, .09, .17, .3].forEach((t, i) => tone(330 + i * 26, .07, 'square', .024, t, 290 + i * 26)),
    miss: () => { tone(880, .09, 'triangle', .09, 0, 640); tone(590, .2, 'triangle', .09, .1, 400); },
    bump: () => { tone(95, .2, 'sine', .34, 0, 42); tone(270, .12, 'triangle', .15, 0, 130); tone(500, .28, 'triangle', .06, .05, 940); },
    slam: () => { tone(80, .16, 'sine', .3, 0, 40); tone(240, .08, 'triangle', .14, 0, 120); },
    squeak: () => [0, .17, .36].forEach((t, i) => tone(900 + i * 130, .15, 'sine', .055, t, 1350 + i * 200)),
    tink: () => { tone(1568, .25, 'triangle', .13); tone(2093, .4, 'triangle', .1, .07); },
    scrape: () => { tone(300, .17, 'sawtooth', .03, 0, 210); tone(171, .17, 'sawtooth', .05, .01, 120); tone(93, .16, 'square', .04, .02, 70); },
    slide: () => tone(720, .42, 'sine', .08, 0, 250),
    pat: () => tone(300, .06, 'triangle', .14, 0, 220),
    peep: () => { tone(1200, .09, 'sine', .07, 0, 1600); tone(1400, .11, 'sine', .06, .12, 1950); },
    whistle: () => { tone(500, .42, 'sine', .06, 0, 1700); tone(1700, .48, 'sine', .06, .46, 420); },
    bonk: () => { tone(620, .14, 'triangle', .17, 0, 300); tone(310, .18, 'sine', .17, .01, 150); },
    stretch: () => { tone(140, .5, 'sawtooth', .035, 0, 520); tone(210, .5, 'triangle', .06, 0, 780); },
    boing: () => { tone(180, .34, 'triangle', .15, 0, 900); tone(900, .26, 'triangle', .06, .24, 460); },
    yay: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i > 3 ? .4 : .16, 'triangle', .13, i * .075)),
  })[k]?.();

  // The box arrives. S.reach.on is the only thing that says a box is owed, so it can never be paid twice
  // Every rest is longer than the one before (40, 50, 60... up to 120 seconds), or crackers would hold the door forever. early: seconds of the scene that were skipped, so skipping never pays
  const settle = (S, early = 0) => { const R = S.reach; R.on = false; R.rest = R.full = (S.relaxed ? 40 : Math.min(120, 30 + 10 * R.n)) + early; S.treats = Math.min(3, S.treats + 1); paint(); };
  const close = fast => {
    live = null; clearTimeout(off); if (el.hidden) return; const mine = tv.contains(document.activeElement);
    if (fast) { el.hidden = true; el.className = ''; } else { el.className = 'bye'; off = setTimeout(() => { el.hidden = true; el.className = ''; }, 500); }      // the picture leaves, but .tv stays where it was for a moment, so a late tap can't press whatever is behind it
    if (mine) button.focus({ preventScroll: true });
  };
  const why = S => S.mode !== 'play' ? 'Not right now.' : S.reach.on || live ? 'Unc Al is reaching as fast as he can.' : S.treats > 2 && !S.relaxed ? 'You still have three boxes of crackers. That\'s all he can hold.' : S.reach.rest > 0 ? `Unc Al is resting his leg. Next box in ${Math.ceil(S.reach.rest)} seconds.` : '';
  const lowness = S => S.relaxed ? 0 : Math.min(1, Math.max(0, (100 - S.door) / 95));
  const start = () => {
    const S = state(); if (why(S) || busy()) return false;
    const n = S.reach.n % SCENES.length, s = SCENES[n], again = S.reach.n >= SCENES.length ? 2 : 1, lines = s.say.map(l => l[again]); if (S.relaxed && s.shelf) lines[lines.length - 1] = s.shelf[again - 1]; S.reach.n++; S.reach.on = true;
    live = { S, s, n, t: 0, paid: 0, floor: Math.max(1, Math.min(FLOOR, S.door)), said: -1, lines, heard: 0, still: -1, early: 0, low: lowness(S) };
    if (words()) { step(0); return true; }
    try { film = film || window.makeReachFilm(ART); if (!film.el.parentNode) pic.append(film.el); } catch (e) { console.error(e); settle(S); live = null; return true; }
    clearTimeout(off); el.className = ''; tv.classList.toggle('flip', s.dir > 0); line.textContent = ''; el.hidden = false; step(0); return true;
  };
  const finale = () => { if (live.S.reach.on) { live.heard = 1e3; live.skipped = true; } else close(); };   // first tap: straight to the box. Second tap: away
  const step = dt => {
    const L = live, { s, S } = L, rate = calm ? 1 : s.secs / s.plays; L.t += dt * rate; const text = words();
    // With less motion the scene is four still pictures, and the clock runs through them evenly
    const total = calm ? STILL * s.calm.length : s.secs, land = calm ? STILL * (s.calm.length - 1) : s.land; if (L.skipped) { L.skipped = false; L.early = Math.max(0, land - L.t) / rate; L.t = Math.max(L.t, land); hear('yay'); L.still = s.calm.length - 1; }
    if (S.reach.on && !S.relaxed) {      // he can't push and reach at once: it costs a little, but a reach never takes the last of the door, or lets it fall while the box is on its way
      const due = COST * Math.min(1, L.t / land) - L.paid; L.paid += due; S.door = Math.max(L.floor, S.door - due);
    }
    const i = calm ? Math.min(s.calm.length - 1, L.t / STILL | 0) : 0, t = calm ? s.calm[i] : Math.min(L.t, s.secs);
    if (text) { const k = Math.min(s.words.length - 1, L.t / land * (s.words.length - 1) | 0); while (L.said < k) print(s.words[++L.said].replace(/\{(\d)\}/g, (_, d) => L.lines[d])); }
    else {
      L.low += (lowness(S) - L.low) * Math.min(1, dt * 5); film.draw(L.n, t, calm, L.low, S.treatT > 0 && !S.relaxed);      // the same door as in the small camera
      const k = calm ? Math.min(i, s.say.length - 1) : s.say.filter(l => t >= l[0]).length - 1; if (k !== L.said) { L.said = k; line.textContent = k < 0 ? '' : L.lines[k]; }
    }
    if (calm) { if (i !== L.still) { L.still = i; hear(['strain', 'miss', 'tink', 'yay'][i]); } } else while (s.hear[L.heard]?.[0] <= L.t) hear(s.hear[L.heard++][1]);
    if (S.reach.on && L.t >= land) { settle(S, L.early); if (text) print(S.relaxed ? 'One more box for the shelf.' : `The box is yours. Boxes of crackers: ${S.treats}`, true); }
    if (L.t >= total) close();
  };
  // ---------- the opening: once per new game Unc Al shows how the door works, before it starts to slip
  // Three short lines, and the player turns them. Every line lights up the piece of the real door panel it is about
  const OPENING = window.STORY.opening, SHOW = ['meter', 'b-treat', 'b-reach', 'b-shell'], TYPED = 'cd /snacks';
  const mini = $('div', 'mini', pic); mini.hidden = true; mini.setAttribute('aria-hidden', 'true'); $('b', '', mini, '>_'); const typed = $('span', '', mini);   // a little terminal on his camera
  const foot = $('div', 'foot', set); foot.hidden = true; const next = $('button', 'on', foot), away = $('button', 'away', set, 'Skip'); next.type = away.type = 'button'; away.hidden = true;
  let show = null;
  const light = i => SHOW.forEach((id, k) => document.getElementById(id).classList.toggle('look', k === i));
  const turn = i => { show.i = i; show.t = 0; show.heard = 0; line.textContent = OPENING[i]; next.textContent = i < OPENING.length - 1 ? 'Next' : 'Got it'; light(i); label = ''; if (i === 1) hear('yay'); mini.hidden = i !== 3; typed.textContent = calm ? TYPED : ''; if (i === 3) show.S.heardShell = true; };
  const ended = fast => { if (!show) return; const done = show.done; show = null; mini.hidden = true; label = ''; light(-1); quiet(false); cap.append(line); foot.hidden = away.hidden = true; tip.hidden = skip.hidden = false; close(fast); if (!fast) done(); };
  // nothing behind it can be pressed meanwhile, except Home and Sound
  const quiet = on => ['cam', 'talk', 'b-hint', 'b-shell', 'labels'].forEach(id => { const e = document.getElementById(id); if (e) e.inert = on; });
  const opening = done => {
    if (words() || state().relaxed) return false;
    try { film = film || window.makeReachFilm(ART); if (!film.el.parentNode) pic.append(film.el); } catch (e) { console.error(e); return false; }
    clearTimeout(off); show = { S: state(), done, i: 0, t: 0, heard: 0, low: .25 }; foot.prepend(line); foot.hidden = away.hidden = false; tip.hidden = skip.hidden = true; tv.classList.remove('flip'); quiet(true); el.className = 'opening'; el.hidden = false; turn(0); play(0); next.focus({ preventScroll: true }); return true;
  };
  const play = dt => {
    const L = show, s = SCENES[0]; L.t += dt; let t, low = .25;
    if (L.i === 0) { t = calm ? s.calm[0] : .38 + .14 * Math.sin(L.t * 2.6); low = Math.min(.8, .25 + L.t * .16); if (!calm && L.t > 1.5 && !L.heard) { L.heard = 1; hear('creak'); } }      // he leans, and it slips
    else if (L.i === 1) { t = calm ? s.calm[0] : .38 + .07 * Math.sin(L.t * 2); low = .12; }      // they stop for a bite
    else if (L.i === 3) {      // they stop to listen to the keys
      t = calm ? s.calm[0] : .38 + .05 * Math.sin(L.t * 1.6); low = .12; const n = calm ? TYPED.length : Math.max(0, Math.min(TYPED.length, (L.t % 4.2 - .5) / .13 | 0)); if (typed.textContent.length !== n) { typed.textContent = TYPED.slice(0, n); if (n && L.t < 4.2) tone(1500 + 90 * (n % 4), .03, 'square', .025); }
    } else { t = calm ? s.calm[Math.min(s.calm.length - 1, L.t / STILL | 0)] : Math.min(L.t + .4, s.secs); if (calm) low = .3; else while (s.hear[L.heard]?.[0] <= t) hear(s.hear[L.heard++][1]); }      // the reach itself
    L.low += (low - L.low) * Math.min(1, dt * 5); film.draw(0, t, calm, L.low, L.i === 1);
  };
  next.addEventListener('click', () => { if (!show) return; tone(520, .07, 'triangle', .1, 0, 700); if (show.i < OPENING.length - 1) turn(show.i + 1); else ended(); }); away.addEventListener('click', () => ended());
  addEventListener('keydown', e => { if (e.key === 'Escape' && show && !busy()) { e.preventDefault(); e.stopImmediatePropagation(); ended(); } }, true);

  const go = () => { if (start()) return; if (!calm) { button.classList.remove('no'); void button.offsetWidth; button.classList.add('no'); } };
  button.addEventListener('click', go); skip.addEventListener('click', () => { if (live && live.t > .45) finale(); });
  tv.addEventListener('pointerdown', e => e.stopPropagation()); tv.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); }, { passive: false });
  addEventListener('keydown', e => { if (e.key === 'Escape' && live && !el.hidden && !busy()) { e.preventDefault(); e.stopImmediatePropagation(); finale(); } }, true);

  return {
    get live() { return !!live; }, start, opening, why: () => why(state()),
    tick(dt) {      // once per frame, in every mode
      const S = state(), R = S.reach; if (show) { if (show.S !== S || S.mode !== 'intro') ended(true); else if (!busy()) play(dt); }
      if (live && (live.S !== S || S.mode !== 'play')) close(true);
      if (R.on && !live) settle(S);
      if (!busy()) { if (R.rest > 0 && !R.on && ['play', 'run'].includes(S.mode)) R.rest = Math.max(0, R.rest - dt); if (live) step(dt); }
      // the button
      const wait = Math.ceil(R.rest), full = S.treats > 2 && !live && !show && !S.relaxed, key = [S.mode, full, R.on, wait, S.treats, S.door < 40].join(); if (key === label) return; label = key;
      button.disabled = S.mode !== 'play'; button.setAttribute('aria-disabled', full || R.on || !!live || wait > 0); button.textContent = R.on ? 'Reaching...' : full ? 'Crackers full' : wait ? `Next box in ${wait}` : 'Reach for crackers';
      button.classList.toggle('full', full && !R.on); button.style.setProperty('--full', `${wait ? 100 - Math.min(1, wait / (R.full || 40)) * 100 : 100}%`); button.classList.toggle('urge', !R.on && !live && !wait && !S.relaxed && S.mode === 'play' && !S.treats && S.door < 40);
    },
  };
};
