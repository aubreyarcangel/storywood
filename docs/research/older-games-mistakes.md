# Mistakes the older games already made

Spell Book, Story Time and Word Magic had most of these problems first, and fixed them. Look up what you are about to
build before building it. Checked on 2026-12-24 against lessons 1 to 54, some of which were still on branches.

**Where this comes from:** the history notes, issues and pull request descriptions in the `afterschoolgames` repository.
Numbers such as "issue 106" are that repository's. The history was read in shortened form, and comments in the code were
only searched, so something may be missing. "Avoided" means the code or content was read, unless it says otherwise.
Nothing was checked by ear or on a real iPad.

## We had repeated these

| What went wrong there | What fixed it | Storywood on 2026-12-24 |
|---|---|---|
| In a long word, misses were counted for the whole word, so help never went away | Counted for each beat (pull request 96) | **Open.** After two misses in a word, every later letter is lit (`SpellingQuestion.tsx`, `spelling.ts`) |
| Letter tiles side by side read as a rude word | A test that reads every tray in both directions, with a long list | **Open.** `rudeInTiles` reads left to right only, and 14 trays read badly |
| A spare tile made a word that sounds the same as the answer, and it was marked wrong | A reviewed table of spare tiles | **Open** for *red*, whose tiles can start *read*. `check.mjs` swaps one letter but does not add one |
| Words that follow a later rule were called rule breakers (issue 106) | A heading that says the letters have another sound | **Open** for *word* and *work* (lesson 36) and *warm* (lesson 35), which lesson 64 teaches. *ea*, *ow* and *oo* already use `otherSound` |
| Words needed a rule taught later (issue 108) | Moved or replaced | **To decide** for spelling *dried, fried, tried* and *skies* (lesson 47). Changing y to i is lesson 59 |

## Sound and voice

- **Speech that was muted, cut off or never played was scored as a miss.** Avoided: only a `heard` line counts.
- **Speech started on touch-down, which the iPad blocks** (issue 50). Avoided: it starts on `click`.
- **Sounds were said one by one with a vowel added to each** ("huh. oh. puh."), and *jumped* sounded like two beats (issue 104).
  Avoided: the lone stops are clipped, and smooth sounding-out is recorded.
- **The voice misread letters and short words in a line:** *am* as "A.M.", *es* as "ease", *a* as its name. Mostly avoided:
  every lone letter has its sound in `pronounce.json`. "Now you read" was once said as the past tense there. Listen to ours.
- **Words ran into their neighbours** and made another word or a rude one. Listen to the whole line, not each word.
- ***cost*, *log* and *wrong* were said with "aw"** beside a line saying o says "ah". Compare the word with its rule.
- **Opening a story cut off the line before it, and a picture appeared before the voice had finished.** Let one line end first.
- **Changing how a clip is made did not record it again.** Avoided: settings are part of each clip's name.

## Lessons and words

- **Rules were taught without their conditions** (issue 105). Avoided for ck, ff, ll, ss, zz, -es and rabbit words.
- **Wrong answers were made while the child played,** and came out rude, as names, or sounding right. Use a list a person has read.
- **A letter was offered only for the word that needed it,** which gave the answer away. So did a capital letter.
- ***I*, *a* and *I'm* could be picked by shape alone.** Give choices of a similar length.
- **A pattern, once known, was never checked again** (issue 107). Avoided: checks go on every 30 days.
- **Look-alike spellings were never mixed for review** (issue 107). Still a gap here on 2026-12-24.
- **Mixed practice repeated a word, and a limit on checks a day did not hold.** Test the limit across a reload.
- **Taking off an ending accepted only one of its letters.** Avoided.

## Sentences, stories and pictures

- **Two answers were right, or a wrong picture also fitted.** Read every choice against the whole story.
- **Silly sentences put an animal somewhere unkind.** Avoided: `content/build-sentences.json` says what cannot go together.
- ***In* and *on* pictures looked the same.** Avoided for 18 pairs looked at. A doll or bell *in* and *on* a bed look alike, so never
  offer both.
- **A picture showed another word** (a lamp drawn as a light bulb), **or did not match the sentence.** Ask someone who has not seen the
  word what the picture shows.
- **Numbers in a story did not add up, and a person was called "it".** Read for sense as well as spelling.

## Screens

- **A whole page stopped working when it opened with saved progress.** Test every screen with progress already saved.
- **Buttons went below a short screen, and long words ran out of their boxes.** Test the longest word on the smallest screen.
- **Colors were too close to read** (1.5 to 1), and the help glow looked like keyboard focus.
- **Letters mixed two shapes of a and g.** Avoided: one reading font.
- **Letters stayed lit after the sound ended,** and a card covered the sound button when the game was muted.
- **The iPad mixed old and new files after an update.** Not checked here.
- **"Level 1 · 10 books" was misread.** Show a label to someone who has not seen it.

## Saving

- **Two tabs overwrote each other, a wrong clock left days in the future, and a damaged save lost everything.** Avoided: `save.ts` reads
  again before writing, settles the dates and puts a damaged file aside. A second damaged file does replace the first one put aside.
- **Choosing the same level again wiped the run.** Choosing what is already chosen should change nothing.

## How we work

- **Some tests could not fail,** because they compared the code with itself. Break the code once and see the test fail.
- **Tests were loosened without anyone saying so.** Say it in the pull request.
- **Counts in documents went out of date.** Point to the command that counts.
- **A request that could mean two things was built the wrong way.** Ask first when the two would look different to the child.
