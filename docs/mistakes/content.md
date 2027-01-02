# Mistakes in words, sentences, stories and pictures

Read this before you write, draw or change anything a child reads or sees. `README.md` beside this says what the guards are.

## From the older games

| What went wrong | Guard |
|---|---|
| Letter tiles side by side read as a rude word, in either direction | `content/check.mjs`, `kind-words.test.ts` |
| One more letter made a word that sounds the same as the answer: *red* and *read* | `content/check.mjs` |
| Words that follow a later rule were called rule breakers: *word*, *work*, *warm* (issue 106) | content 3 |
| Words needed a rule taught later (issue 108) | `content/check.mjs`, content 3 |
| Rules were taught without their conditions (issue 105) | American 1 |
| Wrong answers were made while the child played, and came out rude, as names, or sounding right | the rule in `AGENTS.md` that a child sees only what the owner has read, `content/check.mjs` |
| A letter offered only when it was right, a capital, or the shape of *I* and *a* gave the answer away | content 2 |
| Practice asked for the same word twice | `starting-check/questions.test.ts`, `check/questions.test.ts` |
| Look-alike spellings were never mixed for review (issue 107) | `mix.test.ts`, `mix.spec.ts` |
| Two answers were right, or a wrong picture also fitted | content 2 |
| A frog was the wrong picture for *it's*, and children call a frog *it* | `sentence.test.ts` |
| A goat is always drawn with a beard, so every goat fitted "The goat has a beard." | content 2 |
| A fox was *she* in one lesson and the painter, a *he*, in another | content 10 |
| Silly sentences put an animal somewhere unkind | `sentence.test.ts`, `build.test.ts`, and the lists of every sentence |
| *In* and *on* pictures looked the same, here only for a small thing and a bed | `content.test.ts` |
| A doll had stitched button eyes, which looked creepy | content 5, and `kind-words.test.ts` for the doll |
| A picture showed another word (a lamp drawn as a light bulb) | content 5 |
| Numbers in a story did not add up, and a person was called "it" | content 6 |

## From Storywood

| What went wrong | Guard |
|---|---|
| A spare tile sounded right: z for *nose*, w for *cloud*, b after an s | `content/check.mjs` |
| Negative or rude words, and wrong tiles that make them | `content/check.mjs`, `kind-words.test.ts` |
| A picture or a line was unkind with no bad word in it: a hen in a net | read-through |
| "Negative" was read too narrowly, so stereotypes, royalty and people came out one at a time, after the owner objected to each | `docs/what-storywood-is.md`, content 1 and 8 |
| A page to write had a bus, where both *in* and *on* are right, so a right answer would have gone back (found in the mock-up) | `writing.test.ts` for the bus, ship and plane, content 2 for others |
| Building a sentence let a truck go on a pig, by the extra word *on* | `build.test.ts` |
| Two chimps were told apart by brown and black | content 1 and 9 |
| A wrong picture showed two animals singing where they also seemed to wait, as the sentence says | content 2 |
| Pictures with boots but no feet were recommended to the owner | content 5 |
| Hundreds of sentences and pictures had people in them before the owner was asked who lives in Storywood | "Before you make a batch" in `AGENTS.md` |
| The start of a word, half spelled, was a bad word | `kind-words.test.ts` |
| A word's own tiles spelled it another right way by ear: *nurse* | content 2 |
| The starting check used spellings taught later | content 3 |
| "That did not make a word" followed a real word: *head* read as *heed* | content 4 |
| The plot made a wrong answer true too | content 2 |
| Something seen late in a story was missing from the earlier pictures | content 5 |
| Two words that become one showed a rude word while a letter of the first was held away: *is not* without its *i* | `content/check.mjs`, and only the second word's letters move, in `e2e/squeeze.spec.ts` |
| A hint said where the little mark goes while the letter was still there | content 4 |
| Too much quoted speech | `stories.test.ts` |
| Children were asked to hear *pen* from *pin* | content 2 |
| Kings, queens and crowns, which the owner does not want | `kind-words.test.ts` for words, content 1 for pictures |
| Jobs and roles followed a gender stereotype | content 8 |
| A pronunciation or a picture was not American | `content/american.mjs`, American 6 and 7 |
| The check of what a child sees while squeezing two words skipped the letters that come out, so it could not find a rude word there | `content/check.mjs` reads those too, all but *I'll* |
| Every nest had the same egg, so a child who could not read the signs could not tell them apart | `eggs.test.ts`, `signs.test.ts` |
| The word on a nest's sign did not have the sign's letters, so "flag" stood beside "fr cl" | `signs.test.ts` |
| Juice "in the glass" was a carton standing in a glass, a red bell sat on a green box, and a popcorn tub had red and white stripes | "never puts a red thing in or on a green one" in `src/activities/sentence/sentence.test.ts`, and "Pictures match the words" in `docs/content-review.md` |
| A red bulb on a sign looked like a warning light, and red and white candy and a striped straw looked like Christmas | "Pictures match the words" in `docs/content-review.md` |
| A new lesson was left out of the recordings and checks, because it was not on the list of patterns | `content.test.ts` |
| An animal was drawn with the wrong hands or tail: a donkey with fists, and one with two tails | **content** 5 |
| A thing an animal held was broken, with bits floating by it, and a picture's edge cut off an ear | **content** 5 |
| The brown moose was drawn on its knees, scrubbing the floor, which could be read as a person made to serve. It stands and brushes a chair now | **content** 5 |
| The gold leaf on the bed sat above the bird's head like a crown, once the two were put together | **content** 5 |
| Loose tiles for *pig* and a spare g for *hall* made two slurs that the word list did not know | `kind-words.test.ts`, and item 9 of **content** for the ones no list knows |
| New sentences listed *in* and *on* as tricky words long after a child can sound them out | `content.test.ts` |
| Words that read badly together stood one under the other | `made-words.test.ts`, `sheet.test.ts`, `word-book.spec.ts` |
| Taking a word out everywhere also took it out of the lines for grown-ups: *ask your to read* | `sheet.test.ts` |
| Rows on a printed sheet mocked how people speak, or suggested drugs | `sheet.test.ts` for listed pairs, `docs/content-review.md` 9 for the rest |
| The sheets about *taller* and *happier* had no word with er, because *teacher*, taught later, is spelled with it too | `sheet.test.ts` |
| *Under* and *dish* counted as words with un- and dis- added, so *under* was left off its printed sheet | `word.test.ts` |
| *Water* was a wa word on a mixed sheet whose *letter* and *winter* end the same way | `mixed.test.ts` |
| New lessons were not listed with the ones they look like, so a mix never asked about them side by side | `questions.test.ts` |
| *Elk*, with two consonants together, was in a lesson for children who read three sounds | `letters.test.ts` |
| *Mud* came two words before *hut* | "Second meanings" in `docs/content-review.md` |
| Lessons 43 to 54 would have gone live while 31 to 42 still waited for pictures | `content.test.ts`, `drafts.test.ts` |
| "The bug is on the string" offered a bee, which is a bug, as a wrong picture | `sentence.test.ts` |
| An animal was redrawn in another color after its egg was dyed, and the shell's dye covered its hoof | content 5, hatching, baby and grown side by side, enlarged |
| After two branches were joined, the wood kept small copies of a boar that had been redrawn in another color | `small.test.ts` |
| A story left off the list of stories would never have appeared, and nothing would have said so. Found before it happened | `stories.test.ts` |
| Two finished stories would have gone live before the lessons that teach their words | `stories.test.ts`, `drafts.test.ts` |
| Two story pictures had an arm with no body and a pig with three front legs | content 5, hands and feet, enlarged |
| The moose cook's antlers vanished into his white hat, and his dark, short face could read as a person. The pig is the cook now | "Pictures match the words" in `docs/content-review.md` |
| Grass that two animals held out ran across a sheep's mouth, and looked like a tie over it. A pig slept in a car on a road, as if it were driving | "Pictures match the words" in `docs/content-review.md` |
| A hatching magpie looked like a crow, and a hatching fawn was grayer than when grown | "Pictures match the words" in `docs/content-review.md` |
| Eyes were lost and scraps were left inside rackets and fences when pictures were cut out | content 5 |
| A red whistle and a red drum were on a green box, which looks like Christmas, and the test for it did not know they were red | `sentence.test.ts` knows them now, and the red barn too. A new red or green piece goes on its lists |
| The last page of a story said the straw hawk had a grin, and its picture showed none | content 6 |
| A long green sock with a red patch looked like a Christmas stocking | content 5 |
| A red truck, a red sleigh and a red knitted scarf stood among green pine trees, and looked like Christmas. They are blue now | content 5 |
| A crescent moon in a train window had one star by its open side, which is a religious symbol, and narrow stars in far windows looked like crosses | content 5 |
| Two otters reached out smooth arms with round ends, which looked rude in outline | content 5 |
| A sleeping hedgehog had one eye open under his spikes, and two otters holding paws seemed to have three | content 5 |
| A cap that solves the story was drawn as a plain blue pot, and one of two otters who are alike was gray | content 5 |
| A walking cane with stripes looked like a candy cane, and a string of lights had red and green bulbs | content 5 |
| A sloth seen from behind had no face, ears or fur pattern, and looked like a person | content 5 |
| A story was about reading a sign, and the sign was blank | content 6 |
| The tiles for *the* and an *m* can be put in order as the name of a drug, and those for *ready* and a *t* as a slur | `builtWithSpare` in `kind-words.mjs`, for every tricky word |
| An octopus had a ninth arm, a camel had a spike on its nose, and three animals pointed with a finger, in pictures that had already been looked at once | content 5, hands and feet, enlarged |
| "Who had orange paint on his feet?" showed a green-footed frog beside a duck and an owl with orange feet | content 1 and 6, on every question: no wrong picture fits it better than the answer |
| The last piece of a puzzle was plain green on one page and a turtle on the next, clouds stood in a cloudless sky, and a silver tractor was green in its question | content 5 and 6: each page beside the next, and each answer beside its story |
| A red robe with cream trim looked like Santa's coat | content 5 |
| The new spare tile for *ship*, chosen to be safer, could build an everyday word that is also a slur. The spares of 44 more words could build a slur or a rude word | `plainlyBuilt` in `kind-words.mjs`, whose list now holds such words |
| More than 150 spare tiles could build a name to call someone, a drug word or *nude*, because the first lists held only the worst words | `plainlyBuilt` and the lists *about drugs* and *a name to call someone* in `kind-words.mjs`; the rule in `docs/what-storywood-is.md` |
| The spare d for *eating* sounded right, because Americans say that t like a quick d | `alsoRight` in `check.mjs`, for t and d between two vowels |
| In 22 words the spare spelling tile could help build a bad word | `plainlyBuilt` in `kind-words.mjs`, for every spelling word |
| Long words hid a slur, a rude word or a drug that the first check called far-fetched. A second reader found about 50 | `notEvenHidden` in `kind-words.mjs`, which counts any number of tiles left over |
| The letters of *kid*, *kicked*, *picked* and *licked* could make a rude word by themselves, whatever the spare tile was | `never` in `kind-words.mjs` and `neverSpelled` in `check.mjs` |
| A spare vowel sounded right in words such as *tape* (i), *note* (a), *skater* (y) and *sauce* (w) | `alsoRight` in `check.mjs` |
| The list of bad words kept missing some, and the new letters chosen in a hurry were bad too | `npm run trays` prints the words new or changed tiles can build, and `check.mjs` stops until someone who did not choose the letters has read them (`scripts/trays-read.json`) |
| The spare tile for *lift* built a rude word spelled with a k in place of a c, and so did nine live ones | `withK` in `kind-words.mjs` |
| The spare u for *alike* sounded right, because its a is a quick uh | `alsoRight` in `check.mjs` |
| A rabbit was *she* in two stories and *he* in a third | content 10 |
| A hare who was only sniffing a pie had a slanted eyebrow, and looked worried | content 5, faces, enlarged |
| The app and the content check each worked out which words use a pattern, and disagreed about *whistle* and *thistle* | `src/content/uses.test.ts` compares them on every word |
| Stories and sentences each had their own list of names for the same pictures, so one could miss a picture that the other found | `src/activities/pieces/pieces.test.ts` |
| *Scarf* in place of *earmuffs* made "has blue scarf", which a child could have built. It is *socks* now | "One right answer" in `docs/content-review.md` |
| A stack of pancakes grew and shrank between the pages of one story, and boxes and photos came and went | content-review.md, all ten pages side by side |
| A spare letter could make a slur in the second beat of a long word, once that beat was asked for by itself | `check.mjs` tries every spare letter in each beat alone |
| Words made in two moves would have asked, in some later checks, only for words that double their letter, so the letter was always right | `check/questions.test.ts`, over 20 checks; `check.mjs` needs two words of each kind |
| "Two letters at the end, so don't double" is true of *hop* as well, which does double | content review, the American reading specialist's part: is the rule false for a word in the same lesson? |
| The letters of one beat and a spare one built a slur (*pad* and a *j*), though the tray of the whole word passed | `builtInBeat` in `kind-words.mjs` |
| Tulips in the letter garden had three points and looked like small crowns, as did gold points on top of the seahorse's egg, and red ones on green leaves like Christmas | content 5, outlines alone |
| The first seahorse had a thick, round-ended snout that looked rude | content 5, outlines alone |
| The top stripes on the letter garden's zebra sloped like angry eyebrows, the rhino's two horns made one rude shape, and the dinosaur's toes looked like teeth | content 5, faces, enlarged, and outlines alone |
| The letter garden's ladybug had eight legs, counting its feet | content 5, count the legs |
| First tries at eggs for the letter garden: two round cream cheeks with a pink dot each looked rude, a horn standing on a wide oval looked like a witch's hat, and two dark eyes over a nose looked like a skull | content 5, outlines alone, eggs too |
| The open arch to the letter garden looked like a closed door, and a striped oval on the seahorse's egg like an Easter egg | content 5, what a thing seems to be |
| Four letters to choose from ended in slang when read across or down, though no word check knew it | `src/activities/letter-check/rules.test.ts` reads them every way, on both layouts |
| Three letters to choose from read as slang or a short form, from one end or side by side, though no word check knew it | `src/content/letters.test.ts`, "spells nothing unkind in a row of choices" |
| The first iguana and newt in the shape of a letter looked like frogs, and the zebra like a donkey | `docs/letter-lessons.md`, rules for writing one; content 5 |
| "What sound does mop start with?" offered *p*, the sound that ends it | `src/content/letters.test.ts`, "offers no letter for the sound that ends the word" |
| A letter lesson had the child make *kid*, which the owner had said is only read | `src/content/letters.test.ts`, "has no word to make that may only be read" |
| Words to read to someone put *fish* beside *shop*, which can suggest meat | `content/check.mjs`: no two of them may be a pair in `notBeside` or `apart` |
| The lesson on sh showed *fish* right beside *shop*, though the sheets and the word book kept them apart | `content/check.mjs`, "read badly side by side". It names the pairs that were live before it, in `liveBefore` |
| Dozens more pairs in lessons read badly together: *cat* and *cut*, *hole* and *poke*, *thick* and *chick* | `content/check.mjs`, "read badly side by side", for rows, chains, choices and the starting check's two pairs |
| Sentences, or their wrong answers, meant something else: *the wet chick*, a pig that bought a lamb, a fish in a shop | `phrases` in `content/kind-words.mjs`. `check.mjs` reads each sentence with every wrong answer put in |
| Silly sentences could put a bone on a pole, a kid in a van or a cow in a shop | `content/pieces.json` leaves *bone*, *kid*, *pole* and *shop* out of them, and `every-silly-sentence.md` lists the rest |
| *Duck* offered the letter *f*, which makes a swear word on the front. The check read only the row of letters | `src/content/letters.test.ts`, "with a wrong letter on the front of a word" |
| *Umbrella* offered *d* ("dumb-rella"), *lemon* offered *s* and *yarn* offered *p*. The check put a wrong letter in place of the first and never before it | `src/content/letters.test.ts`, "with a wrong letter on the front of a word" and `SOUNDS_LIKE` |
| Gold leaves around the rim of the pot looked like a crown | `docs/content-review.md`, crowns in pictures |
| A letter lesson named a pot between a fish and a newt, and *cut* just before *rat, cat, cap* | `src/content/letters.test.ts`, "no two words in a row that read badly together" |
| The word for short *i* was *iguana*, whose first sound is weak and which some Americans start with "eye" | `docs/letter-lessons.md`, rules for writing one |
| The homepage opened with what Storywood lacks: no results yet, not finished, an early version. The owner found it weak | `docs/homepage.md`, "What it may say" |
| A change to the order of the *sh* words left the homepage with a picture of the old reading sheet | `src/sheets/sheet.test.ts`, "is shown on the homepage as it prints" |
| Going by the hardest pattern put nearly every story in second grade, so grade buttons over them would hardly have helped. Found while drawing the mock-up | `src/content/stories.test.ts`, "no grade that holds nearly every story" |
| A shared link's title began with "Storywood:", which Messages dropped, so parents saw "a phonics and reading app for children" | `tools/pictures/link-preview.test.ts`, "does not start with the name of the site" |
| A child who built *The chest is unlocked in the cave* was told to look again, because only *The unlocked chest is in the cave* counted. The check for a second right order knew a list of words, and *unlocked* was marked as safe | `src/activities/sentence/build.test.ts`, "has had its other orders looked for", and `e2e/sentence.spec.ts`, "another right order" |
| *The florist has a yellow flower* could be built as *The yellow florist has a flower*, and was called right. A color in front of who does a job can sound like skin. Found in review, before anyone saw it | `src/activities/sentence/build.test.ts`, "has no color said of skin" |
| *The delicious pie is on the bench* was offered with *wooden*, so a child could build *The pie is on the wooden bench*, which is true, and be told to look again. *The wagon is under the equipment* was the same. Found in review | `src/activities/sentence/build.test.ts`, "could describe the place instead" and "once two things change places" |
| With more than one right order, a child who took back a word from the middle was shown the next word of a different order, and a word misread near the start of another order was not noticed. Found by playing it, before it went live | `src/activities/sentence/build.test.ts`, "after one of its words is taken back" and "misread in every right order" |
| A new reader had no story for the first five lessons, because every story used all five short vowels | `src/content/stories.test.ts`, "a story to read after the first lesson" |
| Only pairs of words someone had already objected to were kept apart, so *got* and *pot*, *ding* and *sing*, and *junk* and *trunk* could still land side by side | `npm run rows` prints each new or changed row of words, and `content/check.mjs` stops until someone who did not write it has read it |
| Lessons were reviewed one at a time, so nobody saw that a whole year held too little reading, too few tricky words and no story for the first lessons | "As one journey" in `docs/content-review.md`, with `npm run pretend-children` |
| The tiles for *section* and *station* could be put in order as words no child should spell, from the word's own letters. The check looked only for words with the spare letter in them. Found in review | `src/content/kind-words.test.ts`, "do not plainly build one of the worst words" |
| The app counted *-tion* as starting with a vowel, so it took *action* for a word that splits like *tiger*, and not like *rabbit*. Found by a test before it was seen | `src/content/uses.test.ts` |
| A cow with a cup full of shells also has a collection of shells, and a nap at the beach is also a vacation. Two pictures fitted one sentence. Found in review | `docs/content-review.md`, "No wrong picture also fits the sentence" |
| Green soap on green grass could hardly be seen, so the cat seemed to have nothing. Found by playing it | `docs/content-review.md`, "easy to see at the size a child sees it" |
| First drawings of the nest animals for lessons 79 to 90: a crocodile's smile looked zipped shut, a caracal's ear tufts looked like horns, a honey possum had three ears, an axolotl lost a gill when it was cut out, and a pink nose on a cream muzzle looked rude on a broken shell. Someone who had not drawn them then found a hermit crab whose shell stripe looked like goggles, a dove's egg like an Easter egg, white left between a beak and a shell, and bodies cut off straight behind the shell | content 5, outlines alone, and hatching, baby and grown side by side, enlarged |
| Long words such as *treasure* and *active* have so many tiles that a rude word could be built with three or more left over, which the check took for far-fetched. *lunches*, *baking* and *wetness* had it too, and were live. Found by a reader | `src/content/kind-words.test.ts`, "do not plainly build one of the worst words" |
| *beats* splits words with more letters and more places than any lesson before, and on a small phone the places in *caterpillar* were too narrow for a finger. Found by measuring it | `src/content/split.test.ts`, "leaves room for a finger", with `e2e/pattern.spec.ts`, "a long word in beats fits the screen" |
| Wrong pictures for lessons 89 and 90 that a child could fairly pick: a flight for *adventure*, shells for *treasure*, juice stirred in a bowl for *mixture*, a wagon on grass and a tunnel in a green hill for *pasture*, a weather map with a path for *treasure map*. Two checks of how they were drawn had passed them. Found by asking of every wrong picture, "could this be right too?" | `docs/content-review.md`, "No wrong picture also fits the sentence" |
| Joining two sets of pictures mixed two entries of `sizes.json` together, and every test still passed. Found by the thread that made them | `src/activities/sentence/sizes.test.ts` |
| A puppy's marking looked like an eye patch, a goat in a sweater had six legs, and a brother twice the kitten's size could be her mother. Found by a reader who did not draw them | `docs/content-review.md`, "Count legs" and "looks like an eye patch" |
| In the pictures for lessons 83 to 86, a mallet on a drum could be playing it, two rolls of tape in an open box were a roll of tape too, an egg with even dots looked like an Easter egg, a cream belly patch on a pig lying down looked like a diaper, and a smooth pink feather standing in a cup had a rude outline. Found by a reader who did not draw them, and by looking at outlines | `docs/content-review.md`, "No wrong picture also fits the sentence" and "Look at outlines alone" |
| A bread roll had a cross cut into the top, like a holiday bun, and a lantern on the arm of a post on a hill had the outline of a gallows. Found while the story's pictures were being made | content 5, outlines alone, and what a thing seems to be |
| In a made picture a duck's horn was a tangle with no mouthpiece, a violin had no end to its neck, and a short roll of paper lying down with a loose sheet looked like toilet paper. The one who checked them enlarged looked at the animals and missed all three. Found by a reader who did not make them | `docs/content-review.md`, "Look along every instrument and tool" |
| A dark video camera, held out toward a whale and a crab, could pass for a weapon at the size a child sees it. Its maker and a reader had both passed it. Found by the thread that joined them | `docs/content-review.md`, "A dark thing held out toward an animal" |
| A child who built *The plate is under the bagel* from the words of *The bagel is on the plate* was told to look again, though it was true. Found by playing it | `src/activities/sentence/build.test.ts`, "once two things change places" |
| *Lollipop* and *umbrella* came apart after both l's, though *yellow* and *rabbit* come apart between their double letters, and so does Merriam-Webster's *lol·li·pop*. Found by playing it | `src/content/split.test.ts`, "comes apart between two letters alike" |
| Small pictures cut for a book's questions: the shine in a bat's eyes was a hole, the lit wall still showed between a bag's handles, and two plain wheels with a knob each looked rude side by side. The cream sheet hid the first two. Found by a reader and by looking again before the reader did | `docs/content-review.md`, "Every cut-out on a bright green" |
| *Cabbage* came apart into two beats, and the voice saying the second by itself was heard as a rude word. The check read its letters and found nothing wrong. Found by playing every new recording to Whisper | `src/voice/clips.test.ts`, "no part of a word sounds rude by itself" |
| The seven letters of *postage* spell the name of a cruel police force, and the list of bad words did not have it. Found by a reader | `content/kind-words.mjs`, and `src/content/kind-words.test.ts` |
| A sleeping seal on a floating raft was the wrong picture for *voyage*, but it is on a voyage too, and a village by a lake is also a cottage by a lake. Found by two readers | `docs/content-review.md`, "No wrong picture also fits the sentence" |
| *Garage* was broken up as *gar-age*, and its first a was lit up while the voice spoke of the last. Found by two readers | `src/content/spellings.test.ts`, "the end of garage" |
| *Cotton* was a word to tell apart from *cottage*, and *passage* was in the same lesson as *voyage*. Each is a plain word, but both can bring slavery to mind. The one who wrote them saw it for *cotton* and only asked, where the rule is to leave it out. Found for *passage* by a reader | `content/kind-words.mjs`, "a reminder of slavery", and `src/content/kind-words.test.ts` |
| First pictures for *-age*: a flying bird lost its yellow front and its feet when it was cut out, which left an odd outline, a fox lost half an ear, a hatching chipmunk had two arms and two paws more, and a dog painting a closed package could open it too. Found by someone who had not drawn them | `docs/content-review.md`, "Look at outlines alone", "Count legs" and "No wrong picture also fits the sentence" |
| *Pot* and *puff* were both in the lesson on *bush*. Each is a plain word, but heard together they can suggest a drug. The one who wrote them did not see it, and *puff* and *sniff* had been in the live lesson on *ff* since the start | `content/check.mjs`, which reads the words of a lesson together |
| The first picture for *ate* had a leaf as big as the rabbit, standing like a tree, with the rabbit looking away. Nobody was eating. Found by someone who had not drawn it | `docs/content-review.md` 5: a picture shows its word, also when it is small |
| The first lynx had a cream ruff that ran from its ears to under its chin, and looked like a headscarf. Its ear tufts looked like horns. Found before it was shown | `docs/content-review.md`, "Pictures match the words", outlines alone |
| A guinea pig came back from the drawing tool with two more ears on its back | content 5, count the ears too |
| The first bush baby's smooth dark tail end, and the first catbird's round tail, made rude shapes | content 5, outlines alone |
| The lynx's tall cream belly between two round cream paws made a rude shape. Found by someone who had not drawn it | content 5, "tall pale strip" |
| Six new eggs had a mark where the hatched shell's middle peak cut through it, which left scraps that looked like dirt | content 5, "middle peak" |
| The first guinea pig had a white ring round one eye, and stared | content 5, "no white ring round its eyes" |
| *Flour* was the extra tile for *The bees are on the flower*. The two sound the same, so the voice would have read a wrong sentence just like the right one. Found by a reader | `build.test.ts`, "never offers an extra word that sounds like the one it stands for" |
| Spare letters that looked harmless let a tray build *shun*, *wonk* and *rani*, and the letters of *write* spell *rite*, which sounds right too. Found by a reader | `npm run trays`, which stops `npm run check` until someone else has read each new tray, and `docs/content-review.md` |
| *Son* was explained as "someone's child", where only animals live here | `docs/content-review.md`, "Read it through" in `content/README.md` |
| First pictures for lessons 91 to 94: paintbrushes and a sponge hung in the air beside what they painted and washed, a rope stopped short of the paws, scraps were left between a centipede's legs, and a smooth pink earthworm standing straight up had a rude outline. So did the live worm in *wa* and *wr*, which it was drawn from: both now lean and curl. Found by someone who had not drawn them | `docs/content-review.md`, "A held thing is in the paws" and "Look at outlines alone" |
| A kite was drawn with a long orange beak for a wrong picture, and two round eyes at the beak's wide end gave it a rude outline. The words *nose* and *beak* asked for it, so the word changed too, to *pencil* | `docs/content-review.md` 5, outlines alone: "anything long with two round things at one end" |
| First pictures for *sea* and *see*: a picture's edge cut off a goat's horns, bows were cut through where a tail was joined, a drum sat on a frog's eyes with its hands empty, and a snail watching a race looked like its winner. Found by someone who had not drawn them | `docs/content-review.md` 5: edges, held things, and "No wrong picture also fits" |
| The nest sign for *ear* said *earth*, and its voice said "as in earth" and then *pearl* | `signs.test.ts`, "says the word on its sign, where the sign is a word" |
| On drafts of the mixed sheets, *ski* ran into *patient*, and *eight lynx* sounds like *ate lynx*. Found by someone who had not chosen the words | `npm run rows`, which stops `npm run check` until someone else has read each new row |
| A story's joke was that *flour* was heard as *flower*, and no page said so. Its last line said "a flour pizza and a flower pizza", which is the same thing twice when read aloud. Found in review | `docs/content-review.md`, "The story holds together" |
| "What was the shape of the pizza?" offered a fish, so a fish to eat. Found in review | `docs/content-review.md`, "Food is never in the shape of an animal" |
| A bag of flour came down on a parachute, which an adult could take for smuggling. Its writer saw that and meant to ask the owner, though a doubt means leaving it out. Found before the owner saw it | `docs/content-review.md`, "Nothing an adult could take for smuggling" |
| The later checks on words that sound the same asked about pairs the child had not met, so nobody had told them what *won* means. The first fix went by words made, and other lessons make *hair* and *right*, so it was found again in the last review | `asMet.test.ts`, "asks later only about words that sound the same whose meaning the child has heard" |
| In those checks the right answers went left, right, left, right every time. Found in review | `asMet.test.ts`, "puts the right word of a gap on both sides" |
| A first *why* question had the cause backward (*Why did Frog have paint on his feet?*, because of the spots), its right answer had another shape than the wrong ones, and the help after a miss gave the clue away. Reviewers found it before it was built | content 6, "A question that asks why"; `session.test.ts`, "opens the page with the clue" |
| In the next eleven *why* questions, one clue was the answer said again (*unrolled his rug on the hill*), and in several stories a wrong line was half a clue. Reviewers found it before they were built, and two stories were left out | content 6, "A question that asks why" |
| What is left of *hike* without its e sounds like a name to call someone. The check of half-made words went only by spelling. Found in review, before it was live. *Joke*, *skate* and *dive* are left out for the same kind of reason, which only a reader finds | `content/check.mjs` reads what stands between two moves by ear too |
| *Sunnier* stopped at *sunni* on the board, which is a branch of a religion. Found in review, before it was live | `NEVER_BETWEEN` in `content/kind-words.mjs` |
| A child who put *es* on *toy* only heard the word again, and *es* and *s* sound the same there. Found in review, before it was live | `content/check.mjs`, "a line has to say why" |
| In the first true book, a trunk ended in one round hole like a hose, a baby's trunk grew into its chin, and an elephant said to have its face in the water had its mouth above it | content 11 |
| Photos for a question were cut so close that an ear looked like a hill and a leg like a tree trunk. Found by looking at them as small as a child sees them | `docs/content-review.md`, "easy to see at the size a child sees it" |
| In the lesson on *teacher*, the ending *est* lay there only for *run*, *ride* and *win*, which all change, so it told a child which words change. Found by a reader | `content/check.mjs`, "gives the answer away": each set of endings is offered with both kinds of words |
| In made pictures for *Push or Pull?* and *Pizza at Eight*, a centipede "so small that he could go under the door" had a head four times as high as the gap, and the picture's maker had said so in the notes. A dog who pushed had one paw, a broom that was indoors stood outside, a curtain hung in front of a stone wall where the open doorway was, and there were four plates for five. Juice had froth like beer, and a red scarf lay against a green bush. Found by looking at each picture enlarged, and by a reader who did not make them | `docs/content-review.md` 6, "Where the words turn on a size", and 5, "Juice has no froth" |
| A wrong answer to "What did Pig need for the crust?" was *paper*, and its picture is a roll with a flower drawn on it, in a story where *flour* is mistaken for *flower*. Found by an agent that played it | `docs/content-review.md` 6, "The pictures of the wrong answers" |
| In the *-en* lesson's pictures, cutting out took the shine off a golden bell, spoon and boots, and a badger's white forehead, and left holes. A golden eagle first looked as if it wore a wig. Found enlarged, by someone who did not draw them | `docs/content-review.md`, "Shiny, white or pale things lose the most in a cut" |
| Nobody held the honey stick, a brush did not reach its pencil, and a bolt was a yellow patch half behind a plank. Found in the same check | `docs/content-review.md`, "A tool touches what it works on" |
| A sentence asked for a bear, and no bear had been cut out, so all four of its pictures would have been emoji | `src/activities/pieces/pieces.test.ts`, "knows every name that a sentence asks for" |
| The instructions for the first snail picture had its head on our left, which made its shell coil the way almost no real snail's does. The finished picture was turned around | content 11, which way a shell coils |
| In the snail book, two short stalks pointed down at a leaf and looked like front feet, where the words say a snail has one foot. A snail just out of its egg had two coils on its shell, not one | content 11, a snail's short stalks and its first coil |
| The snail book asked *What can a snail eat?*, and the cup among the wrong pictures has a flower and two leaves on it. Found in review, before it was live, so a drum took its place | `docs/content-review.md`, "Look at what is drawn on each thing" |
| In about 20 of the first 110 sentences for lessons 104 to 114, a wrong answer was also true: a sleepy snake is still flexible, and anyone at the door is a visitor. Found in review, before the owner saw them | `docs/content-review.md`, 2, "must clash with the right one" |
| The first lines for -or, in- and tri- named the part by its sound, so a child would hear the words *or*, *in* and *try*. And *picnic* was called a rule breaker for a reason that fits *music* and *plastic* too. Found in review | `docs/content-review.md`, 2, "A word part is heard, not seen" |
| The nest animal for *mis-* was a platypus with a duck's bill and a beaver's tail, as if its body were a mistake. Two reviews missed it. A decorator crab, who dresses up in mismatched bits, took its place | `docs/content-review.md`, 2, "never by a body that seems put together wrong" |
| A true book's first draft asked what has a face like a seahorse, and the answer, *horse*, is inside the name. It also said *he* and *she* before saying which was which, and named a source about another kind of seahorse for a claim about all of them. Found by two readers | `docs/content-review.md`, "True books are true" |
| The seahorse book said that tiny new seahorses hold on to each other. Every quote was real, and two readers passed it, but sources disagree on whether newly hatched lined seahorses can hold on yet. Found by splitting each page into single claims | `docs/content-review.md`, "True books are true" |
| In the first pictures of the seahorse book, tails that should hold on looked tied in knots, an open pouch with a row of eggs looked like a mouth with teeth, tiny seahorses leaving the pouch faced into it, and the pouch was full on one page and flat on the next. Found by looking at them enlarged and side by side | `docs/content-review.md`, "True books are true" |
| Four dark brown young seahorses, joined in a row by tails looped like chain links, looked like enslaved people in chains. Their maker and a reader had both passed it. Found by the thread that puts pictures in front of the owner. The first mend, two mirrored pairs, made hearts | `docs/content-review.md`, "never joined in a row" |
| In the first 440 pictures for lessons 104 to 114, about 30 were wrong: an animal that *sits* was standing, crates *in* a boat were in front of it, a wrong picture for *nonstop* still had its row of hops, and a pointed purple hat looked like a witch's. Found by a reader who had not drawn them, before the owner saw them | `docs/content-review.md`, 5, "The picture shows the word, not near it" |
| The nest's puffer fish had goggle rings round its eyes, and the aardvark in its shell was a head with no neck. Found in the same check | `docs/content-review.md`, 5, "no white ring round its eyes" and "a neck and shoulders" |
| *Mismatch* was built from a tile that said *ism*, in the second place, because *match* starts with an m too. Found by playing the lesson | `chainMove.test.ts`, "puts a part on in front whole", and `makeTurns.test.ts`, "where the voice says", because the lesson and the questions work out the place apart |
| A child who built *The machine makes plain bubbles*, which is true of the picture, was told it was wrong | `describesOthers` in `content/build-sentences.json`, `build.test.ts`, "describe something else there" |
| The en of *shipment* counted as the lesson on *wooden*, and the s of *famous* as more than one, so a miss counted against the wrong lesson | `content.test.ts`, "its words use", and `spellings.test.ts`, "only looks like an ending" |
| Thirty-eight other right orders of new sentences had no recording, and the device's voice said them. While a lesson is a draft no test asks for them | Play a draft's sentences against `npm run -s voice:list` before the review, and `clips.test.ts` once the lesson is approved |
