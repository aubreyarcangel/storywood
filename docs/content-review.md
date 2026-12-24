# Reviewing what a child reads, sees or hears

For an agent that did not write the content. Go through every item, and report what you checked, what you found and what you could
not check. `npm run check` catches part of this and proves none of it.

1. **Kind.** Go through "Read it through" in `content/README.md` again, with fresh eyes. Print every word a wrong tile or spare
   letter can make, and read those too.
2. **One right answer.** No wrong tile sounds right: after an *s*, *b* sounds like *p*. A word that its own tiles can spell another
   way by ear, such as *nurse*, is read and not spelled. No wrong picture also fits the sentence: a moth is a bug too. No wrong
   answer also fits the story. Read the new lines of `content/every-built-sentence.md` in other orders too: a word such as *spotless* or
   *loudly* may fit in two places, and then it goes in `notWith` in `content/build-sentences.json`.
3. **Taught by then.** Every spelling and tricky word comes earlier in `docs/pattern-order.md`, starting check choices included.
4. **True lines.** "That did not make a word" follows only a try that is not a word. *Head* read with a long *e* is *heed*.
5. **Pictures match the words**: color, number, and who is where.
6. **The story holds together.** Counts add up, and the child has just read the words that answer each question.
7. **Easy to read.** The pages tell what happens. Quoted speech stays within the limit in `content/README.md`.
