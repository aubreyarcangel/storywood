# Ten story pages to draw again, so that they match the pages around them

Instructions for an agent that can make pictures and open a pull request: **10 images**. Each page is already drawn and approved, but one thing on it does
not match the pages before and after it. It is written to be run more than once: each run makes what is still missing.

The owner pastes this:

```text
In the repository aubreyarcangel/storywood, fetch the branch claude/project-thread-hkrwsv and read docs/art/matching-pages.md on it. Follow it from start to finish without asking me questions. If some of the pictures already exist from an earlier run, carry on and make the ones that are missing.
```

The rest of this file is for the agent making the pictures.

## How to work

In `docs/art/stories-13-to-30.md`, read "First, check", "About the project", "Look", "Rules" and "Check each picture". They hold here too. Skip its lists, "Git, and how to carry on",
"Make these again" and "Finish": what follows takes their place.

- **Before the first commit of every run**, in this repository's folder: `git config user.email aubreyarcangel@users.noreply.github.com`. If `git var GIT_AUTHOR_IDENT` or
  `git var GIT_COMMITTER_IDENT` then shows another address, unset `GIT_AUTHOR_EMAIL` and `GIT_COMMITTER_EMAIL`. Never commit with any other address, and never write an email address in a file or a pull request.
- Work on the branch `art/matching-pages`. Run `git fetch origin`. If the branch is on GitHub, carry on from that copy: `git checkout -B art/matching-pages origin/art/matching-pages`.
  If not, start it: `git checkout -B art/matching-pages origin/claude/project-thread-hkrwsv`. Never force-push. Do not use or change the branch `art/stories-13-to-30`: some of its pictures are older.
- Each picture takes the place of the file of the same name in `docs/art/stories/`. That file exists before you start, so **a page is made only when `docs/art/matching-pages-made.md` on your branch lists it.** Add its line there in the same commit as the picture.
- Commit and push after every picture. Work in the order below, so that the most useful pages are made first if you reach your image limit.
- After the first push, open one pull request from `art/matching-pages` into `claude/project-thread-hkrwsv` **as a draft**, titled `Matching story pages: x of 10 made`, or carry on with the one that is open.
  Keep the title right. Mark it ready for review only when all 10 are made. Do not merge it.
- Change nothing else in the repository.

## How to draw them

**Edit the page that exists, if your image tool can.** Attach it first and change only what its line says: the same place, animals, faces, poses, light and camera, unless the line says otherwise. If the tool
can only draw a new picture, attach the page and every page its line names, and keep as close to them as you can.

Each is 1536 x 1024 and fills the whole picture. No words, letters or numbers. Paths are inside `docs/art/stories/`.

## The pages

The Tallest Stack. From page 4 to page 8 it is one stack that never changes: 13 pancakes, as in `the-tallest-stack-4.png`. Pages 6 and 7 are close enough, so leave them.
- the-tallest-stack-8.png: the stack is too short, with 9 pancakes. Make it 13, as tall next to the moose as on `the-tallest-stack-4.png`. The giraffe's head comes almost to the top of it, as on `the-tallest-stack-6.png`.
  The mouse stands on top beside the grape, both whole and inside the picture, so move the camera back a little if you need room. The moose, the giraffe and the goat still cheer below.
- the-tallest-stack-5.png: the stack is too tall, with 19 pancakes, and touches the ceiling. Make it 13, with some room above it. The goat still jumps beside it with the grape on her nose, and the grape is plainly lower than the top of the stack.

The Big Elephant Photo. The photo elephant on the grass is always the one on `the-big-elephant-photo-8.png`: nine square photos in three rows of three, with the tail and its mustard tuft on the right.
The bump in the bottom right corner of every photo is small, round and dark gray, and is the same in all of them.
- the-big-elephant-photo-9.png: six photos lie on the grass. Make them the nine from page 8, seen from the same side as now. Together they show one whole elephant, with its tail. The real elephant and the gopher still bend down to look, puzzled and smiling.
- the-big-elephant-photo-10.png: the same change: the nine photos from page 8, with the tail. The koala still has her dark gray thumb over the corner of the phone, and all three laugh.
- the-big-elephant-photo-2.png: on the phone's screen, the bump is a big black shape that hides much of the ear. Make it a small, round, dark gray bump in the bottom right corner, as on the photos of page 8. The whole curve of the ear shows.
- the-big-elephant-photo-4.png: on the phone's screen, the bump is so pale that it hardly shows. Make it the same small, round, dark gray bump in the bottom right corner.

Unpack, Robot! The truck's load is the one on `unpack-robot-4.png`: four maple boxes (one small, three bigger), the blue bag and the rolled-up green and cream striped rug.
- unpack-robot-5.png: the truck is empty, but its load is nowhere to be seen. Put the four boxes, the bag and the rug, which is unrolled along the path as on `unpack-robot-3.png`, around the truck. The daughter still whispers to the smiling robot, large in front.
- unpack-robot-6.png: only two boxes are in the truck. Make them all four, beside the blue bag. The robot still lays the rolled-up rug in, and the daughter still claps.

The Big Trade.
- the-big-trade-7.png: the farmer and the hare stand on the grass, but the words say that the farmer came up the stairs. Put both of them up on the wooden floor of the stand, at the top of the three steps, as the hare is on `the-big-trade-6.png`.
  The farmer looks with delight at the square cake on its little stand on the table, and the hare sits behind her. The stand may be larger in the picture to give them room.

Shadows on the Tent.
- shadows-on-the-tent-8.png: the rug is green. Make it the round cream rug with mustard stitches on `shadows-on-the-tent-7.png` and `shadows-on-the-tent-9.png`, with green grass around it. Nothing else changes, the giraffe's shadow above all.

## Finish

- Save every picture as PNG under the same name as now. In `docs/art/matching-pages-made.md`, list each page made, the image model, and anything still wrong with it.
- Lay each new page beside the page before it and the page after it, and check that the story reads as one.
- The pull request's description lists each page as a plain link to its file, `https://github.com/aubreyarcangel/storywood/blob/art/matching-pages/docs/art/stories/` followed by its name, with one line on what changed.
  Do not use raw.githubusercontent.com addresses.
- Last, reply with the pull request link, how many of the 10 are made, and whether to run this again.
