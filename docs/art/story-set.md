# The story pictures

One prompt for an agent that can make pictures and open a pull request. It covers the two approved stories: a picture for
each page, and the pictures the questions use. Run it after the wood's pictures exist, so that the pig and the cat match.

The pieces that only the sentences need are left out until the owner has approved the sentences. They are listed in
`content/pieces.json`, and the pieces made here are reused there.

The pictures are in `docs/art/stories/`. `npm run pictures` cuts them for the app, as `tools/pictures/sheets.ts` lists them.

```text
Make 20 pictures for the Storywood app, save them in the repository aubreyarcangel/storywood, and open one pull request. Do all of it in one go without asking me questions. If something is unclear, choose sensibly and note it in the pull request.

FIRST, CHECK
Confirm you can generate images here (use $imagegen if you have it) and can push to the repository. If either is not possible, stop and tell me which. Do not draw the pictures with code, SVG or placeholders.

ABOUT THE PROJECT
Storywood is a phonics and reading app for children in kindergarten to second grade, used mostly on an iPad. A child first reads a short story with no pictures. Then the pictures appear as a reward, one for each page. After that come questions, answered by tapping a picture of one thing. Everything is warm, kind and funny: nothing scary, sad, angry or mean, and nobody hurt, stuck or left out.

LOOK
A photograph of a handmade miniature set. Animals, trees, grass and hills are thick wool felt with visible stitches. Trunks, furniture and buildings are smooth, chunky, carved maple wood. Soft daylight from the left. Spruce green, plum, sky blue, mustard and natural maple.
Attach docs/art/looks/felt/a-wood.png and docs/art/looks/felt/c-pieces.png as reference images for every picture, and match their style, materials, colors and light. The pig must match the grown pig in docs/art/wood/creature-pig.png and the cat the grown cat in docs/art/wood/creature-cat.png. If those two are not on your starting branch, read them from the branch art/wood-set and do not add them to your pull request. If they do not exist anywhere, make a pink felt pig, and match the cat in c-pieces.png.

RULES
- The repository is public. Put no person's name, no school and nothing about any real child in files, commits or the pull request.
- No words, letters, numbers, speech bubbles, logos, watermarks or borders in any picture. No people.
- Do not imitate a named artist, studio, book or film.
- Change nothing in the repository except adding the files listed below.

GIT
- Start from the branch claude/project-thread-1e6nn7. Create a new branch called art/story-set.
- Open the pull request from art/story-set into claude/project-thread-1e6nn7. Do not merge it.

EVERY PICTURE is wide landscape, 1536 x 1024.

CUT-OUT SHEETS (1 to 4). Make these first.
Plain pure white background, no scenery, no shadow on the background. Things in one row in the order given, well apart, none touching, nothing cropped, with complete, crisp outlines and no loose fibers. All seen from the same slightly raised angle, and all large enough to tell apart at the size of a playing card. Pale things need a slightly darker stitched edge so that they stand out from the white. Animals sit or stand facing us, full body, happy.
1. animals-1.png: a small gray mouse with big round ears, a brown dog with floppy ears, a cream-and-brown cow with small horns, a green frog.
2. animals-2.png: a pink pig, a white hen with a red comb, a red fox with a cream chest, an orange cat.
3. things-1.png: a round frosted cake with a cherry on top, an empty shallow maple dish, a coiled jump rope with two maple handles, a mustard felt sun hat.
4. things-2.png: an open box, a short log, a small fishing net on a handle, a bone, a bed with a plum blanket.

SCENES (5 to 20)
These fill the whole picture, with no white background. Keep the action in the middle, because the edges may be cropped. Attach the sheets above as reference images, so that each animal looks exactly the same on every page: same colors, markings, ears and size next to the others. Show only the animals named. The mouse is small and the cow is the biggest.

The Cake. A sunny maple kitchen, the same room on every page.
5. the-cake-1.png: the pig stands proudly beside a big frosted cake it has just made.
6. the-cake-2.png: the pig sets the cake on the maple dish.
7. the-cake-3.png: the hen has come in and looks up hopefully at the cake on its dish. The pig is glad to see the hen.
8. the-cake-4.png: the fox has come in too, and stands beside the hen, smiling at the cake.
9. the-cake-5.png: the pig, the hen and the fox share the cake, each with a slice, all delighted.

The Loud Cave. A green hillside with one shady tree and a small, round, friendly cave with flowers round its opening, the same place on every page. The cave is bright and cozy, never dark or spooky.
10. the-loud-cave-1.png: the mouse and the dog share cake under the tree and look round, curious, at the sunny cave.
11. the-loud-cave-2.png: the cow basks on the grass in the sun and waves at the dog, who looks surprised and pleased. The mouse watches.
12. the-loud-cave-3.png: the dog calls happily into the cave, delighted by the echo.
13. the-loud-cave-4.png: the cow calls into the cave with a big grin, while the dog and the mouse laugh.
14. the-loud-cave-5.png: the mouse has a bright idea, one paw up, while the dog and the cow stop to think.
15. the-loud-cave-6.png: inside the cozy, sunlit cave, the mouse, the dog and the cow step in, and the frog waves hello.
16. the-loud-cave-7.png: the frog skips over its jump rope in the cave, beaming, while the three friends watch.
17. the-loud-cave-8.png: the frog holds out a rope handle to the mouse, who is eager to join in.
18. the-loud-cave-9.png: the mouse, the dog, the cow and the frog all jump rope together, mid-hop.
19. the-loud-cave-10.png: golden sunset outside the cave. The cow naps contentedly on the grass, mouth open in a happy snore, while the mouse, the dog and the frog giggle.

The treehouse.
20. treehouse-room.png: the same room as docs/art/wood/treehouse-inside.png (use it as the reference, from the branch art/wood-set if it is not on yours), but with no shelves at all: one plain, light maple wall from the window down to the floor, evenly lit, with nothing on it. Keep the window small and near the top. No animals.

CHECK EACH PICTURE
Open every picture and look at it before you keep it. Make it again, up to three tries, if it has any lettering, a missing or extra animal or thing, things touching or cropped on a cut-out sheet, a background that is not plain white there, an animal that does not match its sheet, or anyone who looks sad, scared or cross. Keep the best try, and say in the pull request what is still wrong with it.

FILES
Save the finished pictures as PNG in docs/art/stories/ with the names above, moving them from wherever your image tool puts them. Also add docs/art/stories/README.md with the image model you used, the final prompt for each picture, and anything you changed from this brief.

PULL REQUEST
Title: Add the story pictures
In the description, show all 20 pictures so they can be seen on a phone without opening files, with each story's pages in order. Embed each one as a Markdown image whose address is this, followed by the file's path in the repository:
https://raw.githubusercontent.com/aubreyarcangel/storywood/art/story-set/
List anything that is still wrong.

When you are done, give me the pull request link and list anything you could not do.
```
