// All the words that only exist in the terminal. No logic. console.js reads it, story.js holds the files that are also blocks on the map.
// A file is {p: path, kb: size, o: owner, now: changed today, t: text or a function of the game, al: what Unc Al says the first time}
// The game that t() gets: {S, door, crackers, time, n: how many of the five are fixed, slow: the door is falling slowly}
// Keep every text under about eight lines on a phone (41 letters each), and never name a lunch meat other than salami: one of them is the password.

window.CONSOLE_STORY = (() => {
  const MOTD = 'Welcome! 30 children, 2 adults, 1 T. rex.\nDays without an incident: -1';
  return {
    login: ['Spectrum Sitters UNIX, 1993.', 'Last login: Fri Jun 11 09:02 from sandbox', ...MOTD.split('\n'), 'Type "help" for a list of commands.'],

    dirs: ['/etc', '/var', '/var/log', '/tmp', '/dev'],
    files: [
      // ---- the cast and the rules
      { p: '/etc/passwd', kb: 1, o: 'root', t: 'root:0:nobody knows:/bin/wait\nuncal:1:Unc Al:/bin/juice\njsalami:2:Josh Salami:/bin/sulk\nbsandyturds:3:Head of IT:/bin/sand\nraptors:30:toddlers, probably:/bin/open\nmarr:65:T. rex until dinner:/bin/rawr\nblankie:911:PRIORITY ONE:/bin/run' },
      { p: '/etc/motd', kb: 1, o: 'uncal', t: MOTD },
      { p: '/etc/shells', kb: 1, o: 'bsandyturds', t: '# Every shell on this computer\n/bin/sh\n/bin/conch\n/bin/scallop\n/bin/snail   # occupied' },
      { p: '/etc/sudoers', kb: 1, o: 'root', t: '# Who gets to boss this computer around\nuncal    everything\njsalami  everything, sadly\nmarr     we were afraid to say no\n\n# bsandyturds asked nicely. Denied.\n# But anybody may order snacks, of course.' },
      { p: '/etc/house_rules', kb: 2, o: 'uncal', t: '1. No running. (Programs may run.)\n2. No biting.\n3. Rule 2 is about you, Marr.\n4. If you open it, close it.\n5. If you licked it, it\'s yours.\n6. Nobody else needs the front door. It\'s\n   mine. I licked it.' },
      { p: '/etc/hosts', kb: 1, o: 'jsalami', t: '10.0.0.1   door\n10.0.0.2   sandbox\n10.0.0.3   uncal\n10.0.0.65  marr\n10.0.0.77  tiny_geniuses  # future boss?\n?.?.?.?    parking_lot    # still looking' },

      // ---- what really happened this morning
      { p: '/var/log/sandbox.log', kb: 9, o: 'root', t: '09:31 castle_v9 finished. Two moats.\n09:33 bsandyturds runs off to tell everyone\n09:34 footstep. Size: tiny. Toes: three.\n09:34 castle_v9 is now a pancake\n09:36 jsalami walks up with a tiny flag\n09:37 bsandyturds returns, draws conclusions', al: 'Three toes? Billybob, count your suspects\' toes. Josh hasn\'t got three of anything.' },
      { p: '/var/log/snacks.log', kb: 12, o: 'root', t: '09:12 jsalami starts a tower of snacks\n09:38 layer 7 is up. So is the flag.\n09:40 bsandyturds walks in, beanie first\n09:41 crunch\n09:41 crunch, crunch, crunch\n09:42 bsandyturds says "on purpose" out loud\n09:43 uncal sighs. The sigh is attached.' },
      { p: '/var/log/naps.log', kb: 7, o: 'uncal', now: 1, t: g => `12:58 nap time\n12:59 one asleep. It's Unc Al.\n13:04 somebody needs water\n13:05 everybody needs water\n13:06 everybody needs to go\n${g.S.fixed.naptime ? `${g.time} lights out. 30 in bed. At least 17 of them are pillows.` : '14:58 every light comes on at once\n14:59 they\'re so awake. They\'re SO awake.'}` },
      { p: '/var/log/door.log', kb: 3, o: 'uncal', now: 1, t: g => `${g.time} strength: ${g.S.relaxed ? 'plenty' : g.door + '%'}\n${g.time} crackers: ${g.crackers}\n${g.time} pushing: ${g.S.relaxed ? '2, but politely' : g.door > 80 ? '3 raptors, 1 observer' : g.door > 55 ? '9 raptors, on each other\'s shoulders' : g.door > 25 ? '17 raptors and a tricycle' : 'all of them. ALL of them.'}\n${g.time} uncal: ${g.S.relaxed ? 'humming' : g.door > 80 ? 'calm' : g.door > 55 ? 'says he\'s calm' : g.door > 25 ? 'braced with one foot and a mop' : 'typing this with his nose'}${g.slow ? `\n${g.time} everybody shush, they're typing` : ''}` },
      { p: '/var/log/auth.log', kb: 4, o: 'root', t: '08:01 bsandyturds failed: typed "hello"\n08:02 bsandyturds failed: typed "HELLO"\n08:03 bsandyturds failed: showed it sand\n08:04 uncal logged bsandyturds in. Again.\n08:04 jsalami is still laughing' },

      // ---- hidden: ls -a
      { p: '/staff/sandyturds/.plan', kb: 1, o: 'bsandyturds', t: 'Mon: disrupt sand\nTue: scale sand\nWed: find out what "IT" stands for\nThu: get sand out of the IT' },
      { p: '/staff/sandyturds/.history', kb: 2, o: 'bsandyturds', t: 'hello\nhow do i computer\ncd sandbox\ncd SANDBOX PLEASE\nundo snacks\nhow to unsmash snacks\nhow to say sorry but like a ceo' },
      { p: '/staff/sandyturds/.pitch_deck', kb: 88, o: 'bsandyturds', t: 'Slide 1: Sand.\nSlide 2: But for business.\nSlide 3: A photo of my beanie.\nSlide 4: We need ten million dollars or one good rake.\nSlide 5: Questions? (Please, no.)' },
      { p: '/staff/salami/.wallet_keys', kb: 1, o: 'jsalami', now: 1, t: 'Ha! You thought I\'d keep the wallet keys in a file called .wallet_keys? What am I, a sandbox person?\n\nThey\'re in a tub of diaper cream, like a professional.' },
      { p: '/staff/salami/.snacks_tower', kb: 7, o: 'jsalami', t: '      |>      the flag. I sewed it.\n     [==]     7 the good cracker\n    [~~~~]    6 cheese\n    [====]    5 cracker\n   [oooooo]   4 grapes, halved. Safety!\n   [======]   3 cracker\n  [~~~~~~~~]  2 more cheese\n [==========] 1 a load-bearing waffle' },
      { p: '/staff/salami/.sorry_draft', kb: 3, o: 'jsalami', now: 1, t: 'Dear Billybob,\nSorry I broke the daycare.\nSorry I broke MOST of the daycare.\nI only came over to give your castle a flag, and you smashed my snacks!\nI made you a FLAG!\n\n(Not sent. Extremely not sent.)', al: 'Josh wrote a sorry note? Well, don\'t tell them I got something in my eye.' },
      { p: '/snacks/.als_stash', kb: 2, o: 'uncal', t: 'PROPERTY OF UNC AL. NOT SNACKS.\n1 oatmeal cookie, for emotional support\n1 crossword, stuck on 4 down\n1 kazoo, for emergencies\n\nBillybob, put the cookie back.', al: 'You found my stash. That cookie is counted, Billybob. I count it every night.' },
      { p: '/naptime/.under_the_beds', kb: 5, o: 'uncal', t: 'Bed 1: a sock\nBed 2: the other sock. They\'re so happy.\nBed 3: a monster. Sleeps better than any of the kids. Do not disturb.\nBed 4: my break room' },
      { p: '/phones/.redial', kb: 2, o: 'uncal', t: g => g.S.fixed.phones ? 'Last call: Grandma\nBefore that: Grandma\nRight now, on line 2: Grandma\n\nShe found the redial button.' : 'Last call: pizza\nBefore that: fire department\nBefore that: pizza\n\nIt was a very good pizza.' },
      { p: '/playground/.treasure', kb: 1, o: 'nobody', t: '   slide\n    |\\__ . . . .\n               .\n   sandbox     X <- the good spoon\n\nIf you find it, bury it again. That\'s the whole game.' },
      { p: '/bubbles/.recipe', kb: 1, o: 'uncal', t: '4 cups of water\n1 cup of soap\n0 cups of juice\n\nWe tried it with juice. The bees sent a thank-you card.' },
      { p: '/lost_and_found/.also_lost', kb: 1, o: 'nobody', t: '1 shadow, small\n1 echo (echo) (echo)\n30 inside voices\n1 invisible friend, Gary\n\nGary says hi.' },

      { p: '/tmp/salami_was_here', kb: 1, o: 'jsalami', now: 1, t: 'SALAMI WAS HERE\n\nand nobody noticed, which is rude' },
      { p: '/tmp/cooties.lock', kb: 1, o: 'nobody', now: 1, t: 'circle, circle\ndot, dot\nnow you\'ve got your cootie shot\n\nStatus: 29 vaccinated, 1 kissed the frog' },
      { p: '/dev/null', kb: 0, o: 'root', t: 'So this is where the other 31 mittens went.' },
    ],

    // ---- mail. need: how many repairs until it arrives, or a system that has to be working
    mail: [
      { from: 'uncal', about: 'who smashed Josh\'s snacks?', t: 'Team,\nSomebody smashed Josh\'s snacks at 9:41. I\'m not mad. I\'m just eating a carrot very loudly.\nBillybob, come and tell me.' },
      { from: 'bsandyturds', about: 'Re: who smashed Josh\'s snacks?', t: 'It was me, and it was on purpose. Somebody flattened castle_v9, and Josh was right there, looking guilty.\nI responded at scale.' },
      { from: 'jsalami', about: 'Re: Re: MY SNACKS', t: 'I was standing next to it because it was a GOOD CASTLE. I was about to SAY so!\nNow I\'m taking the lights, the phones and all of your colors.' },
      { from: 'uncal', about: 'has anybody checked the log', t: 'There\'s a log for the sandbox. There\'s a log for everything, I have a lot of time at night.\nBefore anybody breaks anything else, please go and read /var/log/sandbox.log.' },
      { from: 'marr', about: 'rawr', need: 1, t: 'rawr rawr rawr\nrawr, rawr rawr (rawr)\n\nrawr,\nMarr\n\n[1 file attached: a spoon]' },
      { from: 'grandma', about: 'I FOUND THE EMAIL', need: 'phones', t: 'Hi, it\'s Grandma. I found the email.\nIs this the fax?' },
      { from: 'jsalami', about: 'STOP FIXING THINGS', need: 4, t: 'Every time you fix something, a little tune comes on, and I KNOW you know I like that tune.\nThis is psychological.' },
    ],

    finger: {
      jsalami: ['Josh Salami', 'the deli drawer', g => `on tty2, watching you type`, '1. Revenge. 2. Find the parking lot.'],
      uncal: ['Unc Al', 'wherever the noise is', g => g.S.relaxed ? 'leaning on the door, humming' : g.door > 50 ? 'holding a door' : 'holding a door with everything he\'s got', 'Retire in 1994. Again.'],
      bsandyturds: ['Billybob Sandyturds', 'the sandbox', g => 'on tty1. That\'s you. Hi!', 'Disrupt sand.'],
      marr: ['Marr', 'the pen', g => g.S.fence === 'down' ? 'NOT in the pen' : 'in the pen, sulking', 'rawr'],
      raptors: ['Thirty toddlers', 'the other side of the door', g => g.S.treatT > 0 ? 'chewing' : 'pushing', 'Get in. Then: juice.'],
      root: ['Nobody knows', 'under the slide?', g => 'never. Not once.', 'It\'s a secret.'],
    },

    // ---- man pages for things that aren't commands
    man: {
      toddler: 'TODDLER(1)\n\ntoddler - small, fast and sticky\nusage: toddler [-loud] [-louder] [snacks]\n\nThere is no -quiet. People have looked.\nBUGS: eats them.',
      sand: 'SAND(1)\n\nsand - rocks, but at scale\nusage: sand [everywhere]\n\nTo install: open one shoe.\nTo uninstall: there is no uninstall.\nAUTHOR: Billybob Sandyturds, probably',
      marr: 'MARR(1)\n\nmarr - T. rex (until dinner)\nusage: marr [rawr] [spoon]\n\nCan only see you if you have snacks.\nWARNING: you always have snacks.',
      josh: 'SALAMI(1)\n\nsalami - writes all the code here\nusage: salami [-dramatic]\n\nIf salami stops responding, say sorry.\nNOTE: this has never been tested.',
      beard: 'BEARD(1)\n\nbeard - storage for uncles\nusage: beard [crumbs] [toad]\n\nHolds up to three spoons.\nSEE ALSO: a mirror, please',
      crackers: 'CRACKERS(1)\n\ncrackers - shaped like a fish, mostly\nusage: crackers [handful] [floor]\n\nToss a box at the door and it goes quiet for 12 seconds. That\'s how long a box lasts.\nSEE ALSO: sudo',
      juice: 'JUICE(1)\n\njuice - a liquid with a straw problem\nusage: juice [straw]\n\nIf the straw goes in the box, call Unc Al.\nFILES: the carpet',
    },

    fortunes: [
      'You will find something sticky today. You will never find out what it is.',
      'A person in a beanie will ask you to invest. Hide.',
      'He who holds the door cannot reach the cookie.  (Unc Al)',
      'Your lucky numbers are 1, 2 and the one that looks like a duck.',
      'Today is a good day to nap. So was yesterday.',
      'Somebody small admires you. They\'re behind you. Don\'t move.',
      'Never trust a quiet room.  (Unc Al)',
      'The sock you seek is on your other foot.',
      'Build your castle where nobody walks. Then somebody will walk there.  (castle_v10, notes)',
      'rawr  (Marr)',
      'A great change is coming. Bring wipes.',
      'You can\'t unsmash the snacks, but you can pass the crackers.',
    ],

    // ---- Josh is on tty2. Now and then a message turns up by itself
    josh: {
      now: [
        'I can hear you typing, Sandyturds.',
        'Stop reading my files. Or at least read the good ones.',
        'Is Unc Al mad at me? Don\'t tell him I asked.',
        'That flag took me an HOUR.',
        'If I were a parking lot, where would I be?',
        'You type like someone wearing mittens.',
        'What\'s your favorite color? Too bad. I have it.',
      ],
      toes: 'THREE toes? So it was a RAPTOR? ...I\'m still mad. I\'m just mad with more evidence now.',
      // write jsalami ...: the first pattern that fits. Said a second time, Josh moves on to the next line
      say: [
        [/\b(three|toes?|raptors?|castles?)\b/i, ['I didn\'t step on it! I\'m a SLICE! I weigh as much as a sticker!', 'It was a good castle. There. I said it. Delete this.']],
        [/\b(sorry|apolog\w*|forgive)\b/i, ['Say it again, but slower.', 'I\'m not crying. Salami just sweats.', 'You\'re forgiven for ONE layer. Six to go.']],
        [/\b(thanks?|thx|ty)\b/i, ['You\'re welcome. Wait. For WHAT? What did I do?', 'Nobody ever says that to me. Say it again. No. Yes. No.']],
        [/\bhow (are|r) (you|u)\b|\bhow\'?s it going\b|\byou ok(ay)?\b/i, ['Fuming, thank you. And you?', 'A little sweaty. It\'s a salami thing.']],
        [/\b(plans?|evil|doing|up to)\b/i, ['Step one: revenge. Step two: find the parking lot. I\'m on step one and a half.', 'I wrote the whole plan down, in my folder. It\'s called evil_plan.txt. It\'s a SECRET.']],
        [/\bwho (are|r|is) (you|u|this)\b/i, ['Josh Salami. I write all the code here. It\'s on my mug.', 'I\'m the one with your colors. Who are YOU? ...That\'s what I thought.']],
        [/\b(snacks?|crackers?|cookies?|tower|flag)\b/i, ['SEVEN layers. Say it with me. SEVEN.', 'There was a FLAG, Billybob.', 'The waffle was load-bearing! You smashed ARCHITECTURE!']],
        [/password|magic word|\bhint\b/i, ['It\'s not salami! That\'s the only thing I\'m telling you, and I\'ve told everybody.', 'Ask me again and I\'ll make it LONGER.']],
        [/\b(keys?|wallets?|crypto|cream)\b/i, ['Keys? What keys? *jingle*', 'I keep my wallets where I keep my friends. Nowhere. Leave me alone.']],
        [/\b(park|parking|where|lost)\b/i, ['It\'s left of the slide. Or right of it. Don\'t rush me!', 'I\'ve walked past the same toad four times.']],
        [/\bwhy\b/i, ['You KNOW why. You were there. You did the crunch.', 'Because. That\'s why. I learned it from the toddlers.']],
        [/^(hi|hey|hello|yo)\b/i, ['Do I know you? Oh, right. The snacks smasher.', 'We did hello already.']],
        [/\b(stop|give up|fix\w*|please)\b/i, ['Make me! Wait. Don\'t. I saw what you did to the snacks.', 'I\'ll stop when I\'m done. I\'m never done.']],
        [/\b(love|friends?|like you|nice|birthday)\b/i, ['...What kind of trick is this? Is it a good one?', 'Fine. You may have ONE of my graham crackers. Not a cinnamon one.']],
        [/\b((ha)+h?|(he){2,}|lol|lmao|funny|rofl)\b/i, ['I don\'t see what\'s funny. Is it on my face? Is it mustard?', 'Laugh all you want. I have your colors.']],
      ],
      else: ['k', 'I\'m very busy fleeing.', 'Type slower. I read with my finger.', 'Is that the best Head of IT they could find?', 'I showed that to the toad. The toad said wow.'],
      quiet: 'Say something, then. I\'m listening. I\'m a very good listener. Go on. SAY IT.',
    },
    write: {
      uncal: 'Unc Al reads it aloud to the toddlers through the door. They want another one.',
      marr: 'Message from marr on tty3: rawr',
      raptors: 'They can\'t read yet. One of them ate the message.',
      root: 'Delivered. Somewhere under the slide, something says "ping".',
      bsandyturds: 'Message from bsandyturds on tty1: hey, great message. Love the energy. (That was you.)',
    },

    ping: {
      door: g => g.S.relaxed ? 'PING door: 56 crumbs of data\nknock from door: time=whenever\n\n1 knock. Very relaxed.' : 'PING door: 56 crumbs of data\nknock from door: time=0.4s\nknock knock from door: time=0.2s\nKNOCK KNOCK KNOCK from door: time=0s\n\n6 knocks received, 0% calm',
      sandbox: g => 'PING sandbox: 56 grains of data\n56 grains from sandbox: warm, dry, home\n\n1 sent, 1 received, 0% loss. The only thing in this building that works.',
      marr: g => 'PING marr: 56 crumbs of data\nrawr from marr: time=65000000 years\n\n1 rawr received',
      uncal: g => 'PING uncal: 56 crumbs of data\nReply from uncal: "What? I\'m HOLDING a DOOR."\n\n1 sent, 1 received, 1 sorry you asked',
      tiny_geniuses: g => 'PING tiny_geniuses: 56 crumbs of data\nReply from tiny_geniuses: "Our toddlers can spell ping."\n\nShow-offs.',
      parking_lot: g => 'ping: parking_lot: No route to host\nJosh gets the same thing.',
      parents: g => g.S.fixed.phones ? 'PING parents: 26 phones ringing\nReply from parents: "In five!"\n\n26 sent, 26 received, 0 on their way' : 'ping: parents: the phones are down\nTry again when /phones is working.',
    },

    // ---- secret codes, in the order that the riddles come
    secrets: [
      ['rawr', 'Say hello to Marr in his own language.'],
      ['dance', 'The band is playing. What do your feet do?'],
      ['nap', 'Everybody in this building needs one. Three letters.'],
      ['poptart', 'It\'s toasted, it\'s a rainbow, and Marr would trade anything for it. One word.'],
      ['beanie', 'Billybob never takes it off. Type it and see who wears it next.'],
      ['ducksay', 'On other computers a cow says it. On ours, a duck does. Give it something to say.'],
      ['snacks', 'Ask the boss of the computer for something crunchy. Anybody may. It says so in /etc/sudoers, and "man sudo" shows how to ask.'],
      ['sandcastle', 'Don\'t build it yourself. Tell the boss of the computer to MAKE it. It needs a moat.'],
    ],
    found: {
      snacks: ['One box of crackers, coming up. Unc Al signed for it.', 'Somebody ordered snacks to the DOOR? Bless you, computer.'],
      dance: 'Everybody dance! The raptors are dancing too. Rows of them. It\'s beautiful.',
      nap: 'zzz\nzzzz\nzz, five more minutes, zz\n\nYou feel 1% better. That\'s a record around here.',
      poptart: 'A rainbow poptart flies by. It doesn\'t stop. It has somewhere to be.',
      beanie: 'The terminal is wearing the beanie now. It feels like a founder.',
      sandcastle: 'make: digging two moats (investors)\nmake: castle_v10 is up. NOBODY STEP.',
      rawr: { loose: 'RAWWWWR! Marr heard you. He\'s on his way, and he brought the spoon.', pen: 'From behind the fence: "rawr." He sounds fine. He sounds a little smug.' },
    },
    snacksNo: { used: 'sudo: one box per customer. Marr checked the receipt.', full: 'sudo: you already have three boxes. Share first, then order again. This one still has your name on it.', relaxed: 'sudo: nobody\'s in a hurry today, so nobody\'s hungry. But it was very well asked.' },
    sudo: [
      'bsandyturds is not in the sudoers file. bsandyturds is in the sandbox.',
      'bsandyturds is still not in the sudoers file. This has been reported to Unc Al.',
      'Unc Al has read the report. He put it on the fridge.',
      'The sudoers file asked not to be bothered. It\'s at /etc/sudoers, having a lie-down.',
    ],

    // Unc Al, once per game each
    al: {
      slow: 'Keep typing! They\'ve gone quiet to listen to the keys. They think it\'s rain. The door\'s only slipping half as fast!',
      tell: 'Funny thing. Whenever somebody types in that terminal, the toddlers go quiet and listen. The door only slips half as fast. Just saying.',
      calm: 'You can type commands too, if you like. Try the terminal up top.',
      secrets: 'Psst. Josh hid silly codes in that terminal. Type "secrets" in there if you\'re nosy. I\'m extremely nosy.',
    },

    // One line and one joke per command: [usage, what it does, joke]
    cmds: {
      ls: ['ls [-l] [-a] [-S] [FOLDER]', 'see what\'s in a folder', '-l shows everything, -S puts the biggest first, and -a shows what somebody hid.'],
      cd: ['cd FOLDER', 'go to a folder', '"cd .." goes up, "cd -" goes back. Neither one goes to lunch.'],
      cat: ['cat FILE...', 'read a file', 'There is no dog.'],
      grep: ['grep [-l] [-n] [-E] WORD [FILE...]', 'search every file at once', 'It means "Get Raisins, Eat Pretzels". Try "grep password".'],
      run: ['run FILE', 'run a program or press a switch', 'No running in the hallway.'],
      rm: ['rm FILE', 'throw a file away', 'Unc Al checks the trash. Every time.'],
      kill: ['kill NAME', 'shut down a program', 'It sounds worse than it is. The sausage just goes home.'],
      head: ['head [-n 3] FILE', 'read the top of a file', 'Shoulders, knees and toes are sold separately.'],
      tail: ['tail [-n 3] FILE', 'read the end of a file', 'Marr has the biggest one.'],
      wc: ['wc FILE', 'count lines, words and letters', 'It\'s not the other kind. That\'s down the hall.'],
      sort: ['sort [-r] FILE', 'put lines in order', 'Doesn\'t work on toddlers.'],
      echo: ['echo WORDS', 'say it back to you', 'Say it back to you.'],
      pwd: ['pwd', 'where am I?', 'You\'re in a daycare. You\'ll always be in a daycare.'],
      tree: ['tree [FOLDER]', 'draw a folder and everything in it', 'Please don\'t climb it.'],
      find: ['find [FOLDER] -name "*.log"', 'find files by name', 'Finds everything but the parking lot.'],
      file: ['file FILE', 'say what kind of file it is', 'Sticky. The answer is always sticky.'],
      which: ['which COMMAND', 'say where a command lives', 'Which one? That one.'],
      who: ['who', 'see who\'s logged in', 'Who\'s on first. Josh is on tty2.'],
      whoami: ['whoami', 'say who you are', 'For when it\'s been a long day.'],
      finger: ['finger NAME', 'look somebody up', 'It\'s not polite to point, but it is UNIX.'],
      mail: ['mail [NUMBER]', 'read your mail', 'Grandma is learning.'],
      write: ['write NAME WORDS', 'send somebody a message', 'Josh always answers. Josh can\'t help it.'],
      ps: ['ps [aux]', 'see what\'s running', 'Mostly toddlers.'],
      top: ['top', 'see who\'s using up the daycare', 'It\'s the toddlers.'],
      df: ['df [-h]', 'see how full everything is', 'The sandbox is always 110% full.'],
      du: ['du [-s] [-h] [FILE...]', 'see how big things are', 'Try "du -sh *". Never try it on a toddler after lunch.'],
      sudo: ['sudo WORDS', 'ask the boss of the computer to do it', 'It\'s how you say "pretty please" to a computer. Most people get a no. /etc/sudoers says what anybody may ask for.'],
      date: ['date', 'what time is it?', 'It\'s nap time.'],
      cal: ['cal', 'this month at a glance', 'It\'s nap time every day.'],
      uptime: ['uptime', 'how long this computer has been up', 'It\'s past its bedtime.'],
      uname: ['uname [-a]', 'the name of the system', 'It answers to "hey".'],
      ping: ['ping NAME', 'knock on something and wait', 'The door pings back.'],
      fortune: ['fortune', 'hear your future', 'It\'s sticky.'],
      history: ['history', 'everything you\'ve typed', '"!!" types the last one again. It\'s for people who say "again!"\n\nThe up arrow and Ctrl+R look back in it. Don\'t press Ctrl+W here: that one belongs to the browser, and the browser eats the whole page.'],
      status: ['status', 'what\'s broken, the door and the crackers', 'It\'s not great! That\'s the status.'],
      secrets: ['secrets', 'how many silly codes you\'ve found', 'Shh.'],
      hint: ['hint', 'ask Unc Al for help', 'He\'d love to. His hands are a little full.'],
      clear: ['clear', 'clear this window', 'The rest of the room you have to tidy yourself.'],
      man: ['man COMMAND', 'read the manual', 'You did it! You\'re reading the manual! Nobody does that. Also try "man toddler".'],
      minimize: ['minimize', 'fold this window into a small tab', '"min" works too. It\'s the minimized version.'],
      exit: ['exit', 'close this window', 'You can check out any time. The toddlers can\'t.'],
      toss: ['toss snacks', 'lure Marr back to his pen', 'He can hear a cracker land from two rooms away.'],
      flip: ['flip COLOR', 'flip a breaker', 'Ask a rainbow what comes first.'],
      reach: ['reach', 'send Unc Al\'s foot after another box of crackers', 'He\'s seen this in a movie.'],
    },

    // ---- one-line gags for things people type on a real one
    gags: {
      vi: 'You are now in vi. Nobody has ever left vi.\n~\n~\n...Just kidding, you\'re out. Go and tell your friends.',
      ':q': 'You already left. You\'re free. Breathe.',
      emacs: 'emacs: won\'t fit. It\'s bigger than the sandbox.',
      nano: 'nano: a tiny editor for tiny people. They\'re using it right now.',
      mkdir: 'mkdir: Unc Al says we have enough rooms to clean.',
      touch: 'touch: it\'s sticky. You touched it, and now you\'re sticky.',
      mv: 'mv: put it back where you found it.',
      cp: 'cp: sharing is nice. Copying is cheating.',
      chmod: 'chmod: only grown-ups can change the rules. You\'re wearing a beanie.',
      su: 'su: Su isn\'t in today. Su has the sniffles.',
      passwd: 'passwd: Josh changes the passwords around here. Everybody gets the same one.',
      reboot: 'reboot: "Did you turn it off and on again?" Josh did the first half.',
      ssh: 'ssh! It\'s nap time.',
      sleep: 'sleep: you first.',
      yes: 'yes\nyes\nyes\nyes\n(no)',
      no: 'no\nNO\nNOOO\n(You\'re fluent in toddler.)',
      python: 'python: the snake got out again. Check the lost and found.',
      git: 'git: Marr already did. He\'s halfway across the playground.',
      hello: 'Hello! You\'re doing very well.',
      undo: 'undo: it doesn\'t work on snacks. Billybob already tried.',
      telnet: 'telnet: the internet is on the top shelf, where the toddlers can\'t reach it.',
      cowsay: 'cowsay: the cow is at lunch. Ask the duck.',
      node: 'node: one toddler asked for it, and four hundred friends came along.',
      apt: 'apt: the apartment is full. It\'s a daycare now.',
      make: 'make: no rule to make that. Unc Al makes the rules.',
    },
    // cd /naptime in the terminal, when the blocks are there to look at
    nap: 'Turn off every light. "run moon.lamp" presses one, and flips the lights beside, above and below it too:',
    places: { snacks: 'the snack vault', naptime: 'the night-lights', phones: 'the phones', playground: 'the playground', bubbles: 'the bubble machine', sandyturds: 'your own folder', salami: 'Josh\'s folder', lost: 'the lost and found', doors: 'the door locks' },
    kinds: { txt: 'text, slightly sticky', log: 'log, no bark', inv: 'a list of things that are gone', cfg: 'settings nobody dares to change', sh: 'a program', lamp: 'a night-light', wav: 'a sound. Boop.', exe: 'a sausage', obj: 'an actual object', png: 'a picture', jpg: 'a picture. It\'s sad.', mid: 'music, unfortunately', lock: 'a lock', dwg: 'castle plans, top secret', dir: 'a folder' },
  };
})();
