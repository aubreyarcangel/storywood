# Letter lessons

For a child who does not read yet: letters and their sounds, before the first pattern (issue 37). The owner approved this plan on 2026-12-25. The words of
each lesson still need their own yes.

**Where it stands.** All twelve are written, and the owner approved them all with the garden on 2026-12-25.

**The plan**
- Twelve lessons of two letters: a m, s t, p i, n f, o h, d u, c r, g l, b e, j w, k v, y z. *Qu* and *x* come later, with their patterns.
- They live in a letter garden of their own, joined to the wood by an open arch, so no clearing moves. A child who reads never sees it, unless someone taps the *abc* button beside the grades. A child whose first pattern keeps being missed does too.
- On the name screen, "Can [name] read short words, like cat and sun?" takes the place of the Start button. *Not yet* and *Not sure* lead to a few letters
  first, and *Yes* to the starting check, which turns to letters if the child misses two of its first three words.
- `prototypes/letter-garden/` shows the garden and the way in, with what other programs do.

**One lesson**, about three to six minutes with what is said out loud (a guess: no child has been timed)
1. Find the two letters of the lesson before, by sound, and in every other lesson from the fourth an older vowel too. The first lesson has nothing to look back at. From
   the third lesson on, two more come from further back: one the child missed last time, or the ones left alone the longest.
2. Meet each new letter: an animal or a thing in its shape, its name once, and its sound.
3. Hear a sound and find its letter. Then hear a word and find the letter it starts with.
4. Put the new letter into a word, and hear it sounded out.
5. Hear the names of three pictures. Then read a word that the voice does not say and that was not made a moment ago, and tap its picture. One wrong picture starts with the same letter, so the first letter is not enough. The first lesson has only *am* to put together, and nothing to read.

**Said out loud** (`content/letter-aloud.json`)
- After each new letter's sound: "Your turn! Say sss." A gold outline goes around the letter for two seconds, and only then can the child go on. Hearing it again starts their turn over.
- In the middle of step 3, once the letters are found by sound, each small letter stands beside its big one, once: "Here is the small one. Here is the big one. They both say sss." Every question keeps to small letters. No line says
  "big s", because a letter's name after "big" can be heard as a rude word.
- After step 4 the voice and the child sound out a word together, twice, with a pause before each. Then the child reads two more words alone, made of letters they have met.
  The outline goes around each word while they try it, and a tap sounds it out to check. The word they said together, the words they made and the last word to read are not among
  them, because a word just heard can be said from memory. (*At* in *s t* is the one exception: there are only four letters then.) The first lesson has *am* together and none alone.
- Nothing is scored, because the app cannot hear them, and with no sound the child can still go on.
- Software listened to each word sounded out. *Vet* came out as *vat*, *cup* as *cub* and *ten* as *tan* when sounded out, so they are not used.
- The owner approved these words and steps on 2026-12-26.
- Why: a lesson had one word to read alone, and nothing asked the child to speak. Teaching children to join sounds is strongly supported (`docs/research/letter-sounds.md`).
  Asking a child to speak to an app that cannot hear, how many words, the length of the pauses and showing the big letter once are judgement.

A right first letter gives its sound and then the word: "Yes! Mmm, moon." A miss says the sound of the letter the child chose and then the right one. The right letter lights up
only as its sound comes. The question comes back once, after the others, but not the word to read, which is one question by itself.

**The letter garden** (`src/garden/`)
- Twelve nests, one for each pair of letters. The first tap says the two sounds, and the next one opens the lesson. Every nest has its own animal, named for
  one of its letters (`GARDEN_CREATURES`).
- An egg hatches when its lesson is done, or when the letter check found both its letters. The creature grows with each of the next two lessons, which ask for its letters
  again, and all are grown once the last egg hatches.
- The pointer marks the next lesson, and the arch when all are done. A letter missed on three days in a row brings its lesson back first (`docs/reading-record.md`). After one lesson it is gone until tomorrow, though every nest still opens. In the wood
  it points at the arch while there is a lesson left today, and at *short a* or a later pattern once all are done.
- The *abc* button beside the grades is the same mark as the grown-up's answer: on for a child who learns letters. The arch shows only while it is on, or for a child who keeps missing the first pattern (`needsLetters`). The app opens
  in the garden for as long as a lesson is left, or when no grade is on.
- With *abc* on and every grade off, the garden is all there is: no wood, no arch and no treehouse. The stories are for the child to read, and one who is still
  learning letters cannot yet. Any grade button brings the wood and the stories back. Once no lesson is left the arch appears, and going through it
  turns every grade on, as for a new child, so nobody is stuck. Turning the letters off in another place, such as *Move on to words*, does the same. This is judgement.
- Nothing in the wood moves for the arch. On an iPad it stands at the top right, above the *mix* tiles. A few trees that would stand in its way are left out while it shows, and on a phone it is small when the *mix* tiles are there. A finger still has 44
  pixels to tap, some of them beside its picture.

The growing, and one lesson a day, are judgement.

**In the reading record**, `letters` holds what a grown-up last said, the letters the letter check found, the lessons finished, and how each letter and the word to read went. `inLetterGarden` says
whether the garden is where the child belongs, and `nextLetterLesson` which lesson is next. A lesson whose letters were all found counts as done.

**The way in**, in `src/children/AddChildForm.tsx`, `src/activities/letter-check/` and `src/activities/starting-check/tooSoon.ts`
- *Not yet* and *Not sure* turn learning letters on and open the letter check. *Yes* opens the starting check and records nothing.
- *Skip to the wood* asks neither and does not turn learning letters on.
- The letter check asks for the eight letters of the first four lessons by sound, among four, and like the starting check never says whether a tap was right.
  It ends after three misses. Letters count once four are right, so luck seldom skips a lesson: about one child in 27 who knows no letters skips one, and without
  the rule one in eight. Of children who know half of the letters, about three in ten skip a lesson with one letter they do not know, and one in 25 a lesson with two. The
  nest they skipped stays open to them, and later lessons use its letters again.
- Seven of the eight right leads to words. Asking for all eight would keep about half of the children who know every letter in the garden, because each slips now and then.
- The starting check turns to letters after two misses in the first three words, for a child with no pattern yet. The plan said the first two words, but a child who only
  guesses misses both only about half the time, and two of three about eight times in ten. A child who reads is sent to letters by mistake about twice in a hundred.
- A child who knows the letters and then misses the words goes to the garden, not to the letters again. The starting check turns learning letters off as soon as it finds a pattern, or when it ends.
- On the page for grown-ups, *Start with letters* and *Move on to words* change it later. Neither takes anything away.
- These rates come from a simulation of made-up children who tap at random among the choices and slip one time in twelve. No study was found that compares ways to start.
- The words are in `content/letter-start-lines.json`. A new child on the live site has the Start button until everything for letters is approved.

**Rules for writing one**
- A letter is asked for by its one usual sound. A first word starts with that sound by itself: *sock*, never *ship* or *stop*.
- The two letters of a lesson look and sound unlike each other.
- A word to read has only letters the child has met.
- The picture is an animal where we have one that starts with the sound and fits the shape. *A* is an apple, *u* an umbrella, *v* a vase and *y* yarn. Someone who has not seen
  the name can say what it is: the first iguana and newt looked like frogs.
- The word for a new letter starts with its sound said clearly, and Americans agree on it. *Iguana* had a weak first sound, and some say "eye-guana", so *i* is an inchworm.
- A wrong letter on the front of a word makes nothing unkind by its sound, and no two words said in a row read badly together.
- No right answer stands beside a letter that looks or sounds like it, and no word asked about ends in the sound of a wrong choice, such as *lamb* with a *b*.
- An animal is in the shape of the small letter, and its face is never above a crossbar, where it looks like an animal with its arms held out.
- `src/content/letters.test.ts` holds what a machine can check.

**Evidence.** Why letters with sounds, why two at a time and why an animal in the letter's shape is in `docs/research/letter-sounds.md`. That there are twelve lessons,
the number of steps and questions is judgement.
