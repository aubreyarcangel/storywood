# The homepage

What a grown-up sees when someone sends them the link: what Storywood is, the problem it solves, one thing to try, and how to begin. It is the only page
that is not for a child. Its words are in `content/homepage.json` and the page is in `src/homepage/`.

## Who sees it

- It opens at the plain address while no child has been added in that browser. Start reading leads to "Who is reading?".
- A device with a child on it opens where the child reads, as before. So does the app on a home screen, which never opens at the homepage.
- When saved progress could not be opened, "Who is reading?" comes first, because it tells a grown-up what happened.
- It is always at `#/about`, which the page for grown-ups links to.

Progress is tied to the address (`docs/hosting.md`), so the homepage shares it and the app did not move.

## What it may say

- Only what is true today. The owner may charge and add sign-up later, so it does not promise that Storywood is free or has no sign-up.
- No contact details, and no form (the owner, 2026-12-26). A waiting list changes the privacy policy first.
- No results and no quotes until there are real ones. It says that Storywood is new, that AI helps to make the stories and pictures, and that the voice is a
  computer's.
- The numbers of lessons and stories are counted from what the site shows, not written down.

Its four pictures of the app are real screens, in `src/homepage/pictures/`, at 1080 by 810. When one of those screens changes, take its picture again.
