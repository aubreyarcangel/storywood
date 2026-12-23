# Three looks for the wood

One prompt for an agent that can make pictures and open a pull request, such as GPT-6.3 Astra in Codex. It holds
everything the agent needs. The pictures arrive in `docs/art/looks/`.

```text
Make 9 pictures for the Storywood app, save them in the repository aubreyarcangel/storywood, and open one pull request. Do all of it in one go without asking me questions. If something is unclear, choose sensibly and note it in the pull request.

FIRST, CHECK
Confirm you can generate images here (use $imagegen if you have it) and can push to the repository. If either is not possible, stop and tell me which. Do not draw the pictures with code, SVG or placeholders.

ABOUT THE PROJECT
Storywood is a phonics and reading app for children in kindergarten to second grade, used mostly on an iPad. A child wanders a storybook wood. Each clearing in the wood holds a family of spelling patterns. Every pattern has an egg in a nest, and the egg hatches into a creature that grows as the child remembers the pattern. A pond in each clearing leads to sentences. A treehouse holds stories. A glowing lantern stands beside the one thing suggested next. Everything is warm, kind and inviting: nothing scary, sad, angry or mean.

No look has been chosen yet. You are making three looks so the owner can pick one. The app will later need over 100 matching pictures, many of them cut out and placed on top of each other, so each look must stay consistent and have clean edges.

RULES
- The repository is public. Put no person's name, no school and nothing about any real child in files, commits or the pull request.
- No words, letters, numbers, logos, watermarks or borders in any picture. No people.
- Do not imitate a named artist, studio, book or film.
- Change nothing in the repository except adding the files listed below.

GIT
- Start from the branch claude/project-thread-1e6nn7. Create a new branch called art/three-looks.
- Open the pull request from art/three-looks into claude/project-thread-1e6nn7. Do not merge it.

THE THREE LOOKS
Look 1, "watercolor": a storybook watercolor with fine colored-pencil detail on softly textured paper. Early dusk: deep teal sky, blue-green trees, moss and fern greens, small pools of warm amber light. Cozy and safe, never spooky.
Look 2, "cut-paper": a collage of hand-painted, hand-cut paper. Big simple shapes with slightly wobbly scissor edges, visible brush streaks inside each piece, thin real shadows where one layer sits on another. Bright morning: clear yellow sky, trees in tomato red, leaf green, cobalt blue and hot pink. Bold and joyful, few small details.
Look 3, "felt": a photograph of a handmade miniature set. Trees, grass and hills are thick wool felt with visible stitches. Trunks, the path and the treehouse are smooth, chunky, carved maple wood. Soft daylight from the left, gentle shadows. Spruce green, plum, sky blue, mustard and natural maple. It should look like toys a child could pick up.

THREE PICTURES FOR EACH LOOK
Make picture A first. Then use A as the reference image for B and C, so the style, materials, colors and creature match exactly. Do not let one look influence another.

Picture A, the wood. Wide landscape, 3:2, at least 1536 x 1024. A friendly wood seen from slightly above, like looking into a dollhouse. One pale path winds from the lower left to the upper right. Along it are three round, open, grassy clearings, well apart. In the first, a speckled egg sits in a nest on a tree stump. In the second is a small, still pond. The third is ringed with big mushrooms. At the end of the path, a round treehouse with a ladder and a lit doorway sits in a huge old oak. A lantern hangs from a wooden post beside the middle clearing and is the brightest thing in the picture. On the path near the front sits one small, round, owl-like creature with leaf-shaped ears, looking happy. Keep the clearings simple and uncluttered, because buttons will sit there. Keep everything important away from the edges.

Picture B, the creature growing up. Wide landscape, 3:2, on a plain pure white background with no scenery. The same owl-like creature three times in a row, well apart: hatching out of its speckled egg, as a fluffy baby, and fully grown. Happy in all three. Full bodies, nothing cropped, no shadow on the background.

Picture C, pieces to cut out. Wide landscape, 3:2, on a plain pure white background with no scenery. Four separate things in a row, well apart, none touching: an orange cat sitting and facing us, a small flat striped mat, an empty shallow dish, and a blue fish. All seen from the same slightly raised angle, with the same light, and at sizes that would look right if the cat sat on the mat. Clear, complete outlines, nothing cropped, no shadow on the background.

CHECK EACH PICTURE
Open every picture and look at it before you keep it. Make it again, up to three tries, if it has any lettering, a missing or extra item, something cropped, a background that is not plain white in B or C, or a creature that does not match picture A. Keep the best try, and say in the pull request what is still wrong with it.

FILES
Save the finished pictures as PNG, moving them from wherever your image tool puts them:
docs/art/looks/watercolor/a-wood.png
docs/art/looks/watercolor/b-creature.png
docs/art/looks/watercolor/c-pieces.png
docs/art/looks/cut-paper/a-wood.png
docs/art/looks/cut-paper/b-creature.png
docs/art/looks/cut-paper/c-pieces.png
docs/art/looks/felt/a-wood.png
docs/art/looks/felt/b-creature.png
docs/art/looks/felt/c-pieces.png
Also add docs/art/looks/README.md with the image model you used, the final prompt for each picture, and anything you changed from this brief, so that matching pictures can be made later.

PULL REQUEST
Title: Add three looks for the wood
In the description, show all 9 pictures so they can be seen on a phone without opening files, grouped by look, with picture A first. Use full image links to the art/three-looks branch, like this:
![Watercolor wood](https://raw.githubusercontent.com/aubreyarcangel/storywood/art/three-looks/docs/art/looks/watercolor/a-wood.png)
Under each look, write one or two plain sentences on how well the style held across its three pictures. Do not pick a winner.

When you are done, give me the pull request link and list anything you could not do.
```

## How to judge them

1. Would a child want to go in?
2. Can you find the lantern, the egg and the treehouse in a second, from arm's length?
3. In picture B, is it plainly the same creature in the same style as in picture A?
4. Do the pieces in picture C still look right when they are cut out and the cat is put on the mat?
