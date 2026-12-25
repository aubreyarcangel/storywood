# Reading sheets

One US Letter page for each pattern, opened from the page for grown-ups. The words on it that are not a pattern's own are in
`content/reading-sheets.json`. The rules are in `src/sheets/`.

## What is on one

- **Up to 16 of the pattern's words**, at 30 points. Words made of two, such as *snowball*, and the words of *hopping* and *-ness* stand in three columns, so there are 12. A word of more than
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

## Why it differs from Spell Book's

Spell Book has 88 sheets and 17 mixed ones. Each has 40 words of one page, repeated where there are fewer, read against a one-minute timer
in four tries, and no sentences. Here there is no timer and no count, words are fewer and larger, and there are sentences.

Reading the same thing aloud again on later days, with a grown-up helping, has good evidence: the National Reading Panel (2000)
found a moderate effect, as Spell Book's teaching notes report it. Those studies used whole passages, not lists of words. No timer, the
numbers, the sizes and the leaves are design judgement.

## Printing

- The page's shape is a little squatter than US Letter inside any even margin, so it fits on one page held upright. Safari ignores a page's own margins before version 18.2.
- `window.print()` is reported to do nothing in an app opened from an iPad's home screen, and Storywood asks to be opened from there. So there the
  Print button makes a PDF and opens the share sheet, which has a Print of its own. **Nobody has tried either way on a real iPad yet.**
