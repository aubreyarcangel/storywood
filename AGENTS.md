# Storywood

A phonics and reading app for early elementary children (pre-K to about second grade). It is a new codebase,
inspired by three earlier web games: Spell Book, Story Time and Word Magic. What each one does, and what is worth
carrying over, is in `docs/research/source-games.md`. Take ideas from them, not code.
Before you change anything, read the page of `docs/mistakes/` for that work: what went wrong there and here, and what guards against it now. `content.md` is for
words, sentences, stories, pictures and sheets, `voice.md` for recordings, `screens.md` for screens and touch, and `tests-and-saving.md` for tests, saved progress and what comes next.

**Status:** live. Every merge to the default branch publishes (`docs/hosting.md`). `docs/plan.md` holds the decisions from the design
interview, so read it first. `docs/pattern-order.md` is the approved list of patterns.

## Rules

- **This repository is public.** Never commit a real name, a school, a teacher, or anything about a particular child:
  not in code, docs, commits, issues or pull requests. Write "the child". The one exception is the owner's
  quote on the homepage, in its exact words (`docs/homepage.md`).

- **A child sees only what the owner has read.** Words, sentences and stories live in `content/` as data. Each file says
  whether the owner has approved it. Do not write child-facing text anywhere else.

- **Everything a child sees or hears fits `docs/what-storywood-is.md`**: words, stories, questions, spoken lines, wrong tiles and pictures. Read that
  page before you write, draw or review any. It says what counts as negative, who lives in Storywood and what is left out. The
  owner should never have to ask for this check. Every time you write or change content, before you show it to anyone:
  1. Run `node content/check.mjs`. It fails on negative, rude and royal words, on those a wrong tile makes, and on
     sounds that are not American English.
  2. Read every new line, wrong answer and picture through yourself, against "Read it through" in `content/README.md`. The check cannot see meaning.
  3. Fix what you find, then say in the hand-back that you did both, and what you changed.

- **No mistake counts as fixed until something guards against it** (the owner, 2026-12-24): a test that fails without the fix. If no
  test can catch it, add a line to `docs/content-review.md` or `docs/screen-review.md`, or for a recording to "Checking" in
  `tools/voice/README.md`. Then add the mistake and its guard to its page in `docs/mistakes/`.

## Before you make a batch

A batch is a set of lessons, stories or pictures. Finish one example first, and show it to the owner with a line that names who and what is in it.
Make the rest after the owner's yes.

- **Finish a set before starting the next.** A set is finished when its words, voice and pictures are joined into the shared branch. Until then, help finish it.
- **When a rule changes or a check gets wider, pause the work it touches.** Write the change in the repository once, run it over everything, live
  lessons included, fix what it finds, and have the fixes reviewed. Then ask the owner once, with the finished list.
- **Start from the newest version.** Before your first change, merge the open pull request that goes live next, or the default branch if there is none. If the next update is not pushed
  yet, ask whoever is testing it.
- **New work gets a new thread**, even when it grew out of an old one. A thread that waits for a test run wakes once, when the run ends, and does not look in on it.
- **Give counts and lists from finished, pushed work.** A pull request whose pictures are still being made is a draft, with "x of y made" in its title.

## Before the owner reads new content

1. The three steps above are done.
2. An agent that did not write it goes through `docs/content-review.md`, reads what `npm run trays` and `npm run rows` print, and then reads it as an American reading
   specialist, the last part of that page. A finished set of lessons also gets "As one journey" on that page.
3. The fixes are in. The ask says what changed since the owner last read it.
4. The ask is short. It opens with up to three things a parent might object to, or says there are none, and the full list comes after.
5. You recommend a picture only after looking at it enlarged.

## Before a merge

- The owner said yes to this pull request. If a child or grown-up will notice the change, the ask came with three things to try on an iPad, from `docs/try-on-ipad.md`.
- The content is finished before the full run starts: every question to the owner is answered, and every review is done with its fixes in. Until then, run
  `npm run check` and only the browser tests your change touches.
- The `code-review` skill has covered the whole branch. Each finding is fixed, or listed in the pull request with the reason.
- An agent that did not write it went through `docs/screen-review.md`, if a screen, a sound or a test changed.
- If anything a child uses changed, an agent played the finished update from start to finish as a child would: a careful one, one who often misses, one who taps
  everything twice, one who comes back the next day with saved progress, and one who changes their mind and tries to undo each step, by tapping and by dragging.
  Every serious bug is fixed and played again.
- **One full run for each update.** Whoever leads the update names what is in it before the full run starts, and anything later waits for the next one. Before that run, each
  new or changed browser test passed three times in Safari's engine: `SAFARI=1 npx playwright test e2e/story.spec.ts:17 --project=ipad-safari --repeat-each=3`.
- The `pr` skill wrote the description, with screenshots of anything a person will see change.
- `npm run ready` passed on your own machine on the last commit, every device and Safari's engine included, and the description says so in this
  line: `Full run: 1a2b3c4d, 570 passed, 35 skipped, 0 failed`. No merge without it: GitHub no longer plays the app, so nothing else would notice.
  Only a pull request that `check.yml` ignores, such as one under `docs/` alone, needs neither this nor `check`.
- **When the test browser itself crashes, only the test it stopped is played again** (the owner, 2026-12-25). This holds only if `dmesg -T` shows the
  browser's own process crashing while that test was playing. Play that test alone three times on the same commit and device, with
  `SAFARI=1 npx playwright test e2e/story.spec.ts:17 --project=phone-safari --workers=1 --repeat-each=3`. If all three pass, count it as passed and
  say so in the line: `Full run: 1a2b3c4d, 693 passed, 47 skipped, 0 failed, 1 replayed after a browser crash`. Name the test under it, with what `dmesg`
  said. A second crash in the same test stops the merge, because a bug of ours may be crashing the browser. So does any other failure.
- Then the run named `check` says `success` on that commit. See Code for when it runs.

## After a merge

Whoever merged does these three before calling it done:

1. Bring the project's build notes up to date: what is live, and which commit new work starts from.
2. Move the approvals that went live out of the list of what is waiting.
3. Close the tickets it finished, after checking each line of a ticket against the code.

## Code

`npm run dev` runs the app. `npm run check` runs the types, lint, unit tests and build. `npm run e2e` plays through the app
at iPad and phone size. Run both before pushing. `npm run ready` does all of it and plays in Safari's engine too, on your own
machine, in about 40 minutes. Run it before asking for a merge.

Commit on your own machine as often as you like, but push in batches: Vercel builds every push to every branch, and the owner pays for each build.

Commit as the owner: `git config user.email aubreyarcangel@users.noreply.github.com`. Once this repository is private, Vercel builds only commits
whose author it knows, and a made-up address such as `art@users.noreply.github.com` belongs to a stranger on GitHub.

GitHub's minutes will be limited once this repository is private, so its `check` is only the quick part (types, lint, unit tests, build), about
two minutes, once per pull request:

- Open a pull request as a draft. Mark it ready when the work is finished, reviewed, up to date with the default branch and through
  `npm run ready`, with the full run's line in the description. That starts `check`, which fails without the line.
- A later push does not start it. Turn the pull request into a draft, run `npm run ready` again, change the line, and mark it ready.
- Merge only when `check` says `success` on the last commit, and the default branch has not moved since. `skipped`, or no run at all, is
  not a pass. Only a pull request whose every file is under `docs/`, or another path `check.yml` ignores, needs none.
- Never add a temporary workflow or use GitHub's Mac machines, which cost ten times as much. Safari's engine runs on your own machine.

`npm run one-page` builds a page, its large pictures and a few files of recordings that can be hosted anywhere, in `dist-page/`, to share before there is a live site.
`npm run drafts` prints what the live site would leave out, and what stops it from going live (`docs/hosting.md`).
`npm run trays` and `npm run rows` print the spelling tiles and rows of words nobody has read yet, and `npm run check` stops until someone who did not write them has.
`npm run pretend-children` plays a year as six made-up children, to see how the lessons work as a whole (`tools/pretend-children/README.md`).
After changing `content/`, record what is new: `tools/voice/README.md`.

| Folder | What it holds |
|---|---|
| `src/content/` | The shape of the content (`types.ts`), how a word is written (`word.ts`) and the loaders. Nothing outside this folder opens a file in `content/` |
| `src/record/` | The reading record's rules, with no screen code (`docs/reading-record.md`). `save.ts` is the only module that saves |
| `src/voice/` | `say(sayWord(word))`, `saySound`, `sayLine`. `saySmoothly` sounds a word out in one stretch, and tells which sound has started. They answer whether the child heard it. `chime.ts` plays the note under it. `useReady` (in `src/ui/`) fetches what a tap on a screen will say, so that it starts at once. Use it where a screen has a few things to tap. Story pages and the word book have too many words, so there a word waits the first time, and in the wood only the nest the pointer is at is ready |
| `src/activities/` | `pattern/`, `sentence/` and `story/` (also books in chapters), `word-book/`, the `starting-check/`, `letter-check/` for a child who does not read yet, `check/` for the later checks and `mix/` for mixed questions, `letters/` for lessons on two letters before the first pattern. `questions/` is shared. Each but the word book takes `ActivityProps`, and none knows of the others, but `writing/` uses the pictures of `sentence/` |
| `src/activities/writing/` | My book: a child picks a picture and writes its sentence (`docs/activities/writing.md`). It takes its pictures and its spoken halves from `sentence/`, and its paper from `src/sheets/` |
| `src/activities/read-to-me/` | A grown-up listens to the child read and taps the hard words. It opens from the page for grown-ups, and the voice says nothing in it |
| `src/activities/pieces/` | The cut-out pictures that stories, sentences and the wood's nest signs share, by name |
| `src/children/` | Choosing and adding a child, and the page for grown-ups: names, how each child is doing, how to help, removing, backup |
| `src/homepage/` | The homepage, for a grown-up who was sent the link (`docs/homepage.md`) |
| `privacy.html`, `src/privacy/` | The privacy policy, a page with no script (`docs/hosting.md`) |
| `src/sheets/` | The reading sheets a grown-up prints (`docs/reading-sheets.md`) |
| `src/garden/` | The letter garden (`docs/letter-lessons.md`). It shares the wood's nests, arch and pointer |
| `src/wood/` | The wood |
| `src/ui/` | Shared pieces, such as `SoundedWord`, `celebrate(around)` for a right answer about a word, and the colors, felt and sizes in `base.css`. Patterns and later checks sit in the pattern's own clearing (`StepsScreen`). There and in sentences, words to read go on felt and letters and words to move on maple. `doubleTaps.ts` holds back every button that has just appeared, so no screen guards against a double tap by itself |
| `src/app/` | Joins them together: addresses, the catalog the rules read, and what activities report going into the record |
| `tools/pictures/` | `npm run pictures` cuts sheets of made pictures into pieces with see-through backgrounds and dyes each creature's egg as `eggs.ts` says, `npm run felt` makes the felt and thread behind the words, `npm run icon` makes the home screen icon, `letters/draw.py` draws the pictures in the shape of letters, and `npm run link-preview` makes the picture a shared link shows |

- Content marked `draft` is left out of the live site and shown everywhere else. A draft that cannot be left out, such as the
  words on buttons, stops the live site from building. Only the owner's yes makes it `approved`.
- Report only a child's first answer to a question, as `unheard` when `say` did not answer `heard`. The record's rules decide
  what it is worth.

## Skills

Skills live in `.agents/skills/`, where any agent can read them. Claude Code finds the same files through links in
`.claude/skills/`. If your agent does not discover skills by itself, open `.agents/skills/<name>/SKILL.md` and follow it.
Some start only when a person asks, and your skill tool may call them unknown. When the owner asks for one, follow its file the same way.
Sources, versions and how to update them are in `third_party/README.md`.

- **Engineering:** Matt Pocock's set. `ask-matt` says which one fits.
- **Design:** `frontend-design`, `impeccable` and `hallmark`. Use them for anything a person sees.

## Domain docs

One context: terms go in `GLOSSARY.md` and hard-to-reverse decisions in `docs/adr/`. Use the glossary's words in code, tests and issues.
