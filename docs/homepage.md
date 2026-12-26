# The homepage

What a grown-up sees when someone sends them the link: what Storywood is, two things to try, and how to begin. Its words are in `content/homepage.json` and the page is in `src/homepage/`.

## Who sees it

- It opens at the plain address while no child has been added in that browser. Its big button leads to "Who is reading?".
- A device with a child on it opens where the child reads, as before. So does the app on a home screen, which never opens at the homepage.
- When saved progress could not be opened, or the device cannot save, "Who is reading?" comes first, because it tells a grown-up what happened.
- It is always at `#/about`, which the page for grown-ups links to.

Progress is tied to the address (`docs/hosting.md`), so the homepage shares it and the app did not move.

## How it is built up

- **The first screen makes one promise and has one big button.** A line under the promise says what Storywood is and who it is for.
- **On an iPad or iPhone, the big button goes to how to add the icon.** Safari can clear what a website saves, so progress is safer in the app on the home screen. "Start in Safari anyway" is
  under those steps. A computer starts at once. A device with a child already on it only gets the way back.
- **A grown-up reads a sentence before its pictures come**, as a child does. It is a real sentence from the lesson on *sh*, with its real wrong answers. It stays quiet, because the reading is the grown-up's.

## What it may say

- Only what is true today and can be checked, and nothing that apologizes for Storywood (the owner, 2026-12-26: "It just sounds very weak").
- The owner may charge and add sign-up later, so it does not promise that Storywood is free or has no sign-up.
- No contact details, and no form (the owner, 2026-12-26). A waiting list changes the privacy policy first.
- No line about AI or the computer's voice (the owner, 2026-12-26). It must not suggest that they were made by hand either.
- The owner's own quote is the one exception to our rule about a particular child: the owner approved its exact words for this page and this repository (2026-12-26). Add nothing to it, anywhere.
  Other families' words need their permission in writing.
- The line about phonics rests on the [National Reading Panel](https://www.nichd.nih.gov/news/releases/nrp), which looked at kindergarten to 6th grade. So it says "from kindergarten up".
- The numbers of lessons and stories are counted from what the site shows, not written down.

Its three pictures of the app are real screens, in `src/homepage/pictures/`, at 1080 by 810. When one of those screens changes, take its picture again.
