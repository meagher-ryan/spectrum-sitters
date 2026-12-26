// Hold the doors, for devices without 3D: the same scene as in hold.js, played in the terminal. It goes turn by turn and never against a clock, because people type, and some listen.
// makeHoldText({ S, con, ... }) is only called when there is no 3D. console.js asks it what the doors look like and which commands belong on the buttons, and game.js calls tick() on every frame.
// Everything that has to survive a reload is in S.tdoors, as plain JSON: { k: how far each lock is (0, 1, 2 = locked), now: the open door, next: the door whose handle turns, tail: 0 not yet, 1 in the way, 2 it squeaked, 3 out,
// n: doors opened so far, line: which sentence comes next, bad: toddlers who got in, row: how many of them in a row, sq: squeaks, lick and wave: who is at which window }. S.locks always says how many are locked and S.shut which ones, the same as in 3D.
window.makeHoldText = ({ S, con, dirOf, ready, cd, say, queue, tone, fx, nudge, unstick, goal, paint: repaint, win, bark, finger, busy }) => {
  const $ = id => document.getElementById(id), D = dirOf('doors'), PUP = window.STORY.pup, tap = finger ? 'Tap' : 'Type', any = a => a[Math.random() * a.length | 0];

  // ---------- the words. On a narrow phone a line has 36 letters, and an answer may have five lines
  const FIRST = ['al', 'They found the back doors, Billybob! Hold them SHUT!'], JOKE = [['me', 'They can work door handles now?'], ['al', 'Since TUESDAY!']];
  const SHUT = [n => `You push door ${n} shut. Half locked!`, n => `Door ${n} shuts. "Awww!" Half locked!`, n => `You lean on door ${n}. Half locked!`];
  // One for every time a door opens. The number and the claws are always in there, because that's what the player is looking for
  const OPEN = [n => `Uh-oh. Claws in door ${n}!`, n => `Claws in door ${n}! They look sticky.`, n => `Claws in door ${n}! ${PUP} barks. Good boy!`, n => `Claws in door ${n}! And an eye. It winks.`, n => `Claws in door ${n}! Somebody found a stool.`, n => `Claws in door ${n}! They smell like juice.`];
  const TURNS = n => `Door ${n}'s handle is turning.`, CLICK = [n => `CLICK! Door ${n} is locked. Two to go!\nSomebody licks the window.`, n => `CLICK! Door ${n} is locked. One to go!`, n => `CLICK! Door ${n} is locked. All three!\nOne last claw waves goodbye.`];
  const LOCKS = 'I can only lock a door that somebody is holding shut. I\'m a script. I have no arms.';
  const HINTS = {
    claws: n => ['One of those doors has claws in it, Billybob. That\'s the one to hold.', 'A turning handle means that door is NEXT. Claws mean NOW!', `It's door ${n}! ${tap} "hold ${n}".`],
    long: n => ['One door is still open, Billybob, and something long is in the way.', 'Give that door a push, and listen.', `It's door ${n}! ${tap} "hold ${n}".`],
    tail: n => ['It squeaks because there\'s a tail in it. You can\'t shut a door on a tail.', 'Stop holding for a second, and they\'ll pull it out.', `${tap} "let go", then "hold ${n}".`],
  };
  Object.assign(window.CONSOLE_STORY.cmds, {
    hold: ['hold DOOR', 'push a door shut, and keep it shut', 'Do it twice to the same door, and it locks. Unc Al has been doing it since 1954.'],
    let: ['let go', 'let go of a door', 'It\'s the hardest command there is. Ask any parent on the first day.'],
  });
  D.files.find(f => f.act === 'lock').t = 'Locks a door, if somebody is holding it shut.\nDoors: 3\nArms: 0';
  D.enter = FIRST; D.tgoal = 'Three doors, and a lot of claws. Hold them shut!';
  Object.defineProperty(D, 'thints', { get: () => { const t = T(); return !t || t.now === null ? ['Nearly there, Billybob!'] : HINTS[['claws', 'long', 'tail', 'claws'][t.tail]](t.now + 1); } });

  // ---------- the drawing: three doors side by side, each 11 letters wide. Only plain letters, because those have the same width in every font
  // {c:...} is a color (hold-text.css), and # is the number of the door
  const PIC = {
    shut: ' ________  \n|   __   | \n|  (__)  | \n|        | \n|  {n:#}   {i:=o}| \n|________| ',
    turn: ' ________  \n|   __   | \n|  (__)  | \n|        |{h:)}\n|  {n:#}    {h:o}|{h:)}\n|______{h:/}_| ',
    open: ' _____ __  \n|  _  |  | \n| (_) |{e:oo}| \n|    {c:<<<} | \n|  {n:#} {c:<<<} | \n|_____|__| ',
    tail: ' _____ __  \n|  _  |  | \n| (_) |{e:oo}| \n|     |  | \n|  {n:#}  |  | \n|_{t:,~~~~~~}| ',
    lock: ' ________  \n|   __   | \n|  (__){b:[===}\n|      {b:[===}\n|  {n:#}   {b:[===}\n|________| ',
    lick: ' ________  \n|   __   | \n|  (_{t:U}){b:[===}\n|      {b:[===}\n|  {n:#}   {b:[===}\n|________| ',
    wave: ' ________  \n|  ___   | \n| ({w:\\|/}){b:[===}\n|      {b:[===}\n|  {n:#}   {b:[===}\n|________| ',
  };
  const METER = [' [      ]  ', ' [{m:###}   ]  ', ' [{b:LOCKED}]  '], WIDE = 11, plain = t => t.replace(/\{\w:([^}]*)\}/g, '$1'), door = (look, k, n) => `${PIC[look]}\n${METER[k]}`.replace('#', n);
  const KNOWN = new Map(); for (const look in PIC) for (const k of [0, 1, 2]) for (const n of [1, 2, 3]) { const t = door(look, k, n); KNOWN.set(plain(t), [look, t]); }
  const lookOf = i => { const t = T(); return t.k[i] > 1 ? t.lick === i ? 'lick' : t.wave === i ? 'wave' : 'lock' : t.now === i ? t.tail === 1 || t.tail === 2 ? 'tail' : 'open' : t.next === i ? 'turn' : 'shut'; };
  const art = () => { const d = [0, 1, 2].map(i => plain(door(lookOf(i), T().k[i], i + 1)).split('\n')); return d[0].map((r, y) => r + d[1][y] + d[2][y]).join('\n'); };
  // The words that come with it say the same, so a screen reader skips the drawing. The doors in the newest one can be pressed
  const paint = (text, to) => {
    to.querySelectorAll('.doors').forEach(e => e.classList.add('old')); const box = document.createElement('div'), rows = text.split('\n'); box.className = 'doors'; box.dataset.art = text; box.setAttribute('aria-hidden', true);
    [1, 2, 3].forEach(n => {
      const own = rows.map(r => r.slice((n - 1) * WIDE, n * WIDE)).join('\n'), [look, t] = KNOWN.get(own) || ['', own], d = document.createElement('span'); d.className = 'dr ' + look; d.dataset.n = n; let at = 0;
      for (const m of t.matchAll(/\{(\w):([^}]*)\}/g)) { const s = document.createElement('i'); s.className = m[1]; s.textContent = m[2]; d.append(t.slice(at, m.index), s); at = m.index + m[0].length; } d.append(t.slice(at)); box.append(d);
    }); to.append(box);
  };
  const aim = () => goal(`${S().locks} of 3 doors locked. ${T().now === null ? '' : opened()}`.trim());
  // Before the hack nobody has met the doors yet, and "ls /doors" only lists the files. say: also in words, when nothing else says it
  const show = say => { if (!T()) return; con.print(art(), 'doors'); aim(); if (say) con.print(opened()); };

  // ---------- sounds, all from the game's own tones. First what the player does, then what the toddlers do about it
  const hear = {
    shut: () => { tone(84, .22, 'sine', .3, 0, 38); tone(300, .06, 'triangle', .12, 0, 120); }, creak: (at = .5) => { tone(150, .4, 'sawtooth', .04, at, 260); tone(236, .28, 'sawtooth', .03, at + .15, 170); }, rattle: (at = .95) => [0, .09, .21].forEach((t, i) => tone([1500, 1180, 1620][i], .05, 'square', .03, at + t, 700)),
    click: n => { tone(1900, .035, 'square', .09, 0, 500); tone(980, .05, 'square', .08, .035, 240); tone(70, .3, 'sine', .34, .03, 32); [0, 4, 7].forEach((s, i) => tone([392, 494, 587][n] * 2 ** (s / 12), .4, 'triangle', .13, .1 + i * .06)); },
    squeak: () => { tone(1150, .13, 'sine', .1, 0, 1750); tone(1600, .1, 'sine', .07, .12, 1200); }, giggle: () => [0, .11, .22, .36, .47].forEach((at, i) => tone(780 + (i % 2) * 190, .1, 'triangle', .09, at, 980 - i * 40)),
  };

  // ---------- the rules
  // One door is open, and holding that one pushes it shut. The first time its lock fills halfway, the second time it clicks. Then the door whose handle was turning opens, and somebody tries another handle.
  // Eight right answers win it: twice for each door, and two more for the tail in the last one
  const T = () => S().tdoors, here = () => S().mode === 'play' && S().cwd === 'doors' && !!T(), todo = () => [0, 1, 2].filter(i => T().k[i] < 2);
  // The handle to try next: never the open door, and rather one that nobody has met yet. Only the first time it can be either, so not every game goes the same way
  const pick = now => { const t = T(), all = todo().filter(i => i !== now), met = all.filter(i => !t.k[i]); return any(met.length && t.n !== 1 ? met : all) ?? null; };
  const onward = () => { const t = T(), l = todo(); t.now = t.next ?? l[0] ?? null; t.n++; t.next = t.now === null ? null : pick(t.now); if (l.length === 1 && !t.tail) t.tail = 1; };
  const count = () => { const s = S(); s.shut = [0, 1, 2].filter(i => T().k[i] > 1); s.locks = s.shut.length; };
  const begin = () => {
    const s = S(), n = Math.min(3, s.locks || 0), all = [0, 1, 2], had = Array.isArray(s.shut) && s.shut.length === n ? s.shut : [], mix = all.map(i => [had.includes(i) ? -1 : Math.random(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    s.tdoors = { k: [0, 1, 2].map(i => mix.indexOf(i) < n ? 2 : 0), now: null, next: mix[n] ?? null, tail: 0, n: -1, line: Math.random() * OPEN.length | 0, bad: 0, row: 0, sq: 0, lick: null, wave: null }; count(); onward();
  };
  const shown = out => ({ out, art: true }), no = text => ({ bad: text }), order = () => `${tap} "hold ${T().now + 1}".`, handle = () => T().next === null ? '' : TURNS(T().next + 1);
  const opened = () => { const t = T(), n = t.now === null ? 0 : t.now + 1; return !n ? 'All three doors are locked!' : t.tail === 1 ? `Door ${n} is open, and something long is in the way.` : t.tail === 2 ? `Door ${n} won't shut. There's a tail in it! ${tap} "let go".` : `Claws in door ${n}! ${handle()}`.trim(); };
  const story = () => { const t = T(); if (t.tail === 1) return opened(); const l = OPEN[t.line++ % OPEN.length](t.now + 1); if (l.includes(PUP)) bark(); return `${l}\n${handle()}`.trim(); };

  const push = a => {
    const s = S(), t = T(), n = a + 1, o = t.now === null ? 0 : t.now + 1; if (t.k[a] > 1) return no(`Door ${n} is locked already. It doesn't need you.${o ? ` Door ${o} does!` : ''}`); t.lick = t.wave = null;
    if (a !== t.now) {   // the wrong door: somebody walks in through the open one. It costs a little, but never the last of the front door
      const was = s.door, again = t.bad++ > 0; t.row++; nudge(s.relaxed ? -5 : -Math.max(.01, Math.min(5, s.door - 5))); hear.giggle(); const lost = Math.round(was - s.door); say(['al', again ? 'ANOTHER one! Out, out, out!' : 'Shoo! Shoo! Back you go!']);
      return shown(`${a === t.next ? `Door ${n} isn't open yet!` : `Nobody's at door ${n}!`} ${again ? `ANOTHER toddler walks in! "Out, out, out!"` : `A toddler giggles and walks in through door ${o}. "Shoo! Shoo!"`}${lost > 0 ? ` Front door\u00a0-${lost}%.` : ''}\n${t.row > 1 ? `Look for the ${mark()}. ${order()}` : `Door ${o} still has ${mark() === 'tail' ? 'a tail' : 'claws'}!`}`);
    }
    t.row = 0; unstick();
    if (t.tail === 1 || t.tail === 2) {   // nothing shuts on a tail. Somebody who never lets go gets there too: the third time, its owner has had enough
      const first = t.tail === 1; hear.squeak(); t.tail = 2; if (++t.sq > 2) return free('"Hey! I\'m USING that!" Somebody pulls their tail out.'); if (first) say(['al', 'Hold on, that\'s a TAIL!']);
      return shown(first ? `Squeak! Door ${n} won't shut. There's a TAIL in it!\n${tap} "let go"!` : `Squeak! It's still a tail. ${tap} "let go"!`);
    }
    if (++t.k[a] < 2) { hear.shut(); onward(); hear.creak(); if (t.next !== null) hear.rattle(); return shown(`${SHUT[t.n % SHUT.length](n)}\n${story()}`); }
    const i = 2 - todo().length; count(); hear.click(i); onward();
    if (i === 2) { t.wave = a; s.door = Math.max(s.door, 10); /* Unc Al can hold the front door for one last look */ hear.giggle(); say(['al', 'WOOO! We did it, Billybob!']); return shown(CLICK[2](n)); }
    hear.creak(.8); if (!i) { t.lick = a; say(['al', s.quote || 'That\'s ONE! My shoes are sliding!']); s.quote = ''; } return shown(`${CLICK[i](n)}\n${opened()}`);
  };
  const free = first => { const t = T(); t.tail = 3; hear.giggle(); say(['me', 'Sorry about your tail!']); return shown(`${first}\nNow push door ${t.now + 1} shut!`); };
  const letGo = () => { unstick(); return T().tail === 2 ? free('"Oops! My tail!" Somebody pulls it out.') : no(`You're not holding anything. That's sort of the problem.${T().now === null ? '' : ` ${order()}`}`); };

  // ---------- what people type. "hold 2", "hold2", "hold door 2", "push the second one" and "2" all mean the same. "The one with the claws" is not door 1
  const WORD = { one: 1, first: 1, left: 1, two: 2, second: 2, middle: 2, center: 2, three: 3, third: 3, last: 3, right: 3 };
  const hold = (r, c = 'hold') => {
    const text = r.join(' ').toLowerCase().replace(/[^a-z0-9 -]/g, ' ').replace(/\b(the|that|this)( +(?!door|number)\w+)? +one\b/g, '$1$2'), nums = [...new Set((text.match(/-?\d+|[a-z]+/g) || []).map(w => WORD[w] ?? (/\d/.test(w) ? +w : NaN)).filter(n => !isNaN(n)))], [n] = nums;
    if (nums.length > 2 || /\b(all|every\w*|them)\b/.test(text)) return no(`${c}: you've only got two hands, Billybob! One door at a time.`); if (nums.length > 1 || /\bboth\b/.test(text)) return no(`${c}: one at a time! Every door takes both hands.`);
    if (n === 0) return no(`${c}: door 0? Only computers start counting at zero. Ours are 1, 2 and 3.`); if (n < 0 || n > 3) return no(`${c}: there is no door ${n}. There are three, and that's plenty.`); if (n) return push(n - 1);
    const what = text.replace(/\b(the|that|this|a|an|my|on|to|it|with|doors?|shut|closed|open|please|claws?|tails?|raptors?|toddlers?|kids?)\b/g, '').trim().replace(/ +/g, ' ').slice(0, 20); return no(what ? `${c}: I don't see "${what}" in here. I see three doors.` : `${c}: which door? ${T().now === null ? 'They\'re all locked!' : `The one with the ${mark()}. ${order()}`}`);
  };
  const mark = () => T().tail === 1 || T().tail === 2 ? 'tail' : 'claws';
  // Somewhere else in the building: run to the doors first. When Josh's lock is still on them, that starts the big hack
  const go = () => { if (here()) return true; if (!ready()) return false; cd('doors'); return here(); };
  const EARLY = 'Unc Al has the front door, with both hands and a foot.\nFix the five things first.';
  con.add({ hold: r => go() ? hold(r) : ready() || S().mode !== 'play' ? '' : no('hold: ' + EARLY), let: () => go() ? letGo() : ready() || S().mode !== 'play' ? '' : no('let: ' + EARLY) });
  // console.js asks here first. undefined = that isn't about the doors
  const run = (c, r) => {
    if (!here()) return; const [, verb, n] = /^(hold|push|shut|door)(\d+)$/.exec(c) || []; if (n) return hold([n, ...r], verb === 'door' ? 'hold' : verb); const said = r.join(' ').toLowerCase(), about = !r.length || /\d|door|one|two|three/.test(said) && !/\.\w+$/.test(said);
    if (/^(\d+|one|two|three|left|middle|right)$/.test(c)) return hold([c, ...r]); if (/^(push|shut|close|block|press|lean|squeeze|keep|grab|stop)$/.test(c)) return c === 'stop' ? letGo() : hold(r, c); if (/^(doors?|look)$/.test(c)) return /\d/.test(said) ? hold(r) : look();
    if (/^(release|drop|letgo|unhold)$/.test(c)) return letGo(); if (c === 'pull') return T().tail === 2 ? letGo() : no('pull: other way, Billybob! PUSH!');
    if (c === 'lock') return no(`lock: ${T().now === null ? 'they\'re all locked!' : `a lock only works on a door that somebody is holding shut. ${order()}`}`); if ((c === 'open' || c === 'unlock') && about) return no(`${c}: NO, Billybob! The other thing!`);
  };
  const look = () => shown(`${S().locks && T().now !== null ? `${S().locks} of 3 doors locked. ` : ''}${opened()}`);
  // Running one of the two scripts that have something to do with it. lick_doors.sh is still only a joke
  const script = act => {
    const s = S(), t = T(); if (!t) return ''; if (act === 'lock') return no(`lock_doors.sh: ${t.now === null ? 'All three are locked. Finally, a day off.' : `${LOCKS}\n${order()}`}`);
    const i = t.k.lastIndexOf(2); if (i >= 0) { t.k[i] = 0; t.lick = t.wave = null; count(); if (t.now === null) t.now = i; else if (t.next === null) t.next = i; } nudge(-10); fx.bad(); if (s.mode === 'play') say(['al', 'WHY did it just get EASIER for them? Billybob! HOLD the doors!']);
    return shown(`${i < 0 ? 'All doors unlocked. Oh no.' : `Door ${i + 1} is unlocked. Oh no. ${s.locks} of 3 doors locked.`}\n${opened()}`);
  };

  // ---------- pressing instead of typing: the buttons under the terminal, and the doors in the drawing
  // The buttons never change places. When there is a tail to let go of, that takes the place of a door that is locked
  const keys = () => { const t = T(); if (!t) return ''; const out = t.k.map((k, i) => [`hold ${i + 1}`, 'own' + (k > 1 ? ' done' : '')]), i = t.k.indexOf(2); if (t.tail === 2) { if (i < 0) out.push(['let go', 'own']); else out[i] = ['let go', 'own']; } return out; };
  let lastCmd = '', lastAt = -1e4;   // the second tap of a double tap would be the wrong answer by then
  $('shell').addEventListener('click', e => {
    const b = e.target.closest('#sh-keys .own, .doors:not(.old) .dr'); if (!b || !here()) return; const cmd = b.dataset.n ? `hold ${b.dataset.n}` : b.textContent, now = performance.now(), twice = cmd === lastCmd && now - lastAt < 500; lastCmd = cmd; lastAt = now;
    if (twice || b.dataset.n) e.stopPropagation(); if (twice || !b.dataset.n || String(getSelection()).length) return; fx.tap(); con.exec(cmd); if (!finger) $('line').focus({ preventScroll: true });
  }, true);

  // ---------- every frame
  const BYE = 2.8; let mine = null, bye = 0;
  const tick = dt => {
    const s = S(); if (s.mode !== 'play' || s.cwd !== 'doors' || !ready(true)) return; let t = T();
    if (!t || 3 - todo().length !== (s.locks || 0)) {   // the first time, or an old save that only knows how many are locked
      begin(); mine = s; bye = 0; t = T(); const [who, text] = queue()[0] || []; if (text === FIRST[1]) queue().push(...JOKE); else say(FIRST, ...JOKE); repaint(); /* the dots on the Hint button */ show(); if (t.now !== null) { con.print(`${s.locks ? `${s.locks} of 3 doors ${s.locks > 1 ? 'are' : 'is'} locked already.\n` : ''}${opened()}\n${order()} Hold a door twice, and it locks.`); hear.creak(.1); }
      return;
    }
    if (mine !== s) { mine = s; bye = 0; aim(); if (!s.con?.log.slice(-3).some(e => e.k === 'doors')) { show(); con.print(opened()); } }   // back after a reload, with an empty terminal
    if (t.now !== null) bye = 0; else if (!busy() && (bye += dt) > BYE) { bye = -1e9; win(); }
  };
  return { tick, show, paint, run, script, keys, look, get key() { const t = T(); return t ? t.k.join('') + t.tail : ''; }, near: () => here() ? `${tap} "hold" and the number of a door. Or "help".` : '', tabs: { hold: ['1', '2', '3'], let: ['go'] },
    help: () => here() ? `hold DOOR\tpush a door shut, like "hold ${(T().now ?? 0) + 1}"\nlet go\tlet go of it again` : '',
    status: () => { const t = T(); return t && ready(true) ? [`Back doors\t${S().locks} of 3 locked`, ...(t.now === null ? [] : [`${mark() === 'tail' ? 'Tail' : 'Claws'}\tin door ${t.now + 1}`]), ...(t.next === null ? [] : [`Next\tdoor ${t.next + 1}, its handle is turning`])].join('\n') : ''; } };
};
