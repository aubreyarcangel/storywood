# Mistakes in tests, saving and what comes next

Read this before you change a test, what is saved, what the arrow suggests, or how we work. `README.md` beside this says what the guards are.

## From the older games

| What went wrong | Guard |
|---|---|
| A second damaged save replaced the first one put aside | `save.test.ts` |
| The help glow looked like keyboard focus | screen 3 |
| Two tabs overwrote each other, a wrong clock left days in the future, and a damaged save lost everything | `save.test.ts` |
| Some tests could not fail, because they compared the code with itself | screen 7 |
| Tests were loosened without anyone saying so | screen 8 |
| Counts in documents went out of date | screen 9 |
| A request that could mean two things was built the wrong way | screen 1 |
| A pattern, once known, was never checked again (issue 107) | `record.test.ts` |
| A limit on checks a day did not hold after a reload | `save.test.ts`, `offer.test.ts` |

## From Storywood

| What went wrong | Guard |
|---|---|
| The starting check saved each find too soon, so a few lucky guesses skipped lessons a child still needed, and later misses could not correct it | "seldom skips a lesson" in `starting-check.test.ts`, "lucky answers" in `e2e/children.spec.ts` |
| A question missed, left, and missed again the same day counted as two misses, and the rule breakers were then left out | "each pair once" in `e2e/pattern.spec.ts`, "two questions" in `e2e/squeeze.spec.ts` |
| Four tests failed in a run that crossed midnight, because they had written down today before it | `playwright.config.ts` starts every run at 8 in the morning |
| Two tests of the wobble took a busy computer for a slow wobble | `pattern.spec.ts` and `check.spec.ts` count wobbles, with `wobbles.ts`, and time nothing |
| The test for starting a new version now and then failed in Safari's engine, though the app had started it: Playwright was holding the site's page back, or asked the page something as it reloaded | `e2e/updates.spec.ts` gives the site's answer inside the page, and asks only after `load`. It failed once more on 2027-01-01, in a full run, and then passed 393 times in a row. The cause is not known, so a failure now says whether the app asked for the reload |
| Joining two copies of a child's progress dropped a miss, or a practice that misreading asked for | `tricky-words.test.ts` for words, `parts.test.ts` for patterns, checked or misread |
| Reading first allowed four checks in a row | `offer.test.ts` |
| The check on what goes live and the site itself held the same rule twice, and could disagree | both use `ready.ts`; `live.test.ts` runs both over the real content and compares them |
| GitHub's check was skipped, which looks like a pass | "Before a merge" in `AGENTS.md` |
| Safari's engine crashed in tests when a recording was loaded and dropped at once | `fakeVoice.ts` loads none |
| A story paused before its words changed went on without teaching its new tricky word | `story/session.test.ts` |
| Joining a backup forgot which sentences were read last that day, so the same ones came again | `merge.test.ts` |
| A test of double taps sent the second one over a second late on a busy machine, and failed now and then | `e2e/tapTwice.ts` counts the time inside the page |
| A test left each page just after it opened, which now and then broke Safari's engine | `saved-progress.spec.ts` opens every place in a page of its own |
| Safari's test browser crashed more than once in the test that opens every screen, because its Linux version now and then crashes as a page loads, and that test loaded 24 | `saved-progress.spec.ts` loads one page in that engine, and goes on by the address |
| Runs of every browser test were lost to a crash in Safari's engine, a time limit two seconds too short, and content that was still changing | `playwright.config.ts` sets what Safari's engine needs and one long limit; *Before a merge* in `AGENTS.md` |
| A place saved partway through a lesson would have gone on at the wrong step after an update changed the lesson's steps | `plan.test.ts` |
| The test that turns the device looked for movement before the app had handled the turn, so it could pass with the mistake there | `e2e/app.spec.ts` counts every movement the arrow is given, and waits for the wood to be drawn again |
| A test closed the page and opened another before Safari's engine had kept what was saved, so the child was gone now and then | `reopen` in `e2e/children.ts` carries it over |
| A child who read well but left the starting check early was kept among the letters | `e2e/letter-check.spec.ts` |
| Every browser test took the new way in, and none pressed the Start button that the live site still had | `e2e/live-site.spec.ts` plays the live build |
| A child who finished the letters could be asked them again, and the live site could have opened the garden with only one lesson | `e2e/letter-check.spec.ts`; `live.test.ts`, "everything for learning letters on the live site, or none of it" |
| The page for grown-ups counted fewer letter lessons as done than the garden did, for letters that the letter check had found | `e2e/letter-check.spec.ts`, "a child who has done letter lessons" |
| On a busy machine two lesson tests failed though the app was right: one looked for each miss from outside the page and overlooked one, and one tapped "too soon" when the outline was already all the way around | `e2e/pattern.spec.ts`, "kept with the place" and "a golden outline": the page itself now notes the misses, and taps |
| The arrow asked for a finished book to be read again, but the book opened at its pictures, so looking through it never moved the arrow on | `e2e/story.spec.ts`, "when the arrow asks for a story again", and `src/record/offer.test.ts`, "one story again a day" |
| A child who missed every check was sent to the same lesson every day for a year, and a letter lesson kept no misses at all | `src/record/hard.test.ts` and `src/record/letters.test.ts` |
| A new child had three books to start with, and after reading one with a grown-up had the whole long list again | `src/activities/story/arrange.test.ts`, "nothing ready yet" |
| The two easy stories written for that would have come first for a child who reads much harder ones, most of all with kindergarten turned off. Found in review, before it went live | `src/record/parts.test.ts`, "a story for the lessons before" |
| An activity could be added that kept no misses, as letter lessons did, and nothing would have said so | `src/app/misses.test.ts` names every activity |
| A child who misses every question after a story has no miss kept, and is led to nothing easier | `src/app/misses.test.ts` plays every story; `src/record/record.test.ts`, "whose questions were missed"; `e2e/story.spec.ts`, "missing the questions after a story" |
| Work was added to an update after its full run had started, so the run had to be done again | "Before a merge" in `AGENTS.md`: what is in an update is named first |
| The first version of that sent a child who reads well back to the first lessons, and with kindergarten off to lessons that did not show, where the arrow could not lead. Found in review, before it went live | `src/app/misses.test.ts`, "story"; `src/record/record.test.ts`, "a grade button hides"; `e2e/story.spec.ts`, "only patterns that show" |
| In the same version, a listener who tapped *Smoothly* by mistake could not put the practice back, and joining a backup could then hide a missed check | `src/record/record.test.ts`, "and a listener who marks it" |
| Three of its new tests passed with the rule taken out, because something else gave the same answer | screen 7: break the code once and see each one fail |
| A test run that was cut off left its server running, and the next run played the old build on it: a fix looked broken. It could as easily have let a broken build pass | `ps aux \| grep "vite preview"` before a full run, in `docs/screen-review.md` |
| A merge was finished with its conflict marks still in a page of `docs/`, which no check reads. Found at the next merge | `src/merged.test.ts` |
| A test pressed a key in the same moment as a finger lifted, sooner than anyone could, and failed now and then | `e2e/sentence.spec.ts`, "a word can be chosen with a keyboard", waits for the tile to forget the drag |
