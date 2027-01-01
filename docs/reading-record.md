# How the reading record works

The rules are in `src/record/`, and this page says why they are what they are. The plan sets the aim. The numbers are design
judgement, chosen on 2026-12-23, and each is one constant that can be changed.

## Knowing a pattern

- A pattern is **met** when its lesson step ends, or when the starting check finds it. A pattern that is part of another is met with it (below).
- The first check comes 1 day after the first lesson is finished, then 2, 4, 7, 14 and 30 days after the last one passed. After
  that it comes every 30 days.
- It is **known** at the third step, so 7 days after the lesson at the soonest. Checks go on after that, because a
  pattern can still be forgotten. The two steps after it open flowers on the creature's nest (`docs/wood.md`).
- A check has six questions, two each of pairs, chain steps and spelling (where words are made in two moves, one that changes and one that does not, in place of the chain steps), and allows one miss. The words change from one
  check to the next. Leaving partway counts for nothing. A missed check takes nothing away. The pattern asks for practice, and the check
  is offered again the next day.
- **Reading counts too.** Once a check is due, three different sentences, stories or mixes (below) stand in for it. Reading
  alone cannot make a pattern known. At least one real check must be passed, because a picture can be guessed.
- A story is one reading when two of its three questions are right, or both in a story that also asks why. The questions test understanding, so that shows only
  that it was really read. If someone listened and marked it, the mark decides: smooth is worth a whole check, and help
  is worth nothing. A step the story had already completed stays, because nothing earned is taken away.
- **Two or three questions with pictures missed after a story** bring its patterns back for practice, as two missed sentences do. See "Questions missed after a story" below.
- **Each chapter of a book in chapters is a story to the record**, with its own bookmark, readings and misses. Its last question is answered in words and counts for nothing, as *why* does not. It is finished once its questions are done, and its pictures keep a place of their own until the last. The pointer and the
  treehouse offer one chapter at a time, and a begun book before any other story. The page for grown-ups counts the book once, when every chapter is read.
- Looking at a book from the shelf is not a reading, so nothing is saved and the pointer does not move on. When the pointer asks for a story to be read again, and none has been
  read that day, a book from the shelf opens to be read first, with its pictures at the end. Without that the pointer would wait there all day. **Read without pictures** starts one, or goes on
  with one left partway. One that has come to its pictures goes on there when the book is opened.
- Words the child tapped to hear, and anything read with a grown-up, earn nothing and cost nothing. Questions missed after a story are the one difference (below).
- Two misreadings in a row bring a pattern back for practice.

Spacing practice out is well supported, but no study tested this schedule. It is close to Spell Book's, which children have
used.

## A pattern that mixes others

*short-vowels* mixes four patterns that were made after it: *short-i*, *short-o*, *short-u* and *short-e*. Each names it as `partOf` in its file.

- A child who has finished *short-vowels*, or was found to know it, counts as having met its parts (`withParts`). They are not sent back to learn them. Each part
  shows a new egg and is checked from the next day, and a miss brings back that one lesson. Nothing the child had changes.
- That is the same for a new child who opens *short-vowels* first and finishes it. This is a choice: the checks then show which part needs its lesson.
- The parts count as met on the day *short-vowels* was, so the pointer does not take them for the newest lesson. Their wait starts on the day they are added, and is saved at once.
- A part that the starting check asked about and the child missed stays new, so they get its lesson.
- Outside the parts' own sentences, a word such as *pig* counts for *short-vowels* only. So later sentences and stories need that and not its parts.
- Two stories, *The Hat Ran* and *The Fog*, are made for the lessons before *short-vowels*, and name its parts. Once a child has met *short-vowels*, other ready stories come before those two and the pointer does not ask for them as new, and asks for them again only when no other has been read, so a child who reads harder ones is not sent back. While *short-vowels* rests, they come first again.
- When the pointer offers any ready sentence (rule 7 below), those of a part the child was never taught come last.
- When two copies of a record are equally far with a pattern, the one that was last checked, practiced or brought back by misreading says whether it wants practice. A copy in which the child did something beats one where the pattern was only found or counted as met.

## Tricky words

- A tricky word is taught on a card, just before the first sentence or story that uses it. It then comes back on later days, one word
  just before a sentence, or before a story's invitation, and never as a check of its own. A book opened from the shelf only to look at brings none back.
- It waits the same days as a pattern: 1 after it was taught, then 2, 4, 7, 14 and 30 after the last time it was remembered. It is known at the third step.
- The child **builds** it from its letters and one more, and the next time **finds** it beside three other words. The two take turns. Some, such as *two*, are only ever found: `content/tricky-word-practice.json` says why.
- A miss takes nothing away. On a later day the child looks at the word's card and builds it (or finds it, if it is only ever found), and it is asked again the day after that at the soonest.
- **It fits inside the four checks a day.** At most six words come back in a day, as many as a check has questions, and together they count as one of the
  four. No word comes back after four checks (two on a story day, below), or straight after two in a row. A word by itself does not count as something else between two checks,
  and it is not counted as one of the two in a row, because it is a single question.
- No word comes back before a sentence or story that has new tricky words to teach, or before a sentence to read with a grown-up, who may help.
- With no sound, nothing is asked or counted, and the child can go on to read.
- While more than three new ones are left before a story, a button goes straight to reading. A new reader met 15 before the first chapter of *The Last Bed on the Train*, over a minute of cards.
  The words skipped count as not taught, so the next story that has them offers them again. A tap on one in the story still says it.
- A word of one letter (*a*, *I*) does not come back. A word taught before this was added counts from the day it was taught.

This follows Story Time, where a child builds the word when it is first met and then finds it 4, 11 and 25 stories later, one before a story. Building
comes first here too (the owner, 2026-12-24). But a first sentence can bring three new words and a story six, so it waits for a later day, and the two keep taking turns. Having children spell a word worked better than
only looking at it in one study of kindergartners (Colenbrander and others, 2022, as Story Time's teaching notes report it). The days, the six and the turns are
design judgement.

## Words made

- A word is kept the first time a child makes it from letters: in the lesson, in a chain or in two moves, in the spelling, in a later check or in a mix. A miss
  on the way does not matter. Words only tapped are not kept, and neither are tricky words learned as such, which come back in their own way. *Go* and *no* are kept when the lesson on open vowels asks for them.
- It decides nothing about what is known, and nothing takes a word away. A word that leaves the lessons stays saved and does not show.
- A pattern's words are all those it asks a child to make (`made-words.ts`). Two patterns can share a word, such as *cat* in short a and in *c or k*, and then making it
  once counts in both. So no count changes when another pattern is added. A word made in two moves that does not change belongs to the pattern it comes from, or
  to the one that asks for it where no pattern has it. The treehouse's total counts each word once.
- A page shows once the child has met its pattern and made a word of it.
- **A sitting asks for new words first,** as in Spell Book: the two chains with the most words not made yet, then four words to spell, new ones first.
  `plan.test.ts` holds that every pattern can be filled this way. A sitting that stopped partway keeps its chains.
  A pattern with words made in two moves has those in place of the chains: two that change, new ones first, and two that do not. Where some lose a letter
  and some take one in, as in *baker* and *runner*, the two that change are one of each, even if only one is new. A place saved with
  one of these does not fit the other, so after an update that switches them the child goes on from just after the lesson.
- **Words that sound the same** (*sea*, *see*) have no chains. A sitting has five pairs, those with words not made yet first, and a sitting that stopped partway keeps its
  pairs. The starting check passes over this pattern, because it asks which word a child hears.
- Some words would read badly side by side, or one under the other. The book has four words in a row, or two on a narrow screen, so that it can
  keep them apart in both (`inKindOrder`). It takes the pairs from the list the reading sheets use and `apart` in `content/word-book-lines.json`.
- Words made before this was added were never saved, so a child who has played already starts with an empty book.

Spell Book also keeps words the child only found by ear, shows the newest first and says when a page is full. Here words stand in the order they were made, and a full page has green thread and no message. These are design judgement, to keep it calm. Nobody has studied whether such a collection helps
children read; it is here because it worked well in Spell Book.

## Questions missed after a story

The owner asked for this on 2026-12-31. Before it, a child who missed every question got no extra help, and the misses were not kept.

- It takes two missed first answers of the three, the same line as for a reading that counts. Each counts as one misreading, so the practice comes at once. One heard miss with
  another question unheard is one misreading.
- **It adds nothing while two patterns wait for practice** (`MOST_WAITING_FOR_A_STORY`), whatever brought them, because a late story uses dozens and a picture does not show which one was hard.
  Those that come back are the ones the child is least sure of: remembered the fewest times, and of those the ones taught last, so that a child who reads well is not sent back to *hat*.
- **What does not count:** a pattern that is resting or that a grade button hides, a story read with a grown-up because it was not ready, and a story with a pattern the child has not met. There
  the new pattern explains the misses better.
- **Tapping a word to hear it makes no difference here.** In a sentence it takes that word's patterns out of a miss. A short story has so few patterns that one or two taps would leave a child who
  needs help with none.
- **The listener's mark decides.** Smooth ends the practice the story brought back (`broughtBack` on the story), because the child read the words. The last mark tapped is the one that counts.
- Nothing earned is taken away, the story stays on the shelf, and the child sees nothing about it but where the arrow points. A grown-up sees the patterns under *Good to practice*.

**A story that asks why** has two questions with pictures in place of three (`why` in its file). Then:

- Both missed bring practice, as above. One missed is half of them, too little to go on, so it adds no reading and costs nothing. Where there are three, one miss still leaves a good reading.
- *Why* and its clue are not reported at all. A miss there shows that a child did not work something out, not that they could not read a word.

**Its limit:** the questions test understanding. A child who reads every word and does not follow the story gets practice of sounds as well, unless someone listens and marks it. Two lessons at a time is the most that costs. No study
tested this: it is design judgement.

Story Time brings the same story back later with other wrong pictures, and one miss in three is enough for that. Here two are, and the sounds come back in place of the story.

It costs little. This is a simulation of a year, with 12 runs for each made-up child (`RUNS=12 npm run pretend-children`):

| Child | Every pattern met | Known at the end of the year |
|---|---|---|
| Learns fast | day 109, now 111 | 82, now 82 |
| Typical | day 170, now 171 | 82, now 82 |
| Forgets fast | day 347, now 352 | 77, now 76 |
| Struggles | 50 patterns in the year, now 49 | 48, now 47 |
| Only guesses | 4 patterns in the year, now 5 | 0, now 0 |

The child who misses everything is not in it, because nothing changed. It shows what the practice costs and no gain: made-up children cannot say whether it helps.

## Read to me

Nearly everything else here is counted from a tap, and a child can tap the right word without being able to read it. So a grown-up can listen for two minutes while the child reads
six words and a short page with no voice to help, and taps each word that was hard. It opens from the page for grown-ups, once the child has met every lesson and tricky word it uses. Each check is offered once, because its words are new only once.

- **One hard word brings its lesson back,** because someone heard it. Nothing is added while two wait for practice. First comes the lesson behind the most hard words, and of those the one taught
  first. `hard` in `content/read-to-me.json` says which lesson goes with each word. That is a judgement too: *crept* is there for its blend, and the child may have missed the e.
- A hard tricky word is shown and asked again on a later day, without waiting for its gap.
- **A word read well earns nothing,** because one word is too little to show that a pattern is known. Nothing earned is taken away.
- Words are new: `content/check.mjs` stops when one of the words under `spellings` is anywhere else in `content/`. Other lessons may still teach the same letters.
- It is saved only at the end, or at *Stop here*. The last time is kept for each check, and only the page for grown-ups shows it, with no score: the child's last screen says thank you, and not which words were hard.
- The pointer never asks for it, and a child is not told of it, so leaving it out costs nothing.

**What the evidence is.** Reading aloud again and again with guidance had a moderate effect on reading, 0.41 on average, in the [National Reading Panel's review](https://www.nichd.nih.gov/sites/default/files/publications/pubs/nrp/Documents/ch3.pdf).
Its studies were with grades 2 to 9 and mostly read one passage several times, over weeks. Parents who were shown how to listen helped more than those only asked to
([a review of 20 studies](https://carleton.ca/cllr/parents-and-educators/parent-involvement-and-learning-to-read-meta-analysis/)). Neither tested a short check like this one. Six words, one page, once a week and which lesson comes back are design judgement.

| | Spell Book | Story Time | Word Magic | Storywood |
|---|---|---|---|---|
| Who listens | a grown-up, with a printed sheet | a teddy bear, and a rest card asks for a grown-up | a rest card asks for a grown-up | a grown-up, with the app |
| What is read | 40 of a page's own words, in one minute | a story | sentences already made | 6 words and a page, all new |
| What is kept | a count written on paper, for 4 tries | nothing | nothing | the hard words, whose lessons come back |

## The mix

A **mix** is six questions that go back and forth between three patterns: find a word, spell a word, by turns. It opens from three wooden
tiles beside the path, once three patterns that show have hatched. That is a finished lesson, or a first check passed on one the starting check found.

- **It starts from the pattern left alone the longest,** then one that is easy to mix up with it (`src/content/alike.ts`), if one has hatched and was not
  worked on today, then the next longest. Each is asked once to find and once to spell, and never twice in a row.
- **It is never extra.** The pointer offers one a week, in place of something else: of a check, on a day that would have all four, or of a whole lesson again
  when nothing else is left. A story that has taken the place of two checks leaves no room for it that day. It comes after two of the day's checks (tricky words count as one), and itself counts as one of the four and of two in a row.
- **The pointer never offers a mix and a check on the same pattern on one day,** or a mix on the day of one of its lessons. A child can still choose either.
- **Both questions right** on a pattern is one right reading, which helps only when that pattern's check is due. Two words are too few to be a check.
- **A miss** on a pattern is one misreading, just as in a sentence. It takes nothing earned away, but it starts the count of right readings again,
  and a second misreading in a row, in a mix or a sentence, brings the pattern back for practice.
- A missed question is not asked again in the mix, as in a check, so it is always six. Leaving early counts for nothing, and only the first mix of a day counts.
- It gives no score, creature or star. Each right word has the small celebration it always has, and the end says "You did it!".
- Its patterns count as worked on that day, so the next warm-up starts with others.

One a week is a trade. This is a simulation with these rules, for a child who plays 15 minutes every day and has a tricky word come back every day:

| Mixes the pointer offers | Every pattern met | Every pattern known | Most checks waiting |
|---|---|---|---|
| None | day 84 | day 136 | 53 |
| **One a week** | day 84 | day 140 | 56 |
| One every three days | day 84 | day 145 | 60 |
| One a day | day 83 | day 160 | 66 |

**The evidence for mixing in phonics is thin.** In the study nearest to this one, with 417 first graders and six vowel spellings, mixing them all was not reliably
better than two at a time. A small early edge was gone at the later test. Putting look-alikes such as *ea* and *oa* together helped during practice when the other letters varied
([McMurray and others](https://pmc.ncbi.nlm.nih.gov/articles/PMC8153404)). That is why a mix looks for one look-alike, and why it is only once a week.
The rest is design judgement, after Spell Book.

**Its limit:** each question keeps its own pattern's words and tiles, so *cake* and *rain* come one after the other, but a child is seldom asked to choose
between *a_e* and *ai* in one word. Spell Book's mix has the same limit. Changing it needs new questions for the owner to read.

| | Spell Book | Storywood |
|---|---|---|
| Questions | 6, and each missed one again | 6, always |
| Patterns in one | up to 6 | 3, each asked twice |
| Opens after | 3 finished | 3 finished |
| Who starts it | the child | the child, or the pointer once a week at most |
| Which patterns | look-alikes first, then any | the one left the longest first, then a look-alike |
| What a miss changes | nothing | one misreading |

## What a grown-up sees

The page for grown-ups puts every pattern a child has met in one of four places (`progress.ts`), in the order they are taught:

- **Taking our time with:** three checks missed in a row, until one is passed.
- **Good to practice:** it wants practice now, whether or not it was known before.
- **Knows well:** known, so remembered on three later days or more.
- **Still learning:** met, and not known yet. What the starting check found is here until later checks show it.

Under the children, *How to help* has a few short tips (`content/helping.json`). Parents who listened to their child read helped more when shown how
([a review of 20 studies](https://carleton.ca/cllr/parents-and-educators/parent-involvement-and-learning-to-read-meta-analysis/), read through a tool that summarizes pages). Parents who taught set exercises helped most of all, but that asks
more of a family. Waiting about five seconds is common advice ([Learning Potential](https://www.learningpotential.gov.au/articles/the-tricky-words-trick-pause-prompt-praise)). How long and how often to listen is judgement.

The page shows patterns of every grade, also those turned off in the wood. A child may look at the page too, so its words are kind
and it gives no scores.

## Sets of sentences

Sentences come in sets of five. Then there is a silly sentence and "You did it!", and the child goes back to the wood or plays again. A set left partway
goes on from there, on another day too. The record keeps one number for each pattern: how many sentences were read while the pond was open on it.
A pond adds up its patterns' numbers, so a set begun on one can end on another. They decide nothing but the marks and the water lilies
(`docs/wood.md`). Joining two copies keeps the larger of each.

Word Magic rested after ten. Five is design judgement: these sentences have pictures to choose from or words to put in order, and a pattern's
ten make two sets. "Play again" brings the pattern's other sentences before any comes back.

## When something keeps being missed

After **three misses in a row, each on its own day**, something easier comes first and a grown-up is told (the owner, 2026-12-26). Before this, a child who missed every check was sent to one lesson for ever.

- **A pattern** counts its missed checks in a row (`missedChecks`). Finishing its lesson again does not clear the count, and a passed check does. After the third it rests for three days: no
  practice, check or mix, and no sentence or story that uses it. Then its lesson comes back, and one more miss is another rest.
- **While it rests**, the pointer offers an earlier pattern the child has remembered, once a day, and then goes on as usual. While two rest, it offers no new pattern.
- **With nothing remembered yet**, it offers the letter garden, one lesson a day, and no new pattern. The arch is there until a first check is passed. A child who has done all of them gets the one from longest ago. Turning the *abc* button off does not end it, because a child can tap that too.
- **A letter** counts the days in a row on which a first answer about it was missed (`letters.asked`). After three, the garden's pointer goes back to the lesson that taught it, and leaves it alone for three days after that. Repeats and new lessons take turns, so a child who misses much still gets to the end.
- **Reading a word alone** in the letter lessons is counted the same way (`letters.reading`). It changes nothing for the child. A grown-up reads that joining sounds often comes later.
- Nothing is locked, and nothing earned is taken away. The child hears only "Nearly! Let's play something else, and try this one again another day."
- Each letter lesson from the third on also asks for two letters from before the last lesson: a missed one first, then the one left alone the longest (`olderLetters`).
- The questions missed in a lesson, spelling too, are kept with the pattern (`missedInLesson`). They decide nothing yet. Misses in the warm-up are about other patterns and are not kept.
- The lesson on words that sound the same keeps the pairs of each finished sitting (`alikesMet`), because one sitting has five of the eleven. The next sitting has the others first, and
  checks and mixes ask only about those the child has met.

In a simulation of a year, a child who misses everything went from 364 checks on one pattern to 93, with a letter lesson on almost every day.
A child who only guesses is no longer led on by a lucky check: 4 or 5 patterns met in the year. For children who learn quickly, typically or slowly, the
number of patterns met in a year and the day every one was known stayed about the same. Three misses, three days and two patterns are design judgement.

## The suggestion

The first of these that applies:

1. A lesson left unfinished.
2. A pattern that wants practice, unless it is resting (above).
3. A check that is due, up to four a day, or three when tricky words have come back. Once a week, on a day that would have all four, a mix takes the place of one. After two in a row, the child reads, learns or practices something before the next.
   Every other day a story comes after two checks and takes the place of the other two: the first one that is ready and not read, or else the one read longest ago.
   A story the child chose takes their place too. When there was also a story the day before, none is taken away, so a child who reads every day keeps
   the checks and the mix. The day's tricky words keep to the same limit. None of these stories uses a pattern that is resting, and a child who keeps
   missing the first patterns, with nothing remembered yet, gets none.
   While a pattern rests, something easier comes here.
4. A sentence for the newest pattern, until three have been read right.
5. A ready story not read yet.
6. The next new pattern, up to two a day.
7. Any other ready sentence.
8. The next new pattern, even after two.
9. The story read longest ago, if none has been read that day, then a mix if there has been none for a week, then the pattern left alone the longest, for practice. One whose check is due comes only when they all
   are, and then its nest opens the lesson, not the check.

Four checks a day suit the 82 patterns best. This is a simulation with these rules, for a child who plays 15 minutes every day, passes
about nine checks in ten and also reads. How long each thing takes is our guess:

| Checks a day | Every pattern met | Every pattern known | Most checks waiting | Time spent in checks |
|---|---|---|---|---|
| 2 | day 52 | day 117 | 74 | 20% |
| 3 | day 56 | day 96 | 62 | 29% |
| **4** | day 71 | day 99 | 46 | 32% |
| 5 | day 84 | day 95 | 16 | 34% |

Two teaches quickly and then leaves most patterns unchecked. Three does as well as four at meeting and knowing them, and four leaves fewer checks
waiting, which is why it was chosen. More than four slows new lessons and hardly makes them known sooner.
Four would put about three checks in a row at the start of a day, which can feel like a test, so no more than two come together. A child who
plays only 10 minutes, five days a week, would spend about half of it in checks at four, against 44% at three. Watch for that.

The table is from before the story every other day (the owner, 2026-12-26). Another simulation, of 12 minutes a day with other guesses, compared the two:
a typical child's share of time on sentences and stories went from 15% to 23%, and every pattern was met by day 174 instead of 169.

**A story in place of two checks** came from an audit in December 2026: sentences and stories were a small part of a child's time. This is a simulation of the real rules
and content, 12 minutes every day, 10 children for each row. How fast each learns and forgets, and how long each thing takes, are guesses:

| Child | Time reading sentences and stories | Time in checks | Every pattern met |
|---|---|---|---|
| Learns quickly | 19%, now 25% | 42%, now 35% | day 108, now 113 |
| Typical | 15%, now 23% | 47%, now 37% | day 169, now 174 |
| Forgets quickly | 9%, now 18% | 45%, now 36% | day 327, now 336 |
| Struggles | 7%, now 18% | 43%, now 36% | 56 patterns in a year, now 52 |

A story every day gave a typical child more reading, 34%, but moved the last lesson to day 203. Reading connected text every day has moderate evidence
([federal guide](https://ies.ed.gov/ncee/wwc/PracticeGuide/21)). Every other day, and two checks for a story, are design judgement.

A pattern stopped partway goes on from the same step for the rest of that day. On a later day it starts from the warm-up and the
lesson again, because by then they are worth hearing again. What was learned is kept either way.
The words that break the rule show only after a lesson that went well: at most one question missed in the pairs, and one in the chains or the words made in two moves, as
in Spell Book. Those misses are kept with the place, for that sitting only, and cost nothing else.

These limits shape only what the pointer marks. A child can always choose anything that shows, except the check of a pattern the pointer offers as practice (rule 9). Turning a grade off in the wood
(`docs/wood.md`) hides its patterns, and the pointer then passes over them and their sentences. What was done today still counts
toward the limits. Nothing in the record changes, and any child can turn the grade on again.

## The starting check

It opens with one spoken line, so that a child who meets words they cannot read knows that is fine. The line is said once, and
"Hear it again" repeats only the question.

It never asks more than sixteen questions, however many patterns there are. Patterns are taught in order, so the check looks for
the child's place in that order. It starts at the first pattern, jumps ahead after right answers, and closes in on the place
where they stop. A beginner who does not guess is done after five questions, and never gets past the second pattern.

It ends after five misses, unless the child has more right than missed. So a beginner is asked fewer questions than before.
A child who knows five or ten lessons is asked one or two more, and misses about six, one more than before. We tried ending at six or seven misses whatever was right.
It saved less than one question, so it was left out.

- Patterns before the child's place are found **without being asked about**. Two right answers must be at a pattern or beyond it.
- One missed pattern can be a gap, so the check looks past it once and leaves it out. It then has fewer
  questions left, so it may stop short of the child's place.
- No pattern is asked about more than three times, so a child is never asked for the same word twice.
- Each question comes from the pattern's close-sounding sets (`closeWords`) once the owner has approved them. Until then, and
  where there are too few, it has four words from two of the pattern's pairs. It does not say whether an answer was right.
- The close-sounding words are what stop guessing. With words from the pairs, a child who hears only the first sound is often
  choosing between two words, however many are shown. The rules count a right answer without the pattern as 35% likely and a
  slip as 8%, and call a pattern found when they are 85% sure. These are guesses of ours, to check against real use.

It asked twelve questions until there were 82 patterns. This is a simulation with the rules before and after, 5,000 children for each row. They know the
first lessons up to a place, slip one time in twelve and guess blindly among the three or four words when they do not know:

| Lessons the child knows | Questions asked | Found by mistake | Three or more by mistake | Has, but not found |
|---|---|---|---|---|
| 0 | 9.9, now 7.1 | 1.7, now 0.7 | 19%, now 8% | 0, now 0 |
| 5 | 12.0, now 12.7 | 1.6, now 0.4 | 12%, now 3% | 0.3, now 1.0 |
| 10 | 12.0, now 14.2 | 2.6, now 0.5 | 22%, now 7% | 0.6, now 1.7 |
| 20 | 12.0, now 15.7 | 2.5, now 0.4 | 20%, now 3% | 1.9, now 2.4 |
| 40 | 12.0, now 16.0 | 1.6, now 0.3 | 15%, now 3% | 4.8, now 5.6 |
| 60 | 12.0, now 16.0 | 0.3, now 0.1 | 3%, now 1% | 6.7, now 5.1 |
| 82 | 12.0, now 16.0 | 0 | 0% | 13.4, now 7.2 |

- **Most of the mistakes came from saving too soon.** A find was kept for good once it was 85% sure, so a few lucky guesses in a row
  could not be corrected by later misses. Now only finds that are 98% sure are saved partway. The rest are saved when the check ends or the child leaves.
  If the app closes first, they are lost, but the check was not finished and can be had again from the page for grown-ups.
- A child who never guesses or slips starts at most one lesson early, against ten before.
- **Guessing by ear is still the weak spot.** For a child who gets 45 in 100 right without knowing the pattern, about 5 or 6 too many are found
  when they know up to 20, against 8 to 10 before.
- A lesson not found is only offered to a child who already knows it. That is the smaller mistake, so a few more of those were accepted.

Counting a lucky right answer as more likely than 35% finds fewer by mistake, but strong readers then start several lessons earlier. So it stayed at 35%.
The next days' checks bring a pattern back for practice when it was not really known, at most four a day.

A grown-up who adds a child can skip the check, and the letter check with it. Then nothing is found, every lesson is new, and the check can still be had from the page for grown-ups.
Leaving early keeps what was found so far. A child who left before the first answer can still have it, from the page for grown-ups.

A pattern found this way is met, not known. Its first check comes the next day, and passing it hatches the creature.

## Saving

- Everything is in the browser's local storage, under one key. A backup file holds every child on the device, names
  included, so it belongs with the grown-up and never in this repository.
- Restoring a backup joins it with what is there and keeps the furthest of each. Whether a tricky word wants
  practice comes from the copy where it was tried last, and so does a pattern's when both are equally far. A child is matched by a hidden id, so a
  child set up separately on two devices comes back as two children.
- The pages a child writes in *My book* (`pagesWritten`) are in the record too, and decide nothing. Each has an id, so joining two copies keeps every page once.
- If the device will not save, or the saved file is damaged or from a newer app, play goes on and `problem` says what a
  grown-up should be told.
- **Safari deletes a site's saved data after seven days of Safari use without a visit.** An app added to the home screen
  counts its own days, so it is not expected to happen there
  ([WebKit, 2020](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/)). Ask grown-ups to add
  Storywood to the home screen, and to do it before play starts, because the browser and the home screen keep separate progress.

## Letters

`letters` is for a child who does not read yet, and holds what a grown-up last said, the letters found and the lessons finished. `docs/letter-lessons.md`
says how it is used. It never changes what the record holds about patterns.
