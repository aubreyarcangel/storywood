# The pictures for lessons 13 to 30

Instructions for an agent that can make pictures and open a pull request: 18 new creatures, the pieces for the sentences, and the
sentence cards. It is **75 images**. Most hold several pictures, and the app's own tool cuts them apart, so
the layout of each image matters as much as what is in it. It is written to be run more than once: each run makes what is still missing.
The owner has approved the words and sentences.

**There are only animals now, and no people** (`docs/what-storywood-is.md`). Anything below that asks for a person is history, so do not make it.
**The owner took all royalty out on 2026-12-24.** Any king, queen, crown or sandcastle below is history: its picture was taken out on purpose, so do not make it again.

The owner pastes this:

```text
In the repository aubreyarcangel/storywood, fetch the branch claude/project-thread-cbicab and read docs/art/lessons-13-to-30.md on it. Follow it from start to finish without asking me questions. If some of the pictures already exist from an earlier run, carry on and make the ones that are missing.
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

- Work on the branch `art/lessons-13-to-30`. If it exists on GitHub, carry on from it. If not, start it from `claude/project-thread-cbicab`.
- Every path below is inside `docs/art/`. First make everything under "Make these again", even though those files exist. After that, an image is finished when its file is there and pushed, so make only what is missing.
- These instructions can change between runs. Always follow the newest copy: `git fetch origin claude/project-thread-cbicab`, then `git show FETCH_HEAD:docs/art/lessons-13-to-30.md`.
- **Work in the order of this file.** The cards come last because they need the creatures and pieces as references, and their lessons are in order, so that the first lessons can be finished even if you are stopped.
- Commit and push after every image, so that nothing is lost if you are stopped or reach your image limit.
- At the end of the first run, finished or not, open one pull request from `art/lessons-13-to-30` into `claude/project-thread-cbicab`. On later runs, update it. Do not merge it.
- Change nothing else in the repository.

## Make these again

Nothing yet. When something is listed here, make it again even though its file exists, then list it in `lessons-13-to-30-made.md` under "Made again", and leave out what is already listed there.

## Look

A photograph of a handmade miniature set. Animals, people, trees, grass and hills are thick wool felt with visible stitches in mustard thread.
Furniture, buildings and vehicles are smooth, chunky, carved maple wood, painted where a color is given. Faces are round, with dark
shiny eyes, pink cheeks and a small stitched smile. Soft daylight from the left. Spruce green, plum, sky blue, mustard and natural maple.

Attach reference images to every picture, and match their style, materials, colors and light. If your image tool takes only a
few references, join several into one contact sheet, and keep that sheet out of the repository.

- Always: `looks/felt/a-wood.png`.
- Mouse, dog, cow or frog: `stories/animals-1.png`. Pig, hen, fox or cat: `stories/animals-2.png`.
- Chimp: `pieces/animals-3.png`. Man, kid, clown or king: `pieces/people.png`.
- Duck or chick: the grown one, on the right, in its sheet in `creatures/`. Sheep: the grown one in `wood/creature-sheep.png`.
- Skunk, whale, bee, seal, snail, goat or crow: the grown one in its sheet in `creatures/`, once you have made it.
- Crab, cub, squid, toad, doe, the woman, the second kid or the queen: `pieces/animals-4.png` and `pieces/people-2.png`, once you have made them.
- Cake: `stories/things-1.png`. Bed: `stories/things-2.png`. Rose: `stories/things-4.png`. Bus: `stories/things-3.png`. Kite: `pieces/toys-2.png`. Jam: `pieces/food.png`.
- Tub: `places/open-1.png`. Lake: `places/ground-1.png`. Slide: `places/ride-2.png`. Couch and bench: `places/flat-2.png`. Path: `places/flat-3.png`. Nest: `wood/nest.png`.
- Anything else that is on one of your own sheets: that sheet.

An animal, person or thing must look exactly the same in every picture: same colors, markings and size next to the others.

## Rules

- The repository is public. Put no person's name, no school and nothing about any real child in files, commits or the pull request.
- No words, letters, numbers, speech bubbles, music notes, logos, watermarks or borders in any picture.
- People are simple felt dolls and look like no real person. Do not imitate a named artist, studio, book, toy or film.
- Show only the animals, people and things a line names.

## Part 1: creatures (18 images)

One cut-out sheet for each, 1536 x 1024, on a plain pure white background with no scenery and no shadow on it. Every sheet shows the
same creature three times in one row, left to right, exactly as `wood/creature-cat.png` does (attach it): hatching from the lower half of a cream egg with
plum spots, then as a baby at about two thirds of the grown height, then grown. All are happy and face us, and stand on the same line. They are well
apart, none touching, nothing cropped, with complete, crisp outlines and no loose fibers. Pale creatures need a slightly darker stitched edge so that they stand out from the white.

Where a line says two, both are in the picture all three times, side by side and overlapping, so that they make one shape. At first they share one wide egg.

- creatures/creature-frog.png: the green frog from `stories/animals-1.png`, the same in every marking.
- creatures/creature-elephant.png: a soft blue-gray elephant with big round ears, pink inside, and a short curled trunk. No tusks.
- creatures/creature-puffin.png: a round black and white puffin with an orange, mustard and plum beak and orange feet.
- creatures/creature-camel.png: a sandy tan camel with one rounded hump and long eyelashes.
- creatures/creature-skunk.png: a black skunk with one wide cream stripe from its head down a big fluffy tail.
- creatures/creature-squirrel.png: a russet squirrel with a big curled tail and tufted ears, plainly different from the fox.
- creatures/creature-whale.png: a sky-blue whale with a cream belly, small side fins and a raised tail. Its back is broad, smooth and rounded. No water spout.
- creatures/creature-wallaby.png: a warm gray-brown wallaby with tall ears, big feet and a long tail. Its pouch is empty.
- creatures/creature-ducklings.png: two fluffy yellow ducklings, a pair, one a little taller. When grown they are two young ducks like the duck in `creatures/creature-duck.png`.
- creatures/creature-foxes.png: two little foxes, a pair, like the fox in `stories/animals-2.png`. When grown they are two of that fox.
- creatures/creature-hippo.png: a round plum-gray hippo with a wide pink muzzle and tiny ears.
- creatures/creature-bee.png: a plump mustard and dark brown striped bee with small pale blue felt wings and a round smiling face. No stinger.
- creatures/creature-seal.png: a sleek gray seal with a cream belly, front flippers and whiskers.
- creatures/creature-snail.png: a cream snail with a plum and mustard spiral shell and two short eye stalks.
- creatures/creature-goat.png: a cream goat with short curved maple horns, a little beard and tan ears, plainly different from the sheep.
- creatures/creature-crow.png: a round, friendly, glossy black crow with a gray beak and dark blue stitches.
- creatures/creature-starling.png: a dark teal and purple starling with small cream dots all over and a thin yellow beak, plainly different from the crow.
- creatures/creature-red-panda.png: a red panda with a cream face mask, dark legs and a thick ringed tail, plainly different from the fox.

## Part 2: pieces (12 images)

Cut-out sheets, 1536 x 1024, on a plain pure white background with no scenery and no shadow on it. **The things stand in two rows**, in the order
given: the upper row from left to right, then the lower row. The app's tool cuts first between the rows and then between the things, so:

- leave a clear, straight band of white, at least 60 pixels tall, right across the sheet between the two rows,
- leave at least 40 pixels of white between neighbors in a row, and at the edges of the sheet,
- make each thing as large as that allows, with nothing cropped or touching.

Every outline is complete and crisp, with no loose fibers. Anything white or pale is a warm off-white with a gray or mustard stitched edge all round, so that it stands out from the background.

### Animals, people and things: four in each row

Animals and people sit or stand facing us, full body, happy, with their hands or paws free.

- pieces/animals-4.png: upper row: a red-orange crab with two rounded claws; a dark brown ant with six legs and a big smile; a pink squid with a rounded head and short curly arms; a honey-brown bear cub. Lower row: an olive and brown toad, bumpy and wider than the green frog; a tan doe with cream spots and no antlers; the cat from `stories/animals-2.png` in white; the mouse from `stories/animals-1.png` in white.
- pieces/people-2.png: upper row: a woman in a sky-blue dress and mustard cardigan with a long dark braid; a second kid in a green striped top and plum trousers with two short puffs of dark hair; a queen in a spruce-green gown and gold crown with dark brown skin and long gray hair; a rag doll that is plainly a toy, with yellow wool hair, button eyes, a stitched smile and a plain cream slip. Lower row: the grown duck from `creatures/creature-duck.png` in white; the same duck in black; a wrapped plum gift box with a mustard bow; a leafy green plant in a maple pot.
- pieces/things-5.png: upper row: a toy drum in red and cream with two sticks on top; a purple plum with one leaf; a pink and orange peach with one leaf; one big teardrop-shaped sunflower seed with brown and cream stripes. Lower row: a wire whisk with a maple handle, its loops filled with pale gray felt so that there are no holes; a feather quill pen, blue and cream; a maple wagon wheel with its gaps filled in with darker wood; a loaf of bread.
- pieces/things-6.png: upper row: a bar of pale green soap with a few round bubbles sewn on top; a tall table lamp with a mustard shade; a chunky paintbrush with a maple handle and clean mustard bristles; a tall black top hat with a plum band. Lower row: a plain white sock with a gray toe and heel; a red knee-length coat with mustard buttons; a red party dress with a plain round skirt and a cream collar, plainly different from the gown in `pieces/clothes.png`; exactly that dress in green.
- pieces/colors-7.png: upper row, one hand bell with a maple handle, four times in exactly the same shape: gold, red, black, green. Lower row, a triangular flag on a short maple pole, twice in the same shape: red, black; then a belt with a gold buckle, curled in a loose ring, twice in the same shape: red, black.
- pieces/colors-8.png: upper row, the cap from `pieces/clothes.png` four times in exactly the same shape, each all one color: black, pink, green, gray. Lower row, the sun hat from `stories/things-1.png` four times in exactly the same shape, each all one color, with its flower: black, white, green, gray.
- pieces/colors-9.png: upper row: a round ball in red; the same ball in black; the cup from `places/open-2.png` in pink; that cup in green. Lower row: the shut box from `places/shut-1.png` in red; that box in black; the spiral shell from `pieces/toys.png` in red; a round bowl in red, OPEN at the top and seen from slightly above.
- pieces/colors-10.png: upper row: a broad leaf lying flat, seen from slightly above, in green; exactly that leaf in red; that red bowl from `pieces/colors-9.png` in green; a tin pail with a handle, OPEN at the top. Lower row: a little rowing boat seen from the side, painted red, with a big OPEN top and a low, straight rim; exactly that boat in green; a patchwork quilt in pinks, spread out flat, seen from slightly above; exactly that quilt in black and grays.

### Places: three in each row

The app puts an animal in, or on, each of these. So where the list says OPEN, make the opening big, facing us, plainly dark or empty inside, with a clear front rim that is one smooth line. Where it says FLAT, make the top wide, flat and clear, seen from slightly above. Nothing and nobody in or on them.

- places/more-1.png: upper row: a wooden sled with a FLAT seat, seen from the side; a small mustard tent with a very wide OPEN doorway and a rounded top; a maple desk with a FLAT top. Lower row: a raft of tied logs, FLAT; a low heap of pale golden sand with a FLAT top; a smooth green hill with a broad FLAT top.
- places/more-2.png: upper row: a wide patch of tall green grass, its blades joined into one solid shape with a straight front edge; a drinking glass in solid pale blue, OPEN at the top; a maple bunk bed seen from the front, with a big OPEN space in the lower bed and a FLAT top bed with no rail at the front. Lower row: a plum traveling trunk with its lid up, OPEN; the same trunk with its lid shut and FLAT; a square fish tank seen from the front, whose whole front is one large pane of plain blue water, with a line of pebbles at the bottom.
- places/more-3.png: upper row: a white kitchen sink on a maple stand with one tap at the back, OPEN; a low brick wall with a FLAT top; a round green tree with a very wide OPEN hollow in the middle of its leaves, dark green inside. Lower row: a beach, a flat oval of pale sand with a strip of blue water behind it; a cozy green armchair with a FLAT seat, facing us; a red steam train engine seen from the side, with one big OPEN cab window and a long FLAT roof.
- places/more-4.png: this one is a single row of three: a wide maple tray with two handles, FLAT; a piece of gray road with a dashed mustard stitch down the middle, lying flat, seen from slightly above; a low heap of white snow with pale blue stitches, its top FLAT and its front edge smooth.

## Part 3: sentence cards (45 images)

Each image is a set of cards for one sentence, in a grid. The app cuts it into single cards. **The grid must be exact:**

- A set of four is 1024 x 1024 or larger, square, two cards across and two down. A set of six is 1536 x 1024, three across and two down.
- Between the cards runs a straight, plain, pure white gap about 24 pixels wide, all the way across and all the way down. All cards are square and the same size. No frame, no rounded corners and nothing crossing a gap.
- The numbers below give the order: along the top row from left to right, then along the bottom row. Never write a number in the picture.

In every set:

- Make the who and the what very large and plain, on a simple meadow of green felt with a pale blue felt sky and almost nothing else, unless the line says otherwise.
- Keep the same view, place, size and light in all the cards of a set. Only what the line says may differ, and that difference must be easy to see at the size of a thumb.
- Everyone is happy. Sleepers smile with their eyes shut. Singers have wide open mouths and stand tall.

"He" is always the man in the green sweater. "She" is always the woman in the blue dress. "We" are always the two kids together, the one in dungarees and the one in the striped top.

"The frog and the crab swim."
- cards/start-blends-9.png, a set of four:
  1. the frog and the crab swim side by side in blue water, only their upper halves showing, with little splashes.
  2. the same with the duck instead of the crab.
  3. the frog and the crab stand on the grass and clap; no water.
  4. the first again with the pig instead of the frog.

"The cat can clap with the frog."
- cards/start-blends-10.png, a set of four:
  1. the cat and the frog face each other and clap their paws together.
  2. the same with the crab instead of the cat.
  3. the cat and the frog swim happily side by side in blue water.
  4. the first again with the dog instead of the frog.

"The cat can jump on the bed."
- cards/end-blends-9.png, a set of four:
  1. the cat jumps for joy high above the bed, all paws in the air.
  2. the same with the dog instead of the cat.
  3. the cat naps curled up on the same bed.
  4. the cat jumps for joy high above the log raft from `places/more-1.png`, on calm water.

"The kid has milk and the pig has a plum."
- cards/end-blends-10.png, a set of four:
  1. the kid holds a big glass of white milk, and beside them the pig holds a big purple plum.
  2. the same with a jar of red jam instead of the milk.
  3. the first again with the chimp instead of the pig.
  4. the first again with a cake instead of the plum.

"The dog can smell the rose."
- cards/ff-9.png, a set of four:
  1. the dog, eyes shut and blissful, holds its nose to a big red rose growing on a rose bush.
  2. the same with the frog instead of the dog.
  3. the dog stands beside the bush and proudly holds up the red rose it has picked, away from its nose.
  4. the dog, eyes shut and blissful, holds its nose to a whole cake.

"The dog and the duck ran up the hill."
- cards/ff-10.png, a set of four:
  1. the dog and the duck run side by side up a round green hill.
  2. the same with the pig instead of the dog.
  3. the first again with the frog instead of the duck.
  4. the dog and the duck run side by side up a playground slide; no hill.

"The cow can kiss the cat."
- cards/c_or_k-9.png, a set of four:
  1. the cow gives the giggling cat a kiss on the cheek.
  2. the same with the king instead of the cow.
  3. a silly one: the cow, tiny, rides on the back of the cat, very big, and both laugh.
  4. the first again with the kid instead of the cat.

"The cat and the kid nap on the couch."
- cards/c_or_k-10.png, a set of four:
  1. the cat and the kid nap side by side on the plum couch.
  2. the same with the cow instead of the cat.
  3. the cat and the kid sit on the couch, wide awake, and sing.
  4. the cat and the kid nap side by side on the log raft on calm water.

"The skunk can drink the milk."
- cards/nk-9.png, a set of four:
  1. the skunk drinks a big glass of milk through a straw.
  2. the same with the cow instead of the skunk.
  3. the same with the duck instead of the skunk.
  4. the skunk lovingly hugs the big glass of milk with both arms; no straw.

"The king and the skunk wink at the clown."
- cards/nk-10.png, a set of four:
  1. on the left the king and the skunk each wink, one eye shut and a big grin, at the clown on the right, who laughs.
  2. the same with the cow instead of the king.
  3. the first again with the duck instead of the skunk.
  4. the first again with the frog instead of the clown.

"The duck can quack at the squid."
- cards/qu-9.png, a set of four:
  1. at the edge of a blue pond, the duck quacks merrily, bill wide open, at the laughing squid in the water.
  2. the same with the frog instead of the squid.
  3. the same with the king, standing on the grass, instead of the squid.
  4. the first again with the chick instead of the duck.

"The quick fox ran up the hill with the quilt."
- cards/qu-10.png, a set of four:
  1. the fox races up a round green hill with the pink patchwork quilt streaming behind it like a cape.
  2. the same with the chimp instead of the fox.
  3. the fox races up a playground slide with the quilt; no hill.
  4. the first again with a bright kite instead of the quilt.

"The whale can swim with the duck."
- cards/wh-9.png, a set of four:
  1. the whale and the duck swim side by side in blue water, mouths shut and smiling, with little splashes.
  2. the same with the frog instead of the whale.
  3. the whale and the duck are side by side on a small round maple stage and sing with wide open mouths; no water.
  4. the first again with the crab instead of the duck.

"The king can mix the cake with a whisk."
- cards/wh-10.png, a set of four:
  1. at a maple table, the king stirs yellow cake batter in a big bowl with a large whisk, and a cake tin stands beside it.
  2. the same with the clown instead of the king.
  3. the king stirs bright red jam in a big glass jar with the large whisk; no cake tin.
  4. the first again with a big brown tree stick instead of the whisk.

"The dog and the cub kick the ball."
- cards/all-9.png, a set of four:
  1. the dog and the bear cub, side by side, each kick out one foot at a big red ball.
  2. the same with the duck instead of the dog.
  3. the first again with the cat instead of the cub.
  4. the first again with a small, round gray pebble of soft felt instead of the ball.

"The kid can jump up on the small wall."
- cards/all-10.png, a set of four:
  1. the kid is in mid-jump, just above a very low brick wall, knee high, arms up.
  2. the same with the bear cub instead of the kid.
  3. the kid sits on the very low wall with their legs hanging down.
  4. the kid is in mid-jump just above a brick wall that is twice as tall as the kid, on a thick bed of soft cushions.

"The dogs and the cats nap in the sun."
- cards/s_end-9.png, a set of four:
  1. two dogs and two cats nap in a row on the grass under a big bright sun.
  2. the same with only one dog, and two cats.
  3. the first again with two hens instead of the cats.
  4. the two dogs and two cats run across the grass, wide awake, under the same sun.

"The ducks and the frogs swim in the lake."
- cards/s_end-10.png, a set of four:
  1. two ducks and two frogs swim in a blue lake.
  2. the same with two dogs instead of the ducks.
  3. the first again with two ducks and only one frog.
  4. the two ducks and two frogs are in the air, leaping from the grass over the lake.

"The foxes munch lunch on the bench."
- cards/es_end-9.png, a set of four:
  1. two foxes sit on the maple bench and munch sandwiches.
  2. the same with only one fox.
  3. the first again with two hens instead of the foxes.
  4. the two foxes sit on the log raft on calm water and munch sandwiches.

"The foxes and the frogs jump on the boxes."
- cards/es_end-10.png, a set of four:
  1. two foxes and two frogs jump for joy above two big shut boxes, side by side.
  2. the same with two dogs instead of the foxes.
  3. the two foxes and two frogs nap on top of the two boxes.
  4. the first again with only one box, a wide one.

"We nap in the tent."
- cards/open-5.png, a set of four:
  1. the two kids nap side by side inside a wide open mustard tent.
  2. the man alone naps in the tent.
  3. the two kids sit in the tent, wide awake, and sing.
  4. the two kids nap side by side in a yellow bus, seen through its big open side.

"He said hi to the duck."
- cards/open-6.png, a set of four:
  1. the man waves hello, one hand high, to the duck, who beams back.
  2. the same with the woman instead of the man.
  3. the first again with the frog instead of the duck.
  4. the first again with the pig instead of the duck.

"We go down the slide."
- cards/open-7.png, a set of four:
  1. the two kids slide down a playground slide, one behind the other, arms up.
  2. the man alone slides down the slide.
  3. the two kids run hand in hand down a round green hill; no slide.
  4. the two kids walk hand in hand along a winding cream path on flat grass; no slide and no hill.

"She can hop and he can clap."
- cards/open-8.png, a set of four:
  1. on the left the woman hops on one foot, and on the right the man stands and claps.
  2. on the left the two kids hop on one foot, and on the right the man claps.
  3. on the left the woman naps in a cozy armchair, and on the right the man claps softly.
  4. on the left the woman hops on one foot, and on the right the man sings with his arms wide.

"We had so much jam."
- cards/open-9.png, a set of four:
  1. the two kids laugh, with dabs of red jam on their cheeks, among a great pile of jars of red jam.
  2. the same with the woman alone instead of the kids.
  3. the same with the man alone instead of the kids.
  4. the two kids laugh, with crumbs on their cheeks, among a great many cakes; no jam.

"He can hug the dog and she can hug the cat."
- cards/open-10.png, a set of four:
  1. on the left the man hugs the dog, and on the right the woman hugs the cat.
  2. on the left the two kids hug the dog together, and on the right the woman hugs the cat.
  3. the first again with the duck instead of the dog.
  4. the first again with the bear cub instead of the cat.

"The sheep can sleep in the tree."
- cards/ee-9.png, a set of four:
  1. the sheep sleeps snugly in a wide hollow in the leaves of a low, round green tree.
  2. the same with the bee, large, instead of the sheep.
  3. the sheep sits in the hollow of the tree, wide awake, and sings.
  4. the sheep sleeps in a wide open mustard tent; no tree.

"The king and the queen feed the sheep."
- cards/ee-10.png, a set of four:
  1. the king and the queen, one on each side, hold out handfuls of green grass to the sheep, who munches happily.
  2. the same with the kid instead of the king.
  3. the king and the queen, one on each side, hug the sheep; no food.
  4. the first again with the duck instead of the sheep.

"The cat and the seal eat a peach."
- cards/ea-9.png, a set of four:
  1. the cat and the seal share one big peach with bites taken out, their cheeks full.
  2. the same with the sheep instead of the seal.
  3. the cat and the seal reach up and pick a whole peach from a low peach tree; nobody is eating.
  4. the first again with a cake with bites taken out instead of the peach.

"The king and the queen dream on the beach."
- cards/ea-10.png, a set of four:
  1. the king and the queen sleep side by side on pale sand by blue water, and over each floats a small, plain white cloud.
  2. the same with the bee, large, instead of the queen.
  3. the king and the queen stand on the same beach, wide awake, and sing; no clouds.
  4. the king and the queen sleep side by side on a maple bench on green grass, with the same small clouds; no beach.

"The duck can play in the rain."
- cards/ai-9.png, a set of four:
  1. the duck splashes and dances in a puddle, wings up, laughing, in big blue raindrops of felt.
  2. the same with the snail instead of the duck.
  3. the duck naps, smiling, tucked up under a big green leaf in the same rain.
  4. the duck plays with a red ball inside a wide open mustard tent; no rain.

"The king and the queen wait for the train."
- cards/ai-10.png, a set of four:
  1. the king and the queen sit patiently on a bench, mouths shut and smiling, beside a track where a red steam train is coming.
  2. the same with the snail, large, instead of the queen.
  3. the king and the queen stand beside the track, arms wide, and sing to the coming train.
  4. the first again with a yellow bus on a gray road instead of the train and the track.

"The toad can float in the lake."
- cards/oa-9.png, a set of four:
  1. the toad floats lazily on its back in a blue lake with a grassy edge, tummy up.
  2. the same with the goat instead of the toad.
  3. the toad is high in the air, legs out, leaping over the lake.
  4. the toad floats on its back in a tin wash tub full of water; no lake.

"The goat and the toad eat toast."
- cards/oa-10.png, a set of four:
  1. the goat and the toad sit at a small maple table and munch big golden slices of toast.
  2. the same with the snail, large, instead of the goat.
  3. the first again with the seal instead of the toad.
  4. the first again with big slices of cake instead of the toast.

"The doe and the crow play in the snow."
- cards/ow-9.png, a set of four:
  1. the doe and the crow frolic in white snow with soft falling flakes and toss snow in the air, laughing.
  2. the same with the dog instead of the doe.
  3. the doe and the crow nap cozily side by side under a warm red blanket in the snow.
  4. the doe and the crow splash in a puddle on green grass in big blue raindrops; no snow.

"The cub can throw the ball to the crow."
- cards/ow-10.png, a set of four:
  1. on the left the bear cub, one arm up, has just thrown a red ball, which is in the air on its way to the crow on the right, who holds its wings open to catch it.
  2. the same with the cow instead of the cub.
  3. the cub kicks the red ball along the grass to the crow, one leg out and both arms down.
  4. the first again with a light red felt bowl instead of the ball, in a gentle, silly game of catch.

"The cat is jumping. The dog is singing."
- cards/ing_end-1.png, a set of six:
  1. the cat jumps high, all paws off the grass, mouth shut and smiling.
  2. the same with the dog instead of the cat.
  3. the cat stands on the grass and sings, one paw on its chest.
  4. the same as the third with the dog instead of the cat.
  5. the cat sleeps curled up on a small cushion.
  6. the same as the fifth with the dog instead of the cat.

"The pig is fishing. The seal is eating."
- cards/ing_end-3.png, a set of six:
  1. the pig sits by a small pond and holds a fishing rod, its line in the water; no fish.
  2. the same with the seal instead of the pig.
  3. the pig munches a big slice of cake from a plate, cheeks full.
  4. the same as the third with the seal instead of the pig.
  5. the pig drinks a tall pink drink through a straw.
  6. the same as the fifth with the seal instead of the pig.

"The queen is kicking the ball. The king is throwing the ball."
- cards/ing_end-5.png, a set of six:
  1. the queen kicks a red ball on the grass, one foot out and both arms down.
  2. the same with the king instead of the queen.
  3. the queen, one arm high, has just thrown the red ball, which is in the air; both feet are on the ground.
  4. the same as the third with the king instead of the queen.
  5. the first again with a big gold bell instead of the ball.
  6. the fourth again with a big gold bell instead of the ball.

"The duck is sleeping in the nest."
- cards/ing_end-7.png, a set of four:
  1. the duck sleeps in a big round brown nest.
  2. the same with the crow instead of the duck.
  3. the duck sits up in the nest, wide awake, and sings.
  4. the duck sleeps in a little red rowing boat on calm water; no nest.

"The sheep is eating the grass."
- cards/ing_end-8.png, a set of four:
  1. the sheep munches a big mouthful of tall green grass, its cheeks full and blades sticking out of its mouth.
  2. the same with the goat instead of the sheep.
  3. the sheep, eyes shut and mouth shut, blissfully holds its nose to a tuft of tall grass.
  4. the sheep munches one very big green leaf, which sticks out of its mouth.

"It is raining on the tent."
- cards/ing_end-9.png, a set of four:
  1. big blue raindrops of felt fall from a gray cloud on a mustard tent; nobody is there.
  2. big white snowflakes fall on the same tent, which has snow on its top.
  3. the first again with a red steam train instead of the tent.
  4. the first again with a little red rowing boat on water instead of the tent.

"The frog and the duck are playing in the snow."
- cards/ing_end-10.png, a set of four:
  1. the frog and the duck build a little snowman together in white snow, laughing.
  2. the same with the dog instead of the frog.
  3. the frog and the duck sleep cozily side by side under a warm red blanket in the snow; no snowman.
  4. the frog and the duck build a sandcastle together on golden sand, laughing; no snow.

"The kid painted a tree."
- cards/ed_end-8.png, a set of four:
  1. the kid, brush in hand, stands proudly beside an easel with a painting of a green tree.
  2. the same with the king instead of the kid.
  3. the kid, a small spade in hand, stands proudly beside a little green tree just planted in the earth; no easel.
  4. the first again with a painting of a red train instead of the tree.

"The queen filled the bowl with milk."
- cards/ed_end-9.png, a set of four:
  1. the queen pours white milk from a jug into a big maple bowl that is full to the brim.
  2. the same with the crow, large, instead of the queen.
  3. the queen, being silly, licks the rim of the big bowl of milk, pink tongue out; no jug.
  4. the first again with bright red jam instead of the milk.

## Check each picture

Open every image and look at it before you keep it. Make it again, up to three tries, if it has any lettering, a missing or
extra animal, person or thing, things touching or cropped on a cut-out sheet, a background that is not plain white there,
cards in the wrong order, a gap that is not straight and white, two cards in a set that a child could not tell apart,
someone who does not match their sheet, or anyone who looks sad, scared or cross. Keep the best try, and say in the pull
request what is still wrong with it.

## Finish

- Save every image as PNG with the names above, moving them from wherever your image tool puts them.
- Add `docs/art/lessons-13-to-30-made.md` with the image model you used and anything you changed from these instructions.
- Pull request title: "Add the pictures for lessons 13 to 30". Its description starts with how many of the 75 images are made and which are missing. Then it shows them by part, each as a plain link to its file, `https://github.com/aubreyarcangel/storywood/blob/art/lessons-13-to-30/docs/art/` followed by its path above. Do not use raw.githubusercontent.com addresses: they stop working in a private repository. List anything that is still wrong.
- Last, reply with the pull request link, how many images are made, and whether to run this again.
