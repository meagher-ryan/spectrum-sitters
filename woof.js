// The corgi's bark, built one sample at a time like Marr's roar in rawr.js, but round, soft and very short: "woof".
// Lips closed (W), a wide OO that jumps up and falls down again, and a little puff of air at the end (F).
window.makeWoof = (rate, kind = 0) => {
  // three barks: the usual one, a high eager one, and a low one that is trying to sound big. secs, then the pitch at the start, the top and the end
  const [secs, a, b, c, open] = [[.2, 250, 430, 205, 1], [.17, 300, 540, 270, 1.120], [.23, 205, 335, 160, .880]][kind];
  const n = Math.floor(rate * secs), out = new Float32Array(n), TAU = Math.PI * 2;
  const line = pts => k => { let i = 1; while (i < pts.length - 1 && k > pts[i][0]) i++; const [p, x] = pts[i - 1], [q, y] = pts[i], u = Math.min(1, Math.max(0, (k - p) / (q - p))); return x + (y - x) * u * u * (3 - 2 * u); };
  const pitch = line([[0, a], [.27, b], [.72, c], [1, c * .9]]), loud = line([[0, 0], [.1, .55], [.26, 1], [.52, .7], [.76, .12], [1, 0]]), puff = line([[0, 0], [.55, 0], [.76, 1], [1, 0]]);
  const wide = line([[0, 340], [.28, 720], [.6, 480], [1, 300]]), tone2 = line([[0, 700], [.28, 1250], [.6, 880], [1, 640]]);   // the two resonances of the mouth
  const mouths = [{ f: wide, q: 4.500, g: 1 }, { f: tone2, q: 6, g: .32 }].map(m => ({ ...m, lo: 0, band: 0 }));
  let p = 0, seed = 7 + kind, air = 0, air2 = 0, s = 0;
  for (let i = 0; i < n; i++) {
    const k = i / n, f = pitch(k) * open; p = (p + f / rate) % 1; seed = seed * 16807 % 2147483647; const hiss = seed / 1073741823 - 1;
    // a round throat: a few overtones and no buzz
    const throat = Math.sin(TAU * p) + .5 * Math.sin(TAU * 2 * p) + .26 * Math.sin(TAU * 3 * p) + .12 * Math.sin(TAU * 4 * p) + hiss * .07;
    let y = Math.sin(TAU * p) * .5; for (const m of mouths) { const w = 2 * Math.sin(Math.PI * m.f(k) * open / rate); m.lo += w * m.band; const hi = throat - m.lo - m.band / m.q; m.band += w * hi; y += m.band * m.g / m.q * 1.700; }
    air += (hiss - air) * .28; air2 += (air - air2) * .06;                                                        // breath with neither rumble nor hiss in it
    s += (Math.tanh(y * .9) * loud(k) + (air - air2) * .16 * puff(k) - s) * Math.min(.9, TAU * 3600 / rate);     // and the edge taken off
    out[i] = s;
  }
  return out;
};
