# The wood's pictures

One prompt for an agent that can make pictures and open a pull request. The owner
chose felt and wood on 2026-12-24, and `docs/art/looks/felt/` holds the pictures that set the style.

The wood fits itself to any screen, so it is built from pieces and not from one big picture. Each piece replaces one
drawing in `src/wood/standInArt.tsx`. The creatures are a proposal until the owner approves them.

Once the pictures are in `docs/art/wood/`, `npm run pictures` cuts them into pieces in `src/wood/pictures/`.

```text
Make 18 pictures for the Storywood app, save them in the repository aubreyarcangel/storywood, and open one pull request. Do all of it in one go without asking me questions. If something is unclear, choose sensibly and note it in the pull request.

FIRST, CHECK
Confirm you can generate images here (use $imagegen if you have it) and can push to the repository. If either is not possible, stop and tell me which. Do not draw the pictures with code, SVG or placeholders.

ABOUT THE PROJECT
Storywood is a phonics and reading app for children in kindergarten to second grade, used mostly on an iPad. A child wanders a storybook wood. Each clearing holds a family of spelling patterns. Every pattern has an egg in a nest, and the egg hatches into a creature that grows as the child remembers the pattern. A pond leads to sentences, a treehouse holds stories, and a lantern stands beside the one thing suggested next. Everything is warm, kind and inviting: nothing scary, sad, angry or mean. The app cuts these pictures out and places them on top of each other, so clean edges and one matching style matter most.

LOOK
A photograph of a handmade miniature set. Trees, grass and hills are thick wool felt with visible stitches. Trunks, paths and buildings are smooth, chunky, carved maple wood. Soft daylight from the left. Spruce green, plum, sky blue, mustard and natural maple.
Attach docs/art/looks/felt/a-wood.png and docs/art/looks/felt/b-creature.png as reference images for every picture, and match their style, materials, colors and light. If they are not on your starting branch, read them from the branch art/three-looks and do not add them to your pull request.

RULES
- The repository is public. Put no person's name, no school and nothing about any real child in files, commits or the pull request.
- No words, letters, numbers, logos, watermarks or borders in any picture. No people.
- Do not imitate a named artist, studio, book or film.
- Change nothing in the repository except adding the files listed below.

GIT
- Start from the branch claude/project-thread-1e6nn7. Create a new branch called art/wood-set.
- Open the pull request from art/wood-set into claude/project-thread-1e6nn7. Do not merge it.

EVERY PICTURE is wide landscape, 1536 x 1024.

CUT-OUT SHEETS (1 to 13)
Plain pure white background, no scenery, no shadow on the background. Things in one row, well apart, none touching, nothing cropped, with complete, crisp outlines and no loose fibers. No see-through gaps inside a shape. All seen from the same slightly raised angle. Pale things need a slightly darker stitched edge so that they stand out from the white.
1. trees.png: four different trees of about the same height, whole from the foot of the trunk to the top. A round spruce-green tree, a slim teal birch with a pale trunk, a round plum tree, a mustard-and-orange autumn tree.
2. clearings-1.png: two empty oval grass clearings, like felt mats, each about twice as wide as it is deep, with a stitched rim and nothing on them. One fresh green, one blue-green.
3. clearings-2.png: the same two ovals in shape and size, one olive green with a few small mushrooms on its back rim, one golden green with a few fallen leaves on its back rim. The middles stay empty.
4. nest.png: an empty round nest, a whole cream egg with plum speckles, and a blank chunky maple letter tile with rounded corners, facing straight at us.
5. ponds.png: two copies of the same small oval pond with a smooth pebble rim. The first has only water. The second has one open pink water lily on a leaf.
6. lantern.png: one hanging lantern, lit, with a small ring on top, no post. Alone in the middle of the picture, large.
7. treehouse.png: a round treehouse in a huge old oak, with a ladder and a lit doorway, whole from the roots to the top leaves. Alone in the middle of the picture, large.
Sheets 8 to 13 show one creature each, three times: peeking out of its hatching egg (the cream egg with plum speckles), as a small round baby, and fully grown and proud. The same face, colors and markings all three times. Happy, sitting or standing, facing us, full body. The baby is about two thirds of the grown one's height.
8. creature-cat.png: an orange cat, matching docs/art/looks/felt/c-pieces.png.
9. creature-pig.png: a pink pig.
10. creature-sheep.png: a cream sheep with a plum-gray face.
11. creature-snake.png: a friendly green snake with mustard spots, in a loose coil with its head up.
12. creature-mole.png: a soft gray-plum mole with a pink nose.
13. creature-owl.png: a warm brown owl with normal ear tufts, not leaves.

SCENES (14 to 18)
These fill the whole picture, with no white background. The app crops the edges to fit different screens, so keep anything important in the middle, and keep the lower two thirds open and empty, because the app puts nests and a pond there.
14. inside-green.png: standing in a sunny fresh-green clearing. Flat open grass fills the lower two thirds. A row of round spruce-green trees and a strip of sky at the back.
15. inside-birch.png: the same view, with blue-green grass and slim teal birches with pale trunks.
16. inside-plum.png: the same view, with olive grass, round plum trees and a few mushrooms at the far edge.
17. inside-autumn.png: the same view, with golden-green grass and mustard-and-orange trees.
18. treehouse-inside.png: inside the treehouse, a cozy room of carved maple with a round window and two long, empty, straight shelves across the middle, one above the other, seen straight on. No books.

CHECK EACH PICTURE
Open every picture and look at it before you keep it. Make it again, up to three tries, if it has any lettering, a missing or extra item, things touching or cropped, a background that is not plain white on a cut-out sheet, a creature that changes between its three ages, or a style that does not match the reference pictures. Keep the best try, and say in the pull request what is still wrong with it.

FILES
Save the finished pictures as PNG in docs/art/wood/ with the names above, moving them from wherever your image tool puts them. Also add docs/art/wood/README.md with the image model you used, the final prompt for each picture, and anything you changed from this brief.

PULL REQUEST
Title: Add the wood's pictures
In the description, show all 18 pictures so they can be seen on a phone without opening files. Embed each one as a Markdown image whose address is this, followed by the file's path in the repository:
https://raw.githubusercontent.com/aubreyarcangel/storywood/art/wood-set/
List anything that is still wrong.

When you are done, give me the pull request link and list anything you could not do.
```
