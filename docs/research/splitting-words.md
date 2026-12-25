# Splitting long words

Checked on 2026-12-24. Pages were read through a tool that summarises them, so open a source before quoting a figure from here.

## What the app does

The voice says a long word and the child taps the place where it comes apart. The two parts move apart, each is said and lit, and then the whole word is said.
After another place, the voice says where to look, says the two parts, and the right place glows. The first word shows the place from the start.
The step comes before spelling, with the lesson's example and three more words.

In a lesson listed in `content/spelling-by-beats.json`, a word the child takes apart is also spelled one beat at a time: "Spell unlock. First, un." and,
after a short pause, "Now, lock." There is a gap between the beats from the start. After a wrong letter, only the beat being spelled is sounded
out, after the lesson's rule where that says more than to look for a beat, and help starts afresh with the second beat. The reading record still counts one answer for each word. Two things differ from Spell Book. A child
may go on during "First, un." and "Now, lock.", where Spell Book waits until each has been said. And every wrong letter gets the same help, where Spell Book says the
whole word after the second in a beat and nothing after the third.

## Next to Spell Book

| | Spell Book | Storywood |
|---|---|---|
| Words to split in a sitting | 6 (a later check asks 3, or 5 for rabbit words) | 4, the first one shown (later checks do not ask) |
| Pages with it | 15 | 11 |
| The first word is shown | In the lesson, before any other step | At the start of the step |
| Spelling a long word one beat at a time | 13 pages, 127 words | The `lessons` in `content/spelling-by-beats.json` |
| In spelling, the light that shows the next letter goes out when a new beat begins | Help is counted for each beat | Yes |
| Sorting words by how they split | Yes, on *tiger* and *beats* | No |

## What the evidence says

- **Splitting helps older children who find reading hard.** Bhattacharya and Ehri (2004) worked with struggling middle school readers. Shanahan's reading of it and of
  later studies is that flexible splitting helps, and drilling fixed rules does not. [1] We found nothing that tested this step with children of five to seven.
- **Between two middle letters, the rule mostly works.** In Kearns (2020), the first vowel was short in about 79% of two-beat words such as *rabbit*. With one
  middle letter (*tiger*, *camel*), the long vowel came only about 47% of the time. [2] So lesson 53 should teach trying it both ways, and not a rule.
- **What is suggested instead of many rules:** every beat has a vowel sound, try the vowel's other sound, and look for parts you know. [2]

Starting with two whole words, saying the word first, showing the first one, and spelling one beat at a time are design judgement, and mostly follow Spell Book.

**Limit.** The child hears the word first, so some will find the place by ear and not by reading. Spell Book has the same limit.

## Sources

1. Shanahan, *Eating elephants and teaching syllabication*: https://www.readingrockets.org/blogs/shanahan-literacy/eating-elephants-and-teaching-syllabication
2. University of Michigan on Kearns (2020): https://dyslexiahelp.umich.edu/ask-dr-pierson/syllable-division-new-data-can-inform-intervention/
