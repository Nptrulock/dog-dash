/* Dog Dash content: worlds, levels, words, sentences, math, shop items. Node-requirable for tools. */
(function (root) {
  const LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');
  const LETTER_EMOJI = { a: '🍎', b: '🐝', c: '🐱', d: '🐶', e: '🥚', f: '🐟', g: '🐐', h: '🎩', i: '🦎', j: '🧃', k: '🪁', l: '🦁', m: '🌙', n: '🪺', o: '🐙', p: '🐷', q: '👑', r: '🌈', s: '☀️', t: '🌳', u: '☂️', v: '🚐', w: '🐋', x: '🦊', y: '🪀', z: '🦓' };
  const EMOJI = {
    cat: '🐱', hat: '🎩', bat: '🦇', map: '🗺️', can: '🥫', fan: '🪭', van: '🚐', jam: '🍓', rat: '🐀', bag: '👜',
    bed: '🛏️', red: '🟥', hen: '🐔', pen: '🖊️', net: '🥅', leg: '🦵', ten: '🔟', jet: '✈️', web: '🕸️', wet: '💧',
    pig: '🐷', big: '🐘', pin: '📌', six: '6️⃣', lip: '👄', zip: '🤐', sit: '🪑', dig: '⛏️', bib: '👶', win: '🏆',
    dog: '🐶', fox: '🦊', hot: '🔥', pot: '🍲', mop: '🧹', box: '📦', log: '🪵', top: '🔝', hop: '🐸', dot: '⚫',
    sun: '☀️', bug: '🐛', cup: '🥤', bus: '🚌', run: '🏃', hug: '🤗', mud: '🟫', nut: '🥜', rug: '🧶', pup: '🐕',
    frog: '🐸', star: '⭐', cake: '🎂', tree: '🌳', drum: '🥁', ship: '🚢', fish: '🐟', duck: '🦆', bell: '🔔', milk: '🥛',
    hand: '✋', nest: '🪺', crab: '🦀', flag: '🚩', snow: '❄️', sock: '🧦', ball: '⚽', moon: '🌙', kite: '🪁', boat: '⛵',
    rain: '🌧️', bone: '🦴', puppy: '🐶', train: '🚂', apple: '🍎', house: '🏠', horse: '🐴', smile: '😊', beach: '🏖️',
    cloud: '☁️', plant: '🪴', truck: '🚚', tiger: '🐯', zebra: '🦓', pizza: '🍕', dragon: '🐉', castle: '🏰', rocket: '🚀',
    planet: '🪐', monkey: '🐵', turtle: '🐢', rabbit: '🐰', garden: '🌷', bridge: '🌉', orange: '🍊', cookie: '🍪', flower: '🌸',
    bike: '🚲', home: '🏠', cube: '🧊', rope: '🪢', mule: '🐴', game: '🎲', lime: '🍋', note: '🎵', cute: '🥰', pine: '🌲',
    rose: '🌹', nose: '👃', hose: '🚿', cave: '🕳️', dive: '🤿', ride: '🎠', wave: '🌊', chip: '🍟', shop: '🏪', chin: '🙂',
    bath: '🛁', whip: '〰️', thin: '📏', chat: '💬', shed: '🏚️', moth: '🦋', chop: '🪓', shut: '🚪', path: '🛤️',
    hotdog: '🌭', sunset: '🌅', pancake: '🥞', cupcake: '🧁', backpack: '🎒', mailbox: '📫', raincoat: '🧥', starfish: '⭐',
    snowman: '⛄', bedroom: '🛏️', bathtub: '🛁', popcorn: '🍿', cowboy: '🤠', football: '🏈', inside: '🏠', outside: '🌳',
    happy: '😊', yellow: '💛', kitten: '🐱', button: '🔘', basket: '🧺', picnic: '🧺', muffin: '🧁', lemon: '🍋',
    grape: '🍇', peach: '🍑', sheep: '🐑', queen: '👑', chain: '⛓️', toast: '🍞', snail: '🐌', peachy: '🍑',
    honey: '🍯', sunny: '☀️', funny: '😄', penny: '🪙', jelly: '🍇', berry: '🫐', candy: '🍬', puppy2: '🐶'
  };
  const CVC = [
    ['cat', 'hat', 'bat', 'map', 'can', 'van', 'jam', 'bag'],
    ['bed', 'red', 'hen', 'pen', 'net', 'leg', 'ten', 'jet', 'web'],
    ['pig', 'big', 'pin', 'six', 'lip', 'zip', 'dig', 'win'],
    ['dog', 'fox', 'hot', 'pot', 'mop', 'box', 'log', 'hop'],
    ['sun', 'bug', 'cup', 'bus', 'run', 'hug', 'nut', 'pup']
  ];
  const BIG = [
    ['frog', 'star', 'drum', 'flag', 'crab', 'snow'],
    ['ship', 'fish', 'duck', 'bell', 'milk', 'sock'],
    ['cake', 'tree', 'kite', 'bone', 'boat', 'rain', 'moon'],
    ['hand', 'nest', 'ball', 'frog', 'star', 'cake'],
    ['puppy', 'train', 'apple', 'house', 'smile', 'pizza'],
    ['horse', 'beach', 'cloud', 'plant', 'truck', 'tiger', 'zebra'],
    ['dragon', 'castle', 'rocket', 'planet', 'monkey', 'turtle'],
    ['rabbit', 'garden', 'bridge', 'orange', 'cookie', 'flower']
  ];
  const MAGICE = ['cake', 'bike', 'home', 'kite', 'bone', 'cube', 'rope', 'mule', 'game', 'lime', 'note', 'cute', 'pine', 'rose', 'nose', 'hose', 'cave', 'dive', 'ride', 'wave'];
  const DIGRAPH = ['ship', 'chip', 'shop', 'chin', 'bath', 'fish', 'duck', 'bell', 'sock', 'whip', 'thin', 'chat', 'shed', 'moth', 'chop', 'shut', 'path', 'when', 'much', 'with'];
  const COMPOUND = ['hotdog', 'sunset', 'pancake', 'cupcake', 'backpack', 'mailbox', 'raincoat', 'starfish', 'snowman', 'bedroom', 'bathtub', 'popcorn', 'cowboy', 'football', 'inside', 'outside'];
  const TWOSYL = ['rabbit', 'puppy', 'garden', 'tiger', 'zebra', 'monkey', 'turtle', 'cookie', 'flower', 'apple', 'happy', 'yellow', 'kitten', 'basket', 'picnic', 'muffin', 'lemon', 'honey', 'sunny', 'funny'];
  const LONGV = ['rain', 'boat', 'tree', 'moon', 'cake', 'bike', 'home', 'snow', 'play', 'seed', 'leaf', 'goat', 'soap', 'team', 'road', 'night', 'light', 'sheep', 'queen', 'chain'];
  const SENT4 = [
    'THE DOG CAN RUN', 'A BIG CAT SAT', 'MY PUP HAS A HAT', 'I SEE A BUG',
    'THE SUN IS HOT', 'WE CAN HOP', 'THE PIG IS BIG', 'I LIKE MY DOG',
    'THE RED BUS GOES FAST', 'THE CAT IS ON THE MAT', 'MY HAT IS RED', 'THE FROG CAN JUMP',
    'WE LOVE TO PLAY', 'THE DUCK SAYS QUACK', 'I CAN SEE THE MOON', 'THE BIRD CAN FLY',
    'A PUP NAPS IN THE SUN', 'LOOK AT THE BIG STAR', 'THE BUG IS ON A LOG', 'I HAVE A BLUE BALL',
    'DAD CAN RUN FAST', 'MOM HAS A CAKE', 'THE TREE IS TALL', 'MY DOG LIKES BONES',
    'WE GO TO THE PARK', 'THE FISH IS IN THE TUB', 'I AM SO HAPPY', 'SIT DOWN PUP',
    'THE KITTEN IS SOFT', 'A FOX CAN DIG', 'THE BEE IS YELLOW', 'MY PUP SAYS WOOF',
    'THE CAKE IS YUMMY', 'I CAN RIDE A BIKE', 'THE KITE IS HIGH', 'WE BAKE A CAKE',
    'THE ROSE IS PINK', 'MY HOME IS COZY', 'THE MULE CAN RUN', 'I SEE A CUTE PUP'
  ];
  const SENT5 = [
    'THE HAPPY DOG RUNS TO THE PARK', 'MY BIG RED BUS GOES VERY FAST', 'THE LITTLE FROG JUMPS INTO THE POND',
    'I CAN READ A BOOK WITH MY DAD', 'THE ROCKET FLIES UP TO THE MOON', 'WE PLAY BALL IN THE BACKYARD',
    'THE DRAGON LIVES IN A BIG CASTLE', 'MY PUPPY LIKES TO DIG IN THE SAND', 'THE BLUE KITTY IS SLEEPING ON THE BED',
    'WESLEY CAN READ BIG WORDS', 'THE TURKEY HAS PRETTY FEATHERS', "WE ATE A YUMMY S'MORE BY THE FIRE",
    'THE CREEPER IS GREEN AND BLOCKY', 'A RAINBOW IS IN THE SKY TODAY', 'THE TRAIN GOES UP THE BIG HILL',
    'I SEE THREE DUCKS IN THE WATER', 'MY DOG CAN CATCH THE BALL', 'THE STARS ARE BRIGHT AT NIGHT',
    'WE LIKE TO SWIM AT THE BEACH', 'THE MONKEY ATE A BIG BANANA', 'MOM AND DAD LOVE ME SO MUCH',
    'THE TURTLE IS SLOW BUT HAPPY', 'I PUT ON MY HAT AND COAT', 'THE PUPPY WAGS HIS TAIL',
    'THE SUNSET IS PINK AND GOLD', 'WE PACK A PICNIC IN THE PARK', 'MY BACKPACK HAS A YUMMY SNACK',
    'THE SNOWMAN HAS A RED HAT', 'I LIKE PANCAKES WITH HONEY', 'THE STARFISH IS ON THE SAND'
  ];
  const SIGHT = ['the', 'and', 'is', 'you', 'said', 'was', 'are', 'have', 'like', 'see', 'look', 'come', 'here', 'play', 'went', 'what', 'where', 'they', 'she', 'he', 'we', 'my', 'can', 'big', 'go', 'to', 'for', 'with', 'jump', 'run'];
  const SIGHT2 = ['said', 'was', 'are', 'have', 'they', 'what', 'where', 'went', 'come', 'from', 'want', 'does', 'your', 'our', 'who', 'why', 'because', 'could', 'would', 'once', 'upon', 'there', 'their', 'been', 'were', 'some', 'when', 'then', 'them', 'into'];

  // ---------- level generators (deterministic content per level) ----------
  const LETTER_GROUPS = ['abc', 'defg', 'hijk', 'lmno', 'pqrs', 'tuvw', 'xyz', 'abcdefghijklmnopqrstuvwxyz', 'aeiou', 'abcdefghijklmnopqrstuvwxyz'];
  function range(a, b) { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; }
  function addFacts(maxSum, minA, filt) { const r = []; for (let a = minA || 0; a <= maxSum; a++) for (let b = 0; a + b <= maxSum; b++) if (a + b >= 1 && (!filt || filt(a, b))) r.push(['+', a, b]); return r; }
  function subFacts(maxA, filt) { const r = []; for (let a = 1; a <= maxA; a++) for (let b = 0; b <= a; b++) if (!filt || filt(a, b)) r.push(['-', a, b]); return r; }
  function missAdd(maxSum, filt) { const r = []; for (let a = 0; a <= maxSum; a++) for (let s = Math.max(1, a); s <= maxSum; s++) if (!filt || filt(a, s)) r.push(['+?', a, s]); return r; }
  function skip(step, max) { const r = []; for (let n = step; n <= max; n += step) r.push(n); return r; }
  function chunk(arr, n) { const out = []; for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n)); while (out.length < 10) out.push(arr.slice(0, n)); return out.slice(0, 10); }
  function wordsLv(list, rounds) { return { items: list, rounds: rounds || 5 }; }
  function tenWord(groups, rounds) { const g = groups.slice(); while (g.length < 10) g.push(groups[g.length % groups.length]); return g.slice(0, 10).map(w => wordsLv(w, rounds)); }

  const READING = [
    { id: 'r1', name: 'Sunny Backyard', mode: 'letter', theme: 'backyard', title: 'Letter & Phonics Dash',
      levels: LETTER_GROUPS.map((g, i) => ({ items: g.split(''), lower: i >= 6, rounds: i >= 7 ? 8 : 6 })) },
    { id: 'r2', name: 'Puppy Park', mode: 'word', theme: 'park', title: 'CVC Word Builder',
      levels: [CVC[0], CVC[1], CVC[2], CVC[3], CVC[4], CVC[0].concat(CVC[1]), CVC[2].concat(CVC[3]), [].concat(...CVC), CVC[0].concat(CVC[4]), [].concat(...CVC)].map(w => ({ items: w, rounds: 5 })) },
    { id: 'r3', name: 'Cozy Living Room', mode: 'word', theme: 'living', title: 'Blends & Big Words', obstacles: 1,
      levels: BIG.concat([BIG[0].concat(BIG[1]), BIG[4].concat(BIG[5])]).map((w, i) => ({ items: w, rounds: i < 4 ? 5 : 4 })) },
    { id: 'r4', name: 'Starlight City', mode: 'sentence', theme: 'city', title: 'Sentence Dash', obstacles: 1,
      levels: range(0, 9).map(i => ({ items: SENT4.slice(i * 4, i * 4 + 4), rounds: 4 })) },
    { id: 'r5', name: 'Rainbow Clouds', mode: 'mix', theme: 'clouds', title: 'Super Reader Mix', obstacles: 2, speed: 1.15,
      levels: range(0, 9).map(i => ({ items: SENT5.slice(i * 3, i * 3 + 3), sight: SIGHT.slice((i * 4) % 26, (i * 4) % 26 + 4), rounds: 5 })) },
    { id: 'r6', name: 'Magic-E Meadow', mode: 'word', theme: 'garden', title: 'Magic E & Long Vowels',
      levels: tenWord(chunk(MAGICE, 4), 5) },
    { id: 'r7', name: 'Sight Word Station', mode: 'mix', theme: 'farm', title: 'Sight Word Dash',
      levels: range(0, 9).map(i => ({ items: SENT4.slice((i * 4) % 36, (i * 4) % 36 + 3), sight: SIGHT2.slice((i * 3) % 26, (i * 3) % 26 + 4), rounds: 5 })) },
    { id: 'r8', name: 'Digraph Den', mode: 'word', theme: 'forest', title: 'SH CH TH WH Words', obstacles: 1,
      levels: tenWord(chunk(DIGRAPH, 4), 5) },
    { id: 'r9', name: 'Compound Creek', mode: 'word', theme: 'creek', title: 'Compound Word Dash', obstacles: 1,
      levels: tenWord(chunk(COMPOUND, 4), 4) },
    { id: 'r10', name: 'Two-Syllable Trail', mode: 'word', theme: 'mountain', title: 'Two-Syllable Words', obstacles: 1,
      levels: tenWord(chunk(TWOSYL, 4), 4) },
    { id: 'r11', name: 'Long Vowel Lagoon', mode: 'word', theme: 'ocean', title: 'Long Vowel Teams', obstacles: 1,
      levels: tenWord(chunk(LONGV, 4), 5) },
    { id: 'r12', name: 'Storybook Summit', mode: 'mix', theme: 'castle', title: 'Story Sentence Mix', obstacles: 2, speed: 1.12,
      levels: range(0, 9).map(i => ({ items: SENT5.slice((i * 3) % 27, (i * 3) % 27 + 3), sight: SIGHT.concat(SIGHT2).slice((i * 4) % 40, (i * 4) % 40 + 4), rounds: 5 })) }
  ];
  const BLEND = [
    ['flag', 'clap', 'glad', 'slip', 'plan', 'club'],
    ['frog', 'crab', 'drum', 'tree', 'brick', 'grass'],
    ['star', 'swim', 'spot', 'snail', 'snow', 'stop'],
    ['flag', 'frog', 'star', 'clap', 'crab', 'swim'],
    ['glad', 'drum', 'spot', 'slip', 'tree', 'snail'],
    ['plan', 'brick', 'snow', 'club', 'grass', 'stop'],
    ['black', 'block', 'blue', 'clock', 'cloud', 'clown'],
    ['flag', 'frog', 'star', 'black', 'clock', 'blue'],
    ['clap', 'crab', 'swim', 'block', 'cloud', 'clown'],
    ['flag', 'frog', 'star', 'clap', 'crab', 'swim', 'black', 'clock']
  ];
  const FAMILY = [
    ['cat', 'hat', 'bat', 'mat', 'sat', 'rat'],
    ['can', 'fan', 'man', 'pan', 'van', 'ran'],
    ['pig', 'big', 'dig', 'wig', 'jig'],
    ['hop', 'mop', 'top', 'pop', 'cop'],
    ['bug', 'hug', 'mug', 'rug', 'jug'],
    ['cake', 'lake', 'make', 'bake', 'rake'],
    ['bike', 'hike', 'like', 'pike'],
    ['rain', 'train', 'brain', 'chain', 'main'],
    ['boat', 'coat', 'goat', 'float'],
    ['cat', 'can', 'pig', 'hop', 'bug', 'cake', 'rain', 'boat']
  ];
  const RHYME = [
    ['cat', 'hat', 'bat', 'mat'],
    ['dog', 'frog', 'log', 'hog'],
    ['cake', 'lake', 'make', 'bake'],
    ['sun', 'run', 'fun', 'bun'],
    ['star', 'car', 'far', 'jar'],
    ['king', 'ring', 'sing', 'wing'],
    ['light', 'night', 'right', 'sight'],
    ['play', 'day', 'say', 'way'],
    ['cat', 'dog', 'cake', 'sun', 'star'],
    ['hat', 'frog', 'lake', 'run', 'car', 'ring']
  ];
  const SENT6 = [
    'THE FROG CAN JUMP HIGH', 'I SEE A RED CRAB', 'MY DOG CAN SWIM FAST', 'THE STAR IS IN THE SKY',
    'WE STOP AT THE SHOP', 'A SNAIL IS ON THE LEAF', 'THE CLOCK CAN TICK', 'I CAN CLAP MY HANDS',
    'THE BLACK CAT SAT', 'BLUE BIRDS CAN FLY', 'WE BAKE A BIG CAKE', 'THE TRAIN IS VERY LONG',
    'MY COAT IS ON THE HOOK', 'A GOAT CAN HOP', 'THE NIGHT IS DARK', 'I LIKE TO PLAY BALL',
    'WHO CAN SEE THE MOON', 'WHAT IS IN THE BOX', 'WHERE IS MY HAT', 'THE PUP CAN DIG',
    'TEN FROGS SAT ON A LOG', 'FIVE FISH SWIM BY', 'I HAVE TWO RED KITES', 'THE SUN IS HOT TODAY',
    'CAN YOU FIND THE STAR', 'LOOK AT THE TALL TREE', 'MY PAL HAS A MAP', 'WE RUN TO THE PARK',
    'THE SHIP IS ON THE SEA', 'A CRAB WALKS SIDEWAYS'
  ];
  function tenPick(list, rounds) { return range(0, 9).map(i => ({ items: list[i % list.length], rounds: rounds || 5 })); }
  READING.push(
    { id: 'r13', name: 'Blend Brook', mode: 'word', theme: 'creek', title: 'Beginning Blends', obstacles: 1, bossLast: true,
      levels: tenPick(BLEND, 5) },
    { id: 'r14', name: 'Word Family Woods', mode: 'word', theme: 'forest', title: 'Word Families', obstacles: 1, bossLast: true,
      levels: tenPick(FAMILY, 5) },
    { id: 'r15', name: 'Rhyme Ridge', mode: 'word', theme: 'mountain', title: 'Rhyming Words', obstacles: 1, bossLast: true,
      levels: tenPick(RHYME, 5) },
    { id: 'r16', name: 'Sentence Shore', mode: 'sentence', theme: 'beach', title: 'Longer Sentences', obstacles: 1, bossLast: true,
      levels: range(0, 9).map(i => ({ items: SENT6.slice(i * 3, i * 3 + 3), rounds: 4 })) },
    { id: 'r17', name: 'Question Cove', mode: 'mix', theme: 'ocean', title: 'Questions & Answers', obstacles: 1, bossLast: true,
      levels: range(0, 9).map(i => ({ items: SENT6.slice(18, 24).concat(SENT6.slice((i * 2) % 20, (i * 2) % 20 + 2)), sight: ['who', 'what', 'where', 'can', 'see', 'find'].slice(i % 3, i % 3 + 4), rounds: 5 })) },
    { id: 'r18', name: 'Story Path', mode: 'mix', theme: 'library', title: 'Story Mix', obstacles: 2, speed: 1.08, bossLast: true,
      levels: range(0, 9).map(i => ({ items: SENT6.slice((i * 3) % 27, (i * 3) % 27 + 3), sight: SIGHT.concat(SIGHT2).slice((i * 3) % 40, (i * 3) % 40 + 4), rounds: 5 })) },
    { id: 'r19', name: 'Blend Bridge', mode: 'word', theme: 'garden', title: 'Blend Review', obstacles: 1, bossLast: true,
      levels: tenPick(BLEND.slice().reverse(), 5) },
    { id: 'r20', name: 'Reader Castle', mode: 'mix', theme: 'castle', title: 'Strong Reader Mix', obstacles: 2, speed: 1.1, bossLast: true,
      levels: range(0, 9).map(i => ({ items: SENT5.concat(SENT6).slice((i * 3) % 50, (i * 3) % 50 + 3), sight: SIGHT2.slice((i * 3) % 26, (i * 3) % 26 + 4), rounds: 5 })) }
  );
  const MATH = [
    { id: 'm1', name: 'Number Meadow', mode: 'number', theme: 'meadow', title: 'Number Catch 1–20',
      levels: [[1, 5], [1, 5], [6, 10], [1, 10], [11, 15], [16, 20], [11, 20], [1, 20], [0, 10], [10, 20]].map(([a, b]) => ({ items: range(a, b), dots: b <= 10, rounds: 6 })) },
    { id: 'm2', name: 'Bone Beach', mode: 'math', theme: 'beach', title: 'Puppy Addition',
      levels: [addFacts(3), addFacts(5), addFacts(9, 0, (a, b) => b === 1), addFacts(6), addFacts(10, 0, (a, b) => a === b), addFacts(8), addFacts(10, 0, (a, b) => a + b >= 6), addFacts(10), addFacts(10, 0, (a, b) => a === 0 || b === 0), addFacts(10)].map(f => ({ items: f, helper: true, rounds: 10 })) },
    { id: 'm3', name: 'Snowy Hills', mode: 'math', theme: 'snow', title: 'Puppy Subtraction', obstacles: 1,
      levels: [subFacts(3), subFacts(5), subFacts(10, (a, b) => b === 1), subFacts(6), subFacts(10, (a, b) => b === a || b === 0), subFacts(8), subFacts(10, (a, b) => a >= 6), subFacts(10), subFacts(10, (a, b) => b === 0 || a === b), subFacts(10)].map(f => ({ items: f, helper: true, rounds: 10 })) },
    { id: 'm4', name: 'Candy Kingdom', mode: 'math', theme: 'candy', title: 'Super Math Dash', obstacles: 2, speed: 1.1,
      levels: [addFacts(15, 5, (a, b) => a + b > 10), subFacts(15, (a, b) => a > 10), addFacts(20, 5, (a, b) => a + b > 10), subFacts(20, (a, b) => a > 10),
        addFacts(12).concat(subFacts(12)), addFacts(20, 10), subFacts(20, (a, b) => a >= 12 && b <= 9), addFacts(20, 4, (a, b) => a + b > 8).concat(subFacts(20, (a, b) => a > 8)),
        addFacts(20).concat(subFacts(20)), addFacts(20, 8).concat(subFacts(20, (a, b) => a >= 10))].map((f, i) => ({ items: f, helper: i < 4, rounds: 10 })) },
    { id: 'm5', name: 'Double Dip Desert', mode: 'math', theme: 'desert', title: 'Doubles & Near Doubles',
      levels: [addFacts(10, 0, (a, b) => a === b), addFacts(12, 0, (a, b) => a === b), addFacts(16, 0, (a, b) => a === b), addFacts(20, 0, (a, b) => a === b),
        addFacts(10, 0, (a, b) => Math.abs(a - b) === 1), addFacts(16, 0, (a, b) => Math.abs(a - b) === 1), addFacts(20, 0, (a, b) => Math.abs(a - b) <= 1),
        addFacts(20, 0, (a, b) => a === b || Math.abs(a - b) === 1), addFacts(20, 0, (a, b) => a === b), addFacts(20, 0, (a, b) => a === b || Math.abs(a - b) <= 2)].map((f, i) => ({ items: f, helper: i < 4, rounds: 10 })) },
    { id: 'm6', name: 'Missing Bone Mine', mode: 'math', theme: 'mine', title: 'Missing Addends',
      levels: [missAdd(5), missAdd(6), missAdd(8), missAdd(10), missAdd(10, (a, s) => s - a <= 3), missAdd(12), missAdd(15), missAdd(20, (a, s) => a <= 10), missAdd(20), missAdd(20)].map((f, i) => ({ items: f, helper: i < 5, rounds: 10 })) },
    { id: 'm7', name: 'Skip Count Safari', mode: 'number', theme: 'safari', title: 'Skip Counting 2s 5s 10s',
      levels: [skip(2, 10), skip(2, 20), skip(5, 20), skip(10, 20), skip(2, 20).concat(skip(5, 20)), skip(5, 20).concat(skip(10, 20)), range(0, 20),
        skip(2, 20), skip(5, 20), skip(2, 20).concat(skip(5, 20), skip(10, 20))].map(items => ({ items, rounds: 6 })) },
    { id: 'm8', name: 'Pattern Path', mode: 'number', theme: 'jungle', title: 'Number Patterns',
      levels: [[1, 2, 3, 4, 5], [2, 4, 6, 8, 10], [5, 10, 15, 20], [10, 9, 8, 7, 6], [1, 3, 5, 7, 9], [20, 18, 16, 14, 12], [0, 5, 10, 15, 20],
        [2, 4, 6, 8, 10, 12], [1, 2, 3, 4, 5, 6, 7, 8], [2, 4, 6, 8, 10, 12, 14, 16, 18, 20]].map(items => ({ items, rounds: 6 })) },
    { id: 'm9', name: 'Make Ten Mountain', mode: 'math', theme: 'volcano', title: 'Make a Ten',
      levels: [addFacts(10, 0, (a, b) => a + b === 10), addFacts(10, 0, (a, b) => a + b === 10 || a + b === 5), missAdd(10, (a, s) => s === 10),
        addFacts(10, 0, (a, b) => a + b === 10), addFacts(20, 0, (a, b) => a + b === 10 || a + b === 20), missAdd(20, (a, s) => s === 10 || s === 20),
        addFacts(10), missAdd(10), addFacts(20, 0, (a, b) => a + b === 10), missAdd(20, (a, s) => s === 10)].map((f, i) => ({ items: f, helper: i < 4, rounds: 10 })) },
    { id: 'm10', name: 'Teen Town', mode: 'number', theme: 'city', title: 'Teen Numbers 11–20',
      levels: [[11, 13], [11, 15], [14, 17], [16, 20], [11, 20], [10, 20], [11, 16], [15, 20], [11, 20], [1, 20]].map(([a, b]) => ({ items: range(a, b), rounds: 6 })) },
    { id: 'm11', name: 'Twenty Tower', mode: 'math', theme: 'castle', title: 'Add & Subtract within 20', obstacles: 1,
      levels: [addFacts(12), subFacts(12), addFacts(15), subFacts(15), addFacts(18), subFacts(18), addFacts(20), subFacts(20),
        addFacts(20).concat(subFacts(20)), addFacts(20, 6).concat(subFacts(20, (a, b) => a >= 10))].map((f, i) => ({ items: f, helper: i < 3, rounds: 10 })) },
    { id: 'm12', name: 'Number Line Lagoon', mode: 'math', theme: 'ocean', title: 'Mixed Number Sense', obstacles: 2, speed: 1.08,
      levels: [addFacts(10), subFacts(10), missAdd(10), addFacts(20, 0, (a, b) => a === b), skip(2, 20).map(n => ['+', n, 0]),
        addFacts(20, 5, (a, b) => a + b > 10), subFacts(20, (a, b) => a > 10), missAdd(20), addFacts(20).concat(subFacts(20)),
        addFacts(20).concat(subFacts(20), missAdd(20))].map((f, i) => i === 4 ? { items: skip(2, 20), rounds: 6 } : { items: f, helper: i < 3, rounds: 10 }) }
  ];
  // m12 level 5 used skip mapped poorly - fix after: actually I used a hack. Let me set m12 levels more cleanly below if needed.
  MATH[11].levels[4] = { items: addFacts(10, 0, (a, b) => a === b), helper: true, rounds: 10 };
  MATH[11].mode = 'math';
  const SHAPES = ['circle', 'square', 'triangle', 'rectangle', 'star', 'heart', 'oval', 'diamond'];
  function storyLv(rows, rounds) { return rows.map(r => ({ items: r, rounds: rounds || 6 })); }
  MATH.push(
    { id: 'm13', name: 'Word Problem Park', mode: 'story', theme: 'park', title: 'Simple Word Problems', obstacles: 1, bossLast: true,
      levels: range(0, 9).map(i => ({ items: [
        { prompt: 'Sam has 3 bones. He gets 2 more. How many?', ans: 5 },
        { prompt: 'Mia has 8 stars. She gives 3 away. How many left?', ans: 5 },
        { prompt: 'There are 4 pups and 4 more pups. How many?', ans: 8 },
        { prompt: 'Leo has 10 treats. He eats 4. How many left?', ans: 6 },
        { prompt: '2 bags have 5 bones each. How many bones?', ans: 10 },
        { prompt: 'Ann has 7 shells. She finds 6 more. How many?', ans: 13 }
      ].slice(i % 3, i % 3 + 4), rounds: 6 })) },
    { id: 'm14', name: 'Place Value Plaza', mode: 'place', theme: 'city', title: 'Tens and Ones', obstacles: 1, bossLast: true,
      levels: range(0, 9).map(i => ({ items: [
        { prompt: 'How many tens in 10?', ans: 1 }, { prompt: 'How many tens in 20?', ans: 2 },
        { prompt: 'How many ones in 14?', ans: 4 }, { prompt: 'How many tens in 14?', ans: 1 },
        { prompt: 'How many tens in 30?', ans: 3 }, { prompt: 'What is 2 tens and 5 ones?', ans: 25 },
        { prompt: 'What is 1 ten and 8 ones?', ans: 18 }, { prompt: 'How many tens in 40?', ans: 4 }
      ].slice(i % 4, i % 4 + 4), rounds: 6 })) },
    { id: 'm15', name: 'Shape Safari', mode: 'shape', theme: 'safari', title: 'Name the Shape', obstacles: 1, bossLast: true,
      levels: range(0, 9).map(i => ({ items: SHAPES.slice(i % 4, i % 4 + 4), rounds: 6 })) },
    { id: 'm16', name: 'Clock Tower', mode: 'clock', theme: 'castle', title: 'Time to the Hour', obstacles: 1, bossLast: true,
      levels: range(0, 9).map(i => ({ items: range(1, 12).slice(i % 6, i % 6 + 5), rounds: 6 })) },
    { id: 'm17', name: 'Coin Corner', mode: 'coin', theme: 'bakery', title: 'Pennies Nickels Dimes Quarters', obstacles: 1, bossLast: true,
      levels: range(0, 9).map(i => ({ items: [
        { prompt: 'penny', ans: 1, coin: 'penny' }, { prompt: 'nickel', ans: 5, coin: 'nickel' },
        { prompt: 'dime', ans: 10, coin: 'dime' }, { prompt: 'quarter', ans: 25, coin: 'quarter' },
        { prompt: 'penny', ans: 1, coin: 'penny' }, { prompt: 'dime', ans: 10, coin: 'dime' }
      ].slice(i % 3, i % 3 + 4), rounds: 6 })) },
    { id: 'm18', name: 'Compare Canyon', mode: 'compare', theme: 'desert', title: 'Greater and Smaller', obstacles: 1, bossLast: true,
      levels: range(0, 9).map(i => ({ items: [
        { prompt: 'Which is greater, 8 or 3?', ans: 8, other: 3 }, { prompt: 'Which is smaller, 12 or 5?', ans: 5, other: 12 },
        { prompt: 'Which is greater, 15 or 9?', ans: 15, other: 9 }, { prompt: 'Which is smaller, 20 or 11?', ans: 11, other: 20 },
        { prompt: 'Which is greater, 6 or 6?', ans: 6, other: 6 }, { prompt: 'Which is smaller, 4 or 14?', ans: 4, other: 14 }
      ].slice(i % 3, i % 3 + 4), rounds: 6 })) },
    { id: 'm19', name: 'Teen Add Trail', mode: 'math', theme: 'jungle', title: 'Add within 20', obstacles: 1, bossLast: true,
      levels: [addFacts(12), addFacts(14), addFacts(16), addFacts(18), addFacts(20), addFacts(20, 8), addFacts(20, 10), addFacts(20, 5, (a, b) => a + b > 10), addFacts(20), addFacts(20, 9)].map((f, i) => ({ items: f, helper: i < 3, rounds: 8 })) },
    { id: 'm20', name: 'Math Summit', mode: 'math', theme: 'volcano', title: 'Add Subtract and Missing', obstacles: 2, speed: 1.08, bossLast: true,
      levels: [addFacts(20), subFacts(20), missAdd(20), addFacts(20).concat(subFacts(20)), missAdd(15), subFacts(18), addFacts(20, 6), missAdd(20, (a, s) => s >= 10), addFacts(20).concat(subFacts(20), missAdd(20)), addFacts(20).concat(subFacts(20))].map((f, i) => ({ items: f, helper: i < 2, rounds: 8 })) }
  );

  const BONUS = [
    { id: 'b1', name: 'Squishy Playground', mode: 'mix', theme: 'playground', title: 'Bonus: Squishy Word Party', bonus: true, price: 120, side: 'reading',
      levels: [
        { items: ['THE BLUE KITTY CAN WINK', 'TURKEY SAYS GOBBLE', 'I LOVE MY SQUISHY FRIENDS'], sight: ['the', 'can', 'my', 'see'], rounds: 5 },
        { items: ['CREEPER IS GREEN', 'DOUGHNUT IS PURPLE', "TOASTEE IS A S'MORE"], sight: ['is', 'you', 'look', 'like'], rounds: 5 },
        { items: ['WE ALL GO DASH', 'MY PUP AND MY KITTY PLAY', 'THE SQUISHY FRIENDS CHEER'], sight: ['we', 'all', 'go', 'and'], rounds: 5 },
        { items: ['THE BLUE KITTY CAN WINK', 'WE LOVE TO PLAY', 'MY PUP HAS A HAT'], sight: ['the', 'and', 'play', 'like'], rounds: 5 },
        { items: ['I CAN SEE THE MOON', 'THE DUCK SAYS QUACK', 'A BIG CAT SAT'], sight: ['see', 'can', 'the', 'big'], rounds: 5 },
        { items: ['WESLEY CAN READ BIG WORDS', 'THE PUPPY WAGS HIS TAIL', 'WE PLAY BALL IN THE BACKYARD'], sight: ['can', 'read', 'play', 'the'], rounds: 5 },
        { items: ['I LOVE MY SQUISHY FRIENDS', 'THE SQUISHY FRIENDS CHEER', 'MY PUP AND MY KITTY PLAY'], sight: ['my', 'love', 'and', 'friends'], rounds: 5 },
        { items: ['THE HAPPY DOG RUNS TO THE PARK', 'LOOK AT THE BIG STAR', 'I AM SO HAPPY'], sight: ['the', 'happy', 'look', 'big'], rounds: 5 },
        { items: SENT5.slice(0, 3), sight: SIGHT.slice(0, 4), rounds: 5 },
        { items: SENT5.slice(3, 6), sight: SIGHT.slice(4, 8), rounds: 5 }
      ] },
    { id: 'b2', name: 'Treat Island', mode: 'math', theme: 'island', title: 'Bonus: Treat Math Party', bonus: true, price: 120, side: 'math',
      levels: [
        { items: addFacts(10).concat(subFacts(10)), helper: true, rounds: 8 },
        { items: addFacts(15, 3), rounds: 8 },
        { items: addFacts(20, 4).concat(subFacts(20, (a, b) => a > 6)), rounds: 8 },
        { items: addFacts(10, 0, (a, b) => a === b), helper: true, rounds: 8 },
        { items: missAdd(10), helper: true, rounds: 8 },
        { items: subFacts(10), helper: true, rounds: 8 },
        { items: addFacts(20, 0, (a, b) => a + b === 10), rounds: 8 },
        { items: addFacts(20, 5, (a, b) => a + b > 10), rounds: 8 },
        { items: subFacts(20, (a, b) => a > 10), rounds: 8 },
        { items: addFacts(20).concat(subFacts(20), missAdd(20)), rounds: 8 }
      ] },
    { id: 'b3', name: 'Bone Bakery', mode: 'math', theme: 'bakery', title: 'Bonus: Bakery Math', bonus: true, price: 280, side: 'math',
      levels: [addFacts(8), addFacts(10), missAdd(10), addFacts(12), subFacts(12), addFacts(15), missAdd(15), subFacts(15), addFacts(20), addFacts(20).concat(subFacts(20), missAdd(20))].map((f, i) => ({ items: f, helper: i < 4, rounds: 8 })) },
    { id: 'b4', name: 'Puppy Library', mode: 'mix', theme: 'library', title: 'Bonus: Library Story Time', bonus: true, price: 280, side: 'reading',
      levels: range(0, 9).map(i => ({ items: SENT5.slice((i * 3) % 27, (i * 3) % 27 + 3), sight: SIGHT2.slice((i * 3) % 26, (i * 3) % 26 + 4), rounds: 5 })) },
    { id: 'b5', name: 'Star Kennel', mode: 'math', theme: 'galaxy', title: 'Bonus: Star Math Party', bonus: true, price: 450, side: 'math',
      levels: [addFacts(20, 0, (a, b) => a === b), missAdd(20), subFacts(20), addFacts(20), addFacts(20, 8), missAdd(20, (a, s) => s >= 10), subFacts(20, (a, b) => a >= 12), addFacts(20).concat(subFacts(20)), missAdd(20).concat(addFacts(20)), addFacts(20).concat(subFacts(20), missAdd(20))].map(f => ({ items: f, rounds: 8 })) },
    { id: 'b6', name: 'Comet Cove', mode: 'mix', theme: 'galaxy', title: 'Bonus: Comet Reading', bonus: true, price: 450, side: 'reading',
      levels: range(0, 9).map(i => ({ items: SENT4.concat(SENT5).slice((i * 3) % 60, (i * 3) % 60 + 3), sight: SIGHT.concat(SIGHT2).slice((i * 4) % 50, (i * 4) % 50 + 4), rounds: 5 })) },
    { id: 'b7', name: 'Squishy Garden', mode: 'word', theme: 'garden', title: 'Bonus: Garden Word Party', bonus: true, price: 600, side: 'reading', bossLast: true,
      levels: tenPick(BLEND.concat(FAMILY), 5) },
    { id: 'b8', name: 'Puzzle Pier', mode: 'story', theme: 'island', title: 'Bonus: Pier Puzzles', bonus: true, price: 600, side: 'math', bossLast: true,
      levels: range(0, 9).map(i => ({ items: [
        { prompt: 'Kim has 9 bones. She gets 4 more. How many?', ans: 13 },
        { prompt: 'There are 16 stars. 6 blow away. How many left?', ans: 10 },
        { prompt: '3 pups find 5 shells each. How many shells?', ans: 15 },
        { prompt: 'Max has 20 treats and eats 8. How many left?', ans: 12 }
      ], rounds: 6 })) }
  ];
  const ENDLESS = [
    { id: 'rE', name: 'Star Reader Circuit', mode: 'mix', theme: 'galaxy', title: 'Replayable Reader Mix', endless: true, side: 'reading', obstacles: 1, speed: 1.1,
      levels: range(0, 9).map(i => ({ items: SENT5.slice((i * 3) % 27, (i * 3) % 27 + 3), sight: SIGHT.concat(SIGHT2).slice((i * 5) % 50, (i * 5) % 50 + 4), rounds: 5 })) },
    { id: 'mE', name: 'Star Math Circuit', mode: 'math', theme: 'galaxy', title: 'Replayable Math Mix', endless: true, side: 'math', obstacles: 1, speed: 1.08,
      levels: [addFacts(10), subFacts(10), missAdd(10), addFacts(20, 0, (a, b) => a === b), addFacts(20), subFacts(20), missAdd(20), addFacts(20).concat(subFacts(20)), missAdd(20).concat(addFacts(10)), addFacts(20).concat(subFacts(20), missAdd(20))].map((f, i) => ({ items: f, helper: i < 3, rounds: 8 })) }
  ];
  const FREEPLAY = [
    { id: 'rF', name: 'Puppy Picnic', mode: 'mix', theme: 'park', title: 'Free Play Reading', freeplay: true, side: 'reading', obstacles: 0, speed: 0.82,
      levels: range(0, 9).map(i => ({ items: SENT4.slice((i * 3) % 30, (i * 3) % 30 + 3), sight: SIGHT.slice((i * 3) % 20, (i * 3) % 20 + 4), rounds: 4 })) },
    { id: 'mF', name: 'Star Nap', mode: 'math', theme: 'meadow', title: 'Free Play Math', freeplay: true, side: 'math', obstacles: 0, speed: 0.82,
      levels: [addFacts(10), subFacts(10), addFacts(10, 0, (a, b) => a === b), missAdd(10), addFacts(12), subFacts(12), addFacts(15), subFacts(15), addFacts(20), addFacts(10).concat(subFacts(10))].map(f => ({ items: f, helper: true, rounds: 6 })) }
  ];

  // helpers
  function sentWords(s) { return s.split(' '); }
  function wordKey(w) { return String(w).toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  const NUM_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'twenty-one', 'twenty-two', 'twenty-three', 'twenty-four', 'twenty-five', 'twenty-six', 'twenty-seven', 'twenty-eight', 'twenty-nine', 'thirty', 'thirty-one', 'thirty-two', 'thirty-three', 'thirty-four', 'thirty-five', 'thirty-six', 'thirty-seven', 'thirty-eight', 'thirty-nine', 'forty'];

  // ---------- characters & shop ----------
  const PUPS = [
    { id: 'golden', name: 'Golden Pup', price: 0, body: '#f4b24a', belly: '#ffe2a8', ear: '#d98a2b', ears: 'flop', bark: 'woof' },
    { id: 'corgi', name: 'Corgi', price: 40, body: '#f08a3c', belly: '#fff3e2', ear: '#d86d24', ears: 'point', bark: 'arf', short: 1 },
    { id: 'dalmatian', name: 'Dalmatian', price: 70, body: '#ffffff', belly: '#ffffff', ear: '#2b2b33', ears: 'flop', spots: '#2b2b33', bark: 'woof' },
    { id: 'beagle', name: 'Beagle', price: 100, body: '#c9803d', belly: '#fff6ea', ear: '#6b3d1e', ears: 'longflop', saddle: '#3d2a1e', bark: 'arf' },
    { id: 'husky', name: 'Husky', price: 150, body: '#8e9bb0', belly: '#ffffff', ear: '#5e6b80', ears: 'point', mask: 1, eye: '#4aa8ff', bark: 'woof' },
    { id: 'shiba', name: 'Shiba', price: 200, body: '#e9853a', belly: '#fff2df', ear: '#c96a22', ears: 'point', bark: 'yip', curl: 1 },
    { id: 'poodle', name: 'Poodle', price: 260, body: '#ffb6d5', belly: '#ffd8e8', ear: '#ff8fbf', ears: 'fluff', fluffy: 1, bark: 'yip' },
    { id: 'space', name: 'Space Pup', price: 350, body: '#8a6cff', belly: '#d9ceff', ear: '#5a3fd6', ears: 'flop', stars: 1, bark: 'arf' },
    { id: 'berry', name: 'Berry Pup', price: 500, body: '#ff6fa8', belly: '#ffd6ea', ear: '#e04888', ears: 'flop', bark: 'yip' },
    { id: 'mint', name: 'Mint Pup', price: 800, body: '#5ed6b0', belly: '#d8fff2', ear: '#2eae8a', ears: 'point', bark: 'arf' },
    { id: 'midnight', name: 'Midnight Pup', price: 1200, body: '#3a3358', belly: '#8a82b0', ear: '#241e3a', ears: 'flop', stars: 1, bark: 'woof' },
    { id: 'royal', name: 'Royal Pup', price: 2000, body: '#f0c14a', belly: '#fff3c0', ear: '#c9961e', ears: 'fluff', fluffy: 1, bark: 'woof' }
  ];
  const SQUISHIES = [
    { id: 'toastee', name: "Toastee S'more", say: "Toastee S'more!", price: 0, sound: 'squeak' },
    { id: 'doughnut', name: 'Doughnut', say: 'Doughnut!', price: 10, sound: 'boing' },
    { id: 'turkey', name: 'Turkey', say: 'Turkey!', price: 15, sound: 'gobble' },
    { id: 'bluekitty', name: 'Blue Kitty', say: 'Blue Kitty!', price: 20, sound: 'meow' },
    { id: 'creeper', name: 'Creeper', say: 'Creeper!', price: 25, sound: 'blip' },
    { id: 'caterpillar', name: 'Rainbow Caterpillar', say: 'Rainbow Caterpillar!', price: 10, sound: 'chirp' },
    { id: 'reindeer', name: 'Sleepy Reindeer', say: 'Sleepy Reindeer!', price: 12, sound: 'jingle' },
    { id: 'pumpkinpup', name: 'Pumpkin Pup', say: 'Pumpkin Pup!', price: 15, sound: 'yip' },
    { id: 'bat', name: 'Shadow Bat', say: 'Shadow Bat!', price: 18, sound: 'screech' },
    { id: 'bluealien', name: 'Blue Alien Buddy', say: 'Blue Alien Buddy!', price: 20, sound: 'warble' },
    { id: 'giraffe', name: 'Tall Giraffe', say: 'Tall Giraffe!', price: 22, sound: 'hum' },
    { id: 'boogie', name: 'Green Boogie', say: 'Green Boogie!', price: 25, sound: 'spooky' },
    { id: 'skull', name: 'Pumpkin King Skull', say: 'Pumpkin King Skull!', price: 28, sound: 'rattle' },
    { id: 'glitterkitty', name: 'Glitter Kitty', say: 'Glitter Kitty!', price: 30, sound: 'meow' },
    { id: 'snowycat', name: 'Snowy Cat', say: 'Snowy Cat!', price: 32, sound: 'purr' },
    { id: 'tigercat', name: 'Ginger Tiger Cat', say: 'Ginger Tiger Cat!', price: 35, sound: 'roar' },
    { id: 'littlealien', name: 'Little Green Alien', say: 'Little Green Alien!', price: 38, sound: 'warble' },
    { id: 'cocoa', name: 'Peppermint Cocoa', say: 'Peppermint Cocoa!', price: 40, sound: 'jingle' },
    { id: 'kiki', name: 'Kiki Tabby', say: 'Kiki Tabby!', price: 42, sound: 'meow' },
    { id: 'bluemush', name: 'Blue Mushroom', say: 'Blue Mushroom!', price: 45, sound: 'boing' },
    { id: 'dolphin', name: 'Dolphin', say: 'Dolphin!', price: 48, sound: 'whistle' },
    { id: 'octopus', name: 'Octopus', say: 'Octopus!', price: 50, sound: 'bloop' },
    { id: 'rainbowmush', name: 'Rainbow Mushroom', say: 'Rainbow Mushroom!', price: 55, sound: 'sparkle' },
    { id: 'duck', name: 'Puddles Duck', say: 'Puddles Duck!', price: 60, sound: 'quack' },
    { id: 'wendy', name: 'Wendy Frog', say: 'Wendy Frog!', price: 70, sound: 'boing', earn: { world: 'r13' } },
    { id: 'cam', name: 'Cam Cat', say: 'Cam Cat!', price: 80, sound: 'meow', earn: { world: 'm13' } },
    { id: 'claire', name: 'Claire Donut', say: 'Claire Donut!', price: 45, sound: 'squeak', earn: { world: 'r14' } },
    { id: 'ivy', name: 'Ivy Caterpillar', say: 'Ivy Caterpillar!', price: 45, sound: 'chirp', earn: { world: 'r15' } },
    { id: 'fabian', name: 'Fabian Mushroom', say: 'Fabian Mushroom!', price: 50, sound: 'boing', earn: { world: 'm15' } },
    { id: 'clicks', name: 'Clicks Dolphin', say: 'Clicks Dolphin!', price: 55, sound: 'whistle', earn: { world: 'm16' } },
    { id: 'ditsy', name: 'Ditsy Octopus', say: 'Ditsy Octopus!', price: 55, sound: 'bloop', earn: { world: 'm17' } },
    { id: 'darling', name: 'Darling Duck', say: 'Darling Duck!', price: 40, sound: 'quack', earn: { world: 'r16' } },
    { id: 'amanita', name: 'Amanita Mushroom', say: 'Amanita Mushroom!', price: 50, sound: 'sparkle', earn: { world: 'm14' } },
    { id: 'meowkitty', name: 'Meow Kitty', say: 'Meow Kitty!', price: 48, sound: 'meow', earn: { world: 'r17' } },
    { id: 'bee', name: 'Minecraft Bee', say: 'Minecraft Bee!', price: 90, sound: 'chirp', earn: { world: 'm18' } },
    { id: 'aspen', name: 'Aspen Turkey', say: 'Aspen Turkey!', price: 42, sound: 'gobble', earn: { world: 'r18' } },
    { id: 'vivi', name: 'Vivi Rainbow', say: 'Vivi Rainbow!', price: 65, sound: 'sparkle', earn: { world: 'r19' } },
    { id: 'amazonia', name: 'Amazonia Dolphin', say: 'Amazonia Dolphin!', price: 58, sound: 'whistle', earn: { world: 'm19' } },
    { id: 'hedgie', name: 'Hedgie Hedgehog', say: 'Hedgie Hedgehog!', price: 52, sound: 'yip', earn: { world: 'r20' } },
    { id: 'airy', name: 'Airy Avocado', say: 'Airy Avocado!', price: 46, sound: 'squeak', earn: { world: 'm20' } },
    { id: 'ax', name: 'Ax Axolotl', say: 'Ax Axolotl!', price: 62, sound: 'bloop', earn: { freeplay: 'rF' } },
    { id: 'chomps', name: 'Chomps Shark', say: 'Chomps Shark!', price: 68, sound: 'roar', earn: { freeplay: 'mF' } },
    { id: 'scales', name: 'Scales Alligator', say: 'Scales Alligator!', price: 72, sound: 'hum', earn: { world: 'b7' } },
    { id: 'meowchi', name: 'Blue Meowchi', say: 'Blue Meowchi!', price: 75, sound: 'meow', earn: { world: 'b8' } }
  ];
  const HATS = [
    { id: 'none', name: 'No Hat', price: 0 },
    { id: 'bowtie', name: 'Bow Tie', price: 25 },
    { id: 'shades', name: 'Cool Shades', price: 35 },
    { id: 'propeller', name: 'Propeller Hat', price: 60 },
    { id: 'crown', name: 'Crown', price: 90 },
    { id: 'cape', name: 'Superhero Cape', price: 120 },
    { id: 'helmet', name: 'Astronaut Helmet', price: 160 },
    { id: 'party', name: 'Party Hat', price: 220 },
    { id: 'flower', name: 'Flower Crown', price: 360 },
    { id: 'wizard', name: 'Wizard Hat', price: 550 },
    { id: 'phones', name: 'Star Headphones', price: 800 },
    { id: 'bandana', name: 'Hero Bandana', price: 1100 },
    { id: 'halo', name: 'Golden Halo', price: 1800 }
  ];
  const TRAILS = [
    { id: 'none', name: 'Sparkle Dust', price: 0 },
    { id: 'paws', name: 'Paw Prints', price: 25 },
    { id: 'notes', name: 'Music Notes', price: 50 },
    { id: 'stars', name: 'Star Sparkles', price: 80 },
    { id: 'rainbow', name: 'Rainbow', price: 120 },
    { id: 'bones', name: 'Bone Trail', price: 200 },
    { id: 'hearts', name: 'Heart Trail', price: 350 },
    { id: 'bubbles', name: 'Bubble Trail', price: 600 },
    { id: 'confetti', name: 'Confetti Trail', price: 1000 },
    { id: 'firefly', name: 'Firefly Glow', price: 1600 }
  ];

  const PHRASES = {
    welcome: "Welcome to Dog Dash! Let's go, pup!", reading: 'Reading Dash!', math: 'Math Dash!', shop: 'Pick your goodest pup!',
    catch_letter: 'Catch the letter', spell: "Let's spell", build: 'Build the sentence!', find_word: 'Find the word', catch_number: 'Catch the number',
    what_is: 'What is', plus: 'plus', plus_what_makes: 'plus what makes', minus: 'minus', equals: 'equals', says: 'says', missing: 'What number is missing?',
    oops_0: 'Oops, try again!', oops_1: 'Almost! Try again!', oops_2: 'Not that one. Try again!',
    praise_0: 'Woof! Awesome!', praise_1: 'Great job!', praise_2: 'You did it!', praise_3: 'Super pup!', praise_4: 'Wow, nice catch!', praise_5: 'Pawsome!',
    checkpoint: 'Checkpoint!', level_done: 'Level complete! You did it!', new_world: 'A new world is open!', again: 'Here it comes again!',
    bonk: "Bonk! Back to the checkpoint!", unlocked: 'Unlocked!', looking_good: 'Looking good!', need_stars: 'Collect more stars to get this one!',
    badge: 'You earned a mastery badge!', three_stars: 'Three stars! Amazing!', read_it: "Let's read it!", ready: 'Ready? Go!',
    squishy_cheer: 'Go go go! You can do it!', sideways: 'Turn me sideways!', red_star: 'Red star!', red_all: 'You found all three red stars!', red_two: 'Two red stars!', perfect: 'Perfect run!', jump_tip: 'Tap to jump! Tap again to jump higher!', locked_level: 'Finish the level before to open this one!', bonus_open: 'A bonus world is open!',
    finish_world: 'You finished this world!', portal_locked: 'Finish every level to open the portal!',
    boss: 'Boss level! Catch the answers!', power_bone: 'Power bone!', free_play: 'Free play! Take your time.',
    squish_gift: 'A new squishy friend joined you!', catch_shape: 'Catch the shape', catch_time: 'What hour is it?',
    catch_coin: 'How many cents?', word_problem: 'Listen to the story', place_value: 'Tens and ones',
    compare: 'Which number?'
  };
  READING.concat(MATH, BONUS, ENDLESS, FREEPLAY).forEach(w => { PHRASES['world_' + w.id] = w.name + '!'; });
  PHRASES.geography = 'Geography Dash!';
  PUPS.forEach(p => { PHRASES['pup_' + p.id] = p.name + '!'; });
  SQUISHIES.forEach(q => { PHRASES['sq_' + q.id] = q.say; });
  HATS.concat(TRAILS).forEach(h => { if (h.id !== 'none') PHRASES['item_' + h.id] = h.name + '!'; });
  const SONGS_FOR = {
    done: 'weasel', map: 'entertainer', shop: 'cancan',
    r1: 'bingo', r2: 'macdonald', r3: 'wheels', r4: 'twinkle', r5: 'happy',
    r6: 'mary', r7: 'london', r8: 'frere', r9: 'susanna', r10: 'mountain',
    r11: 'oldman', r12: 'skip', rE: 'saints',
    m1: 'rowboat', m2: 'yankee', m3: 'jingle', m4: 'tell',
    m5: 'clementine', m6: 'railroad', m7: 'lou', m8: 'polly',
    m9: 'home', m10: 'buffalo', m11: 'turkey', m12: 'shortnin', mE: 'grace',
    b1: 'spider', b2: 'camptown', b3: 'muffin', b4: 'rowboat', b5: 'twinkle', b6: 'happy',
    b7: 'mary', b8: 'camptown',
    r13: 'bingo', r14: 'macdonald', r15: 'wheels', r16: 'twinkle', r17: 'happy', r18: 'mary', r19: 'london', r20: 'skip',
    m13: 'rowboat', m14: 'yankee', m15: 'jingle', m16: 'tell', m17: 'clementine', m18: 'railroad', m19: 'lou', m20: 'home',
    rF: 'saints', mF: 'grace'
  };
  const GEO = (typeof module !== 'undefined') ? require('./geo.js') : root.DD_GEO;
  const GEOGRAPHY = GEO.GEOGRAPHY;
  ENDLESS.push.apply(ENDLESS, GEO.ENDLESS);
  FREEPLAY.push.apply(FREEPLAY, GEO.FREEPLAY);
  Object.assign(PHRASES, GEO.PHRASES);
  Object.assign(SONGS_FOR, GEO.SONGS_FOR);
  READING.concat(MATH, BONUS, ENDLESS, FREEPLAY, GEOGRAPHY).forEach(w => { PHRASES['world_' + w.id] = w.name + '!'; });
  const D = { SONGS_FOR, PHRASES, LETTERS, LETTER_EMOJI, EMOJI, CVC, BIG, MAGICE, DIGRAPH, COMPOUND, TWOSYL, LONGV, BLEND, FAMILY, RHYME, SENT4, SENT5, SENT6, SIGHT, SIGHT2, SHAPES, READING, MATH, GEOGRAPHY, BONUS, ENDLESS, FREEPLAY, PUPS, SQUISHIES, HATS, TRAILS, NUM_WORDS, sentWords, wordKey, GEO_ITEMS: GEO.ITEMS, GEO_SAY: GEO.SAY, geoItem: GEO.item };
  if (typeof module !== 'undefined') module.exports = D; else root.DD_DATA = D;
})(this);
