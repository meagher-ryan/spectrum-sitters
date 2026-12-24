// Marr's roar, built one sample at a time like a 1993 sound chip: "RAWWWWR".
// A buzzing throat and some breath go through three mouth shapes (R, then AW, then W, then R), then get crunched to few bits.
window.makeRawr = (rate, secs = 1.45) => {
  const n = Math.floor(rate * secs), out = new Float32Array(n), TAU = Math.PI * 2;
  // [time 0..1, value] lines, smoothed between the points
  const line = pts => k => { let i = 1; while (i < pts.length - 1 && k > pts[i][0]) i++; const [a, x] = pts[i - 1], [b, y] = pts[i], u = Math.min(1, Math.max(0, (k - a) / (b - a))); return x + (y - x) * u * u * (3 - 2 * u); };
  const pitch = line([[0, 74], [.2, 168], [.42, 188], [.7, 140], [1, 58]]);
  const loud = line([[0, 0], [.05, .55], [.2, 1], [.7, .95], [.88, .6], [1, 0]]);
  const rattle = line([[0, 24], [.25, 34], [.75, 30], [1, 15]]);   // the rolling growl
  const depth = line([[0, .85], [.22, .35], [.6, .4], [.85, .8], [1, .9]]);
  const mouths = [   // resonances of the mouth: [pitch line, sharpness, level]
    [line([[0, 330], [.2, 780], [.5, 740], [.76, 470], [1, 360]]), 5, 1],
    [line([[0, 1050], [.2, 1180], [.5, 1090], [.76, 820], [1, 1200]]), 7, .8],
    [line([[0, 1500], [.2, 2600], [.6, 2450], [.8, 1900], [1, 1520]]), 8, .45],
  ].map(([f, q, g]) => ({ f, q, g, lo: 0, band: 0 }));
  let s1 = 0, s2 = 0, chest = 0, p1 = 0, p2 = 0, p3 = 0, lfo = 0, seed = 11, held = 0;
  const hold = Math.max(1, Math.round(rate / 8800));   // each step is held, which gives the crunchy edge
  for (let i = 0; i < n; i++) {
    const k = i / n, f = pitch(k) * (1 + .018 * Math.sin(TAU * 7 * i / rate));
    p1 = (p1 + f / rate) % 1; p2 = (p2 + f * 1.012 / rate) % 1; p3 = (p3 + f * .5 / rate) % 1; lfo = (lfo + rattle(k) / rate) % 1;
    seed = seed * 16807 % 2147483647; const breath = seed / 1073741823 - 1;
    const throat = (p1 * 2 - 1) * .6 + (p2 * 2 - 1) * .5 + (p3 < .5 ? .45 : -.45) + breath * .34;
    const grr = 1 - depth(k) * (.5 - .5 * Math.cos(TAU * lfo)), x = throat * grr;
    chest += (x - chest) * .045; let y = chest * .55;   // the low rumble underneath
    for (const m of mouths) { const w = 2 * Math.sin(Math.PI * Math.min(m.f(k), rate / 6) / rate); m.lo += w * m.band; const hi = x - m.lo - m.band / m.q; m.band += w * hi; y += m.band * m.g / m.q * 2.4; }
    if (i % hold === 0) held = Math.round(Math.tanh(y * 1.7) * 14) / 14;   // about 5 bits
    const soft = Math.min(.9, TAU * 3000 / rate); s1 += (held - s1) * soft; s2 += (s1 - s2) * soft;   // take the hiss off the top
    out[i] = s2 * loud(k);
  }
  return out;
};
