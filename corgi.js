// Unc Al's corgi. Flat SVG, drawn to match art.js: no outlines, light from the left (style.css already uses .wag for Salami's finger, so his tail is .nub), one shade side, ink #2b1637. Every function returns markup built only from constants in this file.
window.CORGI = (() => {
  // MODEL SHEET: a small Pembroke corgi. Orange-tan coat, cream blaze, cheeks, bib, belly, socks and trousers. Long low body, legs a quarter as tall as he is, ears as tall as his face with ROUND tips (pointed ones make a fox), a tail like a pom-pom and nothing longer. Teal collar, and Unc Al's own hat in his size: purple, gold band, red feather. The hat acts too: it hops when he is startled and slides over his eyes when he sleeps.
  const C = { coat: '#ee9a45', deep: '#d27c2c', dark: '#a9591c', cream: '#fff6e4', shade: '#f0d6ae', ear: '#f6b8a8', earDeep: '#e0917f', ink: '#2b1637', mouth: '#7c2430', tongue: '#ef7f79', tongueDeep: '#d65f60', teal: '#1f7a78', tealLight: '#2c9c99', gold: '#ffce1f' };
  // Parts that move by themselves have a name for pup.css: .nub (tail), .pup-head, .pup-eyes and .pup-hat
  const at = (x, y, r = 0, sx = 1, sy = sx) => `transform="translate(${x} ${y}) rotate(${r}) scale(${sx} ${sy})"`;

  // Unc Al's hat, the same shapes as in ART.busts.al, brim resting on (0, 0)
  const hat = (x, y, r = 0, s = .62) => `<g ${at(x, y, r, s)}><g transform="translate(-50 -33)"><path d="M18 32q32-11 64 0-5 5-32 3.500T18 32z" fill="#3b2a4a"/><path d="M29 30q-1-20 10-21 11 4 22 0 11 1 10 21-21-7-42 0z" fill="#6a5284"/><path d="M61 9q11 1 10 21-4-1.500-9-2.300 3-9-1-18.700z" fill="#54406a"/><path d="M29 30l.3-6q20.700-6.500 41.400 0l.3 6q-21-7-42 0z" fill="#ffce1f"/><path d="M63 27q3-15 13-21 5 11-6 22z" fill="#e8382f"/><path d="M65.500 26.500q3-9 9-15" stroke="#b3261f" stroke-width="1.600" fill="none" stroke-linecap="round"/></g></g>`;

  // One ear, the left one, hinged at (0, 0)
  const ear = (coat, inner) => `<path d="M-13 9C-23-6-27-26-22-37-19-43-13-43-8-38 1-29 9-16 12-3z" fill="${coat}"/><path d="M-9 4C-17-8-20-23-17.500-31-15.500-35-12.500-34-10-31-3-24 3-14 6-4z" fill="${inner}"/>`;
  // ears: how far they lean out, in degrees (0 rest, below 0 pricked up, above 0 laid back). look: -1 to 1. eyes: open, wide, shut, strain. mouth: happy, small, grit. brow: [lift, tilt]
  const MOODS = {
    happy: { ears: 7, eyes: 'open', mouth: 'happy', brow: [0, 0], hat: [1, -20, -7] },
    alert: { ears: -8, tall: .93, eyes: 'wide', look: 1, mouth: 'small', brow: [3, -6], hat: [3, -33, 11] },
    bark: { ears: -4, tall: .92, eyes: 'open', look: -1, mouth: 'bark', brow: [1, 8], hat: [2, -30, 10] },
    push: { ears: 24, eyes: 'strain', mouth: 'grit', brow: [-1, 16], hat: [-4, -20, -17] },
    asleep: { ears: 16, eyes: 'shut', mouth: 'rest', brow: null, hat: [-2, -8, -8] },
  };
  // The head, seen from the front, about 70 wide and centred on (0, 0)
  const head = (x, y, mood = 'happy', { r = 0, s = 1, bare = false, look } = {}) => { const m = { look: 0, tall: .84, ...MOODS[mood], ...look && { look } };
    const eye = (ex, g) => m.eyes === 'strain' ? `<path d="M${ex + g * 6}-5.500L${ex - g * 5} .5 ${ex + g * 6} 5" stroke="${C.ink}" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` : m.eyes === 'shut' ? `<path d="M${ex - 6} 0q6 5.500 12 0" stroke="${C.ink}" stroke-width="2.600" stroke-linecap="round" fill="none"/>` : (R => `<circle cx="${ex}" r="${R}" fill="#fff"/><circle cx="${ex + (m.look * 2 || -g * .7)}" cy=".7" r="${R * (m.eyes === 'wide' ? .5 : .62)}" fill="${C.ink}"/><circle cx="${ex + (m.look * 2 || -g * .7) - 1.500}" cy="-1.300" r="${R * .2}" fill="#fff"/>`)(m.eyes === 'wide' ? 7.600 : 6.800);
    const mouth = { happy: `<path d="M-11 17.500Q0 21 11 17.500 11 31 0 31T-11 17.500z" fill="${C.mouth}"/><path d="M-6.500 25Q0 20.500 6.500 25V34Q6.500 41 0 41T-6.500 34z" fill="${C.tongue}"/><path d="M0 26v8" stroke="${C.tongueDeep}" stroke-width="1.800" stroke-linecap="round"/>`,
      bark: `<path d="M-16.500 29Q-13 46 0 46T16.500 27z" fill="${C.shade}"/><path d="M-16.500 28Q-13.500 44 0 44T14 24z" fill="${C.cream}"/><path d="M-13 17Q0 21.500 13 17 14 39.500 0 39.500T-13 17z" fill="${C.mouth}"/><path d="M-8.500 34Q0 25 8.500 34 5 39.300 0 39.300T-8.500 34z" fill="${C.tongue}"/><path d="M-10.200 18.200l2 3.900 2.700-3.200zM10.200 18.200l-2 3.900-2.700-3.200z" fill="#fff"/>`,
      small: `<ellipse cy="22" rx="4" ry="3.600" fill="${C.mouth}"/>`, rest: '', grit: `<path d="M-10 19Q0 15.500 10 19q1 7-3 8-7 1.500-14 0-4-1-3-8z" fill="${C.mouth}"/><path d="M-8 19.400Q0 17 8 19.400l-.5 4.600Q0 25.500-7.500 24z" fill="#fff"/><path d="M-3.500 18.200v6M0 18v6.500M3.500 18.200v6" stroke="${C.shade}" stroke-width="1.100"/>` }[m.mouth];
    return `<g ${at(x, y, r, s)}><g class="pup-head"><g ${at(-18.5, -13, -m.ears, .84, m.tall)}>${ear(C.coat, C.ear)}</g><g ${at(18.5, -13, m.ears, -.84, m.tall)}>${ear(C.deep, C.earDeep)}</g>
      <path d="M0-25C-16-25-27-18-30-6-31 0-34 5-35 11Q-41 12-40 14.500-38 17-35.500 18-39 20.500-37 23-34 25-30 24C-24 29-18 29-13 32-7 35 7 35 13 32 18 29 24 29 30 24Q34 25 37 23 39 20.500 35.500 18 38 17 40 14.500 41 12 35 11C34 5 31 0 30-6 27-18 16-25 0-25z" fill="${C.coat}"/><path d="M11-24C22-21 28-15 30-6 31 0 34 5 35 11L30 12C26 8 25-9 11-23z" fill="${C.deep}"/>
      <path d="M0-25C-4-25-5-20-4.500-14-4-3-6 7-14 10-21 12.500-29 9-35 11Q-41 12-40 14.500-38 17-35.500 18-39 20.500-37 23-34 25-30 24C-24 29-18 29-13 32-7 35 7 35 13 32 18 29 24 29 30 24Q34 25 37 23 39 20.500 35.500 18 38 17 40 14.500 41 12 35 11C29 9 21 12.500 14 10 6 7 4-3 4.500-14 5-20 4-25 0-25z" fill="${C.cream}"/><path d="M35 11Q41 12 40 14.500 38 17 35.500 18 39 20.500 37 23 34 25 30 24C24 29 18 29 13 32 7 34.500 0 34.300-3 34 14 32 26 24 25 11 29 10.500 32 10 35 11z" fill="${C.shade}"/>
      <g class="pup-eyes">${eye(-14.500, -1)}${eye(14.500, 1)}</g>${(m.brow ? [-1, 1] : []).map(g => `<path ${at(g * 14.500, -11 - m.brow[0], m.brow[1] * -g)} d="M-4.500 1Q0-2.200 4.500 1" stroke="${C.dark}" stroke-width="2.800" stroke-linecap="round" fill="none"/>`).join('')}
      ${mouth}<path d="M-10 17.500Q-4 21.500 0 16 4 21.500 10 17.500" stroke="${C.ink}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-7.500 7.500Q0 4.500 7.500 7.500 9 12.500 0 16.500-9 12.500-7.500 7.500z" fill="${C.ink}"/><path d="M-4 8.500q2-1 4-1" stroke="#8d7a99" stroke-width="1.700" stroke-linecap="round" fill="none"/>${bare ? '' : `<g class="pup-hat">${hat(...m.hat)}</g>`}</g></g>`; };

  const collar = (x, y, r = 0) => `<g ${at(x, y, r)}><path d="M-21-5Q0 8 21-5L20 3.500Q0 16-20 3.500z" fill="${C.teal}"/><path d="M-21-5Q0 8 21-5l-.3 2.300Q0 10-20.700-2.700z" fill="${C.tealLight}"/><circle cy="12" r="5.200" fill="${C.gold}"/><path d="M1 6.900a5.200 5.200 0 0 1 0 10.200q3-5 0-10.200z" fill="#e09c00"/></g>`;
  // A front or back leg: top centre at (x, y), paw on the ground at 0, toes to the left
  const standing = (x, top, fill, w = 13) => `<path d="M${x - w / 2} ${top}H${x + w / 2}V-4Q${x + w / 2} 0 ${x + w / 2 - 4} 0H${x - w / 2 - 2}Q${x - w / 2 - 6} 0 ${x - w / 2 - 5.500}-3.500 ${x - w / 2 - 5}-7 ${x - w / 2}-8z" fill="${fill}"/>`;

  // The same leg, shoving: the paw is planted well ahead of the hip
  const braced = (x, top, fill, w = 13) => `<path d="M${x} ${top}L${x - 15} ${-w / 2}" stroke="${fill}" stroke-width="${w}" stroke-linecap="round"/><path d="M${x - 8.500}-6Q${x - 8.500} 0 ${x - 13} 0H${x - 26}Q${x - 31} 0 ${x - 30}-4 ${x - 28}-8 ${x - 20}-10z" fill="${fill}"/>`;

  // Standing side on, looking at you, nose to the left. Feet on (0, 0); about 156 wide and 122 tall
  const body = (brace = false) => { const leg = brace ? braced : standing; return `<g class="nub"><path d="M58-54Q58-64 65-65.500 67-69 70.500-66 75.500-65.500 74-60 76-55 70-52L62-48z" fill="${C.cream}"/><path d="M57-54Q58-64 65-65.500 68.500-60 66-51L60-48z" fill="${C.coat}"/></g>
      ${leg(-20, -22, C.shade)}${leg(43, -22, C.shade)}
      <path d="M-54-58C-40-68-20-59-2-58 16-57 28-62 42-62 64-62 78-49 77-32 76-17 68-10 55-10L-40-10C-48-10-54-20-56-34-58-46-58-54-54-58z" fill="${C.coat}"/><path d="M-30-24C-5-19 18-19 38-25V-12H-34z" fill="${C.deep}"/><path d="M-46-19C-8-13 18-13 42-18L48-8Q8-3-48-9z" fill="${C.shade}"/>
      ${leg(57, -14, C.cream, 15)}
      <path d="M36-26C35-41 43-51 56-51 70-51 78-42 77-32 76-17 68-7 56-7 44-7 37-15 36-26z" fill="${C.coat}"/><path d="M42-11C33-22 34-43 50-49.500" stroke="${C.deep}" stroke-width="2.600" stroke-linecap="round" fill="none"/>
      <path d="M71-52C78-48 83-42 81.500-36.500Q86-32 81.500-27.500 84-21 77.500-19 77-12 70.500-12.500 66-6 59-9.500 56-17 62-24C69-31 73-41 71-52z" fill="${C.cream}"/><path d="M81.500-36.500Q86-32 81.500-27.500 84-21 77.500-19 77-12 70.500-12.500 66-6 59-9.500 58-12 58.500-15 72-16 81.500-36.500z" fill="${C.shade}"/>
      ${leg(-42, -20, C.cream)}<path d="M-56-62C-64-56-68.500-49-66.500-43Q-71-38-66.500-33-69-26-62.500-24-61-17-54.500-18-50-11-44-14.500-37-10-33-16-26-16-26.500-22.500-20-25-22.500-31.500-17-36-21-42C-22-52-28-58-34-62z" fill="${C.cream}"/><path d="M-26.500-22.500Q-20-25-22.500-31.500-17-36-21-42L-27-46Q-24-30-40-13-36-12-33-16-26-16-26.500-22.500z" fill="${C.shade}"/>`; };
  // flip turns the body round. The head is mirrored in place only, so the light stays on the left and the feather on the right
  const turn = (g, flip) => flip ? `<g transform="scale(-1 1)">${g}</g>` : g;
  const stand = (mood = 'happy', flip = false) => { const k = flip ? -1 : 1; return `${turn(body(), flip)}${collar(-43 * k, -45)}${head(-43 * k, -78, mood)}`; };


  // Pushing the door shut with his bottom: the door goes on his right, touching x = 80 (on his left, at -80, when flipped)
  const push = (flip = false) => { const k = flip ? -1 : 1; return `${turn(`<g transform="translate(81 0) scale(.96 1) translate(-81 0)">${body(true)}</g>`, flip)}${collar(-46 * k, -41, -5 * k)}${head(-47 * k, -73, 'push', { r: -7 * k })}`; };

  // Barking at the raptor kids, front feet off the floor. They think it is the best thing that has happened all day. He faces left (right when flipped)
  const bark = (flip = false) => { const k = flip ? -1 : 1; return `<g transform="rotate(${9 * k} ${56 * k} 0)">${turn(body(), flip)}${collar(-43 * k, -45)}${head(-45 * k, -80, 'bark', { r: -9 * k, look: -k })}</g>`; };

  // Flat out on the floor with his back feet behind him, as corgis do. About 190 wide and 88 tall
  const sleep = () => { const paw = x => `<path d="M${x - 11} 0Q${x - 14}-10 ${x}-10 ${x + 14}-10 ${x + 11} 0z" fill="${C.cream}"/><path d="M${x - 4}-5V-.8M${x + 3}-5V-.8" stroke="${C.shade}" stroke-width="1.800" stroke-linecap="round"/>`;
    return `<path d="M60-14L94-8" stroke="${C.shade}" stroke-width="13" stroke-linecap="round"/>
      <path d="M-46-34C-34-46-10-43 8-42 24-41 34-47 48-46 68-45 80-28 78-10Q77 0 68 0H-40C-54 0-58-22-46-34z" fill="${C.coat}"/><path d="M-30-14C0-7 24-8 44-12V0H-34z" fill="${C.deep}"/><path d="M-30-8Q10-2 50-6V0H-34z" fill="${C.shade}"/>
      <g class="nub"><path d="M62-40Q62-49 68.500-51 70.500-54 74-51 79-50 77.500-45 79-40 74-37L66-34z" fill="${C.cream}"/><path d="M62-39Q62-49 68.500-51 72-45 69.500-36L65-34z" fill="${C.coat}"/></g>
      <path d="M36-14C36-32 48-42 60-40 74-38 80-24 78-12 76 0 66 0 58 0H46Q36-2 36-14z" fill="${C.coat}"/><path d="M39-4C33-16 38-32 52-37" stroke="${C.deep}" stroke-width="2.600" stroke-linecap="round" fill="none"/>
      <path d="M73-34C80-28 84-20 81-15Q85-10 80-7 79 0 72 0H52C58-9 74-16 73-34z" fill="${C.cream}"/><path d="M70-7L96-6.500" stroke="${C.cream}" stroke-width="13" stroke-linecap="round"/><path d="M92-14Q106-17 107-7 107 0 98 0H90z" fill="${C.cream}"/><ellipse cx="98.500" cy="-6.500" rx="3" ry="3.600" fill="${C.ear}"/><g fill="${C.ear}"><circle cx="103.500" cy="-11" r="1.500"/><circle cx="105" cy="-6.800" r="1.500"/><circle cx="103.500" cy="-2.700" r="1.500"/></g>
      <path d="M-66-26Q-72-14-66-4-58 0-34 0-22-2-20-12-16-24-24-32z" fill="${C.cream}"/>${head(-46, -39, 'asleep', { r: -3 })}${paw(-61)}${paw(-32)}`; };

  return { C, MOODS, hat, head, collar, body, stand, bark, push, sleep };
})();
