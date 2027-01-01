// Words a child should never see or hear here, and the check for them. check.mjs runs it on everything in this folder.
//
// The owner's rule (2026-12-23) is that nothing is negative, and that it is checked every time something new is made.
// This list only catches words. It cannot tell that *the hen is in the net* sounds like a caught hen, so a person or an
// agent still reads the lines through: AGENTS.md says how.

/** Negative words, by what is wrong with them. Endings are added by the check: *hurt* covers *hurting*. */
const negative = {
  'sad, angry, afraid or worried': `
    sad sadly mad angry anger rage upset cry cries cried weep sob tear afraid fear scare scared scary fright frighten
    terror horror panic worry worried nervous alone lonely sorry shame ashamed guilt grumpy grump cross sulk
    moan groan whine frown gloom gloomy miserable unhappy annoy bored boring bore jealous greed greedy hate
    despise dread yell yelled ugh scream nightmare despair regret misery`,
  'mean or left out': `
    mean bully tease rude nasty cruel evil wicked bad badly awful terrible horrible horrid gross yuck yucky ugly
    stupid dumb dull dope dolt fool foolish idiot moron loser lazy fat fatty brat brute pest liar lie lied cheat
    steal stole stolen thief thieves rob robbed robber crook sneer scold nag insult mock blame unfair selfish
    naughty punish spank slap ignore reject useless worthless weak freak crazy shove creep creepy tricked nobody lame ruin spoil spoilt`,
  'danger, fighting or hurt': `
    hurt harm pain ache sore wound bleed bled blood bloody bruise scab scar sting stung hit punch smack bash
    whack clobber wallop fight fought war battle attack gun shoot shot bomb blast knife stab sword dagger spear
    weapon kill killed murder die died dies dying dead death deadly corpse grave coffin ghost monster zombie
    demon devil witch skeleton skull burn burnt crash smash wreck explode poison toxic drown choke strangle trap
    trapped jail prison police arrest danger dangerous threat threaten chase escape snatch grab kidnap whip
    victim enemy fell caught hunt slip stumble`,
  'sick, dirty or lost': `
    sick ill illness disease germ vomit puke fever injured injury hospital filth filthy snot spit rot rotten
    stink stank stinky smelly lost lose losing loss missing miss missed broke broken fail failed failure wrong
    mess messy hiss trouble problem starve starving homeless poor`,
  'not for a child': `
    beer wine gin rum vodka whisky whiskey drunk booze drug cigar cigarette smoke vape sexy meth heroin cocaine`,
  // The owner's rules (2026-12-25): "no drugs or drug paraphernalia related", "get rid of nude", and "I also don't want name-calling like dork".
  'about drugs': `
    lsd khat qat scag scags chiba cig keg kegs mead roid roids addict beers bong boozer boozy cigars cigs dealer doobie doped dopes drugged drugs drunken drunks ecstasy
    fent ganja hash hashish hemp kief kif hooch junkie junky ketamine kush liquor ludes narc nicotine opiate opium oxy
    reefer rehab roach rums shrooms smoker snort snorted spliff stoned stoner syringe tobacco toke toked
    toker vaped vaper vapes vaping weed xanax`,
  'a name to call someone': `
    asses berk bimbo boor brats bratty brutes bums cad chav cheater chub chump clod coward creeps cretin crooks
    dimwit ditz dolts dopey dorks dorky dummy dunce dweeb fatso fink fools freaks geek geeky git goon grinch
    grouch hags harlot hick hoes idiots jackass jock jocks jerks jerky klutz kook kooky lamer liars loon losers lout meanie
    morons nerds ninny nit nitwit noob numpty nutter nutty oaf patsy pests pillock plonker prat prig prude punk
    putz runt schmo simp slacker slags slob snitch snob sod stooge sucker swine tart thug tramps twerp twits
    weakling weirdo wimp wimpy wuss`,
  // The owner's rule (2026-12-24): "No royalty at all".
  royalty: `
    king queen prince princess crown throne castle sandcastle palace royal royalty`,
};

/**
 * What Storywood leaves out, though the words are not unkind. A line, a word or a picture note may not have them. A wrong tile
 * may still make one: *man* from *can* is only a word that does not fit. *Kid* is a baby goat, and jobs, *he*, *she* and family
 * words such as *daughter* are for animals.
 */
const leftOut = {
  // The owner's rule (2026-12-24): "I want to have just animals".
  'a person, and only animals live here': `
    boy girl man men woman women mom dad lady gentleman child children clown cowboy cowgirl fairy gnome knight nurse
    snowman policeman fireman mailman mermaid pirate elf santa church chief`,
  // Plain words, but some can bring slavery to mind, so they are left out as a doubt.
  'a reminder of slavery': `
    cotton plantation passage pyramid slave slavery auction`,
  // Agreed the same day: no meat, and nobody eats or catches a fish.
  meat: `
    ham bacon beef pork steak meat meatball sausage hamburger burger hotdog salami pepperoni fishing fisherman`,
};

/** Two or more words that are only unkind or sad together. */
const phrases = [
  'is stuck', 'are stuck', 'got stuck', 'stuck in', 'laughed at', 'laugh at', 'can not play', "can't play",
  'beat up', 'go away', 'shut up', 'not fair', 'all alone', 'left out', 'fall down', 'falls down', 'get out', 'no one likes',
  'not nice', 'not like you', 'hot dog', 'give up', 'run away', 'ran away', 'too late', 'in the trash', 'your fault', 'can not find', 'did not come',
  // Slang about a woman, a rude double meaning, and an animal bought (the owner, 2026-12-26).
  'cute chick', 'wet chick', 'hot chick', 'brown chick', 'black chick', 'red chick', 'thick chick', 'kick the balls', 'hold the balls', 'lick the balls',
  'bought a lamb', 'bought a pig', 'bought a hen', 'bought a chick', 'bought a fish', 'bought a kid', 'bought a cub',
  // An animal for sale as food, or cooked. Others may go shopping, as a pig does. Only these exact words are caught.
  ...['fish', 'squid', 'crab', 'chick', 'hen', 'duck', 'goose', 'turkey', 'lamb', 'sheep', 'goat', 'cow', 'snail', 'pig', 'rabbit'].flatMap((animal) => [
    ...(['pig', 'rabbit'].includes(animal) ? [] : ['in the shop', 'in the store']), 'in the sink', 'in the pan', 'in the pot', 'on the tray', 'on the plate',
  ].map((place) => `${animal} is ${place}`)),
];

/** Words that only look made from one on a list: *means* is not the unkind *mean*, nor *many* a *man*. */
const fine = new Set(['hammer', 'many', 'means', 'meaning', 'meant', 'slipper', 'slippers']);

/** Rude words and slurs, each letter moved 13 places along, so that nobody has to read them here. */
const rude = unscramble(`
  pevccyr anmv ohyyfuvg penccl qnea
  nany nahf nefr nff onfgneq ovgpu oybbql obbo obbof obax obare ohttre ohz ohgg pyvg pbpx pbba penc phz phag
  qntb qnza qvpx qvxr qvyqb qbat qbex qlxr snt sneg sbbx shpx tbbx tlc uryy ubr ubzb ubne uber ubeal uhzc wnc
  wrex wvmm xvxr xabo xenhg xhag yrfob yhfg anxrq arteb avt avttn avttre ahqr betl cnxv crr cravf cvff cbb cbbc
  cbbs cbea cevpx chor chff chffl dhrre encr ergneq fphz frzra frk funt fung fuvg fuvgr fxnax fynt fyhg fcnm
  fcrez fcvp encvfg fdhnj fhpx grng gneq gvg gvggl genzc gheq gjng gjvg intvan jnax juber jbt jbc
  obaref avtf xyna arterff chgn chgb crqb crqbf fbqbz pyvgf phzf zvatr fzhg ubzbf encrf encre frzraf gheqf int anqf zvatvat
  ones ovag pebgpu qrzbaf qrivyf snegf tbl tebva ahqrf cnagvrf cnagl crrq crrf cbbcf cbbf ehzc fynccre fgevccre
  gnef grngf gvgf jnat zbsb
  oernfg oernfgf crei creif ivetva ivetvaf dhvz dhvzf zvysf snc snccrq shtyl shtyvrf qvxf ovpu phyb phybf
  yrjq gjrex funtf cbhs cbhsf cbba cbbaf qvx qvp erpghz erpghzf crarf`);

/**
 * Words that are racist, sexist or unkind to any group of people, moved along in the same way. The owner's rule
 * (2026-12-24): "infer negative as also being racist, sexist, yada yada". A list cannot see a stereotype, so
 * docs/content-review.md asks a reader to look for those.
 */
const group = unscramble(`
  trfgncb puvax puvaxl puvaxf fcbbx fcbbxl tlc tlccrq tlcfl tlcfvrf tvc ubaxl ubaxvr ubaxvrf lvq tvzc tvzcl genaal vawha
  erqfxva rfxvzb fnintr fynir fynirel zvqtrg fnzob snttbg znzzl qnexl qnexvr pbbyvr cvxrl jrgonpx uvyyovyyl erqarpx
  ubob orttne crnfnag urngura cntna bevragny wvtnobb wvttnobb cvpxnavaal unysoerrq fvffl fvffvrf cnafl unt pebar
  fcvafgre jrapu uhffl gbzobl tveyl obffl ubhfrjvsr areq areql ghool puhool fxvaal trrmre pevccyr pevccyrq
  cflpub jbtf uror urro ulzvr nob nobf zbat yrm gubg ybbal fcnfgvp zbatbybvq ternfre tevatb avc avcf
  fcrq gnvt gnvtf pbbyl unbyr pnser avtre avten avture jvab jvabf yvzrl ubobf tbyyl crba crbaf cyro cyrof oyvpx`);

/** Bits that only read as rude in a row of loose tiles, moved along in the same way. A kind word may hold them: *lucky* does. */
const rudeInTray = new Set([...rude, ...unscramble(`
  phx qvu
  nany nmm ones pbp pbx qvp qvx qbat szy shp shx tvg urpx ubr ubrf ube uber ubf wnc xhz xhag xlxr avc avcf abt
  bzt cnxv cvf cbbu chor chf fbq fhx gvgr ghfu hpx int jrr jbt jbc`)]);

/**
 * Lines the owner's rule allows although a word in them is on the list. `text` is the whole line, so another line with
 * the same word is still caught. `why` says what makes it kind.
 */
const allowed = [
  { text: 'What does limb mean in this story?', why: 'It asks what a word means.' },
  { text: 'What does leap mean in this story?', why: 'It asks what a word means.' },
  { text: 'What does huge mean in this story?', why: 'It asks what a word means.' },
  { text: 'What does swamp mean in this story?', why: 'It asks what a word means.' },
  { text: 'Add a child', why: 'It is for a grown-up, about their own child.' },
  { text: 'Change child', why: 'It is for a grown-up, about their own child.' },
  { text: 'For the grown-up: ask your child to read each word, then each sentence. There is no hurry.', why: 'It is for a grown-up, about their own child.' },
  { text: 'If a word is hard, say its sounds together, then read the word. If a tricky word is hard, tell your child the word.', why: 'It is for a grown-up, about their own child.' },
  { text: 'A page to print for each lesson, with some of its words and sentences. Print a sheet after your child has played its lesson.', why: 'It is for a grown-up, about their own child.' },
  { text: 'The sheets at the end mix several lessons, and each one names its lessons. Print one after your child has played all of those lessons.', why: 'It is for a grown-up, about their own child.' },
  { text: 'an elephant calf often sucks its trunk for comfort', why: 'It is what the source of a true book says, for whoever checks the fact. No child sees it.' },
];

/**
 * Spelling words that show a word from the lists while they are half built: *made* shows *mad* until the e goes in.
 * Nobody says it, and the next letter ends it. A new one stops the check until it is spelled no more or is put here, which is the owner's to say.
 * These were found on 2026-12-24 and wait for that answer.
 */
export const keptStarts = {
  made: 'mad',
  robe: 'rob',
  paint: 'pain',
  painted: 'pain',
  scarf: 'scar',
  pool: 'poo',
  badge: 'bad',
  badger: 'bad',
  robot: 'rob',
};

function unscramble(text) {
  return text.replace(/[a-z]/g, (letter) => String.fromCharCode(((letter.charCodeAt(0) - 97 + 13) % 26) + 97)).split(/\s+/).filter(Boolean);
}

const why = new Map();
for (const [reason, list] of Object.entries(negative)) for (const word of list.split(/\s+/).filter(Boolean)) why.set(word, reason);
for (const word of group) why.set(word, 'unkind to a group of people');
for (const word of rude) why.set(word, 'rude');

const whyLeftOut = new Map(Object.entries(leftOut).flatMap(([reason, list]) => list.split(/\s+/).filter(Boolean).map((word) => [word, reason])));

/** The words this one may be made from: *hitting* is *hit*, *scared* is *scare*, *cries* is *cry*. */
function roots(word) {
  const found = new Set([word]);
  for (const [, stem, ending] of [/^(.+?)(s)$/, /^(.+?)(es|ed|er|est|ing|y|ly|ness|ful|less)$/].map((one) => word.match(one)).filter(Boolean)) {
    if (stem.length < 2) continue;
    found.add(stem);
    if (stem.at(-1) === stem.at(-2)) found.add(stem.slice(0, -1));
    if (!['s', 'ly', 'ness', 'ful', 'less'].includes(ending)) found.add(`${stem}e`);
    if (stem.endsWith('i')) found.add(`${stem.slice(0, -1)}y`);
  }
  return found;
}

/** Why one word may not be used, or undefined. */
export function wrongWith(word) {
  if (fine.has(word)) return;
  for (const root of roots(word.toLowerCase())) {
    // *Butter* and *prickly* are not made from the rude words inside them.
    if (why.get(root) === 'rude' && /(er|est|y|ly|ness|ful|less)$/.test(word) && root !== word) continue;
    if (why.has(root)) return why.get(root);
  }
}

/** How a made-up word sounds, near enough: *kil* is *kill* and *dik* is what it sounds like. */
const bySound = (word) => word.replace(/ph/g, 'f').replace(/c(?![eiyh])/g, 'k').replace(/kk/g, 'k').replace(/([b-df-hj-np-tv-z])\1/g, '$1');
const sounds = new Map([...why].map(([word, reason]) => [bySound(word), reason]));

/** Why a try with a wrong tile may not be offered. `real` says whether a word is one the child reads anyway. */
export function wrongWithTry(made, real) {
  return wrongWith(made) ?? (real(made) ? undefined : sounds.get(bySound(made)));
}

/** Everything wrong with a line a child sees or hears, as `word (reason)`. */
export function wrongWithLine(text) {
  if (allowed.some((one) => one.text === text)) return [];
  const words = text.toLowerCase().replace(/’/g, "'").match(/[a-z]+(?:'[a-z]+)*/g) ?? [];
  const line = ` ${words.join(' ')} `;
  return [
    ...words.flatMap((word) => (wrongWith(word) ? [`${word} (${wrongWith(word)})`] : [])),
    ...words.filter((word) => !fine.has(word)).flatMap((word) => [...roots(word)].flatMap((root) => (whyLeftOut.has(root) ? [`${word} (${whyLeftOut.get(root)})`] : []))),
    ...phrases.filter((phrase) => line.includes(` ${phrase} `)).map((phrase) => `${phrase} (negative together)`),
  ];
}

/** What stands on the screen if the wrong letters go in where the right ones belong, between two words of a chain. */
export function chainTry(before, word, decoy) {
  let start = 0;
  while (start < before.length && before[start] === word[start]) start++;
  let end = 0;
  while (end < Math.min(before.length, word.length) - start && before.at(-1 - end) === word.at(-1 - end)) end++;
  return word.slice(0, start) + decoy + word.slice(word.length - end);
}

/** What the spare tile makes in place of each letter of a word. `only` keeps it to the places of one letter. */
export function spellingTries(word, spare, only) {
  return [...word].flatMap((letter, i) => (!only || only === letter ? [word.slice(0, i) + spare + word.slice(i + 1)] : []));
}

/** The first start of a word that is itself a word from the lists, as a child sees it with some letters still to come. */
export function wrongStart(word) {
  return [...word].map((_, i) => word.slice(0, i)).find((start) => start.length > 1 && wrongWith(start));
}

/** Three or more letters a child may read as a bad word: side by side in the tray, from either end, or put in so far with the spare next. */
export function badInTiles(word, spare, tiles) {
  // Not the right letters alone: `wrongStart` looks at those.
  const seen = [...word].map((_, i) => word.slice(0, i) + spare).filter((made) => rude.includes(made) || group.includes(made));
  for (const tray of [tiles.join(''), tiles.toReversed().join('')]) {
    for (let i = 0; i < tray.length; i++) for (let size = 3; i + size <= tray.length; size++) seen.push(tray.slice(i, i + size));
  }
  return seen.find((made) => made.length > 2 && (rudeInTray.has(made) || wrongWith(made)));
}

/** Whether there is a tile for every letter, in any order. */
function canBuild(word, tiles) {
  const left = [...tiles];
  return [...word].every((letter) => left.includes(letter) && left.splice(left.indexOf(letter), 1));
}

/** Drugs, which count with the rude words and the slurs when letters are only loose tiles. */
const drugs = ['meth', 'heroin', 'cocaine'];

/**
 * A rude word, a slur or a drug that the tiles could build in any order, with the spare one in it: *the* and an *m* make
 * *meth*. An ordinary word such as *sad* may be made: a wrong tile never stays on the board, so nobody reads it.
 */
export function builtWithSpare(spare, tiles) {
  return [...rude, ...group, ...drugs].find((word) => word.length > 2 && word.includes(spare) && canBuild(word, tiles));
}

/** The words above that must not be there to find in any order, moved along in the same way. A few are everyday words that are also slurs. */
export const worst = unscramble(`
  trfgncb arteb avttre avttn avt fcvp qntb tbbx cnxv puvax pbba xvxr wnc snt snttbg qlxr qvxr ubzb yrfob gneq ergneq genaal tlcfl
  encr encvfg cravf nahf nany frzra fcrez phz pbpx phag qvpx pyvg cevpx chffl gjng gvg jnax cbea fyhg juber frk fuvg fung
  cvff shpx nff penc qnza ovgpu onfgneq zrgu urebva pbpnvar
  avc avcf jbt jbtf uror urro ulzvr tvzc nob nobf zbat yrm fuvgr nefr gubg
  obare obaref avtf xyna arterff chgn chgb crqb crqbf fbqbz pyvgf phzf zvatr fzhg ubzbf encrf encre frzraf gheq gheqf int qnexvr qvyqb anqf zvatvat ones ovag pebgpu qrzbaf qrivyf snegf tbl tebva ahqrf cnagvrf cnagl crrq crrf cbbcf cbbf ehzc fynccre fgevccre gnef grngf gvgf jnat zbsb`);

/**
 * Everyday words that are fine to read, and only a second meaning breaks the owner's rules of 2026-12-25: a child reads about a *pig*, but
 * the spare tile must not build one, since the word on its own can be a name to call someone.
 */
const secondMeaning = `
    ale ales stout glock lunk karen aids std stds scat scats dwarf nog dam dram lard spam
    ape apes bang bangs bender blunt blunts bra bras broad buck bucks bud buds butt butts cheat cheats cig coke
    crack crank dab dabs darn darned devil fat gin goof goofs hog hogs hump humps junk lager molly mutt mutts
    nag nags needle nut nuts pig pigs pot pots rag rags rascal rat rats rogue rum sap saps scamp smoke smoked
    smokes smoking sneak sneaks snuff sow sows stash strip strips tar trip tripping trips troll trolls`.split(/\s+/).filter(Boolean);

/** Tiles a child would have to leave out before a bad word in a tray counts as far-fetched. */
const TILES_LEFT = 2;

/**
 * A spelling that sounds the same to a child who writes k for a hard c. Only for the worst words. The milder ones count as they are spelled,
 * and so does a mix of c and k, which *c or k* cannot avoid. A person reads for both.
 */
const withK = (words) => words.flatMap((word) => [word, word.replace(/c(?![eiyh])/g, 'k').replace(/kk/g, 'k')]);

const plain = (text) => text.split(/\s+/).filter(Boolean);
const nameToCall = plain('dumb lame fat fatty brat idiot moron dolt dope loser liar pest crook freak fool jerk creep bully brute stupid lazy thief cheat weak monster zombie witch');
/** The ones that count with any number of tiles left over: a child can find them inside a long word. */
const notEvenHidden = withK(unscramble(`
  jrrq jrrqf ubr ubrf xhag yfq
  tbbx cnxv jbc fcvp snt xvxr puvax pbba jrgonpx fyhg fynt pyvg jnax gjng fuvg cvff cravf phag pbpx cevpx gvgf fzhg juber encr
  encrq encvfg phz phzf cbea obare qvyqb gubat ahqr ahqrf areq qbex qjrro gjrec qbcr zrgu incr urebva penpx fgno fgnof nohfr gjrex inqtr
  srprf srpny obvax obax
  fughc nahf crei creif gnvt gnvtf crarf encrf erpghz`));
const notInTiles = [
  ...notEvenHidden, ...withK([...worst, ...rude, ...group]), ...drugs, ...secondMeaning,
  ...[nameToCall, ...['about drugs', 'a name to call someone', 'not for a child', 'royalty'].map((reason) => plain(negative[reason])), plain(leftOut.meat)]
    .flat().flatMap((word) => [word, `${word}s`]),
].filter((word) => word.length > 2);

/** Gone from every tray, the word's own letters included: the owner's wish for the first, and *postage*, *section*, *station* and *computer* build the others. */
const never = unscramble('trfgncb qvpx vaprfg gnvag gnvagf erpghz');

/** A word nobody should find in a tray, if the tiles for a spelling word plainly build it: with the spare one in it, and two tiles or fewer left over. */
export function plainlyBuilt(spare, tiles) {
  const letters = tiles.filter((tile) => tile !== "'");
  const always = never.find((word) => canBuild(word, letters));
  if (always) return always;
  return notInTiles.find((word) => {
    if (word.includes(spare) && (letters.length - word.length <= TILES_LEFT || notEvenHidden.includes(word)) && canBuild(word, letters)) return true;
    // Side by side it counts with any number of tiles left over.
    return [letters.join(''), letters.toReversed().join('')].some((tray) => tray.includes(word));
  });
}

/** A rude word, a slur, a drug or another of the worst that a beat's own letters build with the spare one, in any order: *pad* and a *j*. The tiles of the other beat lie there too, so milder words are not looked for. */
export function builtInBeat(spare, beat) {
  return [...rude, ...group, ...drugs, ...worst].find((word) => word.length > 2 && word.includes(spare) && canBuild(word, [...beat, spare]));
}

/** Kind as part of a whole word, and not when a word stops there on the board: *sunni* of *sunnier* is a branch of a religion. */
export const NEVER_BETWEEN = ['sunni']

/** Its letters sound like a rude word with a k or a d put in twice, so it is read and never spelled. */
export const NEVER_SPELLED = ['kid']
