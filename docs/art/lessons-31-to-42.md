# The pictures for lessons 31 to 42

Instructions for an agent that can make pictures and open a pull request: 12 new creatures, the pieces for the sentences, and the
sentence cards. It is **49 images**. Most hold several pictures, and the app's own tool cuts them apart, so
the layout of each image matters as much as what is in it. It is written to be run more than once: each run makes what is still missing.
The owner has approved the words and sentences.

**There are only animals now, and no people** (`docs/what-storywood-is.md`). Anything below that asks for a person is history, so do not make it. No royalty either.

The owner pastes this:

```text
In the repository aubreyarcangel/storywood, fetch the branch claude/project-thread-ahq3zn and read docs/art/lessons-31-to-42.md on it. Follow it from start to finish without asking me questions. If some of the pictures already exist from an earlier run, carry on and make the ones that are missing.
```

The rest of this file is for the agent making the pictures.

## First, check

Confirm you can generate images here (use `$imagegen` if you have it) and can push to the repository. If either is not
possible, stop and say which. Do not draw the pictures with code, SVG or placeholders, and do not make them by recoloring or pasting together
the ones that exist.

## About the project

Storywood is a phonics and reading app for children in kindergarten to second grade, used mostly on an iPad. A child reads a
sentence first, and then picks its picture out of four small cards. Three of the four are wrong by one word, such as the frog instead of the dog, so **each
card must show its who, its what and its doing plainly.** Everything is warm, kind and funny: nothing scary, sad, angry or mean, and nobody hurt,
stuck, lost or left out.

## Git, and how to carry on

- **The pictures for lessons 13 to 30 come first**, because these use them as references. Run `git fetch origin art/lessons-13-to-30`, or `git fetch origin claude/project-thread-cbicab` if that branch is gone because its pictures were merged. If a file named in Part 1 or Part 2 of `docs/art/lessons-13-to-30.md` is missing there, stop and say that those have to be finished first. Its sentence cards may still be missing.
- Take those reference pictures from that branch (right after fetching it, `git show FETCH_HEAD:docs/art/pieces/animals-4.png > /tmp/animals-4.png`), and keep them out of your commits.
- Work on the branch `art/lessons-31-to-42`. If it exists on GitHub, carry on from it. If not, start it from `claude/project-thread-ahq3zn`.
- Every path below is inside `docs/art/`. First make everything under "Make these again", even though those files exist. After that, an image is finished when its file is there and pushed, so make only what is missing.
- These instructions can change between runs. Always follow the newest copy: `git fetch origin claude/project-thread-ahq3zn`, then `git show FETCH_HEAD:docs/art/lessons-31-to-42.md`.
- **Work in the order of this file.** The cards come last because they need the creatures and pieces as references, and their lessons are in order, so that the first lessons can be finished even if you are stopped.
- Commit and push after every image, so that nothing is lost if you are stopped or reach your image limit.
- At the end of the first run, finished or not, open one pull request from `art/lessons-31-to-42` into `claude/project-thread-ahq3zn`. On later runs, update it. Do not merge it.
- Change nothing else in the repository.

## Make these again

Nothing yet. When something is listed here, make it again even though its file exists, then list it in `lessons-31-to-42-made.md` under "Made again", and leave out what is already listed there.

## Look

A photograph of a handmade miniature set. Animals, people, trees, grass and hills are thick wool felt with visible stitches in mustard thread.
Furniture, buildings and vehicles are smooth, chunky, carved maple wood, painted where a color is given. Faces are round, with dark
shiny eyes, pink cheeks and a small stitched smile. Soft daylight from the left. Spruce green, plum, sky blue, mustard and natural maple.

Attach reference images to every picture, and match their style, materials, colors and light. If your image tool takes only a
few references, join several into one contact sheet, and keep that sheet out of the repository.

- Always: `looks/felt/a-wood.png`.
- Mouse, dog, cow or frog: `stories/animals-1.png`. Pig, hen or cat: `stories/animals-2.png`. Bat: `pieces/animals-3.png`. Man, kid or clown: `pieces/people.png`.
- Owl: the grown one in `wood/creature-owl.png`. Duck or chick: the grown one, on the right, in its sheet in `creatures/`. Bug: `stories/things-3.png`.
- Goat, crow, seal or bee: the grown one in its sheet in `creatures/`, from lessons 13 to 30. Crab or cub: `pieces/animals-4.png`. The woman: `pieces/people-2.png`. Toad: `pieces/animals-4.png`.
- Shark, stork, donkey, starfish or moose: the grown one in its sheet here, once you have made it.
- Horse, bird, goose, turkey, snowman, girl or cook: `pieces/animals-5.png` and `pieces/people-3.png`, once you have made them.
- Cake: `stories/things-1.png`. Tub: `places/open-1.png`. Bike and kite: `pieces/toys-2.png`. Coat: `pieces/things-6.png`. Boat: `pieces/colors-10.png`. Tree and train: `places/more-3.png`. Tent: `places/more-1.png`. Shop counter, for a store: `places/homes-2.png`. Shed: `stories/things-3.png`. Socks: `pieces/clothes.png`. Rocks: `places/flat-1.png`.
- Anything else that is on one of your own sheets: that sheet.

An animal, person or thing must look exactly the same in every picture: same colors, markings and size next to the others.

## Rules

- The repository is public. Put no person's name, no school and nothing about any real child in files, commits or the pull request.
- No words, letters, numbers, speech bubbles, music notes, logos, watermarks or borders in any picture.
- People are simple felt dolls and look like no real person. Do not imitate a named artist, studio, book, toy or film.
- Show only the animals, people and things a line names.

## Part 1: creatures (12 images)

One cut-out sheet for each, 1536 x 1024, on a plain pure white background with no scenery and no shadow on it. Every sheet shows the
same creature three times in one row, left to right, exactly as `wood/creature-cat.png` does (attach it): hatching from the lower half of a cream egg with
plum spots, then as a baby at about two thirds of the grown height, then grown. All are happy and face us, and stand on the same line. They are well
apart, none touching, nothing cropped, with complete, crisp outlines and no loose fibers. Pale creatures need a slightly darker stitched edge so that they stand out from the white.

- creatures/creature-springbok.png: a slim cinnamon-tan springbok with a white face and belly, one dark brown stripe along its side and two short, blunt curved horns.
- creatures/creature-nightingale.png: a small, plain, warm brown songbird with a cream chest, a rusty tail and an open, singing beak, plainly different from the starling.
- creatures/creature-butterfly.png: a plump butterfly with a round smiling face, big rounded sky-blue wings with mustard spots and a plum edge, and two curly feelers.
- creatures/creature-goldfish.png: a round golden-orange goldfish with big flowing fins and a smile. It stands on its lower fins, with no bowl and no water.
- creatures/creature-shark.png: a small, chubby, friendly blue-gray shark with a cream belly, standing upright on its tail, with two short arm-like fins and a closed, stitched smile. No teeth.
- creatures/creature-stork.png: a tall white stork with black wing tips, a long orange beak and long orange legs. Give it a gray stitched edge.
- creatures/creature-boar.png: a round, dark brown, bristly boar with a pink snout and two tiny, blunt cream tusks, plainly different from the pink pig. Its babies have cream stripes.
- creatures/creature-turtle.png: a green turtle with a round, patched mustard and spruce shell, standing on its back legs.
- creatures/creature-donkey.png: a soft gray donkey with long ears, a cream muzzle and a short dark mane, plainly grayer and smaller than the mule in `creatures/creature-mule.png`.
- creatures/creature-starfish.png: a plump coral-orange starfish with five rounded arms, a smiling face in the middle and small cream dots. It stands on its two lower arms.
- creatures/creature-moose.png: a big, chocolate-brown moose with wide, rounded, pale maple antlers and a droopy nose, plainly different from the tan doe.
- creatures/creature-woodpecker.png: a black and white woodpecker with a bright red crest and a straight gray beak.

## Part 2: pieces (11 images)

Cut-out sheets, 1536 x 1024, on a plain pure white background with no scenery and no shadow on it. **The things stand in two rows**, in the order
given: the upper row from left to right, then the lower row. The app's tool cuts first between the rows and then between the things, so:

- leave a clear, straight band of white, at least 60 pixels tall, right across the sheet between the two rows,
- leave at least 40 pixels of white between neighbors in a row, and at the edges of the sheet,
- make each thing as large as that allows, with nothing cropped or touching.

Every outline is complete and crisp, with no loose fibers. Anything white or pale is a warm off-white with a gray or mustard stitched edge all round, so that it stands out from the background.

### Animals, people and things: four in each row

Animals and people sit or stand facing us, full body, happy, with their hands or paws free, unless the line says otherwise. Where a line says "exactly that" thing in another color, only the color differs.

- pieces/animals-5.png: upper row: a chestnut-brown horse with a cream blaze and a dark brown mane, taller than the gray donkey; a round sky-blue bird with a mustard chest and a tiny beak, plainly different from the crow, the duck and the chick; a white goose with a long neck, an orange beak and orange feet, plainly bigger and longer-necked than the duck; a round, friendly dark gray fly with a smile, big plum eyes and two pale blue wings, plainly different from the striped bee. Lower row: a plump brown turkey with a big fan of rust, mustard and cream tail feathers and a small red wattle; the grown donkey from `creatures/creature-donkey.png` seen from the side, standing on all four legs, its back broad and level; a snowman of two white balls with a carrot nose, black button eyes, a stitched smile and two stick arms; no hat and no scarf; a chunky golden five-pointed star with a flat front and no face.
- pieces/people-3.png: upper row: a girl with long straight black hair, a yellow dress and plum boots, plainly different from the two other kids; a cook in a tall white hat and a white apron over a red shirt, with a ginger mustache; a wide jar in solid pale blue, with a big OPEN top seen from slightly above and nothing in it. Lower row: a bright yellow hooded raincoat; a blue short-sleeved shirt with mustard buttons; a small shut plum purse with a gold clasp and a short handle; a low, wide green fern in no pot, its fronds sewn into one solid shape with a broad top.
- pieces/things-7.png: upper row: a big maple fork with four thick prongs; a big maple spoon; a broom with a maple handle and a wide mustard brush, plainly different from the rake in `pieces/tools-2.png`; a chunky gold key with a round head whose hole is filled in with plum felt. Lower row: one boat oar in maple with a wide blue blade, standing upright; a gold horn to blow into, one curl and a wide bell, plainly an instrument; a brown football, pointed at both ends, with cream laces; a neat stack of three short cut logs, their pale cut ends facing us.
- pieces/food-3.png: upper row: one ear of yellow corn with its green leaves pulled down; one round red and cream striped candy in a twisted wrapper; a small, squat glass jar with no lid, no label and no writing, full to the brim with dark purple grape jelly, plainly purple and not the red jam in `pieces/food.png`; one cupcake with a tall pink swirl and a red cherry. Lower row: a stack of two golden pancakes with a square of butter; a red and cream striped tub piled high with popcorn; a ball of plum yarn with one loose end; a fluffy, cloud-shaped heap of cream wool with a loose tuft, plainly not a ball.
- pieces/colors-11.png: upper row: a piece of thick string tied in a loose, floppy bow, green; exactly that string in gray; a round light bulb, softly glowing, in a square maple base with a flat top edge, red; exactly that light in green. Lower row: exactly that light in gray; the kite from `pieces/toys-2.png` in the same shape, all red; that kite all green; the ring from `pieces/toys-2.png` in the same shape, its band and its stone all green.
- pieces/colors-12.png: three in each row. Upper row: the bike from `pieces/toys-2.png` in the same shape, all black; the red ball from `pieces/colors-9.png` in gold; the drum from `pieces/things-5.png` in the same shape, all gold. Lower row: the cup from `places/open-2.png` in gold; the green leaf from `pieces/colors-10.png` in gold; the ham from `pieces/food.png` in the same shape, its meat all green, a silly one.
- pieces/colors-13.png: upper row: a small round car seen from the side, red, with one very big OPEN window and no glass, and a long FLAT roof; exactly that car in gray; a low, flat pull cart seen from the side, red, with four maple wheels, a wide FLAT top with no sides, and a handle at one end; a long knitted scarf with fringes, looped once, red. Lower row: a wide, thick plank, red, lying flat, seen from slightly above, with a FLAT top; exactly that board in green; a knee-length pleated skirt with a waistband, red, plainly not a dress; exactly that skirt in green.
- pieces/colors-14.png: upper row: one tall rubber boot, red; exactly that boot in green; a thick shut book standing upright, seen from the front and a little from the side, with cream pages and nothing on its cover, green; exactly that book in gray. Lower row: a shut backpack with two straps and one front pocket, red; exactly that backpack in green; the stack of pancakes from `pieces/food-3.png` in red; a fat cream crescent moon lying on its back like a cradle, points up, with a wide, smooth dip in the middle; no face.

The app also puts an animal in the car window and on its roof, on the cart, the board, the fern, the light, the donkey's back and in the dip of the moon, and small things in the jar. So keep those tops clear.

### Places: three in each row

The app puts an animal in, or on, each of these. So where the list says OPEN, make the opening big, facing us, plainly dark or empty inside, with a clear front rim that is one smooth line. Where it says FLAT, make the top wide, flat and clear, seen from slightly above. Nothing and nobody in or on them.

- places/more-5.png: upper row: a stream of blue water, wide and curving between two low green banks, seen from slightly above, with a smooth front bank; a straight piece of gray street with a cream curb and a row of three tiny maple houses along the back, the street in front wide and FLAT; a thick mustard string pulled tight and level between two short maple posts. Lower row: a wide, soft-edged patch of bright blue sky with small white clouds only around its lower edge, the middle plain blue and empty; a red barn seen from the front with a very wide OPEN doorway, pale golden straw inside instead of dark, so that a brown horse shows up in it, and a low, broad, FLAT-topped roof; a low toy fort of maple blocks with a wide OPEN gateway and a FLAT top.
- places/more-6.png: upper row: the front porch of a maple house: a wide FLAT deck in front, one step, two posts and a small roof high above it, with plenty of room between; a square maple sandbox, seen from slightly above, full of golden sand, with a low, straight front board; just the top of a house: a wide plum roof with a FLAT ridge and a short chimney at one end. Lower row: a round swimming pool of bright blue water with a pale stone rim and a small ladder at the back, seen from slightly above; a round maple stool with three legs and a wide FLAT seat, no back; the green book from `pieces/colors-14.png` lying shut and FLAT, seen from slightly above.
- places/more-7.png: this one is a single row of two: the purse from `pieces/people-3.png`, larger and OPEN wide at the top; the red backpack from `pieces/colors-14.png`, OPEN wide at the top, its flap behind.

## Part 3: sentence cards (26 images)

Each image is a set of cards for one sentence, in a grid. The app cuts it into single cards. **The grid must be exact:**

- A set of four is 1024 x 1024 or larger, square, two cards across and two down.
- Between the cards runs a straight, plain, pure white gap about 24 pixels wide, all the way across and all the way down. All cards are square and the same size. No frame, no rounded corners and nothing crossing a gap.
- The numbers below give the order: along the top row from left to right, then along the bottom row. Never write a number in the picture.

In every set:

- Make the who and the what very large and plain, on a simple meadow of green felt with a pale blue felt sky and almost nothing else, unless the line says otherwise.
- Keep the same view, place, size and light in all the cards of a set. Only what the line says may differ, and that difference must be easy to see at the size of a thumb.
- Everyone is happy. Sleepers smile with their eyes shut. Singers have wide open mouths and stand tall.

"The child" is always the kid in dungarees.

"The dog can splash in the stream."
- cards/start3-9.png, a set of four:
  1. the dog jumps and splashes, laughing, in a shallow blue stream between green banks, drops flying.
  2. the same with the frog instead of the dog.
  3. the dog naps on its back on a round swim ring in the calm stream, eyes shut and smiling; no splashes.
  4. the dog jumps and splashes, laughing, in a big puddle of brown mud; no stream.

"The cub can scrub the pig in the tub."
- cards/start3-10.png, a set of four:
  1. the cub scrubs the giggling pig's back with a big brush. The pig sits in a tin wash tub full of white bubbles.
  2. the same with the cow instead of the cub.
  3. the cub hugs the pig in the same tub with both arms; no brush.
  4. the first again with the dog instead of the pig.

"The owl can play in the night."
- cards/igh-9.png, a set of four:
  1. the owl, wide awake, tosses a red ball up under a deep blue night sky with a cream moon and stars, cozy and friendly.
  2. the same with the cow instead of the owl.
  3. the owl naps on a cushion under the same night sky, eyes shut and smiling; no ball.
  4. the owl tosses the red ball in daylight, in big blue raindrops of felt; no moon and no stars.

"She can ride the bike at night with a light."
- cards/igh-10.png, a set of four:
  1. the woman rides a red bike under a deep blue night sky with stars and holds up a round glowing yellow light.
  2. the same with the man instead of the woman.
  3. the woman sits in a red boat on calm water under the same sky and holds up the same light; no bike.
  4. the first again with a bright kite on a string instead of the light.

"The duck can fly by the tree."
- cards/y_eye-9.png, a set of four:
  1. the duck flies happily through the air, wings spread wide, beside a round green tree.
  2. the same with the red bug, large, instead of the duck.
  3. the duck sleeps on the grass beside the tree, eyes shut and smiling.
  4. the duck flies beside a red steam train standing still; no tree.

"The cow can dry my coat."
- cards/y_eye-10.png, a set of four:
  1. the cow rubs a wet red coat, which hangs on a line with drops falling from it, with a big yellow towel.
  2. the same with the crow, large, instead of the cow.
  3. the cow folds the red coat neatly on a maple table; no line, no towel and no drops.
  4. the cow rubs a small wet red boat on the grass with the yellow towel; no coat.

"The child can hold the chick."
- cards/old-9.png, a set of four:
  1. the child stands and gently holds the yellow chick in both arms, against their chest.
  2. the same with the clown instead of the child.
  3. the child kneels and holds out a handful of seeds to the chick, which stands on the grass and eats.
  4. the first again with the grown duck instead of the chick.

"The child can find the cat behind the tree."
- cards/old-10.png, a set of four:
  1. a happy game of hide and seek: the child points, laughing, at the cat, who peeks out from behind a tree trunk and laughs too.
  2. the same with the chick, large, instead of the child.
  3. the child points, laughing, at a red coat that sticks out from behind the same tree; no cat.
  4. the first again with a mustard tent instead of the tree.

"The dog can bark at the star."
- cards/ar-9.png, a set of four:
  1. the dog, mouth wide open, barks merrily up at one big golden star in a dusk-blue sky.
  2. the same with the seal instead of the dog.
  3. the dog, mouth shut in a big grin and one eye closed, winks up at the star.
  4. the dog, mouth wide open, barks merrily at a small red car that stands parked with nobody in it; no star.

"The pig and the goat park the car at the farm."
- cards/ar-10.png, a set of four:
  1. the pig and the goat sit side by side in a small red open-topped car, parked beside a red barn and a fence.
  2. the same with the dog instead of the pig.
  3. the first again with the crow, large, instead of the goat.
  4. the pig and the goat stand beside a flat red pull cart and hold its handle, at the same barn; no car.

"The horse and the stork eat corn."
- cards/or-9.png, a set of four:
  1. the horse and the stork, side by side at a small maple table, each eat a big yellow ear of corn.
  2. the same with the hen instead of the horse.
  3. the first again with the shark instead of the stork.
  4. the first again with big slices of cake instead of the corn.

"The pig can sort the socks for the horse."
- cards/or-10.png, a set of four:
  1. the pig sorts big colored socks into two neat rows on a maple table, and the horse watches happily beside it.
  2. the same with the kid instead of the pig.
  3. the first again with big round gray rocks instead of the socks.
  4. the first again with the hen instead of the horse.

"The pig can snore in the store."
- cards/ore-9.png, a set of four:
  1. the pig sleeps, head on the counter of a little store with shelves of fruit behind it, mouth open in a funny snore, eyes shut and smiling.
  2. the same with the dog instead of the pig.
  3. the pig stands tall behind the counter of the same store, wide awake, arms out, and sings.
  4. the pig snores in the seat of a small red car that stands parked on the grass; no store.

"The cub can roar on the shore."
- cards/ore-10.png, a set of four:
  1. the cub stands on pale sand by blue water, chest out and arms up, and gives a big, proud, playful roar.
  2. the same with the cat instead of the cub.
  3. the cub naps curled up on the same sand, eyes shut and smiling.
  4. the cub gives the same playful roar standing on the flat, low roof of a small shed on green grass; no water.

"The girl can turn the ship."
- cards/er-2.png, a set of four:
  1. the girl stands on the deck of a big blue ship on calm water and turns its large maple steering wheel with both hands, smiling and looking ahead. We see her and the wheel from the side, very large.
  2. the same with the goat, on its hind legs, instead of the girl.
  3. the girl stands on the grass beside the same ship, on dry land, and paints its side yellow with a big brush; no steering wheel.
  4. the girl sits in a small red open-topped car on a wide, empty road and turns its steering wheel with both hands; no ship and no water.

"The cat can curl up on the porch."
- cards/er-4.png, a set of four:
  1. the cat lies curled up in a round ball, tail around its paws, eyes shut and smiling, on the front porch of a maple house.
  2. the same with the dog instead of the cat.
  3. the cat, awake and happy, is in the air, jumping up from the grass onto the same porch.
  4. the cat lies curled up in the same way on a maple bench in the meadow; no house and no porch.

"The shark can twirl with the bird."
- cards/er-9.png, a set of four:
  1. the shark spins round on the tip of its tail, and the bird, large, spins beside it with its wings out.
  2. the same with the goat instead of the shark.
  3. the shark and the bird stand side by side on a small round maple stage and sing, mouths open; nobody spins.
  4. the first again with the bee, large, instead of the bird.

"The girl can surf with the bird."
- cards/er-10.png, a set of four:
  1. the girl and the bird stand together on one yellow surfboard on a small, gentle blue wave, laughing.
  2. the same with the shark instead of the girl.
  3. the girl and the bird swim side by side in blue water, only their upper halves showing, with little splashes; no surfboard.
  4. the first again with the bat instead of the bird.

"The donkey and the turkey play hockey."
- cards/y_ee-9.png, a set of four:
  1. the donkey and the turkey, each with a hockey stick, slide a black puck between them on pale blue ice, laughing.
  2. the same with the dog instead of the donkey.
  3. the first again with the toad instead of the turkey.
  4. the donkey and the turkey sit at a small maple table and hold fans of cards with plain colored shapes on them; no ice.

"The lucky donkey can twirl at the party."
- cards/y_ee-10.png, a set of four:
  1. the donkey, in a crooked striped party hat, spins on one leg with a happy smile among balloons and paper chains.
  2. the same with the turkey instead of the donkey.
  3. the donkey, in the same hat, sleeps on a cushion among the same balloons and paper chains, eyes shut and smiling.
  4. the donkey, in the same hat, spins in a green park with a slide and trees; no balloons and no paper chains.

"The snowman can throw the snowball."
- cards/joined-9.png, a set of four:
  1. the snowman, one stick arm up, has just tossed a white snowball high into the empty sky, on snowy ground; nobody else is there.
  2. the same with the man instead of the snowman.
  3. the snowman hops and rolls a big snowball along the snow with a kick of its round base; both arms are down.
  4. the first again with a big red ball instead of the snowball.

"The starfish and the crab see the sunset."
- cards/joined-10.png, a set of four:
  1. the starfish and the crab sit side by side on pale sand, faces half turned to us, and look at a big orange sun going down into the sea in a pink sky.
  2. the same with the stork instead of the starfish.
  3. the first again with the crow instead of the crab.
  4. the starfish and the crab look at a big bright rainbow over the sea in a pale blue sky; no sun.

"The moose can sweep the room with a broom."
- cards/oo-9.png, a set of four:
  1. in a cozy room with a window and a rug, the moose sweeps the maple floor with a long broom.
  2. the same with the mouse instead of the moose.
  3. the moose stands on a wide, flat plum roof under the sky and sweeps it with the broom.
  4. the first again with a big paintbrush with mustard bristles instead of the broom.

"The goose can hop up to the moon."
- cards/oo-10.png, a set of four:
  1. under a deep blue sky with stars, the goose leaps up, legs tucked, wings in, almost touching a big low cream crescent moon.
  2. the same with the goat instead of the goose.
  3. the goose drifts up to the same moon, holding the string of a big red balloon.
  4. in daylight on the grass, the goose leaps up in front of the man, who holds out his arms and laughs; no moon.

"The cook and the cub look at the book."
- cards/oobook-9.png, a set of four:
  1. the cook and the cub sit side by side and look down, delighted, at one big open green book with only plain pictures of fruit.
  2. the same with the cow instead of the cook.
  3. the first again with the cat instead of the cub.
  4. the cook and the cub sit side by side and look down, delighted, at one big red boot; no book.

"The goose took the cookbook to the pool."
- cards/oobook-10.png, a set of four:
  1. the goose walks up to a round blue swimming pool with a big green book under its wing. The cover shows only a cooking pot.
  2. the same with the goat instead of the goose.
  3. the goose walks up to the same pool and carries a big pink cupcake; no book.
  4. the goose walks up to a little store with a striped awning, with the same book under its wing; no pool.

## Check each picture

Open every image and look at it before you keep it. Make it again, up to three tries, if it has any lettering, a missing or
extra animal, person or thing, things touching or cropped on a cut-out sheet, a background that is not plain white there,
cards in the wrong order, a gap that is not straight and white, two cards in a set that a child could not tell apart,
someone who does not match their sheet, or anyone who looks sad, scared or cross. Keep the best try, and say in the pull
request what is still wrong with it.

## Finish

- Save every image as PNG with the names above, moving them from wherever your image tool puts them.
- Add `docs/art/lessons-31-to-42-made.md` with the image model you used and anything you changed from these instructions.
- Pull request title: "Add the pictures for lessons 31 to 42". Its description starts with how many of the 49 images are made and which are missing. Then it shows them by part, each as a plain link to its file, `https://github.com/aubreyarcangel/storywood/blob/art/lessons-31-to-42/docs/art/` followed by its path above. Do not use raw.githubusercontent.com addresses: they stop working in a private repository. List anything that is still wrong.
- Last, reply with the pull request link, how many images are made, and whether to run this again.
