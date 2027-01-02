# The Sentence activity

How the activity behaves and why. The words are from `GLOSSARY.md`; the rules every activity keeps are in `docs/plan.md`.
The rules here live in `src/activities/sentence/` as plain TypeScript, with tests.

It has three parts. **Read and choose** checks that a child read every word of a sentence. **Build it** has them put one together
from mixed-up words. The two take turns. **Silly sentence** lets them make one of their own, and nothing in it is scored.

## Read and choose

1. **Tricky words first.** If the sentence uses a tricky word the child has not been taught, that word is taught on its own.
2. **Read.** Only the sentence is on screen. There is no picture, so nothing gives the words away. Tapping a word sounds it
   out. The child taps **I read it!** when ready, however long that takes.
3. **Choose.** Four pictures appear in a shuffled order. The sentence stays above them, so looking back is always possible.
4. **Right:** the picture grows, the voice reads the sentence back, and **Next** appears. Nothing
   moves on by itself.
5. **Wrong, first time:** that picture fades, the word that was misread glows, and the child looks again.
6. **Wrong again:** the word is sounded out and the right picture glows, for the child to tap. Nobody gets stuck.

Then comes another sentence, for as long as the child likes. Leaving at any moment loses nothing.

**What gets reported to the reading record.** The first answer only, with the facts around it: the patterns in the words the
child had sounded out for them before answering, and the patterns in the word a wrong answer misread. A child who mixes up
*on* and *in* has not shown any trouble with short *a*, so right or wrong alone would not be enough. How much each fact
counts is the reading record's decision (`docs/reading-record.md`). The question is on the screen, not in the voice, so a child who cannot hear can still
answer and be scored.

**Which sentence comes next.** Ready sentences of the pattern the child picked that they have not read, then unread ready
ones from other patterns, then the one read longest ago. If nothing in the picked pattern is ready, a sentence is offered for reading
with a grown-up. It is never locked, and the report says a grown-up was there.

## Build it

1. **Tricky words first,** as in reading.
2. **The picture comes first,** because it is what the sentence has to say. Under it are a board with one place for each word, and the words
   mixed up, with **one extra word** that does not belong.
3. The child taps a word or drags it to the board, and it goes in the first empty place. Tapping it there takes it back. No word is
   said on a tap, because a word said aloud need not be read. Every place is the same width, so its size gives nothing away.
4. **The last place filled is the answer.** Right: the voice reads the sentence the child made, and **Next** appears.
5. **Wrong, first time:** the wrong words wobble and go back. The words that are right from the start stay, in the right order that the whole
   board fits best, and the child goes on with that one.
6. **Wrong again:** the next word of that order is sounded out and its tile lights up, and so on to the end. Nobody gets stuck.

**When.** Every visit starts with reading, and then the two take turns. A sentence that cannot be built is read, and building waits
for the next. A sentence for reading with a grown-up, or one whose picture is not made, is never built.

**The extra word** is one that the sentence's wrong pictures already use (*hat* for *mat*), and only one the child can read.
A describing word that could be true of something else in the picture is never offered, because a true sentence would then be wrong: *plain* with
*The marvelous machine makes bubbles*. They are under `describesOthers` in `content/build-sentences.json`.

**More than one right order.** *The unlocked chest is in the cave* can also be *The chest is unlocked in the cave* or *The chest in the cave is
unlocked*. Each is good English and true of the picture, so each is right, even where one sounds a little odd (*The leaf is gold on the path*, *The
chest is in the cave unlocked*) or the picture cannot show it false (*The box is in the unlocked van*). They
are written out under `otherOrders` in `content/build-sentences.json`, for the owner to read, and each has its own recording. An order that makes no
sense, or that the picture does not show, goes back. Every right order starts with the word that has the capital, so *in the cave is The unlocked chest* and
*a cat has The hat* go back too. A test names any new sentence whose words could move and that nobody has looked at yet.

**Which sentences.** Every right order must be known, and no order may be unkind, since a child can put the words in any order. So a
sentence is only for reading when it has more than seven words, more than one person or animal, a place that could move
(*The duck in the nest is sleeping*), or a word listed in `content/build-sentences.json`: *The pig has a small hat* could also be *The small pig
has a hat*. Heavy things are listed there too, so that nothing heavy can be put on an animal. The extra word is never a person or animal.
The tests write every sentence that can be built to `content/every-built-sentence.md`. Read that list through when sentences change.

**What gets reported** is the first full board, like the first picture. It counts against the pattern of the word left out only when the extra
word took its place. Words in the wrong order count against no pattern. *the* in place of *The* is right.

## Silly sentence

A child can open this at any time, and it is the last step of every set of five sentences, before "You did it!". It can always be skipped.

- The sentence is *The ___ is ___ the ___.* **One blank is asked for at a time** (who, in or on, where), on screen and aloud.
  In Word Magic, showing every blank and every word at once left a child unsure what to do.
- Up to six words are offered at a time, without pictures, so choosing means reading.
- Whoever is picked appears straight away. The whole picture appears with the last word, and the voice reads it.
- A blank with one possible word fills itself.
- Tapping a word in the sentence sounds it out, as everywhere. A **change** button under a word swaps it. If the new word
  rules out a later one, that one is asked for again.
- **Make another** and **Back to reading** are both there once it is finished, and leaving is possible before then too.

Nothing here reaches the reading record.

## What every sentence needs

They are in `content/patterns/`, in the shape of `Sentence` in `src/content/types.ts`. `checkSentence` checks each one, so a
sentence that breaks a rule fails the tests.

- The words in it that use the pattern, every pattern it needs, and its tricky words.
- **Three wrong pictures. Each is what the sentence would mean with exactly one word changed.** State the word and what it
  becomes: *cat* becomes *rat*. The new word should look like the old one, so the picture is what a real misreading gives.
- **At least one wrong picture changes a word that uses the pattern.**
- **The three change at least two different words,** so reading one word is never enough.
- **With *not* or *n't*, only that word or one before it changes.** For *The dog didn't pick the rose*, a dog with a cake is right
  too.
- **For *he* or *she*, the wrong picture is *they*: two other animals.** *We* has him or her in it, so it could be right too,
  and *he* against *she* asks a child to tell which animal is which.
- Four pictures that plainly differ at the size of a playing card. *In* and *on* must look different: *in* is behind the
  thing's front edge, *on* is standing on its top. Use a thing that is shut or flat for *on*.
- Words that change must appear once in the sentence.

## Pictures

Six patterns with ten sentences each would be 240 separate pictures if every one were drawn whole. Most should be **put
together from pieces** instead: one cut-out per creature, person or object, and each place drawn once. `src/activities/sentence/places.ts` says where
in each picture someone goes in or on it, and whoever is in it is cut off at its near rim. The silly sentence needs those same pieces anyway. A sentence with an
action (*The man ran.*) can use a whole picture.

**Who may be where.** Each place lists what may go in it and on it: people, animals or things. What is not listed is not
allowed, for wrong pictures and silly sentences too. A picture can also show someone who *has* something. No person or animal goes in a bag, box, bin, pot, pan, cup or pail, or
on a road, a dish or the sun, and no person goes on top of a vehicle. This is about what is kind to show a child.

**Left out of silly sentences.** `"silly": false` in `content/pieces.json` keeps a piece for written sentences only. The pin, net
and hole are left out, because by chance they could show someone caught, stuck or on something sharp.

**Reading everything first.** The owner reads all content before a child does. A silly sentence is the child's own, but it
can only be one from a finite list. The tests write that list to `content/every-silly-sentence.md` for the owner to read.

**Stand-ins.** A picture that is not made yet, or does not load, is shown in emoji. If one of a question's four is missing, all four are emoji,
so that none stands out. `ScenePicture` is the only thing that draws either kind.

## What is judgement and what is evidence

Taken from the earlier Word Magic game, whose teaching page lists its sources: pictures after reading, and wrong pictures
one word away, and building a sentence from tiles with one extra. The sources support each idea in general. None of them tested this activity. One blank at a time, four
pictures, taking turns between reading and building, and the offer after five sentences are design judgement, to be watched in use.
