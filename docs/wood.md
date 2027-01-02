# The wood

How a child gets around, and why. Words are from `GLOSSARY.md`. The clickable version is `prototypes/wood/index.html`.

The first version is in `src/wood/`. `prototypes/wood/index.html` is the throwaway that the choice below was made from.

## Getting around

**The whole wood is on one screen** (the owner's choice, 2026-12-23). Tapping a clearing walks into it, and there each nest
and the pond are big. Any pattern is three taps away, a child sees everything they have, and more clearings fit later without
hiding any. It also suits made-ahead art: one picture of the wood and one for each clearing. The other version tried was one
long wood dragged sideways, where far places are off screen.

- Leaving a pattern goes back to its clearing, where the creature can be seen to hatch.
- A clearing or the treehouse appears once there is something in it. Trees stand there until then.

## What is in it

| In the wood | Opens | What shows there |
|---|---|---|
| A **nest** in a clearing, with a wooden tile saying its pattern and, inside the clearing, showing its example word | the pattern, on the second tap. The first says its name and that word, and shows an arrow | An egg that hints at who is inside, then a creature that grows from baby to grown, and then flowers, as `viewPattern` says |
| The **pond** in a clearing | sentences, starting from that clearing's patterns | A water lily once one of its sentences has been read right, and one more for each set of five read there, up to seven |
| The **treehouse** | stories, the word book and the child's own book | Up to three books the child can read, then finished ones on the shelf, then all the others. See "Picking a story" |
| Three jumbled **tiles**, *m i x* | mixed questions (`docs/reading-record.md`) | They lie beside the path once three hatched patterns show |
| The **pointer** | nothing; it marks the suggestion | A gold felt arrow. In the whole wood it points at the clearing, which has a gold ring, and once inside, at the exact nest or pond. It also points at the treehouse, the arch or the *mix* tiles. If the suggestion is elsewhere, it points at the way out. It goes away once its nest is chosen, which then shows its own arrow |

- For a child who learns letters, an arch to the letter garden stands at the top right, above the *mix* tiles, and on a phone to the right of the first clearing (`docs/letter-lessons.md`).
- When the wood or a clearing opens, the pointer dips twice and is then still. When the suggestion has changed, it travels to its new place first. That is the only thing in the wood that moves by itself, and it stays still for a child whose device asks for less motion.
- The pointer was a small lantern until the owner found it too subtle, and chose the arrow and ring from four mock-ups (2026-12-25). The others were dimming everything else, a card with
  the next lesson, and an animal holding the lantern. `src/wood/pointing.ts` decides where it points and how big it is, and inside a clearing it never covers the eyes, nose or mouth of a creature.
- Nothing is grayed out, crossed out or locked. An egg looks as inviting as a creature.
- Each clearing has its own trees and color, so a child who cannot read its tiles can still find it again.
- Every egg is different, and so is every tile's picture within a clearing, so a child can tell the nests in a clearing apart before any egg hatches. See "Telling nests apart".
- Everything a child can tap is big enough for a finger, and nothing overlaps. `layout.test.ts` checks this on five screens.

## Water lilies

A lily for each set gives a child a reason to come back to the sentences (the owner, 2026-12-24). It stays calm: no numbers, points or streaks.

- All of a clearing's patterns share one pond, so their sets fill it together. It holds seven, about as many as stay apart and clear, and is then full.
- A set counts however the answers went, and also when its sentences were read before.
- A lily is never taken away, also not by turning a grade off.
- The new one opens on the pond at the end of the set, and is there again in the clearing.

## Flowers on the nest

A creature is grown a week after its lesson at the soonest, and nothing changed after that. In Spell Book, stars kept coming for four weeks. The later
checks were already there, so now a flower shows for them (the owner chose this from three mock-ups, 2026-12-25).

- **One flower** opens on a grown creature's nest the next time its pattern is remembered, two weeks after the lesson at the soonest. **Two more** open the time after that, at
  four weeks. Then it is full.
- They ask for nothing extra: the same checks come on the same days, and reading can stand in for a check as it always could.
- After a check the child is back in the clearing, and sees the flower open there. After a story or a mix it opens the next time they walk in. If the app was closed in
  between, it is simply there. Nothing says it is coming, and nobody is told to come back for it.
- The first is on the right of the nest. The pointer comes from above, so it hides none on the nest it points at, also on the very day a check is due. On a phone it can cover one on a clearing next door, in the whole wood.
- A flower is never taken away. Nothing counts them.
- They show in the whole wood and in the word book too.

The evidence is thin. No study of rewards like these was found. In a review of experiments, prizes promised for doing a task lowered interest afterwards, more in children than
in students, and unexpected ones did not ([Deci, Koestner and Ryan, 2001](https://www.selfdeterminationtheory.org/SDT/documents/2001_DeciKoestnerRyan.pdf), read through a tool
that summarizes pages). That is why nothing announces them.

| | Spell Book | Storywood |
|---|---|---|
| Grown, days after the lesson at the soonest | 1 | 7 |
| What comes later | four more stars, on days 3, 7, 14 and 28, and the last makes the page golden | flowers on days 14 and 28 |
| Told that more is coming | yes, "Come back another day for the next star" | no |

## Choosing grades

Buttons at the top left of the whole wood, one for each grade: K, 1st and 2nd. The idea is Spell Book's, and the owner asked for it. Each turns its
grade on or off, all are on to begin with, and the last button on, a grade or *abc*, wobbles and stays. The choice is kept for each child.

- A green check mark means a grade shows. A dark button with an empty circle means it is hidden. Hidden grades used to have a bright gold edge, and the
  owner could not tell which were on, so they have none now. The owner chose check marks over words, switches and one grade at a time on 2026-12-25.
  This is design judgement, not evidence. The *abc* button has the same mark, because it shows or hides the letter garden, and on an iPad it stands a little apart.
- Only nests of the chosen grades show. A clearing with none left gives way to trees, and comes back with its creatures as they were.
- The pointer suggests only patterns and sentences that show. A check on a hidden pattern waits until its grade is on again.
- When a pattern's own sentences are read, its pond goes on to any the child is ready for, also from a hidden grade. They have met those patterns, so it is practice.
- While *abc* is on, every grade can be off. Then the letter garden is there in place of the wood, with the same buttons over it
  (`docs/letter-lessons.md`). The owner asked for this on 2026-12-26. Before, one grade always had to stay on, a rule from before there were letters.
- Restoring a backup keeps the choice a child already has on this device. If they saw only letters, and the backup turns the letters off, every grade shows.
- The treehouse always shows in the wood, because a story mixes patterns from several grades.
- Each pattern's grade is in its file in `content/patterns/`, from the approved list in `docs/pattern-order.md`. It says around when schools
  teach the pattern, not what a child in that grade should know.

## Picking a story

There were too many books in one long list to pick from (the owner, 2026-12-26). The owner chose this from a mock-up the same day.

- **"Ready for you"** holds up to three books the child has met every pattern of and has not read, easiest first, and those the child has outgrown last (`outgrownWith`). The first is the one the pointer asks for, unless it is outgrown or a chapter has been read that day, and none
  has a pattern that is resting, of the grades the wood shows (`storiesToRead`).
- **Until there is a book the child can read alone**, the three easiest not read yet are there under "With a grown-up". **With every ready book read**, the shelf comes first, for reading again.
- **The shelf** comes next, and **"More stories"** last, with the grade buttons beside it. They work as in the wood, and change only that list. The choice is kept for
  each child, apart from their wood's.
- A story goes with the latest grade of its patterns, not counting *ou, ow*. That one is for second grade but is taught sixth, and nearly every story uses it, so
  counting it would put nearly every story in second grade (`gradeOf`).
- **A true book** has a blue cover with the label "True book", read or not, and says that it is all true before it is read. The owner chose this from a mock-up on
  2026-12-31. It takes its place among the others by its patterns. Spell Book, Story Time and Word Magic have only stories.
- **A book in chapters** is thick and says how many chapters it has, and later which one is next. The owner chose how it works from a mock-up (2027-01-01). One that is ready takes the third place under
  "Ready for you", because it needs more lessons than any story and would otherwise wait until every story is read. A begun one comes first. It opens on its list of chapters, where nothing is locked
  and a picture shows only once its chapter is read. It goes on the shelf when all are read. None of the older games has a book in chapters. The longest story in Storywood before it had 232 words, and this one has about 1,300.
- Story Time picks the story for the child, at a level a grown-up can set. Spell Book has its stories on one shelf, and each opens when its egg hatches. Here nothing is locked.

That it is three, and all the rest here, is design judgement, not evidence.

## Telling nests apart

The owner asked how a child tells one nest from another without tapping, and chose both of these from mock-ups on 2026-12-24.

- **Eggs.** Each has its creature's colors and marks, such as green with yellow spots for the snake. When it hatches, the broken shell matches. In Spell Book every
  page's egg had its own color but the same spots. `tools/pictures/eggs.ts` holds them, and says how to add one.
  `eggs.test.ts` fails when a lesson has none, or when two look alike, in color or in gray.
- **Pictures on the tiles inside a clearing.** The cut-out shows the word the voice says on the first tap, which is `example` in the pattern's file, so some
  examples changed to a word with a clear picture. *go he*, *-ing*, *-ed*, *old ild ind*, *sunset*, *aw au*, *tch*, *away* and 17 lessons after 54, such as *-le* and *n't*, have letters alone (`signs.test.ts` lists them), because no picture we have shows one of their words clearly. Spell Book's tiles had only letters.
- The whole wood shows no tiles once a clearing is crowded, so there the eggs do the work.

This is design judgement, not evidence. Watch whether a child uses the picture and stops looking at the letters.

## Creatures

Each creature's name uses its pattern: *cat*, *pig*, *sheep*, *snake*, *mole*, *owl*, *duck*, *chick*, *moth*, *Spike* the hedgehog, *kingfisher*, *mule*, *frog*, *elephant*, *puffin*, *camel*, *skunk*, *squirrel*, *whale*, *wallaby*, a pair of
*ducks*, a pair of *foxes*, *hippo*, *bee*, *seal*, *snail*, *goat*, *crow*, *starling*, *red panda*. The owner has not
approved these. For *short i, o, u* and *e* the owner approved a *chimp*, a *dog*, a bear *cub* and a *hen* on 2026-12-24.
For lessons 31 to 54, which the owner approved the same day: *springbok*, *nightingale*, *butterfly*, *goldfish*, *shark*, *stork*, *boar*, *turtle*, *donkey*, *starfish*, *moose*, *woodpecker*, *koi*, *fawn*, *walrus*, *newt*,
*magpie*, *nuthatch*, *badger*, a pair of *mice*, *giraffe*, *rabbit*, *tiger*, *agouti*.
For lessons 55 to 78, which the owner approved that day too: *beetle*, *otter*, *glider*, *ostrich*, *ponies*, *beaver*, *grasshopper*, *hare*, *reindeer*, *swan*, *gnu*, *wren*, *penguin*, *parrot*, *koala*, *dolphin*,
*chameleon*, *octopus*, *kangaroo*, *armadillo*, *retriever*, *panda*, *sloth*, *alpaca*.
For lessons 79 to 90: *hermit crab*, *pheasant*, *honey possum*, *dove*, yellow *warbler*, *roller* (a small bright blue bird), *crocodile*, *lion* (no crown), *caracal*, *flamingo*, *axolotl*, *bowerbird*. The owner
approved which animals these are, and how all twelve look, on 2026-12-31.

For lessons 91 to 102, whose animals and drawings the owner approved on 2026-12-31: *bush baby*, *emu*, *oyster* with a pearl, *wolf*,
*chipmunk*, *yak*, *polar bear*, *okapi*, *lynx*, *guinea pig*, *chamois* (a mountain animal a bit like a goat) and *gray catbird*.

For *-en*, not approved yet: *golden eagle*. For lessons 104 to 114, which animals the owner agreed to on 2027-01-01: *robin*, *decorator crab*, *aardvark*, *albatross*, *cheetah*,
*puffer fish*, *tapir*, *leaf insect*, *triceratops*, *manta ray* and *toucan*.

## Pictures

**The letter garden** has a creature of its own in each nest, and its name starts with one of the nest's two sounds, by itself: *seahorse* for *s t*. A name that
starts with another sound for its letter, or with two consonants, is left out: *emu*, *flamingo*, *dragonfly*. The owner approved
the twelve on 2026-12-25: *meerkat* (a m), *seahorse* (s t), *pelican* (p i), *narwhal* (n f), *hamster* (o h), *dinosaur* (d u), *rhino* (c r), *ladybug* (g l),
*buffalo* (b e), *jellyfish* (j w), *kiwi*, the bird (k v), and *zebra* (y z). `docs/art/wood/inside-garden.png` is the garden and `arch.png` the arch between it and the wood.

`docs/art/wood/` holds the pictures as they were made, except the treehouse room, which is in `docs/art/stories/`. `npm run pictures` cuts them into `src/wood/pictures/`, with a small copy (`-small`) of each creature for the whole wood, as
`tools/pictures/sheets.ts` lists them, and `src/wood/pictures.tsx` says how big each piece is and what it stands on.

Patterns, later checks and the starting check show a clearing's picture behind them, and their boards and tiles are the wood's own maple. The sentence screens
are on felt the blue of the pond. The felt and thread around the words are made out of the wood's pictures too: `npm run felt` writes them to `src/ui/pictures/`.

## Judgement, not evidence

All of this is design judgement, to be watched in use: the pond as the home of sentences, the lilies and how many fit, one flower and then two, and hearing a nest's name before it opens (as Spell Book's page cards do).

## Still to do

- The voice saying a clearing's name when a child walks in.
- `WhoIsReading`, the way to change child, belongs in the wood's look too. Keep `SavingNotice` with it.

## How it grows

**The owner chose fuller clearings on 2026-12-24,** over many small clearings or a trail to scroll. The whole wood stays on one screen, and any pattern is two taps away.
Since then a nest's first tap says its name, which makes it three.
`prototypes/wood-growth/` shows it with any number of patterns.

- A clearing holds up to 16 nests, since *Long words* came to have 16 with patterns 79 to 90. Inside, up to four stand as they always have, and more stand in rows as big as the screen allows, below the way out.
- The first four clearings keep their places until a pattern opens a fifth. Then the wood is laid out once for all of them, each of the first four as near as it can be to where it was.
- The owner agreed to a ninth clearing, *Word parts*, from a mock-up on 2027-01-01, because *Word endings* had room for one more nest. The others move a little for it, and are about a tenth smaller on a phone. On a wide screen the *mix* tiles moved above the treehouse, and the arch above them.
- Once any clearing has more than four nests, the whole wood shows creatures without their tiles or ponds, which would be too small. A child sees them after walking in.
- All of that goes by the patterns there are, not by the grades that are on, so no clearing jumps when a grade is turned off. The nests inside one do close up.
- A tile grows with its letters up to a widest size. Longer signs, such as *old ild ind*, are drawn smaller to fit. `signs.test.ts` holds how small, and `layout.test.ts` holds the 16.

### Which pattern goes where

**The owner approved this grouping and the names on 2026-12-24**, before there were patterns 79 to 90. The numbers are from `docs/pattern-order.md`. The first twelve stay where they are.

| Clearing | Land | Patterns | How many |
|---|---|---|---|
| Short vowels | Green | 1, 2a to 2d, 2, 7, 13, 14, 15, 31, 48 | 12 |
| Two letters, one sound | Birch | 3, 8, 9, 11, 17, 18, 19, 65, 66, 69 to 71, 81 | 13 |
| Magic e, c and g | Plum | 4, 5, 10, 12, 16, 49, 50, 51, 82 | 9 |
| Long vowels | Blossom | 23 to 28, 32, 33, 34, 39, 47, 72, 80, 84 | 14 |
| Other vowel sounds | Autumn | 6, 20, 41 to 46, 73 | 9 |
| Vowels with r | Sand | 35 to 38, 60, 62, 63, 64, 83 | 9 |
| Word endings | Fir | 21, 22, 29, 30, 56 to 59, 61, 76, 77, 78, 94, 95, 103 | 15 |
| Long words | Puff: mint trees of three stacked puffs, apricot ground, acorns | 40, 52 to 55, 67, 68, 74, 75, 79, 85 to 90 | 16 |
| Word parts | Parts: mint green, with trees of brown trunks and round leaves | 104 to 114 | 11 |

- *c or k*, *dge*, soft *c* and soft *g* are with magic e because the letter after the c or g, often an e, decides its sound. *tch* is with the short vowels, like *ck*.
- *Magic e, c and g* was called *Magic e*, and *Other vowel sounds* was *Gliding vowels*, until they had to hold more. Their ids are still `magic-e` and `gliding-vowels`. Only a screen reader says these names now.
- The tiles for patterns 13 to 78 are in `prototypes/wood-growth/data.ts`. A pattern's own file decides its tile.
