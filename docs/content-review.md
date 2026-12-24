# Reviewing what a child reads, sees or hears

For an agent that did not write the content. Go through every item, and report what you checked, what you found and what you could
not check. `npm run check` catches part of this and proves none of it.

1. **Kind.** Go through "Read it through" in `content/README.md` again, with fresh eyes. Print every word a wrong tile or spare
   letter can make, and read those too.
2. **One right answer.** No wrong tile sounds right: after an *s*, *b* sounds like *p*. A word that its own tiles can spell another
   way by ear, such as *purse*, is read and not spelled. No wrong picture also fits the sentence: a moth is a bug too. No wrong
   answer also fits the story: whoever helped did it too. The right answer does not stand out by its length, its capital letter or its shape,
   and it is offered at other times too, when it is wrong. No question asks a child to
   hear *pen* from *pin* or *ten* from *tin*, which many Americans say the same.
3. **Taught by then.** Every spelling and tricky word comes earlier in `docs/pattern-order.md`, starting check choices included. No word is
   called a rule breaker when a later lesson teaches its rule.
4. **True lines.** "That did not make a word" follows only a try that is not a word. *Head* read with a long *e* is *heed*.
5. **Pictures match the words**: color, number, and who is where. Someone who has not seen the word can name the picture: a lamp was once
   drawn as a light bulb. What a page shows late, such as boots, is in the earlier pictures too. The choices are easy to tell apart.
6. **The story holds together.** Counts add up, a person is never *it*, and the child has just read the words that answer each question.
7. **Easy to read.** The pages tell what happens. Quoted speech stays within the limit in `content/README.md`.
8. **No gender stereotypes**, in words, wrong answers and pictures. Nobody is rescued by a prince: every *she* solves her own
   problems and has her own adventures. Look at the whole set, not one line. Who leads, makes, fixes, explores and is brave, and who
   only helps, dresses up, waits or is looked at? Are jobs, and *he* and *she*, shared out, animals
   included? Nobody's things or clothes are there because of their gender, such as a purse for a *she*. A
   picture note says who a doctor, farmer or pilot is, so that it is not left to habit.
9. **No royalty at all**: no king, queen, prince, princess, crown, throne or castle, in words, tiles, wrong answers, stories, spoken lines
   or pictures. A sandcastle in the corner of a picture counts.
10. **Nothing racist, sexist or unkind to any group**: race, skin color, culture, religion, gender, body, disability, age, family or money
   (the owner, 2026-12-24: "infer negative as also being racist, sexist, yada yada"). Judge what a line suggests and not only its
   words. Does a word have a second meaning that is a slur, or does a wrong tile or a row of tiles make one? Does an animal stand in for
   a group of people, or is an accent, clothing, food or a body the joke? Is one religion or culture shown as everyone's? Look at the
   whole set too: who is clever, slow, rich, in charge or laughed at. Read picture notes as well: write *round*, not *fat*.
11. **Only animals, no people**, in words, wrong answers, stories, spoken lines and pictures (the owner, 2026-12-24). No boy, girl, man, lady, clown,
   cowboy, fairy, gnome or knight. A kid is a baby goat, and is never beside a goat. Animals do the jobs, each job the same animal
   everywhere, wearing one plain thing that shows it, with he and she shared out. *He* and *she* are each one animal and *we* is two or
   more. Nobody can see which animal is a he, so no wrong picture asks a child to. A daughter or a sister is an animal's.

## As an American reading specialist

Every new lesson and story also gets this read, by an agent that did not write it. Read as someone who teaches phonics to American
children in kindergarten to second grade. Read every line aloud in your head: a child hears most of them and never sees them.

1. **The rule is true** for every word in the lesson, and says when it holds: *right after a short a*, *at the end*. Look it up in
   an American source, such as Reading Universe or UFLI, and give the link.
2. **A child of five to eight can follow it by ear.** Look for words with a second meaning: "In other words they say ee" sounds like
   "that is to say".
3. **A rule breaker really breaks the rule.** *Going* is go and ing, two things already taught, so it breaks nothing.
4. **Each reason is about the pattern.** A pair that differs only in its first letter does not practice the pattern.
5. **Long words split** the way Merriam-Webster splits them: *rab-bit*, *ti-ger*, *cam-el*.
6. **American sounds.** `node content/check.mjs` holds every word to CMUdict. Look up in Merriam-Webster each word it does not know, and each
   where Americans differ. A line must be true for both ways, or use another word: *aunt* is said "ant" and "ahnt". We say *o* as "ah",
   so *dog* and *log* stay with short o. *Tube* and *new* have oo, *been* rhymes with *tin*, and *when* starts like *wet*.
7. **American words and pictures.** Jelly is a spread and not a wobbly dessert, a football is brown and pointed, chips come in a bag, and hockey is on ice.
   Read the prompts for pictures as well.
8. **The recordings.** Run `tools/voice/american.py`, then follow "Checking" in `tools/voice/README.md`. Read what it finds, and
   do not add a word to a list of exceptions only to make it pass.

In the report, put clear mistakes first and matters of taste after them. Give a source for each. Say that an AI did the review and not a
credentialed specialist, and what software could not settle.
