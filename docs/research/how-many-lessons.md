# How many lessons should Storywood have?

Looked into on 2026-12-24. **The owner approved the 82 the same day.** `docs/pattern-order.md` now holds the list. "The 55" here is the list it replaced.

## Recommendation

**82 lessons.** The 12 that are live stay as they are, and 70 are new. 66 of those cover what the other 43 of the 55 cover. Four give
*i, o, u* and *e* a lesson each before the live lesson that mixes them.

One rule decides each split. **A lesson teaches one new thing, and has enough words to practice it.**

- *Split* when the sounds differ (*tch* and *dge*), the move differs (doubling a letter, dropping the e), or the meaning differs (*re-* and *un-*).
- *Keep together* when the place in the word says which spelling to use (*ai* in *rain*, *ay* in *day*), or the move is the same (*fr, cl, st*).
- *Keep together* when a spelling has few short words and a partner with the same sound (*toe* goes with *snow*).

## The claims checked

| Claim | Finding |
|---|---|
| Spell Book has 88 pages | True, counted from its word table. They are numbered 1 to 89 without 20 |
| The 55 cover every page | True. Each page is in the table exactly once |
| Some of the 55 hold too much | True of 20 of the 43 still to build. The worst are quiet letters (five pages), soft *c* and *g* with *c or k* (three), and *-ful, -less, -ly, -ness* (four) |
| The live 12 need no change | Not quite. *Short e, i, o, u* teaches four vowels in one lesson, the most of any. It can stay, with four lessons before it |

## Why a full lesson is a problem here

This comes from the app's own rules, not from a study.

- One sitting spells four words and plays two chains (`src/activities/pattern/plan.ts`). A lesson on five quiet letters cannot spell one word of each.
- A later check has six questions and allows one miss (`src/record/record.ts`, `src/activities/check/questions.ts`). It picks words without looking at
  which spelling they use. A child can pass every check on a lesson that holds five spellings and never be asked about one of them.

**More practice does not fix that by itself.** Ten more sentences on quiet letters would still end in one yes or no for five things. More practice is the better
tool where a lesson already teaches one thing, and the ten sentences and later checks do that job.

## Options

"Sentences" counts ten for each lesson. "Pictures" counts three for each new animal.

| | 55 | **82** | 90 |
|---|---|---|---|
| Split | Related spellings share | One new thing each | One for each Spell Book page, and two for short vowels |
| Still to make | 43 | 70 | 78 |
| Sentences in all | 550 | 820 | 900 |
| New animal pictures | 129 | 210 | 234 |
| Weak point | 20 lessons hold too much | More to make and approve than 55 | Lessons on *toe*, *field*, *lamb*, *sign* and *castle* have about five words each, and four short vowels still share one |

## What published programs do

They split some things more finely than we do and others less, so none of them gives a number to copy.

- **UFLI Foundations** has 128 lessons. Lessons 1 to 41 are letters and short vowels. From *ff, ll, ss, zz* to word parts is 42 to 128, or 87 lessons, and about 12
  of those only review. [1] A lesson takes two days of about 30 minutes. [2] Storywood reviews in its warm-ups and later checks, so it needs no review lessons.
- UFLI **splits** each short vowel, *tch* and *dge*, soft *c* and *g*, doubling and dropping the e, *air* and *ear*, and *un-*, *dis-* and *re-* (which it teaches with *pre-*). [1]
- UFLI **joins** *ee, ea, ey*; *oa, ow, oe*; *ie, igh*; *kn, wr, mb*; and *-less, -ful*. [1] We split some of these because our lessons are much shorter. That is judgement.
- **Fundations** is planned in units of one to three weeks, 14 in Level 1 and 17 in Level 2, so its count cannot be compared with ours. [3]

## What studies say

- **No study found says how many lessons are best**, or compares a split like 55 with one like 82.
- **Teaching more at a time did no harm in one small study.** 65 children in kindergarten and first grade with little letter knowledge learned 10 or 15 letter sounds. The faster group knew
  the shared 10 as well, and did better on letter sounds and word reading. [4, abstract] So a fuller lesson is not harmful in itself, and splitting is not a proven gain.
- **Look-alike spellings can be learned together.** In a study of 316 first graders, spellings that share letters (*ea, ai*) were harder at first but remembered better. [5] A related study of about 417
  found little lasting difference between mixing six vowel spellings and teaching two at a time. [6] So related lessons should follow each other closely, and later checks may mix them.
- **Spaced review is well supported** (`docs/research/pattern-lesson.md`), so the later checks matter more than the exact count.

## What 82 means for the app

- **Saved progress is safe.** It is kept by pattern, and the 12 live ones keep their names. A child who has met *short e, i, o, u* should count as having met the four new vowel
  lessons, or the lantern would send them back. This needs a small change.
- **Decide before building.** Splitting a lesson no child has used is free. Splitting one later means changing saved progress.
- **The daily limit on checks must rise.** The lantern offered two a day when this was written. It now offers four, and `docs/reading-record.md` has a later
  simulation of a child who also reads and misses some checks, so its numbers differ. We ran the real rules for a child who learns one new lesson a day, plays every day and gets every check right:

  | Lessons | Checks a day | All known after | Most checks seen waiting (looked at every 60 days) |
  |---|---|---|---|
  | 55 | 2 | 119 days | 38 |
  | 82 | 2 | 183 days | 63 |
  | 82 | 3 | 135 days | 41 |
  | 82 | 4 | 110 days | 14 |

  Even 55 falls behind at two. Reading sentences and stories also stands in for checks, which the run left out, so real waits are shorter. Four a day looks right, to be watched in use.
- **The starting check gets rougher.** (Changed since: it asks up to sixteen, `docs/reading-record.md`.) It asks at most twelve questions. With 82 lessons a child who never slips starts at most 10 lessons early and 2 on average, against 6 and 1 with 55. It never starts them too far ahead.
  A few more questions for a child who is doing well would narrow this.
- **Checks should ask about each spelling** in the lessons that still hold two or three.
- **The wood fits with one more clearing.** The chosen design has seven clearings of up to 12 nests, so 84 places. Endings, long words and word parts alone are 22 lessons, so they need two clearings.
  Eight should still fit on one screen, because fourteen did in the prototype, but eight has not been drawn. That is one more land, in three pictures.
- **About 20 lessons need steps that do not exist yet**: putting on an ending or a word part, and splitting a long word. That is true with 55 as well.

## The list

**Bold** is live now. New lessons marked † were part of a fuller lesson in the 55. The order is the approved one, with each split left in its place. The numbers here only count to 82:
`docs/pattern-order.md` keeps the live 12 as 1 to 12, so use its numbers.

| | Lessons |
|---|---|
| Short vowels, 1 to 6 | **1 short a**, 2 short i †, 3 short o †, 4 short u †, 5 short e †, **6 short vowels mixed** |
| Live now, 7 to 16 | **7 sh**, **8 magic e with a**, **9 magic e with o**, **10 ou, ow (*cloud, cow*)**, **11 ck**, **12 ch**, **13 th**, **14 magic e with i**, **15 ng**, **16 magic e with u** |
| Kindergarten and first grade, 17 to 27 | 17 blends at the start, 18 blends at the end, 19 ff ll ss zz, 20 c or k †, 21 nk, 22 qu †, 23 wh †, 24 all, 25 -s †, 26 -es †, 27 *go, he, hi* |
| First grade, 28 to 44 | 28 ee, 29 ea, 30 ai ay, 31 oa †, 32 ow and oe (*snow, toe*) †, 33 -ing †, 34 -ed †, 35 three-letter blends, 36 igh †, 37 y (*my*) †, 38 old, ind, ild, 39 ar, 40 or †, 41 ore, oar †, 42 er ir ur, 43 y and ey (*happy, key*), 44 two words in one, and beats |
| Second grade: vowels, 45 to 51 | 45 oo (*moon*), 46 oo (*book*), 47 oi oy, 48 aw au †, 49 al (*walk, salt*) †, 50 ew ue ui, 51 ie (*pie*, then *field*) |
| Second grade: endings and long words, 52 to 65 | 52 tch †, 53 dge †, 54 soft c †, 55 soft g †, 56 rabbit words, 57 tiger words †, 58 a as in *away* †, 59 -le, 60 doubling (*hopping*) †, 61 dropping the e (*hoping*) †, 62 -er, -est †, 63 y to i †, 64 er, ar, or at the end (*never, dollar*) †, 65 -er, one who (*teacher*) † |
| Second grade: rarer spellings, 66 to 75 | 66 air, are †, 67 ear, eer †, 68 wa, wor, 69 kn, gn (*knee, gnat*) †, 70 wr †, 71 quiet b and t (*lamb, castle*) †, 72 ph, gh (*phone, laugh*) †, 73 ch (*school*) †, 74 eigh †, 75 augh, ough † |
| Second grade: word parts, 76 to 82 | 76 un-, dis- †, 77 re- †, 78 -ful, -less †, 79 -ly †, 80 -ness †, 81 *don't* †, 82 *we'll, I'm* † |

- Every Spell Book page is still covered. *Toe* moves from the 39th place in the 55 to join *snow*.
- *Sign* and *design* go with *kn, gn*, though their *gn* is at the end.
- *wh*, *eigh*, *augh* with *ough*, and *-ness* have only five or six words in Spell Book. If enough good words cannot be found, join them to a neighbor.
- Magic e with e (*these*) is still left out, as in the 55.
- The four short vowel lessons matter only for a child just starting to read, so they can be made last.

## How sure we are

- **Facts:** the counts, what fits in one sitting, the saved progress and the runs of the check rules.
- **Judgement:** the rule for splitting, where each line falls, and 82 itself. 78 or 86 would be as easy to defend. The case against 55 is stronger than the case for exactly 82.

## Sources

Pages were read through a tool that summarises them, except 1 and 3, whose lists were read directly.

1. UFLI's lesson list, as printed by Learning A-Z: https://www.learninga-z.com/user_area/content_media/raw/ufli-foundationsscopesequence-razplusconnecteddecodables-18apr24.pdf
2. UFLI, implementation support: https://ufli.education.ufl.edu/wp-content/uploads/2023/08/UFLIFoundations_Implementation_Support.pdf
3. Wilson Language, Fundations scope and sequence, Level 1: https://www.wilsonlanguage.com/knowledge-library/wp-content/uploads/sites/6/2025/04/L1-SS.pdf and Level 2: https://www.wilsonlanguage.com/knowledge-library/wp-content/uploads/sites/6/2025/04/L2-SS.pdf
4. Vadasy and Sanders (2021), abstract: https://link.springer.com/doi/10.1007/s11145-020-10064-y
5. Roembke and others (2019): https://pmc.ncbi.nlm.nih.gov/articles/PMC7069098
6. Vowel spelling study, first graders in Iowa: https://pmc.ncbi.nlm.nih.gov/articles/PMC8153404
