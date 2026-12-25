// The original and the door tunes as one player. door(p) follows the door: the original down to 50, then "Hold the door!" (tune 3), version A or B.
// The original is back at 54, so it never flickers. Tunes 1 and 2, the slow build-up, are not used now: LINE = [75, 50, 25] brings them back.
window.makeDoorMusic = (ctx, out, takes) => {
  const song = window.makeMusic(ctx, out), books = takes.map(f => f(ctx, out)), all = [song, ...books], LINE = [50, 50, 50];
  let book = books[0], lv = 0, on = false, wait = 0, last = 0, hear = null;
  const cancel = () => { clearTimeout(wait); wait = 0; }, later = (f, s) => { cancel(); wait = setTimeout(() => { wait = 0; f(); }, Math.max(0, s * 1000)); };
  const sing = () => { song.play(); last = ctx.currentTime + .08; };
  // The original leaves on a beat: stop it after the last note before that beat is planned and before the beat itself is
  const sink = () => { const L = 15 / song.bpm, now = ctx.currentTime; let cut = last - L / 2 - .125; while (cut < now) cut += 4 * L; later(() => { song.stop(); book.play(lv, cut + L / 2 + .125); }, cut - now); };
  const to = n => {
    const was = lv; lv = n; if (!on || n === was) return;
    if (song.playing) { if (!n) cancel(); else if (!wait) sink(); }
    else if (n) { cancel(); book.play(n); }
    else later(sing, book.stop(true) - ctx.currentTime - .08);
  };
  song.onBeat(s => { last = ctx.currentTime; hear?.(s); }); books.forEach(b => b.onBeat(s => hear?.(s)));
  return {
    door(p) { let n = lv; while (n < 3 && p < LINE[n]) n++; while (n && p >= LINE[n - 1] + 4) n--; to(n); return n; },
    take(i) { const old = book; book = books[i]; if (book === old || !on || !lv || !old.playing) return; const bar = old.bar; old.stop(); book.play(lv, 0, bar); },
    play() { if (on) return; on = true; if (lv) book.play(lv); else sing(); },
    stop() { if (!on) return; on = false; cancel(); all.forEach(x => x.stop()); },
    part(...a) { all.forEach(x => x.part(...a)); }, volume(v) { all.forEach(x => x.volume(v)); }, feel(o) { song.feel(o); }, onBeat(f) { hear = f; },
    get playing() { return on; }, get tune() { return lv; }, get bpm() { return lv ? book.bpm[lv - 1] : song.bpm; },
  };
};
