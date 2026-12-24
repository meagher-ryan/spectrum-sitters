// All the words and data in the game live here. No logic.
// A file is {n: name, kb: size, m: last changed, o: owner, t: text, act: what opening it does, g: [column, row] on the 3x3 grid}

window.STORY = (() => {
  const OLD = 'Jun 11, 1993';
  const NOW = 'today, 2:58 PM';

  const dirs = [
    {
      id: 'snacks', path: '/snacks', hue: 'red', sys: true, name: 'Snack vault', at: [-32, 0],
      goal: 'One file is hogging all the room. Find it and throw it away.',
      enter: ['al', 'The snack vault says it\'s full. It\'s a list of crackers, Billybob. In forty years, I have never seen a list get full.'],
      hints: ['The taller the block, the bigger the file. One of these is way too tall for what it says it is.', 'No raisin needs 48 gigabytes. Open one_raisin.txt and throw it away.'],
      fixed: ['al', 'Snacks are back! I may shed a single dignified tear.'],
      files: [
        { n: 'crackers.inv', kb: 14, m: OLD, o: 'uncal', t: 'Fish-shaped crackers in stock: 4,112\nCrackers still shaped like a fish: 3' },
        { n: 'picky_list.txt', kb: 27, m: OLD, o: 'uncal', t: 'Mon: only eats beige\nTue: only eats circles\nWed: eats anything, if it was on the floor first' },
        { n: 'apples.inv', kb: 9, m: OLD, o: 'uncal', t: 'Status: brown.\nSliced: nine seconds ago.' },
        { n: 'cheese.cfg', kb: 31, m: OLD, o: 'uncal', t: 'string = true\npeel = true\nbite_straight_through = false   # we are not animals' },
        { n: 'juice.inv', kb: 22, m: OLD, o: 'uncal', t: 'Apple: 40 boxes\nGrape: 38 boxes\nMystery: 1 box\n\nDo not open the mystery box.' },
        { n: 'crumbs.log', kb: 120, m: OLD, o: 'uncal', t: '09:14 crumbs\n09:15 crumbs\n09:16 crumbs\n09:17 a whole waffle, under the rug\n09:18 crumbs' },
        { n: 'sippy_cups.inv', kb: 18, m: OLD, o: 'uncal', t: 'Cups: 30\nLids: 30\nLids that fit those cups: 4' },
        { n: 'one_raisin.txt', kb: 48000000, m: NOW, o: 'jsalami', virus: true, t: 'raisin raisin raisin raisin raisin raisin raisin raisin raisin raisin raisin raisin raisin raisin raisin raisin raisin raisin raisin raisin\n\n(continues for 48 gigabytes)' },
        { n: 'vault.sh', kb: 40, m: OLD, o: 'uncal', t: '#!/bin/sh\n# Opens the snack vault.\n# ERROR: No space left on device.\n# Something in this folder is enormous.', ok: '#!/bin/sh\n# Opens the snack vault.\n# Status: open. Crackers for everyone.', run: 'vault.sh: No space left on device. Something in here is enormous.' },
      ],
    },
    {
      id: 'naptime', path: '/naptime', hue: 'orange', sys: true, name: 'Nap lights', at: [0, 0],
      goal: 'Turn off every light. Each press also flips the lights on all four sides.',
      tgoal: 'Turn off all the night-lights. "run moon.lamp" presses one, which also flips the lights to the left, right, above and below it:',
      thints: ['Pressing the same light twice cancels out, and the order doesn\'t matter.', 'Run each of these once:'],
      enter: ['al', 'Every light in the nap room is flickering. Nobody has napped. I haven\'t napped, and I\'m very good at it.'],
      hints: ['Pressing the same light twice cancels out, and the order doesn\'t matter.', 'Press each light that has a star on it once, and they\'ll all go off.'],
      fixed: ['al', 'Lights out. I can hear snoring. Oh, that\'s beautiful.'],
      files: ['moon', 'star', 'duck', 'boat', 'bear', 'frog', 'snail', 'owl', 'sock'].map((n, i) => (
        { n: n + '.lamp', kb: 12, m: NOW, o: 'jsalami', act: 'lamp', i, t: 'A night-light. Open it to press the switch.', ok: 'A night-light. Off. Shhh.' })),
    },
    {
      id: 'phones', path: '/phones', hue: 'yellow', sys: true, name: 'Phones', at: [32, 0],
      goal: 'switchboard.sh needs a password. Three other folders have clues.',
      tgoal: 'Salami put a password on the switchboard. Type "run switchboard.sh PASSWORD" to unlock it. Look for clues in /staff/salami, /staff/sandyturds and /lost_and_found.',
      enter: ['al', 'I can\'t call a single parent. The phone laughed at me. I\'m wearing a tie, and it laughed at me.'],
      hints: ['There are three clues: one in Salami\'s folder, one in yours and one in the lost and found.', 'Read diary.txt in Salami\'s folder, tickets.txt in yours, and sticky_note.txt in the lost and found. Or type "grep password" in the terminal, which finds all three.' /* console */, 'It\'s a lunch meat that starts with "{L}" and has {N} letters.'],
      fixed: ['al', 'We have a dial tone! And eleven voicemails from the same grandma.'],
      files: [
        { n: 'voicemail_1.txt', kb: 16, m: OLD, o: 'uncal', t: '"Hi, it\'s Grandma. Is this the fax?"' },
        { n: 'voicemail_2.txt', kb: 16, m: OLD, o: 'uncal', t: '"Hi, it\'s Grandma. I found the fax."' },
        { n: 'speed_dial.cfg', kb: 21, m: OLD, o: 'uncal', t: '1 = fire department\n2 = pizza\n3 = fire department (about the pizza)' },
        { n: 'parents.txt', kb: 34, m: OLD, o: 'uncal', t: 'Will pick up on time: 2\nWill pick up "in five": 26\nThought it was the other one\'s turn: 4' },
        { n: 'switchboard.sh', kb: 60, m: NOW, o: 'jsalami', act: 'password', t: 'Locked by jsalami.', ok: 'Unlocked. Dial tone and everything.' },
        { n: 'hold_music.mid', kb: 45, m: OLD, o: 'uncal', act: 'music', t: 'This song has been on hold since 1993. Now it\'s stuck in your head.' },
        { n: 'pager.log', kb: 19, m: OLD, o: 'uncal', t: '10:02 SENT: Your child is fine.\n10:03 SENT: Your child is fine, but we have a question about glue.' },
        { n: 'wrong_nums.txt', kb: 24, m: OLD, o: 'uncal', t: 'Calls meant for Spectrum Sitters: 12\nCalls asking us to fix the cable: 340' },
      ],
    },
    {
      id: 'playground', path: '/playground', hue: 'green', sys: true, name: 'Playground gate', at: [-32, -36],
      goal: 'Click salami.exe five times to shut it down.',
      tgoal: 'salami.exe is jumping around in here. Type "kill salami.exe" five times to shut it down.',
      thints: ['Type "kill salami.exe" five times.'],
      enter: ['me', 'There\'s a sausage in my sandbox environment. It has a FACE.'],
      hints: ['Click the sausage itself, or the block it is standing on.', 'It hops away every time you hit it. Wait for it to land, then click it again.'],
      fixed: ['me', 'Marr is in, the gate is shut and the fence is back up. He\'s furious.'],
      // out: the sausage is gone, but Marr still has to be caught (pen.js)
      outGoal: 'Marr is still loose. Click gate.lock to go and get him.',
      outTgoal: 'salami.exe is gone, but Marr is still on the loose. Type "toss snacks" to lead him back to his pen.',
      outHints: ['The sausage is gone. Open gate.lock when you\'re ready to catch Marr.'], outThints: ['Type "toss snacks" until Marr is back in his pen, then "flip red", and keep going in rainbow order.'],
      files: [
        { n: 'slide.cfg', kb: 20, m: OLD, o: 'uncal', t: 'direction = down\nactual_direction = up, somehow, always' },
        { n: 'swings.cfg', kb: 44, m: OLD, o: 'uncal', t: 'higher = true\nhigher = true\nhigher = true' },
        { n: 'seesaw.cfg', kb: 12, m: OLD, o: 'uncal', t: 'balance = ERROR\nreason = one of them brought rocks' },
        { n: 'sandbox.cfg', kb: 300, m: OLD, o: 'bsandyturds', t: 'grain = medium\nmoisture = perfect\nraked_by = Billybob Sandyturds\nstatus = the only thing in this building that works' },
        { n: 'gate.lock', kb: 9, m: NOW, o: 'jsalami', t: 'held by process: salami.exe\n\nMarr containment fence: DOWN\nMarr: T. rex (until dinner)', ok: 'held by: nobody\n\nMarr containment fence: UP\nMarr: still a T. rex, but on the correct side' },
        { n: 'sticks.inv', kb: 80, m: OLD, o: 'uncal', t: 'Good sticks: 6\nGreat sticks: 2\nThe Stick: 1 (do not lose The Stick)' },
        { n: 'mud.cfg', kb: 26, m: OLD, o: 'uncal', t: 'enabled = false\nenabled = false\nenabled = true   # who keeps doing this' },
        { n: 'recess.sh', kb: 16, m: OLD, o: 'uncal', t: '#!/bin/sh\nopen gate\nwait 20m\ncount children\ncount again', run: 'recess.sh: not until nap time is over.' },
        { n: 'bugs.txt', kb: 33, m: OLD, o: 'uncal', t: 'Known bugs: 14\nNamed bugs: 14\nBugs with a birthday party planned: 1 (Kevin, Thursday)' },
      ],
    },
    {
      id: 'bubbles', path: '/bubbles', hue: 'blue', sys: true, name: 'Bubble machine', at: [32, -36],
      goal: 'Open bubble_machine.sh to hear a tune, then play it back. Three rounds.',
      tgoal: 'Type "run bubble_machine.sh" to hear a tune, then run the .wav files in the same order. There are three rounds.',
      thints: ['Start with "run bubble_machine.sh". It writes the tune out for you.', 'Then run each sound in that order, such as "run pop.wav". Each round adds one note.'],
      enter: ['al', 'The bubble machine is stuck on "maximum". There are bubbles in my beard, Billybob. In the BEARD.'],
      hints: ['Open the middle block first. It plays a tune on the four corner blocks.', 'Each round adds one more note. Open the middle block again if you need another listen.'],
      fixed: ['al', 'The bubbles are back down to "whimsical". The beard will recover.'],
      files: [
        { n: 'pop.wav', kb: 30, m: OLD, o: 'uncal', act: 'pad', i: 0, g: [0, 0], tint: '#ff7eb0', t: 'pop' },
        { n: 'blub.wav', kb: 30, m: OLD, o: 'uncal', act: 'pad', i: 1, g: [2, 0], tint: '#ffe08a', t: 'blub' },
        { n: 'bubble_machine.sh', kb: 260, m: NOW, o: 'jsalami', act: 'machine', g: [1, 1], t: 'Plays the tune.' },
        { n: 'bloop.wav', kb: 30, m: OLD, o: 'uncal', act: 'pad', i: 2, g: [0, 2], tint: '#8df0d2', t: 'bloop' },
        { n: 'fizz.wav', kb: 30, m: OLD, o: 'uncal', act: 'pad', i: 3, g: [2, 2], tint: '#ffffff', t: 'fizz' },
      ],
    },
    {
      id: 'sandyturds', path: '/staff/sandyturds', hue: 'sand', name: 'Your folder', at: [0, -36],
      goal: 'Property of Billybob Sandyturds, founder and sandbox attendant.',
      enter: ['me', 'Home sweet home directory. This is where the vision lives.'],
      hints: ['There\'s something about the phone password in tickets.txt.'],
      files: [
        { n: 'resume.txt', kb: 11, m: OLD, o: 'bsandyturds', t: 'BILLYBOB SANDYTURDS\nFounder. Visionary. Sandbox attendant.\n\nExperience: 11 years in sandbox environments\nSkills: raking at scale, sifting, finding what they buried\nComputers: have seen one' },
        { n: 'tickets.txt', kb: 38, m: NOW, o: 'bsandyturds', clue: 1, t: 'IT TICKET #1\n"May I please have the phone password?"\n\nReply from J. Salami:\n"No. It starts with {L}, and that\'s all you\'re getting."' },
        { n: 'sandlog.txt', kb: 64, m: OLD, o: 'bsandyturds', t: 'Found today:\n- 3 spoons\n- 1 remote control\n- a very calm toad (it was in my beard)\n- somebody\'s car keys (returned, sandy)\n\nSmashed today:\n- Josh\'s snacks (on purpose)' },
        { n: 'family_name.txt', kb: 15, m: OLD, o: 'bsandyturds', t: 'Q: Is it pronounced "Sandy-turds"?\nA: Yes.\nQ: Is there another way to pronounce it?\nA: We have looked into it. No.' },
        { n: 'promotion.txt', kb: 13, m: NOW, o: 'uncal', t: 'Billybob,\n\nYour resume says you have eleven years in sandbox environments. Impressive! You are now Head of IT.\n\nYour uncle in spirit,\nUnc Al' },
        { n: 'castle_v9.dwg', kb: 190, m: OLD, o: 'bsandyturds', t: 'Moat: yes. Investors love a moat.\nSecond moat: yes.\nStatus: acquired (stepped on).' },
      ],
    },
    {
      id: 'salami', path: '/staff/salami', hue: 'salami', name: 'Salami\'s folder', at: [32, -72],
      goal: 'Josh Salami\'s own folder. Go ahead and snoop.',
      enter: ['me', 'It smells like a deli in here. How does a folder smell?'],
      hints: ['There\'s something about the phone password in diary.txt.'],
      files: [
        { n: 'diary.txt', kb: 48, m: NOW, o: 'jsalami', clue: 0, t: 'Dear diary,\nThey\'ll all guess that my password is "salami". Fools! It\'s a DIFFERENT lunch meat.\n{T}\n\nBillybob looked me in the eye and smashed my snacks. On PURPOSE. So now nobody gets phones.' },
        { n: 'evil_plan.txt', kb: 57, m: NOW, o: 'jsalami', t: '1. Avenge the snacks\n2. Break everything at nap time\n3. Hide the keys to the daycare\'s crypto wallets in a hollow tub of diaper cream\n4. Sell them to Tiny Geniuses, across the street\n5. Learn which way the parking lot is' },
        { n: 'complaint.txt', kb: 29, m: OLD, o: 'jsalami', t: 'I run this ENTIRE daycare with six thousand lines of code, and I get paid in graham crackers.\n\nThey\'re not even the cinnamon ones.' },
        { n: 'code_review.txt', kb: 8, m: OLD, o: 'jsalami', t: 'Reviewed by: Josh Salami\nApproved by: Josh Salami\nComments: "Wow. Great work, Josh Salami."' },
        { n: 'wht_bunny.obj', kb: 90, m: NOW, o: 'jsalami', t: 'on naptime:\n  drain(all_the_colors)\n  lock(everything, except the doors)\n  laugh()' },
        { n: 'lunch.jpg', kb: 410, m: NOW, o: 'jsalami', t: '[ A photo of a tower of snacks, seven layers tall, with a little flag on top. ]\n[ Under it, a photo of some crumbs. ]' },
      ],
    },
    {
      id: 'lost', path: '/lost_and_found', hue: 'teal', name: 'Lost and found', at: [-32, -72],
      goal: 'Nobody has ever claimed a single thing in here.',
      enter: ['me', 'So many single mittens. Nobody is solving mittens at scale.'],
      hints: ['There\'s something about the phone password in sticky_note.txt.'],
      files: [
        { n: 'left_shoe.obj', kb: 25, m: OLD, o: 'nobody', t: 'One light-up shoe. Left foot.\nIt has been lighting up since March.' },
        { n: 'mitten.obj', kb: 17, m: OLD, o: 'nobody', t: 'Mittens found: 31\nMittens that match: 0' },
        { n: 'tooth_maybe.png', kb: 70, m: OLD, o: 'nobody', t: '[ It\'s either a tooth or a mint. ]\n[ Nobody has volunteered to check. ]' },
        { n: 'sticky_note.txt', kb: 6, m: NOW, o: 'jsalami', clue: 2, t: 'NOTE TO SELF\nphone password = {N} letters.\nCount them on your fingers, Josh.\n\n(The note is stuck to a mitten.)' },
        { n: 'blankie.obj', kb: 140, m: OLD, o: 'nobody', t: 'PRIORITY ONE.\nIf anyone asks for Blankie, stop everything and run.' },
        { n: 'peas.txt', kb: 36, m: OLD, o: 'nobody', t: 'Peas found in pockets: 212\nPeas found in ears: 1\nTotal peas served: 90' },
      ],
    },
    {
      id: 'doors', path: '/doors', hue: 'violet', sys: true, name: 'Door locks', at: [0, -760],
      goal: 'You made it! Lock all three doors. Read the names carefully.',
      enter: ['me', 'Three scripts, and only one of them locks the doors. Move slow and break nothing, Billybob.'],
      hints: ['Lock. L, O, C, K.'],
      fixed: ['al', 'CLICK. Forty years in child care, and that\'s the best sound I\'ve ever heard.'],
      files: [
        { n: 'unlock_doors.sh', kb: 40, m: NOW, o: 'jsalami', act: 'unlock', g: [0, 1], t: 'Opens every door in the building.' },
        { n: 'lock_doors.sh', kb: 40, m: OLD, o: 'uncal', act: 'lock', g: [1, 1], t: 'Locks one door each time you run it.\nDoors: 3' },
        { n: 'lick_doors.sh', kb: 40, m: NOW, o: 'jsalami', act: 'lick', g: [2, 1], t: 'Why is this a script?' },
      ],
    },
  ];

  return {
    dirs,
    // Tapping the little Marr who runs around the map
    marr: {
      found: ['Marr! Back behind the fence, please. ...That was a no.', 'Found you, Marr! Aaand Marr\'s gone again.', 'Marr is very fast for someone who naps this much.', 'I offered Marr equity. Marr wants a banana.'],
      gift: 'Gotcha! Marr dropped a box of crackers. I\'m keeping it.',
      pen: 'Marr is back behind the fence, and Marr would like to speak to a manager.',
    },
    // Each system gives back one color of the rainbow and one instrument (part = its number in music.js)
    band: {
      snacks: { color: 'Red', part: 1, name: 'Bouncy bass', back: 'The bouncy bass is playing again.' },
      naptime: { color: 'Orange', part: 2, name: 'Toy drums', back: 'The toy drums joined in.' },
      phones: { color: 'Yellow', part: 3, name: 'Synth chords', back: 'The synth chords joined in.' },
      playground: { color: 'Green', part: 5, name: 'Lead synth', back: 'The lead synth joined in.' },
      bubbles: { color: 'Blue', part: 4, name: 'Sparkles', back: 'The sparkles joined in.' },
      doors: { color: 'Violet', name: 'Door locks' },
    },
    meats: [
      { words: ['bologna', 'baloney'], tease: 'Hint for me: nobody can spell it, but everybody thinks they can.' },
      { words: ['pastrami'], tease: 'Hint for me: it goes on rye, but it deserves better than rye.' },
      { words: ['liverwurst'], tease: 'Hint for me: nobody has ever traded for it at lunch. Not once.' },
      { words: ['pepperoni'], tease: 'Hint for me: it already has a job on pizza. This is its second job.' },
      { words: ['mortadella'], tease: 'Hint for me: it wears polka dots. Fancy, fancy polka dots.' },
      { words: ['prosciutto'], tease: 'Hint for me: sliced so thin you can read this through it.' },
      { words: ['capicola', 'capocollo', 'gabagool'], tease: 'Hint for me: my uncle says it differently, and a lot louder.' },
      { words: ['turkey'], tease: 'Hint for me: gobble gobble. Wait, that\'s too easy. Erase that.' },
    ],
    // Salami pops up after each repair
    gloats: {
      snacks: 'That was my BEST raisin!',
      naptime: 'I needed those lights to count my snacks! I have ZERO snacks!',
      phones: 'You read my DIARY? That was between me and the diary!',
      lucky: 'Lucky guess, beanie person.',
      playground: 'Stop fixing things! That\'s so rude!',
      bubbles: 'You copied my song! I\'m telling a lawyer! I\'m telling a MOM!',
      last: 'You\'ll never reach the doors. I put salami in the way. So much salami.',
    },
    yelps: ['Hey!', 'Ow! My casing!', 'I\'m telling Josh!', 'JOSH!', 'NOOO! That sausage was my INTERN!'],
    fly: ['Those snacks had SEVEN LAYERS, Sandyturds! They had a little FLAG!', 'You STILL owe me snacks!', 'I\'m almost out! Which way is the parking lot?'],
    ouch: ['Ow! Peppercorns!', 'Right in the deli!', 'Who stacks meat like this?', 'I smell like a sandwich now.', 'My beanie is full of mustard.'],
    tip: 'Toss the toddlers some crackers, Billybob. That\'ll buy us a moment.',
    pops: [
      ['al', 'My juice is rippling. Billybob, WHY is my juice rippling?'],
      ['me', 'Nobody move! Marr can only see you if you have snacks.'],
      ['al', 'Marr has been testing the fence for weak spots. With a spoon.'],
      ['al', 'Marr ate the field trip forms. We live here now.'],
    ],
    wrong: ['Nuh-uh-uh!', 'Nope! Nope! Nope!', 'Not even close to lunch!', 'You didn\'t say the magic word!'],
    door: [
      [80, 'They\'ve found the handle. Stay calm. I\'m calm. Are you calm?'],
      [60, 'One of them is standing on another one!'],
      [40, 'They\'re working in teams! That\'s not on the milestone chart, and I WROTE the milestone chart!'],
      [20, 'One of them has me by the beard! Billybob! THE BEARD!'],
    ],
    treats: ['Crackers away! They\'re eating them off the floor. That buys us a moment.', 'They fell for it again. They\'re clever, but they\'re hungry.', 'That was the last box. Type faster, Billybob!'],
    opening: ['The toddlers want in, and I\'m all that\'s holding this door. It keeps slipping.', 'Toss them some crackers, and they\'ll stop to eat. That buys us time.', 'If we run low, I can reach for more. The door slips a little while I do.', 'Try the terminal up top. While you type, the door slips half as fast.'],   // reach, and the last one is about the terminal (console)
    reachTip: 'Well, the last one I can reach with my hands.',   // reach
    spare: 'I found one more box under the rug. Don\'t ask me how old it is.',
    ranks: [
      [0, 'Chief Information Sandyturds'],
      [1, 'Senior Vice President of Sand'],
      [2, 'Acting Head of IT'],
      [3, 'Sticky, but employed'],
    ],
  };
})();
