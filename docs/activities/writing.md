# Writing: My book

A child picks a picture and writes its sentence. Every other activity goes from words to a picture, and this goes the other way.
The code is in `src/activities/writing/`, and what it says and allows is in `content/writing.json`. The owner said yes to the idea and the wording of a mock-up on 2026-12-31, and later that day to every sentence on the list.

1. **Who?** The child picks one of up to four animals. No words show.
2. **Where?** They pick one of up to four pictures of that animal somewhere. *Change* goes back one choice, until the page is finished.
3. **Write it.** *The*, *is* and *the* are there. The child spells the animal, picks *in* or *on*, spells the place and puts the period on.
4. **Keep it.** The voice reads it back. The page is saved then, not when Next is tapped. Four pages make a book. The next page starts a new one, and the full books stay below it.
5. **On paper.** Each page has *A page to print*: the picture, the sentence, two lines to copy it on in pencil, and lines for what happens next.

*My book* is in the treehouse, beside *My words*. It is there once the child has met short vowels, and so *in* and *on*, with two animals and two places each to choose from, or has a page already.
An empty book opens at its first page.

## Which pages there can be

`content/every-page-to-write.md` lists them all, and the tests write it. The app never makes a sentence that is not on that list.

- **One right word.** Each place has only *in* or only *on*. People ride *on* a bus and *in* it, so there is no bus, ship or plane. Check a new place for this by looking at its picture.
- **Nobody is food, or looks lost or unwell.** No pots, plates or cakes, no cloud, and a fish only where it is wet or plainly silly. `notTogether` says which animal is left out of which place. The bug is red, so it is not put with green things, which looks like a holiday, and it only seems to stand on the mud.
- **Words the child has been taught**, *in* and *on* among them. The tiles are a lesson's, the word's own if it has them, and have been read.
- An animal that is in the book already is offered last.

## Help, and what it counts for

Nothing is scored, and nothing about what the child knows changes. A wrong letter goes back and the word is sounded out. After two the right one lights. After one wrong *in* or *on* the right one lights and is said.
The words are not added to the word book, which is for words made in lessons.

The pages are saved in the child's record (`docs/reading-record.md`), so a backup has them. Joining two copies keeps every page of both, once.
A page from a newer app, or one that has since left the list, is kept and not shown.

## Printing

It uses the reading sheets' own way (`docs/reading-sheets.md`). In the home screen app the page becomes a PDF, with the picture drawn from the pieces that are on the screen.

## Evidence

Read through a tool that summarizes pages. None of it tested a design like this one.

- The federal guide rates teaching handwriting, spelling, sentence construction and typing as *moderate* evidence, and daily time to write as *minimal*. It covers grades 1 to 6.
  https://ies.ed.gov/ncee/wwc/PracticeGuide/17
- A review of 95 studies found that teaching spelling and sentence writing helped reading. The report read does not give the grades.
  https://www.edweek.org/education/review-finds-learning-to-write-helps-kids-learn-to-read/2012/02
- 56 kindergartners with weak awareness of sounds were put by chance in three groups. Those who spelled words their own way, with help, then learned to read more words than those who
  practiced splitting sounds or heard stories (abstract). Tiles are easier than that. https://link.springer.com/article/10.1007/s11145-011-9310-2/fulltext.html
- 145 German kindergartners: pencil beat a tablet keyboard for recognizing letters, and other differences were small or mixed. A pencil maker paid for it. This is the reason
  for the paper page. https://www.frontiersin.org/articles/10.3389/fpsyg.2019.03054/pdf
- Joining short sentences into longer ones helped writing in grades 2 to 4 (171 children in Turkey). It supports doing that later and not first.
  https://asu.elsevierpure.com/en/publications/the-effect-of-sentence-combining-instruction-with-second-to-fourt

Pictures first, four pages, three given words and the period are design judgement.

## Beside the older games

| | Older games | Here |
|---|---|---|
| Making a sentence | Word Magic's Magic Mix: pick words, then see the picture | Pick the picture, then write the words |
| Spelling | Spell Book: words the game picks | Two words the child picked |
| Kept afterwards | Not in Magic Mix. Story Time keeps books the child read | Four pages make a book |

## Later, each with its own yes

Longer pages (*and*, *has*, a second sentence), then the last page of a story the child has read.
