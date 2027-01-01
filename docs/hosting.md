# Putting Storywood online

Storywood is hosted on Vercel. `vercel.json` holds every setting, so there is nothing to fill in there.
**Nothing goes online until the owner says yes.**

## What goes live

- Vercel publishes the production branch: `main` if there is one, and otherwise the repository's default branch
  ([Vercel](https://vercel.com/docs/git#production-branch)). Once the repository is connected, **every merge to that branch goes
  live by itself**, so the owner's yes has to come before the merge.
- Every other branch gets a preview, which shows drafts. A new project's previews ask for a Vercel sign-in
  ([Vercel](https://vercel.com/docs/deployment-protection)). Leave that on.
- `npm run drafts` prints what the live site leaves out and what stops it. Draft patterns, sentences, stories, close
  words, picture pieces, building sentences, tricky words coming back, the mix, the word book, reading sheets, the cheers, spelling by beats, words to read to someone, *Read to me*, what a letter lesson asks a child to say out loud, the tips for grown-ups, the homepage, and the `teaching`, `splitting`, `twoMoves` and `squeezing` in a pattern (`teaching` and `squeezing` with `lesson-lines.json`, `splitting` with `splitting-lines.json`) are left out, and so is an approved pattern marked `waitsFor`, every pattern after one that is not ready, and a story that uses a pattern that is left out. Everything for learning letters (the letter lessons, their lines, the garden and the question for a grown-up) is left out while any of it is a draft, but `letter-aloud.json` leaves out only its own steps. Other buttons and spoken lines cannot be, so while one of those files is a draft, no
  pattern is ready, or a live pattern has no approved sentence or is in a clearing whose name is a draft (`content/new-clearing-names.json`), the live build stops with a message. Vercel then keeps
  showing the version before it. `src/content/ready.ts` and `src/content/live.ts` hold the rule for the site, `scripts/drafts.ts` reports on it, and `live.test.ts` fails when the two differ. A new file that the live site can do without goes on the list in `ready.ts`, and into `optional.ts`.
- The check knows only about words. Pictures and recordings have no `approval`, so ask the owner about those.

## The address is for keeps

Progress is saved on the device for one address. A new address, even for the same app, starts empty. Choose the address before
children play. To move later, save a backup at the old address and restore it at the new one.

## The privacy policy

`privacy.html` is a page of its own at `/privacy`, with no script. `cleanUrls` in `vercel.json` gives it that address. It says what is saved on the device,
what the host receives and what Storywood does not do, so it has to change **before** anything that makes a line untrue goes live: analytics, accounts,
payments, a waiting list, saving anywhere but the device, or a file from another site. `e2e/privacy.spec.ts` fails for the ones a test can see. Change
the date with the wording. It says that Storywood is shared with friends and family, and it has no contact details, so ask the owner about both before it is shared more widely.

## The home screen

`public/manifest.webmanifest` and the tags in `index.html` give the name and the icon. `npm run icon` makes the icon. It is a
stand-in, cut from the approved look, until the final art is here. An icon already on a home screen may not change until
Storywood is added again. Save a backup before removing it, because removing it can delete its progress.

The browser and the home screen keep separate progress, so the homepage and the screen after it ask a grown-up to add Storywood to the home screen
before play starts.

## When someone shares the link

The `og:` tags in `index.html` give the title, description and picture that a message or a post shows. The owner chose all three on 2026-12-24.
The description said kindergarten until the homepage was made, and now says pre-K. People who open the link see the homepage first (`docs/homepage.md`).
`npm run link-preview` makes the picture. The tags hold the live address in full, so change them if the address ever changes. Apps keep their own copy
for days, so give a changed picture a new file name.

## How an update reaches an iPad

- The page is checked with the site every time it opens. Files in `assets/` have a new name in every version, so they are kept.
- An app on the home screen can stay open for weeks. When someone comes back to it, `src/app/updates.ts` looks for a new version
  and starts it once the child is in the wood. It never interrupts an activity, and it waits while progress cannot be saved.
- An update does not touch saved progress. If its shape changes, raise `VERSION` in `src/record/saved-file.ts` and teach
  `readFile` the older shape in the same change. Never rename the `storywood` key.
- `src/app/older-saves/` holds what the live app of an earlier day saved for made-up children. `older-saves.test.ts` opens each in the app as it is now, and fails
  if anything is lost, reset or newly called known. Add a set after a big update, and never change an old one.
- A part that is only added, such as how tricky words are going, does not raise `VERSION`. An older app opens the file and drops that part when it
  saves, which costs less than refusing the file and saving nothing.
- Going back to an older version is safe only if `VERSION` did not change. An older app will not open a newer file, though it
  does not harm it.
