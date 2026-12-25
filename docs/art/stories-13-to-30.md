# The story pictures, from lesson 13 on

Instructions for an agent that can make pictures and open a pull request. This file has how to work, and the list for the six stories in lessons 13 to 30:
one cut-out sheet and ten pages for each story, **61 images**. More lists, in the order to make them:

1. The list in this file.
2. `docs/art/stories-31-to-42.md`: 61 images.
3. `docs/art/stories-43-to-54.md`: 61 images.
4. `docs/art/stories-55-to-66.md`: 61 images.
5. `docs/art/stories-67-to-78.md`: 62 images.

Leave The Tiny Music, the last story of list 3, until every other list is done, and make it last.

When one list is finished, or only pages that must wait are left in it, go straight on with the next. Everything here holds for every list. It is written to be run more than once: each run makes what is still missing. The owner has approved the words of every story.

The owner pastes this:

```text
In the repository aubreyarcangel/storywood, fetch the branch claude/project-thread-hkrwsv and read docs/art/stories-13-to-30.md on it. Follow it from start to finish without asking me questions. If some of the pictures already exist from an earlier run, carry on and make the ones that are missing.
```

The rest of this file is for the agent making the pictures.

## First, check

Confirm you can generate images here (use `$imagegen` if you have it) and can push to the repository. If either is not
possible, stop and say which. Do not draw the pictures with code, SVG or placeholders, and do not make them by recoloring or pasting together
the ones that exist.

## About the project

Storywood is a phonics and reading app for children in kindergarten to second grade, used mostly on an iPad. A child first reads a
story with no pictures. Then the pictures appear as a reward, one for each page, so **each picture must plainly show what its page says.**
Everything is warm, kind and funny: nothing scary, sad, angry or mean, and nobody hurt, stuck, lost or left out.

## Git, and how to carry on

- **Before the first commit of every run**, in this repository's folder: `git config user.email aubreyarcangel@users.noreply.github.com`. If `git var GIT_AUTHOR_IDENT` or `git var GIT_COMMITTER_IDENT` then shows another address, unset
  `GIT_AUTHOR_EMAIL` and `GIT_COMMITTER_EMAIL`. Never commit with any other address: GitHub cannot tell whose it is, and then the site does not build.
  Leave commits that are already pushed as they are.
- Work on the branch `art/stories-13-to-30`. If it exists on GitHub, carry on from it. **Start every run from the copy on GitHub, not from one that is already on your machine:** `git fetch origin`, then `git checkout -B art/stories-13-to-30 origin/art/stories-13-to-30`. Never force-push, and never merge an older copy of this branch into it. If not, start it from `claude/project-thread-hkrwsv`.
- Every path below is inside `docs/art/`. First make everything under "Make these again", even though those files exist. After that, an image is finished when its file is there and pushed, so make only what is missing.
- These instructions and lists can change between runs, and lists are added. Always follow the newest copies: `git fetch origin claude/project-thread-hkrwsv`, then `git show FETCH_HEAD:docs/art/stories-13-to-30.md`, and the same for each list.
- **Take reference pictures from the newest `claude/project-thread-hkrwsv`** (`git show FETCH_HEAD:docs/art/<path>`), whatever branch a list names, or from your own branch if you made them. Do not add someone else's to yours. **If the sheet for an animal is in neither place yet, leave out the pages that show it, make the others, and say so at the end.** A later run makes them.
- Commit and push after every image, so that nothing is lost if you are stopped or reach your image limit.
- After the first picture of a run is pushed, open one pull request from `art/stories-13-to-30` into `claude/project-thread-hkrwsv` **as a draft**, or carry on with the one that is open, turned back into a draft. If the last one is merged, open a new one. Do not merge it.
- Its title is `Story pictures: x of y made`. Count both from the files that are pushed: y is every image in every list above, and x is how many of them exist. Correct the title and the description at the end of the run, or as soon as you see that you are near your limit.
- **Mark it ready for review only when every picture in every list is made and nothing under "Make these again" is left.** Until then it stays a draft, even when a run ends, so that nobody takes it as finished.
- Change nothing else in the repository.

## Make these again

Make these again even though their files exist. Attach the picture that exists as a reference, keep everything that is not mentioned, and save the
new one over it. Then list it in `stories-13-to-30-made.md` under "Made again", and leave out what is already listed there.

- stories/the-tallest-stack-7.png: the stack is far taller than the giraffe, so the mouse could never step onto it. Make the stack exactly as tall as in `stories/the-tallest-stack-6.png`, with its top only a little higher than the giraffe's head. The mouse still runs up the giraffe's neck with the grape.
- stories/the-tallest-stack-9.png: the mouse's tail is cream and the grape has a leaf, like a plum. Give the mouse the gray tail it has in `stories/the-tallest-stack-8.png`, and the grape its plain short stem and no leaf.
- stories/the-slow-tractor-6.png: the ponies hold hands with fingers over their mouths. Give their front legs the plain, round hoofs without fingers that they have in `stories/the-slow-tractor-9.png`, and make the wagon no taller than there.
- stories/the-slow-tractor-7.png: the front of the wagon is broken into a second small box around the basket. Make it one long, plain red wagon as in `stories/the-slow-tractor-5.png`, with the basket at the front inside it. The ponies wave plain, round hoofs without fingers.
- stories/the-slow-tractor-10.png: the three puppies have lost their noses. Turn each a little more to the side, with its brown nose showing, as in `stories/the-slow-tractor-5.png`, and put a slice of pie in front of the middle one too.
- stories/the-big-trade-2.png: the hats were traded, so the fox's hat must be the very hat the pig wears in `stories/the-big-trade-1.png`: small, round, flat and white, with no tall top and no band.
- stories/the-big-trade-3.png: the fox wears a tall, pleated hat. Give it the same small, round, flat white hat as in `stories/the-big-trade-1.png`. Some squares on the cake are half red and half blue: make every square plainly red or plainly blue, taking turns, four by four.
- stories/no-knocking-1.png: the gnat has no face, because we see only its back. It has just hung up the sign and turns around to us, so that its whole face shows, with a proud, happy smile. The sign still shows no writing.
- stories/the-big-trade-4.png: a white bump, left over from a second hat, sticks out behind the purple beret. Take it away. The pig wears only the beret.
- stories/the-big-trade-9.png: give the fox the same small, round, flat white hat as in `stories/the-big-trade-1.png`, with no tall, puffy top. The top of the cake is four squares by four, plainly red or light blue, as in `stories/the-big-trade-7.png`.
- stories/the-big-trade-10.png: give the fox the same small, round, flat white hat as in `stories/the-big-trade-1.png`, with no tall, puffy top. The blue on the cake is the light blue of `stories/the-big-trade-7.png`.
- stories/no-knocking-4.png: the otter points with a finger, like a person. Let it hold out a whole, round paw toward the sign, with no finger.
- stories/shadows-on-the-tent-1.png: the duck is seen from behind, so its cream belly must not show. Its back is plain yellow, with a small yellow tail, and its feet point away from us.
- stories/shadows-on-the-tent-2.png: the dog and the duck point with fingers, like people. The dog holds out a whole, round paw, and the duck a whole, plain wing, with no fingers.
- stories/shadows-on-the-tent-10.png: the duck is seen from behind, so its cream belly must not show. Its back is plain yellow, with a small yellow tail.
- stories/the-slow-race-1.png: the sloth points with a finger, like a person. Let it hold out its whole paw, with its three short, soft claws together.
- stories/the-big-elephant-photo-2.png: the koala's right arm is much too long and grows out of its leg. Give it two short, equal arms from its shoulders, one paw at each side of the phone.
- stories/the-big-elephant-photo-8.png: the words say "from his trunk to his tail", but no tail shows. Let the elephant's thin tail with its tuft curl out at its right side, on the real elephant and on the photo elephant. Put the dark gray bump in the bottom right corner of every photo: two have none.
- stories/eight-arms-to-look-4.png: the octopus has nine arms. Give it exactly eight, four on each side. Leave the sleigh red here: its color is changed afterwards.
- stories/eight-arms-to-look-7.png: the octopus has twelve arm ends. Give it exactly eight arms, four on each side, each with one end: the two upper ones meet in a clap, and the other six spread out. Leave the sleigh red here.
- stories/eight-arms-to-look-8.png: the thin tree must be the very tree of `stories/eight-arms-to-look-9.png`, with a thin, light trunk and a few green leaves, not a round plum one. Leave the sleigh red here.
- stories/unpack-robot-8.png: the kangaroo points with a finger, like a person. Let it hold out a whole, round paw toward the basket, with no finger.
- stories/the-slow-race-8.png: the snail has an arm. A snail has none: take it away. It lifts its head and smiles at the sloth.
- stories/the-tiny-music-3.png: the tiger stands on four legs and holds a fifth paw at its ear. Give it four in all: it sits on its back legs, leans on one front paw, and holds the other at its ear.
- stories/the-tiny-music-5.png: the camel stands on four legs and points with a fifth, which has fingers. Give it four legs in all, all on the ground. It points at the bridge with its nose.
- stories/the-tiny-music-9.png: the camel stands on four legs and holds the lid with a fifth. Give it four legs in all, all on the ground. It holds up the lid by its edge in its mouth, with a smile in its eyes.

**Attach the picture that exists, from the newest `claude/project-thread-hkrwsv` if it is there, because some were corrected there, and otherwise from your own branch.** Do the same for the pages of a story that is part made. Bring in that branch first: `git merge FETCH_HEAD`.

## Look

A photograph of a handmade miniature set. Animals, trees, grass and hills are thick wool felt with visible stitches in mustard thread.
Furniture, buildings and vehicles are smooth, chunky, carved maple wood, painted where a color is given. Faces are round, with dark
shiny eyes, pink cheeks and a small stitched smile. Soft daylight from the left, unless a line says otherwise. Spruce green, plum, sky blue, mustard and natural maple.

Attach reference images to every picture, and match their style, materials, colors and light. If your image tool takes only a
few references, join several into one contact sheet, and keep that sheet out of the repository.

- Always: `looks/felt/a-wood.png`. From the second page of a story on, also the first page of that story, for the place.
- Dog or frog: `stories/animals-1.png`. Pig, hen or cat: `stories/animals-2.png`. Bug: `stories/things-3.png`.
- Duck: the grown one, on the right, in `creatures/creature-duck.png`. Sheep: the grown one in `wood/creature-sheep.png`.
- Skunk, bee, snail, goat or crow: the grown one in its sheet in `creatures/`.
- Crab or toad: `pieces/animals-4.png`.
- Elk or pink flag: `stories/friends-1.png`, which you make first.
- Drum: `pieces/things-5.png`. Bell: the gold one in `pieces/colors-7.png`. Red coat: `pieces/things-6.png`. Red boat: `pieces/colors-10.png`. Raft: `places/more-1.png`.
- Bed: `stories/things-2.png`. Truck: `places/ride-1.png`. Gate: `places/flat-3.png`. Kite: `pieces/toys-2.png`. Open box: `stories/things-2.png`.

An animal or thing must look exactly the same in every picture: same colors, markings and size next to the others.

## Rules

- The repository is public. Put no person's name, no school and nothing about any real child in files, commits or the pull request.
- No words, letters, numbers, speech bubbles, music notes, logos, watermarks or borders in any picture. Letters and notes are blank or have only stitched hearts.
- Read `docs/what-storywood-is.md` on `claude/project-thread-hkrwsv` before the first picture. Every picture fits every line of it, the corners and backgrounds too. Do not imitate a named artist, studio, book, toy or film.
- Show only the animals and things a line names. Count them.

## The cut-out sheet

- stories/friends-1.png: 1536 x 1024 on a plain pure white background, no scenery and no shadow on it. Two things in one row, well apart, not touching, nothing cropped, with complete, crisp outlines and no loose fibers. On the left, a big, round, shaggy elk with long, soft, moss-green wool, a cream face and two short, rounded maple antlers, sitting, full body, happy, facing us. On the right, a plain pink triangular flag on a short maple pole.

## The pages

Each is 1536 x 1024 and fills the whole picture, with no white background. Keep the action in the middle, because the edges may be cropped.

The Band on the Hill. A sunny green meadow. The hill is the elk, curled up and quite still under its own moss-green wool: until page 8 it is a smooth, round, fluffy green mound with no face, legs or antlers showing.
- stories/the-band-on-the-hill-1.png: the frog sits on top of the round, fluffy green hill and plays the red drum.
- stories/the-band-on-the-hill-2.png: the crab comes up the hill with both claws up, snapping them, while the frog drums.
- stories/the-band-on-the-hill-3.png: the duck joins the frog and the crab on the hill and rings the gold bell.
- stories/the-band-on-the-hill-4.png: on top of the hill the frog drums, the crab snaps and the duck rings, all three merry.
- stories/the-band-on-the-hill-5.png: the whole hill bounces off the meadow a little, and the three on top pop up into the air, surprised and delighted.
- stories/the-band-on-the-hill-6.png: the frog and the crab sit very still with wide, curious eyes as the hill bounces. The duck looks down at it.
- stories/the-band-on-the-hill-7.png: close by, the duck pats the hill with a wing, and its long, soft wool shows plainly. The frog and the crab watch.
- stories/the-band-on-the-hill-8.png: the hill has stood up. It is the big green elk, smiling, with the frog, the crab and the duck riding on its broad back, delighted.
- stories/the-band-on-the-hill-9.png: the elk grins and stamps one front foot, with small puffs of felt dust. The frog, the crab and the duck stand on the grass and laugh.
- stories/the-band-on-the-hill-10.png: all four play side by side on the meadow: the elk stamps, the frog drums, the crab snaps and the duck rings.

The Pink Thing. A calm, sky-blue pond with a low grassy bank in a sunny meadow. The pink thing is the pig's own reflection. Until page 9 the water has ripples, so that the shapes in it are soft and blurry.
- stories/the-pink-thing-1.png: the pig trots down through the grass to the pond.
- stories/the-pink-thing-2.png: the pig sits on the bank, thinking, and looks down at a blurry pink shape in the water just below it.
- stories/the-pink-thing-3.png: closer: the pig, chin on one trotter, studies the blurry pink shape in the rippling water. No fish.
- stories/the-pink-thing-4.png: the blurry pink shape in the water now plainly has two dark, shiny eyes. The pig leans over it, amazed and pleased.
- stories/the-pink-thing-5.png: the pig winks one eye, and the pink shape below winks the matching eye.
- stories/the-pink-thing-6.png: the pig runs through the meadow, waving, to the skunk. No pond.
- stories/the-pink-thing-7.png: the pig and the skunk sit side by side on the bank and look down at a blurry pink shape and a blurry black shape, each just below its owner.
- stories/the-pink-thing-8.png: the skunk winks one eye, and the black shape below winks the matching eye. The pig watches, beaming.
- stories/the-pink-thing-9.png: the water is as still as a mirror. The pig and the skunk laugh as they see themselves, clear and complete, upside down in it.
- stories/the-pink-thing-10.png: the duck sits on the bank beside the pig and the skunk, and all three see themselves clearly in the still pond.

A Box for Hen. A sunny yard with green grass and a maple fence. The boxes are plain light brown felt, all alike except in size. There are six in all, from one as tall as the hen to one as small as an egg cup.
- stories/a-box-for-hen-1.png: the truck, with nobody in it, has stopped in the yard with one very big shut box on its back. The hen flaps with joy.
- stories/a-box-for-hen-2.png: the very big shut box stands on the grass. The hen, the cat and the dog look at it, curious and excited.
- stories/a-box-for-hen-3.png: the hen peers into the open very big box, and a second, shut box shows inside it.
- stories/a-box-for-hen-4.png: the hen, the cat and the dog each lift a smaller box out of a bigger one, laughing.
- stories/a-box-for-hen-5.png: exactly six boxes stand in a row on the grass, from the biggest to the tiniest. The hen, the cat and the dog stand behind them.
- stories/a-box-for-hen-6.png: the hen, touched and happy, holds up a cream note covered in stitched red hearts from the tiny box in front of it.
- stories/a-box-for-hen-7.png: the hen, the cat and the dog stack the boxes into a wall taller than they are.
- stories/a-box-for-hen-8.png: the boxes are now a pretend ship on the grass, with bright flags, gold bells and a big bag of snacks on board. The hen stands proudly in front.
- stories/a-box-for-hen-9.png: the hen, the cat and the dog ride in their box ship on the grass, one looking out ahead with a wing or paw above its eyes.
- stories/a-box-for-hen-10.png: large and close: the tiny red bug wears the tiniest box on its head as a hat, very proud. The hen, the cat and the dog smile behind it.

Three Sheep. A cozy meadow at sunset on the first pages and under a warm, starry blue night later, never dark. The gate stands by itself in the grass. The three sheep are all alike.
- stories/three-sheep-1.png: in a little bed that stands in the meadow, the bee sits up, wide awake and cheerful, as the sun goes down behind the hills.
- stories/three-sheep-2.png: the bee flies up to exactly three sheep, who sit in the grass next to the gate.
- stories/three-sheep-3.png: the three sheep smile at the bee, and one points a hoof at the gate.
- stories/three-sheep-4.png: one sheep is in the air over the gate, one has landed on the far side and one waits its turn. The bee counts, pointing.
- stories/three-sheep-5.png: another sheep is in the air over the gate, going the other way, with the other two on either side. The bee claps.
- stories/three-sheep-6.png: all three sheep leap in a row over the gate, and the bee bounces high beside them, laughing.
- stories/three-sheep-7.png: the three sheep sit side by side in deep green grass, watching. The bee stands in front of the gate, ready to go.
- stories/three-sheep-8.png: the bee leaps high over the gate, beaming. No sheep.
- stories/three-sheep-9.png: the bee finds the three sheep fast asleep in the grass, leaning on each other and smiling, and smiles down at them, amused.
- stories/three-sheep-10.png: under the stars, the bee sleeps snuggled up in the wool of the three sleeping sheep. All smile.

Snail Mail. A sunny path, a small blue lake and a hill road to the goat's little maple house, which has a green door. The letter is a cream envelope with a stitched red heart.
- stories/snail-mail-1.png: the snail sets off along the path, happy, with the letter strapped on top of its shell.
- stories/snail-mail-2.png: at the edge of the lake, the snail and its letter get into the red boat, where the toad welcomes them. The boat has a bare pole and no sail.
- stories/snail-mail-3.png: the toad hangs the big red coat on the pole of the boat, its arms spread wide, as a sail. The snail admires it.
- stories/snail-mail-4.png: the coat is full of wind, and the boat speeds across the lake with a little spray. The toad and the snail beam.
- stories/snail-mail-5.png: by the shore, the crow flies down from a big oak tree and points the way with a wing. The toad and the snail look up at it.
- stories/snail-mail-6.png: the crow, the toad and the snail go up the hill road side by side, very slowly, all relaxed and smiling. The letter is on the snail's shell.
- stories/snail-mail-7.png: at the green door, the snail proudly holds out the letter to the delighted goat. The crow and the toad stand behind the snail.
- stories/snail-mail-8.png: the goat, its eyes round with surprise, peeks into the open envelope. The snail grins.
- stories/snail-mail-9.png: large and close: the goat holds the open letter, which has only a small stitched picture of the snail on it, and smiles at the snail beside it.
- stories/snail-mail-10.png: the goat, the snail, the toad and the crow play with a red ball on the grass in front of the house.

Pig and the Wind. A round green hill with a sunny farmyard at its foot, the same on every page. The kite is the one in `pieces/toys-2.png`, but with no tail until page 8. The wind shows only in what it moves.
- stories/pig-and-the-wind-1.png: on top of the hill, the pig holds its kite, which hangs down. The grass is still. The pig looks up at the sky, hopeful.
- stories/pig-and-the-wind-2.png: the pig trots cheerfully down the hill, with the kite under one arm, toward the hen, the goat and the duck, small in the farmyard.
- stories/pig-and-the-wind-3.png: under a plum tree the pig holds a basket of purple plums, and the hen hands it a strip of red cloth.
- stories/pig-and-the-wind-4.png: the pig and the goat paint the wooden gate bright green. The pig is covered in splashes of green paint, and both laugh.
- stories/pig-and-the-wind-5.png: beside the finished green gate, the goat hands the paint-splashed pig a strip of green cloth.
- stories/pig-and-the-wind-6.png: the pig and the duck carry the log raft between them, and the duck holds out the pink flag to the pig. The pig is clean again.
- stories/pig-and-the-wind-7.png: the pig, the hen, the goat and the duck rest on top of the hill. One leaf flies up off the pig's head, and all look at it, excited.
- stories/pig-and-the-wind-8.png: the kite soars up into the sky on its string, held by the pig. The hen, the goat and the duck cheer.
- stories/pig-and-the-wind-9.png: large in the sky: the kite with one long tail, on which are a red strip, a green strip and the pink flag, in that order. The four friends are small on the hill below.
- stories/pig-and-the-wind-10.png: the pig, the hen, the goat and the duck hug on top of the hill, with the kite and its long tail flying above them.

## Check each picture

Open every image and look at it before you keep it. Follow every hand, paw and foot back to its body, and count each animal's. An animal on four legs that holds something with one leg has three left to stand on. A hoof never has fingers: an animal with hoofs points with its whole front leg. Make it again, up to three tries, if it has any lettering, a missing or
extra animal or thing, a wrong count of anything a line counts, an extra or missing arm, leg, wing or tail, things touching or cropped on the cut-out sheet, a background that is not plain white there,
an animal that does not match its sheet, or anyone who looks sad, scared or cross. Keep the best try, and say in the pull
request what is still wrong with it.

## Finish

- Save every image as PNG with the names above, moving them from wherever your image tool puts them.
- Add `docs/art/stories-13-to-30-made.md` with the image model you used and anything you changed from these instructions.
- Check the pull request's title and whether it is still a draft, as "Git, and how to carry on" says. Its description starts with how many images of each list are made and which are missing. Then it shows them in story order, each as a plain link to its file, `https://github.com/aubreyarcangel/storywood/blob/art/stories-13-to-30/docs/art/` followed by its path above. Do not use raw.githubusercontent.com addresses: they stop working in a private repository. List anything that is still wrong.
- Last, reply with the pull request link, how many images are made, and whether to run this again.
