# Three new kinds of clearing

Instructions for an agent that can make pictures and open a pull request. The wood grows from four clearings to seven
(`docs/wood.md`), and each new one needs its own tree, its clearing seen from above and its clearing seen from inside. That is nine
pictures in six files. The colors and shapes are a proposal that the owner has not approved.

The owner pastes this:

```text
In the repository aubreyarcangel/storywood, fetch the branch claude/project-thread-l35m57 and read docs/art/new-clearings.md on it. Follow it from start to finish without asking me questions. If some of the pictures already exist from an earlier run, carry on and make the ones that are missing.
```

The rest of this file is for the agent making the pictures.

## First, check

Confirm you can generate images here (use `$imagegen` if you have it) and can push to the repository. If either is not
possible, stop and say which. Do not draw the pictures with code, SVG or placeholders, and do not make them by recoloring the ones that exist.

## About the project

Storywood is a phonics and reading app for children in kindergarten to second grade, used mostly on an iPad. A child wanders a
storybook wood seen from above, and taps a clearing to walk into it. Nests with eggs and creatures sit in the clearings, and each has
a small blue pond. Many of these children cannot read yet, so **they tell the clearings apart by the shape of the trees and the
color of the ground.** Everything is warm, kind and inviting. The app cuts the trees and clearings out and lays nests, wooden tiles and
the pond on top, so clean edges, empty middles and one matching style matter most.

## Git, and how to carry on

- Work on the branch `art/new-clearings`. If it exists on GitHub, carry on from it. If not, start it from `claude/project-thread-l35m57`.
- Every path below is inside `docs/art/`. A picture is finished when its file is there and pushed, so make only what is missing.
- These instructions can change between runs. Always follow the newest copy: `git fetch origin claude/project-thread-l35m57`, then `git show FETCH_HEAD:docs/art/new-clearings.md`.
- Commit and push after every file, so that nothing is lost if you are stopped or reach your image limit.
- At the end of the first run, finished or not, open one pull request from `art/new-clearings` into `claude/project-thread-l35m57`. On later runs, update it. Do not merge it.
- Change nothing else in the repository.

## Look

A photograph of a handmade miniature set. Trees, grass and flowers are thick wool felt with visible stitches in mustard thread. Trunks are
smooth, chunky, carved maple wood. Soft daylight from the left.

Attach reference images to every picture, and match their style, materials, light and camera angle. If your image tool takes only a few,
join several into one contact sheet, and keep that sheet out of the repository.

- Always: `looks/felt/a-wood.png`.
- For the trees: `wood/trees.png`.
- For the clearings from above: `wood/clearings-1.png` and `wood/clearings-2.png`.
- For the clearings from inside: `wood/inside-green.png` and `wood/inside-plum.png`, and your own finished `wood/trees-2.png`.

The three new lands. Each has one tree shape and one ground color wherever it appears, and none may be mistaken for another or for the four that exist:

| Land | Trees | Ground | Small things on the far edge |
|---|---|---|---|
| **Blossom** | Soft pink, in a drooping bell shape like a weeping cherry, wider at the bottom than the top, with a few small white felt flowers sewn on | Light rose pink | White felt flowers with mustard middles |
| **Fir** | Periwinkle blue, a pointed fir of three stacked layers | Soft lilac | Short sprigs of purple lavender |
| **Sand** | Coral red, a wide, low, flat-topped umbrella shape | Very pale cream sand, clearly paler than maple wood | Smooth, round gray pebbles |

The trees that exist are a spruce-green one, a plum one and a mustard one, each with a scalloped, cloud-shaped top, and a slim oval teal birch. The grounds that exist are
fresh green, blue-green, olive and golden green. No ground may be blue, because the pond is blue.

## Rules

- The repository is public. Put no person's name, no school and nothing about any real child in files, commits or the pull request.
- No words, letters, numbers, logos, watermarks or borders in any picture. No people, animals, nests, ponds, paths or buildings.
- Do not imitate a named artist, studio, book, toy or film.

## Cut-out sheets

Each is 1536 x 1024 on a plain pure white background, with no scenery and no shadow on the background. The things stand in one row, in
the order given, well apart, none touching, nothing cropped, with complete, crisp outlines, no loose fibers and no see-through gaps inside a shape.
Pale things need a slightly darker stitched edge so that they stand out from the white.

- wood/trees-2.png: three trees, left to right: blossom, fir, sand. Each is whole from the foot of the trunk to the top, at the height and on the line of
  the trees in `wood/trees.png`, with a stitched edge, branches sewn on the front, and the same kind of maple trunk.
- wood/clearings-3.png: two empty oval felt mats, left to right: blossom, fir. They have the shape, size, angle and stitched rim of the two in `wood/clearings-2.png`. Three of the land's
  small things sit in the middle of the back rim, joined to the mat, as the mushrooms do there. The rest of the mat is plain and empty.
- wood/clearings-4.png: one more mat, the sand one, alone in the middle of the picture. It is the same shape and **the same size as one of the mats in `wood/clearings-3.png`**, not bigger, with its three pebbles on the back rim.

## Scenes

Each is 1536 x 1024 and fills the whole picture, with no white background. They show the same view as `wood/inside-green.png`: standing in the clearing, looking across it. One row of the land's
trees and a strip of blue sky are in the top quarter. Flat, plain ground in the land's color fills everything below, to the bottom edge, with nothing on it, because the app puts nests and
a pond there. The small things are only at the far edge, by the trees. The app crops the sides, so the trees go all the way across.

- wood/inside-blossom.png: the blossom land.
- wood/inside-fir.png: the fir land.
- wood/inside-sand.png: the sand land.

## Check each picture

Open every picture and look at it before you keep it. Make it again, up to three tries, if it has any lettering, a missing or extra
thing, things touching or cropped on a cut-out sheet, a background that is not plain white there, something in the empty middle, trees or ground that do not match
the same land in your other pictures, or a style that does not match the references. Keep the best try, and say in the pull request what is still wrong with it.

Then shrink the trees and mats, old and new together, to about 100 pixels wide and look again. If two lands could be mixed up at that size, make the new one again.

## Finish

- Save every picture as PNG with the names above, moving them from wherever your image tool puts them.
- Add `docs/art/new-clearings-made.md` with the image model you used and anything you changed from these instructions.
- Pull request title: "Add three new kinds of clearing". Its description starts with how many of the 6 files are made and which are missing. Then it shows each one, so they can be seen on a phone without opening files.
  Embed each as a Markdown image whose address is `https://raw.githubusercontent.com/aubreyarcangel/storywood/art/new-clearings/docs/art/` followed by its path above. List anything that is still wrong.
- Last, reply with the pull request link, how many files are made, and whether to run this again.
