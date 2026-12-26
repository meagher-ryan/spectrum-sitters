// The big hack: right before the door locks, Billybob sits down at the keyboard and types anything at all while Unc Al holds the door.
// Every press writes perfect code. Nobody can type it wrong, and nobody can fail.
// makeHack({ box, ART, calm, tone, fx, finger, door, sag, busy }) gives { play({ done }), tick(dt), stop(), on }. The game calls tick, so the scene stops whenever a dialog is open.
window.makeHack = ({ box, ART, calm, tone, fx, finger, door, sag, busy }) => {
  // ---------- the words
  const TALK = [['al', 'Josh locked you out! Billybob, type something!'], ['me', 'Type WHAT?'], ['al', 'Anything! Nobody ever checks!']];
  const CHAT = { code: [['al', 'All that code! What does it SAY?'], ['me', 'Mostly semicolons, I think.']], pops: [['al', 'What ARE all these?'], ['me', 'Windows! I\'m doing the windows!']] };
  const LEAN = ['al', 'Or just lean on one! Leaning counts!'], THAT = ['al', 'THAT one! The BIG one!'];
  const CALLS = ['Billybob! Any key! They\'re all good ones!', 'My shoes are sliding! Type!', 'Pick a letter! I\'ve always liked B!', 'Use your elbows if you have to!'];
  const BIG = ['The big one, Billybob! It says ENTER!', 'It\'s the size of a sandwich! PRESS it!'];
  const JOBS = [[0, 'Breaking into: snacks', 'Snacks database: OPEN'], [7, 'Breaking into: juice boxes', 'Juice box firewall: SQUEEZED'], [14, 'Breaking into: nap time', 'Nap-time mainframe: WIDE AWAKE']];
  const HEAT = ['', 'Typing', 'Hacking!', 'SANDSTORM!'];
  const POPS = ['That window was my COUSIN!', 'Rude. One star.', 'You forgot the lunch word.', 'I JUST washed this window!', 'FREE SNACKS! (No snacks.)', 'Are YOU Josh? No.', 'Your DOORS trial has ended.', 'I\'m telling a MOM.', 'This cost me nine crackers!', 'Close me? I\'ll tell EVERYONE.', 'Josh sent 4,112 messages.', 'Beanie not found.', 'I\'m holding up the others!', 'Say please! No, NICER.', 'Are you SURE sure?', 'Loading more pop-ups.', 'My snacks AND my windows?', 'Hotdogs are NOT salami.'];
  const BOSS = ['NUH-UH-UH! This is the BIG window. It\'s UNBREAKABLE!', 'Hey! Quit it! That TICKLES!', 'No no no! This one was EXPENSIVE!'];
  const BACK = [['al', 'You did it! What did you TYPE?'], ['me', 'I have NO idea!']];
  // Later, at the first lock, Unc Al reads out something the player really did type. The last two are in the file everybody starts with
  const READS = [['DROP TABLE nap', 'I\'m reading what you typed. "DROP TABLE nap_excuses"? I\'m framing that.'], ['TODO: nap', 'I\'m reading what you typed. It says "TODO: nap". FINALLY, a plan I like!'], ['Marr has it now', 'I\'m reading what you typed. "Marr has it now." Has WHAT now?'], ['holds the door', 'I\'m reading what you typed. "Unc Al holds the door." It\'s about ME!'], ['the scary one', 'I\'m reading what you typed. "Quiet" is "the scary one". That\'s just TRUE.'], ['hugs are always free', 'I\'m reading what you typed. "Hugs are always free." Billybob! That\'s lovely!'], ['NAPS_TODAY', 'I\'m reading what you typed. "NAPS_TODAY = 0". Well, THERE\'S the problem!'], ['this does either', 'I\'m reading what you typed. "I don\'t know what this does either." Honest!']];

  // The code, in short files that get shuffled (the first one always comes first). Lines stay under 39 letters, so they fit on a phone.
  const CODE = [`// break_in.js
// by Billybob Sandyturds, Head of IT
// I don't know what this does either
import { sand } from "sandbox";
import { luck } from "./beanie";

const JUICE_BOXES = 40;
const NAPS_TODAY = 0; // found the bug

async function breakIn(door) {
  let key = await sand.sift(door);
  while (!key.fits(door.lock)) {
    key = key.wiggle({ left: 2 });
    if (key.isSpoon()) continue;
  }
  return door.open() ?? "please?";
}`, `class NapTime extends Quiet {
  #blankets = new Map();
  constructor(room) {
    super("shhhhhhhhh");
    this.awake = room.everyone;
    // TODO: nap
  }
  tuckIn(kid, tries = 14) {
    const toy = kid.bear ?? "a sock";
    this.#blankets.set(kid, toy);
    if (tries) this.tuckIn(kid, --tries);
  }
}`, `struct juice_box {
  uint8_t straw    : 1;
  uint8_t squeezed : 1; // uh-oh
  char flavor[16];
};

static int poke(struct juice_box *b) {
  if (!b->straw) return -ENOSTRAW;
  b->squeezed ^= 0x1;
  splash(b, SHIRT | RUG | CEILING);
  return 0; /* it was not 0 */
}`, `def catch_marr(snacks, tries=99):
    for i in range(tries):
        drop(snacks[i], quietly=True)
        if marr.sees(snacks[i]):
            return "he's behind me"
    raise TooManyTeeth(count=60)`, `SELECT name, shoe FROM toddlers
WHERE shoe.left = shoe.right
  AND sticky > 9000
ORDER BY volume DESC;
UPDATE crackers SET shape = 'fish';
DROP TABLE nap_excuses; -- finally`, `0x1993: MOV  crumbs, keyboard
0x1994: PUSH door
0x1995: PUSH door    ; harder
0x1996: POP  bubble
0x1997: JMP  trampoline
0x1998: RET  library_book ; late`, `$ ssh billybob@daycare.sand
$ find / -name "other_shoe"
find: nobody has ever found it
$ chmod +rainbow /doors/*
$ ping unc_al
64 bytes from unc_al: "I'M BUSY"`, `const brain = new NeuralSand({
  layers: [7, 7, 7], // hi, Josh
  grains: 4e9,
  activation: "wiggle",
});
brain.train(castles, { naps: true });`, `const lunch = /^(?!salami).+wich$/i;
if (!lunch.test(josh.password)) {
  throw new Tantrum("on the floor");
}`, `function decrypt(wallet, spoon) {
  const tub = wallet.xor(DIAPER_CREAM);
  for (let i = 0; i < 1993; i++) {
    tub.scoop(spoon ^ (i << 2));
    if (i % 40 === 0) yell("almost!");
  }
  return tub.smells() ? null : tub.key;
}`, `switch (toddler.mood) {
  case "happy": return run();
  case "sad":   return run();
  case "quiet": // the scary one
    return checkTheMarkers();
  default:
    return countThemAgain();
}`, `.toddler { position: absolute; }
.toddler:hover { z-index: 9999; }
.unc-al { float: left; clear: nap; }
.door { overflow: toddlers; }`, `fn share(toy: &mut Truck) -> Result {
    let mine = toy.borrow_mut();
    let mine_too = toy.borrow_mut();
    // ERROR: this is why we have rules
    Err("Marr has it now")
}`, `describe("Unc Al", () => {
  it("holds the door", () => {
    expect(uncAl.tie).toBeStraight();
    expect(uncAl.knees).toBe("fine");
  });
  it.skip("takes a nap", () => {});
});`, `for (const row of sandcastle) {
  for (const turret of row) {
    turret.lock ^= 0b101101;
    if (turret.fell) blame("the wind");
  }
}`, `void *hug = malloc(sizeof(hug) * 28);
if (!hug) return ask_for_more();
memcpy(hug, grandma, FAX_SIZE);
free(hug); // hugs are always free`, `@retry(times=3, because="it spilled")
def pour_milk(cup, lid=None):
    assert lid, "we talked about this"
    with paper_towels(40) as hope:
        cup.fill(0.25).walk_slowly()
    return floor.milk`, `const rainbow = [0xe8382f, 0xff8a1f,
  0xffce1f, 0x37a84a, 0x2386e0];
rainbow.push(0x7b46c9); // violet!
await lights.on(rainbow, { hum: 1 });`, `// If you're reading this, type faster.
// If you're Josh: hi, Josh.
// If you're Marr: put the mouse DOWN.`, `let bedtime = 19.5;
do {
  bedtime += 0.25;
  water.request("one more sip");
} while (water.sips < 14);`, `interface Stick {
  length: number;
  isSword: false; // it's a sword
  owner: "me" | "NO, ME";
}
type TheStick = Readonly<Stick>;`, `kernel.sandbox.grant("root", beanie);
kernel.carrots.grant("roots", soup);
console.log("I'm in. (the sandbox)");`, `if (door.pushes > door.pulls) {
  uncAl.heels.dig(floor);
  uncAl.say("I'm FINE", { loud: true });
}`, `const socks = await Promise.all(feet);
socks.sort(() => Math.random() - 0.5);
assert(socks[0] !== socks[1]); // yep`];
  // comments, strings, numbers, keywords, functions, NAMES_IN_CAPITALS, everything else
  const LOOK = /(\/\/.*|\/\*.*?\*\/|^#!.*|-- .*|; .*$)|("[^"]*"|'[^']*'|\/\^.*\/i)|\b(0x[0-9a-f]+|0b\d+|\d[\d.e]*)\b|\b(import|from|const|let|async|function|await|while|if|continue|return|class|extends|new|constructor|super|this|struct|char|static|int|void|def|for|in|range|raise|SELECT|FROM|WHERE|AND|ORDER|BY|DESC|UPDATE|SET|DROP|TABLE|MOV|PUSH|POP|JMP|RET|throw|null|true|false|True|None|switch|case|default|fn|mut|Err|of|assert|with|as|do|interface|type|number|find|ping|ssh|chmod)\b|([A-Za-z_#]\w*(?=\())|\b([A-Z][A-Z_]{2,})\b/g;
  const KIND = ['', 'c', 's', 'n', 'k', 'f', 'u'];
  const cut = line => { const out = []; let at = 0; for (const m of line.matchAll(LOOK)) { if (m.index > at) out.push(['', line.slice(at, m.index)]); out.push([KIND[m.findIndex((x, i) => i && x !== undefined)], m[0]]); at = m.index + m[0].length; } if (at < line.length) out.push(['', line.slice(at)]); return out; };

  // ---------- the door, drawn with the same people as everywhere else
  const claws = (y, c, d) => `<g transform="translate(0 ${y})"><path d="M7-6.500H-3.500q-4.500 0-4.500 6.500t4.500 6.500H7z" fill="${c}"/><path d="M-5-4.500l-7 1.600 6.500 1.800zM-6.500-1.200l-7 1.400 7 2zM-5 2.400l-6.500 2.200 7 .8z" fill="#fff3dc"/><path d="M1-6v12M5-6v12" stroke="${d}" stroke-width="1.600"/></g>`;
  const ROOM = `<svg viewBox="0 0 300 128" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <path d="M-600-400h1500v480H-600z" fill="#f7dc9b"/><path d="M-600 72h1500v38H-600z" fill="#7cc6ee"/><path d="M-600 69h1500v4H-600z" fill="#fff"/><path d="M-600 108h1500v90H-600z" fill="#b9774a"/><path d="M-600 108h1500v3H-600z" fill="#8f5a35"/>
    <path d="M150 6h126v104H150z" fill="#8f5a35"/><clipPath id="hk-hole"><path d="M157 13h112v97H157z"/></clipPath><clipPath id="hk-pane"><path d="M213 21h36v30h-36z"/></clipPath>
    <g clip-path="url(#hk-hole)"><path d="M157 13h112v97H157z" fill="#3b2148"/><path d="M157 110l14-15h98v15z" fill="#5c3a6b"/>
      <g id="hk-kids"><g transform="translate(253 68) scale(1.050)">${ART.kid(0, 0, '#f2b284', '#5b3a1e', '#ff7eb0', 0, 'b', { l: 'up', r: 'up', look: -1 })}</g><g transform="translate(233 110) scale(1.100)">${ART.kid(0, 0, '#a9694a', '#2b1637', '#22b8b0', 1, 'c', { l: 'up', r: 'paw', look: -1 })}</g><g transform="translate(254 112) scale(1.150)">${ART.kid(0, 0, '#f2b284', '#e07b2a', '#ff8a1f', 0, 'b', { l: 'paw', r: 'paw', look: 1 })}</g></g>
      <g id="hk-leaf"><path d="M157 13h112v97H157z" fill="#e8543c"/><path d="M260 13h9v97h-9z" fill="#c23c27"/><path d="M168 64h80v36h-80zM168 24h34v30h-34z" fill="#d2432d"/><path d="M209 17h44v38h-44z" fill="#b63a26"/><path d="M213 21h36v30h-36z" fill="#3b2148"/><g clip-path="url(#hk-pane)"><g id="hk-peep"><g transform="translate(222 60) scale(.700)">${ART.kid(0, 0, '#f2b284', '#e07b2a', '#ff8a1f', 0, 'b', { l: 'up', r: 'up' })}</g><g transform="translate(241 61) scale(.700)">${ART.kid(0, 0, '#a9694a', '#2b1637', '#22b8b0', 1, 'c', { l: 'up', r: 'up' })}</g></g></g><path d="M216 45l12-21h6l-12 21z" fill="#fff" opacity=".160"/></g>
      <g id="hk-poke"><g transform="translate(0 111) scale(1.100)">${ART.kid(0, 0, '#f6cba6', '#b9822c', '#a878ea', 2, '', { l: '', r: '', look: -1 })}</g></g></g>
    <g id="hk-grip"><g id="hk-g1">${claws(42, '#ff7eb0', '#d9568c')}</g><g id="hk-g2">${claws(80, '#a878ea', '#7b46c9')}</g><g id="hk-g3"><path d="M10 100q-17-3-24 6-2 6 4 6.500h20z" fill="#ff8a1f"/><path d="M-13 105l-7 5.500 9 1.500zM-9 109.500l-4 5 9-1.500zM-2 110l-2 5 7-2.500z" fill="#fff3dc"/><path d="M0 101l3 6M5 101l2 5" stroke="#d9620b" stroke-width="2" stroke-linecap="round"/></g></g>
    <g id="hk-al"><g transform="translate(-9 0)"><path d="M179 94l-11 21M197 94l13 21" stroke="#4a2f22" stroke-width="13" stroke-linecap="round"/><path d="M168 119h-11M210 119h11" stroke="#2b1637" stroke-width="8" stroke-linecap="round"/>
      <g id="hk-arm"><path d="M166 84q-13-2-15-18" stroke="#6b4a35" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="151" cy="62" r="5.600" fill="#d29a68"/></g><g id="hk-hurrah"><path d="M170 86q-19-5-23-30l-1-18" stroke="#6b4a35" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="146" cy="31" r="6.200" fill="#d29a68"/></g><g transform="translate(156 36) scale(.640)">${ART.busts.al}</g></g></g>
    <path d="M6 95h112v7H6z" fill="#8f5a35"/><path d="M14 102h8v20h-8zM100 102h8v20h-8z" fill="#6e4327"/>
    <g id="hk-hands-up"><path d="M27 93Q8 88 7 58M61 93q14-4 13-34" stroke="#24406e" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="7" cy="52" r="5.600" fill="#f2b284"/><circle cx="74" cy="52" r="5.600" fill="#f2b284"/></g><g id="hk-me"><g transform="translate(14 36) scale(.590)">${ART.busts.me}</g></g><path d="M2 95h116v7H2z" fill="#a5683d"/>
    <path d="M22 88h50l4 8H18z" fill="#fffaf0"/><path d="M27 90.500h41M25 93.500h45" stroke="#c9bfae" stroke-width="1.800" stroke-dasharray="4 1.600"/>
    <g id="hk-l"><path d="M20 84q2 5 12 4" stroke="#24406e" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="35" cy="88" r="5" fill="#f2b284"/></g><g id="hk-r"><path d="M72 84q-2 5-12 4" stroke="#24406e" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="57" cy="88" r="5" fill="#f2b284"/></g>
    <path d="M84 56h28q4 0 4 4v31H80V60q0-4 4-4z" fill="#ffc629"/><path d="M112 56q4 0 4 4v31h-8V56z" fill="#e09c00"/><path d="M85 62h18v18H85z" fill="#231129"/><path id="hk-glow" d="M88 66h9M88 70h12M88 74h6" stroke="#8df0d2" stroke-width="1.800"/><path d="M76 91h44v4H76z" fill="#e09c00"/></svg>`;

  // ---------- the page
  const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'], HUES = ['#ff6b61', '#ff8a1f', '#ffce1f', '#5fd077', '#4aa8f5', '#a878ea'];
  const cap = (k, wide, i) => `<i data-k="${k}" class="${wide || ''}" style="--h:${HUES[i % 6]}"><b>${k}</b></i>`;
  const el = document.createElement('section'); el.id = 'hack'; el.hidden = true; el.setAttribute('aria-label', 'The big hack');
  el.innerHTML = `<div class="hk-in">
    <div class="hk-top" aria-hidden="true"><b>&gt;_</b><span>Terminal</span><em>/doors</em></div>
    <div class="hk-aim" aria-hidden="true"><div class="hk-bar"><u></u><span></span></div><b class="hk-heat"></b></div>
    <div class="hk-code" aria-hidden="true"><pre></pre><div class="hk-pops"></div></div>
    <div class="hk-room" aria-hidden="true">${ROOM}<b class="hk-door">Door: <span></span></b><div class="hk-say"><b></b><span></span></div></div>
    <div class="hk-keys" aria-hidden="true">${ROWS.map((r, n) => `<div>${[...r].map((k, i) => cap(k, '', i + n)).join('')}</div>`).join('')}<div>${cap('OOPS', 'w', 1)}${cap('SPACE', 'www', 3)}${cap('ENTER', 'w', 5)}</div></div>
    <div class="hk-won" aria-hidden="true"><svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice">${['#e8382f', '#ff8a1f', '#ffce1f', '#37a84a', '#2386e0', '#7b46c9'].map((c, i) => `<path style="--n:${i};stroke:${c}" pathLength="100" d="M${16 + i * 21} 210A${184 - i * 21} ${184 - i * 21} 0 0 1 ${384 - i * 21} 210"/>`).join('')}</svg><p><b>ACCESS</b> <b>GRANTED</b></p></div>
  </div><div class="hk-pad" role="application" tabindex="0" aria-label="Keyboard. Press any keys, as many as you like."></div>
  <button type="button" class="hk-enter" hidden><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4v9H5M10 7.500 4.500 13l5.500 5.500"/></svg>ENTER</span></button>
  <canvas aria-hidden="true"></canvas><button type="button" class="key hk-skip">Skip</button><p class="hk-hear" role="status"></p>`;
  box.append(el);
  const q = s => el.querySelector(s), inn = q('.hk-in'), pre = q('pre'), code = q('.hk-code'), pops = q('.hk-pops'), room = q('.hk-room'), talk = q('.hk-say'), bar = q('.hk-bar'), pad = q('.hk-pad'), enter = q('.hk-enter'), skip = q('.hk-skip'), hear = q('.hk-hear'), cv = q('canvas'), pen = cv.getContext('2d');
  const part = n => room.querySelector('#hk-' + n), leaf = part('leaf'), kids = part('kids'), grip = part('grip'), al = part('al'), arm = part('arm'), hurrah = part('hurrah'), up2 = part('hands-up'), poke = part('poke'), peep = part('peep'), claw2 = part('g2'), foot = part('g3'), me = part('me'), hands = [part('l'), part('r')], caps = [...el.querySelectorAll('.hk-keys i')];
  const capOf = Object.fromEntries(caps.map(c => [c.dataset.k, c]));

  // How the pieces are laid out depends on the room there is, not on the device: side by side, a split keyboard on a sideways phone, or one above the other
  let W = 0, H = 0, spots = [], area = null, zones = [], zoned = false;
  const fit = () => {
    W = el.offsetWidth; H = el.offsetHeight; if (!W) return;
    el.dataset.fit = W > 760 && H > 470 ? 'wide' : H < 440 && W > H * 1.3 ? 'split' : 'stack';
    const d = Math.min(1.5, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; pen.setTransform(d, 0, 0, d, 0, 0);
    const r = el.getBoundingClientRect(), sx = W / r.width, sy = H / r.height;   // it may still be unfolding
    const at = e => { const b = e.getBoundingClientRect(); return { x: (b.left - r.left) * sx, y: (b.top - r.top) * sy, w: b.width * sx, h: b.height * sy }; };
    spots = caps.map(at); area = at(code); el.classList.toggle('low', area.h < 170); pre.scrollTop = 1e6;
    if (el.dataset.talk) seat(); settle(true); zoned = false;   // turned or folded in the middle: what is already up moves along
  };
  const ro = window.ResizeObserver && new ResizeObserver(() => { if (on) fit(); });

  // ---------- state. Everything that waits is in `soon`, so stopping forgets it all
  let on = false, done = null, soon = [], T = 0, t1 = -1, beat = 0, units = 0, recent = [], heat = 0, idle = 0, rest = 0, called = 0, note = 0, count = 0, holdT = 0, dirty = false, was = false, ending = null;
  let files = [], script = [], tells = [], typed = [], tok = [], ti = 0, ci = 0, owed = 0, line = null, span = null, chat = {}, job = 0, wins = [], last = [], boss = null, bossU = 0, popN = 0, popAt = 0, t3 = 0, t4 = 0, lastP = -9, lastRaw = 0, slow = 0, lost = 0, gain = 0, skipBy = null, lines = [], early = false, saidAt = 0, talkMin = 0, talkOff = 0, bits = [], kick = 0, slack = 0, knock = 0, knockT = 0, jump = 0, seen = '';
  const fingers = new Map(), held = new Set(), lit = new Map();
  const later = (s, fn) => soon.push([T + s, fn]);
  const pick = a => a[Math.random() * a.length | 0], mix = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
  const ONE = 20, BOSS_AT = 32, TWO = 41;   // in relaxed presses: Josh turns up, the big window turns up, everything is broken

  // ---------- writing
  const newLine = (cls, text) => { const d = document.createElement('div'); if (cls) d.className = cls; if (text) d.textContent = text; pre.append(d); while (pre.childElementCount > 44) pre.firstElementChild.remove(); return d; };
  const nextLine = () => {
    if (!script.length) { while (tells.length) newLine('note', '>> ' + tells.shift()); if (!files.length) files = mix(CODE); script = ['', ...files.shift().split('\n')]; }   // what was broken into is written between two files, never in the middle of a joke
    if (line?.dataset.text) typed.push(line.dataset.text); const s = script.shift(); tok = cut(s); ti = ci = 0; line?.classList.remove('at'); line = newLine('at'); line.dataset.text = s; span = null;
  };
  const pour = n => {
    while (n > 0) {
      if (!tok[ti]) { nextLine(); n -= 1; if (tok[0] && /^\s+$/.test(tok[0][1])) { line.append(tok[0][1]); ti = 1; } continue; }
      const [k, s] = tok[ti]; if (!span) { span = document.createElement('span'); if (k) span.className = k; line.append(span); }
      const m = Math.min(n, s.length - ci); span.append(s.slice(ci, ci + m)); ci += m; n -= m; if (ci >= s.length) { ti++; ci = 0; span = null; }
    }
    dirty = true;
  };
  const stopTyping = () => { if (tok[ti]) pour(tok.slice(ti).reduce((n, t) => n + t[1].length, -ci)); line?.classList.remove('at'); if (line?.dataset.text) typed.push(line.dataset.text); line = span = null; tok = []; ti = 0; owed = 0; dirty = true; };
  const label = (text, cls = '') => { bar.lastElementChild.textContent = text; bar.parentElement.className = 'hk-aim ' + cls; };

  // ---------- talking, over the heads of the people in the room
  const BLIP = { al: [[165, 'triangle', .16], [196, 'triangle', .16]], me: [[294, 'triangle', .14], [349, 'triangle', .14]] };
  // Every line stays for as long as it takes to read. What has to wait stands in `lines`
  const need = text => Math.max(.8, text.split(' ').length * .3);
  const seat = () => {
    // The tail points at whoever is talking, wherever the drawing sits in its box
    const who = talk.dataset.who, split = el.dataset.fit === 'split', rw = room.offsetWidth, k = Math.min(rw / 300, room.offsetHeight / 128), head = rw / 2 + (who === 'al' ? 21 : -107) * k, bw = talk.offsetWidth, over = split ? 90 : -8, x = Math.max(-over, Math.min(rw + over - bw, head - bw * .4));
    talk.style.left = x.toFixed(0) + 'px'; talk.style.bottom = (93 * k + 8).toFixed(0) + 'px'; talk.style.setProperty('--tip', (head - x - 9).toFixed(0) + 'px');
    const a = code.getBoundingClientRect(), b = talk.getBoundingClientRect(); el.style.setProperty('--lift', (b.left > a.right ? 0 : Math.max(0, Math.round(a.bottom - b.top + 14))) + 'px'); dirty = true; zoned = false;
  };
  const speak = ([who, text], stay = need(text) + .8, min = need(text)) => {
    talk.dataset.who = who; talk.firstElementChild.textContent = who === 'al' ? 'Unc Al' : 'Billybob'; talk.lastElementChild.textContent = text; el.dataset.talk = who; saidAt = T; talkMin = T + min; talkOff = T + Math.max(min, stay); seat(); settle();
    BLIP[who].forEach(([hz, wave, v], i) => tone(hz, .075, wave, v, i * .07, hz * 1.06));
    if (!calm) talk.animate?.([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: .6 }, { transform: 'none' }], { duration: 230, easing: 'ease-out' });
  };
  const hush = () => { delete el.dataset.talk; el.style.setProperty('--lift', '0px'); talkOff = 0; dirty = true; zoned = false; };
  const free = () => !lines.length && T >= talkMin;
  const announce = t => { hear.textContent = t; };

  // ---------- bits that fly: sand, crumbs, sparks, shards and, when it gets silly, crackers
  const SAND = ['#e3b768', '#f0cb85', '#b9774a', '#fff3dc'], GLASS = ['#fffaf0', '#d2596a', '#8a2433', '#f8dcd3'];
  const fly = (x, y, n, kind, power = 1) => { if (calm) return; for (let i = 0; i < n && bits.length < 220; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * (kind === 'glass' ? 6.3 : 2.3), v = (110 + Math.random() * 260) * power; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: Math.random() * 6, s: (Math.random() - .5) * 16, r: kind === 'glass' ? 7 + Math.random() * 13 : kind === 'fish' ? 7 : 1.6 + Math.random() * 2.8, k: kind, c: kind === 'glass' ? pick(GLASS) : kind === 'fish' ? '#ff8a1f' : kind === 'spark' ? pick(HUES) : pick(SAND), t: .5 + Math.random() * .5 }); } };
  const paint = dt => {
    if (!bits.length) { if (cv.dataset.on) { pen.clearRect(0, 0, W, H); delete cv.dataset.on; } return; }
    cv.dataset.on = 1; pen.clearRect(0, 0, W, H);
    bits = bits.filter(b => (b.t -= dt) > 0 && b.y < H + 20);
    for (const b of bits) {
      b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.s * dt; pen.globalAlpha = Math.min(1, b.t * 4); pen.fillStyle = b.c;
      if (b.k === 'sand') { pen.fillRect(b.x, b.y, b.r, b.r); continue; }
      if (b.k === 'spark') { pen.strokeStyle = b.c; pen.lineWidth = 2.6; pen.beginPath(); pen.moveTo(b.x, b.y); pen.lineTo(b.x - b.vx * .035, b.y - b.vy * .035); pen.stroke(); continue; }
      pen.save(); pen.translate(b.x, b.y); pen.rotate(b.a); pen.beginPath();
      if (b.k === 'fish') { pen.ellipse(0, 0, b.r, b.r * .6, 0, 0, 7); pen.moveTo(b.r * .7, 0); pen.lineTo(b.r * 1.7, -b.r * .6); pen.lineTo(b.r * 1.7, b.r * .6); } else { pen.moveTo(-b.r, b.r * .5); pen.lineTo(b.r * .2, -b.r); pen.lineTo(b.r, b.r * .6); }
      pen.fill(); pen.restore();
    }
    pen.globalAlpha = 1;
    // Nothing that flies lies on top of words
    if (!zoned) {
      zoned = true; const spot = e => { let x = 0, y = 0; for (let p = e; p && p !== el; p = p.offsetParent) { x += p.offsetLeft; y += p.offsetTop; } return [x - 4, y - 3, e.offsetWidth + 8, e.offsetHeight + 6]; };   // where things are at rest, however much they shake
      zones = [...el.querySelectorAll('.hk-win.big span,.hk-win.big>b,.hk-say,.hk-say b,.hk-bar,.hk-door,.hk-won b,.hk-skip')].filter(e => e.offsetWidth && (el.dataset.talk || !talk.contains(e))).map(spot).concat(wins.map(v => [area.x + v.x - v.w / 2, area.y + v.y - v.h / 2, v.w, v.h]));
    }
    zones.forEach(z => pen.clearRect(...z));
  };

  // ---------- Josh's windows
  const face = `<svg viewBox="8 8 82 82" aria-hidden="true">${ART.busts.salami}</svg>`;
  // Each one gets a place of its own, clear of the others and of whoever is talking, and stays long enough to be read
  const cells = () => {
    const wide = el.dataset.fit === 'wide', cols = Math.max(1, Math.min(4, Math.floor(area.w / (wide ? 270 : 160)))), rows = Math.max(1, Math.min(3, Math.floor(area.h / (wide ? 150 : 68)))), cw = area.w / cols, ch = area.h / rows, out = [];
    const a = code.getBoundingClientRect(), b = el.dataset.talk ? talk.getBoundingClientRect() : null, k = area.w / a.width || 1, s = b && { l: (b.left - a.left) * k - 6, r: (b.right - a.left) * k + 6, t: (b.top - a.top) * k - 27 };
    for (let n = 0; n < cols * rows; n++) { const x = n % cols * cw, y = (n / cols | 0) * ch; let h = ch - 7; if (s && x < s.r && x + cw > s.l && y + h > s.t) h = s.t - y; if (h > 55) out.push({ n, x: x + 3, y: y + 2, w: cw - 7, h }); }
    return out;
  };
  const put = (v, c) => {
    const w = Math.min(c.w, 330), h = Math.min(c.h, w < 230 ? 90 : 126), x = c.x + (c.w - w) * Math.random(), y = c.y + (c.h - h) * Math.random(), d = v.d; Object.assign(v, { n: c.n, x: x + w / 2, y: y + h / 2, w, h });
    d.classList.toggle('slim', w < 230); d.style.cssText = `left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;width:${w.toFixed(0)}px;height:${h.toFixed(0)}px;--r:${calm ? 0 : ((Math.random() - .5) * (w < 230 ? 3 : 8)).toFixed(1)}deg`; zoned = false;
  };
  const settle = all => {   // the room there is has changed
    if (!wins.length) return; const c = cells(), old = wins; wins = [];
    for (const v of old) { const i = c.findIndex(q => q.n === v.n), q = i < 0 ? null : c.splice(i, 1)[0]; if (q && !all && v.y + v.h / 2 <= q.y + q.h + 1) wins.push(v); else if (q || c.length) { put(v, q || c.shift()); wins.push(v); } else v.d.remove(); }
  };
  const pop = () => {
    const c = cells().filter(q => !wins.some(v => v.n === q.n)); if (!c.length) return; if (!last.length) last = mix(POPS); const text = last.pop(), d = document.createElement('div'), v = { d, born: T, hits: 0 };
    d.className = 'hk-win'; d.innerHTML = `<b><u>${face}</u>josh_says.exe<i></i></b><p>${face}<span></span></p>`; d.querySelector('span').textContent = text; put(v, pick(c)); pops.append(d); wins.push(v); popN++; tone(880 - popN % 4 * 90, .07, 'square', .035, 0, 1100);
  };
  const smash = at => {   // the one under the finger, or else the oldest. A brand new one only gets dented, so there is time to read it
    let i = 0; if (at) wins.forEach((v, k) => { if (Math.abs(at.x - area.x - v.x) < v.w / 2 && Math.abs(at.y - area.y - v.y) < v.h / 2) i = k; });
    const v = wins[i]; if (!v) return; const age = T - v.born, gx = () => area.x + v.x + (Math.random() - .5) * v.w * .8;
    if (age < (at && i ? .45 : .8)) { v.hits++; kick = Math.min(7, kick + 2.5); fly(gx(), area.y + v.y - v.h / 2, 2, 'glass', .7); tone(240 + v.hits * 40, .07, 'triangle', .16, 0, 90); if (!calm) v.d.animate?.([{ transform: `translate(${(Math.random() - .5) * 10}px,5px) rotate(${((Math.random() - .5) * 9).toFixed(1)}deg)` }, { transform: 'rotate(var(--r))' }], { duration: 120 }); return; }
    wins.splice(i, 1); v.d.classList.add('gone'); zoned = false; if (calm) v.d.remove(); else setTimeout(() => v.d.remove(), 130);
    for (let k = 0; k < 3; k++) fly(gx(), area.y + v.y + (Math.random() - .5) * v.h * .6, 4, 'glass', 1.1);
    kick = Math.min(9, kick + 5); tone(1900 + Math.random() * 900, .09, 'square', .03, 0, 700); tone(210, .13, 'triangle', .2, 0, 60);
  };
  const bigOne = () => {
    wins.forEach(v => v.d.remove()); wins = []; bossU = units; if (el.dataset.fit !== 'wide') { lines = []; hush(); } boss = document.createElement('div'); boss.className = 'hk-win big';
    boss.innerHTML = `<b>THE_BIG_WINDOW.exe<i></i></b><svg class="crack" viewBox="0 0 100 100" preserveAspectRatio="none">${['M50 52 38 40 41 27 30 12 27 0', 'M50 52 63 44 70 28 84 22 100 8', 'M50 52 44 66 50 78 43 100', 'M50 52 34 55 22 48 0 53', 'M50 52 66 60 79 57 100 66', 'M50 52 60 70 74 82 79 100', 'M38 40 24 36 12 22 0 19', 'M44 66 28 74 18 90 6 100'].map(p => `<path d="${p}"/>`).join('')}</svg><p>${face}<span></span></p>`;
    boss.querySelector('span').textContent = BOSS[0]; pops.append(boss); zoned = false; fx.laugh(); tone(70, .5, 'sine', .4, 0, 34); kick = 9; label('Smash the BIG one!', 'josh');
  };
  const hitBoss = p => {
    boss.querySelectorAll('.crack path').forEach((c, i) => c.classList.toggle('on', p * 8.5 > i)); const s = boss.querySelector('span'), t = BOSS[Math.min(2, p * 3 | 0)]; if (s.textContent !== t) { s.textContent = t; zoned = false; tone(620, .075, 'sawtooth', .04, 0, 660); }
    kick = Math.min(11, kick + 6); tone(1300 + p * 1500, .06, 'square', .03, 0, 500); tone(150 + p * 60, .13, 'triangle', .24, 0, 50);
    if (!calm) boss.animate?.([{ transform: `translate(${(Math.random() - .5) * 14}px,${(Math.random() - .5) * 10}px) rotate(${((Math.random() - .5) * 5).toFixed(1)}deg)` }, { transform: 'none' }], { duration: 130 });
    fly(area.x + area.w * (.2 + Math.random() * .6), area.y + area.h * (.25 + Math.random() * .5), 5, 'glass', .8);
  };

  // ---------- the three beats
  // The tune climbs with the bar: clicks at first, then notes, then higher notes
  const STEPS = [0, 2, 4, 7, 9], hz = n => 261.63 * 2 ** ((STEPS[n % 5] + 12 * (n / 5 | 0)) / 12);
  const click = () => {
    tone(1500 + Math.random() * 500, .025, 'square', .035, 0, 500); tone(205 - Math.random() * 30, .06, 'triangle', .19, 0, 75);
    const p = Math.min(1, units / TWO), v = Math.min(1, units / 9) * .1; note++; if (v > .01) { const n = Math.floor(p * 9) + [0, 2, 1, 3][note % 4]; tone(hz(n), .15, 'triangle', v + .02, .012); if (heat > 5.2) tone(hz(n) * 2, .1, 'sine', v * .55, .04); if (heat > 7.6 && note % 2) tone(hz(n + 2) * 2, .09, 'sine', v * .5, .075); }
  };
  const progress = () => {
    while (beat === 1 && JOBS[job] && units >= (JOBS[job + 1]?.[0] ?? ONE)) { tells.push(JOBS[job][2]); [0, 2, 4].forEach((k, i) => tone(hz(k + 5 + job), .16, 'triangle', .1, .05 + i * .05)); fly(W * .3 + Math.random() * W * .3, area.y + area.h * .8, 14, 'spark'); job++; if (JOBS[job]) label(JOBS[job][1], 'go'); }
    if (beat === 1 && units >= ONE) { beat = 2; label('Josh\'s pop-ups! SMASH them!', 'josh'); fx.laugh(); announce('Josh is fighting back with pop-up windows. Keep pressing keys to smash them.'); for (let i = 0; i < 4; i++) later(.05 + i * .16, pop); popAt = T + .8; }
    if (beat === 2 && !boss && (units >= BOSS_AT + 3 || units >= BOSS_AT && (free() || el.dataset.fit === 'wide'))) bigOne();
    if (beat === 2 && units >= TWO) { fly(area.x + area.w / 2, area.y + area.h / 2, 60, 'glass', 1.9); boss.remove(); boss = null; zoned = false; kick = 14; [0, .05, .11].forEach(at => tone(240, .22, 'sawtooth', .07, at, 40)); tone(2600, .4, 'square', .03, 0, 300); tone(60, .5, 'sine', .4, 0, 30); last3(); }
    bar.firstElementChild.style.transform = `scaleX(${Math.min(1, units / TWO).toFixed(3)})`;
  };
  const last3 = () => {
    beat = 3; t3 = T; lines = []; hush(); stopTyping(); [...tells, 'Josh\'s windows: ALL CLEAN'].forEach(t => newLine('note', '>> ' + t)); tells = []; newLine('note'); newLine('note', 'You\'re back in! One key left.'); line = newLine('at', '$ sudo ./give_it_all_back.sh');
    label('Press ENTER!', 'last'); el.classList.add('final'); enter.hidden = false; if (!busy()) enter.focus({ preventScroll: true }); announce('One key left. Press the giant ENTER key.');
    tone(110, .5, 'sawtooth', .05, 0, 440); later(.3, () => { kick = Math.max(kick, 12); fx.thump(1); dust(26); }); later(.4, () => { if (beat === 3) speak(THAT, 2.6); }); later(.9, () => { enter.classList.add('up'); });
  };
  // Hands that are still flying only rattle it. The press that counts is one on purpose: after a moment's rest, or right on the key once Unc Al has pointed at it. Soon after that anything will do
  const dust = n => { const b = enter.getBoundingClientRect(), r = el.getBoundingClientRect(); for (let i = 0; i < n; i += 2) fly(b.left - r.left + Math.random() * b.width, b.top - r.top + (i % 4 ? 4 : b.height - 8), 2, 'sand', .8); };
  const bigKey = ({ onKey, sure, auto }) => {
    const t = T - t3, rest = T - lastP; if (sure ? t > .4 : auto ? t > 2.4 : t > 2.7 || t > .9 && rest > .45 || onKey && t > 1.9) { slam(); return; }
    kick = Math.min(9, kick + 4); dust(6); tone(120 + Math.min(t, 2) * 50, .1, 'triangle', .28, 0, 50); tone(70, .12, 'sine', .3, 0, 40);
    if (!calm) enter.firstElementChild.animate?.([{ transform: `translateY(8px) rotate(${((Math.random() - .5) * 2).toFixed(1)}deg)` }, { transform: 'none' }], { duration: 110 });
  };
  const slam = () => {
    beat = 4; t4 = T; enter.classList.add('down'); lines = []; hush(); announce('Access granted! Unc Al slams the door shut. Everybody cheers.'); label('ACCESS GRANTED', 'won'); el.classList.add('won'); skip.classList.remove('on'); slack = 0; zoned = false;
    const b = enter.getBoundingClientRect(), r = el.getBoundingClientRect(), x = b.left - r.left + b.width / 2, y = b.top - r.top + b.height * .4;
    kick = 24; fly(x, y, 60, 'sand', 1.7); fly(x, y, 46, 'spark', 1.9); fly(x, y, 12, 'fish', 1.6);
    tone(95, .7, 'sine', .55, 0, 28); tone(180, .3, 'triangle', .3, 0, 40); tone(1200, .05, 'square', .06, 0, 200);
    [0, 1, 2, 3, 4, 5, 7, 8, 10].forEach((n, i) => tone(hz(n + 2), .22, 'triangle', .13, .16 + i * .055)); [523, 659, 784, 1047].forEach(f => { tone(f, 1.3, 'triangle', .1, .68); tone(f * 1.004, 1.3, 'sawtooth', .018, .68); });
    [[330, 520], [392, 610], [494, 740], [440, 690], [587, 880]].forEach(([a, z], i) => tone(a, .42, 'triangle', .07, .6 + i * .05, z));   // hooray
    // The door bangs shut, and that buys some time
    later(.15, () => { sag(-15); q('.hk-door').classList.add('gained'); fx.thump(1); tone(70, .35, 'sine', .5, 0, 30); tone(300, .08, 'square', .08, 0, 60); kick = 14; const d = room.getBoundingClientRect(), k = Math.min(d.width / 300, d.height / 128); for (let i = 0; i < 7; i++) fly(d.left - r.left + d.width / 2 + 119 * k, d.bottom - r.top - (112 - i * 14) * k, 3, 'sand', .8); });
    later(.35, () => speak(BACK[0], 1.8, 1.8)); later(2.15, () => speak(BACK[1], 3)); for (let i = 0; i < 6; i++) later(.3 + i * .4, () => { fly(Math.random() * W, H * (.3 + Math.random() * .4), 14, 'spark', 1.1); });
    later(3.4, over);
  };
  const over = () => { const f = done; cool(); leave(!calm); f?.(); };

  // One press, from a key, a finger, the mouse or something held down (auto). onKey: right on the giant ENTER. sure: nobody does that by accident
  const press = (cap, at, how = {}) => {
    if (!on || beat > 3) return; const { auto } = how;
    if (!auto) { recent.push(T); called = 0; holdT = 0; idle = 0; } rest = 0; count++;
    const k = cap ?? Math.random() * caps.length | 0, s = spots[k], hot = heat > 7.6, small = el.dataset.fit !== 'wide'; light(k);
    hands[count & 1].dataset.t = T + .09;
    if (beat === 3) { bigKey(how); lastP = T; return; } lastP = T;
    if (!t1 || t1 < 0) { t1 = T; if (!beat) { beat = 1; el.classList.remove('wait'); label(JOBS[0][1], 'go'); if (lines.length) { early = true; if (el.dataset.talk) talkMin = Math.min(talkMin, saidAt + (talk.dataset.who === 'me' ? .8 : 1.1)); } } }
    // Past four a second a press is worth a little less, so that fast fingers get a bigger show and not a shorter one. Slow ones are worth a lot more.
    while (recent.length && recent[0] < T - 1.2) recent.shift(); const n = T - t1 < 1 ? 4 : recent.length / 1.2; let w = n < 3 ? 1 + (3 - n) * .72 : n < 4.2 ? 1 : (4.2 + 1.9 * (1 - Math.exp((4.2 - n) / 4))) / n;
    if (auto) w = .42; w = Math.max(0, Math.min(w, TWO * (T - t1) / 7.2 + 1.5 - units)); const before = units | 0; units += w;
    // Small screens get less code per press, so the jokes stay in sight for longer, and Josh's windows would only cover it
    click(); owed += beat === 2 ? small ? 3 : 8 : small ? hot ? 15 : heat > 5.2 ? 13 : auto ? 7 : 11 : hot ? 24 : heat > 5.2 ? 20 : auto ? 9 : 17; kick = Math.min(6, kick + 2.2);
    if (at && !finger) fly(at.x, at.y, 3, 'sand', .7); if (s?.w) { fly(s.x + s.w / 2, s.y + 4, hot ? 7 : heat > 5.2 ? 5 : 3, 'sand', .8); if (heat > 5.2) fly(s.x + s.w / 2, s.y, 2, 'spark'); if (hot && count % 5 === 0) fly(s.x + s.w / 2, s.y, 1, 'fish', 1.2); }
    if (beat === 2) { if (boss) hitBoss((units - bossU) / Math.max(1, TWO - bossU)); else if (!auto || (units | 0) > before) smash(at); }
    progress();
  };
  const light = k => { const c = caps[k]; if (!c) return; c.classList.add('lit'); lit.set(k, T + .13); };

  // ---------- fingers and keys
  const place = e => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const near = at => { let best = -1, d = 44; spots.forEach((s, i) => { const v = Math.hypot(Math.max(s.x - at.x, 0, at.x - s.x - s.w), Math.max(s.y - at.y, 0, at.y - s.y - s.h)); if (s.w && v < d) { d = v; best = i; } }); return best < 0 ? null : best; };
  let touched = false;
  const tap = e => {
    touched = e.pointerType !== 'mouse'; if (e.pointerType === 'mouse' && e.button) return; if (skip.contains(e.target)) { skipBy = e.pointerId; return; }
    if (busy() || !on) return; e.preventDefault(); lastRaw = performance.now(); if (document.activeElement !== enter) pad.focus({ preventScroll: true }); const at = place(e), k = near(at), own = beat === 3 && enter.contains(e.target); fingers.set(e.pointerId, k); press(k, at, { onKey: own, sure: own && !touched });
  };
  el.addEventListener('pointerdown', tap);
  // The rim around the console counts too: "Tap anywhere!" means anywhere under the header
  const rim = e => !el.contains(e.target) && !busy() && !e.target.closest?.('header,dialog');
  const lift = e => {
    fingers.delete(e.pointerId); if (!fingers.size) holdT = 0; if (skipBy !== e.pointerId) return; skipBy = null;   // with a thumb resting on the keys there is no click, so Skip goes by the finger
    const r = skip.getBoundingClientRect(); if (e.type === 'pointerup' && e.clientX > r.left - 8 && e.clientX < r.right + 8 && e.clientY > r.top - 8 && e.clientY < r.bottom + 8) skipIt();
  };
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, lift, true));
  // Double-tap zoom, the magnifying glass and the long-press menu have no business here
  ['touchstart', 'touchend', 'gesturestart'].forEach(n => el.addEventListener(n, e => { if (!skip.contains(e.target) && e.cancelable) e.preventDefault(); }, { passive: false }));
  el.addEventListener('contextmenu', e => { if (touched) e.preventDefault(); }); el.addEventListener('selectstart', e => e.preventDefault());
  // A screen reader or a switch presses things with a click that no finger made
  [pad, enter].forEach(b => b.addEventListener('click', e => { if (!e.detail && on && !busy()) press(b === enter ? caps.length - 1 : null, null, { sure: b === enter }); }));
  const skipIt = () => { if (!on || busy() || beat > 3 || !skip.classList.contains('on')) return; sag(-lost - 5); fx.good(); announce('Skipped. You\'re back in.'); over(); };
  skip.onclick = skipIt;
  const MORE = { Enter: 'ENTER', Backspace: 'OOPS', Delete: 'OOPS', ' ': 'SPACE', ArrowLeft: 1, ArrowRight: 1, ArrowUp: 1, ArrowDown: 1, Dead: 1, Process: 1 };
  const down = e => {
    if (!on || busy() || e.ctrlKey || e.metaKey || e.altKey) { held.clear(); return; }
    if (e.key === 'Escape') { if (skip.classList.contains('on')) { e.preventDefault(); e.stopImmediatePropagation(); skipIt(); } return; }
    const own = e.target.closest?.('button'); if (own && own !== enter && (e.key === 'Enter' || e.key === ' ')) return;   // Skip, Home and Sound still work from the keyboard
    if (e.key.length !== 1 && !MORE[e.key]) return;
    e.preventDefault(); if (e.repeat || held.has(e.code)) return; held.add(e.code); lastRaw = performance.now();
    const c = capOf[MORE[e.key] || e.key.toUpperCase()]; press(c ? caps.indexOf(c) : null, null, { onKey: e.key === 'Enter' });
  };
  const up = e => { if (e.key === 'Meta') held.clear(); held.delete(e.code); if (!held.size) holdT = 0; };
  const letGo = e => { if (e?.type === 'blur' && e.target !== window) return; held.clear(); fingers.clear(); holdT = 0; };
  // After a mouse press on Sound or Home, typing goes on. Tab leaves the focus where the player put it.
  const back = e => { if (e.detail && !busy() && !el.contains(e.target)) home(); };
  const home = () => (beat === 3 ? enter : pad).focus({ preventScroll: true });
  const LISTEN = [[window, 'keydown', down], [window, 'keyup', up], [window, 'blur', letGo], [document, 'visibilitychange', letGo], [document, 'click', back], [box, 'pointerdown', e => { if (rim(e)) tap(e); }], [box, 'touchstart', e => { if (rim(e) && e.cancelable) e.preventDefault(); }]];

  // Hands do not stop when the scene does. Afterwards nothing on the page listens (except Home and Sound) until they have rested for a moment
  let guard = null;
  const cool = () => {
    guard?.(); const t0 = performance.now(), stale = new Set(held); let last = Math.max(lastRaw, t0 - 200), eaten = true;
    const own = e => busy() || e.target.closest?.('#b-home,#b-sound'), hot = () => performance.now() - t0 < 3000 && performance.now() - last < 600, eat = e => { if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); };
    const L = [['keydown', e => { if (own(e) || e.key === 'Tab' || /^F\d/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey) return; if (e.repeat ? stale.has(e.code) || hot() : hot()) { stale.add(e.code); if (!e.repeat) last = performance.now(); eat(e); } }], ['keyup', e => { if (stale.delete(e.code)) e.preventDefault(); }],
      ['pointerdown', e => { eaten = !own(e) && hot(); if (eaten) { last = performance.now(); eat(e); } }], ['touchstart', e => { if (eaten && !own(e)) eat(e); }], ['click', e => { if (eaten && e.detail && !own(e)) eat(e); }], ['blur', e => { if (e.target === window) stale.clear(); }]];
    L.forEach(([n, f]) => addEventListener(n, f, { capture: true, passive: false })); const id = setInterval(() => { if (!stale.size && performance.now() - last > 2500) guard?.(); }, 300);
    guard = () => { clearInterval(id); L.forEach(([n, f]) => removeEventListener(n, f, true)); guard = null; };
  };

  // ---------- every frame
  const S = (n, v) => { if (n.dataset.v !== v) { n.dataset.v = v; n.setAttribute('transform', v); } };
  const show = (n, v) => { const o = v ? '' : 'none'; if (n.style.display !== o) n.style.display = o; };
  const tick = dt => {
    if (!on) return; dt = Math.min(dt, .1); if (busy()) { was = true; return; } if (was) { was = false; letGo(); if (!el.contains(document.activeElement)) home(); }
    T += dt; for (let i = 0; i < soon.length; i++) if (soon[i][0] <= T) { const [, fn] = soon.splice(i--, 1)[0]; fn(); if (!on) return; }
    // Held down: it types by itself, steadily, and takes about twice as long
    if (beat < 4 && (fingers.size || held.size)) { holdT += dt; if (holdT > .5) { holdT -= .2; idle = 0; called = 0; const f = [...fingers.values()].at(-1); if (beat !== 3 || T > t3 + 2.4) press(f ?? null, null, { auto: true }); if (!on) return; } }
    while (recent.length && recent[0] < T - 1.2) recent.shift(); heat += ((t1 < 0 ? 0 : recent.length / 1.2) - heat) * Math.min(1, dt * 3.5);
    const lv = beat < 1 || beat > 2 ? 0 : heat > 7.6 ? 3 : heat > 5.2 ? 2 : heat > 1 ? 1 : 0; if (el.dataset.heat !== String(lv)) { if (lv > +el.dataset.heat && lv > 1) [0, 1, 2].forEach(i => tone(500 * lv + i * 240, .07, 'square', .03, i * .045)); el.dataset.heat = lv; q('.hk-heat').textContent = HEAT[lv]; }
    if (!skip.classList.contains('on') && T > 4 && beat < 4) { skip.classList.add('on'); skip.disabled = false; }
    // Nothing for a while: Unc Al calls out
    idle += dt; rest += dt; if (beat < 4 && idle > (called ? 5 : beat ? 2.8 : 7) && free()) { idle = 0; called++; const [w, t] = ['al', beat === 3 ? BIG[called % 2] : CALLS[(called - 1) % CALLS.length]]; speak([w, t], 3); announce(`Unc Al: ${t}`); }
    // Slow for a while: nobody has to be fast
    if (beat < 3 && T > 3.4 && !fingers.size && !held.size && recent.length < 3) slow += dt; else slow = Math.max(0, slow - dt * 2); if (slow > 6 && !chat.lean && free() && !boss) { chat.lean = 1; speak(LEAN, 3); announce(`Unc Al: ${LEAN[1]}`); }
    // Small talk, only when there is time left to read it
    const pace = units / Math.max(.5, T - t1), chatter = (key, at, gap) => { if (chat[key] || !free()) return; chat[key] = 1; if ((at - units) / pace > gap) CHAT[key].forEach(l => lines.push([l])); };
    if (beat === 1 && units > 5) chatter('code', ONE, 2.4); if (beat === 2 && !boss) chatter('pops', BOSS_AT, 1.1);
    if (lines.length && T >= talkMin) { const [l, m] = lines.shift(); speak(l, l === TALK[2] ? 4 : undefined, early && l === TALK[1] ? .8 : m); }
    if (talkOff && T > talkOff && !lines.length) hush();
    // The windows keep coming while Josh has any left
    if (beat === 2 && !boss && T > popAt && wins.length < 4 && units < BOSS_AT - 2) { pop(); popAt = T + .12; }
    if (owed > 0) { const n = Math.min(owed, Math.max(1, Math.ceil(owed * Math.min(1, dt * 22)))); owed -= n; if (beat < 3) pour(n); }
    if (dirty) { dirty = false; pre.scrollTop = 1e6; }
    lit.forEach((t, k) => { if (T > t && ![...fingers.values()].includes(k)) { caps[k].classList.remove('lit'); lit.delete(k); } });
    if (beat === 4) caps.forEach((c, i) => c.classList.toggle('lit', calm || Math.sin(T * 9 - spots[i].x / W * 9) > .1));
    // The door: it gives a little when nobody types
    const going = beat > 3 ? 0 : beat < 1 ? .45 : Math.min(1, Math.max(0, (rest - .5) / 2)); slack += (going - slack) * Math.min(1, dt * (going < slack ? 5 : 1.6)); if (beat < 4) { const was = door(); sag(dt * (.22 + slack * .3)); lost += Math.max(0, was - door()); }
    if (beat < 4 && (knockT += dt) > 1.25 - slack * .5) { knockT = 0; knock = 1; fx.thump(.15 + slack * .7); } knock *= Math.exp(-dt * 7); kick *= Math.exp(-dt * 17);
    // With each beat they get further in: a claw, then two and a head, then a foot in the door. The big ENTER slams it shut
    gain += ([0, .4, .75, 1, 1][beat] - gain) * Math.min(1, dt * 1.8); const shut = beat === 4 ? Math.max(0, 1 - (T - t4) / .15) : 1;
    const j = calm ? 0 : 1, wob = j * slack * Math.sin(T * 31), hole = shut * (.21 + gain * .2 + slack * .16 + (100 - door()) / 100 * .07 + knock * j * .08), edge = 157 + 112 * (1 - hole); jump = beat === 4 && !calm ? Math.abs(Math.sin(T * 8)) : 0;
    S(leaf, `translate(157 0) scale(${(1 - hole).toFixed(3)} 1) translate(-157 0)`); S(grip, `translate(${edge.toFixed(1)} 0)`); S(kids, `translate(${(-knock * j * 5).toFixed(1)} 0)`); S(poke, `translate(${(edge + 22 - Math.max(0, gain - .4) * 30 - knock * j * 3).toFixed(1)} 0)`); S(peep, `translate(0 ${(-jump * 5).toFixed(1)})`);
    show(grip, beat < 4); show(claw2, beat > 0); show(foot, beat > 2); show(poke, beat < 4); show(kids, shut > 0); show(peep, beat > 3); show(arm, beat < 4); show(hurrah, beat > 3); show(up2, beat > 3); hands.forEach(h => show(h, beat < 4));
    S(al, `translate(${(-knock * j * 4 + wob - (beat < 4 ? gain * 15 : 0)).toFixed(1)} ${(-jump * 7 + slack * 2).toFixed(1)}) rotate(${(beat > 3 ? 0 : -gain * 4 - slack * 5 - knock * j * 2.5).toFixed(1)} 179 118)`); S(me, `translate(0 ${(beat === 4 ? -jump * 6 : count & 1 ? .8 : 0).toFixed(1)})`); S(up2, `translate(0 ${(-jump * 8).toFixed(1)})`);
    hands.forEach(h => S(h, `translate(0 ${+h.dataset.t > T ? 2 : -3})`));
    const sh = `${Math.ceil(door())}%`; if (sh !== seen) { seen = sh; q('.hk-door span').textContent = sh; }
    if (!calm) inn.style.transform = kick > .2 ? `translate(${(kick * .5 * Math.sin(T * 70)).toFixed(1)}px,${(kick * .8).toFixed(1)}px)` : '';
    paint(dt);
  };

  // ---------- in and out
  const still = () => { on = false; LISTEN.forEach(([t, n, f]) => t.removeEventListener(n, f, true)); ro?.disconnect(); soon = []; letGo(); [...box.children].forEach(c => { if (c !== el && c.dataset.hk) { c.inert = false; delete c.dataset.hk; } }); };
  const wipe = () => { ending?.cancel(); ending = null; el.hidden = true; el.className = ''; pops.textContent = ''; pre.textContent = ''; bits = []; wins = []; boss = null; inn.style.transform = ''; q('.hk-heat').textContent = ''; q('.hk-door').classList.remove('gained'); delete el.dataset.talk; el.style.setProperty('--lift', '0px'); enter.hidden = true; enter.className = 'hk-enter'; caps.forEach(c => c.classList.remove('lit')); lit.clear(); };
  const leave = soft => { still(); if (!soft || !el.animate) { wipe(); return; } el.classList.add('out'); const a = ending = el.animate([{ opacity: 1, transform: 'none' }, { opacity: 1, transform: 'scaleY(.012)', offset: .7 }, { opacity: 0, transform: 'scale(0,.012)' }], { duration: 340, easing: 'ease-in', fill: 'forwards' }); a.onfinish = () => { if (ending === a) wipe(); }; };
  return {
    get on() { return on; }, get peek() { return { T, t1, beat, units, count, heat, t3, wins: wins.length, bits: bits.length, held: held.size + fingers.size, cooling: !!guard }; }, tick,
    get beat() { return on ? beat : 0; }, get typed() { return typed.slice(); }, get read() { const all = typed.join('\n'), hit = l => l.filter(([w]) => all.includes(w)), best = hit(READS.slice(0, -2)); return (best.length ? pick(best) : hit(READS)[0])?.[1] || ''; },
    stop() { guard?.(); if (on || !el.hidden) { still(); wipe(); } },
    play(o) {
      guard?.(); still(); wipe(); done = o.done; on = true; T = units = heat = idle = rest = called = note = count = holdT = owed = job = popN = popAt = kick = slack = knock = knockT = beat = slow = lost = gain = bossU = saidAt = lastRaw = 0; t1 = -1; lastP = -9; talkMin = .25; skipBy = null; early = false; typed = []; tells = []; lines = TALK.map((l, i) => [l, [2.05, 1.1, 1.3][i]]); recent = []; last = []; chat = {}; line = span = null; tok = []; seen = ''; was = busy();
      files = [CODE[0], ...mix(CODE.slice(1))]; script = []; el.classList.add('wait'); el.dataset.heat = 0; el.hidden = false; skip.classList.remove('on'); skip.disabled = true; hands.forEach(h => { h.dataset.t = 0; });
      [...box.children].forEach(c => { if (c.matches('main,footer') && !c.inert) { c.inert = true; c.dataset.hk = 1; } });   // nothing behind it can be pressed
      LISTEN.forEach(([t, n, f]) => t.addEventListener(n, f, { capture: true, passive: false })); fit(); ro?.observe(el); progress(); hush();
      newLine('note', 'Spectrum Sitters UNIX, 1993.'); newLine('bad', 'LOCKED by jsalami. Nice try!'); line = newLine('at', '$ '); label(finger ? 'Tap anywhere! Use both thumbs!' : 'Type ANYTHING!', 'ask'); if (!busy()) pad.focus({ preventScroll: true });
      announce(''); later(.3, () => announce(`Unc Al: Josh locked you out! Billybob, type something! ${finger ? 'Tap anywhere, as fast as you like.' : 'Press any keys, as many as you like.'} You can't get it wrong. Holding one down works too.`));
      if (!calm) el.animate?.([{ transform: 'scaleY(.01)' }, { transform: 'none' }], { duration: 200, easing: 'ease-out' }); tone(60, .3, 'square', .06, 0, 900); tone(1800, .25, 'sine', .03, .12, 2400); tick(0);   // the first frame is the right picture already
    },
  };
};
