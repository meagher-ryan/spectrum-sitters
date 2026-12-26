// The terminal: a window that folds and closes, a small UNIX shell in it, and everything there is to find with it.
// game.js calls makeConsole() once and hands it the game's own helpers. The words are in console-story.js.
// Everything that has to survive a reload is in S.con, as plain JSON, so a new game starts with a new terminal.

window.makeConsole = h => {
  const { $, app, dlg, calm, dirs, dirOf, say, fx, tone } = h, T = window.CONSOLE_STORY;
  const SLOW_DOOR = .5;      // how fast the door falls while the player is really typing: half speed
  const SLOW_SECS = 8;       // ... which means a key, a scroll or a press inside the open window in the last 8 seconds
  const READ_SECS = .3;      // ... plus time to read what a command just printed: this much for every word
  const READ_MAX = 20;       // ... but never more than this many seconds
  const KEEP = 260;          // lines of output that are kept
  const JOSH = [75, 170];    // seconds between two messages from Josh: at least, and at most
  const S = () => h.S(), W = () => h.W(), doors = () => h.doors?.();   // doors: hold-text.js, only without 3D
  const shell = $('shell'), tty = $('tty'), log = $('log'), line = $('line'), form = $('cmd'), ps1 = $('ps1'), caret = $('caret'), keys = $('sh-keys'), bar = $('sh-bar'), tab = $('sh-tab'), tallKey = $('sh-tall'), card = $('file'), last = $('sh-last'), topKey = $('b-shell'), screen = $('screen');
  const finger = matchMedia('(pointer:coarse)'), plays = () => ['play', 'lost'].includes(S().mode);
  const el = (tag, cls, text, to) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; to?.append(e); return e; };

  // win: on, tab (folded) or off. big: the tall size on a phone. log: what was printed. past: what was typed. found: secret codes.
  // seen: files Unc Al has had something to say about. owe: lines he still has to say, because he was talking when the player found the file
  const blank = () => ({ win: 'off', big: false, login: false, log: [], past: [], draft: '', at: null, prev: null, found: [], seen: {}, owe: [], riddle: 0, josh: 0, told: {}, fresh: false, sudo: 0 });
  const C = () => S().con ||= blank();

  // ================================================================ the window
  let away = false, mine = null, shown = 'off', follow = true, spot = null, used = -1e6, until = -1e6, printed = 0, quietT = 0, joshAt = 90;
  // Without 3D the terminal is the game, so there it can't be put away
  const want = () => !plays() || away ? 'off' : W() ? C().win : 'on';
  const L = () => parseFloat(getComputedStyle(tty).lineHeight) || 21;
  // The edges never show half a line: a line that is cut off there fades away over exactly its own height, and all the others stay crisp.
  const end = () => tty.scrollHeight - tty.clientHeight, yOf = e => e.getBoundingClientRect().top - tty.getBoundingClientRect().top + tty.scrollTop;
  // The line of text at a height in the output, as [top, bottom]. null = a gap
  const lineAt = y => {
    const off = tty.scrollTop - tty.getBoundingClientRect().top, inside = e => { const b = e.getBoundingClientRect(); return y >= b.top + off && y < b.bottom + off && [b.top + off, b.bottom + off]; };
    for (const e of [...log.children, form]) {
      let box = inside(e); if (!box) continue; const row = e.rows && [...e.rows].map(inside).find(Boolean), l = L(); if (e.rows) { if (!row) return null; box = row; if (box[1] - box[0] < l * 1.9) return box; }
      const top = box[0] + Math.floor((y - box[0]) / l) * l; return [top, Math.min(top + l, box[1])];
    }
    return null;
  };
  let still = -1; const fade = (t, b) => { tty.style.setProperty('--ft', t + 'px'); tty.style.setProperty('--fb', b + 'px'); };
  const edges = () => {
    if (shown !== 'on') return; const t = tty.scrollTop, low = t + tty.clientHeight, a = lineAt(t + .5), b = lineAt(low - .5); still = t;
    fade(a && t - a[0] > 1.5 ? a[1] - t : t > 3 ? 5 : 0, b && b[1] - low > 1.5 ? low - b[0] : end() - t > 12 ? 5 : 0);
  };
  // Like any terminal: every command ends at the line you type on, however long the answer is. Swipe up to read back.
  const newest = () => { if (shown !== 'on') return; tty.scrollTop = 1e6; edges(); };
  // Once more a moment later, for a phone where the output was still gliding from a swipe. Never against a finger that has moved it since
  const snap = () => { const at = performance.now(); follow = true; newest(); keyRow(); [120, 350].forEach(ms => setTimeout(() => { if (!down && rolled < at) { follow = true; newest(); keyRow(); } }, ms)); };
  // Where the last answer starts, if that is above the window while the player is at the end. Then there's a "More" key that goes there
  const above = () => { const asked = follow && [...log.children].findLast(e => e.classList.contains('cmd')); return asked && yOf(asked) < tty.scrollTop - 8 ? yOf(asked) - 6 : -1; };
  const remember = () => { if (shown === 'on') spot = { top: tty.scrollTop, n: printed, follow }; };

  const paintWin = () => {
    const now = want(), was = shown; if (now === was) return; const inside = shell.contains(document.activeElement) || tab.contains(document.activeElement);
    remember(); shown = now; if (now === 'on') fit(); if (now !== 'on') { if (away || !plays()) back ||= document.activeElement === line; line.blur(); keysDown(); }
    shell.hidden = now !== 'on'; tab.hidden = now !== 'tab'; app.dataset.shell = now;
    topKey.setAttribute('aria-expanded', now === 'on'); topKey.setAttribute('aria-label', now === 'on' ? 'Close the terminal' : 'Terminal'); topKey.title = now === 'on' ? 'Close the terminal' : 'Terminal (press `)';
    if (now === 'on') {
      const first = !C().login; C().fresh = false; if (first) login(); size(); prompt(); keyRow();
      if (first || !spot || spot.follow) snap(); else { tty.scrollTop = spot.top; edges(); }
      caretAt();
    }
    if (now === 'tab') lastLine();
    size(); frame(); const was0 = back; if (now === 'on') back = false; return inside || was0;
  };
  const open = () => { if (!plays()) return; adopt(); away = false; C().win = 'on'; paintWin(); if (!finger.matches) line.focus({ preventScroll: true }); };
  const fold = () => { if (!W() || shown !== 'on') return; C().win = 'tab'; paintWin(); tab.classList.toggle('plain', !byKey); tab.focus({ preventScroll: true }); };
  const close = () => { if (!W()) return; C().win = 'off'; paintWin(); topKey.classList.toggle('plain', !byKey); topKey.focus({ preventScroll: true }); };
  // For the rest of the game. true = open it. false = away for a scene: it comes back the way it was when the game is back on, or with 'back'.
  const toggle = v => { if (v === 'back') { away = false; paintWin(); } else if (v) open(); else { adopt(); if (!W() && S().mode === 'play') return; away = true; left = S().mode !== 'play'; paintWin(); } };
  let left = false, back = false /* the player was typing when the window went away for a scene */, byKey = false; addEventListener('keydown', () => { byKey = true; topKey.classList.remove('plain'); tab.classList.remove('plain'); }, true); addEventListener('pointerdown', () => { byKey = false; }, true);

  topKey.onclick = () => { fx.tap(); if (shown === 'on') { if (W()) close(); else line.focus(); } else open(); };
  $('sh-min').onclick = () => { fx.tap(); fold(); }; $('sh-x').onclick = () => { fx.tap(); close(); };
  tab.onclick = () => { fx.tap(); open(); };
  bar.addEventListener('dblclick', e => { if (!e.target.closest('button')) fold(); });

  // On upright phones the window has a tall size too, which leaves only the goal above it
  const size = () => {
    const can = !!W() && shown === 'on' && !app.dataset.keys && app.dataset.hud === 'under' && shell.offsetWidth > screen.clientWidth * .8, big = can && C().big; app.dataset.big = big ? 'on' : 'off'; tallKey.hidden = !can;
    app.style.setProperty('--over', `${8 + signs()}px`); if (can) { tallKey.title = big ? 'Smaller' : 'Taller'; tallKey.setAttribute('aria-label', big ? 'Make the terminal smaller' : 'Make the terminal taller'); }
  };
  const signs = () => Math.max(0, ...['sign', 'fence'].map($).map(e => e.offsetTop + e.offsetHeight));   // not where they are while they still bounce
  const grow = v => { C().big = v; size(); frame(); if (follow) newest(); else edges(); };
  tallKey.onclick = () => { fx.tap(); grow(!C().big); };

  // Swiping the title bar down folds the window, or makes a tall one smaller first. Swiping up makes it taller. The output keeps its own scrolling.
  let drag = null;
  bar.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || e.target.closest('button') || !W()) return; drag = { id: e.pointerId, y: e.clientY, d: 0 }; try { bar.setPointerCapture(e.pointerId); } catch (x) { /* the finger is already gone */ } });
  bar.addEventListener('pointermove', e => { if (drag?.id !== e.pointerId) return; drag.d = e.clientY - drag.y; if (!calm) shell.style.translate = `0 ${Math.max(-10, drag.d)}px`; });
  const drop = e => { if (drag?.id !== e.pointerId) return; const d = e.type === 'pointerup' ? drag.d : 0, big = app.dataset.big === 'on'; drag = null; shell.style.translate = ''; if (d > 44) { fx.tap(); if (big) grow(false); else fold(); } else if (d < -34 && !big && !tallKey.hidden) { fx.tap(); grow(true); } };
  bar.addEventListener('pointerup', drop); bar.addEventListener('pointercancel', drop);

  // Tell the 3D picture how much of it is still free, so the blocks end up beside the window and not under it. The numbers are in em: top right bottom left.
  let framed = '';
  const low = matchMedia('(max-width:439px) and (max-height:640px)');   // the same rule as in console.css
  const frame = () => {
    if (!W() || app.dataset.big === 'on') return; const s = screen.style; s.removeProperty('--map'); s.removeProperty('--dir'); s.removeProperty('--file');
    let file = '', snug = false; if (shown === 'on' && !app.dataset.keys) {
      const cs = getComputedStyle(screen), em = parseFloat(cs.fontSize) || 16, b = screen.getBoundingClientRect(), w = shell.getBoundingClientRect(), hud = app.dataset.hud, sign = (8 + signs()) / em; if (hud === 'side' || hud === 'under' && w.width < b.width * .8) file = cs.getPropertyValue('--dir');   // there the window hides behind an open file, so the blocks come back to the middle
      ['map', 'dir'].forEach(k => { let [t, r, d, l] = cs.getPropertyValue('--' + k).trim().split(/\s+/).map(Number);
        if (hud === 'float' && w.width < b.width * .8) { r = (b.right - w.left) / em + (k === 'dir' ? .3 : 1); if (b.width / em - r - l < 20) { l = 1; if (k === 'dir') { d = 19; snug = true; } } }   // no room beside the bubble, so the blocks go above it

        else if (hud === 'side') { r = (b.right - w.left) / em + (k === 'map' ? 1.7 : .2); l = .3; t = k === 'map' ? sign * .6 : sign + .3; d = .4; }
        else if (w.width < b.width * .8) { r = (b.right - w.left) / em + (k === 'map' ? 1.7 : .2); l = .3; d = .4; t = k === 'map' ? sign * .6 : sign + .3; }   // it stands beside the blocks
        else { d = (b.bottom - w.top) / em + (hud === 'float' ? 1.4 : k === 'map' && low.matches ? 1 : .3); t = k === 'map' ? sign * .3 : sign + .2; }   // on the map the sky may sit behind the goal
        s.setProperty('--' + k, [t, r, d, l].map(v => v.toFixed(2)).join(' '), 'important'); });
    }
    app.toggleAttribute('data-snug', snug); if (s.getPropertyValue('--dir')) s.setProperty('--file', file || s.getPropertyValue('--dir')); const key = s.getPropertyValue('--map') + s.getPropertyValue('--dir'); if (key !== framed) { framed = key; W().refit?.(); }
  };

  // ---------- the keyboard of a phone
  // While it's up the window takes everything that is still visible, and the game behind it keeps its size, so nothing jumps.
  const vv = window.visualViewport; let tall = 0, wide = 0, hud = '', hold = 0;
  const put = (o = {}) => ['left', 'top', 'width', 'height'].forEach(k => { shell.style[k] = o[k] === undefined ? '' : o[k] + 'px'; });
  const keysDown = now => {
    if (!app.dataset.keys) return; put(); clearTimeout(hold); const done = () => { hold = 0; delete app.dataset.keys; app.style.height = ''; scrollTo(0, 0); size(); dispatchEvent(new Event('resize')); };
    app.dataset.keys = 'going'; if (now) done(); else hold = setTimeout(done, 450);
  };
  const fit = () => {
    const w = Math.round(vv ? vv.width * vv.scale : innerWidth), ht = Math.round(vv ? vv.height * vv.scale : innerHeight), typing = document.activeElement === line && finger.matches && shown === 'on' && !(vv?.scale > 1.05);
    if (wide && Math.abs(w - wide) > 60) { wide = w; tall = 0; if (typing) line.blur(); keysDown(true); }   // turned or folded: start again
    // The full height is known before the keyboard ever opens, and learned again when it closes, also while the line keeps its focus (Android's Back button)
    wide = w; if (!app.dataset.keys && !typing) tall = Math.max(ht, app.clientHeight); else if (ht > tall) tall = ht; if (!app.dataset.keys && ht >= tall * .8) hud = app.dataset.hud;
    if (typing && tall && ht < tall * .8) {
      app.dataset.keys = 'up'; clearTimeout(hold); app.style.height = tall + 'px'; app.dataset.hud = hud; put({ left: vv?.offsetLeft || 0, top: vv?.offsetTop || 0, width: w, height: ht }); app.dataset.low = ht < 260 ? 'on' : 'off'; size(); if (follow) newest(); else edges();
    } else if (app.dataset.keys) { if (ht >= tall * .8) keysDown(true); else { app.dataset.hud = hud; if (app.dataset.keys === 'up') keysDown(); } }
  };
  addEventListener('resize', () => { fit(); later(refresh); }); vv?.addEventListener('resize', fit); vv?.addEventListener('scroll', fit);
  line.addEventListener('focus', () => { if (finger.matches) { follow = true; newest(); } fit(); caretAt(); }); line.addEventListener('blur', () => { fit(); caretAt(); });
  // With a mouse, a press outside the window leaves the cursor on the line, so typing just goes on
  app.addEventListener('mousedown', e => { if (!finger.matches && shown === 'on' && document.activeElement === line && !shell.contains(e.target) && !e.target.closest('pre,input')) e.preventDefault(); });
  let soon = 0; const later = fn => { cancelAnimationFrame(soon); soon = requestAnimationFrame(fn); };
  const refresh = () => { size(); prompt(); if (shown === 'on') { if (follow) newest(); else edges(); caretAt(); } frame(); };
  const watch = new ResizeObserver(() => later(refresh)); [shell, $('sign'), $('fence')].forEach(e => watch.observe(e));
  // With the keyboard up, a press on a button, a name or the output must not take the focus: the window would jump away from under the finger
  shell.addEventListener('mousedown', e => { if (app.dataset.keys === 'up' && e.target !== line || bar.contains(e.target) && !e.target.closest('button')) e.preventDefault(); });

  // ---------- being used: the toddlers stop to listen
  // What counts: letters, commands, presses and real scrolling. What doesn't: a key that is held down, Shift and its friends, the title bar.
  const touched = (secs = SLOW_SECS) => { used = performance.now(); until = Math.max(until, used + secs * 1000); };
  const listening = () => shown === 'on' && !dlg.open && S().mode === 'play' && !S().relaxed && performance.now() < until;
  const pace = () => listening() ? SLOW_DOOR : 1;
  let held = false, rolled = -1e6, lastRead = '';
  shell.addEventListener('keydown', e => { held = e.repeat; if (!held && !/^(Shift|Control|Alt|AltGraph|Meta|CapsLock|Escape)$/.test(e.key) && !bar.contains(e.target)) touched(); }); addEventListener('keyup', () => { held = false; }, true);
  shell.addEventListener('input', () => { if (!held) touched(); }); shell.addEventListener('pointerdown', e => { if (!bar.contains(e.target)) touched(); }, { passive: true });
  // The same text twice in a row was already read
  const reading = text => { if (text && text !== lastRead) touched(Math.min(READ_MAX, Math.max(SLOW_SECS, text.split(/\s+/).length * READ_SECS))); lastRead = text || lastRead; };
  tty.addEventListener('scroll', () => { if (shown !== 'on' || Math.abs(tty.scrollTop - still) < 1) return; fade(tty.scrollTop > 3 ? 12 : 0, end() - tty.scrollTop > 12 ? 16 : 0); if (performance.now() - rolled < 300) touched(); settle(); }, { passive: true });
  // Reading back: stop following the newest line until the player is at the end again. At rest the first line is a whole one.
  let rest = 0, down = false;
  const settle = () => { clearTimeout(rest); rest = setTimeout(() => { if (down || shown !== 'on') return; const t = tty.scrollTop, a = lineAt(t + .5); follow = end() - t < 4; if (!follow && t > 3 && a) { const n = t - a[0] < a[1] - t ? a[0] : a[1]; if (Math.abs(n - t) > .6) tty.scrollTop = n; } edges(); keyRow(); }, 160); };
  ['wheel', 'touchmove'].forEach(e => tty.addEventListener(e, () => { rolled = performance.now(); follow = false; settle(); }, { passive: true }));
  tty.addEventListener('touchstart', () => { down = true; }, { passive: true }); ['touchend', 'touchcancel'].forEach(e => tty.addEventListener(e, () => { down = false; settle(); }, { passive: true }));

  // ================================================================ printing
  // kind: true = a highlighted line, 'cmd' = what the player typed, 'alert' = the fence sign, 'err' = something went wrong, 'msg' = somebody else is talking, 'sys' = the computer itself
  // Lines with tabs in them become a table, so columns line up at any width. A blank line between two of those is a gap.
  // base = the folder that bare file names in this text belong to, so that they can be pressed. 'help' = the first column holds commands.
  const print = (text, kind, base) => {
    if (!text) return; const c = C(), e = { t: String(text), k: kind, b: base, p: kind === 'cmd' ? where() : undefined }; adopt(); c.log.push(e); if (c.log.length > KEEP) { c.log.splice(0, c.log.length - KEEP); while (log.childNodes.length > KEEP * 3) log.firstChild.remove(); }
    draw(e); printed++; if (kind === 'cmd') follow = true; if (shown === 'on') { if (follow) newest(); else edges(); } else { c.fresh = c.login; lastLine(); }
  };
  const draw = e => {
    if (e.k === 'cmd') { const d = el('div', 'cmd', undefined, log); d.append(...promptOf(e.p)); d.append(el('b', '', e.t.replace(/^\$ /, ''))); return; }
    if (e.k === 'doors' && doors()) { doors().paint(e.t, log); return; }   // hold-text
    const tabbed = l => l !== undefined && l.includes('\t'); let plain = [], table = null; const lines = e.t.split('\n');
    const flush = () => { if (plain.length) link(el('div', e.k === true ? 'note' : e.k === 'err' ? 'err' : e.k || 'out', undefined, log), plain.join('\n'), e.b); plain = []; };
    lines.forEach((l, i) => {
      if (tabbed(l)) {
        flush(); table = table || el('table', e.b === 'help' ? 'help' : /\.lamp (ON|off)/.test(l) ? 'lamps' : e.k === 'll' || e.k === 'ls' ? e.k : '', undefined, log); const tr = el('tr', '', undefined, table), cells = l.split('\t');
        cells.forEach((c, n) => { const td = el('td', /DOWN$/.test(c) ? 'down' : c === 'working' || / ON\b/.test(c) ? 'lit' : / off\b/.test(c) ? 'dim' : '', undefined, tr); cell(td, c, e, n, cells.length); });
      } else if (!l && table && tabbed(lines[i + 1])) el('tr', 'gap', undefined, table);
      else { table = null; plain.push(l); }
    });
    flush();
  };
  // Names that can be pressed. They look like the rest of the text, with a dotted line under them
  const key = (to, text, cmd) => { const k = el('span', 'go', text, to); k.setAttribute('role', 'button'); if (typeof cmd === 'string') k.dataset.cmd = cmd; else k.dataset.path = cmd.path; return k; };
  const cell = (td, c, e, n, all) => {
    if (e.b === 'help') { if (!n && /^[a-z]/.test(c) && !c.includes(',')) key(td, c, c); else link(td, c); return; }
    const lamp = /^([a-z]+\.lamp) (ON|off)( \*)?$/.exec(c); if (lamp) {   // a dot, lit or empty, says it on a narrow phone. The word is still there for screen readers
      const k = key(td, '', at('/', '/naptime/' + lamp[1])); el('i', 'dot', undefined, k).setAttribute('aria-hidden', true); k.append(lamp[1].slice(0, -5)); el('span', 'ext', '.lamp', k); el('span', 'word', ' ' + lamp[2], k); if (lamp[3]) k.append(lamp[3]); return; }
    const name = e.k === 'll' ? n === all - 1 : !n, x = name && e.b && at(e.b, c); if (x && !x.none) { const k = key(td, c, x); k.classList.add(x.dir ? 'd' : runs(x) ? 'x' : 'f'); } else link(td, c, e.b);
  };
  const SAID = /"((?:cd|ls|cat|grep|run|kill|help|man|toss|flip|hint|status|secrets|mail|finger|write|sudo|du|tail|hold|let)\b[^"\n]*)"|((?:~|\/)[\w./-]*\w|\.?[\w-]+\.(?:txt|sh|cfg|log|inv|lamp|wav|obj|png|jpg|mid|lock|dwg))(?![\w/])/g;
  const link = (to, text, base) => {
    let i = 0; for (const m of text.matchAll(SAID)) {
      const x = m[2] && !/[\w.~]/.test(text[m.index - 1] || ' ') && at(base || where(), m[2]); if (m[2] && (!x || x.none || x.path === '/')) continue;
      to.append(text.slice(i, m.index)); if (m[1]) { to.append('"'); key(to, m[1], m[1]); to.append('"'); } else key(to, m[2], x); i = m.index + m[0].length;
    }
    to.append(text.slice(i));
  };
  const lastLine = () => { const e = C().log.at(-1); const t = !e ? '' : e.k === 'cmd' ? '$ ' + e.t.replace(/^\$ /, '') : e.t.split('\n').filter(l => l.trim()).at(-1) || ''; last.textContent = t.replace(/\t/g, '  '); tab.classList.toggle('new', C().fresh); tab.setAttribute('aria-label', `Open the terminal. ${C().fresh ? 'New' : 'Last'} line: ${t.replace(/\t/g, ', ')}`); };

  // A name in the output was pressed: run it when that can't hurt, or put it on the line
  const SAFE = /^(cd( \S+)?|ls.*|cat \S+|help( all)?|man \w+|status|hint|secrets|history|grep \S+|mail( \d+)?|finger \w+|run \/?(\w+\/)*(\w+\.lamp|\w+\.wav|bubble_machine\.sh)|kill salami\.exe|toss snacks|hold [123]|let go|who(ami)?|ps|top|df|date|cal|uptime|uname|fortune|pwd|tree|du.*|clear|minimize|exit)$/;
  const press = cmd => {
    fx.tap(); const c = cmd.replace(/ (\[|[A-Z]{3,}).*$/, ' ');
    if (c === cmd && SAFE.test(c)) { exec(c); return; }
    line.value = C().draft = c; keyRow(); caretAt(); if (!finger.matches || app.dataset.keys) line.focus({ preventScroll: true }); snap();
  };
  const verb = x => x.dir ? 'cd ' + rel(x) : (runs(x) ? 'run ' : 'cat ') + rel(x);
  const runs = x => !!x.f && (x.f.act && x.f.act !== 'music' || !!x.f.run);
  const rel = x => { const w = where(), up = x.path.slice(0, x.path.lastIndexOf('/')) || '/'; return up === w && w !== '/' ? x.name : x.path; };
  // For a finger the whole row is the name, if there is only one name in it
  const rowName = e => { const l = finger.matches && e.closest('#log tr')?.querySelectorAll('.go'); return l?.length === 1 ? l[0] : null; };
  shell.addEventListener('click', e => {
    if (e.target.closest('button')) return; if (String(getSelection()).length) return;
    const k = e.target.closest('.go') || rowName(e.target); if (k) { press(k.dataset.cmd ?? verb(at('/', k.dataset.path))); if (!finger.matches) line.focus({ preventScroll: true }); return; }
    if (tty.contains(e.target) && e.target !== line) { line.focus({ preventScroll: true }); if (follow) newest(); }
  });

  // ---------- the prompt, the line and its block cursor
  const nice = p => p === '/staff/sandyturds' ? '~' : p;
  const promptOf = p => [el('span', 'long', 'bsandyturds@'), el('span', 'host', 'spectrum'), ':', el('span', 'path', nice(p)), '$ '];
  let prompted = '';
  const prompt = () => {
    const p = where(), n = Math.floor((tty.clientWidth - 28) / (chars() || 9)), brief = n < 48; shell.classList.toggle('brief', brief); shell.classList.toggle('narrow', n < 46); shell.classList.toggle('tiny', n < 37);
    const k = p + brief; if (k !== prompted || !ps1.childNodes.length) { prompted = k; ps1.replaceChildren(...promptOf(p)); $('sh-at').textContent = nice(p); }
  };
  let ruler = null; const chars = () => { ruler = ruler || (() => { const r = el('span', 'ruler', '0'.repeat(20), tty); r.setAttribute('aria-hidden', true); return r; })(); return ruler.getBoundingClientRect().width / 20; };
  const caretAt = () => {
    const on = document.activeElement === line, a = line.selectionStart ?? line.value.length, b = line.selectionEnd ?? a; caret.hidden = on && a !== b; caret.className = on ? 'on' : ''; caret.textContent = line.value[a] || ' ';
    caret.style.left = `calc(${a}ch - ${line.scrollLeft}px)`; if (on && !calm) { caret.style.animation = 'none'; void caret.offsetWidth; caret.style.animation = ''; }
  };
  ['input', 'keyup', 'click', 'select', 'scroll'].forEach(e => line.addEventListener(e, caretAt)); document.addEventListener('selectionchange', () => { if (document.activeElement === line) caretAt(); });
  line.addEventListener('input', () => { C().draft = line.value; tabs = seek = null; hist = C().past.length; follow = true; if (line.value) newest(); keyRow(); tone(900 + Math.random() * 500, .025, 'square', .012); });

  // The login is printed line by line, once per game
  const login = () => {
    const c = C(); c.login = true; const old = c.log.splice(0), text = T.login.map((t, i) => ({ t, k: i < 2 ? 'sys' : i === T.login.length - 1 ? true : 'motd' })); c.log.push(...text, ...old); redraw();
    if (!calm) { [...log.children].forEach((e, i) => { e.classList.add('typed'); e.style.animationDelay = `${Math.min(i, 7) * 130 + 60}ms`; }); form.classList.add('typed'); form.style.animationDelay = `${Math.min(log.children.length, 8) * 130 + 60}ms`; setTimeout(() => shell.querySelectorAll('.typed').forEach(e => { e.classList.remove('typed'); e.style.animationDelay = ''; }), 1900); }
  };
  const redraw = () => { log.replaceChildren(); C().log.forEach(draw); };

  // ---------- keys for people without a keyboard: help, ls, cd .. and the one command that belongs here
  const belongs = () => {
    const s = S(), p = where(), broken = h.five.find(id => !s.fixed[id]), id = s.cwd;
    if (p === '/') return broken ? 'cd ' + dirOf(broken).path : 'cd /doors'; if (C().at) return p === '/etc' ? 'cat motd' : p === '/var/log' ? 'cat door.log' : 'ls -a';
    if (id === 'phones') return s.fixed.phones ? '' : [0, 1, 2].every(i => s.clues[i]) ? 'run switchboard.sh' : 'grep password';
    if (id === 'playground') return s.fixed.playground ? '' : s.out ? s.lured < 3 || W() ? 'toss snacks' : 'hint' : W() ? 'cat gate.lock' : 'kill salami.exe';
    if (s.fixed[id]) return '';
    return { snacks: s.gone['snacks/one_raisin.txt'] ? 'ls -l' : 'cat vault.sh', naptime: 'run moon.lamp', bubbles: 'run bubble_machine.sh', sandyturds: 'cat tickets.txt', salami: 'cat diary.txt', lost: 'cat sticky_note.txt', doors: doors() ? doors().keys() : 'ls -l' }[id] || '';
  };
  // The way back has a fixed place at the left, and Run at the right. The rest keeps its place too when somebody starts to type, and scrolls between them.
  let rowed = '', rowAt = '';
  const keyRow = () => {
    if (!finger.matches || shown !== 'on') return; const here = where(), text = line.value.trim(), own = belongs();
    const list = [...(here !== '/' ? [['Map', 'cd /', 'back' + (S().cwd && h.done(S().cwd) ? ' next' : '')]] : []), ...(Array.isArray(own) ? own.map(([t, c]) => [t, t, c]) : own ? [[own, own, 'own']] : []), ['ls', 'ls'], ['help', 'help'], ...(text ? [['Delete', 0, 'del'], ['Run', 0, 'go']] : above() >= 0 ? [['More', 0, 'more']] : [])];
    const place = here + S().cwd, k = JSON.stringify([list, place]); if (k === rowed) return; const left = place === rowAt ? keys.scrollLeft : 0; rowed = k; rowAt = place; keys.dataset.hue = S().cwd ? dirOf(S().cwd).hue : 'map';
    keys.replaceChildren(...list.map(([t, cmd, cls]) => {
      const b = el('button', 'key ' + (cls || '')); b.type = 'button'; if (cls?.startsWith('back')) { b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.500 4.500 3 12l7.500 7.500M3.500 12H21"/></svg>'; b.setAttribute('aria-label', 'Back to the map'); } if (cls === 'more') { b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 10.500 12 3l7.500 7.500M12 3.500V21"/></svg>'; b.setAttribute('aria-label', 'More: go to the start of this answer'); } if (cls === 'own done') b.setAttribute('aria-label', t + ', locked already') /* hold-text */; b.append(el('span', '', t));
      b.onclick = () => { fx.tap(); if (cls === 'more') { const y = above(); if (y >= 0) { rolled = performance.now(); follow = false; tty.scrollTop = y; settle(); } } else if (cls === 'go') enter(); else if (cls === 'del') { line.value = C().draft = ''; keyRow(); caretAt(); } else exec(cmd); }; return b; }));
    keys.scrollLeft = left;
  };
  keys.addEventListener('mousedown', e => e.preventDefault());   // the phone's keyboard stays the way it is

  // ================================================================ files and folders
  const DIRS = ['/', '/staff', '/bin', ...T.dirs], NOW = 'Jun 11 14:58', THEN = 'Jun 11  1993';
  const hidden = n => n[0] === '.' || /\/\./.test(n);
  // Where the player is: the folder in the picture, or one that only exists in here
  const where = () => { const c = C(), s = S(); if (c.at && c.at.on !== s.cwd) c.at = null; return c.at ? c.at.p : s.cwd ? dirOf(s.cwd).path : '/'; };
  const norm = (p, base) => {
    const out = /^[/~]/.test(p) ? [] : base.split('/').filter(Boolean);
    p.replace(/^~(\w*)/, (m, u) => u === 'jsalami' || u === 'salami' ? '/staff/salami' : '/staff/sandyturds').split('/').forEach(x => { if (x === '..') out.pop(); else if (x && x !== '.') out.push(x); }); return '/' + out.join('/');
  };
  const nameOf = p => p.slice(p.lastIndexOf('/') + 1) || '/';
  const at = (base, p) => {
    let full = norm(p, base); const get = q => {
      const d = dirs.find(x => x.path === q); if (d) return { dir: true, d, path: q, name: nameOf(q) }; if (DIRS.includes(q)) return { dir: true, path: q, name: nameOf(q) };
      const x = T.files.find(x => x.p === q); if (x) return { x, path: q, name: nameOf(q) };
      const i = q.lastIndexOf('/'), up = q.slice(0, i), e = dirs.find(x => x.path === up), f = e?.files.find(x => x.n === q.slice(i + 1) && h.alive(e.id, x.n)); if (f) return { d: e, f, path: q, name: f.n };
      if (up === '/bin' && Object.hasOwn(CMDS, nameOf(q)) && !SECRET.includes(nameOf(q))) return { bin: true, path: q, name: nameOf(q) };
    };
    return get(full) || get(full.toLowerCase()) || { none: true, path: full };
  };
  const look = p => at(where(), p);
  const kids = (path, all) => {
    const out = []; if (path === '/') { ['snacks', 'naptime', 'phones', 'playground', 'bubbles'].forEach(i => out.push(at('/', dirOf(i).path))); out.push(...['/staff', '/lost_and_found', '/doors', '/bin', '/dev', '/etc', '/tmp', '/var'].map(p => at('/', p))); return out; }
    if (path === '/bin') return Object.keys(CMDS).filter(k => !SECRET.includes(k) && T.cmds[k]).sort().map(k => at('/', '/bin/' + k));
    const d = dirs.find(x => x.path === path); if (d) d.files.forEach(f => { if (h.alive(d.id, f.n)) out.push({ d, f, path: path + '/' + f.n, name: f.n }); });
    const pre = path + '/'; [...dirs.map(x => x.path), ...DIRS, ...T.files.map(x => x.p)].forEach(p => { if (p.startsWith(pre) && !p.slice(pre.length).includes('/')) { const n = at('/', p); if (all || !hidden(n.name)) out.push(n); } });
    return out;
  };
  const far = x => x.d && h.far(x.d);
  const G = () => { const s = S(); return { S: s, door: Math.max(0, Math.ceil(s.door)), crackers: s.treats, time: hhmm(), n: h.count(), slow: listening() }; };
  const textOf = x => x.f ? h.read(x.d.id, x.f) : x.bin ? `${x.name}: it's mostly crumbs. Try "man ${x.name}".` : typeof x.x.t === 'function' ? x.x.t(G()) : x.x.t;
  const seen = x => { const c = C(); if (x.x?.al && !c.seen[x.path] && !c.owe.some(o => o.k === x.path)) c.owe.push({ k: x.path, at: S().t + .9 }); };
  // Unc Al says it at the next quiet moment. After 45 seconds it isn't about anything anymore, except the one that solves the mystery
  const TOES = '/var/log/sandbox.log', LATE = 45;
  const pay = () => {
    const c = C(), t = S().t; c.owe = c.owe.filter(o => o.k === TOES || t < o.at + LATE); const o = c.owe.find(o => t > o.at); if (!o || !h.idle()) return;
    c.owe = c.owe.filter(x => x !== o); c.seen[o.k] = 1; say(['al', T.files.find(x => x.p === o.k).al]); if (o.k === TOES) wait(7500, () => josh(T.josh.toes));
  };
  const kb = x => x.dir ? 4 : x.f ? x.f.kb : x.x?.kb ?? 12, own = x => x.f ? x.f.o : x.x ? x.x.o : x.d && x.d.path.startsWith('/staff/') ? x.d.path === '/staff/salami' ? 'jsalami' : 'bsandyturds' : x.bin || !x.d ? 'root' : 'uncal';
  const short = n => n >= 1e6 ? (n / 1e6).toFixed(0) + 'G' : n >= 1000 ? (n / 1000).toFixed(1) + 'M' : n + 'K';
  const clock = () => 14 * 3600 + 58 * 60 + 7 + (S().t | 0), hhmm = sec => { const t = clock(), z = n => String(n).padStart(2, '0'); return `${z(t / 3600 | 0)}:${z((t / 60 | 0) % 60)}${sec ? ':' + z(t % 60) : ''}`; };

  // ================================================================ commands
  // A command gets its arguments and what was piped into it. It answers with text, or with bad('text') when it couldn't do it.
  const bad = (t, more) => ({ bad: t + (more ? '\n' + more : '') }), NOFILE = 'No such file or directory';
  const cut = a => { const f = [], r = []; a.forEach(x => (/^-\w/.test(x) ? f : r).push(x)); return [f.join('').replace(/-/g, ''), r]; };
  // "cd nap lights", "cat password": what did they probably mean?
  const guess = words => {
    const w = words.toLowerCase().replace(/[^a-z ]/g, ' ').trim(), d = w && dirs.find(d => d.name.toLowerCase() === w || nameOf(d.path) === w) || [[/lamp|light|nap\b/, 'naptime'], [/phone|switch/, 'phones'], [/gate|fence|playgr|sausage|slide/, 'playground'], [/bubble|tune/, 'bubbles'], [/raisin|vault|snack/, 'snacks'], [/salami|josh/, 'salami'], [/sandy|billy|home/, 'sandyturds'], [/lost|found|mitten/, 'lost'], [/door|lock/, 'doors']].filter(([r]) => r.test(w)).map(([, id]) => dirOf(id))[0];
    if (/password|clue/.test(w)) return 'Looking for clues? Type "grep password". It searches every file at once.'; if (/^(map|back|up|out)$/.test(w)) return 'To go back to the map, type "cd /".';
    return d && d.path !== where() ? `Looking for ${T.places[d.id]}? Try "cd ${d.path}".` : '';
  };
  const readAll = (name, a, stdin, fn) => {
    if (!a.length) return stdin !== undefined ? fn([['', stdin]]) : bad(`${name}: which file?`, `usage: ${T.cmds[name]?.[0] || name + ' FILE'}`);
    const got = [], errs = []; a.forEach(p => { const x = look(p); if (far(x)) errs.push(`${name}: ${p}: too far away to read`); else if (x.dir) errs.push(`${name}: ${p}: Is a directory`); else if (x.none) errs.push(`${name}: ${p}: ${NOFILE}`); else { got.push([p, textOf(x)]); seen(x); } });
    const tip = errs.length && !got.length && !far(look(a[0])) && (look(a[0]).dir ? `That's a folder. Try "ls ${a[0]}".` : elsewhere(a[0]) || guess(a.join(' '))); return { out: got.length ? fn(got) : '', bad: errs.join('\n') + (tip ? '\n' + tip : '') };
  };
  // The file exists, but in another folder
  const elsewhere = p => { const n = nameOf(p).toLowerCase(), stem = n.replace(/\.\w*$/, ''), has = kids(where()).filter(k => k.f && k.name.includes(stem)), like = stem.length > 2 && (has.find(k => k.name.startsWith(stem)) || has[0]) /* "lock" is lock_doors.sh, not unlock_doors.sh */; if (like) return `Did you mean "${runs(like) ? 'run' : 'cat'} ${like.name}"?`; const d = dirs.find(d => !h.far(d) && d.files.some(f => f.n === n && h.alive(d.id, n))); return d ? `There's one in ${d.path}. Try "cat ${d.path}/${n}".` : ''; };
  const amount = a => { let n = 10; const r = []; for (let i = 0; i < a.length; i++) { const m = /^-n?(\d+)$/.exec(a[i]); if (m) n = +m[1]; else if (a[i] === '-n') n = +a[++i] || 10; else if (!/^-\w+$/.test(a[i])) r.push(a[i]); } return [n, r]; };
  // ls -l shows as many columns as fit, and drops the least useful one first
  const now_ = x => x.f ? x.f.m !== 'Jun 11, 1993' : !!x.x?.now, room = () => Math.floor((tty.clientWidth - 2 * parseFloat(getComputedStyle(tty).paddingLeft)) / (chars() || 9));
  const long = list => {
    const rows = list.map(([x, name]) => [x.dir ? 'drwxr-xr-x' : runs(x) || x.bin || /\.sh$/.test(x.name) ? '-rwxr-xr-x' : '-rw-r--r--', own(x), short(kb(x)), now_(x) ? NOW : THEN, name]);
    const forms = [r => r, ([p, o, s, d, n]) => [p, o, s, d.slice(0, 6), n], ([p, o, s, d, n]) => [p, o, s, n], ([p, o, s, d, n]) => [p, o.slice(0, 8), s, n], ([p, o, s, d, n]) => [p.slice(0, 4), s, n]];
    const wide = rs => rs.reduce((m, r) => r.map((c, i) => Math.max(c.length, m[i] || 0)), []).reduce((n, w) => n + w + 1, -1), f = forms.find(f => wide(rows.map(f)) <= room()) || forms.at(-1); return rows.map(f).map(r => r.join('\t'));
  };
  const ls = a => {
    const [f, r] = cut(a), l = f.includes('l'), all = /a/i.test(f), many = r.length > 1, out = [], errs = [], s = S(); let base = where();
    (r.length ? r : ['.']).forEach(p => {
      const x = look(p); if (x.none) { errs.push(`ls: ${p}: ${NOFILE}`); const g = guess(p); if (g && r.length === 1) errs.push(g); return; } if (many && x.dir) out.push((out.length ? '\n' : '') + x.path + ':');
      if (!many && x.dir) base = x.path;
      if (!f && x.path === '/') { out.push(dirs.map(d => d.path + '\t' + (d.sys ? h.state(d).replace('down', 'DOWN') : '')).join('\n'), '/etc\tcomputer stuff', '/var\tlogs and secrets'); return; }
      if (/^a?$/i.test(f) && x.d?.id === 'naptime' && x.dir && !s.fixed.naptime) { out.push(h.lampMap()); if (all) out.push('.under_the_beds\t'); return; }
      const list = x.dir ? kids(x.path, all) : [x]; if (f.includes('S')) list.sort((a, b) => kb(b) - kb(a)); else if (f.includes('t')) list.sort((a, b) => now_(b) - now_(a)); if (f.includes('r')) list.reverse();
      if (l) { if (x.dir) out.push('total ' + short(list.reduce((n, k) => n + kb(k), 0))); out.push(...long([...(all && x.dir ? [[{ dir: true, path: x.path }, '.'], [{ dir: true, path: '/' }, '..']] : []), ...list.map(k => [k, x.dir ? k.name : p])])); return; }
      if (x.path === '/bin') { const n = list.map(k => k.name); for (let i = 0; i < n.length; i += 4) out.push(n.slice(i, i + 4).join('\t')); return; }
      list.forEach(k => out.push((x.dir ? k.name : p) + '\t' + (k.dir ? 'folder' : k.f ? h.SIZE(k.f.kb) : h.SIZE(kb(k))) + '\t' + own(k) + (k.d?.id === 'playground' && k.f && !s.out && !s.fixed.playground && h.mole() === k.name ? '\tsalami.exe is here!' : '')));
    });
    return { out: out.join('\n'), bad: errs.join('\n'), base, kind: l ? 'll' : 'ls', art: r.length < 2 && look(r[0] || '.').d?.id === 'doors' && 'last' };
  };
  const cd = a => {
    let p = a.join(' '); const c = C(); if (p === '--') p = ''; if (p === '-') { if (!c.prev) return bad('cd: OLDPWD not set', 'You haven\'t been anywhere yet.'); p = c.prev; }
    const back = where(), x = look(p || '~'), s = S(); if (x.none || !x.dir) return bad(x.none ? `cd: ${p}: ${NOFILE}` : `cd: ${p}: Not a directory`, x.none ? guess(p) : `That's a file. Try "${runs(x) ? 'run' : 'cat'} ${p}".`);
    if (x.d) { const d = x.d; if (d.id === 'doors' && h.count() < 5) { h.cd('doors'); return bad('doors: locked until everything else works'); } h.cd(d.id); if (s.cwd !== d.id) return ''; c.at = null; if (back !== x.path) c.prev = back; if (d.id === 'doors' && doors()) return s.mode === 'play' && s.tdoors ? doors().look() : ''; return s.fixed[d.id] ? h.goalOf(d.id) : (d.id !== 'naptime' ? d.id === 'phones' && [0, 1, 2].every(i => s.clues[i]) ? d.tgoal.replace(/Look for clues.*/, 'You have all 3 clues.') : d.tgoal || d.goal : (W() ? T.nap : d.tgoal) + '\n' + h.lampMap()); }
    h.cd(null); c.at = x.path === '/' ? null : { p: x.path, on: s.cwd }; if (back !== x.path) c.prev = back;
    return x.path === '/staff' ? 'Two folders in /staff: /staff/sandyturds and /staff/salami' : a[0] === '-' ? x.path : '';
  };
  // The word may be a pattern, the way it is on a real one: . * [a-z] ^ $ and with -E also | + ? ( ). Whatever isn't a pattern is just text.
  const pattern = (q, f) => {
    if (f.includes('F')) return null; let p = q.replace(/\[:digit:\]/g, '0-9').replace(/\[:alpha:\]/g, 'a-z').replace(/\[:space:\]/g, '\\s'); if (!f.includes('E')) p = p.replace(/\\([|(){}+?])|([|(){}+?])/g, (m, a, b) => a || '\\' + b).replace(/^\*/, '\\*');
    try { return new RegExp(f.includes('w') ? `\\b(?:${p})\\b` : p, 'i'); } catch (e) { return null; }
  };
  const grep = (a, stdin) => {
    const [f, r] = cut(a), names = f.includes('l'), v = f.includes('v'), c = f.includes('c'), num = f.includes('n'), s = S(); if (!r.length) return bad('grep: search for what?', 'usage: grep WORD [FILE...]');
    let q, targets = null; if (stdin !== undefined && r.length === 1) q = r[0]; else {
      const rest = r.slice(1), hit = rest.length && rest.every(p => /[/.~*]/.test(p) || !look(p).none) ? rest : []; if (hit.length) { q = r[0]; targets = hit; } else q = r.join(' ');
    }
    q = q.toLowerCase(); const like = pattern(q, f), fits = l => (l.toLowerCase().includes(q) || !!like?.test(l)) !== v;
    if (stdin !== undefined && !targets) { const hits = stdin.split('\n').filter(fits); return { out: c ? String(hits.length) : hits.join('\n'), fail: !hits.length }; }
    s.grep = true; const files = [], errs = [], clues = [];
    if (targets) targets.forEach(p => { const x = look(p); if (x.none) errs.push(`grep: ${p}: ${NOFILE}`); else if (far(x)) errs.push(`grep: ${p}: too far away to read`); else files.push(...(x.dir ? walk(x) : [x])); });
    else { dirs.forEach(d => { if (!h.far(d)) d.files.forEach(f => { if (h.alive(d.id, f.n)) files.push({ d, f, path: d.path + '/' + f.n }); }); }); T.files.forEach(x => files.push({ x, path: x.p })); }
    const hits = files.filter(x => !x.dir && !x.bin).flatMap(x => { const ls = (x.f ? h.peek(x.d.id, x.f) : textOf(x)).split('\n'), got = ls.map((l, n) => [l, n + 1]).filter(([l]) => fits(l) && (!v || l)); if (got.length && !v && x.f?.clue !== undefined && !s.clues[x.f.clue]) { s.clues[x.f.clue] = true; clues.push(x.f.clue); } const one = targets?.length === 1 && files.length === 1; return names ? got.length ? [x.path] : [] : c ? [one ? String(got.length) : `${x.path}: ${got.length}`] : got.map(([l, n]) => one ? (num ? n + ':' : '') + l : `${x.path}:${num ? n + ':' : ''} ${l.trim()}`); });
    if (clues.length) h.clues(); const all = [0, 1, 2].filter(i => s.clues[i]);
    return { out: hits.join('\n') || (errs.length ? '' : `grep: no "${q}" anywhere`), fail: !hits.length, note: clues.length && !s.fixed.phones ? `Phone clues found: ${all.length} of 3. ${all.map(i => h.clueText(i)).join(' ')}` : '', bad: errs.join('\n') };
  };
  const walk = x => kids(x.path, true).flatMap(k => k.dir ? [k, ...walk(k)] : [k]);
  const tree = ([p = '.'], ...x) => { const r = look(p); if (r.none || !r.dir) return bad(`tree: ${p}: ${NOFILE}`); let f = 0, d = 0; const go = (n, pre) => { const k = kids(n.path); return k.flatMap((c, i) => { const end = i === k.length - 1; if (c.dir) d++; else f++; return [`${pre}${end ? '└──' : '├──'} ${c.name}`, ...(c.dir && c.path !== '/bin' && r.path !== '/' ? go(c, pre + (end ? '    ' : '│   ')) : [])]; }); }; const out = go(r, ''); return { out: [r.path, ...out, '', `${d} folder${d === 1 ? '' : 's'}, ${f} files, 1 toddler hiding in the tree`].join('\n'), base: r.path }; };
  const find = (a, stdin) => {
    const i = a.findIndex(x => /^-i?name$/.test(x)), top = i ? a[0] : undefined, x = top !== undefined && !/^-/.test(top) ? look(top) : look('.'); if (i < 0 && a.length && !(x.dir && /[/.~]/.test(top))) return grep(a, stdin);   // the way it has always worked in here
    if (x.none) return bad(`find: ${top}: ${NOFILE}`); const pat = i >= 0 ? glob(a[i + 1] || '*') : null, out = walk(x).filter(k => !far(k) && (!pat || pat.test(k.name))).map(k => k.path); return out.join('\n') || 'find: nothing like that in here. Did you look under the slide?';
  };
  const glob = p => new RegExp('^' + p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');
  const spread = a => a.flatMap(x => { if (!/[*?]/.test(x) || x[0] === '-') return [x]; const i = x.lastIndexOf('/'), up = i < 0 ? '.' : x.slice(0, i) || '/', d = look(up), g = glob(x.slice(i + 1)); const hit = d.dir ? kids(d.path, x[i + 1] === '.').filter(k => g.test(k.name)).map(k => (i < 0 ? '' : x.slice(0, i + 1)) + k.name) : []; return hit.length ? hit : [x]; });

  const heavy = x => x.dir ? 4 + kids(x.path, true).reduce((n, k) => n + heavy(k), 0) : kb(x);
  const du = a => {
    const [f, r] = cut(a), errs = [], rows = (r.length ? r : ['.']).flatMap(p => { const x = look(p); if (x.none) { errs.push(`du: ${p}: ${NOFILE}`); return []; } const inside = x.dir && !f.includes('s') ? kids(x.path, true).filter(k => k.dir || f.includes('a')).map(k => [k, `${p.replace(/\/$/, '')}/${k.name}`]) : []; return [...inside, [x, p]]; });
    return { out: rows.map(([x, p]) => `${short(heavy(x))}\t${p}`).join('\n'), bad: errs.join('\n'), kind: 'll', base: where() };
  };

  const run = a => {
    let p = a[0]; if (!p) return bad('run: which file?', 'usage: run FILE'); let x = look(p); if (x.none && !look(p + '.lamp').none) x = look(p += '.lamp');
    if (x.bin) return exec1([x.name, ...a.slice(1)]); if (x.dir) return bad(`run: ${p}: Is a directory`, `Try "cd ${p}".`); if (x.none) return { bad: `run: ${p}: no such file here${elsewhere(p) ? '\n' + elsewhere(p).replace('Try "cat', 'Try "run') : guess(p) ? '\n' + guess(p) : ''}` };
    if (!x.f) return bad(`${x.name}: that is not a program. Try "cat ${p}".`); return start(x, a.slice(1));
  };
  const start = (x, args) => {
    const s = S(), { d, f } = x, n = f.n; if (h.far(d)) return h.count() < 5 ? 'doors: locked until everything else works' : 'Too far away. Type "cd /doors" to go there.';
    if (s.cwd !== d.id) h.cd(d.id); C().at = null;
    if (f.act === 'password' && !s.fixed.phones && args.length) { if (h.guess(args.join(''))) { h.fix('phones'); return ''; } fx.laugh(); h.nudge(-4); return h.wrong(); }
    if (f.act === 'password' && !s.fixed.phones && !W()) return 'usage: run switchboard.sh PASSWORD';
    if (f.run && (s.fixed.playground || d.id !== 'playground')) return s.fixed.snacks && d.id === 'snacks' ? 'The snack vault is already open.' : f.run;
    if (!f.act && (d.id !== 'playground' || s.fixed.playground || s.out && f.o !== 'jsalami')) return `${n}: that is not a program. Try "cat ${n}".`;
    return h.use(d.id, n);
  };

  // The text version of catching Marr, for devices with no 3D
  const toss = () => {
    const s = S(); if (!s.out || s.fixed.playground) return 'You toss a snack. A toddler eats it off the floor. Nothing else happens.';
    if (W()) { h.catchMarr(); return ''; } if (s.lured >= 3) return 'Marr is already in his pen. Flip the breakers, in rainbow order.';
    if (s.cwd !== 'playground') h.cd('playground'); s.lured++; fx.tap();
    return ['Marr sniffs the air and stomps halfway across the playground. Toss another one.', 'Chomp. He can see the pen from here. One more.', 'Marr is in the pen! Now get the power back on.\nThere are six breakers, one for each color. Flip them in rainbow order, starting with "flip red".'][s.lured - 1];
  };
  const flip = ([c = '']) => {
    const s = S(); if (!s.out || s.fixed.playground) return 'flip: every breaker is already on'; if (W()) { h.catchMarr(); return ''; } if (s.lured < 3) return 'flip: not while Marr is out. Type "toss snacks" first.';
    const order = ['red', 'orange', 'yellow', 'green', 'blue', 'violet'], want = order[s.flipped], v = c.toLowerCase() === 'purple' ? 'violet' : c.toLowerCase();
    if (v !== want) { h.nudge(-2); return `Bzzt. That isn't next. ${s.flipped ? `The last one you flipped was ${order[s.flipped - 1]}.` : 'Rainbows start with red.'}`; }
    fx.pad(s.flipped % 4); if (++s.flipped < 6) return `${v}: on. ${6 - s.flipped} to go.`; print('violet: on\n\nThe fence hums back to life.'); h.fix('playground'); return '';
  };

  const cmdLine = k => [T.cmds[k][0].split(' [')[0], T.cmds[k][1]].join('\t');
  const help = ([what]) => {
    if (what === 'all') return { base: 'help', out: [['ls', 'cd', 'pwd', 'tree', 'find', 'file'], ['cat', 'head', 'tail', 'grep', 'wc', 'sort', 'echo'], ['run', 'rm', 'kill', 'ps', 'top', 'toss', 'flip', ...(h.extra?.reach ? ['reach'] : []), ...(doors() ? ['hold', 'let'] : [])], ['who', 'whoami', 'finger', 'mail', 'write', 'ping'], ['status', 'hint', 'secrets', 'history', 'man', 'sudo'], ['date', 'cal', 'df', 'du', 'uptime', 'uname', 'fortune'], ['clear', ...(W() ? ['minimize', 'exit'] : [])]].map(g => g.map(cmdLine).join('\n')).join('\n\n') + '\n\nPipes work: ls | sort. So do Tab, the up arrow, * and !!' };
    if (what) return man([what]);
    return { base: 'help', out: ['ls\tsee what\'s in this folder\ncd FOLDER\tgo to a folder\ncd /\tgo back to the map', 'cat FILE\tread a file\ngrep WORD\tsearch every file at once, like "grep password"', 'run FILE\trun a program or press a switch\nrm FILE\tthrow a file away\nkill NAME\tshut down a program', `${h.extra?.reach ? 'reach\tsend Unc Al\'s foot after another box of crackers\n' : ''}status\twhat's broken, the door and the crackers\nhint\task Unc Al for help\nclear\tclear this window${W() ? '\nmin, exit\tfold this window, or close it' : ''}\nhelp all\teverything else it can do`, ...[doors()?.help()].filter(Boolean) /* hold-text: at the end, because that is what stays in sight */].join('\n\n') + `\n\nYou can also ${finger.matches ? 'tap' : 'click'} any name with dots under it.` };
  };
  const man = ([k = '']) => {
    k = k.toLowerCase(); if (!k) return help([]); const page = T.man[{ toddlers: 'toddler', raptors: 'toddler', raptor: 'toddler', salami: 'josh', jsalami: 'josh', cracker: 'crackers', snacks: 'crackers' }[k] || k]; if (page) return page;
    const c = T.cmds[{ dir: 'ls', less: 'cat', more: 'cat', open: 'cat', sh: 'run', min: 'minimize', talk: 'write', logout: 'exit' }[k] || k]; return c ? `${k} - ${c[1]}\nusage: ${c[0]}\n\n${c[2]}` : bad(`No manual entry for ${k}`, 'Nobody has written that one down yet.');
  };

  // Josh answers with the first pattern that fits. The same question twice gets the next line.
  const josh = text => print(`Message from jsalami on tty2: ${text}`, 'msg');
  const wait = (ms, fn) => { const c = C(); setTimeout(() => { if (S().con === c && S().mode === 'play') fn(); }, ms); };
  const write = a => {
    const c = C(), who = (a[0] || '').toLowerCase(), alias = { josh: 'jsalami', salami: 'jsalami', al: 'uncal', unc: 'uncal', billybob: 'bsandyturds', me: 'bsandyturds', raptor: 'raptors', toddlers: 'raptors' }, to = alias[who] || who, text = a.slice(1).join(' ').trim();
    if (!to) return bad('write: write to who?', 'usage: write NAME WORDS, like "write jsalami hello"'); if (to !== 'jsalami') return T.write[to] || bad(`write: ${a[0]} is not logged in`, 'Josh is, though. Try "write jsalami hello".');
    let r = T.josh.quiet; if (text) { const i = T.josh.say.findIndex(([re]) => re.test(text)), set = i < 0 ? T.josh.else : T.josh.say[i][1], k = 'j' + i, n = c.told[k] || 0; c.told[k] = n + 1; r = set[n % set.length]; }
    joshAt = Math.max(joshAt, 60); wait(calm ? 100 : 1100, () => josh(r)); return text ? 'Sent to jsalami on tty2.' : '';
  };

  const mails = () => { const s = S(); return T.mail.filter(m => !m.need || (typeof m.need === 'number' ? h.count() >= m.need : s.fixed[m.need])); };
  const mail = ([n]) => {
    const list = mails(), c = C(); if (n === undefined) return { base: 'help', out: `${list.length} messages for bsandyturds\n${list.map((m, i) => `mail ${i + 1}\t${m.from}\t${m.about}`).join('\n')}` };
    const m = list[+n - 1]; if (!m) return bad(`mail: ${n}: No such message`, `You have ${list.length}. Type "mail" to see them.`); const more = list[+n]; return `From ${m.from}: ${m.about}\n${m.t}${more ? `\nNext: "mail ${+n + 1}"` : ''}`;
  };
  const finger_ = ([n]) => {
    if (!n) return who(); const k = { josh: 'jsalami', salami: 'jsalami', al: 'uncal', billybob: 'bsandyturds', sandyturds: 'bsandyturds', toddlers: 'raptors', toddler: 'raptors', raptor: 'raptors' }[n.toLowerCase()] || n.toLowerCase(), f = T.finger[k]; if (!f) return bad(`finger: ${n}: no such user`, 'Everybody\'s in /etc/passwd.');
    return `Login\t${k}\nName\t${f[0]}\nOffice\t${f[1]}\nNow\t${f[2](G())}\nPlan\t${f[3]}`;
  };
  const who = () => `bsandyturds\ttty1\t14:58\tyou\njsalami\ttty2\t14:57\tlaughing\nuncal\tdoor\tsince 1954\tholding it`;
  const ps = a => {
    const s = S(), off = s.fixed.playground || s.out; if (!a.length) return off ? 'toddlers.exe\trunning, running, running' : 'salami.exe\thopping around /playground\ntoddlers.exe\trunning, running, running';
    const eat = s.treatT > 0; return ['USER\tPID\t%CPU\tCOMMAND', 'uncal\t1\t99\thold_door --both', `jsalami\t13\t80\t${off ? 'sulk --loudly' : 'salami.exe'}`, `raptors\t201\t100\t${eat ? 'chew' : 'push_door'}`, `raptors\t202\t100\t${eat ? 'chew --open-mouth' : 'push_door --harder'}`, 'raptors\t203\t2\tlick_window', `marr\t65\t65\t${s.fence === 'down' ? 'escape --with-spoon' : 'nap --angrily'}`, 'bsandytu\t404\t1\tlook_busy'].join('\n');
  };
  const top = () => `load average: loud, louder, loudest\n30 toddlers: 29 running, 1 in a sleeve\n\n${ps(['aux']).split('\n').map(l => l.split('\t')).sort((a, b) => a[0] === 'USER' ? -1 : b[0] === 'USER' ? 1 : b[2] - a[2]).slice(0, 5).map(r => r.join('\t')).join('\n')}`;
  const df = () => { const s = S(); return `Mounted on\tSize\tUse%\tFull of\n/snacks\t48G\t${s.fixed.snacks ? '0%\tnothing, since the smashing' : s.gone['snacks/one_raisin.txt'] ? '100%\tsomething that isn\'t a snack' : '100%\tsomething enormous'}\n/naptime\t30 cots\t${s.fixed.naptime ? '100%\tmostly pillows' : '3%\tUnc Al'}\n/sandbox\t2 tons\t110%\tsand, and shoes\n/uncal\t40 yrs\t94%\tpatience`; };
  const cal = () => { const d = [...Array(2).fill('   '), ...Array.from({ length: 30 }, (_, i) => i === 10 ? '[!]' : 'nap')], rows = []; for (let i = 0; i < d.length; i += 7) rows.push(d.slice(i, i + 7).join(' ')); return `        June 1993\nSun Mon Tue Wed Thu Fri Sat\n${rows.join('\n')}\n[!] is today. It was going to be nap.`; };
  const date = () => `Fri Jun 11 ${hhmm(true)} NAP 1993`;
  const status = () => {
    const s = S(), c = [0, 1, 2].filter(i => s.clues[i]).length, sys = dirs.filter(d => d.sys && d.id !== 'doors'), up = sys.filter(d => s.fixed[d.id]), out = sys.filter(d => !s.fixed[d.id]), list = l => l.map(d => d.path).join(' ');
    return [out.length ? `DOWN\t${list(out)}` : doors()?.status() || 'Next\t/doors, and lock all three', ...(up.length ? [`Working\t${list(up)}`] : []), `Door\t${s.relaxed ? 'no time limit' : `${Math.max(0, Math.ceil(s.door))}%${listening() ? ', half speed while you type' : ''}`}`, `Crackers\t${s.relaxed ? 'not needed today' : `${s.treats} box${s.treats === 1 ? '' : 'es'}`}`, ...(s.fixed.phones ? [] : [`Clues\t${c} of 3${c < 3 ? ', try "grep password"' : ' for the phones'}`]), `Marr\t${s.fence === 'down' ? 'loose' : 'in his pen'}`].join('\n');
  };

  // ---------- secret codes
  const NAMES = T.secrets.map(s => s[0]);
  const secret = k => { const c = C(); if (c.found.includes(k)) return; c.found.push(k); fx.good(); const n = c.found.length; wait(500, () => print(n === NAMES.length ? 'That\'s all 8 secrets! You\'re officially nosy. Unc Al is so proud.' : `Secret ${n} of ${NAMES.length} found. Type "secrets" for the next riddle.`, true)); };
  // Every time it's asked, another riddle that hasn't been solved
  const secrets = () => { const c = C(), rest = T.secrets.filter(([k]) => !c.found.includes(k)), next = rest.length && rest[c.riddle++ % rest.length]; return `Secret codes found: ${c.found.length} of ${NAMES.length}${next ? `\n\nA riddle for ${c.found.length ? 'another' : 'the first'} one:\n${next[1]}${rest.length > 1 ? '\n\nToo hard? Type "secrets" again for a different one.' : ''}` : '\n\nThat\'s every last one. Josh is furious.'}`; };
  const duck = t => { const lines = []; t.split(' ').forEach(w => { const l = lines.at(-1); if (l !== undefined && (l + ' ' + w).length <= 26) lines[lines.length - 1] = l + ' ' + w; else lines.push(w.slice(0, 26)); }); const n = Math.max(...lines.map(l => l.length)); return ` ${'_'.repeat(n + 2)}\n${lines.slice(0, 5).map(l => `( ${l.padEnd(n)} )`).join('\n')}\n ${'-'.repeat(n + 2)}\n     \\\n      \\   __\n       __( o)>\n       \\ <_. )\n        \`---'`; };
  const REX = '          ____\n   __   / o  \\____\n  /  \\ |   vvvvvv|\n /    \\|  RAWWWR /\n/   \\_ \\  ^^^^^\n    __\\ |\n   /_____\\';
  const CASTLE = '      |>    |>\n     /\\      /\\\n  |-|--|-||-|--|-|\n  |   __     __  |\n  |  |  |   |  | |\n~~~~~~~~~~~~~~~~~~~~  moat\n~~~~~~~~~~~~~~~~~~~~  moat 2';
  // Little shows in the picture. They sit on top, can't be pressed and clean up after themselves
  const show = (cls, svg, ms) => { if (!W()) return; const e = el('div', 'con-show ' + cls, undefined, screen); e.setAttribute('aria-hidden', true); e.innerHTML = svg; setTimeout(() => e.remove(), ms); };
  const ART = {
    poptart: `<svg viewBox="0 0 330 90">${['#e8382f', '#ff8a1f', '#ffce1f', '#37a84a', '#2386e0', '#7b46c9'].map((c, i) => `<path d="M0 ${20 + i * 9}q18-9 36 0t36 0 36 0 36 0 36 0 36 0" fill="none" stroke="${c}" stroke-width="9.500"/>`).join('')}<rect x="204" y="8" width="92" height="70" rx="11" fill="#d99a53"/><rect x="212" y="16" width="76" height="54" rx="9" fill="#ff9ecb"/><g fill="#fff"><circle cx="226" cy="28" r="3"/><circle cx="272" cy="26" r="3"/><circle cx="250" cy="60" r="3"/></g><g fill="#7b46c9"><circle cx="250" cy="24" r="3"/><circle cx="222" cy="58" r="3"/><circle cx="279" cy="58" r="3"/></g><g fill="#2b1637"><circle cx="238" cy="42" r="4.500"/><circle cx="264" cy="42" r="4.500"/></g><path d="M243 50q8 7 16 0" fill="none" stroke="#2b1637" stroke-width="3" stroke-linecap="round"/></svg>`,
    nap: '<span>z</span><span>z</span><span>Z</span>',
    castle: '<svg viewBox="0 0 220 130"><path d="M8 122V62h16v10h12V62h16v10h10V44h16v10h12V30h40v24h12V44h16v28h10V62h16v10h12V62h16v60z" fill="#e3b768"/><path d="M62 122V72M158 122V72" stroke="#c4934a" stroke-width="4"/><path d="M92 122V98a18 18 0 0 1 36 0v24z" fill="#8a6230"/><path d="M110 30V6" stroke="#2b1637" stroke-width="4"/><path d="M112 5l24 8-24 8z" fill="#ff7f6a"/><path d="M0 122h220" stroke="#2386e0" stroke-width="10"/></svg>',
  };
  const codes = {
    dance: () => { h.party(); app.classList.add('con-dance'); setTimeout(() => app.classList.remove('con-dance'), 3200); secret('dance'); return T.found.dance; },
    nap: () => { show('nap', ART.nap, 3600); secret('nap'); return T.found.nap; },
    poptart: () => { show('poptart', ART.poptart, 3600); [0, 1, 2, 3, 4, 5].forEach(i => tone([523, 587, 659, 784, 880, 1047][i], .16, 'square', .035, i * .12)); secret('poptart'); return `${T.found.poptart}\n\n ~=~=~=~=~ ,------,\n ~=~=~=~=~ | o  o |\n ~=~=~=~=~ '------'`; },
    beanie: () => { C().beanie = true; hat(); secret('beanie'); return T.found.beanie; },
    rawr: () => { const loose = S().fence === 'down'; h.rawr(loose); secret('rawr'); return loose ? T.found.rawr.loose + (W() ? '' : '\n\n' + REX) : T.found.rawr.pen; },
    ducksay: (a, stdin) => { const t = (stdin ?? a.join(' ')).replace(/\s+/g, ' ').trim(); if (!t) return bad('ducksay: the duck is waiting', 'usage: ducksay WORDS'); secret('ducksay'); return duck(t); },
  };
  const hat = () => bar.classList.toggle('hat', !!C().beanie);
  const sudo = a => {
    const s = S(), c = C(), what = a.join(' ').toLowerCase().replace(/^(-\w+ )+/, '').replace(/^\/|\/$/g, '');
    if (/^(get |order |toss )?(snacks?|crackers)$/.test(what)) {
      if (c.snacks) return T.snacksNo.used; secret('snacks');   // the code counts right away. The box waits until there's room for it
      if (s.relaxed) return T.snacksNo.relaxed; if (s.treats + (s.reach?.on ? 1 : 0) >= 3) return T.snacksNo.full;
      c.snacks = true; s.treats++; h.paint(); if (h.idle()) say(['al', T.found.snacks[1]]); return T.found.snacks[0];
    }
    if (/^make (me )?(a )?sand ?castle$/.test(what)) { show('castle', ART.castle, 5200); fx.good(); secret('sandcastle'); return `${T.found.sandcastle}\n\n${CASTLE}`; }
    if (/^make (me )?(a )?sandwich$/.test(what)) return 'Okay. ...No, wait. We only do sandcastles.'; return what ? T.sudo[c.sudo++ % T.sudo.length] : bad('sudo: do what?', 'usage: sudo WORDS');
  };

  const SECRET = ['rawr', 'dance', 'poptart', 'nap', 'beanie', 'ducksay', ...Object.keys(T.gags), 'min', 'logout', 'quit', 'dir', 'sh', 'open', 'less', 'more', 'lights', 'please', 'w', 'id', 'true', 'false', 'talk', 'vim', 'ed', 'code', 'unsmash', 'hi', 'shutdown', 'halt', 'wget', 'curl', 'egrep', 'fgrep'];
  const CMDS = {
    help, man, ls, cd, grep, find, tree, run, mail, write, ps, top, df, du, cal, date, status, secrets, sudo, who, w: who, finger: finger_, ...codes,
    cat: (a, i) => readAll('cat', a, i, l => l.map(x => x[1]).join('\n')),
    head: (a, i) => { const [n, r] = amount(a); return readAll('head', r, i, l => l.map(x => (l.length > 1 ? `==> ${x[0]} <==\n` : '') + x[1].split('\n').slice(0, n).join('\n')).join('\n')); },
    tail: (a, i) => { const [n, r] = amount(a); return readAll('tail', r, i, l => l.map(x => (l.length > 1 ? `==> ${x[0]} <==\n` : '') + x[1].split('\n').slice(-n).join('\n')).join('\n')); },
    wc: (a, i) => { const [f, r] = cut(a); return readAll('wc', r, i, l => l.map(([n, t]) => [...(!f || f.includes('l') ? [t ? t.split('\n').length : 0] : []), ...(!f || f.includes('w') ? [t.split(/\s+/).filter(Boolean).length] : []), ...(!f || f.includes('c') ? [t.length] : []), ...(n ? [n] : [])].join('\t')).join('\n')); },
    sort: (a, i) => { const [f, r] = cut(a); return readAll('sort', r, i, l => { const size = s => { const m = /([\d.]+)\s*(K|M|G)?/i.exec(s.replace(/^\S*[a-z]\S*\t/i, '')); return m ? m[1] * ({ k: 1, m: 1e3, g: 1e6 }[m[2]?.toLowerCase()] || 1) : 0; }, o = l.map(x => x[1]).join('\n').split('\n').sort((x, y) => /[nh]/.test(f) ? size(x) - size(y) : x.localeCompare(y)); return (f.includes('r') ? o.reverse() : o).join('\n'); }); },
    echo: a => a[0] === '-n' ? a.slice(1).join(' ') : a.join(' ').replace(/\$HOME\b/g, '/staff/sandyturds').replace(/\$USER\b/g, 'bsandyturds').replace(/\$\w+/g, '') || ' ',
    pwd: () => where(), whoami: () => 'bsandyturds (founder, sandbox attendant, acting head of IT)', id: () => 'uid=3(bsandyturds) gid=7(sandbox) groups=7(sandbox),8(beanies)',
    uname: ([f]) => f ? 'Spectrum UNIX 4.1.93 spectrum #1 Fri Jun 11 1993 crayon-powered' : 'UNIX', uptime: () => ` ${hhmm(true)} up 40 years, 2 users, 0 naps, load average: loud, louder, loudest`,
    file: a => a.length ? a.map(p => { const x = look(p); return x.none ? `file: ${p}: ${NOFILE}` : `${p}: ${T.kinds[x.dir ? 'dir' : /\.(\w+)$/.exec(x.name)?.[1]] || (x.bin ? 'a program' : hidden(x.name) ? 'hidden, and now it\'s embarrassed' : T.kinds.txt)}`; }).join('\n') : bad('file: which file?', 'usage: file FILE'),
    which: ([n = '']) => !n ? bad('which: which what?') : Object.hasOwn(CMDS, n) && T.cmds[n] ? '/bin/' + n : bad(`which: no ${n} in (/bin /sandbox /under/the/slide)`),
    ping: ([n]) => { if (!n) return bad('ping: ping who?', 'usage: ping NAME, like "ping door"'); const k = { al: 'uncal', doors: 'door', grandma: 'parents', phones: 'parents', geniuses: 'tiny_geniuses' }[n.toLowerCase()] || n.toLowerCase(), f = T.ping[k]; return f ? f(G()) : bad(`ping: ${n}: Unknown host`, 'Everybody you can knock on is in /etc/hosts.'); },
    fortune: () => { const c = C(), n = c.fortune = ((c.fortune ?? Math.random() * T.fortunes.length | 0) + 1) % T.fortunes.length; return T.fortunes[n]; },
    history: () => C().past.map((x, i) => `${String(i + 1).padStart(3)}  ${x}`).join('\n'),
    rm: a => {
      const [, r] = cut(a), p = r[0]; if (!p) return bad('rm: which file?', 'usage: rm FILE'); if (r.length > 1) return bad('rm: one at a time. This is a daycare, not a demolition.'); const x = look(p); if (x.dir) return 'rm: absolutely not. Unc Al would faint.'; if (x.none) return bad(`rm: ${p}: ${NOFILE}`, elsewhere(p) ? `There's one in ${dirs.find(d => d.files.some(f => f.n === nameOf(p).toLowerCase())).path}.` : ''); if (far(x)) return `rm: ${p}: too far away`;
      if (!x.f) return x.path === '/etc/passwd' ? 'rm: /etc/passwd: That\'s all your friends! No!' : `rm: ${p}: Permission denied. Unc Al is saving that.`; return h.trash(x.d.id, x.f.n);
    },
    kill: a => { const s = S(), [, r] = cut(a), p = r[0] || ''; if (/^(raptors?|toddlers?(\.exe)?|20[123])$/i.test(p)) return bad(`kill: ${p}: Operation not permitted`, 'They\'re children! Toss them some crackers.'); if (/^(uncal|al|1|marr|65)$/i.test(p)) return bad(`kill: ${p}: Operation not permitted`, 'He says no, thank you.'); if (s.fixed.playground || s.out) return 'kill: salami.exe is not running'; if (!/salami|^13$/i.test(p)) return 'kill: which program? The only one misbehaving is salami.exe'; if (s.cwd !== 'playground') h.cd('playground'); C().at = null; return h.whack(); },
    toss, flip, hint: () => h.hint(), clear: () => { C().log.length = 0; log.replaceChildren(); return ''; },
    talk: a => write(a.length ? a.length === 1 && !T.finger[a[0].toLowerCase()] ? ['jsalami', ...a] : a : ['jsalami']),
    please: () => 'You are very polite. It will not help.', true: () => '', false: () => ({ out: '', fail: true }), egrep: (a, i) => grep(['-E', ...a], i), fgrep: (a, i) => grep(['-F', ...a], i),
    exit: () => { if (W()) { wait(0, close); return ''; } return 'There is nowhere to exit to. The toddlers are out there.'; },
    minimize: () => { if (W()) { wait(0, fold); return ''; } return 'minimize: this is the whole game. It doesn\'t get any smaller.'; },
    open: a => { const x = look(a[0] || '.'); return x.dir ? a[0] ? cd(a) : bad('open: which file?', 'usage: open FILE') : x.f?.act ? run(a) : CMDS.cat(a); },
    lights: () => 'The night-lights are in /naptime. Try "cd /naptime".',
  };
  Object.assign(CMDS, { dir: ls, sh: a => a.length ? run(a) : 'You\'re already in one. It\'s shells all the way down.', less: CMDS.cat, more: CMDS.cat, min: CMDS.minimize, logout: CMDS.exit, quit: CMDS.exit, ...h.extra });
  Object.entries(T.gags).forEach(([k, t]) => { CMDS[k] = () => t; }); CMDS.make = a => /castle/i.test(a.join()) ? bad('make: sandcastle: Permission denied', 'Only the boss of the computer gets to build. Who asks the boss?') : T.gags.make; Object.assign(CMDS, { vim: CMDS.vi, ed: CMDS.vi, ':wq': CMDS[':q'], ':q!': CMDS[':q'], hi: CMDS.hello });
  // The same joke under another name starts with the name that was typed
  Object.entries({ code: 'emacs', shutdown: 'reboot', halt: 'reboot', wget: 'telnet', curl: 'telnet' }).forEach(([k, of]) => { CMDS[k] = () => T.gags[of].replace(/^\w+/, k); });

  // ---------- reading a line: quotes, ; and &&, pipes, * and !!
  const words = s0 => { const s = s0.replace(/(^|\s)<\s*/g, '$1'); const out = []; let w = '', q = '', got = false; for (const ch of s) { if (q) { if (ch === q) q = ''; else w += ch; } else if (/["'`]/.test(ch)) { q = ch; got = true; } else if (/\s/.test(ch)) { if (w || got) out.push(w); w = ''; got = false; } else w += ch; } if (w || got) out.push(w); return q ? s.replace(/["'`]/g, '').split(/\s+/).filter(Boolean) : out; };
  const split = (s, re, cuts = []) => { const out = ['']; let q = ''; const odd = (s.match(/["'`]/g) || []).length % 2; for (let i = 0; i < s.length; i++) { const ch = s[i]; if (!odd && /["'`]/.test(ch)) q = q === ch ? '' : q || ch; const m = !q && re.exec(s.slice(i)); if (m && !m.index) { cuts.push(m[0].trim()); out.push(''); i += m[0].length - 1; } else out[out.length - 1] += ch; } return out; };
  const near = c => { const g = guess(c); if (g) return g; const k = [...Object.keys(CMDS)].filter(k => !SECRET.includes(k)).find(k => k.length > 2 && c.length > 2 && h.off(k, c) === 1); return k ? `Did you mean "${k}"?` : doors()?.near() || 'Type "help" to see what works.'; };
  const exec1 = (a, stdin) => {
    let [c, ...r] = a; const raw = c; c = c.toLowerCase(); if (!['echo', 'ducksay', 'write', 'find'].includes(c)) r = spread(r);
    const own = doors()?.run(c, r); if (own !== undefined) return own;   // hold-text
    if (Object.hasOwn(CMDS, c)) { if (c === 'cd' || c === 'help') r = r.filter(x => !/^-\w/.test(x)); return CMDS[c](r, stdin); }
    const x = look(raw); if (x.f || x.x || x.bin) return run([raw, ...r]); if (x.dir) return bad(`sh: ${raw}: Is a directory`, `Try "cd ${raw}".`);
    return bad(raw.includes('/') ? `sh: ${raw}: ${NOFILE}` : `sh: ${raw}: command not found`, near([raw, ...r].join(' ')));
  };
  const exec = v => {
    const c = C(); v = v.trim().replace(/^\$ +/, ''); if (!v || S().mode !== 'play') return; touched();
    let old = v; v = v.replace(/!!/g, () => c.past.at(-1) ?? '').replace(/^!(\d+)$/, (m, n) => c.past[n - 1] ?? m).replace(/^!([a-z]\w*)$/i, (m, p) => c.past.findLast(x => x.startsWith(p)) ?? m); if (!v) v = old;
    if (v !== c.past.at(-1)) c.past.push(v); if (c.past.length > 200) c.past.shift(); hist = c.past.length; print('$ ' + v, 'cmd'); if (/^!/.test(v)) { print(`sh: ${v}: event not found`, 'err'); return; }
    if (v[0] === '#') return;
    // ; always goes on, && only when it worked and || only when it didn't. A message to somebody is one long text.
    const cuts = [], parts = /^(write|talk)\s/i.test(v) ? [v] : split(v, /^(&&|\|\||;)/, cuts), free = parts.length === 1 && /^(write|talk)\s/i.test(v), saw = []; let fine = true; const err = t => { print(t, 'err'); saw.push(t); fine = false; };
    for (const [n, part] of parts.entries()) {
      const how = cuts[n - 1]; if (how === '&&' && !fine || how === '||' && fine) continue; if (!part.trim()) { if (how === '&&' || how === '||' || cuts[n] === '&&' || cuts[n] === '||') { err(`sh: syntax error near "${how || cuts[n]}"`); break; } continue; }
      let pipe, r, base, kind, quiet = false, stop = false; const stages = free ? [part] : split(part.replace(/\s&\s*$/, ''), /^\|/);
      for (const [i, whole] of stages.entries()) {
        const to = [], [s, target] = free ? [whole] : split(whole, /^(\s+\d?&?)?>>?/, to), file = target?.trim().split(/\s/)[0], hush = /^(\/dev\/null|&\d)$/.test(file || '');
        if (to.length && !hush) { err(file ? `sh: ${file}: Read-only. Unc Al keeps the crayons.` : 'sh: syntax error near ">"'); stop = true; break; }
        const a = words(s); if (!a.length) { err('sh: syntax error near "|"'); stop = true; break; }
        r = exec1(a, i ? pipe : undefined); if (typeof r !== 'object' || !r) r = { out: r }; fine = !r.bad && !r.fail; base = r.base ?? base; kind = i ? undefined : r.kind; if (r.bad && !(hush && to[0][0] === '2')) { print(r.bad, 'err'); saw.push(r.bad); } if (hush && to[0][0] !== '2') quiet = true; pipe = r.out || ''; if (r.bad && !pipe && i < stages.length - 1) { stop = true; break; }
      }
      if (stop) continue;
      if (pipe && !quiet) { const all = pipe.split('\n'); if (all.length > LONG + 10) pipe = [...all.slice(0, LONG), '', `...and ${all.length - LONG} more lines. Add "| head" to see less, or "| tail" for the end.`].join('\n'); if (r.art === true) doors()?.show(); print(pipe, kind, base || where()); if (r.art === 'last') doors()?.show(true); saw.push(pipe); }
      if (r?.note) { print(r.note, true); saw.push(r.note); } if (S().mode !== 'play') return;
    }
    reading(saw.join('\n')); prompt(); snap();
  };
  const LONG = 80;   // lines of one answer
  let hist = 0, tabs = null, stash = '', seek = null;
  const setLine = v => { line.value = C().draft = v; line.setSelectionRange(1e4, 1e4); follow = true; newest(); keyRow(); caretAt(); }, dull = () => tone(300, .06, 'square', .03);
  // The line that isn't finished yet is the newest one in the history, so it's still there on the way back down
  const older = d => { const past = C().past; if (hist >= past.length) stash = line.value; const to = Math.max(0, Math.min(past.length, hist + d)); if (to === hist) return; hist = to; setLine(past[hist] ?? stash); };
  // Ctrl+R: the last command with these letters in it. Again: the one before that
  const search = () => { const past = C().past; if (!line.value.trim() && !seek) { older(-1); return; } seek = seek || { q: line.value.trim().toLowerCase(), i: past.length }; const i = past.findLastIndex((x, n) => n < seek.i && x.toLowerCase().includes(seek.q) && x !== line.value); if (i < 0) { dull(); return; } if (hist >= past.length) stash = line.value; seek.i = hist = i; setLine(past[i]); };
  // Several lines at once: every finished one runs, and the last one waits on the line. A copied "$ " in front of a command isn't part of it.
  line.addEventListener('paste', e => {
    const t = (e.clipboardData?.getData('text') || '').replace(/\r\n?/g, '\n'), sign = /^\s*(?:[\w.-]+@)?(?:[\w.-]+:\S*)?\$ +/; if (!t.includes('\n') && !sign.test(t)) return; e.preventDefault();
    const rows = t.split('\n').map(x => x.replace(sign, '')); rows[0] = line.value.slice(0, line.selectionStart) + rows[0]; rows[rows.length - 1] += line.value.slice(line.selectionEnd); const wait = rows.pop(), todo = rows.filter(x => x.trim());
    todo.slice(0, 10).forEach(exec); if (todo.length > 10) print(`sh: that's ${todo.length} lines. Ten at a time, please. Unc Al counts on his fingers.`, 'err'); touched(); if (S().mode === 'play') setLine(wait);
  });
  const enter = () => { const v = line.value; line.value = C().draft = ''; tabs = seek = null; hist = C().past.length; if (!v.trim()) { if (S().mode === 'play') { follow = true; newest(); } } else exec(v); keyRow(); caretAt(); if (document.activeElement === line) newest(); };
  form.onsubmit = e => { e.preventDefault(); enter(); };

  // ---------- Tab finishes a word, and twice shows the choices. With an empty line it moves on as usual, so nobody gets stuck in here.
  const choices = (head, tok) => {
    const cmd = (head.match(/[^\s|;&]+/g) || []).at(-1), first = !head.trim() || /[|;&]\s*$/.test(head), low = tok.toLowerCase(), pick = l => l.filter(x => x.toLowerCase().startsWith(low));
    const verb0 = (split(head, /^(&&|;|\|)/).at(-1).trim().split(/\s+/)[0] || '').toLowerCase();
    if (first && !/[/.~]/.test(tok)) { const c = pick(Object.keys(CMDS).filter(k => !SECRET.includes(k))); const f = tok ? kids(where()).map(k => k.name).filter(n => n.toLowerCase().startsWith(low) && runs(look(n))) : []; return [...c, ...f].map(x => [x, x + ' ']); }
    const list = { man: [...Object.keys(T.cmds), ...Object.keys(T.man)], help: ['all'], finger: Object.keys(T.finger), write: Object.keys(T.write).concat('jsalami'), talk: ['jsalami'], ping: Object.keys(T.ping), kill: ['salami.exe'], toss: ['snacks'], flip: ['blue', 'green', 'orange', 'red', 'violet', 'yellow'], which: Object.keys(T.cmds), ...doors()?.tabs }[verb0]; if (list && cmd) return pick([...new Set(list)].sort()).map(x => [x, x + ' ']);
    const i = tok.lastIndexOf('/'), up = i < 0 ? '' : tok.slice(0, i + 1), d = tok === '~' ? { none: true } : look(up || '.'); if (tok === '~') return [['~/', '~/']]; if (!d.dir) return []; const n = tok.slice(i + 1).toLowerCase();
    return kids(d.path, n[0] === '.').filter(k => k.name.toLowerCase().startsWith(n) && (verb0 !== 'cd' || k.dir)).map(k => [k.name + (k.dir ? '/' : ''), up + k.name + (k.dir ? '/' : ' ')]);
  };
  const complete = () => {
    const v = line.value, m = /(\S*)$/.exec(v), tok = m[1], head = v.slice(0, m.index); if (!v.trim()) return false; const c = line.selectionStart === v.length ? choices(head, tok) : []; if (!c.length) { dull(); return true; }
    let to = c[0][1]; if (c.length > 1) { to = c.map(x => x[1].trimEnd()).reduce((a, b) => { let i = 0; while (i < a.length && a[i].toLowerCase() === b[i]?.toLowerCase()) i++; return a.slice(0, i); }); }
    if (to.length > tok.length) { line.value = C().draft = head + to; tabs = null; follow = true; keyRow(); caretAt(); line.scrollLeft = 1e5; return true; }
    if (c.length < 2 || tabs !== v) { tabs = v; dull(); return true; }
    tabs = null; print('$ ' + v, 'cmd'); const n = c.map(x => x[0]); print(n.join('   '), 'choices'); return true;
  };
  shell.addEventListener('keydown', e => {
    if (e.key === 'Escape') return; e.stopPropagation();   // Escape belongs to the game, which asks esc()
    if (e.target !== line) { if ((e.target === tty || e.target === log) && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && e.key !== ' ') line.focus({ preventScroll: true }); if (/^(Arrow|Page|Home|End)/.test(e.key)) { follow = false; settle(); } return; }
    const c = C(), ctrl = e.ctrlKey && !e.altKey && !e.metaKey && !e.shiftKey, k = e.key.toLowerCase();
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (!e.repeat) enter(); }   // not left to the form: some frames don't let a page send one
    else if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey) { if (complete()) e.preventDefault(); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); seek = null; older(e.key === 'ArrowUp' ? -1 : 1); }
    else if (ctrl && (k === 'p' || k === 'n')) { e.preventDefault(); seek = null; older(k === 'p' ? -1 : 1); }
    else if (ctrl && k === 'r') { e.preventDefault(); search(); }
    else if (ctrl && (k === 'a' || k === 'e')) { e.preventDefault(); const n = k === 'a' ? 0 : 1e4; line.setSelectionRange(n, n); caretAt(); }
    else if (ctrl && k === 'k') { e.preventDefault(); const n = line.selectionStart; setLine(line.value.slice(0, n)); }
    else if (ctrl && k === 'd' && !line.value) { e.preventDefault(); exec('exit'); }
    else if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); follow = false; tty.scrollTop += (e.key === 'PageUp' ? -1 : 1) * (tty.clientHeight - L() * 2); settle(); }
    else if (ctrl && k === 'c' && line.selectionStart === line.selectionEnd && !String(getSelection()).length) { e.preventDefault(); print('$ ' + line.value + '^C', 'cmd'); line.value = c.draft = ''; hist = c.past.length; keyRow(); caretAt(); }
    else if (ctrl && k === 'l') { e.preventDefault(); CMDS.clear(); follow = true; newest(); }
    else if (ctrl && k === 'u') { e.preventDefault(); line.value = c.draft = line.value.slice(line.selectionStart); line.setSelectionRange(0, 0); keyRow(); caretAt(); }
  });

  // ================================================================ every frame
  const slowSign = $('sh-slow'), chip = $('sh-door'); let wasSlow = null, chipped = '', cwd = '', carded = false, lent = false, tipOff = 0;
  addEventListener('pointerdown', e => { if (!shell.contains(e.target) && !card.contains(e.target)) lent = !finger.matches && shown === 'on' && document.activeElement === line; }, true);
  // A new game, or one that came back after a reload
  const adopt = () => { const c = C(); if (c === mine) return; mine = c; redraw(); line.value = c.draft || ''; hist = c.past.length; follow = true; spot = null; away = left = back = false; joshAt = 90; cwd = rowed = rowAt = prompted = framed = lastRead = stash = ''; seek = null; until = -1e6; c.owe ||= []; c.riddle ||= 0; clearTimeout(tipOff); topKey.classList.remove('tip'); hat(); shown = 'none'; };
  const tick = dt => {
    const c = C();
    adopt();
    if (away) { if (S().mode !== 'play') left = true; else if (left) { away = false; left = false; } }
    if (want() !== shown) { const had = paintWin(); if (had && shown === 'on' && !finger.matches) line.focus({ preventScroll: true }); }
    const slow = pace() < 1 && !(S().treatT > 0); if (slow !== wasSlow) { wasSlow = slow; slowSign.hidden = !slow; }
    // A file opened from the picture while the player was typing: the line keeps the focus, before and after
    const opened = !card.hidden; if (opened !== carded) { carded = opened; if (lent && shown === 'on') { line.focus({ preventScroll: true }); if (!opened) lent = false; } }
    if (!plays()) return;
    const w = where() + S().cwd + app.dataset.hud + (S().cwd && S().fixed[S().cwd]) + S().fixed.phones + S().out + S().lured + Object.keys(S().clues).length + (doors()?.key ?? ''); if (w !== cwd) { const moved = cwd && shown === 'on'; cwd = w; if (shown === 'on') { size(); prompt(); keyRow(); if (follow) newest(); else edges(); if (moved) frame(); } }
    if (app.dataset.keys === 'up') { const t = S().relaxed ? '' : `Door ${Math.max(0, Math.ceil(S().door))}%`; if (t + slow !== chipped) { chipped = t + slow; chip.textContent = t; chip.classList.toggle('slow', slow); chip.classList.toggle('low', S().door < 25); } }
    if (S().mode !== 'play' || dlg.open) return;
    if (c.owe.length) pay();
    // Somebody who has never opened it hears once what it's good for
    if (W() && !c.login && !c.told.tell && (S().relaxed ? h.count() < 5 : S().door < 80) && h.idle()) { c.told.tell = 1; if (S().relaxed) say(['al', T.al.calm]); else if (!S().heardShell) say(['al', T.al.tell]); topKey.classList.add('tip'); tipOff = setTimeout(() => topKey.classList.remove('tip'), 9000); }
    if (slow && !c.told.slow && h.idle()) { c.told.slow = 1; say(['al', T.al.slow]); }
    quietT = h.idle() && h.count() >= 2 && h.count() < 5 && !c.told.secrets && !c.found.length ? quietT + dt : 0; if (quietT > 4) { c.told.secrets = 1; say(['al', T.al.secrets]); }
    // Josh, rarely. Never while the player is typing or has just got something to read.
    if (shown === 'on' && c.josh < T.josh.now.length && (joshAt -= dt) < 0) { if (line.value || performance.now() - used < 14000 || performance.now() < until || !follow) joshAt = 5; else { josh(T.josh.now[c.josh++]); joshAt = JOSH[0] + Math.random() * (JOSH[1] - JOSH[0]); tone(620, .07, 'sawtooth', .02); } }
  };

  // Escape: fold the window first, unless a file was opened from the picture after it. Says whether it did something
  const esc = (target, fileOpen) => { if (shown !== 'on' || !W() || fileOpen) return false; fold(); return true; };
  // The part of a block's name after the dot can be left out where names are short of room (console.css)
  fit();
  topKey.title = 'Terminal (press `)';
  return { print, toggle, tick, pace, esc, exec, get shown() { return shown; }, get found() { return C().found.length; }, total: NAMES.length, SLOW_DOOR, SLOW_SECS, READ_SECS, READ_MAX, commands: () => Object.keys(CMDS), add: more => Object.assign(CMDS, more) };
};
