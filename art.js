// Flat SVG characters. Each function returns markup built only from constants in this file.
window.ART = (() => {
  const eye = (x, y, r = 5, dx = 0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + dx}" cy="${y + .6}" r="${r * .52}" fill="#2b1637"/>`;

  // MODEL SHEET: Billybob Sandyturds is a sandbox attendant who dresses like a tech founder: slouchy coral beanie with a folded cuff and a dark ">_" patch (never a straw hat), square blue glasses, one white earbud, sunburnt nose, full dark brown beard (#6b4226, shade #4c2c18, moustache #80532f) with pale grains of sand in it, navy puffer vest over a pale grey hoodie, red lanyard with a badge (no overalls). Every pose must match.
  const meBust = `<path d="M10 100q2-24 30-27h20q28 3 30 27z" fill="#c9cdd9"/><path d="M70 75q18 5 20 25H78z" fill="#a9aebd"/><path d="M22 100q-1-18 14-26h28q15 8 14 26z" fill="#24406e"/><path d="M64 74q15 8 14 26H66q4-14-2-26z" fill="#1a2f55"/><path d="M22.500 88q12 4 26 1M51.500 89q14 3 26-1" stroke="#16284a" stroke-width="1.800" fill="none"/><path d="M50 82v18" stroke="#dfe2ea" stroke-width="1.800"/>
    <path d="M31 77q19 17 38 0l3 5q-22 19-44 0z" fill="#dfe2ea"/><path d="M39 82l5 14M61 82l-5 14" stroke="#e8382f" stroke-width="2.600"/><rect x="42.500" y="92" width="15" height="12" rx="2" fill="#fffaf0"/><rect x="45" y="94.500" width="5" height="6" rx="1" fill="#7cc6ee"/><path d="M52 96h4M52 99h3" stroke="#2b1637" stroke-width="1.300"/>
    <path d="M43 68h14v9q-7 6-14 0z" fill="#d98f63"/>
    <path d="M28 47q-1-22 22-22t22 22q0 26-22 28-22-2-22-28z" fill="#f2b284"/><path d="M60 27q12 5 12 20 0 24-20 28 14-9 14-26 0-14-6-22z" fill="#e09a69"/>
    <ellipse cx="27" cy="51" rx="5" ry="7" fill="#e8a272"/><ellipse cx="73" cy="51" rx="5" ry="7" fill="#d98f63"/>
    <path d="M27.500 41q3-1 4.500 1l1 11q5 4 8 5 9-2.500 18 0 3-1 8-5l1-11q1.500-2 4.500-1 2.500 20-3 32-7 12-19 12.500T31 73q-6-12-3.500-32z" fill="#6b4226"/><path d="M72.500 41q2.500 20-3 32-7 12-19 12.500 13-9 15-26 .5-3 1.500-6.500l1-11q1.500-2 4.500-1z" fill="#4c2c18"/><path d="M34 64q1 9 6 14M42 74q1 5 4 8M58 74q-1 5-4 8M65 64q-1 8-5 13" stroke="#3b2010" stroke-width="1.500" fill="none" stroke-linecap="round"/><g fill="#f9e7bd"><circle cx="35" cy="70" r="1.100"/><circle cx="45" cy="80" r="1.200"/><circle cx="56" cy="78" r="1"/><circle cx="63" cy="71" r="1.200"/><circle cx="38" cy="76" r=".9"/><circle cx="51" cy="82.500" r=".9"/></g>
    
    ${eye(40, 47, 5.4, .8)}${eye(60, 47, 5.4, -.8)}
    <path d="M33 39q6-5 12-2M55 37q6-3 12 2" stroke="#4c2c18" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M39.500 63.500q10.500 5 21 0-1 9.500-10.500 9.500t-10.500-9.500z" fill="#7c2430"/><path d="M47 65.600h6v3.800h-6z" fill="#fff"/><path d="M50 58.500q-7-3.500-12 1.500-3 3-6 1 2 5.500 8.500 4.500 6-1 9.500-3.500 3.500 2.500 9.500 3.500 6.500 1 8.500-4.500-3 2-6-1-5-5-12-1.500z" fill="#80532f"/><ellipse cx="50" cy="55" rx="7" ry="5.6" fill="#ec7a5c"/><ellipse cx="48" cy="53" rx="2.4" ry="1.5" fill="#f9b79e"/><g fill="none" stroke="#1f4f96" stroke-width="2.600" stroke-linejoin="round"><path d="M32 41.500h15.500l-1 11.500q-6.500 2.600-13.500 0zM52.500 41.500H68l-1 11.500q-7 2.600-13.500 0z"/><path d="M47.500 44q2.500-1.800 5 0M32 44l-4.500-1M68 44l4.500-1"/></g>
    <path d="M27 36q-3-14 6-23 9-9 22-7 15 1 18 13 2 8 0 17z" fill="#e8543c"/><path d="M58 6q13 2 15 13 2 8 0 17H62q4-18-4-30z" fill="#c9402a"/><path d="M36 30q-2-10 5-19M46 29q-1-12 3-21M57 29q1-11-2-20M66 30q1-8-3-15" stroke="#c23c27" stroke-width="1.600" fill="none" stroke-linecap="round"/>
    <path d="M25.500 32q24.500-8 49 0 2 6 .5 11-25-7-50 0-1.500-5 .5-11z" fill="#f0694f"/><path d="M66 29.700q6 1 8.500 2.300 2 6 .5 11-4-1.200-9-2z" fill="#d24a33"/><path d="M31 31v10M37 29.600v10M63 29.600v10M69 31v10" stroke="#c9402a" stroke-width="1.300"/><rect x="43" y="30" width="14" height="8.500" rx="1.500" fill="#2b1637"/><path d="M46 32.300l2.400 2-2.400 2M50.500 36.400h3.600" stroke="#7ee08f" stroke-width="1.400" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M24.500 52.500q3-2 4.500 1l-1 4q-.3 5-2 5t-1.500-4z" fill="#fff"/><g fill="#e3b768"><circle cx="27" cy="92" r="1.5"/><circle cx="73" cy="94" r="1.5"/><circle cx="69" cy="88" r="1.1"/></g>`;
  const me = `<svg viewBox="0 0 100 100" role="img" aria-label="Billybob Sandyturds">
    <rect width="100" height="100" fill="#7cc6ee"/><path d="M0 78q26-13 52-4t48-5v31H0z" fill="#f0cb85"/><path d="M0 88q30-9 60-2t40-3v17H0z" fill="#dfae5e"/>
    ${meBust}</svg>`;

  // A slice of salami in glasses and a loud shirt
  const salamiBust = `<path d="M10 100q3-24 38-24t38 24z" fill="#1d9a8f"/><g fill="#ffce1f"><path d="M22 92q5-6 9 0-5 5-9 0zM62 87q5-6 9 0-5 5-9 0zM38 97q5-6 9 0-5 5-9 0z"/></g><g fill="#ff7e5f"><circle cx="32" cy="86" r="2.6"/><circle cx="54" cy="96" r="2.6"/><circle cx="75" cy="96" r="2.6"/></g>
    <path d="M40 74l8 10 8-10z" fill="#c43a4b"/>
    <circle cx="48" cy="46" r="34" fill="#8a2433"/><circle cx="48" cy="46" r="31" fill="#d2596a"/><path d="M62 18a31 31 0 0 1-22 58 34 34 0 0 0 22-58z" fill="#bf4557"/>
    <g fill="#f8dcd3"><ellipse cx="30" cy="28" rx="4" ry="2.6" transform="rotate(-30 30 28)"/><ellipse cx="48" cy="20" rx="3.4" ry="2.2"/><ellipse cx="66" cy="29" rx="4.2" ry="2.5" transform="rotate(35 66 29)"/><ellipse cx="23" cy="44" rx="2.4" ry="3.6"/><ellipse cx="73" cy="50" rx="2.5" ry="3.8"/><ellipse cx="28" cy="62" rx="3.6" ry="2.4" transform="rotate(35 28 62)"/><ellipse cx="66" cy="65" rx="3.8" ry="2.4" transform="rotate(-30 66 65)"/><ellipse cx="58" cy="17.5" rx="1.6" ry="1.2"/><ellipse cx="39" cy="24" rx="1.6" ry="1.2"/></g>
    ${eye(37, 43, 7, 1.6)}${eye(59, 43, 7, 1.6)}
    <g fill="none" stroke="#2b1637" stroke-width="2.6"><circle cx="37" cy="43" r="9.4"/><circle cx="59" cy="43" r="9.4"/><path d="M46.4 42q1.6-1.6 3.2 0"/></g>
    <path d="M26 30l17 5M70 30l-17 5" stroke="#5d1420" stroke-width="4" stroke-linecap="round"/>
    <path d="M32 58q14 14 33-2-3 16-17 16-12 0-16-14z" fill="#5d1420"/><path d="M34.5 60q13 9 28-1l-1.5 4q-13 7-25 1z" fill="#fff"/>
    <g class="wag"><path d="M72 100q-3-16 2-24l16 1q4 10 1 23z" fill="#1d9a8f"/><rect x="72" y="60" width="20" height="20" rx="8" fill="#d2596a"/><rect x="77" y="36" width="8.6" height="32" rx="4.3" fill="#d2596a"/><rect x="78.6" y="37.6" width="5.4" height="6.4" rx="2.7" fill="#f3b3ab"/><path d="M74 68h15M74 73h14" stroke="#a83448" stroke-width="1.6" stroke-linecap="round"/><path d="M70 66q6-3 11 2" stroke="#a83448" stroke-width="5" stroke-linecap="round" fill="none"/></g>`;
  const salami = `<svg viewBox="0 0 100 100" role="img" aria-label="Josh Salami, wagging a finger">
    <rect width="100" height="100" fill="#f6b8a8"/>
    ${salamiBust}</svg>`;

  // MODEL SHEET: Unc Al (he) is a distinguished elder: tan skin (#d29a68, shade #b97f4e), black hair, eyebrows and full neat black beard (#2a2431, shade #18141d, soft highlights #453c51, moustache #3d3547), purple hat with a gold band and red feather, round gold glasses, brown tweed with a red tie. No grey hair anywhere. Every pose must match.
  const alBust = `<path d="M10 100q2-23 27-26h26q25 3 27 26z" fill="#6b4a35"/><path d="M10 100q2-23 27-26l5 26zM90 100q-2-23-27-26l-5 26z" fill="#59392a"/><path d="M37 74l13 26 13-26z" fill="#fffaf0"/><path d="M46.500 80h7l2.500 20h-12z" fill="#c43a4b"/><path d="M45 78l5 3.500 5-3.500v7l-5-2.500-5 2.500z" fill="#a92f41"/>
    <path d="M37 74l-6 9 9 4-3 13M63 74l6 9-9 4 3 13" fill="#7d583f"/><path d="M70 91l8-2 2 8h-9z" fill="#ffce1f"/>
    <path d="M42 64h16v12q-8 7-16 0z" fill="#a96f42"/>
    <ellipse cx="27.500" cy="48" rx="4.500" ry="6.500" fill="#b97f4e"/><ellipse cx="72.500" cy="48" rx="4.500" ry="6.500" fill="#a96f42"/>
    <path d="M29 42q0-18 21-18t21 18v10q0 20-21 22-21-2-21-22z" fill="#d29a68"/><path d="M62 27q9 5 9 15v10q0 18-17 21.500 11-8 11-24 0-14-3-22.500z" fill="#b97f4e"/>
    <path d="M28 36q2-5 5-6v17q-4 1-5 6zM72 36q-2-5-5-6v17q4 1 5 6z" fill="#26202c"/>
    <path d="M28 50q4 1 6 7 6-3.500 16-3.500T66 57q2-6 6-7 3 17-6 27-7 8.500-16 8.500T34 77q-9-10-6-27z" fill="#2a2431"/><path d="M72 50q3 17-6 27-7 8.500-16 8.500 14-7 16-28.500 2-6 6-7z" fill="#18141d"/>
    <path d="M35 65q2 9 6 14M43 72q1 7 4 11M57 72q-1 7-3 11M64 66q-1 8-5 13" stroke="#453c51" stroke-width="1.500" fill="none" stroke-linecap="round"/>
    <path d="M41 63.500q9-4.500 18 0-2 7-9 7t-9-7z" fill="#5d2a22"/><path d="M43.500 63.300q6.500-2.800 13 0l-1 2.200h-11z" fill="#fff"/>
    <path d="M50 58q-6-4.500-11 .5-3 3-6 1.500 2 5 8 4 6-1.500 9-4 3 2.500 9 4 6 1 8-4-3 1.500-6-1.500-5-5-11-.5z" fill="#3d3547"/>
    <path d="M46 52q4-10 4-10t4 10q-1 4-4 4t-4-4z" fill="#b97f4e"/>
    ${eye(41, 45, 4.8, .4)}${eye(59, 45, 4.8, -.4)}
    <path d="M34.500 38.500q5.500-4 12-.5M53.500 38q6.500-3.500 12 .5" stroke="#1b1621" stroke-width="3.400" fill="none" stroke-linecap="round"/>
    <g fill="none" stroke="#ffce1f" stroke-width="2"><circle cx="41" cy="45.500" r="7.600"/><circle cx="59" cy="45.500" r="7.600"/><path d="M48.600 44.500q1.400-1.400 2.800 0M33.400 44.500l-4.400-1M66.600 44.500l4.400-1"/></g>
    <path d="M18 32q32-11 64 0-5 5-32 3.500T18 32z" fill="#3b2a4a"/><path d="M29 30q-1-20 10-21 11 4 22 0 11 1 10 21-21-7-42 0z" fill="#54406a"/><path d="M29 30l.3-6q20.700-6.500 41.400 0l.3 6q-21-7-42 0z" fill="#ffce1f"/><path d="M66 24q7-8 5-15 5 7 0 15z" fill="#e8382f"/>
    <g><rect x="74" y="68" width="17" height="29" rx="4" fill="#2b1637"/><rect x="77" y="56" width="3.400" height="14" rx="1.700" fill="#2b1637"/><rect x="77.400" y="72" width="10.400" height="8" rx="1.600" fill="#7cc6ee"/><path d="M73 87q8-4 19 0v8q-10 4-19 0z" fill="#d29a68"/><path d="M74 91h17" stroke="#b97f4e" stroke-width="1.500"/></g>`;
  const al = `<svg viewBox="0 0 100 100" role="img" aria-label="Unc Al, a distinguished elder with a neat black beard, holding a radio">
    <rect width="100" height="100" fill="#1f7a78"/><path d="M0 0h12v100H0zM25 0h12v100H25zM50 0h12v100H50zM75 0h12v100H75z" fill="#27888a"/>
    ${alBust}</svg>`;

  // A toddler, feet at (x, y)
  const kid = (x, y, skin, hair, shirt, style, cls) => `<g transform="translate(${x} ${y})"><g class="bob ${cls}">
    <path d="M-10 0q-1-17 10-17t10 17z" fill="${shirt}"/><path d="M-9-10q-8-6-7-13M9-10q8-6 7-13" stroke="${skin}" stroke-width="5" stroke-linecap="round" fill="none"/>
    <circle cy="-27" r="13" fill="${skin}"/>${style === 0 ? `<path d="M-13-29q1-13 13-13t13 13q-7-6-13-5-7-1-13 5z" fill="${hair}"/>` : style === 1 ? `<path d="M-13-30q2-11 13-11t13 11q-8-5-26 0z" fill="${hair}"/><circle cx="-12" cy="-40" r="5.4" fill="${hair}"/><circle cx="12" cy="-40" r="5.4" fill="${hair}"/>` : `<path d="M-2-39q-3-8 3-10-1 5 5 4-4 2-3 6z" fill="${hair}"/>`}
    ${eye(-5, -28, 3.8)}${eye(5, -28, 3.8)}<path d="M-5.5-21q5.500 7 11 0z" fill="#7c2430"/><path d="M-2.600-20.900h2.400v2h-2.400z" fill="#fff"/><circle cx="-9" cy="-22" r="2.200" fill="#f28a7a" opacity=".6"/><circle cx="9" cy="-22" r="2.200" fill="#f28a7a" opacity=".6"/></g></g>`;

  // Marr, a toddler in a T. rex onesie: boxy hood, jaws with the face inside, tiny two-claw arms, name sticker
  const marr = `<svg viewBox="0 0 260 260" aria-hidden="true">
    <g class="tail"><path d="M150 176q40 4 62-14 22-20 44-60 4 66-28 104-30 32-84 26z" fill="#2f9440"/><path d="M152 206q46 8 72-24 20-26 32-80 4 66-28 104-30 32-84 26z" fill="#1f7031"/><path d="M196 172q8 10 6 24M218 154q9 10 8 24M236 132q8 8 8 20" stroke="#1f7031" stroke-width="7" stroke-linecap="round" fill="none"/></g>
    <path d="M58 250q-6-46 22-52 34 4 30 52zM136 250q-4-48 30-52 28 6 22 52z" fill="#2f9440"/><path d="M166 198q28 6 22 52h-18q8-30-4-52z" fill="#1f7031"/>
    <path d="M52 250q-2-14 14-14h38q8 2 8 14zM134 250q0-12 8-14h38q16 0 14 14z" fill="#2f9440"/><path d="M52 254l9-15 9 15zM72 254l9-15 9 15zM92 254l9-15 9 15zM136 254l9-15 9 15zM156 254l9-15 9 15zM176 254l9-15 9 15z" fill="#fff3dc"/>
    <path d="M72 234q-10-60 50-64 62 4 52 64-50 14-102 0z" fill="#3aa94e"/><path d="M148 174q34 14 26 60-12 4-26 6 16-34 0-66z" fill="#2f9440"/><path d="M92 238q-8-50 30-54 40 4 32 54-32 6-62 0z" fill="#ffe08a"/>
    <g class="arm"><path d="M82 184q-22-2-25 15" stroke="#1f7031" stroke-width="17" stroke-linecap="round" fill="none"/><path d="M82 184q-22-2-25 15" stroke="#5fd077" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M50 201l-4 14 11-7zM59 204l4 13 6-12z" fill="#fff3dc"/></g>
    <g class="arm b"><path d="M164 184q22-2 25 15" stroke="#1f7031" stroke-width="17" stroke-linecap="round" fill="none"/><path d="M164 184q22-2 25 15" stroke="#5fd077" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M196 201l4 14-11-7zM187 204l-4 13-6-12z" fill="#fff3dc"/></g>
    <g transform="rotate(-6 123 214)"><rect x="97" y="199" width="52" height="33" rx="5" fill="#e8382f"/><path d="M97 209h52v18q0 5-5 5h-42q-5 0-5-5z" fill="#fff"/><text x="123" y="227" font-family="Grandstander,cursive" font-weight="900" font-size="18" text-anchor="middle" fill="#2b1637">Marr</text><path d="M107 204.500h32" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-dasharray="7 4"/></g>
    <g class="head">
      <path d="M30 128q-8-34 4-60l178 0q12 26 4 60-6 48-60 54H92q-54-6-62-54z" fill="#2f9440"/><path d="M44 118h158q0 52-46 56H92q-48-4-48-56z" fill="#5d1420"/>
      <path d="M62 118q0-40 61-40t61 40q-2 42-61 46-59-4-61-46z" fill="#f6cba6"/><path d="M160 88q24 8 24 30-2 42-61 46 44-12 44-46 0-18-7-30z" fill="#e8ad80"/>
      <circle cx="103" cy="118" r="12" fill="#fff"/><circle cx="144" cy="118" r="12" fill="#fff"/><circle cx="105" cy="119" r="6.600" fill="#2b1637"/><circle cx="142" cy="119" r="6.600" fill="#2b1637"/><circle cx="107.500" cy="116" r="2.200" fill="#fff"/><circle cx="144.500" cy="116" r="2.200" fill="#fff"/>
      <path d="M90 103l20 6M157 103l-20 6" stroke="#8f5a28" stroke-width="5" stroke-linecap="round"/><circle cx="84" cy="134" r="7.500" fill="#ec7a6a" opacity=".6"/><circle cx="163" cy="134" r="7.500" fill="#ec7a6a" opacity=".6"/><path d="M119 126q4.500 4 9 0" stroke="#d98f63" stroke-width="3" stroke-linecap="round" fill="none"/>
      <path d="M101 136q22 8 45 0 0 24-22 25-23-1-23-25z" fill="#7c2430"/><path d="M113 139.300q5 1 9.500 1.200v7H113zM125 140.500q5-.2 9.500-1.200v8.200H125z" fill="#fff"/><path d="M111 155q13-8 26 0-5 6-13 6t-13-6z" fill="#e8786a"/>
      <path d="M38 142q8 44 54 46h62q48-2 56-46-10 22-30 26-56 8-114 0-20-4-28-26z" fill="#3aa94e"/><path d="M180 168q20-4 30-26-8 44-56 46h-16q30-4 42-20z" fill="#2f9440"/><path d="M52 160l3-19 13 23zM74 166l5-17 10 18zM160 167l8-18 7 17zM180 164l12-22 3 18z" fill="#fff"/>
      <path d="M22 84q-6-46 34-56 66-20 134 0 40 10 34 56-2 18-20 18-80-16-162 0-18 0-20-18z" fill="#4bbf62"/><path d="M190 28q40 10 34 56-2 18-20 18-14-3-28-5 26-30 0-73 7 2 14 4z" fill="#3aa94e"/>
      <path d="M36 97l8 26 13-29zM60 93l8 24 12-27zM84 90l7 17 10-18zM146 89l9 18 8-17zM167 91l11 26 9-24zM190 94l12 29 8-26z" fill="#fff"/>
      <path d="M76 24l8-20 12 17zM104 19l12-19 11 19zM136 19l15-16 8 19z" fill="#ff8a1f"/><path d="M40 40q10 8 9 20M206 40q-10 8-9 20" stroke="#2f9440" stroke-width="7" stroke-linecap="round" fill="none"/>
      <ellipse cx="98" cy="74" rx="6" ry="4" fill="#1f5f2c"/><ellipse cx="149" cy="74" rx="6" ry="4" fill="#1f5f2c"/>
      <circle cx="74" cy="48" r="12" fill="#ffce1f"/><circle cx="172" cy="48" r="12" fill="#ffce1f"/><circle cx="76" cy="50" r="5" fill="#2b1637"/><circle cx="170" cy="50" r="5" fill="#2b1637"/><path d="M54 33q18-3 36 11M192 33q-18-3-36 11" stroke="#2f9440" stroke-width="10" stroke-linecap="round" fill="none"/>
    </g></svg>`;

  const cam = `<svg viewBox="0 0 220 118" role="img" aria-label="Door camera: toddlers pushing on the control room door">
    <rect width="220" height="118" fill="#f7dc9b"/><rect y="62" width="220" height="38" fill="#7cc6ee"/><rect y="60" width="220" height="4" fill="#fff"/><rect y="98" width="220" height="20" fill="#b9774a"/>
    <rect x="66" y="8" width="98" height="92" fill="#8f5a35"/><rect x="72" y="14" width="86" height="86" fill="#3b2148"/><path d="M72 100l18-16h50l18 16z" fill="#5c3a6b"/>
    <g id="kids">${kid(146, 100, '#f2b284', '#e07b2a', '#e8382f', 1, '')}${kid(125, 98, '#a9694a', '#2b1637', '#ffce1f', 0, 'b')}${kid(103, 99, '#f6cba6', '#b9822c', '#37a84a', 2, 'c')}${kid(86, 100, '#7d4a30', '#2b1637', '#ff7eb0', 1, 'b')}</g>
    <g id="leaf"><rect x="72" y="14" width="86" height="86" fill="#e8543c"/><rect x="150" y="14" width="8" height="86" fill="#c23c27"/><rect x="82" y="60" width="62" height="30" rx="4" fill="#d2432d"/><circle cx="113" cy="37" r="15" fill="#c23c27"/><circle cx="113" cy="37" r="11.500" fill="#cdeefb"/><g class="bob"><circle cx="113" cy="44" r="9" fill="#f2b284"/><circle cx="109" cy="41" r="2.200" fill="#2b1637"/><circle cx="117" cy="41" r="2.200" fill="#2b1637"/></g><circle cx="148" cy="62" r="4" fill="#ffce1f"/></g>
    <g id="alpush"><path d="M20 113q-2-31 13-43l21 5q4 21-7 38z" fill="#6b4a35"/><path d="M42 80l32-8" stroke="#6b4a35" stroke-width="9" stroke-linecap="round"/><circle cx="76" cy="71" r="5.500" fill="#d29a68"/><circle cx="41" cy="56" r="13.500" fill="#d29a68"/><path d="M31 47q-3 9 0 14 5 0 7-3 2 5 16 3.500 3 8-4 13-10 5-17-4-6-9-6-17z" fill="#2a2431"/><path d="M43 60.500q5-2.500 11 .5" stroke="#3d3547" stroke-width="3.400" stroke-linecap="round" fill="none"/><path d="M46 64.500q3-1.500 6 0" stroke="#5d2a22" stroke-width="2.200" fill="none"/><circle cx="48" cy="54" r="4.200" fill="#fff" stroke="#ffce1f" stroke-width="1.800"/><circle cx="49.500" cy="54.300" r="1.500" fill="#2b1637"/><path d="M22 47q18-8 40 1-4 3-20 1t-20-2z" fill="#3b2a4a"/><path d="M27 46q-1-15 8-15 7 3 13-.5 8 2 8 16-15-4-29-.5z" fill="#54406a"/><path d="M27 46l.2-4.500q14-3.500 28.600.5l.2 4q-15-3.500-29 0z" fill="#ffce1f"/><path d="M18 113l-6 5M44 113l5 5" stroke="#2b1637" stroke-width="7" stroke-linecap="round"/></g></svg>`;

  // Epilogue: Salami in the sandbox, found by a toddler with a juice box
  const caught = `<svg viewBox="0 0 200 200" role="img" aria-label="Josh Salami buried in the sandbox, sprayed with juice by a toddler in a tutu">
    <rect width="200" height="200" fill="#7cc6ee"/><circle cx="164" cy="34" r="19" fill="#ffce1f"/><path d="M0 118q50-20 100-8t100-10v100H0z" fill="#6cbf5a"/><path d="M8 148h184v52H8z" fill="#b9774a"/><path d="M16 146q46-16 92-6t76-4v64H16z" fill="#f0cb85"/>
    <circle cx="66" cy="128" r="31" fill="#8a2433"/><circle cx="66" cy="128" r="28" fill="#d2596a"/><g fill="#f8dcd3"><ellipse cx="48" cy="114" rx="4" ry="2.600"/><ellipse cx="68" cy="106" rx="4" ry="2.400"/><ellipse cx="85" cy="118" rx="2.600" ry="4"/></g>
    ${eye(56, 124, 7, 2)}${eye(78, 124, 7, 2)}<g fill="none" stroke="#2b1637" stroke-width="2.600"><circle cx="56" cy="124" r="9.400"/><circle cx="78" cy="124" r="9.400"/></g><circle cx="67" cy="142" r="5.500" fill="#5d1420"/>
    <path d="M16 158q48-14 104 0v42H16z" fill="#e3b768"/><path d="M92 112q18-20 42-12" stroke="#7b46c9" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="1 11"/>
    <g transform="translate(156 160) scale(1.500)"><path d="M-21-6q21-16 42 0-5 5-10 1-5 6-11 1-6 5-11-1-5 4-10-1z" fill="#ff7eb0"/>${kid(0, 0, '#a9694a', '#2b1637', '#ffce1f', 1, '')}<rect x="-24" y="-34" width="10" height="14" rx="1.500" fill="#7b46c9"/><path d="M-19-34v-6h-4" stroke="#fff" stroke-width="2" fill="none"/></g>
    <path d="M22 176h26v-14l-13-9-13 9z" fill="#e8382f" opacity="0"/></svg>`;

  const sticky = `<svg viewBox="0 0 200 200" role="img" aria-label="Toddlers in the control room"><rect width="200" height="200" fill="#ffce1f"/><rect y="150" width="200" height="50" fill="#e09c00"/>
    <g transform="translate(44 176) scale(1.700)">${kid(0, 0, '#f2b284', '#e07b2a', '#e8382f', 1, '')}</g><g transform="translate(150 172) scale(1.700)">${kid(0, 0, '#7d4a30', '#2b1637', '#ff7eb0', 1, 'b')}</g><g transform="translate(98 190) scale(2.100)">${kid(0, 0, '#a9694a', '#2b1637', '#2386e0', 0, 'c')}</g></svg>`;

  return { busts: { me: meBust, salami: salamiBust, al: alBust }, kid, eye, me, salami, al, cam, marr, caught, sticky, names: { me: 'Billybob Sandyturds', salami: 'Josh Salami', al: 'Unc Al' } };
})();
