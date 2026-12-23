# Storywood

A phonics and reading app for early elementary children (kindergarten to about second grade). It is a new codebase,
inspired by three earlier web games: Spell Book, Story Time and Word Magic. What each one does, and what is worth
carrying over, is in `docs/research/source-games.md`. Take ideas from them, not code.

**Status:** planning. No stack, architecture or visual direction has been chosen. Do not start building the app until
the design interview is finished and its decisions are recorded here.

## Decided so far

- **Audience:** the owner's own family first, with other families able to use it later. Several children per device. No
  sign-up or payments for now.
- **Shape:** three activities and one reading record, with a suggestion and free choice (`docs/adr/0001`).
- **Range:** from short words like *cat* to the end of second grade. Letter sounds may be added later. Spell Book has no
  page for plain short words, so those patterns are new.
- **Grown-ups:** a child can do everything alone. Read-to-me is optional. The app listening to a child with AI is a
  possible later addition, so do not assume the one who marks a reading is always a person.
- **First version:** a thin slice of all three activities: a handful of patterns, with their sentences and one or two
  stories.
- **Knowing a pattern:** short checks on later days, with growing gaps, and correct reading in sentences and stories. A
  miss can bring a pattern back for practice. It never takes away anything earned.
- **Content:** the approved words and stories of the earlier games may be brought over as content. All code is new. Leave
  out the school word lists: they came from a teacher. Later, a grown-up may type in a list, kept on the device.
- **Rewards:** one shared place, the wood, that all three activities add to.
- **World:** a storybook wood to wander through, with chunky wooden letters as the thing a child touches. The owner sees
  several looks before one is chosen.
- **Devices:** a web app designed for iPad that also works on phones and computers.
- **Saving:** on the device, with a backup file. Keep syncing possible later.
- **Voice:** recorded ahead of time in a new AI voice, chosen by the owner from samples. The owner hears every letter
  sound before a child does.
- **Sittings:** there is no stopping point. The app never winds a child down, and a child can stop at any moment without
  losing anything.
- **Pattern activity:** Spell Book's order, kept: lesson, warm-up pair, word chain, read the words aloud, spell with
  tiles. What research suggests adding is in `docs/research/pattern-lesson.md`.
- **Sentence activity:** a fixed set for each pattern, about ten, written ahead and approved by the owner. The unscored
  silly sentence stays.
- **Story activity:** the best of Story Time's tales, and new ones with more plot, matched to patterns. The first version
  has one of each. `docs/research/mentava.md` has ideas to borrow.
- **First patterns:** short *a*, the other short vowels, *sh*, magic e with *a*, magic e with *o*, and *ou/ow* (*cloud*).
- **Starting point:** a short check finds where a child starts.
- **Kept from the earlier games:** tapping a word sounds it out; pictures come after reading; the first answer counts; no
  timers; tricky words are taught before they are needed; the owner reads everything a child will read, see or hear.
- **The repository stays public for now,** so the content in it is public too.

## Rules

- **This repository is public.** Never commit a real name, a school, a teacher, or anything about a particular child:
  not in code, docs, commits, issues or pull requests. Write "the child".

## Skills

Skills live in `.agents/skills/`, where any agent can read them. Claude Code finds the same files through links in
`.claude/skills/`. If your agent does not discover skills by itself, open `.agents/skills/<name>/SKILL.md` and follow it.
Sources, versions and how to update them are in `third_party/README.md`.

- **Engineering:** Matt Pocock's set. `ask-matt` says which one fits.
- **Design:** `frontend-design`, `impeccable` and `hallmark`. Use them for anything a person sees.

## Domain docs

One context: terms go in `GLOSSARY.md` and hard-to-reverse decisions in `docs/adr/`. Use the glossary's words in code, tests and issues.
