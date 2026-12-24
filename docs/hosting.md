# Putting Storywood online

Storywood is hosted on Vercel. `vercel.json` holds every setting but one: which branches get a preview, below.
**Nothing goes online until the owner says yes.**

## What goes live

- Vercel publishes the production branch: `main` if there is one, and otherwise the repository's default branch
  ([Vercel](https://vercel.com/docs/git#production-branch)). Once the repository is connected, **every merge to that branch goes
  live by itself**, so the owner's yes has to come before the merge.
- Every build costs money, so only branches with an open pull request should get a preview. The owner sets this in Vercel, in the project's
  **Settings**, **Build and Deployment**, **Ignored Build Step**: **Only build previews for pull requests**. The live site still
  builds ([Vercel](https://vercel.com/docs/project-configuration/project-settings#ignored-build-step)). Do not add `ignoreCommand` to `vercel.json`: it overrides that setting.
  A branch pushed before its pull request was opened gets its preview at the next push.
- A preview shows drafts. A new project's previews ask for a Vercel sign-in
  ([Vercel](https://vercel.com/docs/deployment-protection)). Leave that on.
- `npm run drafts` prints what the live site leaves out and what stops it. Draft patterns, sentences, stories, close
  words, picture pieces, building sentences, tricky words coming back, the mix, the word book, reading sheets, the cheers and the `teaching` in a pattern (with `lesson-lines.json`) are left out, and so is an approved pattern marked `waitsFor`. Other buttons and spoken lines cannot be, so while one of those files is a draft, no
  pattern is approved, or an approved pattern has no approved sentence or is in a clearing whose name is a draft (`content/new-clearing-names.json`), the live build stops with a message. Vercel then keeps
  showing the version before it. `scripts/drafts.ts` holds the rule.
- The check knows only about words. Pictures and recordings have no `approval`, so ask the owner about those.

## The address is for keeps

Progress is saved on the device for one address. A new address, even for the same app, starts empty. Choose the address before
children play. To move later, save a backup at the old address and restore it at the new one.

## The home screen

`public/manifest.webmanifest` and the tags in `index.html` give the name and the icon. `npm run icon` makes the icon. It is a
stand-in, cut from the approved look, until the final art is here. An icon already on a home screen may not change until
Storywood is added again. Save a backup before removing it, because removing it can delete its progress.

The browser and the home screen keep separate progress, so the first screen asks a grown-up to add Storywood to the home screen
before play starts.

## How an update reaches an iPad

- The page is checked with the site every time it opens. Files in `assets/` have a new name in every version, so they are kept.
- An app on the home screen can stay open for weeks. When someone comes back to it, `src/app/updates.ts` looks for a new version
  and starts it once the child is in the wood. It never interrupts an activity, and it waits while progress cannot be saved.
- An update does not touch saved progress. If its shape changes, raise `VERSION` in `src/record/saved-file.ts` and teach
  `readFile` the older shape in the same change. Never rename the `storywood` key.
- A part that is only added, such as how tricky words are going, does not raise `VERSION`. An older app opens the file and drops that part when it
  saves, which costs less than refusing the file and saving nothing.
- Going back to an older version is safe only if `VERSION` did not change. An older app will not open a newer file, though it
  does not harm it.
