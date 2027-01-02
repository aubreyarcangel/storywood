# Mistakes on screens and iPads

Read this before you change a screen, what a tap or drag does, or how fast the app is. `README.md` beside this says what the guards are.

## From the older games

| What went wrong | Guard |
|---|---|
| In a long word, misses were counted for the whole word, so help never went away (pull request 96) | `e2e/pattern.spec.ts`, `plan.test.ts` † |
| A whole page stopped working when it opened with saved progress | `saved-progress.spec.ts` |
| Buttons went below a short screen, a card covered a button, and long words ran out of their boxes | `ipad.spec.ts`, `pattern.spec.ts` |
| Letters were too close in color to what was behind them | `readable.ts`, used on every screen in `ipad.spec.ts` |
| Letters mixed two shapes of a and g, and "Level 1 · 10 books" was misread | screen 5 |
| The iPad kept an old version after an update | `updates.spec.ts` |
| Choosing the same level again wiped the run | screen 4 |
| Taking off an ending accepted only one of two same letters | `chainMove.test.ts` |

## From Storywood

| What went wrong | Guard |
|---|---|
| A new reader had up to 16 questions and then 15 word cards to get through before a first chapter, with no way past the cards | `e2e/skip.spec.ts` |
| Squeezing *I am*, a child whose first try left only the right letter was never told or shown which one | "help comes after one try" in `e2e/squeeze.spec.ts` |
| A long name on the button that changes child covered the "2nd" button on the smallest phones | "however long the name" in `children.spec.ts` |
| Letters could run off a sign, because the test worked from guessed letter widths | "every lesson name fits its sign" in `e2e/ipad.spec.ts` measures them |
| Story pictures were blank, because the iPad pads a button that keeps Safari's look | `ipad.spec.ts` |
| A question was not asked again after the iPad was locked | `ipad.spec.ts` |
| A picture that did not load gave the answer away or left a gap | `sentence.spec.ts`, `story.spec.ts` |
| Long words in the word book ran into each other | `ipad.spec.ts` |
| Two long words on a printed sheet looked like one, and a long sentence ran off the paper | `sheets.spec.ts`, `sheet.test.ts` |
| The lantern covered a nest, and then the tiles of Mix it up | `pointing.test.ts`, for the arrow that took its place |
| A double tap on Next skipped a page of a story, and one on "Back to reading" opened a silly sentence again | `story.spec.ts`, `sentence.spec.ts` |
| A long lesson name ran off the screen of a phone, touched the next sign on an iPad, and broke in two in its lesson | `ipad.spec.ts` |
| A double tap on Back or "To the treehouse" went through to the next screen, and one turned off kindergarten. The same could happen after choosing a name | `app.spec.ts` |
| When the iPad stood still for half a second, the guard against double taps ran out before the second tap was handled. It could turn two pages of a story, open a nest or switch off kindergarten | `doubleTaps.ts` counts in short turns. "also when the iPad stands still" in `app.spec.ts`, `story.spec.ts` and `sentence.spec.ts` |
| A double tap on the last word of a built sentence could hit the Next that came there, and skip the finished sentence | `sentence.spec.ts`, "a double tap on the last word" |
| The second tap of a double tap could also reach "I read it!" in a lesson, the way out of a silly sentence and the buttons on a story's later screens | `pattern.spec.ts`, `sets.spec.ts`, `story.spec.ts` |
| Each screen had to remember its own guard against double taps, and every new screen that forgot let one through | `doubleTaps.ts` holds back every button that has just appeared, on every screen. "taps everything twice" in `pattern.spec.ts`, `sets.spec.ts`, `story.spec.ts` and `check.spec.ts`. For a button that stays or moves, screen 12 |
| The guard against double taps covered the screen again in the middle of a first lesson, because a child was added then | `pattern.spec.ts`, "a child drags the e" |
| Sentences went on forever, though Word Magic stopped after ten | `sets.spec.ts`, screen 10 |
| A child who had read everything got the same five sentences on every visit that day | `sets.spec.ts` |
| Leaving a screen crashed the app, because an effect returned what `scrollTo` gives back | `sets.spec.ts` |
| Seven long word tiles made a third row, below the screen of an iPad, and later eight did in one order out of twenty | `sentence.spec.ts` |
| Trees hid the nests at the edges of a full clearing | `layout.test.ts` |
| Hearing a question again in the middle of a word left its letters lit. It came back on another step, so now `useSoundOut` puts them out for every screen | `pattern.spec.ts`, `letters.spec.ts` |
| The gold behind a letter stood out of the top of its card, because the pictures were taken after the voice had stopped | `letters.spec.ts` (while the voice is saying the word) |
| Small g, j, p and y stood higher than their big letters, and m and w higher than the rest | `letters.spec.ts` (every pair, and the m beside the a at four sizes) |
| The m on a phone, and the big M and W everywhere, stood out of their cards | `letters.spec.ts` (every letter of every lesson) |
| The app said "Your turn" or "Say it with me" and left no time to speak, or let the child go on in the middle of hearing it again | `letters.spec.ts` |
| The thread around *jumping* crossed the tails of its letters at the end of a lesson | `pattern.spec.ts` |
| The first screen fetched large pictures it showed small, and pictures for other screens at the same time, so it would have become slow with every lesson | `speed.spec.ts`, `small.test.ts` |
| The lantern's glow was part of the wood's drawing, so all of it was painted again many times a second | `speed.spec.ts` |
| Opening the app worked out which patterns every sentence asks about, though that is needed only when one is answered. It was most of the work before the wood showed | `saving.test.ts` |
| A double tap on Cancel under "Add a child" opened the reading sheets, which had moved up under the finger. Found before it was live. Cancel under a child's own form could do the same | `children.spec.ts`, "no button takes the place" |
| A double tap on the last Next of a lesson opened the word book and skipped "You did it!" | `pattern.spec.ts` |
| The way on after a finished silly sentence was below the edge of a small phone | `sets.spec.ts` |
| A creature whose full picture could not be fetched would have gone blank, though its small copy was there | `speed.spec.ts` |
| Rule breaker words shrank to a quarter of their size on an iPad on its side, because a size for long words was never told how many letters they had | `pattern.spec.ts` measures them |
| Pages were nearly white and the bars around them pale blue, too bright to read from in the evening | `expectReadable` in `e2e/readable.ts`, on every screen the tests visit; `felt.test.ts` |
| On the dark evening page, black animals and things nearly vanished | cut-out pictures sit on a middle color; `colors.test.ts` |
| On the evening page, the green around a finished word and a right picture could not be told from the grass and the border | `colors.test.ts` |
| A letter fading from dark to lit passed through its own color and was gone for a moment | `expectReadable` in `pattern.spec.ts` |
| On an iPad held sideways, a long page pushed Next below the screen while the child looked at the pictures | `ipad.spec.ts`, under the longest page of every story |
| A letter tried too early did nothing for half a second when it became the right one, and so did a wrong place to split a word | `check.spec.ts`; `pattern.spec.ts` |
| The second tap on "Change" in a silly sentence read out a word that had moved there, and "Read it to me" could take the second tap of a double tap on Next | `sets.spec.ts`; `story.spec.ts` |
| A wrong place to split a word wobbled once, and not when it was tried again a second later | `pattern.spec.ts`; `check.spec.ts` |
| The lantern stood in front of the first flower on a nest, on the day its check was due, so the flower seemed to be gone | `check.spec.ts`, which measures the flower against the arrow that took its place |
| A gray wrench nearly vanished on the gray-green card behind it | `colors.test.ts` measures every cut-out picture against the card |
| When the part of Safari that loads files stopped while the app was opening, the screen stayed empty until it was opened again | `app.spec.ts`; `src/steadyReact.ts` |
| Taps were ignored until both the word and its first beat had been said, so a child who started at once lost a letter, and the next one counted as a miss | `pattern.spec.ts`, starting before the first beat has been said |
| Spelling by beats dropped the lesson's rule after a wrong letter everywhere, though in some lessons the rule is what helps, such as l and e saying "ul" | `whyNot.test.ts` says which lessons keep it |
| A miss in the first beat of a long word used up the lesson's rule, so a miss on the l and e of *puzzle* got none | `pattern.spec.ts`, with a miss in each beat |
| Help with a wrong letter went on after the right one was there, and asked for a letter already doubled | `pattern.spec.ts` |
| A child who missed the first letter of a beat and corrected it fast never heard which beat to spell | `pattern.spec.ts` |
| The lantern of *Mix it up* stood in the arch to the letter garden on a wide iPad | `pointing.test.ts`, which holds the arrow off the arch |
| Turning the iPad made the arrow travel and dip again, though nothing new was suggested | `e2e/app.spec.ts`, "the arrow dips when a screen opens, and not when the device is turned" |
| On a phone, the arrows at the arch and at *Mix it up* covered a nest of the clearing above | `pointing.test.ts`, "off every nest" |
| The lantern that marked where to start was small, and on a phone it stood in the corner, partly cut off, so the owner found it too subtle | `pointing.test.ts` holds the arrow's size and that all of it is on the screen |
| On a very narrow screen, such as an iPad app beside another, most of the arrow at the arch was past the edge | `pointing.test.ts`, on "narrow beside another app" and "narrow phone" |
| A double tap on the *abc* button turned the letters on and off again, and its test could not fail, because it began after the page had opened | `garden.spec.ts`, "taps everything twice" |
| A new version never started for a child who opens the app in the letter garden | `updates.spec.ts` |
| Going back in the browser opened the letter garden for a child who does not learn letters | `garden.spec.ts` |
| Tall letter pictures hung out of their cards, and the tail of a *g* or *j* was cut off | `e2e/letters.spec.ts`, "fits, and plays to the end" |
| On a small phone, the arch to the letter garden was narrower than a finger needs | `layout.test.ts`, "a finger can tap the arch" |
| The end of a letter lesson had to be scrolled on a phone on its side: the test stopped one screen too soon | `e2e/letters.spec.ts`, "the lesson fits" |
| A finished book started over with a practice word, blank pages and questions before it showed its pictures, so a child could not simply look at it again | `story.spec.ts`, "a finished book opens at its pictures" |
| On a small phone, "To the treehouse" ran past the edge on the last page of a ten-page story, and the first test looked only at a five-page one | `story.spec.ts`, "the last page fits" |
| On a phone on its side, a book from the shelf opened as far down as the shelf was, with its top out of sight | `story.spec.ts`, "opens at the top" |
| The buttons for hidden grades had a bright gold edge, so the owner could not tell which grades were on | `e2e/app.spec.ts`, "a check mark says which grades show" |
| A letter put right on its space jumped back, because the voice was still talking. It looked as if the child had missed the space | `e2e/drop.spec.ts`, "waits in the space"; every `Tile` must say when it is `ready`, or the types fail |
| Where a letter landed was judged by the finger alone, so one held by its edge went back though it covered the space | `src/ui/drop.test.ts`; `e2e/drop.spec.ts`, "dropped near the space" and "held by its edge" |
| A finger resting on a waiting letter when the voice stopped would have counted it twice | `e2e/drop.spec.ts`, "counts once" |
| A letter taken off the board while the voice was talking waited wherever it was let go. Over the speaker button, with no sound, nothing could be pressed any more | `e2e/drop.spec.ts`, "waits under the board" |
| Where a letter had to come off a word, nothing showed whether to tap it or drag it. In the word chains the letters looked fixed, and dragging one did nothing | `e2e/drop.spec.ts`, "comes off by drag", "comes off by tap", "the place for it is on the screen" and "is lit and on the screen" |
| An ending such as *ing* had a tile for each letter in the word chains, so a child who moved the g saw the i and n go too | `src/activities/questions/chainMove.test.ts`, "together", and `e2e/drop.spec.ts`, "a whole ending" |
| The place for a letter that comes off lay over the letter, so one that waited there could not be taken back | `e2e/drop.spec.ts`, "put back on the board" |
| Once letters could be dragged off a word, a wrong one left letters behind that read as a rude word | `e2e/drop.spec.ts`, "leaves its print" |
| A fast drop beside the board now and then went back, because the tile was judged where it was last drawn | `e2e/drop.spec.ts`, "a fast drop" |
| On a new screen of words to tap, only the whole word was fetched ahead, and not its sounds, so the first tap could wait for the network | `e2e/read-to-someone.spec.ts`, "fetched ahead" |
| The page of reading sheets opened as far down as the page before it was scrolled, so its grade buttons were out of sight | `e2e/sheets.spec.ts`, "open at the top" |
| A right first letter was praised without its sound ("Yes! moon."), so a miss taught more than a right answer | `e2e/letters.spec.ts`, "a right first letter says its sound" |
| A fast double tap on the homepage's *h* put it in and took it out again, and cut off the voice, because the button stayed while its meaning changed | `e2e/homepage.spec.ts`, "leaves it in" |
| A page used `overflow: clip`, which Safari 15 does not know, with `hidden` before it for that. The build drops the first of the two, so an old iPad could have slid sideways | `src/ui/colors.test.ts`, "Safari 15" |
| The homepage would have hidden the message that progress could not be opened or saved | `e2e/homepage.spec.ts`, "told to a grown-up" and "cannot save" |
| New tricky words ran off the printed sheet for *ou*, and a sentence with many r's off the one for *ar* | `e2e/sheets.spec.ts`, "keeps its words apart and inside the page", and `src/sheets/sheet.test.ts` |
| Start on the homepage led past how to add the icon, so a family on an iPad could begin in Safari, where progress can be lost | `e2e/homepage.spec.ts`, "nobody starts in Safari without passing it" |
| "Read a story and it will live here" was dark letters on dark wood, and the test for faint letters does not look at letters over a picture | It stands on a card now: `e2e/story.spec.ts`, "nothing ready" |
| Scrolled on a phone, a grade button in the treehouse lay over the way back to the wood and took its taps | `e2e/story.spec.ts`, "the way out stays on top" |
| The letters came after the rule that one grade always stays on, and nobody went back to it, so the letter garden could not show by itself | `e2e/garden.spec.ts`, "there by itself", and `src/wood/grades.test.ts` |
| In a letter lesson, a child who asked again and then tapped the letter while the voice was talking never got the arrow to go on | `e2e/letters.spec.ts`, "taps the letter while it is said again" |
| Two fingers zoomed the app in, and a young child may not know how to get back. The rule against a double tap's zoom, `manipulation`, allows two fingers | `e2e/zoom.spec.ts`, "nothing on any screen can be zoomed" |
| A new feature left an older rule or screen behind that no longer made sense: one grade always on, once letters came, and a letter that could be dragged on and not off | screen 13, and the child who changes their mind in "Before a merge" in `AGENTS.md` |
| The letter that came off a word lay dark on the dark page until its maple picture had loaded. The test saw it only when the app was quick to draw it, so it failed now and then | `e2e/pattern.spec.ts`, "a child plays nt", which looks at "two words squeezed" |
| About 115 more pairs to keep apart made the word book look each pair up again for every order it tried, so its page would have taken longer to open. GitHub's check found it, before it went live | `src/content/made-words.test.ts`, "never lets a listed pair meet", which stops after five seconds. Each pair is looked up once now |
| In the word book, long words such as *connection* ran past the edge of their felt, and tall creatures, the mule and the goat among them, had the tops of their heads cut off. Found by playing it | `e2e/word-book.spec.ts`, "long words stay in their columns" |
| *Telescope* and *basketball* ran off both sides of an iPad, because the board made room for eight letters at most. Found by playing it | `e2e/pattern.spec.ts`, "the longest words to make and to spell" |
| In a word that comes apart in two places, the light for a missed place moved on to the next one before the child had tried it. Found in the screen review | `e2e/pattern.spec.ts`, "a child finds every place" |
| A test of a long word on a small phone went on passing after the gap it measured had moved to another part of the page. Found in the screen review | screen 7 in `docs/screen-review.md` |
| A letter dropped on its space hung there for good when the voice could not be heard: a lesson opened straight from a link, or the microphone in use. It waited for a voice that never came, and taps on it did nothing. A recording that was paused partway also took 15 seconds to count as unheard | `e2e/drop.spec.ts`, "has it said again", "never stays over its space" and "stops partway". `retry` in `Tile` cannot be left out, so a new screen with tiles has to answer this. For cards, `e2e/pattern.spec.ts`, `e2e/letters.spec.ts` and `e2e/children.spec.ts`, "asks again" and "until the child has heard" |
| A child who took the e off *hope* and put *ing* on while the voice was talking saw the e jump back, and *ing* counted as a miss, because only one letter could wait. Found by playing it, before it was live | `e2e/pattern.spec.ts`, "both count, in that order" |
| In the first try at taking the e off *hope*, the e then lay beside *ing* and *ed* like one more tile to use. Found by looking at it, before it was live | `e2e/pattern.spec.ts`, "a child takes the e off" |
| A y about to turn into i had its empty place where the y stood, and a y that stays had it at the end, so the place gave the answer away. Found while building it, before it was live | `e2e/pattern.spec.ts`, "nothing tells which y turns into i" |
| A child who doubled the p of *hop* and put *ing* on while the voice was talking saw the p jump back, and *ing* counted as a miss. The first fix covered only a letter taken off. This one was live in lesson 56. Found by playing it | `e2e/pattern.spec.ts`, "both count when they are put on while the voice is asking" |
| In *My book*, six letter tiles ran off an iPad and a phone, because the tests wrote only words of three letters. Found by playing it | `e2e/writing.spec.ts`, "the longest words fit". A new screen with letters is tested with its longest word |
| A new screen's styles also changed *Change* in silly sentences and the letter spaces in every lesson, which have the same classes. The first was found in the code review and fixed alone, and the second only in the last review, before it was live | `writing.test.ts`, "styles nothing outside its own screens", and screen 13 |
| Page 9 of *Bring Your Best Roll* was one line too long, so the way to the next page was below the edge of an iPad. The words had been approved before anyone measured them. Found by the browser test | `e2e/ipad.spec.ts`, "under the longest page of every story". Run it on a story's words before they are shown to the owner |
| On a phone on its side, Next was under the edge of the screen below two words that sound the same. Found by playing it | `sound-alikes.spec.ts`, "on a phone on its side" |
| A double tap on a wrong word in a sentence with a gap counted as two misses, so the help meant for a second miss came at once. Found by playing it | `sound-alikes.spec.ts`, "a double tap is one miss" |
| A line that explains the answer came in under a centered screen and moved the answers up, so the second tap of a double tap landed on another answer. Found before it went live | `e2e/story.spec.ts`, "a miss on why or its clue" |
| A child who came back to a question already missed once heard a line about a page that was not open, and it cut the question off. Found by playing it, before it went live | `e2e/story.spec.ts`, "a miss on why or its clue" |
| Once a letter and its ending could both wait for the voice, they lay on top of each other, and where the letter was not needed the praise for the ending cut off the reason. Found in the screen review, before it was live | `e2e/pattern.spec.ts`, "both count when they are put on while the voice is asking" and "takes the waiting ending back with it" |
| A tile that was switched off could still be dragged and counted again, because a browser tells a disabled button about a finger. Found in the code review, before it was live | `e2e/pattern.spec.ts`, "takes the waiting ending back with it" |
| *Trays* and *donkeys* were made in a lesson and never stood in the word book, and *colder* would have left it. Found in the code review, before it was live | `src/content/made-words.test.ts`, "has a place for every word" and "keeps the words of the chains" |
| On the shelf, the label "True book" pushed the last word of a long title off the cover, and then it covered the elephant's face. Found in screenshots | `e2e/story.spec.ts`, "is told from a story before it is opened", measures the title and where the label lies |
| On the smallest phones, the label on a true book pushed "With a grown-up" off its cover, and the book opened with its top out of sight, as finished books once did. Found by playing it | `e2e/story.spec.ts`, "on the smallest phone" |
| The shelf shows the middle of a first page, so it cut off one eye of a snail whose head is at the right. Found by playing it, before it was live | `e2e/story.spec.ts`, "is told from a story before it is opened", measures where the face lies |
| A book in chapters needs more lessons than any story, so by order alone it would have waited under "More stories" until every story was read. Found while building it | `src/activities/story/arrange.test.ts`, "takes the last of the first places" |
| On a small phone, the pictures of a chapter pushed Next below the screen, and the title of an upright chapter stood in the middle only when the chapter had an odd number of pages. Found in screenshots | `e2e/chapters.spec.ts`, "every screen of every chapter fits", for the first. `docs/screen-review.md`, item 15, for the second |
| A child who left a question after a miss and came back heard only "Try again, or look back.", and never the question. It was live in every story, because the fix for *why* had covered only *why*. Found by playing it | `e2e/chapters.spec.ts`, "hears it again". It counts for every story, because they share the screen |
| "Read chapter 2" opened the pictures when a finished book was read again, and the book did not say that it was done when the last chapter read was not chapter 5. Found by playing it, before it went live | `e2e/chapters.spec.ts`, "goes on from chapter to chapter" and "the last chapter missing" |
| The list of chapters opened scrolled down after a tap low in the treehouse, as finished books once did | `e2e/chapters.spec.ts`, "a chapter left partway has the bookmark" |
| A look into a chapter that was too hard took the easier ones away from a child, and a chapter left at its pictures opened there when it was to be read again. Found in review, before it went live | `src/record/offer.test.ts`, "after a look into one that is too hard", and `e2e/chapters.spec.ts`, "goes on from chapter to chapter" |
| On a phone on its side, Next fell below the screen when a read chapter was looked at again, because only first readings were measured | `e2e/chapters.spec.ts`, "keeps clear of the pictures on a phone on its side" |
| A tricky word that was due was left out from the second chapter of a sitting on | `e2e/chapters.spec.ts`, "comes back before a later chapter too" |
| The numbers of *How many?* were too pale on their cards, because only one chapter's questions were looked at | `e2e/chapters.spec.ts`, "the numbers to choose from stand out" |
| The year of made-up children stopped with an error, because chapters were new to it and `npm run check` does not play it | `docs/screen-review.md`, item 15 |
| The sentence a word question is about sat on the same dark card as the answers, so it looked like one more answer to tap. Found before it went live | `e2e/story.spec.ts`, "a child works out what a word means from its sentence" |
| A double tap on a wrong answer sounded out a word of the page that opened, because React kept the word buttons of the sentence before it. Found by playing it, before it went live | `e2e/story.spec.ts`, "no word of the page that opens after a miss" |
| Next was cut off on an iPad mini under the longest explanation, because the test had no screen of that size. Found by playing it, before it went live | `e2e/story.spec.ts`, "what a word means fits for every story" |
| A fast double tap on a wrong letter, or on a wrong place to split a word, counted as two misses, so the help meant for a second miss came at once and cut off the first. The fix for a sentence with a gap had covered only that question. Found by playing it | `useWobble.ts` marks a button that was just missed, and `isSameMiss` passes the second tap by, for letters to spell with and places to split a word. A card tapped twice still starts its help again, and counts once. `e2e/pattern.spec.ts`, "a double tap on a wrong letter" and "a double tap on a wrong place" |
| On a phone on its side, a letter that waited under the board lost its bottom edge, because the letters on the board were taller than the place for it | `e2e/drop.spec.ts`, "shows all of itself" |
| On a phone, the places to split *mountain* were 35 pixels wide, and a finger needs 44. The test had accepted 25. They are 42 to 44 now, and 35 on the smallest phone, which has no room for more | `e2e/pattern.spec.ts`, "with room to tap" |
| On a phone on its side, the last letters of *telescope* and the Next under every tricky word were below the screen, because only iPads and upright phones had been looked at there. Found by playing it | `e2e/pattern.spec.ts`, "nobody scrolls to a letter of the longest words" |
| The first guard against a double tap on a wrong letter also stopped the click that ends a drag, so the next press on that letter with a keyboard did nothing. Found by playing it, before it was live | `e2e/drop.spec.ts`, "can be chosen with a keyboard afterwards" |
| On a small phone the way back stayed in its corner while a question scrolled under it, so a child who tapped the speaker there landed in the wood. Found by playing it | `e2e/story.spec.ts`, "never lies over a question". It scrolls away now in stories, sentences and lessons, and the next question opens at its top. It stays in the treehouse |
| The arrow led a child through all five chapters of a book, about 1,300 words, before the next new lesson, because the rule for short stories was never looked at again. Found by playing it | `src/record/offer.test.ts`, "is pointed at once a day" |
| On a phone, a Next below the screen opened what came after it as far down, with its first line and the way out of sight: the pages of a story, its end, the treehouse, and the pictures of a sentence. Each screen had to remember to scroll, and most did not. Found by playing it | `useTop` in `src/ui/` does it for every screen of a story, a sentence, a lesson and a check, also within one step. `e2e/story.spec.ts`, `chapters.spec.ts`, `sentence.spec.ts`, `pattern.spec.ts`, `sound-alikes.spec.ts` and `children.spec.ts`, "at its top" and "at their top" |
| Turning the phone partway down a page of a chapter sent it back to the top, because the scroll went by the two pages on show and not by the page. Found in review | `e2e/chapters.spec.ts`, "does not count as turning the page" |
| In Chrome on a touch screen, the first tap after a word or letter was dragged and let go in motion did nothing, because Chrome took the drag for a throw. A page of two plain buttons does the same. Found by playing it | `e2e/sentence.spec.ts`, "the first tap after a word is dragged". `Tile` tells the browser that it handles the drag |
| On an iPad on its side, a sentence of seven long words went onto a second row as it was built, and pushed "Make a silly sentence" off the screen, because only an empty board was measured | `e2e/sentence.spec.ts`, "a long sentence and what is under it" |
| After a finger dragged a word or letter, the next press of a key or a screen reader on it did nothing, because only a click ended the drag and a finger's drag has none. The test for keys dragged with a mouse | `e2e/sentence.spec.ts`, "a word can be chosen with a keyboard after a finger" |
| The ninth clearing moved its neighbors, and the arrow then covered a nest next door on nearly square screens, ran off the edge at the treehouse on a phone, and lay over the letter garden's arch on small phones. Only the old sizes had been looked at | `pointing.test.ts`, on twelve sizes of screen: run it after any change to where things stand in the wood |
| The signs *over- under-* and *uni- bi- tri-* had letters half as big as their neighbors' | `signs.test.ts`, "is big enough to read". Such a label goes on two lines |
| Moving the letter garden's arch to the top right put its arrow behind the button with the child's name, all of it on a phone on its side. The test looked at the buttons only for clearings | `pointing.test.ts`, "under the buttons" |
| *Underground* and *mountainous* ran out of their cards in "Which word do you hear?", and *strawberry* had since lesson 85. Nothing measured them | `e2e/ipad.spec.ts`, "every word to tell apart by ear" measures every pair on eight sizes of screen |
| Words ran together on the printed sheets of three new lessons, because only `e2e/sheets.spec.ts` can measure the font and it was not run when the words were written | Run `e2e/sheets.spec.ts` after adding a lesson or a sheet |
