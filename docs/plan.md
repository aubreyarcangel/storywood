# The plan for Storywood

From the design interview of 2026-12-23. The words in it are defined in `GLOSSARY.md`.

## Who it is for

The owner's own family first, with other families able to use it later. A device can hold several children. There is no
sign-up and no payment for now. It covers short words like *cat* to the end of second grade. Letter sounds may come later.

## The shape

One wood that a child wanders through, three activities, and one reading record (`docs/adr/0001`).

- Each family of patterns is a **clearing**. Creatures live where they hatched. Stories are in the **treehouse**.
- A **pointer** marks the one suggested next thing. Nothing is locked, and a child can go anywhere.
- Everything a child does comes to an end, and going on is their choice. Stopping at any moment loses nothing. This changes an early decision,
  "no stopping point: kids stop when they're done" (the owner, 2026-12-23). Tried with a child, the sentences had no end in sight, so the owner
  asked for one (2026-12-24). A set is now five sentences, and then "You did it!".
- A **starting check** finds where a new child begins.

## The activities

**Pattern.** Spell Book's order, with additions marked *new*. Three are from `docs/research/pattern-lesson.md`; the last has its own reason, given there:

1. *New:* a very short warm-up on earlier patterns.
2. Lesson. The child drags in the letters that make the pattern (the e that turns *hop* into *hope*), hears the rule, and in most lessons takes them
   off and puts them back to hear the difference. Then they tap a few more words.
3. Warm-up pair.
4. Word chain (*hop, hope, rope*). Some words are made by hand in another way: *hopping* in two moves, *isn't* by squeezing *is not*.
5. Read the words aloud, tapping each to check it. A golden outline goes around the word while the child tries it, and it can be tapped once the outline is whole.
6. In a lesson on long words, split some: the child hears *sunset* and taps the place where it comes apart (`docs/research/splitting-words.md`). A word with three beats or more has more than one place, found in any order.
7. Spell with chunky wooden letter tiles. A long word that the lesson splits is spelled one beat at a time.
8. Words that break the rule (*come*, *love*), where there are some. The child taps to hear them, and nothing is asked.
9. *New:* read one sentence that uses the pattern.
10. *New, in the lesson on sh for now:* a small button at the end shows three of the lesson's words, large, to read to someone. It is easy to skip, a tap on a word
    helps, and nothing is asked, scored or saved. The earlier games had nothing like it. The evidence is thin: in a review of one phonics game, GraphoGame, studies
    with a lot of adult support did better ([as reported here](https://www.frontiersin.org/articles/10.3389/feduc.2020.00132)), which does not prove the adults caused it. (Read through a tool that summarizes pages.) The owner tries it here before other lessons get it (2026-12-26).

A wrong answer is told why, in kind words, and never called wrong: what the word tapped says ("It has no magic e, so the o says ah"), or the sound
of the letter chosen. Spell Book does the same.

*New:* children also learn to try the vowel's other sound when sounding out does not give a real word. It is taught where
a pattern needs it, such as *cloud* and *snow*, not as a step in every lesson.

**Sentence.** Read a sentence, then choose the picture it matches. Each wrong picture differs by one word. There are about
ten fixed sentences for each pattern. They come in sets of five. A child can also build a silly sentence of their own, which is never scored.

**Story.** Before it starts, the child is invited to go and find someone to read to, and can skip that. Three
questions with picture answers come after reading. A story can ask *why* in place of the third: the child works out something the story does not say, from three
short lines to read or hear, and then taps the line of the story that gives the clue. After a miss the page with the clue opens. Or it can ask what a word means, from three short
answers under the sentence that has the word. Then come the pictures, which would give the answers away, and the story
goes on the shelf. Stories are the best of Story
Time's tales plus new ones with more plot, matched to patterns. A story that is not ready is offered for reading with a
grown-up. A book on the shelf opens straight at its pages with pictures (the owner, 2026-12-25), unless the arrow asks for a story to be read again. A small button starts it the first way again, or goes on with a reading left partway.

## Knowing a pattern

A pattern becomes known through short checks on later days, with growing gaps, and through correct reading in sentences and
stories. A miss can bring a pattern back for practice. It never takes away anything earned.

## Rules every activity keeps

- Tapping a word sounds it out in one smooth stretch, then says it. Each letter lights as its sound starts and stays lit.
- The first answer is the one that counts, and a question the child could not hear is not scored.
- A question not yet answered is asked again when the child comes back to the app, such as after the iPad was locked.
- No timers.
- A right answer about a word gets a few small sparkles and one soft note, and in pairs and spelling a short word too. The warm-up from earlier patterns and the starting check have none of it. It is no bigger, longer or more frequent than in Spell Book, because the owner likes how subtle it is there. The lesson never waits for it, and with less motion set on the device nothing moves.
- Tricky words are taught before they are needed. Only when more than three are new before a story can a child skip their cards.
- The owner reads everything a child will read, see or hear before a child does. Nothing is made up while the app runs.
- A child can do everything alone.

## Look, art and voice

- A storybook wood. The owner sees three looks and picks one. The watercolors from the earlier games can be one of them.
- New art is made ahead with an AI image tool, in one consistent look. The owner makes the pictures, probably with GPT-6.3
  Astra, from prompts kept in this repository.
- The voice is Kokoro "Heart", free and openly licensed, recorded ahead of time (`tools/voice/README.md`). The owner chose
  it from four samples and hears every letter sound. A sound it cannot say well is recorded by a person.

## Content

Who lives in Storywood, and what it leaves out, is in `docs/what-storywood-is.md`.

Approved words and stories may come over from the earlier games. Code does not. The school word lists stay out.

The first version has six patterns: short *a*, the other short vowels, *sh*, magic e with *a*, magic e with *o*, and
*ou/ow* (*cloud*). Each has its sentences. There are two stories, one from Story Time and one new.

## Technical setup

- A web app designed for iPad that also works on phones and computers. It needs an internet connection.
- TypeScript, React and Vite, hosted on Vercel. React because it is the one most tools and agents know best.
- The teaching rules and the reading record are plain TypeScript with no screen code in them, so they can be tested alone.
- Vitest for those rules, and Playwright for playing through the app at iPad size.
- Progress is saved on the device, with a backup file. Saving goes through one module, so syncing can be added there.
- The repository is public, so its automated checks on GitHub's standard machines are free. It may become private later, so they are kept few (`AGENTS.md`).

## Later, not now

- **Seeing how other families use it.** The first version tracks nothing. Before other families are invited, decide what to
  measure and get a parent's permission properly: United States law (COPPA) covers online data about children under 13.
- **AI that listens to a child read.** Do not assume that whoever marks a reading is always a person.
- Syncing between devices, and an App Store version.

## How we will know it worked

After about two weeks of normal use: the children choose it over the earlier games on their own, and they remember its
patterns in checks a week later.

## Order of work

1. For the owner to choose or approve: three looks, voice samples, and the words, sentences and stories.
2. One pattern, short *a*, working from start to finish with a sentence.
3. The wood, creatures, the pointer and saving.
4. The other five patterns, then the two stories.
5. Two weeks of use, then decide what comes next.
