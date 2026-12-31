# Pretend children

`npm run pretend-children` plays Storywood for a year as six made-up children, with the app's own rules and content, and prints how it went. It
takes about a minute. Run it when a set of lessons is finished, before and after joining it, and compare the two: "As one journey" in
`docs/content-review.md` says what to look for.

Each child follows the arrow for 12 minutes a day. They differ in how much a lesson teaches them, how fast they forget and whether they guess.
Those numbers, and the minutes each thing takes, are guesses, so compare children and versions with each other and do not trust one number by itself.
Nothing here opens a screen: the browser tests do that.

- `RUNS=20 npm run pretend-children` plays each child 20 times in place of 3, for steadier numbers.
- `DAYS=60 npm run pretend-children` stops after 60 days.

It was made for the audit of the lessons in December 2026.
