# Content

Everything a child reads or hears about words and sentences. `node content/check.mjs` checks it.

- `words.json`: how each word is split into spellings, with a sound named only when it is not the usual one (`s n ow:oh`).
  An ending added to a word has a plus (`c a t +s`), so the s of *cats* is not the s of *bus*.
  A letter doubled for it is one spelling (`h o pp:p +i +ng`), a dropped e leaves the vowel named (`h o:oh p +i +ng`), and a y that turned to i is
  an i (`p u p / p i:ee +es:z`). Where the ending is a beat of its own, the slash comes first (`t ea ch / +er`).
  Two words in one have a bar between them (`s u n | s e t`). Each half is read as a word of its own.
  The beats of a long word have a slash between them (`r a b / b i t`, `c a m / e:uh l`). Every beat has one vowel sound, and a slash is never
  inside one spelling. A word can have both marks (`s u n | f l ow / er`).
- `tricky-words.json`: words taught by themselves, spelled the same way in `parts`. `odd` holds the letters that do not say what they should.
  A word added after the owner read the file is marked `draft` itself.
- `tricky-word-practice.json`: how a tricky word comes back on a later day. `others` are three real words it is found beside, all of
  them readable by the first sentence or story that teaches it, and `tiles` are its
  letters and one more. No tile may be right by ear: no `e` for *said*. A word has none when another word sounds the same (*two*, *there*), or when its letters make a word we leave out (*other*). It is then only ever found, and the file's note says which. Every tricky word of two letters or more needs an entry.
  Until the file is `approved`, no word comes back on the live site.
- `patterns/<id>.json`: a pattern's lesson, words, pairs, chains, spelling tiles and sentences. A chain step that takes a
  letter away has no decoy. A wrong tile never lands, so a tray never shows a word that is not in the list.
  Spelling tiles lie in the order they are written, so the check reads each tray from both ends for bad words. It also
  looks for slurs, rude words, drugs, names to call someone, royalty and meat that the spare tile could build in any order, with two tiles or fewer left over, and for the worst of them with any number left over. A list always misses some, so someone who did not choose the letters also reads what `npm run trays` prints. `scripts/trays-read.json` holds the spare letters that were read for each word. The script writes it.
- `graphemes` in a pattern are the spellings it teaches. `f r` is two in a row. `where` keeps them to the `start` or `end` of a word.
  `choosesSpelling` marks a pattern about which letter to write, *c or k*. Only there may a spare tile make the right sound. A word is read but not spelled when a letter of its own would also sound right too soon, such as the d of *stood* after the s.
  Word building in *y to i* is the one other exception: a wrong tile such as `ys` for *puppies* sounds right, because changing the y is the
  whole lesson, and the line after a miss says so. Its spelling trays keep the rule.
  `joinsWords` marks the pattern that puts two words together. It has no `graphemes`: the second word is its part.
  `splitsWords` marks the four about beats: `rabbit` for a slash between two consonants, `tiger` for a slash beside one, `lion` for one between two vowels, and `banana` for two slashes or more. They have no `graphemes` either: the last beat is their part.
- `grade` in a pattern is `K`, `1` or `2`, as `docs/pattern-order.md` lists it. `grade-lines.json` holds the buttons that choose grades.
- `new-clearing-names.json` names the clearings that open after the first twelve patterns.
- `word-meanings.json` holds what the voice says, once for each child, before the first sentence with a word they may know as something else, such as *kid*.
- `letters/<letters>.json`: a lesson on two letters, before the first pattern. The choices show in the order they are written, so read each row from both
  ends. `letter-lines.json` holds what every one of them says. A letter's sound is played right after `tap` and `yes`.
  These files and the next two go live together: while any of them is a draft, the live site has no letter lessons, no garden and no question for a grown-up.
- `garden-lines.json`: the letter garden's nests in order, the sign on its arch and the *abc* button.
- `letter-start-lines.json`: the question that a grown-up answers about a new child, and the letter check. Its four letters stand in a row on an iPad and two by two
  on a phone, so read them across, down and corner to corner. Without it, a new child has the Start button.
- `letter-aloud.json`: where a letter lesson asks the child to say something out loud, and shows the capital. While it is a draft the live site has none of those steps.
- `skip-lines.json`: the buttons that pass over the starting check (and the letter check) and the cards before a story. While it is a draft, the live site has neither.
- `mix-lines.json` holds what a mix says, and the letters on its tiles in the wood. While it is a draft, the live site has no mix.
- `cheers.json` holds the word shown for a moment when a child finds or spells a word. While it is a draft, the live site shows the sparkles without one.
- `writing.json` holds what writing a page says, and which animals and places there can be (`docs/activities/writing.md`). `every-page-to-write.md` lists every page. While it is a draft, the live site has no *My book*.
- `word-book-lines.json` holds what the book of words a child has made says. While it is a draft, the live site has no book and no count, but words are kept.
  A new pattern's words can come in any order in the book, so read them in pairs, which `npm run rows` cannot do for you. Any two that read badly together, such as *wet bed*, go in `notBeside` in
  `reading-sheets.json`, or in `apart` here if the sheets need not change. `check.mjs` also fails when such a pair is
  side by side in a lesson's row of words or in a chain, which the child reads back, or is among the words to choose from. Two words that no lesson has
  both of, such as *we* and *wet*, go in the list in `check.mjs` itself. For whole sentences, wrong answers put in, add the words to `phrases` in
  `kind-words.mjs`: *cute chick*, or a fish in a shop. The check does not look at the order words are spelled in, or at words one under the other on a narrow screen.
- `read-to-someone.json`: the button at the end of a lesson that shows three of its words, large, to read to someone, and which words those are. Only the lessons
  in it have the button. While it is a draft, the live site has none.
- `read-to-me.json`: the words and the page a child reads to a grown-up with no help from the voice, and what its screens say (`docs/reading-record.md`). Its `spellings` are words that
  are nowhere else in this folder, and the check stops when one of them is used somewhere else. While it is a draft, the live site has none.
- `helping.json`: how a grown-up can help, on the page for grown-ups. While it is a draft, the live site leaves it out.
- `homepage.json`: the homepage, for a grown-up who was sent the link (`docs/homepage.md`). While it is a draft, the live site opens at the question of who is reading.
- `reading-sheets.json`: the words a printed reading sheet adds to a pattern's own, the screens that open it, and `notBeside`, the words
  that read badly side by side, and `notTogether`, the same for sentences. After changing a pattern's `words` or sentences, read its sheet through: `docs/reading-sheets.md`.
- `mixed-sheets.json`: the printed sheets that mix several patterns, word by word. While it is a draft, the live site has none.
- `example` in a pattern is the word the voice says after its name, and `signPicture` is the cut-out of that word on its nest's sign. The cut-out
  is from `src/activities/pieces/pictures/`, and stands out from a wooden sign: nothing all wood or all white. Leave it out where no picture shows a word of the lesson clearly, and say so in
  `src/wood/signs.test.ts`.
- `partOf` in a pattern names the later one that mixes it with others: *short-i* is part of *short-vowels*. See "A pattern that mixes others" in
  `docs/reading-record.md`. Only the part's own sentences list it in `needs`.
- `closeWords` in a pattern holds sets for the starting check. A child hears `word`, and `others` are two or three real words
  that only the pattern tells apart from it (*cat*, not *cut* or *cot*). It has its own `approval`. Until that is
  `approved`, or where there are fewer than three sets, the check uses the pairs.
- `teaching` in a pattern has its own `approval`. Until it and `lesson-lines.json` are `approved`, the live site has the lesson without it.
  - `makes`: what the child drags in the lesson. `from` is the word before (*hop*, then *hope*), or `letters` fill a gap (the *ck* of *duck*).
    `away` asks for them to be taken off again, once in a lesson.
  - `why`: what the letters of each word in the pairs do. A child who taps the wrong one hears it. Say what its letters do, or what is not there (*no magic e*), and never *wrong*.
  - `hint`: the rule in a few words, after a miss on the pattern's own letters.
  - `breakers`: words that break the rule, with their odd letters. Every one in `ruleBreakers` is here or in `otherSound`.
- `splitting` in a pattern has its own `approval`, and `splitting-lines.json` holds what the voice says around it. Until both are `approved`, the
  live site has the lesson without it. It lists the words a child takes apart, in `groups` that share a `hint`, which a child who tapped another place hears.
  Where a word comes apart is written in `words.json`: at its bar, or else at its one slash. A word with neither, or with two slashes and no bar, cannot be
  listed. Read each half by itself too, because a child sees and hears it: is it kind? The example is shown first, then three others are asked.
- `spelling-by-beats.json` lists the `lessons` where a long word is spelled one beat at a time, and holds what the voice says before each beat. Only words
  listed under `splitting` are, and the beats are the same two sides. The second beat stands after a gap, so the check reads it by itself too as it grows,
  and tries the spare letters in each half alone. A word whose second half shows something unkind on the way goes under `whole` and is asked for in one piece.
  `ruleUnsaid` lists the lessons whose rule only says to look for a beat, so it is not repeated after a wrong letter. Until the file is `approved`, the live site asks for the whole word.
- `soundAlikes` in a pattern is for words that sound the same, such as *sea* and *see*, and takes the place of the pairs and the chains. `begin` is said before the first
  sentence and `hint` after a second miss. `pairs` has two words each, in the order a child meets them, five pairs in the first sitting. Each word has what the voice says
  of it (`means`) and a `sentence` that only it fits, with the word in it exactly once. Each word also needs a picture in `src/activities/pattern/soundAlikes/`.
- `twoMoves` in a pattern has its own `approval`. While it is `approved`, it takes the place of the chains in word building and in the later checks, and until then the
  live site has the chains. Each word has the word before it (`from`). One that changes before its ending goes on has what stands on the board in
  between (`between`): *hop*, *hopp*, *hopping*. A child sees `between` and never hears it, so read each one: is it kind? One that does not change, such as *jump* to *jumping*,
  has the letter it does not need (`spare`) instead, so that a child has to decide. Each sitting has two of each kind, and each later check one, so there must be two or more of each. `shown` is one more word made in the lesson after the others, of the kind they leave out. `endings` are the tiles beside the letter.
  `first` is said to a child who tries an ending too soon, and `stays` to one who puts the letter on a word that does not change. The change may put a letter in or swap one.
  To take a letter off, as in *hope*, *hop*, *hoping*, write `"takes": true`. Then every letter on the board is loose, a word that does not change has no `spare`,
  and `stays` answers any letter taken off it. Where other words of the lesson take a letter in, as *run* does beside *bake*, every word that takes none has a `spare`, those that lose one too.
  A word can have its own `first` and `endings`, where the lesson's do not fit it. Where both s and es are on offer, they sound the same, so
  `whyEnding` has a line for each right ending, said after the other one. `makes` holds the lesson's own words in two moves, where the lines in `teaching.makes` tell of one move. Keep both: the live site
  has those in `teaching` until this is `approved`.
- `squeezing` in a pattern has its own `approval`. Until it and `lesson-lines.json` are `approved`, the live site makes these words with tiles, as `chains` and `makes` say.
  `words` gives each word with the two it is made from (*isn't*, `is not`). Letters of the second word come out, where the little mark is. Two
  that come out together share a tile: *will* without its w is an unkind word. `asks` says what to drag out of each second word. *Can't* takes letters from
  *cannot*, and the lessons do not teach *does*, *could* or *would*, so those stay out. `lesson` names the ones made in the lesson, in place of `makes`.
  Every chain that asks for one of `words` becomes this step, in later checks too. Only the letters of the second word move.
  Say each pair without the space as well: *is not* has to keep a wide one. `hint` is the rule, after a first miss, while the letters are still there.
- `pieces.json`: who and where the pictures and silly sentences can use. A place lists who may be in it or on it. What is not
  listed is not allowed. `"silly": false` keeps a piece out of silly sentences. `every-silly-sentence.md` lists all of those.
- `build-sentences.json`: what the voice says when a child builds a sentence from tiles, and the words that keep a sentence from being built.
  `otherOrders` holds the other orders of a sentence that are right too (`docs/activities/sentence.md`), or `[]` where someone looked and found none.
  `every-built-sentence.md` lists all that can be. After changing sentences run `npm test -- -u` and read it through: a child can put the
  words in any order. While this file is a draft, the live site has no building.

A picture is a `scene` made from pieces, or `drawn` whole when the sentence is an action. A scene is *in*, *on* or *has*.
A name such as `wet-cat` or `red-robe` is a variant of a piece.

## American English

`check.mjs` holds the sounds in `words.json`, `tricky-words.json` and the voice's `pronounce.json` to CMUdict, an American dictionary. For a
word it does not have, look in Merriam-Webster and add it to `LOOKED_UP` in `american.mjs`. The vowels of *hot* and *dog* count as one, because many Americans
use one for both.

## Stories

`stories/<id>.json` holds a story, and `stories/lines.json` holds everything else the story activity says. A story has three questions with pictures, or
two and a `why`, whose answer the story never says. The clue is kept beside it: the page and the exact line, for whoever reviews it. Item 6 of `docs/content-review.md` says how.

**A true book** is a story file with a `trueLine`, which the child is told before reading it, and which turns its cover blue. Every page also lists its `facts`: the source, from
`sources`, and the words there that the page rests on. `stories.test.ts` fails on a page without one. Only people read these. Write one from what the sources say, keep it to animals, and
leave out hunting, eating other animals, danger and people.

**A book in chapters** is a file in `chapter-books/`, and `chapter-books/lines.json` holds what its screens say besides what a story does. Each chapter has its paragraphs, two questions with
pictures or numbers and a last one answered in words, and three pictures, each with a line copied word for word from the chapter. A chapter names its own patterns and tricky words, and the book
all of its patterns: `chapter-books.test.ts` says which are missing. A question's pictures come first from files that start with the book's id, so that its bag is the one in its pictures.
The live site shows a book only whole. A book may have more spoken lines than a story, because it is for children who read well, and item 6 of `docs/content-review.md` reads it as one story.

**Every story and sentence fits `docs/what-storywood-is.md`**: its words, questions, wrong answers and pictures. A plot can still pull a child along,
with a happy puzzle, a surprise or a joke.

**Keep talking to a minimum** (the owner, 2026-12-24). Quoted speech is harder for a new reader, so the pages tell what happens.
A quote is fine where an animal is plainly talking and telling it any other way sounds awkward: "Can I get in?" and not "Can the bug get in?"
(the owner, 2026-12-24). Up to pattern 22 a story has at most one short spoken line, which may be said twice, and after that at most two.
*The Note*, *Snake at the Shop* and *The Loud Cave* came before the patterns for blends. They use a few blends that they do
not list, so they can still be read early.

`check.mjs` holds words to part of that page, with the list in `kind-words.mjs`, and tries out what each wrong tile makes. If it stops a line that
is kind after all, add the whole line to `allowed` there and say why. Add a word to the list whenever a read-through finds one it missed.

It also looks at each word while it is half spelled: *night* was taken out of spelling because of its first three letters, and children
still read it. The few left, such as *made*, are named in `keptStarts`.

A sentence has its own `approval`, apart from its pattern's, and counts as a draft without one. The live site shows it only when both
are approved. A sentence that changes, or whose pictures change, goes back to `draft`.

A pattern marked `"waitsFor": "pictures"` is approved but its pictures are not all made. The live site leaves it out. Once its
sentences and creature have their pictures, the line says `"owner"` until the owner says yes to it going live, and then it is removed. A story can wait for `"pictures"` too, until every page has its picture. Even without it, the live
site shows a story only when every pattern it uses is live. It also shows no pattern after the first one that is not ready, so that a
child never skips a lesson.

`approval` is `draft` until the owner has read the file. Only the owner's yes makes it `approved`.

## Read it through

The list does not know what a line means. Read each new line, and look at or imagine each picture, right and wrong, and ask:

- **Is anyone caught, stuck, cold, lost, left out, laughed at or told off?** *The hen is in the net* has no bad word, but the hen looks caught.
- **Could a picture worry a child?** An animal asleep in a stream may not look asleep. An animal in a pan looks like dinner.
- **Does a problem in a story feel like a game, and end well for everyone?**
- **Does a word have a second meaning, or sound like a rude one**, said out loud or with one letter changed?
- **What do the wrong answers say?** A child reads and sees those too.
- **Does it fit every line of `docs/what-storywood-is.md`?** Who is in it, what do they do, and what does it suggest about any group of people?
