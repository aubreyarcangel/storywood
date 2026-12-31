# Mistakes already made, and what guards against each

Look up what you are about to build. The first part is from Spell Book, Story Time and Word Magic, the second from Storywood itself.
No mistake counts as fixed until something guards against it (`AGENTS.md`), so add a row, with its guard, for every new one.

A guard is a test, named by its file, or a line in a review checklist: **content** is `docs/content-review.md`, **read-through** is "Read it through" in
`content/README.md`, **American** is the last part of the content review, **screen** is `docs/screen-review.md` and **voice** is
`tools/voice/README.md`. **Open** means nothing guards against it yet. † means the guard was on another branch on 2026-12-24. Remove the mark once it is here.

**Where the first part comes from:** the history notes, issues and pull request descriptions in the `afterschoolgames` repository, whose numbers
are used here. The notes were read in shortened form, and comments in the code were only searched, so something may be missing.

## From the older games

### We had repeated these

| What went wrong | Guard |
|---|---|
| In a long word, misses were counted for the whole word, so help never went away (pull request 96) | `e2e/pattern.spec.ts`, `plan.test.ts` † |
| Letter tiles side by side read as a rude word, in either direction | `content/check.mjs`, `kind-words.test.ts` |
| One more letter made a word that sounds the same as the answer: *red* and *read* | `content/check.mjs` |
| Words that follow a later rule were called rule breakers: *word*, *work*, *warm* (issue 106) | content 3 |
| Words needed a rule taught later (issue 108) | `content/check.mjs`, content 3 |
| A second damaged save replaced the first one put aside | `save.test.ts` |

### Sound and voice

| What went wrong | Guard |
|---|---|
| Speech that was muted, cut off or never played was scored as a miss | `record.test.ts`, `session.test.ts` |
| Speech started on touch-down, which the iPad blocks (issue 50) | `ipad.spec.ts`, screen 2 |
| Sounds were said one by one with a vowel added to each, and *jumped* sounded like two beats (issue 104) | `app.spec.ts` for one stretch. For the added vowel, `record.py` stops |
| The voice misread a letter or a short word in a line: *a*, *es* | `tools/voice/american.py`, run by hand before recording |
| It read *am* as "A.M.", and "Now you read" as the past tense | `pronounce.test.ts` |
| Words ran into their neighbors and made another word, or a rude one | `tools/voice/listen.py`, run by hand after recording |
| *cost*, *log* and *wrong* were said with "aw" beside a line saying o says "ah" | American 6 |
| An f and a th were cut from the *s* of "Yes." | "Checking" in `tools/voice/README.md` |
| Changing how a clip is made did not record it again | `record.py --check`, run by hand |
| A line was cut off by the next one, and a picture appeared before the voice had finished | screen 2 |
| Letters stayed lit after the sound ended | `app.spec.ts` |

### Lessons and words

| What went wrong | Guard |
|---|---|
| Rules were taught without their conditions (issue 105) | American 1 |
| Wrong answers were made while the child played, and came out rude, as names, or sounding right | the rule in `AGENTS.md` that a child sees only what the owner has read, `content/check.mjs` |
| A letter offered only when it was right, a capital, or the shape of *I* and *a* gave the answer away | content 2 |
| A pattern, once known, was never checked again (issue 107) | `record.test.ts` |
| A limit on checks a day did not hold after a reload | `save.test.ts`, `offer.test.ts` |
| Practice asked for the same word twice | `starting-check/questions.test.ts`, `check/questions.test.ts` |
| Taking off an ending accepted only one of two same letters | `chainMove.test.ts` |
| Look-alike spellings were never mixed for review (issue 107) | `mix.test.ts`, `mix.spec.ts` |

### Sentences, stories and pictures

| What went wrong | Guard |
|---|---|
| Two answers were right, or a wrong picture also fitted | content 2 |
| A frog was the wrong picture for *it's*, and children call a frog *it* | `sentence.test.ts` |
| A goat is always drawn with a beard, so every goat fitted "The goat has a beard." | content 2 |
| A fox was *she* in one lesson and the painter, a *he*, in another | content 10 |
| Silly sentences put an animal somewhere unkind | `sentence.test.ts`, `build.test.ts`, and the lists of every sentence |
| *In* and *on* pictures looked the same, here only for a small thing and a bed | `content.test.ts` |
| A doll had stitched button eyes, which looked creepy | content 5, and `kind-words.test.ts` for the doll |
| A picture showed another word (a lamp drawn as a light bulb) | content 5 |
| Numbers in a story did not add up, and a person was called "it" | content 6 |

### Screens and saving

| What went wrong | Guard |
|---|---|
| A whole page stopped working when it opened with saved progress | `saved-progress.spec.ts` |
| Buttons went below a short screen, a card covered a button, and long words ran out of their boxes | `ipad.spec.ts`, `pattern.spec.ts` |
| Letters were too close in color to what was behind them | `readable.ts`, used on every screen in `ipad.spec.ts` |
| The help glow looked like keyboard focus | screen 3 |
| Letters mixed two shapes of a and g, and "Level 1 · 10 books" was misread | screen 5 |
| The iPad kept an old version after an update | `updates.spec.ts` |
| Two tabs overwrote each other, a wrong clock left days in the future, and a damaged save lost everything | `save.test.ts` |
| Choosing the same level again wiped the run | screen 4 |

### How we work

| What went wrong | Guard |
|---|---|
| Some tests could not fail, because they compared the code with itself | screen 7 |
| Tests were loosened without anyone saying so | screen 8 |
| Counts in documents went out of date | screen 9 |
| A request that could mean two things was built the wrong way | screen 1 |

## From Storywood

### Content

| What went wrong | Guard |
|---|---|
| A spare tile sounded right: z for *nose*, w for *cloud*, b after an s | `content/check.mjs` |
| Negative or rude words, and wrong tiles that make them | `content/check.mjs`, `kind-words.test.ts` |
| A picture or a line was unkind with no bad word in it: a hen in a net | read-through |
| "Negative" was read too narrowly, so stereotypes, royalty and people came out one at a time, after the owner objected to each | `docs/what-storywood-is.md`, content 1 and 8 |
| Building a sentence let a truck go on a pig, by the extra word *on* | `build.test.ts` |
| Two chimps were told apart by brown and black | content 1 and 9 |
| A wrong picture showed two animals singing where they also seemed to wait, as the sentence says | content 2 |
| Pictures with boots but no feet were recommended to the owner | content 5 |
| Hundreds of sentences and pictures had people in them before the owner was asked who lives in Storywood | "Before you make a batch" in `AGENTS.md` |
| The start of a word, half spelled, was a bad word | `kind-words.test.ts` |
| A word's own tiles spelled it another right way by ear: *nurse* | content 2 |
| The starting check used spellings taught later | content 3 |
| The starting check saved each find too soon, so a few lucky guesses skipped lessons a child still needed, and later misses could not correct it | "seldom skips a lesson" in `starting-check.test.ts`, "lucky answers" in `e2e/children.spec.ts` |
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
| A question missed, left, and missed again the same day counted as two misses, and the rule breakers were then left out | "each pair once" in `e2e/pattern.spec.ts`, "two questions" in `e2e/squeeze.spec.ts` |
| The check of what a child sees while squeezing two words skipped the letters that come out, so it could not find a rude word there | `content/check.mjs` reads those too, all but *I'll* |
| Squeezing *I am*, a child whose first try left only the right letter was never told or shown which one | "help comes after one try" in `e2e/squeeze.spec.ts` |
| Every nest had the same egg, so a child who could not read the signs could not tell them apart | `eggs.test.ts`, `signs.test.ts` |
| The word on a nest's sign did not have the sign's letters, so "flag" stood beside "fr cl" | `signs.test.ts` |
| Juice "in the glass" was a carton standing in a glass, a red bell sat on a green box, and a popcorn tub had red and white stripes | "never puts a red thing in or on a green one" in `src/activities/sentence/sentence.test.ts`, and "Pictures match the words" in `docs/content-review.md` |
| A red bulb on a sign looked like a warning light, and red and white candy and a striped straw looked like Christmas | "Pictures match the words" in `docs/content-review.md` |
| A long name on the button that changes child covered the "2nd" button on the smallest phones | "however long the name" in `children.spec.ts` |
| Letters could run off a sign, because the test worked from guessed letter widths | "every lesson name fits its sign" in `e2e/ipad.spec.ts` measures them |
| A new lesson was left out of the recordings and checks, because it was not on the list of patterns | `content.test.ts` |
| An animal was drawn with the wrong hands or tail: a donkey with fists, and one with two tails | **content** 5 |
| A thing an animal held was broken, with bits floating by it, and a picture's edge cut off an ear | **content** 5 |
| The brown moose was drawn on its knees, scrubbing the floor, which could be read as a person made to serve. It stands and brushes a chair now | **content** 5 |
| The gold leaf on the bed sat above the bird's head like a crown, once the two were put together | **content** 5 |

### Voice

| What went wrong | Guard |
|---|---|
| Lines and words started with a hum | `record.py` listens for it in lines, voice |
| A word came out as its neighbor, or a new take pleased one listener and was worse for the others | voice, "Checking" |
| "a and i together say eh" was heard as "say ah", the wrong sound | `pronounce.test.ts` |
| "s and h together" sounded rude | `pronounce.test.ts`, `tools/voice/listen.py` run by hand |
| A recording in the list had no file | `clips.test.ts` |
| Nothing noticed a word or line that had no recording: *fix* and *let* could not be sounded out in one stretch | `clips.test.ts`, and `fakeVoice.ts` for a line that is not on the list |
| *Enjoy*, sounded out, stopped after "en", and its last letters lit in silence | `clips.test.ts` |
| *Cook*, sounded out, sounded rude to one listener and right to another | voice, "Checking" |
| *Biggest* and *bubble*, sounded out, sounded rude, and only the larger recognizer heard it | voice, "Checking" |
| About 50 words in lessons 1 to 54, sounded out, came out as a neighbor: *cups* as "cops", *lights* as "light". Only the smaller recognizer had played them | voice, "Checking" |
| *Cook* got the long oo of *moon* to keep it from sounding rude, and *age* sounded like a robot. Software heard both right | `pronounce.test.ts` for the oo; voice, "Checking" |
| "This is s." was heard as a rude word | `pronounce.test.ts` |
| g and d alone were heard as other letters, and b, d and g had too much "uh" after them | voice, "Checking" 4 |
| r, l and z alone sounded like a robot, though they were measured as clear | the voice holds them itself now (`HELD_BY_VOICE`); voice, "Checking" 4: play a lone sound to a person |

### iPad

| What went wrong | Guard |
|---|---|
| Story pictures were blank, because the iPad pads a button that keeps Safari's look | `ipad.spec.ts` |
| A question was not asked again after the iPad was locked | `ipad.spec.ts` |
| A picture that did not load gave the answer away or left a gap | `sentence.spec.ts`, `story.spec.ts` |
| Long words in the word book ran into each other | `ipad.spec.ts` |
| Loose tiles for *pig* and a spare g for *hall* made two slurs that the word list did not know | `kind-words.test.ts`, and item 9 of **content** for the ones no list knows |
| New sentences listed *in* and *on* as tricky words long after a child can sound them out | `content.test.ts` |
| Words that read badly together stood one under the other | `made-words.test.ts`, `sheet.test.ts`, `word-book.spec.ts` |
| Taking a word out everywhere also took it out of the lines for grown-ups: *ask your to read* | `sheet.test.ts` |
| Rows on a printed sheet mocked how people speak, or suggested drugs | `sheet.test.ts` for listed pairs, `docs/content-review.md` 9 for the rest |
| The sheets about *taller* and *happier* had no word with er, because *teacher*, taught later, is spelled with it too | `sheet.test.ts` |
| *Under* and *dish* counted as words with un- and dis- added, so *under* was left off its printed sheet | `word.test.ts` |
| *Water* was a wa word on a mixed sheet whose *letter* and *winter* end the same way | `mixed.test.ts` |
| Two long words on a printed sheet looked like one, and a long sentence ran off the paper | `sheets.spec.ts`, `sheet.test.ts` |
| The lantern covered a nest, and then the tiles of Mix it up | `pointing.test.ts`, for the arrow that took its place |
| A double tap on Next skipped a page of a story, and one on "Back to reading" opened a silly sentence again | `story.spec.ts`, `sentence.spec.ts` |
| A long lesson name ran off the screen of a phone, touched the next sign on an iPad, and broke in two in its lesson | `ipad.spec.ts` |
| A double tap on Back or "To the treehouse" went through to the next screen, and one turned off kindergarten. The same could happen after choosing a name | `app.spec.ts` |
| When the iPad stood still for half a second, the guard against double taps ran out before the second tap was handled. It could turn two pages of a story, open a nest or switch off kindergarten | `doubleTaps.ts` counts in short turns. "also when the iPad stands still" in `app.spec.ts`, `story.spec.ts` and `sentence.spec.ts` |
| A double tap on the last word of a built sentence could hit the Next that came there, and skip the finished sentence | `sentence.spec.ts`, "a double tap on the last word" |
| The second tap of a double tap could also reach "I read it!" in a lesson, the way out of a silly sentence and the buttons on a story's later screens | `pattern.spec.ts`, `sets.spec.ts`, `story.spec.ts` |
| Each screen had to remember its own guard against double taps, and every new screen that forgot let one through | `doubleTaps.ts` holds back every button that has just appeared, on every screen. "taps everything twice" in `pattern.spec.ts`, `sets.spec.ts`, `story.spec.ts` and `check.spec.ts`. For a button that stays or moves, screen 12 |
| The guard against double taps covered the screen again in the middle of a first lesson, because a child was added then | `pattern.spec.ts`, "a child drags the e" |
| Sentences went on forever, though Word Magic stopped after ten | `sets.spec.ts`, screen 10 |
| A child who had read everything got the same five sentences on every visit that day | `sets.spec.ts` |
| Leaving a screen crashed the app, because an effect returned what `scrollTo` gives back | `sets.spec.ts` |
| Seven long word tiles made a third row, below the screen of an iPad | `sentence.spec.ts` |
| Trees hid the nests at the edges of a full clearing | `layout.test.ts` |
| New lessons were not listed with the ones they look like, so a mix never asked about them side by side | `questions.test.ts` |
| Hearing a question again in the middle of a word left its letters lit. It came back on another step, so now `useSoundOut` puts them out for every screen | `pattern.spec.ts`, `letters.spec.ts` |
| The gold behind a letter stood out of the top of its card, because the pictures were taken after the voice had stopped | `letters.spec.ts` (while the voice is saying the word) |
| An empty list of what to record made the recorder delete every recording. Git had them all | `record.py` stops when the list is missing more than a tenth of them |
| *Elk*, with two consonants together, was in a lesson for children who read three sounds | `letters.test.ts` |
| Small g, j, p and y stood higher than their big letters, and m and w higher than the rest | `letters.spec.ts` (every pair, and the m beside the a at four sizes) |
| *Mud* came two words before *hut* | "Second meanings" in `docs/content-review.md` |
| The m on a phone, and the big M and W everywhere, stood out of their cards | `letters.spec.ts` (every letter of every lesson) |
| The app said "Your turn" or "Say it with me" and left no time to speak, or let the child go on in the middle of hearing it again | `letters.spec.ts` |
| The thread around *jumping* crossed the tails of its letters at the end of a lesson | `pattern.spec.ts` |
| The first screen fetched large pictures it showed small, and pictures for other screens at the same time, so it would have become slow with every lesson | `speed.spec.ts`, `small.test.ts` |
| The lantern's glow was part of the wood's drawing, so all of it was painted again many times a second | `speed.spec.ts` |
| Opening the app worked out which patterns every sentence asks about, though that is needed only when one is answered. It was most of the work before the wood showed | `saving.test.ts` |
| Four tests failed in a run that crossed midnight, because they had written down today before it | `playwright.config.ts` starts every run at 8 in the morning |
| Two tests of the wobble took a busy computer for a slow wobble | `pattern.spec.ts` and `check.spec.ts` count wobbles, with `wobbles.ts`, and time nothing |
| The test for starting a new version now and then failed in Safari's engine, though the app had started it: Playwright was holding the site's page back, or asked the page something as it reloaded | `e2e/updates.spec.ts` gives the site's answer inside the page, and asks only after `load` |

### Building and saving

| What went wrong | Guard |
|---|---|
| Joining two copies of a child's progress dropped a miss, or a practice that misreading asked for | `tricky-words.test.ts` for words, `parts.test.ts` for patterns, checked or misread |
| Reading first allowed four checks in a row | `offer.test.ts` |
| Lessons 43 to 54 would have gone live while 31 to 42 still waited for pictures | `content.test.ts`, `drafts.test.ts` |
| The check on what goes live and the site itself held the same rule twice, and could disagree | both use `ready.ts`; `live.test.ts` runs both over the real content and compares them |
| "The bug is on the string" offered a bee, which is a bug, as a wrong picture | `sentence.test.ts` |
| An animal was redrawn in another color after its egg was dyed, and the shell's dye covered its hoof | content 5, hatching, baby and grown side by side, enlarged |
| A double tap on Cancel under "Add a child" opened the reading sheets, which had moved up under the finger. Found before it was live. Cancel under a child's own form could do the same | `children.spec.ts`, "no button takes the place" |
| A double tap on the last Next of a lesson opened the word book and skipped "You did it!" | `pattern.spec.ts` |
| After two branches were joined, the wood kept small copies of a boar that had been redrawn in another color | `small.test.ts` |
| A story left off the list of stories would never have appeared, and nothing would have said so. Found before it happened | `stories.test.ts` |
| Two finished stories would have gone live before the lessons that teach their words | `stories.test.ts`, `drafts.test.ts` |
| Two story pictures had an arm with no body and a pig with three front legs | content 5, hands and feet, enlarged |
| GitHub's check was skipped, which looks like a pass | "Before a merge" in `AGENTS.md` |
| The moose cook's antlers vanished into his white hat, and his dark, short face could read as a person. The pig is the cook now | "Pictures match the words" in `docs/content-review.md` |
| Grass that two animals held out ran across a sheep's mouth, and looked like a tie over it. A pig slept in a car on a road, as if it were driving | "Pictures match the words" in `docs/content-review.md` |
| A hatching magpie looked like a crow, and a hatching fawn was grayer than when grown | "Pictures match the words" in `docs/content-review.md` |
| Safari's engine crashed in tests when a recording was loaded and dropped at once | `fakeVoice.ts` loads none |
| A story paused before its words changed went on without teaching its new tricky word | `story/session.test.ts` |
| The way on after a finished silly sentence was below the edge of a small phone | `sets.spec.ts` |
| Joining a backup forgot which sentences were read last that day, so the same ones came again | `merge.test.ts` |
| A creature whose full picture could not be fetched would have gone blank, though its small copy was there | `speed.spec.ts` |
| Eyes were lost and scraps were left inside rackets and fences when pictures were cut out | content 5 |
| A test of double taps sent the second one over a second late on a busy machine, and failed now and then | `e2e/tapTwice.ts` counts the time inside the page |
| A test left each page just after it opened, which now and then broke Safari's engine | `saved-progress.spec.ts` opens every place in a page of its own |
| *Newness* sounded out could be heard as a rude word, and *rustle* as another word, with no better take to be had. Both words left their lessons | "Before new recordings are handed over", step 3, in `tools/voice/README.md` |
| Rule breaker words shrank to a quarter of their size on an iPad on its side, because a size for long words was never told how many letters they had | `pattern.spec.ts` measures them |
| A red whistle and a red drum were on a green box, which looks like Christmas, and the test for it did not know they were red | `sentence.test.ts` knows them now, and the red barn too. A new red or green piece goes on its lists |
| The last page of a story said the straw hawk had a grin, and its picture showed none | content 6 |
| A long green sock with a red patch looked like a Christmas stocking | content 5 |
| A red truck, a red sleigh and a red knitted scarf stood among green pine trees, and looked like Christmas. They are blue now | content 5 |
| A walking cane with stripes looked like a candy cane, and a string of lights had red and green bulbs | content 5 |
| A sloth seen from behind had no face, ears or fur pattern, and looked like a person | content 5 |
| A story was about reading a sign, and the sign was blank | content 6 |
| The tiles for *the* and an *m* can be put in order as the name of a drug, and those for *ready* and a *t* as a slur | `builtWithSpare` in `kind-words.mjs`, for every tricky word |
| An octopus had a ninth arm, a camel had a spike on its nose, and three animals pointed with a finger, in pictures that had already been looked at once | content 5, hands and feet, enlarged |
| "Who had orange paint on his feet?" showed a green-footed frog beside a duck and an owl with orange feet | content 1 and 6, on every question: no wrong picture fits it better than the answer |
| The last piece of a puzzle was plain green on one page and a turtle on the next, clouds stood in a cloudless sky, and a silver tractor was green in its question | content 5 and 6: each page beside the next, and each answer beside its story |
| A red robe with cream trim looked like Santa's coat | content 5 |
| Pages were nearly white and the bars around them pale blue, too bright to read from in the evening | `expectReadable` in `e2e/readable.ts`, on every screen the tests visit; `felt.test.ts` |
| On the dark evening page, black animals and things nearly vanished | cut-out pictures sit on a middle color; `colors.test.ts` |
| On the evening page, the green around a finished word and a right picture could not be told from the grass and the border | `colors.test.ts` |
| A letter fading from dark to lit passed through its own color and was gone for a moment | `expectReadable` in `pattern.spec.ts` |
| On an iPad held sideways, a long page pushed Next below the screen while the child looked at the pictures | `ipad.spec.ts`, under the longest page of every story |
| A letter tried too early did nothing for half a second when it became the right one, and so did a wrong place to split a word | `check.spec.ts`; `pattern.spec.ts` |
| *We'll* and *well* shared one recording | `speech.test.ts` |
| The second tap on "Change" in a silly sentence read out a word that had moved there, and "Read it to me" could take the second tap of a double tap on Next | `sets.spec.ts`; `story.spec.ts` |
| A wrong place to split a word wobbled once, and not when it was tried again a second later | `pattern.spec.ts`; `check.spec.ts` |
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
| Safari's test browser crashed more than once in the test that opens every screen, because its Linux version now and then crashes as a page loads, and that test loaded 24 | `saved-progress.spec.ts` loads one page in that engine, and goes on by the address |
| Runs of every browser test were lost to a crash in Safari's engine, a time limit two seconds too short, and content that was still changing | `playwright.config.ts` sets what Safari's engine needs and one long limit; *Before a merge* in `AGENTS.md` |
| The lantern stood in front of the first flower on a nest, on the day its check was due, so the flower seemed to be gone | `check.spec.ts`, which measures the flower against the arrow that took its place |
| A rabbit was *she* in two stories and *he* in a third | content 10 |
| A gray wrench nearly vanished on the gray-green card behind it | `colors.test.ts` measures every cut-out picture against the card |
| When the part of Safari that loads files stopped while the app was opening, the screen stayed empty until it was opened again | `app.spec.ts`; `src/steadyReact.ts` |
| A hare who was only sniffing a pie had a slanted eyebrow, and looked worried | content 5, faces, enlarged |
| The app and the content check each worked out which words use a pattern, and disagreed about *whistle* and *thistle* | `src/content/uses.test.ts` compares them on every word |
| Stories and sentences each had their own list of names for the same pictures, so one could miss a picture that the other found | `src/activities/pieces/pieces.test.ts` |
| *Scarf* in place of *earmuffs* made "has blue scarf", which a child could have built. It is *socks* now | "One right answer" in `docs/content-review.md` |
| A stack of pancakes grew and shrank between the pages of one story, and boxes and photos came and went | content-review.md, all ten pages side by side |
| A spare letter could make a slur in the second beat of a long word, once that beat was asked for by itself | `check.mjs` tries every spare letter in each beat alone |
| Taps were ignored until both the word and its first beat had been said, so a child who started at once lost a letter, and the next one counted as a miss | `pattern.spec.ts`, starting before the first beat has been said |
| Spelling by beats dropped the lesson's rule after a wrong letter everywhere, though in some lessons the rule is what helps, such as l and e saying "ul" | `whyNot.test.ts` says which lessons keep it |
| Words made in two moves would have asked, in some later checks, only for words that double their letter, so the letter was always right | `check/questions.test.ts`, over 20 checks; `check.mjs` needs two words of each kind |
| A place saved partway through a lesson would have gone on at the wrong step after an update changed the lesson's steps | `plan.test.ts` |
| "Two letters at the end, so don't double" is true of *hop* as well, which does double | content review, the American reading specialist's part: is the rule false for a word in the same lesson? |
| A miss in the first beat of a long word used up the lesson's rule, so a miss on the l and e of *puzzle* got none | `pattern.spec.ts`, with a miss in each beat |
| Help with a wrong letter went on after the right one was there, and asked for a letter already doubled | `pattern.spec.ts` |
| The letters of one beat and a spare one built a slur (*pad* and a *j*), though the tray of the whole word passed | `builtInBeat` in `kind-words.mjs` |
| A child who missed the first letter of a beat and corrected it fast never heard which beat to spell | `pattern.spec.ts` |
| Tulips in the letter garden had three points and looked like small crowns, as did gold points on top of the seahorse's egg, and red ones on green leaves like Christmas | content 5, outlines alone |
| The first seahorse had a thick, round-ended snout that looked rude | content 5, outlines alone |
| The top stripes on the letter garden's zebra sloped like angry eyebrows, the rhino's two horns made one rude shape, and the dinosaur's toes looked like teeth | content 5, faces, enlarged, and outlines alone |
| The letter garden's ladybug had eight legs, counting its feet | content 5, count the legs |
| First tries at eggs for the letter garden: two round cream cheeks with a pink dot each looked rude, a horn standing on a wide oval looked like a witch's hat, and two dark eyes over a nose looked like a skull | content 5, outlines alone, eggs too |
| The open arch to the letter garden looked like a closed door, and a striped oval on the seahorse's egg like an Easter egg | content 5, what a thing seems to be |
| The lantern of *Mix it up* stood in the arch to the letter garden on a wide iPad | `pointing.test.ts`, which holds the arrow off the arch |
| Turning the iPad made the arrow travel and dip again, though nothing new was suggested | `e2e/app.spec.ts`, "the arrow dips when a screen opens, and not when the device is turned" |
| On a phone, the arrows at the arch and at *Mix it up* covered a nest of the clearing above | `pointing.test.ts`, "off every nest" |
| The lantern that marked where to start was small, and on a phone it stood in the corner, partly cut off, so the owner found it too subtle | `pointing.test.ts` holds the arrow's size and that all of it is on the screen |
| On a very narrow screen, such as an iPad app beside another, most of the arrow at the arch was past the edge | `pointing.test.ts`, on "narrow beside another app" and "narrow phone" |
| The test that turns the device looked for movement before the app had handled the turn, so it could pass with the mistake there | `e2e/app.spec.ts` counts every movement the arrow is given, and waits for the wood to be drawn again |
| A test closed the page and opened another before Safari's engine had kept what was saved, so the child was gone now and then | `reopen` in `e2e/children.ts` carries it over |
| A double tap on the *abc* button turned the letters on and off again, and its test could not fail, because it began after the page had opened | `garden.spec.ts`, "taps everything twice" |
| A new version never started for a child who opens the app in the letter garden | `updates.spec.ts` |
| Going back in the browser opened the letter garden for a child who does not learn letters | `garden.spec.ts` |
| Four letters to choose from ended in slang when read across or down, though no word check knew it | `src/activities/letter-check/rules.test.ts` reads them every way, on both layouts |
| A child who read well but left the starting check early was kept among the letters | `e2e/letter-check.spec.ts` |
| Every browser test took the new way in, and none pressed the Start button that the live site still had | `e2e/live-site.spec.ts` plays the live build |
| Three letters to choose from read as slang or a short form, from one end or side by side, though no word check knew it | `src/content/letters.test.ts`, "spells nothing unkind in a row of choices" |
| The first iguana and newt in the shape of a letter looked like frogs, and the zebra like a donkey | `docs/letter-lessons.md`, rules for writing one; content 5 |
| Tall letter pictures hung out of their cards, and the tail of a *g* or *j* was cut off | `e2e/letters.spec.ts`, "fits, and plays to the end" |
| On a small phone, the arch to the letter garden was narrower than a finger needs | `layout.test.ts`, "a finger can tap the arch" |
| A child who finished the letters could be asked them again, and the live site could have opened the garden with only one lesson | `e2e/letter-check.spec.ts`; `live.test.ts`, "everything for learning letters on the live site, or none of it" |
| The end of a letter lesson had to be scrolled on a phone on its side: the test stopped one screen too soon | `e2e/letters.spec.ts`, "the lesson fits" |
| "What sound does mop start with?" offered *p*, the sound that ends it | `src/content/letters.test.ts`, "offers no letter for the sound that ends the word" |
| A letter lesson had the child make *kid*, which the owner had said is only read | `src/content/letters.test.ts`, "has no word to make that may only be read" |
| The page for grown-ups counted fewer letter lessons as done than the garden did, for letters that the letter check had found | `e2e/letter-check.spec.ts`, "a child who has done letter lessons" |
| A finished book started over with a practice word, blank pages and questions before it showed its pictures, so a child could not simply look at it again | `story.spec.ts`, "a finished book opens at its pictures" |
| On a small phone, "To the treehouse" ran past the edge on the last page of a ten-page story, and the first test looked only at a five-page one | `story.spec.ts`, "the last page fits" |
| On a phone on its side, a book from the shelf opened as far down as the shelf was, with its top out of sight | `story.spec.ts`, "opens at the top" |
| The buttons for hidden grades had a bright gold edge, so the owner could not tell which grades were on | `e2e/app.spec.ts`, "a check mark says which grades show" |
| A letter put right on its space jumped back, because the voice was still talking. It looked as if the child had missed the space | `e2e/drop.spec.ts`, "waits in the space"; every `Tile` must say when it is `ready`, or the types fail |
| Where a letter landed was judged by the finger alone, so one held by its edge went back though it covered the space | `src/ui/drop.test.ts`; `e2e/drop.spec.ts`, "dropped near the space" and "held by its edge" |
| A finger resting on a waiting letter when the voice stopped would have counted it twice | `e2e/drop.spec.ts`, "counts once" |
| A letter taken off the board while the voice was talking waited wherever it was let go. Over the speaker button, with no sound, nothing could be pressed any more | `e2e/drop.spec.ts`, "waits under the board" |
| Where a letter had to come off a word, nothing showed whether to tap it or drag it. In the word chains the letters looked fixed, and dragging one did nothing | `e2e/drop.spec.ts`, "comes off by drag", "comes off by tap", "the place for it is on the screen" and "is lit and on the screen" |
| An ending such as *ing* had a tile for each letter in the word chains, so a child who moved the g saw the i and n go too | `src/activities/questions/chainMove.test.ts`, "together", and `e2e/drop.spec.ts`, "a whole ending" |
| The place for a letter that comes off lay over the letter, so one that waited there could not be taken back | `e2e/drop.spec.ts`, "put back on the board" |
| Once letters could be dragged off a word, a wrong one left letters behind that read as a rude word | `e2e/drop.spec.ts`, "leaves its print" |
| A fast drop beside the board now and then went back, because the tile was judged where it was last drawn | `e2e/drop.spec.ts`, "a fast drop" |
| On a new screen of words to tap, only the whole word was fetched ahead, and not its sounds, so the first tap could wait for the network | `e2e/read-to-someone.spec.ts`, "fetched ahead" |
| Words to read to someone put *fish* beside *shop*, which can suggest meat | `content/check.mjs`: no two of them may be a pair in `notBeside` or `apart` |
| The page of reading sheets opened as far down as the page before it was scrolled, so its grade buttons were out of sight | `e2e/sheets.spec.ts`, "open at the top" |
| On a busy machine two lesson tests failed though the app was right: one looked for each miss from outside the page and overlooked one, and one tapped "too soon" when the outline was already all the way around | `e2e/pattern.spec.ts`, "kept with the place" and "a golden outline": the page itself now notes the misses, and taps |
| The lesson on sh showed *fish* right beside *shop*, though the sheets and the word book kept them apart | `content/check.mjs`, "read badly side by side". It names the pairs that were live before it, in `liveBefore` |
| Dozens more pairs in lessons read badly together: *cat* and *cut*, *hole* and *poke*, *thick* and *chick* | `content/check.mjs`, "read badly side by side", for rows, chains, choices and the starting check's two pairs |
| Sentences, or their wrong answers, meant something else: *the wet chick*, a pig that bought a lamb, a fish in a shop | `phrases` in `content/kind-words.mjs`. `check.mjs` reads each sentence with every wrong answer put in |
| Silly sentences could put a bone on a pole, a kid in a van or a cow in a shop | `content/pieces.json` leaves *bone*, *kid*, *pole* and *shop* out of them, and `every-silly-sentence.md` lists the rest |
| *Duck* offered the letter *f*, which makes a swear word on the front. The check read only the row of letters | `src/content/letters.test.ts`, "with a wrong letter on the front of a word" |
| *Umbrella* offered *d* ("dumb-rella"), *lemon* offered *s* and *yarn* offered *p*. The check put a wrong letter in place of the first and never before it | `src/content/letters.test.ts`, "with a wrong letter on the front of a word" and `SOUNDS_LIKE` |
| Gold leaves around the rim of the pot looked like a crown | `docs/content-review.md`, crowns in pictures |
| A letter lesson named a pot between a fish and a newt, and *cut* just before *rat, cat, cap* | `src/content/letters.test.ts`, "no two words in a row that read badly together" |
| The word for short *i* was *iguana*, whose first sound is weak and which some Americans start with "eye" | `docs/letter-lessons.md`, rules for writing one |
| A right first letter was praised without its sound ("Yes! moon."), so a miss taught more than a right answer | `e2e/letters.spec.ts`, "a right first letter says its sound" |
| *Hut* sounded out was heard as *hot*, and *jet* as *jat*. A child reads *hut* beside a picture of a hat | "Checking" in `tools/voice/README.md`: the vowel of a sounded-out short *e* or *u* |
| A fast double tap on the homepage's *h* put it in and took it out again, and cut off the voice, because the button stayed while its meaning changed | `e2e/homepage.spec.ts`, "leaves it in" |
| A page used `overflow: clip`, which Safari 15 does not know, with `hidden` before it for that. The build drops the first of the two, so an old iPad could have slid sideways | `src/ui/colors.test.ts`, "Safari 15" |
| The homepage would have hidden the message that progress could not be opened or saved | `e2e/homepage.spec.ts`, "told to a grown-up" and "cannot save" |
| New tricky words ran off the printed sheet for *ou*, and a sentence with many r's off the one for *ar* | `e2e/sheets.spec.ts`, "keeps its words apart and inside the page", and `src/sheets/sheet.test.ts` |
| The arrow asked for a finished book to be read again, but the book opened at its pictures, so looking through it never moved the arrow on | `e2e/story.spec.ts`, "when the arrow asks for a story again", and `src/record/offer.test.ts`, "one story again a day" |
| *Other* sounded out was heard as "ah, there" | "Checking" in `tools/voice/README.md`: a word that starts with a held short *u* |
| The homepage opened with what Storywood lacks: no results yet, not finished, an early version. The owner found it weak | `docs/homepage.md`, "What it may say" |
| Start on the homepage led past how to add the icon, so a family on an iPad could begin in Safari, where progress can be lost | `e2e/homepage.spec.ts`, "nobody starts in Safari without passing it" |
| A change to the order of the *sh* words left the homepage with a picture of the old reading sheet | `src/sheets/sheet.test.ts`, "is shown on the homepage as it prints" |
| A child who missed every check was sent to the same lesson every day for a year, and a letter lesson kept no misses at all | `src/record/hard.test.ts` and `src/record/letters.test.ts` |
| Going by the hardest pattern put nearly every story in second grade, so grade buttons over them would hardly have helped. Found while drawing the mock-up | `src/content/stories.test.ts`, "no grade that holds nearly every story" |
| "Read a story and it will live here" was dark letters on dark wood, and the test for faint letters does not look at letters over a picture | It stands on a card now: `e2e/story.spec.ts`, "nothing ready" |
| Scrolled on a phone, a grade button in the treehouse lay over the way back to the wood and took its taps | `e2e/story.spec.ts`, "the way out stays on top" |
| A new child had three books to start with, and after reading one with a grown-up had the whole long list again | `src/activities/story/arrange.test.ts`, "nothing ready yet" |
| The letters came after the rule that one grade always stays on, and nobody went back to it, so the letter garden could not show by itself | `e2e/garden.spec.ts`, "there by itself", and `src/wood/grades.test.ts` |
| In a letter lesson, a child who asked again and then tapped the letter while the voice was talking never got the arrow to go on | `e2e/letters.spec.ts`, "taps the letter while it is said again" |
| A shared link's title began with "Storywood:", which Messages dropped, so parents saw "a phonics and reading app for children" | `tools/pictures/link-preview.test.ts`, "does not start with the name of the site" |
| A child who built *The chest is unlocked in the cave* was told to look again, because only *The unlocked chest is in the cave* counted. The check for a second right order knew a list of words, and *unlocked* was marked as safe | `src/activities/sentence/build.test.ts`, "has had its other orders looked for", and `e2e/sentence.spec.ts`, "another right order" |
| With more than one right order, a child who took back a word from the middle was shown the next word of a different order, and a word misread near the start of another order was not noticed. Found by playing it, before it went live | `src/activities/sentence/build.test.ts`, "after one of its words is taken back" and "misread in every right order" |
| A new reader had no story for the first five lessons, because every story used all five short vowels | `src/content/stories.test.ts`, "a story to read after the first lesson" |
| The two easy stories written for that would have come first for a child who reads much harder ones, most of all with kindergarten turned off. Found in review, before it went live | `src/record/parts.test.ts`, "a story for the lessons before" |
| Two fingers zoomed the app in, and a young child may not know how to get back. The rule against a double tap's zoom, `manipulation`, allows two fingers | `e2e/zoom.spec.ts`, "nothing on any screen can be zoomed" |
| The tiles for *section* and *station* could be put in order as words no child should spell, from the word's own letters. The check looked only for words with the spare letter in them. Found in review | `src/content/kind-words.test.ts`, "do not plainly build one of the worst words" |
| The app counted *-tion* as starting with a vowel, so it took *action* for a word that splits like *tiger*, and not like *rabbit*. Found by a test before it was seen | `src/content/uses.test.ts` |
| A cow with a cup full of shells also has a collection of shells, and a nap at the beach is also a vacation. Two pictures fitted one sentence. Found in review | `docs/content-review.md`, "No wrong picture also fits the sentence" |
| In the word book, long words such as *connection* ran past the edge of their felt, and tall creatures, the mule and the goat among them, had the tops of their heads cut off. Found by playing it | `e2e/word-book.spec.ts`, "long words stay in their columns" |
| Green soap on green grass could hardly be seen, so the cat seemed to have nothing. Found by playing it | `docs/content-review.md`, "easy to see at the size a child sees it" |
