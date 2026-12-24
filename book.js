// The intro as an illustrated picture book: one full-bleed SVG spread per beat.
// Each spread has draw() (the still drawing), tick(P, t) (where everything is t seconds in, P = the parts
// named with data-k) and still (the moment to show when the viewer prefers less motion).
// The key action stays inside x 95 to 225 and y 28 to 135, which is all a phone can see above the caption.
(() => {
  let clips = 0;                                     // clip paths need ids that are unique on the page

  // ---------- timing and small maths
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const seg = (t, a, b) => clamp((t - a) / (b - a));  // 0 before a, 1 after b
  const soft = p => p * p * (3 - 2 * p);
  const out = p => 1 - (1 - p) ** 3;
  const into = p => p * p * p;
  const pop = p => p <= 0 ? 0 : 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2;   // overshoots, then settles
  const ring = (t, at, speed, fade) => t < at ? 0 : Math.exp(-(t - at) * fade) * Math.sin((t - at) * speed);   // a wobble that dies away
  const rnd = n => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
  const n2 = v => +v.toFixed(2);

  // ---------- moving the named parts
  const at = (x = 0, y = 0, r = 0, sx = 1, sy = sx) => `translate(${n2(x)} ${n2(y)}) rotate(${n2(r)}) scale(${+sx.toFixed(3)} ${+sy.toFixed(3)})`;
  const move = (el, ...a) => el.setAttribute('transform', at(...a));
  const see = (el, on) => { el.style.display = on ? '' : 'none'; };
  const fade = (el, o) => { el.setAttribute('opacity', n2(clamp(o))); };
  const limb = (el, sx, sy, ex, ey, hx, hy) => el.setAttribute('d', `M${n2(sx)} ${n2(sy)}Q${n2(ex)} ${n2(ey)} ${n2(hx)} ${n2(hy)}`);

  // ---------- colours and scenery
  const INK = '#2b1637', PAPER = '#fffaf0', SALAMI = '#d2596a', SHIRT = '#1d9a8f';
  const HUES = ['#e8382f', '#ff8a1f', '#ffce1f', '#37a84a', '#2386e0', '#7b46c9'];
  const bg = c => `<rect x="-80" y="-60" width="480" height="320" fill="${c}"/>`;
  const clip = (d, inner) => `<clipPath id="bookclip${++clips}"><path d="${d}"/></clipPath><g clip-path="url(#bookclip${clips})">${inner}</g>`;
  const cloud = (x, y, s, k = '') => `<g transform="translate(${x} ${y}) scale(${s})"><path ${k && `data-k="${k}"`} d="M-16 4q-6-1-5-6 1-5 7-4 2-8 10-7 6 1 7 6 9-3 10 5 0 6-6 6z" fill="#fff"/></g>`;
  const burst = (n, r1, r2, seed = 1) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n, r = i % 2 ? r1 : r2 * (.78 + .4 * rnd(i + seed)); return `${n2(Math.cos(a) * r)} ${n2(Math.sin(a) * r)}`; }).join('L') + 'z';
  const rays = (n, r, c) => `<path fill="${c}" d="${Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n, w = Math.PI / n / 2; return `M0 0L${n2(Math.cos(a - w) * r)} ${n2(Math.sin(a - w) * r)}L${n2(Math.cos(a + w) * r)} ${n2(Math.sin(a + w) * r)}z`; }).join('')}"/>`;
  const flecks = (n, x, y, w, h, c, seed) => `<path fill="${c}" d="${Array.from({ length: n }, (_, i) => `M${n2(x + rnd(i * 3 + seed) * w)} ${n2(y + rnd(i * 3 + seed + 1) * h)}h${n2(.8 + rnd(i * 3 + seed + 2) * 1.6)}v.9h-1.400z`).join('')}"/>`;
  const spark = k => `<path data-k="${k}" d="M0-6q.8 5.200 6 6-5.200.8-6 6-.8-5.200-6-6 5.200-.8 6-6z" fill="#fff"/>`;
  // The staff room window has a pointed arch, so Billybob's portrait can look like a certain famous farm painting
  const arch = (x0, x1, top, spring, base) => `M${x0} ${base}V${spring}Q${x0 + 3} ${top + 18} ${(x0 + x1) / 2} ${top}Q${x1 - 3} ${top + 18} ${x1} ${spring}V${base}z`;
  const outdoors = (x0, x1, base, far = '#9bd4f2') => `<rect x="${x0 - 9}" y="-60" width="${x1 - x0 + 18}" height="${base + 70}" fill="#7cc6ee"/><circle cx="${x0 + 18}" cy="40" r="46" fill="${far}"/>
    <path d="M${x0 - 9} ${base - 22}q${(x1 - x0) * .3}-16 ${(x1 - x0) * .6}-5t${(x1 - x0) * .6}-3V${base + 9}H${x0 - 9}z" fill="#6cbf5a"/><path d="M${x0 - 9} ${base - 9}q${(x1 - x0) * .4}-9 ${(x1 - x0) * .7}-3t${(x1 - x0) * .5} 0V${base + 9}H${x0 - 9}z" fill="#f0cb85"/>`;
  const archWindow = (x0, x1, top, spring, base, inner = '') => `<path d="${arch(x0 - 5, x1 + 5, top - 7, spring, base + 1)}" fill="${PAPER}"/><path d="M${x1} ${base}V${spring}Q${x1 - 3} ${top + 18} ${(x0 + x1) / 2} ${top}V${top - 7}Q${x1 + 2} ${top + 11} ${x1 + 5} ${spring}V${base + 1}z" fill="#e8d9bd"/>${clip(arch(x0, x1, top, spring, base), outdoors(x0, x1, base) + inner)}`;
  const sill = (x0, x1, y) => `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="6" rx="2" fill="${PAPER}"/><rect x="${x0 + 3}" y="${y + 6}" width="${x1 - x0 - 6}" height="3" fill="#0002"/>`;
  const table = y => `<rect x="-80" y="${y}" width="480" height="140" fill="#a4633b"/><rect x="-80" y="${y}" width="480" height="9" fill="#d2935e"/><rect x="-80" y="${y}" width="480" height="2" fill="#e8b17c"/><path d="M-80 ${y + 26}h480M-80 ${y + 46}h480" stroke="#8f5432" stroke-width="1.500"/>`;

  // ---------- the cast: heads in the same 100 x 100 box as ART.busts, with faces that can act
  const CAST = {
    me: { eyes: [[40, 47], [60, 47]], r: 5.4, lid: '#e39c6c', brow: [39, 'M-6 1q6-4 12 0', '#4c2c18', 3], mouth: [50, 66.5, '#5f1722'] },
    salami: { eyes: [[37, 43], [59, 43]], r: 7, lid: '#b94257', brow: [31.5, 'M-9 0h18', '#5d1420', 4.2], mouth: [48, 61, '#5d1420'] },
    al: { eyes: [[41, 45], [59, 45]], r: 4.8, lid: '#b97f4e', brow: [37.6, 'M-6 1q6-4.500 12 0', '#1b1621', 3.4], mouth: [50, 65, '#5d2a22'] },
  };
  // An expression. Pupils px py, how far they cross cx, their size ps (ps2 = right eye), lids (lid2 = right eye), lower lids, lid tilt lt,
  // brows up bu and brow tilt bt (positive is cross), mouth half-width w, curve c (positive smiles), opening o,
  // skew sk, roundness rd, teeth th.
  const FACE = { px: 0, py: .4, cx: 0, ps: 1, ps2: null, lid: 0, lid2: null, low: 0, lt: 0, bu: 0, bt: 0, w: 10, c: 5, o: 0, sk: 0, rd: .55, th: 0, my: 0 };
  const face = e => ({ ...FACE, ...e });
  const mix = (a, b, p) => { const m = {}; for (const k in FACE) m[k] = a[k] === null && b[k] === null ? null : lerp(a[k] ?? a[k.slice(0, -1)], b[k] ?? b[k.slice(0, -1)], p); return m; };
  const eyesOf = (n, who) => { const c = CAST[who]; return c.eyes.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${c.r}" fill="#fff"/><g data-k="${n}p${i}"><circle r="${c.r * .52}" fill="${INK}"/></g><g data-k="${n}l${i}"><path data-k="${n}u${i}" fill="${c.lid}"/><path data-k="${n}c${i}" fill="none" stroke="${INK}" stroke-width="1"/></g><path data-k="${n}d${i}" transform="translate(${x} ${y}) rotate(180)" fill="${c.lid}"/>`).join(''); };
  const browsOf = (n, who) => { const [, d, c, w] = CAST[who].brow; return [0, 1].map(i => `<path data-k="${n}b${i}" d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`).join(''); };
  const mouthOf = (n, who) => `<path data-k="${n}m" fill="${CAST[who].mouth[2]}" stroke="${CAST[who].mouth[2]}" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/><path data-k="${n}t" fill="#fff"/>${who === 'me' ? `<rect data-k="${n}tooth" x="-3.200" width="6" height="4.600" rx=".6" fill="#fff"/>` : ''}`;
  const lidPath = (r, a) => { if (a <= .01) return ['', '']; const y = -r + 2 * r * Math.min(a, .985), h = Math.sqrt(r * r - y * y); return [`M${n2(-h)} ${n2(y)}A${r} ${r} 0 ${a > .5 ? 1 : 0} 1 ${n2(h)} ${n2(y)}z`, `M${n2(-h)} ${n2(y)}H${n2(h)}`]; };
  const act = (P, n, who, e) => {
    const c = CAST[who];
    c.eyes.forEach(([x, y], i) => {
      const s = i ? -1 : 1, [d, line] = lidPath(c.r + .35, i ? e.lid2 ?? e.lid : e.lid), size = i ? e.ps2 ?? e.ps : e.ps;
      const px = e.px + e.cx * s, far = Math.min(1, c.r * (1 - .52 * size) / (Math.hypot(px, e.py) || 1));   // a pupil never leaves its eye
      move(P[`${n}p${i}`], x + px * far, y + e.py * far, 0, size); move(P[`${n}l${i}`], x, y, e.lt * s);
      P[`${n}u${i}`].setAttribute('d', d); P[`${n}c${i}`].setAttribute('d', line); P[`${n}d${i}`].setAttribute('d', lidPath(c.r + .35, e.low)[0]);
      move(P[`${n}b${i}`], x, c.brow[0] - e.bu, e.bt * s);
    });
    const x = c.mouth[0], y = c.mouth[1] + e.my, { w, c: k, o, sk, rd, th } = e, L = `${n2(x - w)} ${n2(y + sk)}`, R = `${n2(x + w)} ${n2(y - sk)}`;
    const line = (g, dir) => { const a = `${n2(x - w * rd)} ${n2(y + g)}`, b = `${n2(x + w * rd)} ${n2(y + g)}`; return dir > 0 ? `C${a} ${b} ${R}` : `C${b} ${a} ${L}`; };
    P[n + 'm'].setAttribute('d', `M${L}${line(k, 1)}${line(k + o, -1)}z`);
    P[n + 't'].setAttribute('d', th > .2 ? `M${L}${line(k, 1)}${line(k + th, -1)}z` : '');
    if (P[n + 'tooth']) move(P[n + 'tooth'], x, y + k * .75 - .6);
  };

  // Billybob: a sandbox attendant who dresses like a tech founder. The same drawing as ART.busts.me, with the
  // body carried on below the portrait and the face on the acting rig.
  const BEANIE = `<path d="M27 36q-3-14 6-23 9-9 22-7 15 1 18 13 2 8 0 17z" fill="#e8543c"/><path d="M58 6q13 2 15 13 2 8 0 17H62q4-18-4-30z" fill="#c9402a"/><path d="M36 30q-2-10 5-19M46 29q-1-12 3-21M57 29q1-11-2-20M66 30q1-8-3-15" stroke="#c23c27" stroke-width="1.600" fill="none" stroke-linecap="round"/>
    <path d="M25.500 32q24.500-8 49 0 2 6 .5 11-25-7-50 0-1.500-5 .5-11z" fill="#f0694f"/><path d="M66 29.700q6 1 8.500 2.300 2 6 .5 11-4-1.200-9-2z" fill="#d24a33"/><path d="M31 31v10M37 29.600v10M63 29.600v10M69 31v10" stroke="#c9402a" stroke-width="1.300"/><rect x="43" y="30" width="14" height="8.500" rx="1.500" fill="${INK}"/><path d="M46 32.300l2.400 2-2.400 2M50.500 36.400h3.600" stroke="#7ee08f" stroke-width="1.400" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const meBody = `<path d="M10 152v-52q2-24 30-27h20q28 3 30 27v52z" fill="#c9cdd9"/><path d="M70 75q18 5 20 25v52H78z" fill="#a9aebd"/><path d="M22 152v-52q-1-18 14-26h28q15 8 14 26v52z" fill="#24406e"/><path d="M64 74q15 8 14 26v52H66v-52q4-14-2-26z" fill="#1a2f55"/>
    <path d="M22.500 88q12 4 26 1M51.500 89q14 3 26-1M22 105q13 4 26.500 1M51.500 106q14 3 26.500-1M22 122q13 4 26.500 1M51.500 123q14 3 26.500-1" stroke="#16284a" stroke-width="1.800" fill="none"/><path d="M50 82v70" stroke="#dfe2ea" stroke-width="1.800"/>
    <path d="M31 77q19 17 38 0l3 5q-22 19-44 0z" fill="#dfe2ea"/><path d="M39 82l6 14M61 82l-6 14" stroke="#e8382f" stroke-width="2.600"/><rect x="42" y="94" width="16" height="20" rx="2" fill="${PAPER}"/><rect x="44.500" y="97" width="6" height="8" rx="1" fill="#7cc6ee"/><circle cx="47.500" cy="102" r="2.200" fill="#f2b284"/><path d="M45.300 101q0-2.600 2.200-2.600t2.200 2.600z" fill="#e8543c"/><path d="M52.500 99h3.500M52.500 102h2.500M45 108.500h10M45 111h7" stroke="${INK}" stroke-width="1.200"/>
    <g fill="#e3b768"><circle cx="27" cy="92" r="1.500"/><circle cx="73" cy="94" r="1.500"/><circle cx="69" cy="88" r="1.100"/><circle cx="33" cy="100" r="1.200"/><circle cx="64" cy="112" r="1.400"/><circle cx="28" cy="113" r="1.200"/></g>`;
  const meHead = (n, onHat = '') => `<path d="M43 68h14v9q-7 6-14 0z" fill="#d98f63"/><g data-k="${n}">
    <path d="M28 47q-1-22 22-22t22 22q0 26-22 28-22-2-22-28z" fill="#f2b284"/><path d="M60 27q12 5 12 20 0 24-20 28 14-9 14-26 0-14-6-22z" fill="#e09a69"/><ellipse cx="27" cy="51" rx="5" ry="7" fill="#e8a272"/><ellipse cx="73" cy="51" rx="5" ry="7" fill="#d98f63"/>
    <path d="M27.500 41q3-1 4.500 1l1 11q5 4 8 5 9-2.500 18 0 3-1 8-5l1-11q1.500-2 4.500-1 2.500 20-3 32-7 12-19 12.500T31 73q-6-12-3.500-32z" fill="#6b4226"/><path d="M72.500 41q2.500 20-3 32-7 12-19 12.500 13-9 15-26 .5-3 1.500-6.500l1-11q1.500-2 4.500-1z" fill="#4c2c18"/><path d="M34 64q1 9 6 14M42 74q1 5 4 8M58 74q-1 5-4 8M65 64q-1 8-5 13" stroke="#3b2010" stroke-width="1.500" fill="none" stroke-linecap="round"/><g fill="#f9e7bd"><circle cx="35" cy="70" r="1.100"/><circle cx="45" cy="80" r="1.200"/><circle cx="56" cy="78" r="1"/><circle cx="63" cy="71" r="1.200"/><circle cx="38" cy="76" r=".9"/><circle cx="51" cy="82.500" r=".9"/></g>
    ${eyesOf(n, 'me')}${browsOf(n, 'me')}${mouthOf(n, 'me')}
    <path d="M50 58.500q-7-3.500-12 1.500-3 3-6 1 2 5.500 8.500 4.500 6-1 9.500-3.500 3.500 2.500 9.500 3.500 6.500 1 8.500-4.500-3 2-6-1-5-5-12-1.500z" fill="#80532f"/><ellipse cx="50" cy="55" rx="7" ry="5.600" fill="#ec7a5c"/><ellipse cx="48" cy="53" rx="2.400" ry="1.500" fill="#f9b79e"/>
    <g fill="none" stroke="#1f4f96" stroke-width="2.600" stroke-linejoin="round"><path d="M32 41.500h15.500l-1 11.500q-6.500 2.600-13.500 0zM52.500 41.500H68l-1 11.500q-7 2.600-13.500 0z"/><path d="M47.500 44q2.500-1.800 5 0M32 44l-4.500-1M68 44l4.500-1"/></g>
    <g data-k="${n}hat">${BEANIE}${onHat}</g><path d="M24.500 52.500q3-2 4.500 1l-1 4q-.3 5-2 5t-1.500-4z" fill="#fff"/></g>`;
  const skinHand = `<path d="M-7-6q7-4 14 0 2 6 0 11-7 4-14 0-2-5 0-11z" fill="#f2b284"/><path d="M-6-2.200h12M-6 1.600h12" stroke="#d98f63" stroke-width="1.300" stroke-linecap="round"/>`;

  // Josh Salami
  const FAT = [[30, 28, 4, 2.6, -30], [48, 20, 3.4, 2.2, 0], [66, 29, 4.2, 2.5, 35], [23, 44, 2.4, 3.6, 0], [73, 50, 2.5, 3.8, 0], [28, 62, 3.6, 2.4, 35], [66, 66, 3.8, 2.4, -30], [58, 17.5, 1.6, 1.2, 0], [39, 24, 1.6, 1.2, 0]];
  const joshBody = `<path d="M10 100q3-24 38-24t38 24v50H10z" fill="${SHIRT}"/><path d="M62 77q22 4 24 23v50H73V96q0-12-11-19z" fill="#177d74"/><path d="M40 74l8 10 8-10z" fill="#c43a4b"/><path d="M34 77l14 12 14-12 5 6-13 13-6-6-6 6-13-13z" fill="#23b3a6"/>
    <g fill="#ffce1f"><path d="M20 95q5-6 9 0-5 5-9 0zM64 101q5-6 9 0-5 5-9 0zM36 110q5-6 9 0-5 5-9 0z"/></g><g fill="#ff7e5f"><circle cx="30" cy="103" r="2.600"/><circle cx="57" cy="106" r="2.600"/><circle cx="76" cy="92" r="2.600"/><circle cx="18" cy="110" r="2.600"/></g>`;
  const CRACK = 'M61 41l6.500 2.800M61 41l2 9.600M61 41l-6.900 9M61 41l-10.400.8M61 41l-6-5.500M61 41l1.500-6.200M61 41l5.700-2.300M56.800 37.600l5-.2 2.600 2.300-.2 2.700-2.300 3-4-.4-1.500-3.500z';
  const joshHead = (n, { crack = false, onTop = '' } = {}) => `<g data-k="${n}"><circle data-k="${n}rim" cx="48" cy="46" r="34" fill="#8a2433"/><circle cx="48" cy="46" r="31" fill="${SALAMI}"/><path d="M62 18a31 31 0 0 1-22 58 34 34 0 0 0 22-58z" fill="#bf4557"/>
    <g fill="#f8dcd3">${FAT.map(([x, y, a, b, r]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" transform="rotate(${r} ${x} ${y})"/>`).join('')}</g>
    ${eyesOf(n, 'salami')}<g data-k="${n}specs"><g fill="none" stroke="${INK}" stroke-width="2.600"><circle cx="37" cy="43" r="9.400"/><circle cx="59" cy="43" r="9.400"/><path d="M46.400 42q1.600-1.600 3.200 0"/></g>
    <path d="M31.500 39.500q1.500-3.500 5-4.500" stroke="#fff" stroke-width="1.300" fill="none" stroke-linecap="round" opacity=".75"/><g data-k="${n}crack" ${crack ? '' : 'style="display:none"'}><path d="M61 41l-6.900 9 8.900.6zM61 41l1.500-6.200 4.200 3.900zM61 41l-10.400.8 4.400-6.300z" fill="#cfe6fb" opacity=".8"/><path d="${CRACK}" stroke="#fff" stroke-width="2" fill="none"/><path d="${CRACK}" stroke="${INK}" stroke-width=".95" fill="none" stroke-linejoin="round"/></g></g>
    ${browsOf(n, 'salami')}${mouthOf(n, 'salami')}${onTop}</g>`;
  const meatHand = `<rect x="-8" y="-8" width="16" height="15" rx="6.500" fill="${SALAMI}"/><path d="M-5-2h11M-5 2h10" stroke="#a83448" stroke-width="1.400" stroke-linecap="round"/>`;
  const openHand = c => `<g stroke="${c}" stroke-width="4.200" stroke-linecap="round"><path d="M-4-2l-3-9M-1-3v-10M3-2l3-9M5 2l6-4"/></g><ellipse rx="6.500" ry="6" fill="${c}"/>`;

  // Unc Al. The beard is its own part, because somebody is going to pull it.
  const alHead = n => `<g data-k="${n}"><path d="M42 64h16v12q-8 7-16 0z" fill="#a96f42"/><ellipse cx="27.500" cy="48" rx="4.500" ry="6.500" fill="#b97f4e"/><ellipse cx="72.500" cy="48" rx="4.500" ry="6.500" fill="#a96f42"/>
    <path d="M29 42q0-18 21-18t21 18v10q0 20-21 22-21-2-21-22z" fill="#d29a68"/><path d="M62 27q9 5 9 15v10q0 18-17 21.500 11-8 11-24 0-14-3-22.500z" fill="#b97f4e"/><path d="M28 38q0-15 22-15t22 15q-9-6.500-22-6.500T28 38zM28 36q2-5 5-6v17q-4 1-5 6zM72 36q-2-5-5-6v17q4 1 5 6z" fill="#26202c"/>
    <path data-k="${n}beard" fill="#2a2431"/><path data-k="${n}shade" fill="#18141d"/><path data-k="${n}hairs" stroke="#453c51" stroke-width="1.500" fill="none" stroke-linecap="round"/>
    ${mouthOf(n, 'al')}<path data-k="${n}tache" d="M50 58q-6-4.500-11 .5-3 3-6 1.500 2 5 8 4 6-1.500 9-4 3 2.500 9 4 6 1 8-4-3 1.500-6-1.500-5-5-11-.5z" fill="#3d3547"/><path d="M46 52q4-10 4-10t4 10q-1 4-4 4t-4-4z" fill="#b97f4e"/>
    ${eyesOf(n, 'al')}${browsOf(n, 'al')}<g data-k="${n}specs" fill="none" stroke="#ffce1f" stroke-width="2"><circle cx="41" cy="45.500" r="7.600"/><circle cx="59" cy="45.500" r="7.600"/><path d="M48.600 44.500q1.400-1.400 2.800 0M33.400 44.500l-4.400-1M66.600 44.500l4.400-1"/></g>
    <g data-k="${n}hat"><path d="M18 32q32-11 64 0-5 5-32 3.500T18 32z" fill="#3b2a4a"/><path d="M29 30q-1-20 10-21 11 4 22 0 11 1 10 21-21-7-42 0z" fill="#54406a"/><path d="M61 9q11 1 10 21-4-1.300-8.500-2.200 1.500-12-1.500-18.800z" fill="#463459"/><path d="M29 30l.3-6q20.700-6.500 41.400 0l.3 6q-21-7-42 0z" fill="#ffce1f"/><path d="M66 24q7-8 5-15 5 7 0 15z" fill="#e8382f"/></g></g>`;
  const beard = (P, n, x = 50, y = 85.5) => {           // x, y is the tip
    const k = (x - 50) / 2;
    P[n + 'beard'].setAttribute('d', `M28 50q4 1 6 7 6-3.500 16-3.500T66 57q2-6 6-7C${n2(75 + k * .3)} 66 ${n2(70 + k)} 76 ${n2(x + 8)} ${n2(y - 1.5)}Q${n2(x)} ${n2(y + 2)} ${n2(x - 7)} ${n2(y - 1)}C${n2(34 + k * .6)} ${n2(80 + Math.abs(k) * .5)} 23 70 28 50z`);
    P[n + 'shade'].setAttribute('d', `M72 50C${n2(75 + k * .3)} 66 ${n2(70 + k)} 76 ${n2(x + 8)} ${n2(y - 1.5)}Q${n2(x + 2)} ${n2(y + 1)} ${n2(x - 2)} ${n2(y)}Q${n2(62 + k * .6)} 77 66 57q2-6 6-7z`);
    P[n + 'hairs'].setAttribute('d', `M35 65Q${n2(37 + k * .3)} 74 ${n2(41 + k)} 79M43 73Q${n2(44 + k * .5)} 80 ${n2(47 + k * 1.4)} ${n2(y - 2)}M57 73Q${n2(56 + k * .6)} 80 ${n2(54 + k * 1.6)} ${n2(y - 2)}`);
  };

  // The toddlers all wear raptor onesies, each child the same one everywhere: skin, hair, suit, dark stripes, crest. Only Marr is a T. rex, and only Marr is green
  const SUITS = {
    orange: ['#f2b284', '#e07b2a', '#ff8a1f', '#d9620b', '#e8382f'], teal: ['#a9694a', INK, '#22b8b0', '#138a86', '#ffce1f'], purple: ['#f6cba6', '#b9822c', '#a878ea', '#7b46c9', '#ff7eb0'],
    blue: ['#7d4a30', INK, '#3f9df0', '#1f6fc4', '#ffce1f'], pink: ['#f2b284', '#5b3a1e', '#ff7eb0', '#d9568c', '#ffce1f'],
  };
  const CLAW = '#fff3dc', both = f => f(-1) + f(1);
  const CREST = 'M-3-20.500q-7-5-6-12 5 2 7 7 0-7 3-10 3 4 2.500 10 3-5 7.500-6 0 7-6 11z', HOOD = 'M-15.500-1.500q-1-19 15.500-20 16.500 1 15.500 20 0 12.500-15.500 13-15.500-.5-15.500-13z';
  // What shows of the child's hair, under the top teeth: a fringe, a side parting, or one curl
  const totHair = [
    c => `<path d="M-9.800-3.500q2-7 9.800-7t9.800 7q-5-3.500-8.300-3.200-2 2.700-5 .4-3 .4-6.300 2.800z" fill="${c}"/>`,
    c => `<path d="M-10.300-1q.3-9.500 10.300-9.500t10.300 9.500q-3.300-5.400-9.300-6.600-1.600 0-2.200-1.300-1.600 3.600-9.100 7.900z" fill="${c}"/>`,
    c => `<path d="M-3.500-10.500q-1 5.500 3 6.300 4 .2 3.500-3.200-1.300 1.500-2.700.8-1.500-1.200.3-3.900z" fill="${c}"/>`,
  ];
  const totBody = (skin, hair, suit, deep) => `<path d="M-12.500 120V38Q-13 6 0 6t12.500 32v82z" fill="${suit}"/><path d="M-6.500 120V38q-.5-26 6.500-26t6.500 26v82z" fill="#fff0cf"/><path d="M-4.500 18.500h9M-5.500 23h11M-6 27.500h12M-6 32h12" stroke="${deep}" stroke-width=".9" opacity=".45"/><path d="M-11 19l4 1.200M-11.500 25l4 1M11 19l-4 1.200M11.500 25l-4 1" stroke="${deep}" stroke-width="1.800" stroke-linecap="round"/>`;
  // A toddler in a raptor hood, the face centred on (0, 0). mood: 'awake', 'sleep' (crest flopped, no body) or 'glee'
  const tot = (n, who, style, mood = 'awake') => {
    const [skin, hair, suit, deep, crest] = SUITS[who];
    return `<g data-k="${n}">${mood === 'sleep' ? `<g data-k="${n}crest"><path d="M0-26q-13-5-19.500 13.500 6-5.500 14-7.500zM2-25.500q-7-12-19.500-3 8 .5 13.500 7zM-1-26q14-7 21 9.500-7-4.500-15-4.500z" fill="${crest}"/></g>` : totBody(...SUITS[who]) + `<path d="${CREST}" fill="${crest}"/>`}
    <path d="${HOOD}" fill="${suit}"/><path d="M9-18.500q8 5 6.500 17 0 12.500-15.500 13 11-4 11.500-15T9-18.500z" fill="${deep}"/><path d="M-15-7.500l4 1.200M-15.300-2.500l3.600.6M-14.500 3l3.300-.6" stroke="${deep}" stroke-width="1.700" stroke-linecap="round"/>
    <ellipse cy="-.4" rx="11.300" ry="10.900" fill="#5d1420"/><ellipse rx="10.400" ry="10.200" fill="${skin}"/>${totHair[style](hair)}
    ${mood === 'sleep' ? `<path d="M-7.500-1.200q2.800 3 5.600 0M1.900-1.200q2.800 3 5.600 0" stroke="${INK}" stroke-width="1.500" fill="none" stroke-linecap="round"/><ellipse data-k="${n}o" cy="4.600" rx="1.700" ry="2" fill="#7c2430"/>`
    : `<circle cx="-4.400" cy="-2.300" r="3.600" fill="#fff"/><circle cx="4.400" cy="-2.300" r="3.600" fill="#fff"/><g data-k="${n}look"><circle cx="-4.400" cy="-1.900" r="1.950" fill="${INK}"/><circle cx="4.400" cy="-1.900" r="1.950" fill="${INK}"/><circle cx="-5" cy="-2.700" r=".7" fill="#fff"/><circle cx="3.800" cy="-2.700" r=".7" fill="#fff"/></g><g data-k="${n}blink" style="display:none"><circle cx="-4.400" cy="-2.300" r="3.800" fill="${skin}"/><circle cx="4.400" cy="-2.300" r="3.800" fill="${skin}"/><path d="M-7.600-1.800q3.200 2.500 6.400 0M1.200-1.800q3.200 2.500 6.400 0" stroke="${INK}" stroke-width="1.400" fill="none" stroke-linecap="round"/></g>
      ${mood === 'glee' ? '<path d="M-5.200 2.600q5.200 7.400 10.400 0z" fill="#7c2430"/><path d="M-2.400 2.700h2.300v1.900h-2.300z" fill="#fff"/>' : '<path d="M-3.300 3.400q3.300 2.900 6.600 0" stroke="#7c2430" stroke-width="1.600" fill="none" stroke-linecap="round"/>'}`}
    <circle cx="-7.700" cy="2.700" r="1.900" fill="#f28a7a" opacity=".65"/><circle cx="7.700" cy="2.700" r="1.900" fill="#f28a7a" opacity=".65"/>
    <path d="M-10.500 8q10.500 6 21 0l-1 3.500q-9.500 4-19 0z" fill="${suit}"/><path d="M-9 8.500l1.500-3.200 1.900 4.100zM-4 9.900l1.300-2.600 1.700 2.900zM1.400 10.200l1.700-2.800 1.200 2.500zM5.800 9.400l1.800-4 1.400 3.100z" fill="#fff"/>
    <path d="M-12.500-7.500q-1-8 4.500-11.500 4-7.500 8-7.500t8 7.500q5.500 3.500 4.500 11.500-12.500-5.500-25 0z" fill="${suit}"/><path d="M4-24.700q2.200 1.700 4 5.700 5.500 3.500 4.500 11.500l-4.700-1.500Q9-17.500 4-24.700z" fill="${deep}"/><path d="M-3.500-23h7M-4.500-20h9" stroke="${deep}" stroke-width="1.300" stroke-linecap="round" opacity=".7"/>
    <path d="M-11.500-7.900l1.300 4 2.200-4.800zM-6.800-9.100l1.400 3.500 1.800-4zM-1.600-9.900L0-6.500l1.600-3.400zM3.600-9.600l1.800 4 1.400-3.500zM8-8.700l2.200 4.800 1.300-4z" fill="#fff"/><ellipse cx="-2.200" cy="-13.100" rx="1" ry=".7" fill="${INK}"/><ellipse cx="2.200" cy="-13.100" rx="1" ry=".7" fill="${INK}"/>
    ${both(s => `<g transform="scale(${s} 1)"><circle cx="8" cy="-17.500" r="3.300" fill="#ffce1f"/><ellipse cx="7.800" cy="-17.300" rx=".9" ry="2.300" fill="${INK}"/><path d="M4.300-19.700q3.500-2.600 7.700-.4" stroke="${deep}" stroke-width="2.200" stroke-linecap="round" fill="none"/></g>`)}</g>`;
  };
  // Just the outline of a hood and crest, for children too far back or too dim to see properly
  const ghost = (x, y, s, r = 0) => `<path d="${CREST}${HOOD}M-8-18q4-8.500 8-8.500t8 8.500z" transform="${at(x, y, r, s)}"/>`;

  // Marr's hood, cut from ART.marr so it always matches, in three parts that can chomp: back and face, lower jaw, upper jaw
  const marrHood = (ART, n, asleep) => {
    const all = (ART.marr.split('<g class="head">')[1] || '').replace(/<\/g>\s*<\/svg>\s*$/, ''), cut = all.split(/(?=<path d="M38 142|<path d="M22 84)/), [face, jaw, top] = cut.length === 3 ? cut : [all, '', ''];
    const nap = `<g fill="#f6cba6"><ellipse cx="123" cy="118" rx="42" ry="30"/><ellipse cx="123" cy="147" rx="28" ry="14"/></g><g fill="#ec7a6a" opacity=".6"><circle cx="86" cy="136" r="8"/><circle cx="160" cy="136" r="8"/></g><path d="M88 118q13 13 27 0M131 118q13 13 27 0" stroke="${INK}" stroke-width="6.500" stroke-linecap="round" fill="none"/><path d="M119 129q4.500 4 9 0" stroke="#d98f63" stroke-width="3.500" stroke-linecap="round" fill="none"/>`;
    return `<g data-k="${n}">${face}${asleep ? nap : ''}<g data-k="${n}jaw">${jaw}</g><g data-k="${n}top">${top}</g></g>`;
  };

  // ---------- props
  const holes = '<circle cx="-3" cy="-2.500" r="1.500"/><circle cx="3" cy="1.500" r="1.900"/><circle cx="-2.500" cy="3.500" r="1"/>';
  const BIT = {                                          // loose food, centred on (0, 0)
    crumb: '<path d="M-1.800-1.200l2-.9 1.700 1.300-.5 2-2.300.5z" fill="#dba04f"/>',
    lump: '<path d="M-3-2l3.500-1.500 3 2.300-.8 3-4 1z" fill="#dba04f"/><path d="M3.500-1.200l-.8 3-4 1 .6-1.800z" fill="#b9772f"/>',
    shard: '<path d="M-7 4.500l3-9 9.500 2-1.500 6-4-.6-2 2.500z" fill="#dba04f"/><path d="M-7 4.500l5 .9 2-2.500 4 .6.4-1.700-5-.3-2 1.800z" fill="#b9772f"/><circle cx="-1" cy="-1" r=".8" fill="#a5682a"/><circle cx="2.500" cy=".2" r=".8" fill="#a5682a"/>',
    cheese: `<path d="M-6.500-6.500l13 .8-.8 12.500-12.500-.6z" fill="#ffce1f"/><path d="M6.500-5.700l-.8 12.500-3-.1.900-12.600z" fill="#f0ae12"/><g fill="#e09c00">${holes}</g>`,
    salami: '<circle r="7" fill="#8a2433"/><circle r="5.900" fill="#d2596a"/><g fill="#f8dcd3"><circle cx="-2" cy="-2.500" r="1.200"/><circle cx="2.600" cy="-.5" r="1.100"/><circle cx="-1.200" cy="2.500" r="1.200"/><circle cx="3" cy="3" r=".7"/></g>',
    leaf: '<path d="M-8 1q1-4 4-3 1-4 5-2 4-2 5 1 3 1 1 4-3 4-6 1-3 3-5 0-3 2-4-1z" fill="#6cbf5a"/><path d="M-6 1q6-2 11 0" stroke="#4a9a42" stroke-width=".9" fill="none"/>',
  };
  const bit = (kind, x, y, r = 0, s = 1) => `<g transform="${at(x, y, r, s)}">${BIT[kind]}</g>`;
  // The flag stands on (0, 0)
  const flag = '<rect x="-.7" y="-21" width="1.500" height="21" rx=".6" fill="#e8c48e"/><path d="M.8-21q5-2 9 0t7-.5l-3 5.300 3 5q-4 1-8-.4t-8 .8z" fill="#e8382f"/><path d="M9-21q4 2 7.800-.5l-3 5.300 3 5q-4 1-7.800-.3z" fill="#c42a26"/><circle cx="6" cy="-16.300" r="2.200" fill="#ffce1f"/>';
  // Seven layers, bottom to top, standing on (0, 0) and 36 tall
  const dots = (y, xs) => xs.map(x => `<circle cx="${x}" cy="${y}" r="1.100" fill="#f8dcd3"/>`).join('');
  const LAYERS = [
    '<rect x="-21" y="-6" width="42" height="6" rx="2" fill="#dba04f"/><path d="M-21-2.500h42v.5q0 2-2 2h-38q-2 0-2-2z" fill="#b9772f"/><path d="M-19-5h36" stroke="#f0c27c" stroke-width="1.100"/>',
    '<path d="M-22-10h44v3.500l-5 .3-3.500 4.200-4-4.300h-12l-5 5-5.500-5-9-.2z" fill="#ffce1f"/><path d="M12-10h10v3.500l-5 .3-3.500 4.200-1.500-1.700z" fill="#f0ae12"/><circle cx="-9" cy="-8" r="1" fill="#e09c00"/><circle cx="4" cy="-8.300" r=".9" fill="#e09c00"/>',
    `<rect x="-20" y="-15.500" width="40" height="5.700" rx="2.800" fill="#c43a4b"/><path d="M-20-12.500h40q0 2.700-2.800 2.700h-34.400q-2.800 0-2.800-2.700z" fill="#8a2433"/>${dots(-13.7, [-14, -5, 3, 12])}`,
    '<path d="M-23-16q2-4.500 5-3.500 2-2.500 6-1 4-2 7-.2 4-1.800 8 0 4-2 7 .2 5-1.500 6 1 5 .3 6 3.500-3 3.500-6 .8-4 3.500-7 .3-4 3-7 0-4 3-7 0-4 3-7-.2-4 3-6.500-.2-3 1.500-4.500-.7z" fill="#6cbf5a"/><path d="M10-20.700q4-2 7 .2 5-1.500 6 3.500-3 3.500-6 .8-4 3.500-7 .3z" fill="#4f9f45"/>',
    '<rect x="-18" y="-25.500" width="36" height="5.800" rx="2" fill="#dba04f"/><path d="M-18-22h36v.3q0 2-2 2h-32q-2 0-2-2z" fill="#b9772f"/><path d="M-16-24.500h30" stroke="#f0c27c" stroke-width="1.100"/>',
    '<path d="M-19-29.500h38v3.300l-6 .3-4 4-4-4h-9l-4 4.500-4-4.500-7-.2z" fill="#ff9d2e"/><path d="M9-29.500h10v3.300l-6 .3-4 4z" fill="#e8801a"/>',
    `<path d="M-16-31q0-5 16-5t16 5q0 2-2 2h-28q-2 0-2-2z" fill="${SALAMI}"/><path d="M-16-31q0 2 2 2h28q2 0 2-2 0-.8-.6-1.600-3 1.200-15.400 1.200t-15.400-1.200q-.6.800-.6 1.600z" fill="#8a2433"/>${dots(-34, [-8, -1, 7])}`,
  ];
  const tower = n => `<g data-k="${n}">${LAYERS.map((l, i) => `<g data-k="${n}${i}">${l}</g>`).join('')}</g>`;
  const stand = '<path d="M-7 0q5 3 5 8h4q0-5 5-8z" fill="#d8cdb8"/><ellipse cy="9" rx="13" ry="2.600" fill="#efe6d3"/><ellipse rx="29" ry="3.600" fill="#d8cdb8"/><ellipse cy="-1.200" rx="29" ry="3.200" fill="#fff"/>';
  // The toy spade points up from the grip at (0, 0)
  const spade = '<path d="M-6 9h12v3.500q0 2-2 2h-8q-2 0-2-2z" fill="#ffce1f"/><rect x="-2" y="-26" width="4.200" height="37" fill="#ffce1f"/><path d="M.6-26h1.600v37H.6z" fill="#e09c00"/><path d="M-11-51q11-5 22 0l-1 18q-1 8-10 8.500-9-.5-10-8.500z" fill="#e8382f"/><path d="M4-53.200q4 .5 7 2.200l-1 18q-1 8-10 8.500 7-6 4-28.700z" fill="#c42a26"/><path d="M-6.500-48q-.5 9 1 16" stroke="#ff8d7c" stroke-width="2.200" stroke-linecap="round" fill="none"/>';
  const HAT_MESS = `${bit('cheese', 32, 27, 14, 1.050)}<path d="M26.500 31l1.500 7q1.500 2 2.600 0l.6-3 1.800 1 1-4z" fill="#f0ae12"/>${bit('salami', 61, 13, 20, 1)}${bit('leaf', 66, 28, -10, .95)}${bit('lump', 44, 8.500, 20, 1.100)}${bit('lump', 73, 21, -10)}${bit('crumb', 49, 27, 0, 1.200)}${bit('crumb', 54, 7.500, 30, 1.200)}${bit('crumb', 39, 16, 80, 1.200)}${bit('crumb', 52, 20, 10)}`;

  const SPREADS = {};

  // ---------- 0. All is well
  const nap = (dino, n, x, y, who, style, blanket, trim, extra) => { const [, , suit, deep] = SUITS[who] || []; return `<g transform="${at(x, y)}"><path d="M-17 0h68v4q0 3-4 3h-60q-4 0-4-3z" fill="#2f66b0"/><ellipse cy="-4" rx="17" ry="8" fill="${PAPER}"/><path d="M4 3.600Q16 2 17-4q-6 5-19 5z" fill="#e3d8c6"/>
    ${dino ? `<path d="M44 0q9-2 11-13 7 5 4 11-3 5-15 5z" fill="#2f9440"/><path d="M53-9l6-1-3 5zM56-2l6 1-5 3z" fill="#ff8a1f"/>` : extra === 'tail' ? `<g data-k="${n}tail"><path d="M42 4q12 0 13-9 .5-6 6-8.500-1 5-.5 9Q59 7 42 7z" fill="${suit}"/><path d="M50 1.500l2.500 4M54-3.500l5 2.500M56.300-9l4 1" stroke="${deep}" stroke-width="2.200"/></g>` : ''}<g transform="translate(1 -14) rotate(-13)${dino ? '' : ' scale(.93)'}">${dino ? `<g transform="translate(-21 -20.600) scale(.175)">${dino}</g><ellipse data-k="${n}o" cx=".5" cy="5.400" rx="1.500" ry="2" fill="#7c2430"/>` : tot(n, who, style, 'sleep')}</g>
    <g data-k="${n}b"><path d="M9 1q-2-15 13-18 17-3 25 8 4 5 3 10z" fill="${blanket}"/><path d="M9 1q-2-15 13-18l5-.5q-13 5-11 18.500z" fill="${trim}"/><path d="M41-14q9 5 9 15h-8q2-8-1-15z" fill="#2b1637" opacity=".13"/></g>${dino ? '<path d="M11-7q8-3 10 3" stroke="#1f7031" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M11-7q8-3 10 3" stroke="#5fd077" stroke-width="3.400" stroke-linecap="round" fill="none"/><path d="M19-3l-.6 4 2.400-2.400zM22-2.600l1.400 3.600.8-3.400z" fill="#fff3dc"/>'
      : extra === 'arm' ? `<path d="M14-3q9-7 15-1" stroke="${deep}" stroke-width="7.600" stroke-linecap="round" fill="none"/><path d="M14-3q9-7 15-1" stroke="${suit}" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M19-8.300l1.400 4.600M23.500-8.600l.4 4.500" stroke="${deep}" stroke-width="1.700" stroke-linecap="round"/><path d="M28.500-6.500q5-.5 6.500 3-3.500-.6-6.200.6zM28.800-3q4.200.6 4.700 4.200-2.800-1.800-5.700-1.700zM26.500-1.200q2.700 2 1.600 5-1.600-2.500-4-3.600z" fill="${CLAW}"/>` : ''}</g>`; };
  const zed = k => `<path data-k="${k}" d="M-3-3.500h6l-6 7h6" stroke="#7b46c9" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
  const rainbowArc = (cx, cy, r) => `M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  const NAPPERS = [['n0', 106, 111, 'orange', 1, HUES[5], '#a985e0'], ['marr', 178, 111, '', 0, HUES[4], '#7fbff0'], ['n2', 34, 111, 'purple', 0, HUES[1], '#ffbb7a', 'tail'], ['n3', 250, 111, 'teal', 2, HUES[0], '#ff8d7c', 'tail'],
    ['n4', 68, 137, 'teal', 0, '#ff7eb0', '#ffb9d4'], ['n5', 139, 137, 'blue', 0, HUES[1], '#ffbb7a', 'tail'], ['n6', 211, 137, 'pink', 0, HUES[2], '#ffe07a', 'arm'], ['n7', 283, 137, 'blue', 0, HUES[1], '#ffbb7a'], ['n8', -4, 137, 'orange', 2, HUES[4], '#7fbff0', 'tail']];
  SPREADS.calm = {
    label: 'A sunny nap room. A rainbow stands outside the round window and every toddler is asleep in a raptor onesie, crests flopped on the pillows. Marr is asleep too, in the only T. rex onesie.', still: 2.2,
    draw: ART => {
      const pane = 'M100 88V62q0-38 60-38t60 38v26z';
      return `${bg('#fbe3ae')}<path d="M-80-60H400V88H-80z" fill="#fbe3ae"/><path d="${Array.from({ length: 13 }, (_, i) => `M${-60 + i * 36}-60h16V90h-16z`).join('')}" fill="#f8dba0"/>
      <rect x="-80" y="84" width="480" height="180" fill="#e2a167"/><rect x="-80" y="80" width="480" height="8" fill="${PAPER}"/><path d="M-80 88h480v3H-80z" fill="#c98850"/><path d="M-80 101h480M-80 119h480M-80 141h480" stroke="#d2925a" stroke-width="1.200"/>${flecks(40, 0, 95, 320, 60, '#c98850', 5)}
      <path d="M94 90V62q0-44 66-44t66 44v28z" fill="${PAPER}"/><path d="M160 18q66 0 66 44v28h-6V62q0-38-60-38z" fill="#e8d9bd"/>
      ${clip(pane, `<rect x="90" y="0" width="140" height="100" fill="#7cc6ee"/><circle cx="124" cy="42" r="30" fill="#a5daf5"/><g data-k="sun"><path d="${burst(12, 11.5, 16, 2)}" fill="#ffe07a"/></g><circle cx="124" cy="42" r="9.500" fill="#ffce1f"/>
        ${cloud(196, 38, .62, 'c0')}${cloud(142, 33, .4, 'c1')}
        ${HUES.map((c, i) => `<path d="${rainbowArc(166, 84, 42 - i * 4.7)}" stroke="${c}" stroke-width="4.900" fill="none"/>`).join('')}<path d="${rainbowArc(166, 84, 43.6)}" stroke="#ff8d7c" stroke-width="1" fill="none"/>
        <path d="M90 80q30-12 62-4t80-4v30H90z" fill="#6cbf5a"/><path d="M90 87q34-7 70-3t70-3v20H90z" fill="#59a94a"/><path d="M138 82q14-7 34 0l5 8h-44z" fill="#f0cb85"/>
        <g transform="translate(152 81) scale(1.15)"><g data-k="rake"><path d="M3-7L15 2" stroke="#b9774a" stroke-width="1.300"/><path d="M12.500 4.500l5-5" stroke="#e8382f" stroke-width="1.800"/></g><path d="M-3.200 1q-1-8 3.200-8t3.200 8z" fill="#24406e"/><path d="M-2.500-5.500h5l1 2.500 3-1" stroke="#c9cdd9" stroke-width="2" fill="none"/><circle cy="-9.500" r="2.900" fill="#f2b284"/><path d="M-3-9.600q0 4.400 3 4.400t3-4.400q-3 1.400-6 0z" fill="#6b4226"/><path d="M-3.100-10.500q-.4-5.200 3.100-5.200t3.100 5.200q-3-1.200-6.200 0z" fill="#e8543c"/><path d="M-3.300-10q3.300-1.400 6.600 0l-.2-1.700q-3.100-1-6.200 0z" fill="#f0694f"/></g>`)}
      <rect x="88" y="86" width="144" height="6" rx="2" fill="${PAPER}"/><rect x="88" y="90" width="144" height="2.500" fill="#e0cfae"/>
      <path d="M100 92h120l54 80H60z" fill="#fff3c4" opacity=".32"/>
      <path d="M160-60V2M136 2h48" stroke="#b9774a" stroke-width="1.600"/><g data-k="mobile">${[[136, 11, '#ffce1f'], [152, 6, '#ff7eb0'], [168, 9, '#37a84a'], [184, 5, '#ff8a1f']].map(([x, l, c], i) => `<g data-k="hang${i}" transform="translate(${x} 2)"><path d="M0 0v${l}" stroke="#b9774a" stroke-width=".9"/><path d="${i % 2 ? 'M-4.500 0a4.500 4.500 0 1 0 5-4.500 3.700 3.700 0 1 1-5 4.500z' : 'M0-5l1.500 3.200 3.500.4-2.600 2.300.8 3.500L0 2.700l-3.200 1.700.8-3.500L-5-1.400l3.500-.4z'}" transform="translate(0 ${l + 4})" fill="${c}"/></g>`).join('')}</g>
      <g><rect x="6" y="48" width="66" height="5" rx="1.500" fill="#b9774a"/><rect x="12" y="34" width="14" height="14" rx="2" fill="#e8382f"/><rect x="28" y="34" width="14" height="14" rx="2" fill="#2386e0"/><rect x="20" y="20" width="14" height="14" rx="2" fill="#ffce1f"/><circle cx="57" cy="39" r="9" fill="#37a84a"/><path d="M49.500 34q8 5 15 0M49 42q8 5 16 0" stroke="${PAPER}" stroke-width="2" fill="none"/></g>
      <g transform="translate(243 24)"><path d="M4 70V26Q4 8 26 8t22 18v44z" fill="#7a4aa0"/><path d="M40 13q8 5 8 13v44h-8z" fill="#633a86"/><g transform="translate(-1 11) scale(.54) rotate(9 50 90)"><path d="M10 104q2-27 27-30h26q25 3 27 30z" fill="#6b4a35"/><path d="M37 74l13 26 13-26z" fill="${PAPER}"/><path d="M46.500 80h7l2.500 22h-12z" fill="#c43a4b"/>${alHead('al')}</g><path d="M-3 70V50q0-7 7-7t7 7v20zM41 70V50q0-7 7-7t7 7v20z" fill="#8d5ab5"/><path d="M-3 68h58v14H-3z" fill="#7a4aa0"/></g>
      ${NAPPERS.map(a => nap(a[0] === 'marr' && marrHood(ART, 'hood', true), ...a)).join('')}${zed('z0')}${zed('z1')}${zed('z2')}${zed('z3')}`;
    },
    tick(P, t) {
      NAPPERS.forEach(([n], i) => { const b = Math.sin(t * 1.9 + i * 1.3); move(P[n + 'b'], 0, 0, 0, 1, 1 + .055 * b); P[n + 'o'].setAttribute('ry', n2(1.9 + b * .9));
        if (P[n + 'crest']) P[n + 'crest'].setAttribute('transform', `rotate(${n2(b * 3)} 0 -22)`); if (P[n + 'tail']) P[n + 'tail'].setAttribute('transform', `rotate(${n2(Math.max(0, Math.sin(t * 1.1 + i * 2)) ** 6 * Math.sin(t * 9) * 5)} 46 4)`); });   // crests rise and fall, and now and then a tail twitches
      move(P.hoodtop, 0, -7 - 7 * Math.sin(t * 1.9 + 6.5), 0);                       // the T. rex snores too
      act(P, 'al', 'al', face({ lid: 1, w: 5, c: 2, o: 2.5 + Math.sin(t * 1.9), bu: -.5 })); beard(P, 'al', 50, 85.5 + Math.sin(t * 1.9));
      [[116, 92, 0], [188, 92, .9], [157, 113, 1.7], [282, 40, .4]].forEach(([x, y, d], i) => { const p = ((t + d + 1) / 2.6) % 1; move(P['z' + i], x + p * 13 + Math.sin(p * 7) * 2, y - p * 22, 12 * Math.sin(p * 5), .5 + p * .75); fade(P['z' + i], Math.min(p * 5, (1 - p) * 3)); });
      move(P.sun, 124, 42, t * 7); move(P.c0, t * 2.2); move(P.c1, t * 3); move(P.rake, 0, 0, Math.sin(t * 3.2) * 9);
      [0, 1, 2, 3].forEach(i => move(P['hang' + i], 136 + i * 16, 2, Math.sin(t * 1.4 + i) * 7));
    },
  };

  // ---------- 1. The perfect snack
  const staffWall = `${bg('#fbd9a2')}<path d="${Array.from({ length: 12 }, (_, i) => `M${-70 + i * 40}-60h20V130h-20z`).join('')}" fill="#f9d195"/>`;
  const jar = (x, y, c, lid) => `<rect x="${x}" y="${y - 17}" width="13" height="17" rx="3" fill="${c}"/><path d="M${x + 9} ${y - 17}h1q3 0 3 3v11q0 3-3 3h-1z" fill="#2b1637" opacity=".15"/><rect x="${x + 1}" y="${y - 21}" width="11" height="4.500" rx="1.500" fill="${lid}"/>`;
  const shelves = `<rect x="-4" y="60" width="78" height="5" rx="1.500" fill="#b9774a"/>${jar(4, 60, '#ff8a1f', '#7b46c9')}${jar(22, 60, '#6cbf5a', '#e8382f')}${jar(40, 60, '#ff7eb0', '#2386e0')}<rect x="-4" y="104" width="78" height="5" rx="1.500" fill="#b9774a"/><path d="M8 104V88q0-4 4-4h34q4 0 4 4v16z" fill="#e8382f"/><path d="M42 84h4q4 0 4 4v16h-8z" fill="#c42a26"/><rect x="14" y="89" width="22" height="9" rx="2" fill="#7c2430"/><path d="M18 84v-6q0-3 3-3h16q3 0 3 3v6" fill="#dba04f"/>`;
  const plan = '<g transform="rotate(3 266 60)"><rect x="244" y="26" width="46" height="60" rx="2" fill="#2f66b0"/><path d="M252 74h30M254 70h26M253 66h28M255 62h24M254 58h26M255 54h24M257 50h20" stroke="#cfe6fb" stroke-width="1.800" stroke-linecap="round"/><path d="M267 48V35l8 3-8 3.500M247 78v-28M245.500 78h3M245.500 50h3" stroke="#cfe6fb" stroke-width="1.200" fill="none"/><circle cx="267" cy="28" r="2.200" fill="#e8382f"/></g>';
  SPREADS.snack = {
    label: 'Josh Salami lowers a tiny red flag onto a snack tower seven layers tall, and beams with pride. Behind the window a coral beanie rises.', still: 3.2,
    draw: () => `${staffWall}<g transform="translate(128 84)"><g data-k="rays" opacity=".5">${rays(14, 300, '#fff6d6')}</g></g>
      ${shelves}
      ${plan}${archWindow(100, 156, 12, 40, 100, `${cloud(142, 34, .45)}<g data-k="halo"><circle cx="128" cy="92" r="40" fill="#fff6d6" opacity=".55"/></g><g data-k="spy"><g transform="scale(.44)">${meBody}${meHead('y')}</g></g>`)}${sill(92, 164, 100)}
      <g data-k="josh"><g transform="translate(150 24) scale(.88)">${joshBody}<g data-k="tilt">${joshHead('j', { onTop: '<path data-k="tongue" d="M50 65q4-1 7 0 1 7-3.500 7.500T50 65z" fill="#ff8d9c"/>' })}</g></g></g>
      ${table(124)}<ellipse cx="136" cy="129" rx="42" ry="3" fill="#a4633b" opacity=".55"/>
      <g transform="translate(128 118)">${stand}</g><g transform="translate(128 116) scale(1.2)">${tower('tw')}</g>
      <g data-k="flag"><g transform="scale(1.2)">${flag}</g></g>
      <path data-k="arm" stroke="${SHIRT}" stroke-width="13" fill="none" stroke-linecap="round"/><path data-k="cuff" stroke="#177d74" stroke-width="13" fill="none"/>
      <g data-k="pinch"><path d="M-7-5q-6 1-8 5" stroke="${SALAMI}" stroke-width="5" stroke-linecap="round" fill="none"/>${meatHand}<path d="M-7 3q-5 0-7-2" stroke="#b94257" stroke-width="4.500" stroke-linecap="round" fill="none"/></g><g data-k="tada">${openHand('#dd6b7b')}</g>
      ${spark('s0')}${spark('s1')}${spark('s2')}${spark('s3')}`,
    tick(P, t) {
      // Down comes the flag, very slowly. Then a step back and an open hand: behold.
      const down = soft(seg(t, .3, 1.5)), done = soft(seg(t, 1.75, 2.2)), proud = pop(seg(t, 2, 2.45)), fx = 128 + Math.sin(t * 9) * .8 * (1 - down), fy = lerp(55, 74, down);
      move(P.flag, fx, fy, ring(t, 1.55, 22, 4) * 9); [1, 2, 3, 4, 5, 6].forEach(i => move(P['tw' + i], ring(t, 1.5, 17, 3.2) * i * .28));
      const hx = lerp(fx + 14, 170, done), hy = lerp(fy - 15, 109, done);
      limb(P.arm, lerp(166, 188, done), lerp(112, 106, done), lerp(160, 184, done), lerp(96, 122, done), hx + 5, hy + 7); P.cuff.setAttribute('d', done < .5 ? `M${n2(hx + 5)} ${n2(hy + 8)}l1.500 2.500` : '');
      see(P.pinch, done < .5); see(P.tada, done >= .5); move(P.pinch, hx, hy, 8); move(P.tada, hx, hy, -58 + ring(t, 2.2, 14, 4) * 14, 1.05);
      move(P.josh, lerp(-3, 2, proud), lerp(2, -1.5, proud) + Math.sin(t * 2) * .4); P.tilt.setAttribute('transform', `rotate(${n2(lerp(-7, 6, proud))} 48 74)`);
      const busy = face({ px: -3.1, py: 1.2, lid: .28, low: .12, bu: -1, bt: 8, w: 6, c: 1, sk: -1, my: 3 }), smug = face({ px: -2.4, py: .8, lid: .3, low: .16, bu: 4, bt: -9, w: 16, c: 10, o: 10, th: 5, my: -2 });
      act(P, 'j', 'salami', mix(busy, smug, clamp(proud, 0, 1.15))); see(P.tongue, proud < .4);
      const glow = seg(t, 1.6, 2.3); move(P.rays, 0, 0, t * 5); fade(P.rays, glow * .8); fade(P.halo, .2 + glow * .8);
      [[98, 66, 0], [156, 60, .35], [103, 104, .7], [150, 82, 1.05]].forEach(([x, y, d], i) => { const p = calm ? .5 : ((t + d) * .75) % 1; move(P['s' + i], x, y, 20 * p, glow * Math.sin(p * Math.PI) * 1.15); });
      // Trouble, under a coral beanie: up over the top layer, a look at the snack, and straight back down
      const up = pop(seg(t, 3.05, 3.35)) * (1 - soft(seg(t, 4.1, 4.3))); move(P.spy, 93, lerp(90, 47, up)); act(P, 'y', 'me', face({ px: t > 3.55 ? .6 : -2, py: t > 3.55 ? 2.6 : .3, lid: Math.abs(t - 3.55) < .05 ? 1 : .22, w: 7, c: 0 }));
    },
  };

  // ---------- 2. Billybob sees it
  SPREADS.saw = {
    label: 'A coral beanie rises outside the window. Under it, behind square blue glasses, Billybob Sandyturds is looking at the snack, toy spade in hand.', still: 2.6,
    draw: () => `${bg('#c9875a')}<path d="${Array.from({ length: 12 }, (_, i) => `M${-70 + i * 40}-60h20V130h-20z`).join('')}" fill="#c17e52"/>
      <path d="M70-60h180V106H70z" fill="#f1e2c6"/><path d="M244-60h6V106h-6z" fill="#cdb68e"/>${clip('M77-60h167V104H77z', `${outdoors(77, 244, 104)}<circle cx="104" cy="36" r="13" fill="#ffce1f"/>${cloud(224, 40, .8, 'c0')}${cloud(136, 22, .5)}
        <g transform="translate(86 78)"><path d="M0 14V0M22 14V0" stroke="#c42a26" stroke-width="3"/><path d="M-3 0h28" stroke="#e8382f" stroke-width="3"/><path d="M7 1v9M15 1v9M5 11h12" stroke="${PAPER}" stroke-width="1.600"/></g>
        <g data-k="spade"><path d="M-9 34Q4 26 0 9" stroke="#a9aebd" stroke-width="13" stroke-linecap="round" fill="none"/><path d="M-6 8.500h12" stroke="#dfe2ea" stroke-width="4.500" stroke-linecap="round"/>${spade}<g transform="translate(0 1) scale(1.050)">${skinHand}</g></g>
        <g data-k="me"><g transform="translate(129 27) scale(.82)"><g data-k="lean">${meBody}${meHead('b')}</g></g></g>`)}
      <path d="M-80-60H72q8 46-12 88-12 24-40 34H-80z" fill="#8c4a3a"/><path d="M72-60q8 46-12 88-7 14-20 23 22-55 16-111z" fill="#743a30"/><path d="M400-60H248q-8 46 12 88 12 24 40 34h100z" fill="#7c4034"/>
      <rect x="62" y="104" width="196" height="8" rx="2" fill="${PAPER}"/><rect x="62" y="109" width="196" height="4" fill="#d8c7a6"/><g data-k="sand"><path d="M176 105q14-9 30-7t26 7z" fill="#f0cb85"/><path d="M206 98q14 2 26 7h-18z" fill="#dfae5e"/></g>
      <path data-k="fall" stroke="#f0cb85" stroke-width="1.300" stroke-dasharray=".6 2.700" stroke-linecap="round" fill="none"/>
      <path d="M44 112h232v14H44z" fill="${INK}" opacity=".14"/>${table(128)}
      <ellipse cx="126" cy="133" rx="42" ry="3" fill="#7d4527" opacity=".6"/><g transform="translate(120 122)">${stand}</g><g transform="translate(120 120) scale(1.12)">${tower('tw')}<g transform="translate(0 -35)">${flag}</g></g>${spark('s0')}${spark('s1')}`,
    tick(P, t) {
      // The beanie, then the glasses, then all of Billybob
      const hat = out(seg(t, .15, .5)), eyes = soft(seg(t, .8, 1.05)), up = pop(seg(t, 1.6, 1.95)), y = lerp(lerp(lerp(90, 54, hat), 34, eyes), 0, up);
      move(P.me, 0, y); P.lean.setAttribute('transform', `rotate(${n2(lerp(0, -5, up))} 50 100)`);
      const dart = seg(t, 1.2, 1.27), blink = Math.max(0, 1 - Math.abs(t - 1.13) / .07, calm ? 0 : 1 - Math.abs(t - 2.75) / .08);
      act(P, 'b', 'me', mix(face({ px: 1.8, lid: blink, w: 8, c: 0 }), face({ px: -2.2, py: 1.5, lid: Math.max(.24, blink), low: .06, w: 8, c: 1.5, sk: 1 }), dart));
      const lift = pop(seg(t, 2, 2.3)); move(P.spade, lerp(206, 212, lift), lerp(164, 87, lift), lerp(30, 4, lift), .92);
      const sand = seg(t, 1.8, 2.6); move(P.sand, 204 * (1 - sand), 105 * (1 - sand), 0, sand || .001); fade(P.fall, up > .9 ? 1 : 0); P.fall.setAttribute('d', 'M203 59V99M206 62V99'); P.fall.setAttribute('stroke-dashoffset', n2(-t * 34));
      [[99, 74, 0], [147, 92, .6]].forEach(([x, y, d], i) => { const p = calm ? .5 : ((t + d) * .7) % 1; move(P['s' + i], x, y, 20 * p, Math.sin(p * Math.PI) * .9); });
      move(P.c0, t * 2);
    },
  };

  // ---------- 3. The stand-off
  SPREADS.eyes = {
    label: 'Extreme close-up: the calm eyes of Billybob Sandyturds behind square blue glasses. Below, the eyes of Josh Salami, who is starting to understand.', still: 3.4,
    draw: () => {
      const edge = 'M-90 92L410 70V300H-90z', drop = k => `<path data-k="${k}" d="M0-4.500q3.200 4.600 3.200 6.700a3.200 3.200 0 0 1-6.400 0Q-3.200.1 0-4.500z" fill="#a5daf5"/>`;
      return `${bg('#f39a3b')}<path d="M-80 0L400-34V-60H-80z" fill="#ffb95c"/><circle cx="262" cy="46" r="34" fill="#ffd98a"/><path d="M-80 78l40-20h26l10-22h22l6 24 30 12 26 30H-80z" fill="#c25a2c"/><path d="M11 36h7l6 24 30 12 26 30H50L30 78 17 62z" fill="#a84a22"/><path d="M400 84l-60-8-12-26h-20l-8 20-34 14v20h134z" fill="#c25a2c"/>
      <g data-k="me">${meBody}${meHead('b')}</g>
      <g data-k="low">${clip(edge, `${bg('#8f2f3f')}<path d="M-90 120L410 84V60H-90z" fill="#a33b4b"/><g data-k="josh"><g transform="scale(2.050) translate(-48 -43)">${joshHead('j', { onTop: drop('drop') + drop('drop2') })}</g></g>`)}<path d="M-90 92L410 70" stroke="${PAPER}" stroke-width="4.500"/></g>
      <g data-k="weed"><g fill="none" stroke="#7a4a22" stroke-width="1.500"><circle r="7.500"/><ellipse rx="7.500" ry="3.500"/><ellipse rx="3.300" ry="7.500"/><ellipse rx="7" ry="4" transform="rotate(48)"/><ellipse rx="7" ry="4" transform="rotate(-42)"/><path d="M-9-3l5 2M8-6l-4 3M4 9l-2-4"/></g></g>`;
    },
    tick(P, t) {
      const cut = out(seg(t, 1.15, 1.4)), push = calm ? 0 : Math.min(t, 9);                    // the second panel slams in
      const s = lerp(3.3 + push * .12, 2.85 + push * .04, cut), y = lerp(82, 54, cut);
      move(P.me, 160 - 50 * s, y - 47 * s, 0, s);
      act(P, 'b', 'me', face({ py: .5, ps: .92, lid: lerp(.2, .4, soft(seg(t, .5, .9))), low: .16 * soft(seg(t, 2.9, 3.2)), w: 9, c: 0 }));
      move(P.low, lerp(420, 0, cut), lerp(-18, 0, cut));
      // Still admiring the snack. Up: who is that? Down: my snack. Up again: oh no.
      const get = soft(seg(t, 1.75, 1.9)), snack = soft(seg(t, 2.15, 2.27)), dawn = soft(seg(t, 2.5, 3)), shake = calm ? 0 : Math.sin(t * 47) * .6 * dawn, js = 1 + push * .018;
      move(P.josh, 160 + shake, 119, 0, js);
      const happy = face({ px: -2.8, py: 3, bu: 0, bt: -5, low: .24, lid: .14 }), sees = face({ px: 0, py: -2, bu: .6, bt: -1, lid: .03 }), back = face({ px: -2.8, py: 3.2, ps: .8, bu: 1, bt: -9 }), fear = face({ px: 0, py: -2, ps: .48, bu: 1.4, bt: -18 });
      act(P, 'j', 'salami', mix(mix(mix(happy, sees, get), back, snack), fear, dawn));
      const d = seg(t, 2.6, 3.8), d2 = seg(t, 3, 4); move(P.drop, 24.500, 30 + d * 18, 0, Math.min(1, d * 6)); move(P.drop2, 74.500, 37 + d2 * 14, 0, Math.min(.8, d2 * 5));
      const w = calm ? .22 : seg(t, 1.7, 3.8), wx = lerp(-10, 330, w); move(P.weed, wx, 87.5 - wx * .044 - 8.5 - Math.abs(Math.sin(w * 19)) * 6, w * 900);
    },
  };

  // ---------- 4. Smash
  const FLYING = (() => {
    const kinds = ['crumb', 'lump', 'cheese', 'crumb', 'shard', 'salami', 'crumb', 'lump', 'leaf', 'crumb', 'shard', 'cheese', 'crumb', 'salami', 'lump', 'crumb', 'crumb', 'shard', 'lump', 'crumb', 'cheese', 'crumb', 'leaf', 'crumb', 'lump', 'salami', 'crumb', 'crumb', 'lump', 'crumb', 'shard', 'crumb', 'cheese', 'lump', 'crumb', 'crumb'];
    const bits = kinds.map((kind, i) => { const a = lerp(-172, -8, (i * .618) % 1) * Math.PI / 180, v = lerp(75, 205, rnd(i + 9)); return { kind, vx: Math.cos(a) * v * 1.05, vy: Math.sin(a) * v, spin: lerp(-420, 420, rnd(i + 40)), s: lerp(.85, 1.35, rnd(i + 70)) }; });
    // Nothing may cross Billybob's deadpan face, and only crumbs may cross Josh's scream: anything else is thrown higher and less wide
    const over = (f, x, y, r) => [.12, .2, .3, .4, .5, .6, .65].some(u => Math.hypot(166 + f.vx * u - x, 108 + f.vy * u + 120 * u * u - y) < r);
    const crosses = f => over(f, 112, 66, 27) || (f.kind !== 'crumb' && over(f, 203, 70, 25));
    bits.forEach(f => { for (let n = 0; n < 12 && crosses(f); n++) { f.vx *= .85; f.vy *= 1.05; } });
    return bits;
  })();
  SPREADS.smash = {
    label: 'Billybob brings the toy spade down on the snack. Crumbs, cheese and salami fly everywhere, and the little flag spins away.', still: [.2, 1.5], turn: .22,
    draw: () => `<g data-k="cam">${staffWall}<g transform="translate(166 106)"><g data-k="lines">${rays(18, 330, '#ffb648')}</g></g>${shelves}${plan}${archWindow(88, 146, 8, 38, 104, cloud(134, 34, .45))}${sill(80, 154, 104)}
      <g data-k="josh"><g transform="translate(166 34) scale(.74)">${joshBody}${joshHead('j')}</g></g>
      <g data-k="me"><g transform="translate(75 30) scale(.77)">${meBody}${meHead('b')}</g></g>
      ${table(124)}<g transform="translate(166 118)">${stand}</g>
      <g data-k="tall"><g transform="translate(166 116) scale(1.08)">${tower('tw')}<g transform="translate(0 -35)">${flag}</g></g></g>
      <g transform="translate(166 116)"><g data-k="flat"><path d="M-34 3q-6-4 1-7 4-6 13-6 5-5 13-3 9-4 15 1 9-1 12 5 10 0 11 5 4 5-5 6-3 5-6 1-6 1-9 0-3 7-7 1-9 2-14 0-4 4-8 0-9 1-16-3z" fill="#ffce1f"/><path d="M6-12q9 0 12 6 10 0 11 5 4 5-5 6-3 5-6 1-6 1-9 0 6-9-3-18z" fill="#f0ae12"/>${bit('salami', -14, -6, 10, .9)}${bit('leaf', 8, -8, -8, 1.2)}${bit('shard', 18, -3, 30, 1.1)}${bit('shard', -24, -1, -60)}${bit('salami', 4, -1, 0, .8)}${bit('lump', -4, -11, 0, 1.2)}${bit('lump', 27, 2, 0)}${bit('lump', -33, 2, 40)}${bit('crumb', 36, 4)}${bit('crumb', -40, 4)}</g></g>
      <g transform="translate(166 104)"><g data-k="bang"><path d="${burst(15, 30, 62, 3)}" fill="#ff8a1f"/><path d="${burst(13, 23, 47, 8)}" fill="#ffce1f"/><path d="${burst(11, 14, 31, 5)}" fill="${PAPER}"/></g></g>
      <path data-k="swoosh" d="M140 30q46 18 46 74l-26 10q6-52-30-68z" fill="${PAPER}" opacity=".85"/>
      <g data-k="arm"><path d="M0 0h25" stroke="#c9cdd9" stroke-width="14" stroke-linecap="round"/><path d="M3 5.500h22" stroke="#a9aebd" stroke-width="3" stroke-linecap="round"/><path d="M27-6v12" stroke="#dfe2ea" stroke-width="4" stroke-linecap="round"/><g transform="translate(32 0) rotate(90)"><g data-k="wrist"><g transform="scale(.92)">${spade}</g>${skinHand}</g></g></g>
      <g data-k="hands"><g data-k="h0">${openHand('#e27e8c')}</g><g data-k="h1">${openHand('#e27e8c')}</g></g>
      ${FLYING.map((f, i) => `<g data-k="f${i}">${BIT[f.kind]}</g>`).join('')}<g data-k="flag"><g transform="scale(1.500) translate(0 10)">${flag}</g></g></g>`,
    tick(P, t, b) {
      const s = t - b.hit, hit = s >= 0, wind = soft(seg(t, .05, .3)), drop = into(seg(t, b.hit - .16, b.hit));
      const shake = calm || !hit ? 0 : Math.exp(-s * 5.5) * 5.5; move(P.cam, Math.sin(s * 71) * shake, Math.cos(s * 57) * shake, Math.sin(s * 47) * shake * .18);
      // Up over the beanie, a breath, and down flat across the plate
      move(P.arm, 119, 103, lerp(lerp(-38, -50, wind), 2, drop) + ring(s, 0, 40, 9) * -5); move(P.wrist, 0, 0, lerp(lerp(-20, -38, wind), 8, drop));
      see(P.swoosh, drop > .15 && s < .09); see(P.tall, !hit); see(P.flat, hit); move(P.flat, 0, 0, 0, hit ? 1 + ring(s, 0, 26, 7) * .3 : 1, hit ? 1 - ring(s, 0, 26, 7) * .4 : 1);
      const boom = hit ? out(seg(s, 0, .12)) * (1 - into(seg(s, .15, .45))) : 0; see(P.bang, boom > .01); move(P.bang, 0, 0, s * 20, boom * 1.12 || .001);
      fade(P.lines, hit ? 1 - seg(s, .8, 2) * .75 : 0); move(P.lines, 0, 0, calm ? 0 : s * 6);
      // Everything flies out at full speed, then hangs in slow motion
      const slow = !hit ? 0 : s < .2 ? s : .2 + (s - .2) * .22;
      FLYING.forEach((f, i) => { const el = P['f' + i]; see(el, hit); if (hit) move(el, 166 + f.vx * slow, Math.min(108 + f.vy * slow + 120 * slow * slow, 132 + (i % 5) * 3), f.spin * slow + i * 40, f.s); });
      // The flag goes highest, spins longest, and lands standing up in the crumbs
      const p = seg(s, 0, 1.62), lands = b.hit + 1.62; see(P.flag, hit); move(P.flag, 166 - Math.sin(p * Math.PI) * 4, lerp(94, 92, p) - 4 * 46 * p * (1 - p), p < 1 ? p * 1080 : ring(t, lands, 24, 5) * 16, 1);
      // Billybob is not even looking at it
      move(P.me, hit ? ring(s, 0, 30, 8) * 1.5 : -wind * 2, hit ? -Math.abs(ring(s, 0, 24, 7)) * 3 : 0); P.bhat.setAttribute('transform', `translate(0 ${n2(hit ? -Math.abs(ring(s, 0, 13, 5)) * 7 : 0)})`); act(P, 'b', 'me', face({ px: 2.4, py: .2, lid: .36, w: 8, c: 0 }));
      const horror = hit ? pop(seg(s, .03, .22)) : 0, dread = seg(t, .05, .3);
      act(P, 'j', 'salami', mix(face({ px: -3, py: lerp(1, -1.6, dread), ps: .8, bu: 3, bt: -12, w: 7, c: -4, o: 7, rd: .9 }), face({ px: -2.4, py: 2.2, ps: .42, bu: 6, bt: -20, w: 9, c: -10, o: 26, rd: 1.05, my: 5 }), clamp(horror, 0, 1.1)));
      const tremble = calm || !hit ? 0 : Math.sin(t * 60) * .6; move(P.josh, horror * 3 + tremble, -horror * 2);
      move(P.h0, lerp(182, 178, horror) + tremble, lerp(112, 87, horror), lerp(-20, 16, horror)); move(P.h1, lerp(213, 229, horror) + tremble, lerp(112, 86, horror), lerp(20, -16, horror), -1, 1);
    },
  };

  // ---------- 5. On purpose
  SPREADS.purpose = {
    label: 'A formal portrait. Billybob Sandyturds holds the toy spade upright, wears most of the snack, and stares straight at you.', still: 2.6,
    draw: () => `${bg('#a9603c')}<path d="${Array.from({ length: 24 }, (_, i) => `M-80 ${-52 + i * 9}h480`).join('')}" stroke="#97522f" stroke-width="1.300"/><path d="M400-60H226l-20 260h194z" fill="${INK}" opacity=".16"/><path d="M-80-60H60l40 260H-80z" fill="${INK}" opacity=".1"/>
      ${archWindow(98, 206, -6, 46, 120, `${cloud(188, 62, .5, 'c0')}${cloud(114, 50, .35)}`)}
      <g data-k="cam"><g transform="translate(95 26) scale(1.140)">${meBody}${bit('lump', 24, 84, 20, .9)}${bit('leaf', 74, 81, 24, 1)}${bit('crumb', 20, 93, 60)}${meHead('b', HAT_MESS)}${bit('crumb', 41, 77, 30, .9)}${bit('crumb', 60, 75, 80, .9)}</g>
      <g transform="translate(212 114)"><g transform="scale(1.080)">${spade}<g transform="translate(-1 -40) rotate(9)">${BIT.cheese}<path d="M-6 6l1 6q1.300 2 2.500 0l.5-4 2.500.3.8 8q1.200 2 2.400 0l1-9.500z" fill="#ffce1f"/></g></g>
      <path d="M-13 38q-3-22 7-32" stroke="#a9aebd" stroke-width="17" stroke-linecap="round" fill="none"/><path d="M-13.500 3.500l15 6" stroke="#dfe2ea" stroke-width="5" stroke-linecap="round"/><g transform="translate(0 1) scale(1.200)">${skinHand}</g></g></g>
      <g data-k="crumb">${BIT.lump}</g>${['d0', 'd1', 'd2', 'd3', 'd4'].map(k => `<g data-k="${k}">${BIT.crumb}</g>`).join('')}`,
    tick(P, t) {
      const z = calm ? 1.02 : 1 + Math.min(t, 9) * .014; P.cam.setAttribute('transform', `translate(160 84) scale(${z.toFixed(4)}) translate(-160 -84)`);
      const blink = calm ? 0 : t < 1.5 ? soft(seg(t, 1, 1.35)) : 1 - soft(seg(t, 1.6, 2));
      act(P, 'b', 'me', face({ py: .3, lid: lerp(.32, 1, blink), low: blink * .1, w: 8.5, c: 0 }));
      const f = seg(t, 2.15, 2.75); move(P.crumb, 121 - f * 3, 66 + f * f * 80, f * 260, t < 2.15 || f >= 1 ? .001 : 1.2);    // one more crumb
      [0, 1, 2, 3, 4].forEach(i => { const p = (t * .09 + rnd(i + 3)) % 1; move(P['d' + i], 100 + i * 29 + Math.sin(t + i) * 3, 20 + p * 120, t * 40 + i * 70, .8); fade(P['d' + i], Math.min(1, p * 6, (1 - p) * 6) * .9); });
      move(P.c0, t * 1.5);
    },
  };

  // ---------- 6. Something snaps
  const SPLIT = [[[182, 74], [204, 58], [200, 44], [232, 26], [236, 4], [280, -30]], [[182, 74], [212, 82], [226, 74], [262, 92], [288, 84], [360, 110]], [[182, 74], [190, 104], [180, 118], [196, 142], [188, 170], [206, 220]], [[182, 74], [150, 66], [128, 78], [96, 60], [70, 70], [-30, 40]], [[182, 74], [170, 46], [178, 34], [160, 12], [166, -6], [150, -40]], [[182, 74], [140, 100], [128, 122], [92, 128], [70, 152], [-10, 176]]];
  SPREADS.snap = {
    label: 'Josh Salami trembles. A single crumb lands on Josh\'s glasses, and then a lens cracks.', still: [1.9, 3.5],
    draw: () => `${bg('#4f5f8c')}<circle cx="160" cy="76" r="120" fill="#5c6d9c"/><circle cx="160" cy="76" r="84" fill="#6a7cab"/>
      <g data-k="red">${bg('#7c1526')}<g transform="translate(160 78)"><g data-k="fury">${rays(16, 330, '#b3202f')}</g></g><circle cx="160" cy="78" r="70" fill="#e8382f" opacity=".55"/></g>
      ${['s0', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9'].map((k, i) => `<g data-k="${k}">${BIT[i % 3 ? 'crumb' : 'lump']}</g>`).join('')}
      <g data-k="josh"><g transform="translate(90.400 14) scale(1.450)">${joshBody}<path data-k="stale" fill="#5d1420"/>${joshHead('j', { onTop: '<path data-k="dry" stroke="#8a2433" stroke-width="1.200" fill="none" stroke-linecap="round" stroke-linejoin="round" d="M27 21l4 3 0 4 4 3M73 25l-4 4 1 4M17 56l5-1 2 4 4 0M80 60l-5-1-2 3M44 16l1 4-2 2"/>' })}
        <g data-k="crumb"><g transform="scale(1.300)">${BIT.lump}</g></g><g data-k="tink"><path d="M-7-4l-4-3M0-7v-5M7-4l4-3" stroke="${PAPER}" stroke-width="1.500" stroke-linecap="round"/></g></g></g>
      <g data-k="split" transform="translate(-3 0)"><path d="${SPLIT.map(l => 'M' + l.map(p => p.join(' ')).join('L')).join('')}" stroke="${PAPER}" fill="none" stroke-linejoin="round"/></g>`,
    tick(P, t, b) {
      const s = t - b.hit, hit = s >= 0, LAND = 1.05, tense = seg(t, 0, b.hit), shake = calm ? 0 : hit ? Math.exp(-s * 6) * 4 + .25 : tense * tense * 2.1;
      move(P.josh, Math.sin(t * 61) * shake, Math.cos(t * 53) * shake * .6 + (hit ? 0 : tense * 1.5));
      see(P.red, hit); if (hit) move(P.fury, 0, 0, calm ? 0 : s * 8, .3 + out(seg(s, 0, .25)) * .7);
      see(P.split, hit && s < .5); P.split.firstChild.setAttribute('stroke-width', n2(3.2 * (1 - seg(s, .12, .5))));
      [P.jcrack, P.dry, P.stale].forEach(el => see(el, hit));
      // The rim dries out and curls
      const dry = hit ? out(seg(s, .05, .9)) : 0; P.stale.setAttribute('d', 'M' + Array.from({ length: 40 }, (_, i) => { const a = i * Math.PI / 20, r = 34 + dry * (1.7 * Math.sin(i * 1.9) + 1.2 * Math.sin(i * .7 + 1) + 1); return `${n2(48 + Math.cos(a) * r)} ${n2(46 + Math.sin(a) * r)}`; }).join('L') + 'z');
      // One crumb, falling like the first snow of winter, onto the bridge of the glasses. Both eyes go to it.
      const fall = seg(t, .25, LAND), off = hit ? seg(s, 0, .5) : 0; move(P.crumb, 48 + Math.sin(fall * 7) * 7 * (1 - fall) - off * 26, lerp(-22, 38, fall * fall) - Math.abs(ring(t, LAND, 16, 9)) * 5 + (off * off * 90 - off * 40), fall * 250 + off * 300);
      const tink = seg(t, LAND, LAND + .35); move(P.tink, 48, 37, 0, .6 + tink * .6); fade(P.tink, t < LAND ? 0 : 1 - tink);
      for (let i = 0; i < 10; i++) { const p = ((calm ? 1 : t) * .11 + rnd(i + 11)) % 1; move(P['s' + i], 74 + i * 19 + Math.sin(t * 1.3 + i) * 5, -6 + p * 150, i * 50 + t * 30); fade(P['s' + i], hit ? 0 : .85); }
      const q = calm ? 0 : Math.sin(t * 33) * tense, look = soft(seg(t, LAND + .1, LAND + .35));
      const sad = mix(face({ px: 0, py: 2.6, ps: .72, bu: 3, bt: -21, lid: .18, lt: -14, w: 9, c: -7, o: 0, my: 5 }), face({ cx: 3.1, py: -1.4, ps: .66, bu: 4, bt: -24, w: 9 + q, c: -7 + q * 2, o: 2, my: 6 }), look);
      const shock = face({ ps: .32, ps2: .75, py: 0, bu: 6, bt: -4, w: 7, c: -2, o: 5, rd: .9, my: 3 }), mad = face({ px: 0, py: .8, ps: .55, ps2: 1.05, lid: .2, lt: 16, low: .14, bu: -2.6, bt: 25, w: 17, c: 11, o: 9, th: 5, sk: -1.5, my: -2 });
      const e = !hit ? sad : mix(mix(sad, shock, out(seg(s, 0, .07))), mad, soft(seg(s, .55, 1.1)));
      if (hit && !calm) { const w = s < .55 ? Math.abs(Math.sin(s * 34)) * .75 : Math.max(0, Math.sin(s * 9) - .55) * .9; e.lid2 = Math.max(e.lid, w); }      // the twitch
      act(P, 'j', 'salami', e);
    },
  };

  // ---------- 7. The heist
  SPREADS.heist = {
    label: 'By lamplight, Josh Salami hides a set of keys, tagged Crypto wallets, in a tub of diaper cream. Then one finger comes down on one big red button.', still: [1.05, 4.9],
    draw: () => {
      const UP = 'translate(16 3) scale(.9)';       // keeps the lid and the key above a two-line caption
      const doorKey = (c, shade, turn) => `<g transform="translate(11 9) rotate(${turn})"><circle cy="6" r="5.600" fill="${c}"/><circle cy="5" r="2.300" fill="#5a3f70"/><path d="M-1.800 11h3.600v14h-3.600z" fill="${c}"/><path d="M1.800 16.500h4v2.800h-4zM1.800 21h3v2.800h-3z" fill="${shade}"/></g>`;
      const key = (x, y, c) => `<rect x="${x}" y="${y}" width="32" height="24" rx="6" fill="${INK}" opacity=".35"/><rect x="${x}" y="${y - 3}" width="32" height="24" rx="6" fill="#a9977b"/><rect x="${x}" y="${y - 7}" width="32" height="24" rx="6" fill="${c}"/><rect x="${x + 4}" y="${y - 5}" width="24" height="2.500" rx="1.200" fill="#fff" opacity=".55"/>`;
      const board = []; for (let r = 0; r < 4; r++) for (let c = -1; c < 9; c++) { const x = c * 37 - 4 + (r % 2) * 9, y = 40 + r * 29; if (x > 92 && x < 206 && r > 0 && r < 4) continue; board.push(key(x, y, '#e6d8bd')); }
      return `<g data-k="hide"><g transform="${UP}">${bg('#332047')}<path d="M190-60L60 220h250z" fill="#47305e"/><path d="M190-60L104 220h168z" fill="#5a3f70"/>
        <g opacity=".9"><rect x="16" y="30" width="54" height="42" rx="5" fill="#241433"/><rect x="21" y="35" width="44" height="30" rx="3" fill="#1f7a78"/><path d="M26 42h22M26 48h30M26 54h16" stroke="#8df0d2" stroke-width="2" stroke-linecap="round"/><rect x="250" y="38" width="50" height="92" rx="3" fill="#241433"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="256" y="${46 + i * 13}" width="38" height="8" rx="2" fill="#3b2850"/><circle cx="${261 + (i * 7) % 24}" cy="${50 + i * 13}" r="1.800" fill="${HUES[i]}"/>`).join('')}</g>
        <g data-k="josh"><g transform="translate(83 21) scale(.86)">${joshBody}${joshHead('j', { crack: true })}</g></g>
        <rect x="-80" y="126" width="480" height="140" fill="#5c3a4a"/><rect x="-80" y="126" width="480" height="5" fill="#8a5a62"/><ellipse cx="192" cy="130" rx="44" ry="4" fill="${INK}" opacity=".4"/>
        <ellipse cx="190" cy="83" rx="31" ry="6" fill="#d8cdb8"/><ellipse cx="190" cy="83.500" rx="27" ry="4.500" fill="${PAPER}"/><path d="M165 84q8-6 16-2 7-5 15 0 9-4 18 2-8 5-24 4.500t-25-4.500z" fill="#fff"/>
        ${clip('M-80-60H400V118H-80z', `<g data-k="card">${doorKey('#ffce1f', '#e09c00', 28)}${doorKey('#ff8a1f', '#c9661a', -22)}<circle cx="11" cy="9" r="4.600" fill="none" stroke="#cfe0ee" stroke-width="1.800"/>
          <path d="M-22-20h43q4 0 4 4V6q0 4-4 4h-43q-4 0-4-4v-22q0-4 4-4z" fill="#e8d3a4"/><path d="M-22-20h41.500q4 0 4 4V5q0 4-4 4H-22q-4 0-4-4v-21q0-4 4-4z" fill="${PAPER}"/><g fill="${INK}" font-family="Grandstander, sans-serif" font-weight="900" font-size="11.500" text-anchor="middle"><text x="0" y="-8">Crypto</text><text x="0" y="3">wallets</text></g></g>`)}
        <g data-k="tub"><path d="M159 85q31 8 62 0l-3 40q-1 5-6 5h-44q-5 0-6-5z" fill="#7cc6ee"/><path d="M208 87.500q7-.8 13-2.500l-3 40q-1 5-6 5h-10q5-18 6-42.500z" fill="#4fa3d2"/><path d="M161 97q29 7 58.500 0l-2 24q-27 6-54.500 0z" fill="${PAPER}"/><path d="M207.500 99q6-.7 12-2l-2 24q-6 1.300-12 2.200 2-12 2-24.200z" fill="#e8d9bd"/><g fill="#2f66b0" font-family="Grandstander, sans-serif" font-weight="900" font-size="12" text-anchor="middle"><text x="190" y="109.500">Diaper</text><text x="190" y="120">cream</text></g></g>
        <g data-k="lid"><path d="M-33-9h66q2 0 2 2v7q-35 8-70 0v-7q0-2 2-2z" fill="${PAPER}"/><path d="M20-9h13q2 0 2 2v7q-6 1.500-13 2.300z" fill="#d8cdb8"/><ellipse cy="-9" rx="33" ry="4" fill="#fff"/><path d="M-22-9.500q22-3 44 0" stroke="#e8d9bd" stroke-width="1.200" fill="none"/></g>
        <path data-k="arm" stroke="${SHIRT}" stroke-width="13" fill="none" stroke-linecap="round"/><path data-k="fold" stroke="#177d74" stroke-width="1.500" fill="none" stroke-linecap="round"/>
        <g data-k="hand"><path d="M-1-6q6-4 10 0M0-1q7-3 11 1M-1 4q6-1 9 2" stroke="#dd6b7b" stroke-width="4.600" stroke-linecap="round" fill="none"/><rect x="-9" y="-9" width="13" height="17" rx="6" fill="${SALAMI}"/></g><g data-k="pat"><path d="M-40 4l-6-3M40 4l6-3M-36-8l-5-5M36-8l5-5" stroke="${PAPER}" stroke-width="2" stroke-linecap="round"/></g></g></g>
      <g data-k="press"><g transform="${UP}">${bg('#e0a92b')}<rect x="-80" y="-60" width="480" height="84" fill="#ffc629"/><rect x="-80" y="22" width="480" height="4" fill="#fff0b8"/><rect x="-80" y="26" width="480" height="180" fill="#c98a12"/>${board.join('')}
        <g transform="translate(160 112)"><g data-k="glow">${rays(20, 330, '#ff6a4d')}</g></g>
        <rect x="104" y="80" width="112" height="60" rx="16" fill="${INK}" opacity=".45"/><rect x="107" y="82" width="106" height="56" rx="14" fill="#7c1526"/>
        <g data-k="key"><rect x="110" y="78" width="100" height="56" rx="13" fill="#a81f26"/><rect data-k="cap" x="110" y="66" width="100" height="56" rx="13" fill="#e8382f"/><path data-k="shine" d="M120 71h66" stroke="#ff8d7c" stroke-width="3.500" stroke-linecap="round"/><text data-k="word" x="160" y="115" fill="#fff" font-family="Grandstander, sans-serif" font-weight="900" font-size="27" text-anchor="middle">Off</text></g>
        <g data-k="shade"><ellipse cx="164" cy="84" rx="17" ry="6" fill="${INK}" opacity=".4"/></g>
        <g data-k="finger"><path d="M126-46h70v26h-70z" fill="${SHIRT}"/><path d="M178-46h18v26h-18z" fill="#177d74"/><rect x="123" y="-24" width="76" height="10" rx="5" fill="#23b3a6"/><path d="M130-14h62v20q0 14-14 14h-6v46q0 12-12.500 12T147 66V20h-3q-14 0-14-14z" fill="${SALAMI}"/><path d="M178-14h14v20q0 14-14 14h-6v46q0 12-12.500 12 7-3 7-14V14q12-4 11.500-28z" fill="#bf4557"/><path d="M152 58h15v8q0 8-7.500 8t-7.500-8z" fill="#f3b3ab"/><path d="M152 34h13M153 39h12" stroke="#a83448" stroke-width="1.600" stroke-linecap="round"/><path d="M134 6q0 10 8 10M172 17q9 1 12-4" stroke="#a83448" stroke-width="2" stroke-linecap="round" fill="none"/><g fill="#f8dcd3"><ellipse cx="140" cy="-4" rx="3.600" ry="2.400"/><ellipse cx="168" cy="2" rx="3" ry="2.200"/><ellipse cx="156" cy="22" rx="2.200" ry="3"/></g></g>
        <g data-k="turn"><rect x="-86" y="-60" width="6" height="320" fill="${PAPER}"/></g></g></g>`;
    },
    tick(P, t, b) {
      const wipe = calm ? (t >= b.hit ? 1 : 0) : soft(seg(t, 2.9, 3.2)); see(P.hide, wipe < 1); see(P.press, wipe > 0); move(P.press, (1 - wipe) * 400);
      // Up come the keys, long enough to read the tag. In it goes. Then the lid, from the table, and a pat.
      const come = pop(seg(t, .3, .65)), dip = into(seg(t, 1.4, 1.75)), cx = lerp(178, 190, come), cy = lerp(lerp(160, 50, come), 106, dip); move(P.card, cx, cy, lerp(24, -4, come) * (1 - dip)); see(P.card, t < 2.3);
      const grab = soft(seg(t, 1.8, 2)), swing = soft(seg(t, 2, 2.28)), lx = lerp(116, 190, swing), ly = lerp(131, 86, swing) - Math.sin(swing * Math.PI) * 30, down = 2.3, pat = Math.abs(ring(t, down, 13, 2.6)) * 9; move(P.lid, lx, ly + ring(t, down, 30, 9) * 2, Math.sin(swing * Math.PI) * -14);
      const hx = t < 1.8 ? cx - 30 : lerp(160, lx - 8, grab), hy = t < 1.8 ? Math.min(cy + 16, 92) : lerp(92, ly - 16, grab) - pat, bend = lerp(172, 158, grab);
      limb(P.arm, 150, 110, bend, lerp(106, 124, grab) - swing * 14, hx - 5, hy + 4); P.fold.setAttribute('d', `M${n2(hx - 9)} ${n2(hy - 6)}l3 12`); move(P.hand, hx, hy, t < 1.8 ? 0 : 62 * grab);
      move(P.tub, 0, ring(t, down, 30, 9) * 1.5); const pf = seg(t, down, down + .3); move(P.pat, 190, 80, 0, .8 + pf * .3); fade(P.pat, t < down ? 0 : 1 - pf);
      const glance = t < .4 ? -3.4 : t < .85 ? 3.4 : t < 1.15 ? -3.4 : t < 1.8 ? 3 : t < 2 ? -1 : 2.4, grin = soft(seg(t, 2.25, 2.55));
      act(P, 'j', 'salami', mix(face({ px: glance, py: t > 1.15 && t < 2.3 ? 1.8 : .3, lid: .3, lt: 12, low: .15, bt: 17, bu: -1, w: 9, c: 2, sk: -2, o: 0, my: 2 }), face({ py: .8, lid: .3, lt: 14, low: .22, bt: 22, bu: -1.5, w: 16, c: 10, o: 8, th: 4.5, sk: -1, my: -1 }), grin));
      P.josh.setAttribute('transform', at(0, calm ? 0 : grin ? -Math.abs(Math.sin(t * 13)) * 1.6 * grin : Math.sin(t * 5) * .5));
      // One finger, one key
      const near = soft(seg(t, 3.2, 3.8)), press = into(seg(t, b.hit - .13, b.hit)), hover = calm ? 0 : Math.sin(t * 5) * 1.6 * seg(t, 3.6, 3.9) * (1 - press) - 5 * soft(seg(t, 4, 4.25)) * (1 - press), fy = lerp(lerp(-110, -9, near) + hover, 13, press), depth = press * 10;
      move(P.finger, 0, fy); move(P.cap, 0, depth); move(P.word, 0, depth); move(P.shine, 0, depth); see(P.shade, near > .5 && press < 1); fade(P.glow, t >= b.hit ? .85 - seg(t, b.hit, b.hit + 1) * .3 : 0); move(P.glow, 0, 0, calm ? 0 : t * 12);
      const jolt = calm || t < b.hit ? 0 : ring(t, b.hit, 44, 7) * 3; if (wipe === 1) move(P.press, 0, jolt);
    },
  };

  // ---------- 8. Every last colour
  const DROPS = Array.from({ length: 24 }, (_, i) => ({ band: Math.floor(i / 4), a: lerp(-150, -30, rnd(i + 5)) * Math.PI / 180, late: rnd(i + 90) * .18 }));
  const BAND = k => 78 - k * 7.6;
  const bulbs = Array.from({ length: 18 }, (_, i) => { const p = i / 17, x = lerp(98, 222, p), sag = Math.abs(((p * 3) % 1) - .5) * 2; return [x, 92 + (1 - sag * sag) * 5, i % 6]; });
  const PEEPERS = [[121.5, 0], [139.5, .25], [180.500, .12], [198.500, .4]];
  SPREADS.drain = {
    label: 'The rainbow over the daycare goes out, one band at a time, and the whole world turns grey. Then wide eyes pop open in the dark windows, each pair under the yellow eyes of a raptor hood.', still: null,
    draw: () => {
      const pane = (x, k) => `<rect x="${x - 8}" y="105" width="16" height="16" rx="2" fill="#c98850"/><rect x="${x - 6.500}" y="106.500" width="13" height="13" rx="1" fill="#ffe07a"/><rect data-k="${k}" x="${x - 6.500}" y="106.500" width="13" height="13" rx="1" fill="#1c1029"/>`;
      const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0l1-18h4l1 18z" fill="#8f5a35"/><circle cy="-30" r="17" fill="#37a84a"/><path d="M5-46a17 17 0 0 1-6 33q14-14 6-33z" fill="#2c8a3b"/><circle cx="-6" cy="-34" r="2" fill="#e8382f"/><circle cx="3" cy="-24" r="2" fill="#e8382f"/></g>`;
      return `<g data-k="far">${bg('#7cc6ee')}<circle cx="70" cy="50" r="70" fill="#9bd4f2"/><path d="${burst(14, 17, 25, 4)}" transform="translate(70 50)" fill="#ffe07a"/><circle cx="70" cy="50" r="14" fill="#ffce1f"/>${cloud(262, 50, 1)}${cloud(28, 86, .7)}${cloud(222, 32, .5)}<path d="M-80 112q70-34 150-14t120-6 100 2 110-8v200H-80z" fill="#8fce74"/></g>
        ${HUES.map((c, k) => `<path d="${rainbowArc(160, 118, BAND(k))}" stroke="#5a5363" stroke-width="7.700" fill="none"/><path d="${rainbowArc(160, 118, BAND(k) + 2.8)}" stroke="#6b6474" stroke-width="1.200" fill="none"/>
          <g data-k="band${k}"><path data-k="arc${k}" pathLength="100" d="${rainbowArc(160, 118, BAND(k))}" stroke="${c}" stroke-width="7.900" fill="none"/><path data-k="lit${k}" pathLength="100" d="${rainbowArc(160, 118, BAND(k) + 2.7)}" stroke="#fff" stroke-opacity=".35" stroke-width="1.300" fill="none"/></g>`).join('')}
        ${DROPS.map((d, i) => `<path data-k="drop${i}" d="M0-3.500q2.200 3.300 2.200 4.800a2.200 2.200 0 0 1-4.400 0Q-2.200-.2 0-3.500z" fill="${HUES[d.band]}"/>`).join('')}
        <g data-k="near"><path d="M-80 122q80-18 180-8t140-2 160-4v160H-80z" fill="#6cbf5a"/>${tree(40, 126, 1)}${tree(284, 124, 1.150)}${tree(6, 132, .8)}
          <path d="M108 102h104v28H108z" fill="${PAPER}"/><path d="M186 102h26v28h-26z" fill="#efe0c4"/><path d="M102 103l9-15h98l9 15z" fill="#e8543c"/><path d="M190 88h19l9 15h-20z" fill="#c23c27"/><path d="M106 97h108" stroke="#c23c27" stroke-width="1"/>
          <path d="M151 130v-20q0-9 9-9t9 9v20z" fill="#2386e0"/><circle cx="160" cy="111" r="3.600" fill="#ffe07a"/><circle cx="165.500" cy="121" r="1.200" fill="#ffce1f"/>
          ${pane(121.5, 'w0')}${pane(139.5, 'w1')}${pane(180.500, 'w2')}${pane(198.500, 'w3')}
          <rect x="128" y="78" width="64" height="12" rx="3" fill="#7b46c9"/><text x="160" y="87" fill="#fff" font-family="Grandstander, sans-serif" font-weight="900" font-size="7.600" text-anchor="middle">Spectrum Sitters</text>
          <path d="M-80 129q90-7 190 0t290-2v140H-80z" fill="#59a94a"/><path d="M226 140q4-9 28-9t26 9z" fill="#f0cb85"/><path d="M222 140h62v6h-62z" fill="#b9774a"/><path d="M262 132l3-9" stroke="#ffce1f" stroke-width="2"/><path d="M262 125q3-6 7-3l-1 6z" fill="#e8382f"/><path d="M150 130h20l12 40h-44z" fill="#e8cf9a"/>
          <g transform="translate(44 139)"><path d="M0 0L10-26 20 0M52 0L62-26 72 0M10-26h52" stroke="#e8382f" stroke-width="2.600" fill="none"/><path d="M26-25v17M40-25v17M23-7h20" stroke="${INK}" stroke-width="1.400"/></g></g>
        ${bulbs.map(([x, y, k], i) => `<circle data-k="bulb${i}" cx="${n2(x)}" cy="${n2(y)}" r="2.100" fill="${HUES[k]}"/>`).join('')}
        ${PEEPERS.map(([x], i) => `<g data-k="peep${i}"><circle cx="${x - 2.6}" cy="113" r="2" fill="#fff"/><circle cx="${x + 2.6}" cy="113" r="2" fill="#fff"/><circle cx="${x - 2.2}" cy="113.300" r="1.050" fill="${INK}"/><circle cx="${x + 3}" cy="113.300" r="1.050" fill="${INK}"/>${both(s => `<ellipse cx="${n2(x + s * 3.3)}" cy="109.300" rx="1.150" ry="1.050" fill="#ffce1f"/><rect x="${n2(x + s * 3.3 - .22)}" y="108.500" width=".44" height="1.600" rx=".2" fill="${INK}"/>`)}</g>`).join('')}`;
    },
    set(P) {                                             // remember every colour, and the grey it will become
      const nums = h => { const v = h.length === 4 ? h.replace(/\w/g, '$&$&') : h; return [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)); };
      const list = [P.far, P.near].flatMap(g => [...g.querySelectorAll('*')]).flatMap(el => ['fill', 'stroke'].filter(a => el.getAttribute(a)?.[0] === '#').map(a => { const from = nums(el.getAttribute(a)), l = from[0] * .3 + from[1] * .59 + from[2] * .11; return { el, a, from, to: [l * .44 + 12, l * .42 + 8, l * .5 + 22] }; }));
      let last = 0; P.grey = p => { if (p === last) return; last = p; list.forEach(o => o.el.setAttribute(o.a, `rgb(${o.from.map((v, i) => Math.round(lerp(v, o.to[i], p))).join()})`)); };
    },
    tick(P, t, b) {
      let grey = 0; const since = k => t - b.hit - k * b.every;
      HUES.forEach((_, k) => {
        const s = since(k), gone = calm ? (s >= 0 ? 1 : 0) : soft(seg(s, 0, .5)), a = n2(50 * (1 - gone)); grey += (calm ? gone : out(seg(s, 0, .4))) / 6;
        // The colour runs down both sides, like paint
        see(P['band' + k], gone < 1); ['arc', 'lit'].forEach(n => P[n + k].setAttribute('stroke-dasharray', `${a} ${n2(100 - 2 * a)} ${a} 0`)); P['arc' + k].setAttribute('stroke', s >= 0 && s < .06 && !calm ? '#ffffff' : HUES[k]);
      });
      P.grey(Math.round(grey * 100) / 100);
      DROPS.forEach((d, i) => { const s = since(d.band) - d.late, p = seg(s, 0, .75), r = BAND(d.band); move(P['drop' + i], 160 + Math.cos(d.a) * r, 118 + Math.sin(d.a) * r + p * p * 60, 0, calm || s <= 0 || p >= 1 ? .001 : 1.3 - p * .7); });
      bulbs.forEach(([, , k], i) => P['bulb' + i].setAttribute('fill', since(k) >= 0 ? '#4b4358' : HUES[k]));
      [1, 2, 3, 4].forEach((k, i) => fade(P['w' + i], since(k) >= 0 ? 1 : 0));
      PEEPERS.forEach(([x, late], i) => { const s = since(5) - .45 - late, open = calm ? (since(5) >= 0 ? 1 : 0) : pop(seg(s, 0, .16)) * (Math.abs(s - .62) < .06 ? .1 : 1); P['peep' + i].setAttribute('transform', `translate(${x} 113) scale(1.250 ${n2(Math.max(.001, open * 1.25))}) translate(${-x} -113)`); });   // naps are over
    },
  };

  // ---------- 9. The door handle
  const TOTS = [['k0', 185, 123.5, 'orange', 1], ['k1', 185.5, 87.5, 'blue', 0], ['k2', 183, 52.5, 'purple', 2]];
  const porthole = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="#512a42"/><circle cx="${x}" cy="${y}" r="${r}" fill="#8791bd"/><path d="M${x - r * .7} ${y + r * .7}L${x + r * .7} ${y - r * .7}" stroke="#a9b2d8" stroke-width="${r * .5}"/>`;
  SPREADS.handle = {
    label: 'A dim corridor and a closed door. The round handle turns, and a small paw in an orange raptor sleeve curls round the edge of the door: soft felt claws, a pink bandage, and one little finger poking out through a hole. Then three toddlers in raptor onesies lean out, beaming.', still: [.4, 3.9],
    draw: () => `<g data-k="cam">${bg('#42365a')}<path d="M-80-60H84V134L-80 220z" fill="#352a4b"/><path d="M400-60H226V134l174 86z" fill="#2e2442"/><path d="M-80 220L84 134h142l174 86v60H-80z" fill="#251b38"/><path d="M84 134h142l44 24H40z" fill="#2e2346"/>
      <path d="M-80 96L84 92v6L-80 108zM400 98L226 92v6l174 12z" fill="#52446b"/>${[[8, '#7a4a62'], [36, '#46608a'], [62, '#7c6a4a']].map(([x, c], i) => `<g transform="translate(${x} ${101 - i * 1.5}) scale(${1.1 - i * .15})"><circle r="2" fill="#8f82a8"/><path d="M-8 4q8-6 16 0l2 26q-10 4-20 0z" fill="${c}"/><path d="M2 1q4 1 6 3l2 26-7 1z" fill="#2b1637" opacity=".25"/></g>`).join('')}
      <g transform="translate(262 64)"><path d="M-14-14l34-4v30l-34-1z" fill="#cfc3da"/><path d="M-8 4q6-14 12-4t12-6" stroke="#7a4a62" stroke-width="2.500" fill="none" stroke-linecap="round"/></g>
      <path d="M104 4h104v130h-104z" fill="#6a5a86"/><path d="M202 4h6v130h-6z" fill="#524470"/><rect x="110" y="10" width="92" height="124" fill="#e6ecff"/><rect x="110" y="10" width="92" height="124" fill="#ffe9b0" opacity=".45"/>
      ${clip('M110 0H228V134H110z', TOTS.slice().reverse().map(([n, , , who, st], i) => `<g>${tot(n, who, st, n === 'k2' ? 'awake' : 'glee')}</g>${i === 1 ? `<path data-k="sleeve" d="M0-9q9 1 9 10l1 40H-6V-9z" fill="${SUITS.orange[3]}"/>` : ''}`).join(''))}
      <path d="M202 10h26v124h-26z" fill="#42365a"/><path d="M202 4h6v130h-6z" fill="#524470"/><path d="M200.500 10h2v124h-2z" fill="#8f7fb0"/>
      <g data-k="leaf"><rect x="110" y="10" width="92" height="124" fill="#7d4560"/><rect x="193" y="10" width="9" height="124" fill="#663650"/><path d="M110 10h92v3h-92z" fill="#93566f"/><rect x="122" y="92" width="58" height="34" rx="4" fill="#6d3a54"/><path d="M122 122v-26q0-4 4-4h50" stroke="#93566f" stroke-width="1.500" fill="none"/>${porthole(152, 48, 21)}${clip('M131 48a21 21 0 1 0 42 0a21 21 0 1 0-42 0z', `<g data-k="passer"><g fill="#4d4676">${ghost(0, 0, 1)}<path d="M-12 40V9h24v31z"/></g>${both(s => `<circle cx="${s * 8}" cy="-17.500" r="3.100" fill="#ffe07a"/><ellipse cx="${s * 7.8}" cy="-17.400" rx=".9" ry="2.200" fill="${INK}"/>`)}<ellipse rx="10.800" ry="10.300" fill="#2f2a52"/><path d="M-10.500-9l1.300 4 2.200-4zM-3.500-10.500l1.700 4 1.700-4zM3.500-10.500l1.700 4 2-3.600z" fill="#c3c9ec"/>${both(s => `<circle cx="${s * 4.4}" cy="-1" r="3.700" fill="#fff"/><circle cx="${s * 4.4 + 1}" cy="-.7" r="2" fill="${INK}"/>`)}</g>${tot('w', 'pink', 0, 'glee')}<ellipse data-k="fog" rx="8" ry="5.500" fill="#fff"/>`)}</g>
      <path data-k="spill" d="M0 0" fill="#fff3cf" opacity=".5"/><path data-k="crackline" stroke="#fffbe8" stroke-width="1.500"/>
      <rect x="112" y="132" width="88" height="2.600" fill="#fff3cf"/><g data-k="foot0"><rect x="0" y="131.500" width="9" height="3.400" fill="#2b1637"/></g><g data-k="foot1"><rect x="0" y="131.500" width="7" height="3.400" fill="#2b1637"/></g><path d="M112 134.600h88l22 14H90z" fill="#fff3cf" opacity=".13"/>
      <g data-k="knob"><ellipse cx="2" cy="3" rx="12.500" ry="12.500" fill="${INK}" opacity=".35"/><circle r="11.500" fill="#b98a1e"/><circle r="11.500" fill="#000" opacity=".12"/><g data-k="turn">${Array.from({ length: 14 }, (_, i) => `<circle cx="${n2(Math.cos(i * Math.PI / 7) * 9.6)}" cy="${n2(Math.sin(i * Math.PI / 7) * 9.6)}" r="1.900" fill="#f0c348"/>`).join('')}<circle r="9.900" fill="#f0c348"/><circle r="7" fill="#dca62c"/><path d="M-1.700-4.600h3.400v9.200h-3.400z" fill="#6d4a0c"/></g><path d="M-6.500-4.500q2-3.500 5.500-4.500" stroke="#fff6cf" stroke-width="1.900" stroke-linecap="round" fill="none"/></g>
      <g data-k="creak"><path d="M-16-7q-5 7 0 14M-20-10q-7 10 0 20" stroke="#cfc3da" stroke-width="1.500" fill="none" stroke-linecap="round"/></g>
      <g data-k="hand"><path d="M-2-12.500q9 1 9 13T-2 14z" fill="${SUITS.orange[2]}"/><path d="M3-10.500q4 2.500 4 11T-1 13.700q5-3 5-12 0-8-1-12.200z" fill="${SUITS.orange[3]}"/>${[0, 1, 2, 3].map(i => { const y = -9.300 + i * 6.600; return `<g data-k="fing${i}">${i === 2 ? `<rect x="-13" y="${y - 2.500}" width="14" height="5" rx="2.500" fill="#f2b284"/><rect x="-12.300" y="${y - 1.600}" width="3.200" height="2.900" rx="1.400" fill="#ffdcc4"/><path d="M-8 ${y + .6}q1 .8 1.900 0" stroke="#d98f63" stroke-width=".8" fill="none"/>` : `<g data-k="claw${i}"><path d="M-7 ${y - 2.300}q-8-.8-10.200 5.500 4.500-2.200 10.200-1z" fill="${CLAW}" stroke="${CLAW}" stroke-width="1.700" stroke-linejoin="round"/><path d="M-16.400 ${y + 3}q4.200-1.900 9.400-.6" stroke="#e6cfa0" stroke-width="1.200" stroke-linecap="round" fill="none"/></g>`}
        <rect x="${i === 2 ? -5.500 : -9.500}" y="${y - 3.150}" width="${i === 2 ? 11 : 15}" height="6.300" rx="${i === 2 ? 1.6 : 3.1}" fill="${SUITS.orange[2]}"/><path d="M${i === 2 ? -5.200 : -8} ${y + 2.300}H4" stroke="${SUITS.orange[3]}" stroke-width="1.300" stroke-linecap="round"/>${i === 2 ? `<path d="M-5.300 ${y - 2.700}l1.300 1.300-1.300 1.300 1.300 1.300-1.300 1.300" stroke="${SUITS.orange[3]}" stroke-width="1" fill="none"/>` : `<path d="M-7.300 ${y - 2.200}q-1.300 2.200 0 4.200" stroke="${PAPER}" stroke-width=".8" stroke-dasharray="1 .8" fill="none"/>`}</g>`; }).join('')}<g data-k="plaster"><rect x="-4" y="-6.200" width="5.200" height="6.800" rx="1" fill="#ff7eb0"/><circle cx="-1.400" cy="-2.800" r="1" fill="#fff"/></g></g></g>`,
    tick(P, t, b) {
      const zoom = calm ? (t < b.hit ? 0 : 1) : soft(seg(t, .2, 1.7)), room = soft(seg(t, 3.1, 3.6)), fit = Math.min(1.24, (view[1] - view[0]) / 111), z = lerp(lerp(.94, 1.5, zoom), fit, room), fx = lerp(lerp(156, 180, zoom), 173, room), fy = lerp(lerp(72, 87, zoom), Math.min(82, 23 + (82 - view[0]) / fit), room),   // in on the claws, then back out to fit three hoods, crests and all
        rumble = calm ? 0 : ring(t, 2.62, 40, 6) * 1.2;
      P.cam.setAttribute('transform', `translate(${n2(160 + rumble)} 82) scale(${z.toFixed(4)}) translate(${n2(-fx)} ${n2(-fy)})`);
      // Little feet pass the gap under the door
      const f = seg(t, .1, 1.1); move(P.foot0, 128 + f * 44); move(P.foot1, 142 + f * 44 + Math.sin(t * 14) * 3);
      // A try, a slip, then all the way round
      const turn = 34 * soft(seg(t, b.hit, b.hit + .45)) - 24 * soft(seg(t, b.hit + .5, b.hit + .65)) + 86 * soft(seg(t, b.hit + .75, b.hit + 1.3)), open = soft(seg(t, 2.5, 2.9)) * .13 + soft(seg(t, 3.1, 3.5)) * .24, sx = 1 - open, edge = 110 + 92 * sx;
      P.leaf.setAttribute('transform', `translate(110 0) scale(${sx.toFixed(4)} 1) translate(-110 0)`); move(P.knob, edge - 17, 82); move(P.turn, 0, 0, turn);
      P.crackline.setAttribute('d', `M${n2(edge)} 10V134`); fade(P.crackline, open * 12); P.spill.setAttribute('d', `M${n2(edge)} 134H202l${n2(30 + open * 60)} 30H${n2(edge - 6)}z`); fade(P.spill, open * 3);
      const turning = t > b.hit && t < b.hit + 1.3 && !calm; move(P.creak, edge - 17, 82, 0, 1 + Math.sin(t * 20) * .05); fade(P.creak, turning ? .5 + .5 * Math.sin(t * 13) : 0);
      // Somebody small goes past the round window with those feet, and stops to breathe on the glass. At the end there is a face in it
      const by = calm ? .5 : f < .4 ? f : f < .75 ? .4 + (f - .4) * .5 : .575 + (f - .75) * 2.4; move(P.passer, 118 + by * 68, 62 + (calm ? 0 : Math.abs(Math.sin(t * 9)) * -2.5), calm ? -8 : -3 + Math.sin(t * 9) * 5, .84); see(P.passer, t < 1.3); see(P.foot0, t < 2.5); see(P.foot1, t < 2.5);
      const peer = pop(seg(t, 3.5, 3.85)), puff = t < 2 ? seg(t, .55, .75) * (1 - seg(t, .9, 1.9)) : (calm ? .5 : .5 + .5 * Math.sin(t * 2.2 - 1)) * peer; move(P.w, 150, lerp(92, 53, peer), calm ? -6 : -6 + Math.sin(t * 2.2) * 3, .98); see(P.w, t > 2.5); see(P.wblink, !calm && t % 2.7 < .09); move(P.wlook, 1.3, .3); move(P.fog, t < 2 ? 160 : 152, t < 2 ? 67 : 63, 0, .6 + puff * .5); fade(P.fog, puff * (t < 2 ? .6 : .3));
      // Three felt claws and one bare finger, one after another. The last claw is all stuffing: it flops. Then the first one goes tap, tap, tap, like somebody who has seen the movie
      const reach = seg(t, 2.62, 2.75), tap = t < 4.4 || calm ? 0 : Math.max(0, Math.sin(seg((t - 4.4) % 2.6, 0, .9) * Math.PI * 6)); see(P.hand, reach > 0); move(P.hand, edge, 107); see(P.sleeve, reach > 0); move(P.sleeve, edge, 107); [0, 1, 2, 3].forEach(i => { const p = pop(seg(t, 2.7 + i * .11, 2.9 + i * .11)); move(P['fing' + i], (1 - p) * 13, 0, 0, Math.max(.01, p), 1); if (i === 1) move(P.plaster, (1 - p) * 13, 0, 0, Math.max(.01, p), 1); });
      P.claw0.setAttribute('transform', `rotate(${n2(tap * 26)} -5 -9.300)`); P.claw3.setAttribute('transform', `rotate(${n2(-46 * soft(seg(t, 3.2, 3.4)) + (calm ? 0 : ring(t, 3.3, 17, 3.5) * 26))} -7 10.500)`);
      TOTS.forEach(([n, x, y], i) => { const p = pop(seg(t, 3.25 + i * .16, 3.55 + i * .16)), blink = Math.abs(t - 3.95 - i * .06) < .05 && !calm; move(P[n], lerp(218, x, p), y, lerp(20, [-13, 4, -5][i], p) + (calm ? 0 : Math.sin(t * 6 + i * 2) * 2 * p), .88); see(P[n + 'blink'], blink); move(P[n + 'look'], -1.1, .2); see(P[n], p > 0); });
    },
  };

  // ---------- 10. Unc Al holds the door
  const MOB = [['m0', 199, 53, 'teal', 0], ['m1', 220, 45, 'purple', 2], ['m2', 203, 132.3, 'orange', 1]];
  // A little raptor mitten holding on to the door: soft sleeve, three felt claws
  const tinyHand = (n, who) => { const [, , suit, deep] = SUITS[who]; return `<g data-k="${n}"><path d="M0-8q6 1 6 8t-6 8z" fill="${deep}"/>${[0, 1, 2].map(i => { const y = -5.200 + i * 5.200; return `<path d="M-5 ${y - 2}q-5.500-.4-7 3.800 3-1.400 7-.6z" fill="${CLAW}" stroke="${CLAW}" stroke-width="1.300" stroke-linejoin="round"/><rect x="-7" y="${y - 2.500}" width="10.500" height="5" rx="2.500" fill="${suit}"/><path d="M-1.500 ${y + 1.700}h4" stroke="${deep}" stroke-width="1" stroke-linecap="round"/>`; }).join('')}</g>`; };
  // When the mouth moves, and how wide. "Billybob. What did you DO?" and then "...Never mind. How are you with computers?"
  const WORDS = [[.75, .5], [.95, .4], [1.15, .7], [1.75, .6], [1.98, .4], [2.2, .5], [2.5, 1.5, .26], [3.6, .4], [3.8, .3], [4.05, .45], [4.8, .45], [5, .3], [5.17, .45], [5.4, .3], [5.6, .5], [5.8, .4], [5.98, .3]];
  const HEAVES = [1.35, 2.1, 3, 4.35, 5.25, 6.35], CHOMPS = [[1.6, 1], [2.95, .7], [4.2, 1], [6.1, 1.2]];
  const AL = { x: 81, y: 26, s: .93 };                    // where Unc Al's 100 x 100 box sits
  SPREADS.call = {
    label: 'Unc Al holds the door shut with his back. Toddlers in raptor onesies squeeze round it with felt claws on the door, and Marr, in the only T. rex onesie, has one tiny claw in the big black beard. Unc Al speaks into the radio.', still: (t, b) => t < b.then[0] ? 2.75 : 6.7,
    draw: ART => `<g data-k="cam">${bg('#42365a')}<path d="M-80-60H58V156l-138 76z" fill="#352a4b"/><path d="M400-60H244V156l156 80z" fill="#2e2442"/><path d="M-80 232l138-76h186l156 80v60H-80z" fill="#251b38"/><path d="M-80 88L58 84v7L-80 101zM400 90L244 84v7l156 12z" fill="#52446b"/>
      <g transform="translate(276 60)"><path d="M-14-14l34-4v30l-34-1z" fill="#cfc3da"/><path d="M-8 4q6-14 12-4t12-6" stroke="#7a4a62" stroke-width="2.500" fill="none" stroke-linecap="round"/></g>${[[-2, '#7a4a62', 1.3], [34, '#46608a', 1.15]].map(([x, c, k]) => `<g transform="translate(${x} 93) scale(${k})"><circle r="2" fill="#8f82a8"/><path d="M-8 4q8-6 16 0l2 26q-10 4-20 0z" fill="${c}"/><path d="M2 1q4 1 6 3l2 26-7 1z" fill="${INK}" opacity=".25"/></g>`).join('')}
      <path d="M72 0h166v156H72z" fill="#6a5a86"/><rect x="79" y="8" width="152" height="148" fill="#fff1c6"/><g fill="#f5d999">${ghost(178, 46, .92, -8)}${ghost(152, 58, .9)}<path d="M130 156V82q8-14 24-12 8-14 24-14 6-14 22-14 20 0 31 12V156z"/></g>
      ${clip('M79 0H238V156H79z', [1, 0, 2].map(i => { const [n, , , who, st] = MOB[i]; return (i === 2 ? `<g fill="#e9c27a">${ghost(163, 94, .9, 6)}${ghost(190, 102, .9, -5)}${ghost(219, 104, .9, 8)}<path d="M140 156v-40q8-22 24-20 8 12 20 12 12 0 16 6 8 8 31 4v38z"/><path d="M176 156v-32q2-10 14-10 12 2 20 2 21 0 21 12v28z"/></g><g data-k="m2body"><path transform="translate(0 -8)" d="M4 30q18 1 19-13 .5-7 5-9-1 5-.5 10Q26 36 4 36z" fill="${SUITS.orange[3]}"/><path d="M20 18l5 3.500M22.500 9l5 1.500" stroke="${SUITS.orange[2]}" stroke-width="2.200"/></g>` : '') + (i === 2 ? '' : tot(n, who, st, 'glee')); }).join(''))}<path d="M238 0h12v156h-12z" fill="#42365a"/><path d="M231 0h7v156h-7z" fill="#524470"/>
      <g data-k="leaf"><rect x="79" y="8" width="106" height="148" fill="#7d4560"/><rect x="175" y="8" width="10" height="148" fill="#663650"/><path d="M79 8h106v3H79z" fill="#93566f"/>${porthole(103, 36, 14)}${clip('M89 36a14 14 0 1 0 28 0a14 14 0 1 0-28 0z', tot('w', 'pink', 0, 'glee'))}<rect x="90" y="82" width="76" height="60" rx="4" fill="#6d3a54"/><path d="M184.300 8v148" stroke="#b98a9c" stroke-width="1.500"/></g>
      <path data-k="shadow" d="M112 150q-4-60 30-84 30 10 30 84z" fill="${INK}" opacity=".3"/>
      ${tinyHand('g0', 'teal')}${tinyHand('g1', 'orange')}
      <g data-k="bang"><path d="M91 60l-11-8M86 76l-13-3M88 93l-12 3M165 46l9-9" stroke="${PAPER}" stroke-width="3" stroke-linecap="round"/></g>
      <g data-k="al"><g transform="translate(${AL.x} ${AL.y}) scale(${AL.s})"><path d="M12 152q-3-50 8-66 6-9 19-11h22q17 2 24 13 8 14 6 64z" fill="#6b4a35"/><path d="M63 75q17 2 23 13 8 14 6 64H72q4-54-9-77z" fill="#59392a"/><path d="M37 74l13 34 13-34z" fill="${PAPER}"/><path d="M46.500 80h7l3.500 26-7 9-7-9z" fill="#c43a4b"/><path d="M45 78l5 3.500 5-3.500v7l-5-2.500-5 2.500z" fill="#a92f41"/><path d="M37 74l-6 9 9 4 8 32M63 74l6 9-9 4-8 32" fill="#7d583f"/><path d="M22 96l12 30M30 92l12 28M78 96l-10 30" stroke="#7d583f" stroke-width="1.100"/><path d="M68 100l9-2 2 9h-10z" fill="#ffce1f"/>${alHead('a')}</g></g>
      <path data-k="tug0" stroke="#1f7031" stroke-width="9" stroke-linecap="round" fill="none"/><path data-k="tug" stroke="#5fd077" stroke-width="6.400" stroke-linecap="round" fill="none"/><g data-k="grip"><circle r="4" fill="#5fd077"/><path d="M-1-4l-7.500 0 5.500 4.200zM-2.500 0l-6 4 7.500.6z" fill="#fff3dc"/></g>
      ${clip('M-80-60H231V260H-80z', `<g data-k="marr"><g transform="translate(-36.600 -29) scale(.3)">${marrHood(ART, 'marrhead')}</g></g>`)}${clip('M79 0H231V156H79z', tot('m2', 'orange', 1, 'glee'))}
      <g data-k="talk"><path data-k="arm" stroke="#6b4a35" stroke-width="15" fill="none" stroke-linecap="round"/><path data-k="armfold" stroke="#59392a" stroke-width="1.500" fill="none" stroke-linecap="round"/><g data-k="radio"><g transform="translate(-81 -86)"><rect x="74" y="66" width="17" height="31" rx="4" fill="${INK}"/><rect x="77" y="50" width="3.400" height="18" rx="1.700" fill="${INK}"/><circle cx="78.700" cy="50" r="2.600" fill="#e8382f"/><rect x="77" y="70" width="11" height="8" rx="1.600" fill="#7cc6ee"/><path d="M73 86q9-4 19 0v9q-10 4-19 0z" fill="#d29a68"/><path d="M74 90.500h17" stroke="#b97f4e" stroke-width="1.400"/></g><g data-k="waves"><path d="M-7-35q-5 3-4 8M-11-40q-9 6-7 15M-15-45q-13 9-10 22" stroke="#ffce1f" stroke-width="2" fill="none" stroke-linecap="round"/></g></g></g>
      </g>`,
    tick(P, t, b) {
      const s = t - b.hit, land = calm ? 1 : into(seg(t, 0, b.hit)), hit = t >= b.hit || calm, soften = soft(seg(t, b.then[0] - .1, b.then[0] + .5)), hope = soft(seg(t, 4.5, 5.3));
      const pulse = (at, w) => calm ? 0 : Math.exp(-(((t - at) / w) ** 2)), heave = HEAVES.reduce((n, at) => n + pulse(at, .11), 0);     // the door jumps every time the toddlers push together
      const shake = calm || !hit ? 0 : Math.exp(-s * 6) * 4.5; fit = Math.min(1, (view[1] - view[0]) / 126); P.cam.setAttribute('transform', `translate(${n2(160 + Math.sin(s * 63) * shake)} ${n2(100 + Math.cos(s * 51) * shake * .7)}) scale(${fit.toFixed(4)}) translate(-160 ${n2(-Math.min(100, 15.5 + (100 - view[0]) / fit))})`);   // on a wide, short page, step back until the crests fit
      const edge = lerp(132, 185, land) - heave * 4 + (calm ? 0 : ring(t, b.hit, 34, 7) * 3); P.leaf.setAttribute('transform', `translate(79 0) scale(${((edge - 79) / 106).toFixed(4)} 1) translate(-79 0)`);
      const squeeze = (185 - edge) * .55; MOB.forEach(([n, x, y], i) => { const w = calm ? 0 : Math.sin(t * 7 + i * 2); if (i === 2) move(P.m2body, x - squeeze, y + w * .5 - heave * 2); move(P[n], x - squeeze, y + w * 1.3 - heave * 2, (calm ? i * 6 - 6 : w * 5) + (i - 1) * 4, [.92, .84, .74][i]); see(P[n + 'blink'], !calm && ((t + i * .7) % 1.9) < .09); move(P[n + 'look'], -1.300, .3 + (i < 2 ? .8 : -.4)); });
      move(P.w, 101, 43 + (calm ? 0 : Math.sin(t * 5) * 1.2 - heave * 2), 6, .72); see(P.wblink, !calm && (t + 1) % 2.3 < .09); move(P.wlook, 1.4, .8);
      [[62, 0], [127, 1]].forEach(([y, i]) => move(P['g' + i], edge, y + (calm ? 0 : Math.sin(t * 6 + i)), 0, 1.05));
      const ax = lerp(-130, 0, land) - heave * 3.5, lean = lerp(-12, 5, land) - heave * 2 - soften * 3; P.al.setAttribute('transform', `translate(${n2(ax)} 0) rotate(${n2(lean)} 146 150)`); P.shadow.setAttribute('transform', `translate(${n2(ax + 6)} 0)`);
      // Marr: jaws first round the door, and one tiny claw in the beard
      const chomp = calm ? .35 : CHOMPS.reduce((n, [at, size]) => n + size * (pulse(at, .16) + pulse(at + .42, .12) * .7), 0), wob = calm ? 0 : Math.sin(t * 5.2), arrive = calm ? 1 : pop(seg(t, b.hit + .1, b.hit + .45));
      move(P.marr, lerp(262, 199, arrive) - squeeze - chomp * 1.5, 88 - heave * 2 + wob * .8, lerp(20, -7, arrive) + wob * 2 - chomp * 5); move(P.marrheadtop, 0, 2 - chomp * 17, 0); move(P.marrheadjaw, 0, chomp * 9);
      const tug = calm ? .7 : .5 + .5 * Math.sin(t * 5.2), tx = 73 + tug * 8, ty = 85 - tug * 4; beard(P, 'a', tx, ty);
      const th = lean * Math.PI / 180, bx = AL.x + tx * AL.s - 146, by = AL.y + ty * AL.s - 150, gx = 146 + ax + bx * Math.cos(th) - by * Math.sin(th), gy = 150 + bx * Math.sin(th) + by * Math.cos(th);      // the beard's tip, through the lean
      move(P.grip, gx + 3, gy - 1, -8); [P.grip, P.tug, P.tug0].forEach(el => see(el, hit && arrive > .8)); [P.tug, P.tug0].forEach(el => limb(el, 182 - squeeze, 113, 167 - squeeze, 121, gx + 5, gy + 1));
      // Speaking into the radio
      const raise = calm ? 1 : pop(seg(t, .5, .75)), rx = lerp(98, 105, raise) + soften * 1.5, ry = lerp(145, 98, raise) - soften * 2; move(P.talk, ax); limb(P.arm, 104, 117, 88, 153, rx - 1, ry + 14); P.armfold.setAttribute('d', `M${n2(rx - 7)} ${n2(ry + 13)}q6 3 13 0`); move(P.radio, rx, ry, lerp(-30, -9, raise) + soften * 5, 1.1);
      let open = 0; WORDS.forEach(([w, size, long = .085]) => { open = Math.max(open, size * Math.exp(-(((t - w - long) / long) ** 2))); }); if (calm) open = soften ? .5 : 1.4;
      fade(P.waves, open > .15 ? 1 : 0); const big = clamp((open - .75) / .7), strain = clamp(heave, 0, 1);
      // Accusing. Then a breath out and a look at the door. Then the most hopeful eyebrows in the building.
      const accuse = mix(face({ px: -.9, py: .4, bu: -.6 - strain, bt: 13 + strain * 6, lid: .16 + strain * .35, w: 7, c: 0, o: 2 + open * 8, th: 1.800, rd: .8 }), face({ px: 0, py: .2, ps: .72, bu: 3, bt: 9, w: 7.5, c: -2, o: 16, th: 3, rd: 1 }), big);
      const sigh = face({ px: t > 4.2 ? 2 : -1.6, py: t > 4.2 ? .2 : 1.2, bu: 2, bt: -11, lid: .22 + strain * .3, w: 5.5, c: -1, o: 1.5 + open * 7, th: 1, rd: .8 }), hopeful = face({ px: -1.2, py: .1, ps: 1.16, bu: 4 + (calm ? 0 : Math.max(0, Math.sin(t * 6.5)) * 1.6 * seg(t, 6, 6.3)), bt: -15, low: .13, w: 9.5, c: 4.5, o: 3.5 + open * 7, th: 2.6, rd: .7, my: -1 });
      act(P, 'a', 'al', mix(mix(accuse, sigh, soften), hopeful, hope)); move(P.atache, 0, -hope * .8);
      const hop = (calm ? 0 : Math.abs(ring(t, b.hit, 9, 2.6)) * 13) + heave * 3 + 2 + soften * 1.5; P.ahat.setAttribute('transform', `translate(0 ${n2(-hop)}) rotate(${n2(5 - soften * 4 + (calm ? 0 : ring(t, b.hit, 9, 3) * 12))} 50 30)`); P.aspecs.setAttribute('transform', 'rotate(3 50 45)');
      fade(P.bang, calm || !hit ? 0 : 1 - seg(s, .1, .4));
    },
  };

  // ---------- the book: pages, turning, and paper
  window.makeBook = ({ box, ART, calm: still }) => {
    calm = still;
    const root = document.createElement('div'), css = 'position:absolute;inset:0;'; let page = null, old = null, now = null, P = {}, beat = null, back = false;
    root.style.cssText = css + 'overflow:hidden;perspective:1700px;background:#e8dcc4'; box.append(root);
    // A little paper grain, drawn once
    const grain = document.createElement('canvas'), n = 160; grain.width = grain.height = n; const g = grain.getContext('2d'), px = g?.createImageData(n, n);
    if (px) { for (let i = 0; i < n * n; i++) { const v = Math.random(), dark = v < .5; px.data.set(dark ? [60, 30, 40, 17 * Math.random()] : [255, 250, 235, 19 * Math.random()], i * 4); } g.putImageData(px, 0, 0); }
    const paper = document.createElement('div'); paper.style.cssText = css + `pointer-events:none;z-index:3;background:url(${px ? grain.toDataURL() : ''})`; root.append(paper);
    // Less motion: one good moment, or one before the hit and one after it (null = this spread keeps its own time)
    const stillAt = (s, t) => s === null ? t : Array.isArray(s) ? s[t < beat.hit ? 0 : 1] : typeof s === 'function' ? s(t, beat) : s;
    // Which rows of the picture can be seen: a wide, short page crops the top, and the caption covers the bottom
    const cap = document.getElementById('cap'), measure = () => {
      const w = root.clientWidth, h = root.clientHeight; if (!w || !h) return;
      const k = Math.max(w / 320, h / 200), top = 100 - h / 2 / k, under = cap ? cap.getBoundingClientRect().top - root.getBoundingClientRect().top : h; goal = [top, under > h * .3 && under < h ? top + under / k : top + h / k];
    }, watch = window.ResizeObserver && new ResizeObserver(measure); let goal = [0, 200]; watch?.observe(root); if (cap) watch?.observe(cap);
    const TURN = .42, drop = el => { el?.remove(); return null; };
    return {
      show(i, b, turnBack) {
        old = drop(old); back = !!turnBack; if (page && !calm) { old = page; old.style.zIndex = back ? 1 : 2; old.style.transform = ''; } else drop(page);
        beat = b; now = SPREADS[b.id]; page = document.createElement('div'); page.style.cssText = css + 'transform-origin:0 50%;z-index:' + (back ? 2 : 1);
        page.innerHTML = `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${now.label.replace(/"/g, '&quot;')}" style="${css}width:100%;height:100%;display:block">${now.draw(ART)}</svg><div style="${css}opacity:0;background:linear-gradient(90deg,#2b1637 0,#2b163733 60%,#2b163766)"></div>`;
        root.append(page); P = {}; page.querySelectorAll('[data-k]').forEach(el => { P[el.dataset.k] = el; }); now.set?.(P); measure(); view = [...goal];
      },
      tick(t) {
        if (!now) return; view = view.map((v, i) => calm || Math.abs(goal[i] - v) < .1 ? goal[i] : lerp(v, goal[i], .12));
        now.tick(P, calm ? stillAt(now.still, t) : t, beat);
        if (!old) return;
        const p = soft(seg(t, 0, back ? TURN : now.turn ?? TURN)); if (p >= 1) { old = drop(old); page.style.transform = ''; page.lastChild.style.opacity = 0; return; }
        if (back) { page.style.transform = `rotateY(${n2((p - 1) * 92)}deg)`; page.lastChild.style.opacity = n2((1 - p) * .55); old.lastChild.style.opacity = n2(p * .5); return; }   // turning back: the earlier page folds in over this one
        old.style.transform = `rotateY(${n2(-p * 92)}deg)`; old.lastChild.style.opacity = n2(p * .55); page.lastChild.style.opacity = n2((1 - p) * .5);
      },
      end() { watch?.disconnect(); root.remove(); page = old = now = null; P = {}; },
    };
  };
  let calm = false, view = [0, 200];                      // view: the first and last row of the picture that can be seen
})();
