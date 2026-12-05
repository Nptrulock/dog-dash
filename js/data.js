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
    planet: '🪐', monkey: '🐵', turtle: '🐢', rabbit: '🐰', garden: '🌷', bridge: '🌉', orange: '🍊', cookie: '🍪', flower: '🌸'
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
  const SENT4 = [
    'THE DOG CAN RUN', 'A BIG CAT SAT', 'MY PUP HAS A HAT', 'I SEE A BUG',
    'THE SUN IS HOT', 'WE CAN HOP', 'THE PIG IS BIG', 'I LIKE MY DOG',
    'THE RED BUS GOES FAST', 'THE CAT IS ON THE MAT', 'MY HAT IS RED', 'THE FROG CAN JUMP',
    'WE LOVE TO PLAY', 'THE DUCK SAYS QUACK', 'I CAN SEE THE MOON', 'THE BIRD CAN FLY',
    'A PUP NAPS IN THE SUN', 'LOOK AT THE BIG STAR', 'THE BUG IS ON A LOG', 'I HAVE A BLUE BALL',
    'DAD CAN RUN FAST', 'MOM HAS A CAKE', 'THE TREE IS TALL', 'MY DOG LIKES BONES',
    'WE GO TO THE PARK', 'THE FISH IS IN THE TUB', 'I AM SO HAPPY', 'SIT DOWN PUP',
    'THE KITTEN IS SOFT', 'A FOX CAN DIG', 'THE BEE IS YELLOW', 'MY PUP SAYS WOOF'
  ];
  const SENT5 = [
    'THE HAPPY DOG RUNS TO THE PARK', 'MY BIG RED BUS GOES VERY FAST', 'THE LITTLE FROG JUMPS INTO THE POND',
    'I CAN READ A BOOK WITH MY DAD', 'THE ROCKET FLIES UP TO THE MOON', 'WE PLAY BALL IN THE BACKYARD',
    'THE DRAGON LIVES IN A BIG CASTLE', 'MY PUPPY LIKES TO DIG IN THE SAND', 'THE BLUE KITTY IS SLEEPING ON THE BED',
    'WESLEY CAN READ BIG WORDS', 'THE TURKEY HAS PRETTY FEATHERS', "WE ATE A YUMMY S'MORE BY THE FIRE",
    'THE CREEPER IS GREEN AND BLOCKY', 'A RAINBOW IS IN THE SKY TODAY', 'THE TRAIN GOES UP THE BIG HILL',
    'I SEE THREE DUCKS IN THE WATER', 'MY DOG CAN CATCH THE BALL', 'THE STARS ARE BRIGHT AT NIGHT',
    'WE LIKE TO SWIM AT THE BEACH', 'THE MONKEY ATE A BIG BANANA', 'MOM AND DAD LOVE ME SO MUCH',
    'THE TURTLE IS SLOW BUT HAPPY', 'I PUT ON MY HAT AND COAT', 'THE PUPPY WAGS HIS TAIL'
  ];
  const SIGHT = ['the', 'and', 'is', 'you', 'said', 'was', 'are', 'have', 'like', 'see', 'look', 'come', 'here', 'play', 'went', 'what', 'where', 'they', 'she', 'he', 'we', 'my', 'can', 'big', 'go', 'to', 'for', 'with', 'jump', 'run'];

  // ---------- level generators (deterministic content per level) ----------
  const LETTER_GROUPS = ['abc', 'defg', 'hijk', 'lmno', 'pqrs', 'tuvw', 'xyz', 'abcdefghijklmnopqrstuvwxyz'];
  function range(a, b) { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; }
  function addFacts(maxSum, minA, filt) { const r = []; for (let a = minA || 0; a <= maxSum; a++) for (let b = 0; a + b <= maxSum; b++) if (a + b >= 1 && (!filt || filt(a, b))) r.push(['+', a, b]); return r; }
  function subFacts(maxA, filt) { const r = []; for (let a = 1; a <= maxA; a++) for (let b = 0; b <= a; b++) if (!filt || filt(a, b)) r.push(['-', a, b]); return r; }

  const READING = [
    { id: 'r1', name: 'Sunny Backyard', mode: 'letter', theme: 'backyard', title: 'Letter & Phonics Dash',
      levels: LETTER_GROUPS.map((g, i) => ({ items: g.split(''), lower: i >= 6, rounds: i === 7 ? 8 : 6 })) },
    { id: 'r2', name: 'Puppy Park', mode: 'word', theme: 'park', title: 'CVC Word Builder',
      levels: [CVC[0], CVC[1], CVC[2], CVC[3], CVC[4], CVC[0].concat(CVC[1]), CVC[2].concat(CVC[3]), [].concat(...CVC)].map(w => ({ items: w, rounds: 5 })) },
    { id: 'r3', name: 'Cozy Living Room', mode: 'word', theme: 'living', title: 'Blends & Big Words', obstacles: 1,
      levels: BIG.map((w, i) => ({ items: w, rounds: i < 4 ? 5 : 4 })) },
    { id: 'r4', name: 'Starlight City', mode: 'sentence', theme: 'city', title: 'Sentence Dash', obstacles: 1,
      levels: range(0, 7).map(i => ({ items: SENT4.slice(i * 4, i * 4 + 4), rounds: 4 })) },
    { id: 'r5', name: 'Rainbow Clouds', mode: 'mix', theme: 'clouds', title: 'Super Reader Mix', obstacles: 2, speed: 1.15,
      levels: range(0, 7).map(i => ({ items: SENT5.slice(i * 3, i * 3 + 3), sight: SIGHT.slice((i * 4) % 26, (i * 4) % 26 + 4), rounds: 5 })) }
  ];
  const MATH = [
    { id: 'm1', name: 'Number Meadow', mode: 'number', theme: 'meadow', title: 'Number Catch 1–20',
      levels: [[1, 5], [1, 5], [6, 10], [1, 10], [11, 15], [16, 20], [11, 20], [1, 20]].map(([a, b], i) => ({ items: range(a, b), dots: b <= 10, rounds: 6 })) },
    { id: 'm2', name: 'Bone Beach', mode: 'math', theme: 'beach', title: 'Puppy Addition',
      levels: [addFacts(3), addFacts(5), addFacts(9, 0, (a, b) => b === 1), addFacts(6), addFacts(10, 0, (a, b) => a === b), addFacts(8), addFacts(10, 0, (a, b) => a + b >= 6), addFacts(10)].map(f => ({ items: f, helper: true, rounds: 10 })) },
    { id: 'm3', name: 'Snowy Hills', mode: 'math', theme: 'snow', title: 'Puppy Subtraction', obstacles: 1,
      levels: [subFacts(3), subFacts(5), subFacts(10, (a, b) => b === 1), subFacts(6), subFacts(10, (a, b) => b === a || b === 0), subFacts(8), subFacts(10, (a, b) => a >= 6), subFacts(10)].map(f => ({ items: f, helper: true, rounds: 10 })) },
    { id: 'm4', name: 'Candy Kingdom', mode: 'math', theme: 'candy', title: 'Super Math Dash', obstacles: 2, speed: 1.1,
      levels: [addFacts(15, 5, (a, b) => a + b > 10), subFacts(15, (a, b) => a > 10), addFacts(20, 5, (a, b) => a + b > 10), subFacts(20, (a, b) => a > 10),
        addFacts(12).concat(subFacts(12)), addFacts(20, 10), subFacts(20, (a, b) => a >= 12 && b <= 9), addFacts(20, 4, (a, b) => a + b > 8).concat(subFacts(20, (a, b) => a > 8))].map((f, i) => ({ items: f, helper: i < 4, rounds: 10 })) }
  ];
  const BONUS = [
    { id: 'b1', name: 'Squishy Playground', mode: 'mix', theme: 'playground', title: 'Bonus: Squishy Word Party', bonus: true, price: 120, side: 'reading',
      levels: [{ items: ['THE BLUE KITTY CAN WINK', 'TURKEY SAYS GOBBLE', 'I LOVE MY SQUISHY FRIENDS'], sight: ['the', 'can', 'my', 'see'], rounds: 5 },
        { items: ['CREEPER IS GREEN', 'DOUGHNUT IS PURPLE', "TOASTEE IS A S'MORE"], sight: ['is', 'you', 'look', 'like'], rounds: 5 },
        { items: ['WE ALL GO DASH', 'MY PUP AND MY KITTY PLAY', 'THE SQUISHY FRIENDS CHEER'], sight: ['we', 'all', 'go', 'and'], rounds: 5 }] },
    { id: 'b2', name: 'Treat Island', mode: 'math', theme: 'island', title: 'Bonus: Treat Math Party', bonus: true, price: 120, side: 'math',
      levels: [{ items: addFacts(10).concat(subFacts(10)), helper: true, rounds: 8 }, { items: addFacts(15, 3), rounds: 8 }, { items: addFacts(20, 4).concat(subFacts(20, (a, b) => a > 6)), rounds: 8 }] }
  ];
  // helpers
  function sentWords(s) { return s.split(' '); }
  function wordKey(w) { return String(w).toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  const NUM_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];

  // ---------- characters & shop ----------
  const PUPS = [
    { id: 'golden', name: 'Golden Pup', price: 0, body: '#f4b24a', belly: '#ffe2a8', ear: '#d98a2b', ears: 'flop', bark: 'woof' },
    { id: 'corgi', name: 'Corgi', price: 40, body: '#f08a3c', belly: '#fff3e2', ear: '#d86d24', ears: 'point', bark: 'arf', short: 1 },
    { id: 'dalmatian', name: 'Dalmatian', price: 70, body: '#ffffff', belly: '#ffffff', ear: '#2b2b33', ears: 'flop', spots: '#2b2b33', bark: 'woof' },
    { id: 'beagle', name: 'Beagle', price: 100, body: '#c9803d', belly: '#fff6ea', ear: '#6b3d1e', ears: 'longflop', saddle: '#3d2a1e', bark: 'arf' },
    { id: 'husky', name: 'Husky', price: 150, body: '#8e9bb0', belly: '#ffffff', ear: '#5e6b80', ears: 'point', mask: 1, eye: '#4aa8ff', bark: 'woof' },
    { id: 'shiba', name: 'Shiba', price: 200, body: '#e9853a', belly: '#fff2df', ear: '#c96a22', ears: 'point', bark: 'yip', curl: 1 },
    { id: 'poodle', name: 'Poodle', price: 260, body: '#ffb6d5', belly: '#ffd8e8', ear: '#ff8fbf', ears: 'fluff', fluffy: 1, bark: 'yip' },
    { id: 'space', name: 'Space Pup', price: 350, body: '#8a6cff', belly: '#d9ceff', ear: '#5a3fd6', ears: 'flop', stars: 1, bark: 'arf' }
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
    { id: 'duck', name: 'Puddles Duck', say: 'Puddles Duck!', price: 60, sound: 'quack' }
  ];
  const HATS = [
    { id: 'none', name: 'No Hat', price: 0 },
    { id: 'bowtie', name: 'Bow Tie', price: 25 },
    { id: 'shades', name: 'Cool Shades', price: 35 },
    { id: 'propeller', name: 'Propeller Hat', price: 60 },
    { id: 'crown', name: 'Crown', price: 90 },
    { id: 'cape', name: 'Superhero Cape', price: 120 },
    { id: 'helmet', name: 'Astronaut Helmet', price: 160 }
  ];
  const TRAILS = [
    { id: 'none', name: 'Sparkle Dust', price: 0 },
    { id: 'paws', name: 'Paw Prints', price: 25 },
    { id: 'notes', name: 'Music Notes', price: 50 },
    { id: 'stars', name: 'Star Sparkles', price: 80 },
    { id: 'rainbow', name: 'Rainbow', price: 120 }
  ];

  const PHRASES = {
    welcome: "Welcome to Dog Dash! Let's go, pup!", reading: 'Reading Dash!', math: 'Math Dash!', shop: 'Pick your goodest pup!',
    catch_letter: 'Catch the letter', spell: "Let's spell", build: 'Build the sentence!', find_word: 'Find the word', catch_number: 'Catch the number',
    what_is: 'What is', plus: 'plus', minus: 'minus', equals: 'equals', says: 'says',
    oops_0: 'Oops, try again!', oops_1: 'Almost! Try again!', oops_2: 'Not that one. Try again!',
    praise_0: 'Woof! Awesome!', praise_1: 'Great job!', praise_2: 'You did it!', praise_3: 'Super pup!', praise_4: 'Wow, nice catch!', praise_5: 'Pawsome!',
    checkpoint: 'Checkpoint!', level_done: 'Level complete! You did it!', new_world: 'A new world is open!', again: 'Here it comes again!',
    bonk: "Bonk! Back to the checkpoint!", unlocked: 'Unlocked!', looking_good: 'Looking good!', need_stars: 'Collect more stars to get this one!',
    badge: 'You earned a mastery badge!', three_stars: 'Three stars! Amazing!', read_it: "Let's read it!", ready: 'Ready? Go!',
    squishy_cheer: 'Go go go! You can do it!', sideways: 'Turn me sideways!', red_star: 'Red star!', red_all: 'You found all three red stars!', red_two: 'Two red stars!', perfect: 'Perfect run!', jump_tip: 'Tap to jump! Tap again to jump higher!', locked_level: 'Finish the level before to open this one!', bonus_open: 'A bonus world is open!'
  };
  READING.concat(MATH, BONUS).forEach(w => { PHRASES['world_' + w.id] = w.name + '!'; });
  PUPS.forEach(p => { PHRASES['pup_' + p.id] = p.name + '!'; });
  SQUISHIES.forEach(q => { PHRASES['sq_' + q.id] = q.say; });
  HATS.concat(TRAILS).forEach(h => { if (h.id !== 'none') PHRASES['item_' + h.id] = h.name + '!'; });
  const SONGS_FOR = { done: 'weasel', map: 'entertainer', shop: 'cancan', r1: 'bingo', r2: 'macdonald', r3: 'wheels', r4: 'twinkle', r5: 'happy', m1: 'rowboat', m2: 'yankee', m3: 'jingle', m4: 'tell', b1: 'spider', b2: 'camptown' };
  const D = { SONGS_FOR, PHRASES, LETTERS, LETTER_EMOJI, EMOJI, CVC, BIG, SENT4, SENT5, SIGHT, READING, MATH, BONUS, PUPS, SQUISHIES, HATS, TRAILS, NUM_WORDS, sentWords, wordKey };
  if (typeof module !== 'undefined') module.exports = D; else root.DD_DATA = D;
})(this);
