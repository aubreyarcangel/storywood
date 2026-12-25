# The pictures for lessons 43 to 54

Instructions for an agent that can make pictures and open a pull request: 12 new creatures, the pieces for the sentences, and the
sentence cards. It is **50 images**. Most hold several pictures, and the app's own tool cuts them apart, so
the layout of each image matters as much as what is in it. It is written to be run more than once: each run makes what is still missing.
The owner has approved the words and sentences.

**There are only animals now, and no people** (`docs/what-storywood-is.md`). Anything below that asks for a person is history, so do not make it. No royalty either.

The owner pastes this:

```text
In the repository aubreyarcangel/storywood, fetch the branch claude/project-thread-cly4ny and read docs/art/lessons-43-to-54.md on it. Follow it from start to finish without asking me questions. If some of the pictures already exist from an earlier run, carry on and make the ones that are missing.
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

- **The pictures for lessons 13 to 30 and 31 to 42 come first**, because these use them as references. Run `git fetch origin art/lessons-31-to-42`, or `git fetch origin claude/project-thread-ahq3zn` if that branch is gone because its pictures were merged. If a file named in Part 1 or Part 2 of `docs/art/lessons-31-to-42.md` is missing there, stop and say that those have to be finished first. Its sentence cards may still be missing.
- Take those reference pictures from that branch (right after fetching it, `git show FETCH_HEAD:docs/art/pieces/animals-5.png > /tmp/animals-5.png`). What is not there is on `art/lessons-13-to-30`. Keep them out of your commits.
- Work on the branch `art/lessons-43-to-54`. If it exists on GitHub, carry on from it. If not, start it from `claude/project-thread-cly4ny`.
- Every path below is inside `docs/art/`. First make everything under "Make these again", even though those files exist. After that, an image is finished when its file is there and pushed, so make only what is missing.
- These instructions can change between runs. Always follow the newest copy: `git fetch origin claude/project-thread-cly4ny`, then `git show FETCH_HEAD:docs/art/lessons-43-to-54.md`.
- **Work in the order of this file.** The cards come last because they need the creatures and pieces as references, and their lessons are in order, so that the first lessons can be finished even if you are stopped.
- Commit and push after every image, so that nothing is lost if you are stopped or reach your image limit.
- At the end of the first run, finished or not, open one pull request from `art/lessons-43-to-54` into `claude/project-thread-cly4ny`. On later runs, update it. Do not merge it.
- Change nothing else in the repository.

## Make these again

Nothing yet. When something is listed here, make it again even though its file exists, then list it in `lessons-43-to-54-made.md` under "Made again", and leave out what is already listed there.

## Look

A photograph of a handmade miniature set. Animals, people, trees, grass and hills are thick wool felt with visible stitches in mustard thread.
Furniture, buildings and vehicles are smooth, chunky, carved maple wood, painted where a color is given. Faces are round, with dark
shiny eyes, pink cheeks and a small stitched smile. Soft daylight from the left. Spruce green, plum, sky blue, mustard and natural maple.

Attach reference images to every picture, and match their style, materials, colors and light. If your image tool takes only a
few references, join several into one contact sheet, and keep that sheet out of the repository.

- Always: `looks/felt/a-wood.png`.
- Mouse, dog, cow or frog: `stories/animals-1.png`. Pig, hen or cat: `stories/animals-2.png`. Child or clown: `pieces/people.png`. Crab, cub or doe: `pieces/animals-4.png`.
- Owl: the grown one in `wood/creature-owl.png`. Duck, goat, crow, bee or hedgehog: the grown one, on the right, in its sheet in `creatures/`. Fox: the grown ones in `creatures/creature-foxes.png`.
- Horse, bird, goose, turkey, girl or cook: `pieces/animals-5.png` and `pieces/people-3.png`. Moose: the grown one in `creatures/creature-moose.png`.
- Fawn, newt, magpie, badger, giraffe, rabbit or tiger: the grown one in its sheet here, once you have made it.
- Pool, barn: `places/more-6.png` and `places/more-5.png`. Slide: `places/ride-2.png`. Train and tree: `places/more-3.png`. Tent: `places/more-1.png`. Car: `pieces/colors-13.png`. Boat: `pieces/colors-10.png`. Drum: `pieces/things-5.png`. Horn: `pieces/things-7.png`. Ball: `pieces/colors-9.png`. Bell: `pieces/colors-7.png`.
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

- creatures/creature-koi.png: a plump koi, white with orange and black patches, two short whiskers and flowing fins. It stands on its lower fins, with no water. Give it a gray stitched edge.
- creatures/creature-fawn.png: a slim, light tan fawn with big ears and cream spots on its back, plainly smaller and paler than the grown doe in `pieces/animals-4.png`; no antlers.
- creatures/creature-walrus.png: a round, soft brown walrus with a cream muzzle, stitched whiskers and two short, blunt cream tusks. It sits up on its flippers.
- creatures/creature-newt.png: a small, slim, bright orange newt with a long tail, a cream belly and a few plum dots, standing on its back legs, plainly not a frog.
- creatures/creature-magpie.png: a black and white magpie with a long, shiny blue-black tail, plainly different from the plain black crow in `creatures/creature-crow.png`.
- creatures/creature-nuthatch.png: a small, plump bird with a slate blue back, a warm apricot belly and a dark stripe across its eye.
- creatures/creature-badger.png: a stout gray badger with a white face, two bold black stripes over its eyes and round ears, plainly different from the skunk.
- creatures/creature-mice.png: two gray mice side by side, holding paws, each like the mouse in `stories/animals-1.png`. Hatching: both in one egg. Baby: both small.
- creatures/creature-giraffe.png: a tall mustard giraffe with rust-brown patches, two short knobbed horns and a long neck.
- creatures/creature-rabbit.png: a soft, warm brown rabbit with long upright ears, a cream belly and a round cream tail.
- creatures/creature-tiger.png: a chubby, friendly orange tiger with soft black stripes, a cream muzzle and a closed, stitched smile. No teeth and no claws.
- creatures/creature-agouti.png: an agouti, a small furry animal: glossy reddish-brown fur, small round ears, slim legs and hardly any tail, plainly not a mouse, a rat or a rabbit.

## Part 2: pieces (13 images)

Cut-out sheets, 1536 x 1024, on a plain pure white background with no scenery and no shadow on it. **The things stand in two rows**, in the order
given: the upper row from left to right, then the lower row. The app's tool cuts first between the rows and then between the things, so:

- leave a clear, straight band of white, at least 60 pixels tall, right across the sheet between the two rows,
- leave at least 40 pixels of white between neighbors in a row, and at the edges of the sheet,
- make each thing as large as that allows, with nothing cropped or touching.

Every outline is complete and crisp, with no loose fibers. Anything white or pale is a warm off-white with a gray or mustard stitched edge all round, so that it stands out from the background.

### Animals, people and things: four in each row, but two in the upper row of people-4 and asleep-2, and three in that of colors-17

Animals and people sit or stand facing us, full body, happy, with their hands or paws free, unless the line says otherwise. Where a line says "exactly that" thing in another color, only the color differs.

- pieces/animals-6.png: upper row: a proud, friendly brown hawk with a cream speckled chest and a short curved beak, plainly different from the owl and the crow; a small, bright blue bird with a rusty orange chest, plainly deeper blue than the pale bird in `pieces/animals-5.png`; a tiny sandy gerbil with big dark eyes and a long tufted tail, plainly not a mouse; a small gray striped kitten with a big head, plainly younger than and a different color from the cat. Lower row: a small floppy-eared puppy, cream with one brown ear, plainly different from the dog; the grown camel from `creatures/creature-camel.png` seen from the side, standing on all four legs, with a plum blanket that makes the top of its back broad and FLAT; a round, shiny plum bicycle helmet with mustard stripes and a chin strap; a whole round green melon with darker stripes.
- pieces/people-4.png: two in the upper row and four in the lower. Upper row: a boy with short curly dark brown hair, brown skin, a green striped shirt and blue shorts, plainly different from the kid in dungarees and the girl; a grown cowboy with a brown mustache, a plum neckerchief, a tan vest and boots, and NO hat. Lower row: an older lady with a white bun, light brown skin, round glasses and a long mustard dress; a chunky, friendly robot of pale maple blocks with round dark eyes, a stitched smile and one bobble on its head; a hand puppet of a green dragon with button eyes, a felt smile and an empty sleeve at the bottom, plainly a toy; a neat pile of toys in one solid shape: a ball, a block, a small train and a spinning top.
- pieces/asleep-1.png: everyone here is fast asleep and smiling, eyes shut as two curved stitches, curled up or lying with the head on the paws, so that the shape is plainly not that of someone sitting up. Upper row: the fox; the frog; the owl, sitting low and round with its head sunk into its feathers and both eyes shut; the cub. Lower row: the crab, flat, with its claws folded under its chin; the kitten; the puppy; the pig.
- pieces/asleep-2.png: two in the upper row and three in the lower. Upper row: the tiger and the cook, both fast asleep and smiling, eyes shut as two curved stitches: the tiger curled up, the cook sitting on the ground, leaning to one side with the head resting on folded hands. Lower row: a bright yellow lemon with a pointed end; a golden-brown blueberry muffin in a mustard paper cup, with a plain round top and no swirl, plainly not the cupcake; exactly that muffin all red.
- pieces/colors-15.png: upper row: one big, thick, round gold coin with a plain leaf pressed into it and no numbers; exactly that coin in red; one thick drinking straw with red and cream stripes and a bend near the top (it looked like a candy cane, so the app uses the blue one in `pieces/colors-21.png`); a wide, triangular plum shawl with fringes, spread out, plainly not a scarf. Lower row: one fat stick of white chalk with a gray stitched edge; exactly that chalk in green; exactly that chalk in red; the clock from `pieces/tools-2.png` in the same shape, all green, no numbers.
- pieces/colors-16.png: upper row: a short glass salt shaker with a silver top with holes, full of white salt, no letters; one big brown walnut in its wrinkled shell; a close group of a red apple, a yellow banana and a green pear, sewn into one solid shape; a white glue bottle with an orange pointed cap, no letters, with one drop at the tip. Lower row: a suit of jacket and long pants, shown whole with nobody in it, blue; exactly that suit in red; the skirt from `pieces/colors-13.png` in the same shape, blue; the brimmed hat of `red-hat` in `pieces/colors-6.png` in the same shape, all blue.
- pieces/colors-17.png: three in the upper row and four in the lower. Upper row: the horn from `pieces/things-7.png` in the same shape, all blue; the kite from `pieces/toys-2.png` in the same shape, all blue; the key from `pieces/things-7.png` in the same shape, all blue. Lower row: a whole round pie with a golden lattice top and red filling, in a shallow dish; one big round cookie with chocolate chips; a long necktie with its knot, red; exactly that tie in green.
- pieces/colors-18.png: upper row: the tie from `pieces/colors-17.png` in blue; one big square felt patch with bold cream stitches round its edge, red; exactly that patch in green; exactly that patch in blue. Lower row: the rose used in the app, from `stories/things-2.png` if it is there, in the same shape with green petals; the bell from `pieces/colors-7.png` in the same shape, all blue; the scarf from `pieces/colors-13.png` in the same shape, green; a round badge with a scalloped edge and two short ribbons below, gold, with a plain star and no letters.
- pieces/colors-19.png: upper row: exactly the badge from `pieces/colors-18.png` in blue; three square pieces of dark brown fudge stacked in a small pile; a glass bottle of milk with a wide neck and a blue cap; a thick mustard pencil with a sharp tip and a pink eraser. Lower row: exactly that pencil in blue; exactly that pencil in red; the spoon from `pieces/things-7.png` in the same shape, blue; the bike from `pieces/toys-2.png` in the same shape, all green.
- pieces/colors-20.png: upper row: a neat round mound of white rice with a few loose grains sewn to it and a gray stitched edge; a small carton of orange juice with a straw and a plain picture of an orange, no letters; one big cut gem, wide at the top and pointed below, red; exactly that gem in green. Lower row: one whole orange with a small green leaf; one thick knitted mitten with a cuff, red; exactly that mitten in blue; a big horseshoe magnet, plum with silver tips.

The app also puts an animal or a person in, or on, some of these: someone sits on the camel's blanket. So keep that top clear.

### Places: three in each row

The app puts an animal in, or on, each of these. So where the list says OPEN, make the opening big, facing us, plainly dark or empty inside, with a clear front rim that is one smooth line. Where it says FLAT, make the top wide, flat and clear, seen from slightly above. Nothing and nobody in or on them.

- places/more-8.png: upper row: a long maple planter box, OPEN at the top and full of dark brown soil, seen from slightly above, with a straight front board; nothing growing in it; a neat, bright green lawn with mown stripes and a tiny white picket fence along the back, the grass in front wide and FLAT; a pale gray sidewalk of square slabs with a strip of grass along the back, seen from slightly above, wide and FLAT, plainly not the street in `places/more-5.png`. Lower row: a thick, curling green beanstalk with big leaves, its top one huge, wide, level leaf, FLAT; a golden field of tall wheat with a clear, straight front edge, so that someone can stand in it up to the knees; a low maple hutch with a round doorway, some straw and a wide FLAT roof.
- places/more-9.png: upper row: a little kitchen like a stage set, with a stove and shelves along the back wall and at the sides, a wide OPEN floor in front and plenty of empty room in the middle; a low maple bridge with a gently curved, nearly FLAT top and no rail in front, over a thin blue stream; a pale blue fridge with its door swung wide OPEN to one side and one big, empty, softly lit space inside. Lower row: a wide log lodge with a green roof and a very big OPEN doorway, pale golden inside instead of dark, plainly bigger than the hut; a short, straight maple fence with a wide FLAT top rail; a wide, smooth, pale blue sheet of ice, seen from slightly above, with a little snow round it, FLAT.
- places/more-10.png: upper row: a low, round maple stage with a wide FLAT floor and plum curtains only at the two sides; a big woven basket, OPEN wide at the top, with no handle; a square red and cream checked napkin lying FLAT, seen from slightly above. Lower row: a red wagon seen from the side with four maple wheels, high sides and a wide OPEN top, a handle at one end; a small, dark brown log cabin with a chimney and a very big OPEN doorway, pale golden inside, plainly smaller and darker than the lodge; a wide blue river curving between two green banks with a few tall reeds at the back, seen from slightly above, with a smooth front bank.

## Part 3: sentence cards (25 images)

Each image is a set of cards for one sentence, in a grid. The app cuts it into single cards. **The grid must be exact:**

- A set of four is 1024 x 1024 or larger, square, two cards across and two down.
- Between the cards runs a straight, plain, pure white gap about 24 pixels wide, all the way across and all the way down. All cards are square and the same size. No frame, no rounded corners and nothing crossing a gap.
- The numbers below give the order: along the top row from left to right, then along the bottom row. Never write a number in the picture.

In every set:

- Make the who and the what very large and plain, on a simple meadow of green felt with a pale blue felt sky and almost nothing else, unless the line says otherwise.
- Keep the same view, place, size and light in all the cards of a set. Only what the line says may differ, and that difference must be easy to see at the size of a thumb.
- Everyone is happy. Sleepers smile with their eyes shut. Singers have wide open mouths and stand tall.

"The child" is always the kid in dungarees.

"The boy and the goose point at the moon."
- cards/oi-9.png, a set of four:
  1. the boy and the goose stand side by side on the meadow at night and point up at a big cream moon, the boy with his arm and the goose with its wing.
  2. the same with the girl instead of the boy.
  3. the first again with the goat instead of the goose, pointing with a hoof.
  4. the boy and the goose point up at one big golden star; no moon.

"The cowboy can join the goose in the pool."
- cards/oi-10.png, a set of four:
  1. the cowboy steps smiling into a round blue swimming pool where the goose already sits and waves to him.
  2. the same with the cow instead of the cowboy.
  3. the first again with the moose instead of the goose.
  4. the cowboy climbs smiling into a small red open-topped car where the goose already sits and waves to him; no pool.

"The fawn can yawn on the lawn."
- cards/aw-9.png, a set of four:
  1. the fawn stands on a neat green lawn with a small white fence and gives a huge, sleepy yawn, mouth wide open.
  2. the same with the frog instead of the fawn.
  3. the fawn jumps high over the same lawn, all four feet off the ground, mouth shut in a smile.
  4. the fawn sits up in a maple bed with a plum blanket and gives the same huge yawn; no lawn.

"The kid can draw a hawk."
- cards/aw-10.png, a set of four:
  1. the child draws a brown hawk with a crayon on a big sheet of paper on an easel. The hawk is only on the paper.
  2. the same with the cook instead of the child.
  3. the child holds out a handful of seeds to the real brown hawk, which stands on the grass and eats; no easel.
  4. the child draws a small red house on the same paper; no hawk.

"The duck and the fawn walk on the beach."
- cards/al-9.png, a set of four:
  1. the duck and the fawn walk side by side along pale sand beside blue water, each with one foot lifted.
  2. the same with the dog instead of the duck.
  3. the first again with the frog instead of the fawn.
  4. the duck and the fawn nap side by side on the same sand, lying down, eyes shut and smiling.

"The cow can talk to the owl on the sidewalk."
- cards/al-10.png, a set of four:
  1. on a pale gray sidewalk of square slabs, the cow talks merrily to the owl, face to face, mouth open and one hoof raised. Both stand still.
  2. the same with the crow, large, instead of the cow.
  3. the first again with the goat instead of the owl.
  4. the cow runs along the sidewalk toward the owl, legs stretched wide, mouth shut in a smile; the owl waits at the far end with open wings.

"The goose threw the ball to the newt."
- cards/ew-9.png, a set of four:
  1. the goose has just tossed a red ball, which is in the air on its way to the newt, who holds up both arms to catch it. Both laugh.
  2. the same with the goat instead of the goose.
  3. the first again with a small gold bell in the air instead of the ball.
  4. the first again with the grown moose instead of the newt.

"The pig and the cow chew fruit."
- cards/ew-10.png, a set of four:
  1. the pig and the cow sit side by side at a small maple table with a bowl of fruit and chew happily, cheeks full, each holding a bitten apple.
  2. the same with the boy instead of the pig.
  3. the first again with the cook instead of the cow.
  4. the pig and the cow sit at the same table with the same bowl and draw the fruit with crayons on two sheets of paper; mouths shut in a smile.

"The magpie can bake a pie."
- cards/ie-9.png, a set of four:
  1. the magpie, in a small apron, slides a round pie with a lattice top into an open oven.
  2. the same with the mouse, large, instead of the magpie.
  3. the magpie sits at a maple table and eats a big slice of the same pie with a fork; no oven.
  4. the magpie, in the same apron, slides a tall pink cake into the same oven; no pie.

"The goat and the cook run in the field."
- cards/ie-10.png, a set of four:
  1. the goat and the cook run side by side through a golden field of wheat, legs stretched wide, laughing.
  2. the same with the cow instead of the cook.
  3. the goat and the cook sleep side by side, lying down in the same field, eyes shut and smiling.
  4. the goat and the cook run side by side through a big red barn with straw on the floor; no field.

"The dog can catch the ball in the kitchen."
- cards/tch-9.png, a set of four:
  1. in a small kitchen with a stove and shelves, the dog leaps up and catches a red ball in its front paws.
  2. the same with the frog instead of the dog.
  3. the first again with one red rubber boot, falling gently into its paws, instead of the ball.
  4. the dog kicks the red ball along the kitchen floor with a back foot; the ball rolls away from it.

"The boy can stretch in the kitchen."
- cards/tch-10.png, a set of four:
  1. in a small kitchen with a stove and shelves, the boy stands on his toes and stretches both arms high over his head, eyes half shut and smiling, mouth closed.
  2. the same with the cub instead of the boy.
  3. the boy stands in the same kitchen, arms out to the sides, and sings with his mouth wide open.
  4. the boy stands up to his waist in a round blue swimming pool and stretches both arms high; no kitchen.

"The badger can nudge the ball to the hedgehog."
- cards/dge-9.png, a set of four:
  1. the badger gently pushes a big red ball with its nose along the grass to the hedgehog, who waits with open arms.
  2. the same with the pale blue bird, large, instead of the badger.
  3. the first again with a square maple box instead of the ball.
  4. the first again with the horse instead of the hedgehog.

"The hedgehog and the badger eat fudge on the bridge."
- cards/dge-10.png, a set of four:
  1. the hedgehog and the badger sit side by side on a low maple bridge over a thin blue stream, each eating a square piece of dark brown fudge.
  2. the same with the child instead of the badger.
  3. the first again with a red apple and a yellow banana instead of the fudge.
  4. the hedgehog and the badger sit side by side in a red boat on calm water, each eating a square piece of fudge; no bridge.

"The nice dog and the mice dance on the ice."
- cards/soft_c-9.png, a set of four:
  1. the dog and the two mice dance on pale blue ice with snow round it, arms up and each on one foot, mouths shut in big smiles.
  2. the same with the pig instead of the dog.
  3. the first again with two ducks instead of the mice.
  4. the dog and the two mice stand still in a row on the same ice and sing, mouths wide open and arms by their sides.

"The goat can race the mice to the fence."
- cards/soft_c-10.png, a set of four:
  1. the goat and the two mice run a happy race across the grass, side by side, toward a maple fence just ahead. All laugh.
  2. the same with the frog instead of the goat.
  3. the first again with two ducks instead of the mice.
  4. the goat and the two mice run toward a red slide just ahead; no fence.

"The giraffe and the gerbil sing on the stage."
- cards/soft_g-9.png, a set of four:
  1. the giraffe and the gerbil stand on a low round maple stage with plum curtains and sing, mouths wide open.
  2. the same with the goat instead of the giraffe.
  3. the first again with the goose instead of the gerbil.
  4. the giraffe and the gerbil nap side by side on the same stage, lying down, eyes shut and smiling.

"The gerbil can hold a large gem."
- cards/soft_g-10.png, a set of four:
  1. the gerbil stands and holds up with both arms a red gem that is as big as itself, laughing.
  2. the same with the girl instead of the gerbil. The gem is as big as in the first card.
  3. the gerbil holds up a tiny red gem between its two paws.
  4. the gerbil holds up a gold bell that is as big as itself; no gem.

"The rabbit and the kitten have a picnic."
- cards/rabbit-9.png, a set of four:
  1. the rabbit and the kitten sit on a red and cream checked cloth on the grass with a basket, sandwiches and apples, and eat.
  2. the same with the goat instead of the rabbit.
  3. the first again with the puppy instead of the kitten.
  4. the rabbit and the kitten nap side by side on the grass on one plum cushion, eyes shut and smiling; no cloth, no basket and no food.

"The puppy can play tennis with the rabbit."
- cards/rabbit-10.png, a set of four:
  1. the puppy and the rabbit, each with a small racket, hit a yellow tennis ball over a low net between them, laughing.
  2. the same with the pig instead of the puppy.
  3. the puppy and the rabbit sit at a small maple table and hold fans of cards with plain colored shapes on them; no net and no rackets.
  4. the first again with the cook instead of the rabbit.

"The robot and the tiger play music."
- cards/tiger-9.png, a set of four:
  1. the robot plays a red drum and the tiger plays a gold horn, side by side, both merry. Draw no music notes.
  2. the same with the rabbit instead of the robot.
  3. the first again with the turkey instead of the tiger.
  4. the robot and the tiger, each with a small racket, hit a yellow tennis ball over a low net between them; no drum and no horn.

"The pilot and the baby wave from the plane."
- cards/tiger-10.png, a set of four:
  1. a small, chubby red plane stands on the grass with two open seats. The pilot, in a brown cap with goggles pushed up on it, and a round, laughing baby in a yellow sleepsuit sit in it and wave at us.
  2. the same with the cook instead of the pilot.
  3. the first again with the puppy instead of the baby.
  4. the pilot and the baby lean out of the big window of a red steam train standing still and wave at us; no plane.

"The dog ran around the tree."
- cards/a_start-8.png, a set of four:
  1. seen from slightly above, the dog runs in a ring round a big green tree. A curved line of small paw prints on the grass shows the way it came, all the way round the trunk.
  2. the same with the frog instead of the dog.
  3. the dog runs merrily up a sturdy, wide, sloping tree trunk, close to the ground, toward its leaves; no ring of paw prints.
  4. the first again with a mustard tent instead of the tree.

"The bee can fly around the rose."
- cards/a_start-9.png, a set of four:
  1. the bee, large, flies in a ring round one tall red rose. A dotted line of small stitches shows its way, a full loop round the flower.
  2. the same with the crow instead of the bee.
  3. the bee flies clearly below the big red bloom of the same tall rose, close to the grass and beside the stem; no loop and no stitches.
  4. the first again with a big gold bell on a post instead of the rose.

"The mouse ran across the bridge."
- cards/a_start-10.png, a set of four:
  1. the mouse, large, runs along the top of a low maple bridge from one green bank to the other, over a thin blue stream.
  2. the same with the moose instead of the mouse.
  3. the mouse runs along a dry path of flat stones under the same bridge; nobody on top.
  4. the mouse runs along pale sand beside wide blue water; no bridge.

## Check each picture

Open every image and look at it before you keep it. Make it again, up to three tries, if it has any lettering, a missing or
extra animal, person or thing, things touching or cropped on a cut-out sheet, a background that is not plain white there,
cards in the wrong order, a gap that is not straight and white, two cards in a set that a child could not tell apart,
someone who does not match their sheet, or anyone who looks sad, scared or cross. Keep the best try, and say in the pull
request what is still wrong with it.

## Finish

- Save every image as PNG with the names above, moving them from wherever your image tool puts them.
- Add `docs/art/lessons-43-to-54-made.md` with the image model you used and anything you changed from these instructions.
- Pull request title: "Add the pictures for lessons 43 to 54". Its description starts with how many of the 50 images are made and which are missing. Then it shows them by part, each as a plain link to its file, `https://github.com/aubreyarcangel/storywood/blob/art/lessons-43-to-54/docs/art/` followed by its path above. Do not use raw.githubusercontent.com addresses: they stop working in a private repository. List anything that is still wrong.
- Last, reply with the pull request link, how many images are made, and whether to run this again.
