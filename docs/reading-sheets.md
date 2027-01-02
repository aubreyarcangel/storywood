# Reading sheets

One US Letter page for each pattern, opened from the page for grown-ups. The words on it that are not a pattern's own are in
`content/reading-sheets.json`. The rules are in `src/sheets/`.

## Finding one

The list has the wood's grade buttons above it (K, 1st, 2nd), because the owner found all the sheets at once too much to look at. They work as they do in
the wood (`docs/wood.md`, "Choosing grades"): all are on to begin with, and the last one stays on. The choice is a grown-up's, so it is kept once for the
device and changes no child's wood. A mixed sheet goes with the latest grade of its patterns, because it is for a child who has played them all.
This is design judgement, not evidence.

## What is on one

- **Up to 16 of the pattern's words**, at 30 points. Words made of two, such as *snowball*, and the words of *hopping*, *-ness*, *banana* and *vision* stand in three columns, so there are 12. A word of more than
  eight letters is left out, because it crowds the words beside it. Words that need a pattern taught later are left out, unless fewer than seven would
  be left. The order is fixed and keeps rhymes apart.
- **Four to six of its sentences**, at 25 points: more where there are fewer words. Those a child can read by now come first, then those
  that bring the most new words of the pattern. One too long for a line breaks before its last *on*, *to* and so on, so words that belong together stay together.
- **The tricky words** of those sentences.
- **Four leaves** to color, one for each time it is read. They are outlines, and nothing on the page is filled in, to save ink.

Everything comes from `content/`, and on the live site only what is approved, so a sheet changes when its pattern does. Read it through again then. Words that are fine
alone can be rude or unkind side by side, as *kiss off* was on a sheet of Spell Book's. Add such a pair to `notBeside`, or to
`notTogether` for two sentences, and read that pattern's sheet again, because its words move. Rhymes that touch let a child guess the second word from
the first. Where many do, write that sheet's words in a better order in `order`. Read across, from the end of a row to the start of the next, and down.

## A sheet that mixes lessons

On a pattern's own sheet nearly every word has the same spelling, so a child can read it without looking closely. A mixed sheet has words from
four to seven patterns, so the child has to look at each one. It looks the same: 16 words, four sentences, their tricky words and four leaves. Its
heading is its patterns' letters, in two lines where they are long.

`content/mixed-sheets.json` has them all. Lessons up to 78 have 16: each clearing of the wood has two, its first lessons on one and its last on the other. Lessons 79 to 90 have two of their own, five on the first and seven on the second. Lessons 91 to 102 and 103 to 114 have three each, of four lessons each, so that every lesson has a sentence. Every lesson is on just one sheet, except lesson 2, whose four vowels have lessons of their own. A sheet
shows once all of its lessons are live and the owner has approved it. A new lesson fails a test until it is on one.

The sentences practise every lesson of a sheet, except on three sheets of six or seven lessons, where four sentences cannot reach them all: *teacher* and *-ly* on one,
*my* and *old* on another, and *-tion* on the last, have words only. A mixed sheet always has four columns, so choose at most a few long words and put short ones beside them.

The words and sentences are chosen by hand, in the order they are printed, in `content/mixed-sheets.json`. `mixed.test.ts` holds the rules: only
approved words and sentences of its patterns, an equal share for each, no word that two of them could claim (*think* has th and nk), unless one pattern adds to the other, as in *hopping*, or both are spelled the same, as in *taller* and *baker*, no two words of one
pattern beside or under each other, and nothing taught after its last pattern. It keeps rhymes
apart, and the pairs in `notBeside` there, such as *sink ship*. It cannot see meaning, so read each new sheet through too, and vary the vowels: a child
who sees *i* in most words can guess it.

It is for after the child has played all of its lessons, and the list of sheets says so.

**The evidence for mixing is thin.** Among 417 first graders, mixing six vowel spellings had a small early lead over some practice with
two at a time, and it did not last (`docs/research/pattern-lesson.md`). Spell Book's notes rest on a study of seventh grade math. It is here because
it worked well in Spell Book, whose 18 mixed sheets have 40 words each, a one-minute timer and no sentences.

## Why it differs from Spell Book's

Spell Book has 88 sheets and 18 mixed ones. Each has 40 words of one page, repeated where there are fewer, read against a one-minute timer
in four tries, and no sentences. Here there is no timer and no count, words are fewer and larger, and there are sentences.

Reading the same thing aloud again on later days, with a grown-up helping, has good evidence: the National Reading Panel (2000)
found a moderate effect, as Spell Book's teaching notes report it. Those studies used whole passages, not lists of words. No timer, the
numbers, the sizes and the leaves are design judgement.

## Printing

- The page's shape is a little squatter than US Letter inside any even margin, so it fits on one page held upright. Safari ignores a page's own margins before version 18.2.
- `window.print()` is reported to do nothing in an app opened from an iPad's home screen, and Storywood asks to be opened from there. So there the
  Print button makes a PDF and opens the share sheet, which has a Print of its own. **Nobody has tried either way on a real iPad yet.**
