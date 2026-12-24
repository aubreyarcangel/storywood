# The next pictures

Instructions for an agent that can make pictures and open a pull request: the four newer stories, the pieces and whole
pictures for the sentences, and the creatures for patterns 7 to 12. It is 131 pictures, so it is written to be run more than
once: each run makes what is still missing. The words these show are all approved by the owner. The creatures are a proposal.

The owner pastes this:

```text
In the repository aubreyarcangel/storywood, fetch the branch claude/project-thread-nlkaau and read docs/art/next-pictures.md on it. Follow it from start to finish without asking me questions. If some of the pictures already exist from an earlier run, carry on and make the ones that are missing.
```

The rest of this file is for the agent making the pictures.

## First, check

Confirm you can generate images here (use `$imagegen` if you have it) and can push to the repository. If either is not
possible, stop and say which. Do not draw the pictures with code, SVG or placeholders.

## About the project

Storywood is a phonics and reading app for children in kindergarten to second grade, used mostly on an iPad. A child reads
words, sentences and stories, and the pictures come after the reading: as a reward for a story, and as four small cards to
choose from for a sentence. Everything is warm, kind and funny: nothing scary, sad, angry or mean, and nobody hurt, stuck
or left out.

## Git, and how to carry on

- Work on the branch `art/next-pictures`. If it exists, carry on from it. If not, start it from `claude/project-thread-nlkaau`.
- Every path below is inside `docs/art/`. First make everything under "Make these again", **even though those files already exist**: for them, a file being there does not mean finished. After that, a picture is finished when its file is there and pushed, so make only what is missing.
- These instructions can change between runs. Always follow the newest copy, on `claude/project-thread-nlkaau`: `git fetch origin claude/project-thread-nlkaau`, then `git show FETCH_HEAD:docs/art/next-pictures.md`. The copy on `art/next-pictures` is older and has no list of pictures to make again.
- Commit and push after every group, so that nothing is lost if you are stopped.
- At the end of the first run, finished or not, open one pull request from `art/next-pictures` into `claude/project-thread-nlkaau`. On later runs, update it. Do not merge it.
- Change nothing else in the repository.

## Make these again

The first run made all of these, and something in each has to change. Replace every one. Keep everything that is not mentioned as it is: attach the picture that
exists as a reference. Save the new one over the old one. Then list it under "Made again" in `next-pictures-made.md`, and on a
later run leave out only what is already listed there. If "Made again" is not in that file yet, none of these are done.

1. `stories/things-3.png`: two changes, and both are in its line in Part 1. The bus must be long, with a row of windows, because it now differs from the van only in color and a child has to tell them apart. The shed must look like a garden shed and not like a cupboard.
2. `stories/hop-in-1.png` to `stories/hop-in-5.png`: the same scenes with the new long bus.
3. `places/homes-1.png`: only the shed changes, to match the new one, with its door open.
4. `stories/the-note-7.png`: the shed is the green one with the pointed roof from `stories/the-note-6.png`, with its door open.
5. `stories/the-note-8.png` and `stories/the-note-9.png`: the friends wear the party hats they have on page 7: pig plum, cow mustard, mouse pale blue. The fox's stays red.
6. `stories/the-note-10.png`: the fox's hat is red, the pig's plum, the cow's mustard and the mouse's pale blue.
7. `sentences/dog-can-dash-to-shed.png` and `sentences/pig-can-dash-to-shed.png`: the shed is the new one from `stories/things-3.png`.
8. `stories/snake-at-the-shop-8.png`: the dog is in the rug, rolled up in it with only its happy face and front paws showing, still rolling, while the snake cheers.
9. `creatures/creature-moth.png`: a moth's face with no beak, as its line in Part 2 now says. It looks like the owl.
10. `sentences/duck-sat-with-moth.png` and `sentences/chimp-sat-with-moth.png`: the moth becomes the new one from item 9.
11. `pieces/food-2.png`: only the tin can changes, to shiny metal. It looks like a spool of thread.
12. `sentences/duck-can-lick-rose.png`: the duck licks a rose that is still growing on the bush, leaning in with both wings down. It holds nothing, because holding a picked rose is what `duck-can-pick-rose.png` shows.

Then make the one picture that is new since the first run: `places/hive.png`, in Part 2.

## Look

A photograph of a handmade miniature set. Animals, people, trees, grass and hills are thick wool felt with visible stitches.
Trunks, furniture, buildings and vehicles are smooth, chunky, carved maple wood, painted where a color is given. Soft
daylight from the left. Spruce green, plum, sky blue, mustard and natural maple.

Attach reference images to every picture, and match their style, materials, colors and light. If your image tool takes only a
few references, join several into one contact sheet, and keep that sheet out of the repository.

- Always: `looks/felt/a-wood.png`.
- Mouse, dog, cow or frog: `stories/animals-1.png`. Pig, hen, fox or cat: `stories/animals-2.png`.
- Snake: the grown one, on the right, in `wood/creature-snake.png`. Owl: the grown one in `wood/creature-owl.png`.
- Duck, chick, moth or mule: the grown one in its sheet in `creatures/`, once you have made it.
- Rat, bat, fish or chimp: `pieces/animals-3.png`. Man, kid, clown or king: `pieces/people.png`.
- Cake, dish, rope, hat: `stories/things-1.png`. Box, log, net, bone, bed: `stories/things-2.png`.
- Anything else that is on one of your own sheets: that sheet.

An animal, person or thing must look exactly the same in every picture: same colors, markings and size next to the others.

## Rules

- The repository is public. Put no person's name, no school and nothing about any real child in files, commits or the pull request.
- No words, letters, numbers, speech bubbles, logos, watermarks or borders in any picture. Notes, signs, labels, clocks and shop fronts have none either.
- People are simple felt dolls and look like no real person. Do not imitate a named artist, studio, book, toy or film.
- Show only the animals, people and things a line names.

## Cut-out sheets

Every sheet is 1536 x 1024 on a plain pure white background, with no scenery and no shadow on the background. The things
stand in one row, in the order given, well apart, none touching, nothing cropped, with complete, crisp outlines, no loose
fibers and no see-through gaps that are not needed. All are seen from the same slightly raised angle, and are large and plain enough to
tell apart at the size of a playing card. Pale things need a slightly darker stitched edge so that they stand out from the white.

## Part 1: four stories

Two cut-out sheets first:

- stories/things-3.png: a small red felt bug with dark spots and a happy face; a long mustard-yellow bus seen from the side, with a row of four big open windows, an open door at the front and a flat roof; a short sky blue van seen from the side, half as long as the bus, with one very large open window and a flat roof; a small green garden shed with a pointed, gently sloping roof and one shut maple door, the same as the shed in `stories/the-note-6.png` but with no ribbon or note.
- stories/things-4.png: the green snake with mustard spots, happy; a big red felt robe with no hanger, standing open at the neck as if someone could pop up out of it; a brown felt rug lying flat; a red rose with a stem and two leaves.

Then the pages. Each is 1536 x 1024 and fills the whole picture, with no white background. Keep the action in the middle,
because the edges may be cropped. The bug is tiny, the mouse is small and the cow is the biggest.

Got You! A friendly game of hide and seek. A cozy maple bedroom and a sunny yard, each the same whenever it appears.
- stories/got-you-1.png: in the bedroom, the giggling cat peeks out from under the covers of the bed.
- stories/got-you-2.png: in the yard, the playful dog trots up to the parked van. No cat.
- stories/got-you-3.png: the dog looks into the open, empty van, smiling. No cat.
- stories/got-you-4.png: in the bedroom, the dog bounds up to the bed, where the covers have a round lump the size of the cat. The cat itself is hidden.
- stories/got-you-5.png: the cat pops out of the covers and the cat and the dog laugh together.

Hop In! A sunny lane with green hills, and the same long yellow bus on every page.
- stories/hop-in-1.png: the cheerful hen climbs into the empty bus.
- stories/hop-in-2.png: the fox takes the seat next to the hen in the bus, both smiling.
- stories/hop-in-3.png: the tiny bug on the lane waves up at the open bus door. The hen and the fox look out, pleased.
- stories/hop-in-4.png: the hen holds out a wing from the bus door to welcome the bug.
- stories/hop-in-5.png: the hen, the fox and the bug sing together in the bus.

Snake at the Shop. A bright little clothes shop with a maple counter, the same on every page. Both animals are playful throughout, and the snake's happy face always shows.
- stories/snake-at-the-shop-1.png: the dog, behind the counter, greets the smiling snake.
- stories/snake-at-the-shop-2.png: the big red robe has landed over the snake, so that only its happy face shows. The dog grins.
- stories/snake-at-the-shop-3.png: the snake sits up tall inside the red robe, which looks just like a small red tent.
- stories/snake-at-the-shop-4.png: the snake grins out from under a very big mustard hat, like someone looking out of a cave. The robe is put away.
- stories/snake-at-the-shop-5.png: the snake merrily rolls itself up in the flat brown rug while the dog watches.
- stories/snake-at-the-shop-6.png: the snake lies in the rolled brown rug, looking just like a hot dog in a bun, with its happy face at one end.
- stories/snake-at-the-shop-7.png: the dog points at itself and laughs. The snake, still in the rug, laughs too.
- stories/snake-at-the-shop-8.png: now the dog rolls up in the brown rug while the snake, out of it, cheers.
- stories/snake-at-the-shop-9.png: the dog beams out of the end of the rolled-up rug, and the snake looks at it, curious and happy.
- stories/snake-at-the-shop-10.png: the dog in the rug and the snake beside it laugh together.

The Note. A trail of notes that leads to a party. A cozy house, a garden gate, a rose bush, a log and a small green shed, all in one sunny garden. Every note is a small cream felt square, blank or with only a stitched heart.
- stories/the-note-1.png: the fox on the doorstep of the house looks at a note pinned to the wall.
- stories/the-note-2.png: the fox finds a second note tied to the garden gate.
- stories/the-note-3.png: the fox hops up to one big red rose with a note on its stem.
- stories/the-note-4.png: beside the log, the fox lifts a red party hat out of a box that sits in freshly dug earth.
- stories/the-note-5.png: the fox, now wearing the red party hat, looks at the next note, beside the open box.
- stories/the-note-6.png: the fox in its red hat looks at a note on the shut door of the shed, which has ribbons on it.
- stories/the-note-7.png: the shed door is open and the pig, the cow and the mouse tumble out in party hats, laughing. The fox is delighted.
- stories/the-note-8.png: the cow holds a big frosted cake with a little sugar fox on top. The pig, the mouse and the fox in its red hat look on happily.
- stories/the-note-9.png: the fox, the pig, the cow and the mouse eat cake in the garden, and the mouse has a dab of icing on its nose and is laughing.
- stories/the-note-10.png: the fox holds up a note with a stitched heart to its beaming friends, the pig, the cow and the mouse.

## Part 2: creatures

One cut-out sheet for each. Every sheet shows the same creature three times, left to right, exactly as
`wood/creature-cat.png` does (attach it): hatching from the lower half of a cream egg with plum spots, then as a baby at about
two thirds of the grown height, then grown. All are happy and face us, and stand on the same line.

- creatures/creature-duck.png: a yellow duck with an orange bill.
- creatures/creature-chick.png: a round, fluffy, pale yellow chick with a tiny orange beak, plainly different from the duck.
- creatures/creature-moth.png: a plump, friendly moth with big soft plum and mustard wings and feathery feelers. It has a round insect face with big eyes and a small smile, and no beak, so that nobody takes it for the owl.
- creatures/creature-hedgehog.png: a hedgehog with soft, rounded brown felt spikes and a cream face.
- creatures/creature-kingfisher.png: a bright blue and orange kingfisher with a long beak.
- creatures/creature-mule.png: a gray-brown mule with long ears and a short dark mane.

## Part 3: pieces for the sentences

### Things, animals and people

Animals and people sit or stand facing us, full body, happy, with their hands or paws free.
- pieces/animals-3.png: a brown rat with a long tail, plainly different from the small gray mouse; a purple-gray bat with open wings; an orange fish; a brown chimp.
- pieces/people.png: four felt dolls: a man in a green sweater, a kid in dungarees with short curly hair, a clown with a red nose and a colorful suit, a king in a plum robe and gold crown. Give each doll a different skin tone and different hair.
- pieces/food.png: a baked ham, a jar of red jam with no label, an orange yam, a purple grape, a golden potato chip.
- pieces/food-2.png: a lime, a shiny silver metal tin can with ridges round it and no label, a cream note with a small stitched heart, an open map with only felt hills, a path and a tree on it.
- pieces/clothes.png: a blue cap with a brim, a plum cape, a red party gown, a gold crown, a striped sock.
- pieces/tools.png: a handheld folding fan, a black frying pan seen from slightly above, a blue pen, a safety pin that is closed, a roll of mustard tape.
- pieces/tools-2.png: a wooden rake, a striped walking cane, a brass lock, a round clock with dots instead of numbers, a short stick.
- pieces/toys.png: a spiral sea shell, a toy sailing ship, a wooden toy block with a star on it, a blue cube, a green cardboard tube.
- pieces/toys-2.png: a bright kite with a tail, a red bike seen from the side, a gold ring with a blue stone, a silver flute.
- pieces/colors-1.png: an all-black cat, an all-brown cat, a red cat, a wet orange cat with damp fur and a few blue drops. All four are the cat from the reference in the same pose.
- pieces/colors-2.png: an all-black dog, an all-brown dog, a red dog, a wet cream-and-brown dog with a few blue drops. All four are the dog from the reference in the same pose.
- pieces/colors-3.png: an all-black chimp, a light brown chimp, a brown chick, a wet yellow chick with a few blue drops.
- pieces/colors-4.png: a pig with a pink bow and big sparkling eyes, a yellow chick with a pink bow and big sparkling eyes, a red fish, a red dish.
- pieces/colors-5.png: a red cube, a black cube, a red cardboard tube, a red cup, a red pen.
- pieces/colors-6.png: a red sun hat, a red toy sailing ship, a red coiled jump rope, a very long narrow blue robe with no hanger.
- pieces/sizes-1.png: a very thick coiled rope, a very thin coiled rope, a very long rope laid in many loops, a very thick fluffy sock.
- pieces/sizes-2.png: a very thick, short, chunky stick and a very thin, long twig.

### Places

The app puts an animal in, or on, each of these. So where the list says OPEN, make the opening big, facing us, plainly dark or empty inside, with a clear front rim that is one smooth line. Where it says FLAT, make the top wide, flat and clear, seen from slightly above. Nothing and nobody in or on them.
- places/open-1.png: a cloth bag, OPEN at the top; a tin wash tub, OPEN; a white bath with maple feet, OPEN.
- places/open-2.png: a blue cup, OPEN; a plum cooking pot, OPEN; a sun hat turned upside down, OPEN; a maple treasure chest with its lid up, OPEN.
- places/ground-1.png: a round brown mud puddle, a blue lake with a grassy edge, a round hole in a low grassy mound, OPEN. All seen from slightly above.
- places/homes-1.png: a small house with a very wide OPEN doorway and a FLAT-topped roof ridge; a round hut with a straw roof and a very wide OPEN doorway; a small green shed with a pointed roof, the same as the one in stories/things-3.png, with its one door wide OPEN.
- places/homes-2.png: a little shop with a striped awning and one very wide OPEN front; a round gray cave with flowers round its very wide OPEN mouth.
- places/hive.png: one round beehive of coiled golden straw, as wide as it is tall, with a very wide OPEN round doorway in front, dark inside and empty. No bees. A cut-out like the others here.
- places/ride-1.png: a small red plane seen from the side with a big OPEN seat; a blue truck seen from the side with a big OPEN back.
- places/ride-2.png: a sailing ship seen from the side with a big OPEN deck and a low rail; a playground slide seen from the side; a swing with a wide maple seat in its frame.
- places/flat-1.png: a green mat, a cream plate, a gray paving stone, a big rounded boulder with a FLAT top. The first three lie flat, seen from slightly above.
- places/flat-2.png: a plum couch, a maple bench, a fluffy white cloud with a blue stitched edge and a FLAT top.
- places/flat-3.png: a maple garden gate, shut, with a FLAT top rail; a short thick maple pole with a FLAT top; a piece of winding cream path, seen from slightly above.
- places/shut-1.png: the box from stories/things-2.png with its lid shut and FLAT; the treasure chest from places/open-2.png with its lid shut and FLAT; the cloth bag from places/open-1.png lying down, shut and FLAT.

## Part 4: whole pictures for the sentences

These are 1024 x 1024 and fill the whole picture. A child reads the sentence and then picks its picture out of the four in
its group, shown together as small cards. So:

- Make the who and the what very large and plain, on a simple meadow of green felt with a pale blue felt sky and almost nothing else.
- Within a group, keep the same view, place and light. Attach the group's first picture as a reference for the other three. Only what the line says may differ, and that difference must be easy to see.
- Everyone is happy. Sleepers smile.

"The snake ate the cake."
- sentences/snake-ate-cake.png: the snake, with crumbs round its happy mouth, beside a cake with a big bite gone.
- sentences/cat-ate-cake.png: the same with the cat instead of the snake.
- sentences/snake-made-cake.png: the snake in a white baker's hat, proudly beside a whole cake, a mixing bowl and a spoon.
- sentences/snake-ate-grape.png: the snake, happily chewing, beside a bunch of purple grapes with some gone.

"The chimp and the chick munch lunch."
- sentences/chimp-and-chick-munch-lunch.png: the chimp and the chick munch sandwiches at a small maple table.
- sentences/pig-and-chick-munch-lunch.png: the same with the pig instead of the chimp.
- sentences/chimp-and-duck-munch-lunch.png: the same with the duck instead of the chick.
- sentences/chimp-and-chick-make-lunch.png: the chimp and the chick stand at the table putting a sandwich together from bread, lettuce and cheese; nobody is eating.

"The duck can pick a rose."
- sentences/duck-can-pick-rose.png: the duck picks a red rose from a rose bush.
- sentences/pig-can-pick-rose.png: the same with the pig instead of the duck.
- sentences/duck-can-lick-rose.png: the duck leans in and licks a big red rose that is still growing on the bush, its pink tongue out, being silly. Both wings are down and it holds nothing.
- sentences/duck-can-pick-rock.png: the duck picks up a gray rock from a small row of rocks.

"The chimp can ride a bike."
- sentences/chimp-can-ride-bike.png: the chimp rides a bike.
- sentences/cow-can-ride-bike.png: the cow rides the same bike.
- sentences/chimp-can-hide-bike.png: the chimp, a finger to its lips and grinning, has hidden the bike behind a bush that shows only its wheel and handlebar.
- sentences/chimp-can-ride-kite.png: the chimp sits happily on a big flying kite, low over soft grass.

"I like my bike."
- sentences/kid-like-bike.png: the kid hugs their bike, beaming.
- sentences/kid-hide-bike.png: the kid, giggling, hides the bike behind a bush that shows only its wheel and handlebar.
- sentences/kid-like-kite.png: the kid hugs a bright kite, beaming.
- sentences/kid-like-dog.png: the kid hugs the dog, both beaming.

"The king and the chick sing."
- sentences/king-and-chick-sing.png: the king and the chick sing with open mouths, side by side, on a small round stage.
- sentences/cow-and-chick-sing.png: the same with the cow instead of the king.
- sentences/king-and-chimp-sing.png: the same with the chimp instead of the chick.
- sentences/king-and-chick-nap.png: the king and the chick sleep peacefully side by side on a big cushion, eyes shut and smiling.

"The cake is for the king."
- sentences/cake-for-king.png: the king is delighted by a cake with a ribbon in front of him.
- sentences/kite-for-king.png: the king is delighted by a kite with a ribbon in front of him.
- sentences/cake-for-kid.png: the kid is delighted by the cake with a ribbon.
- sentences/cake-for-duck.png: the duck is delighted by the cake with a ribbon.

"The dog hid the bone."
- sentences/dog-hid-bone.png: the dog, grinning, tucks a bone under a small rug; most of the bone still shows.
- sentences/fox-hid-bone.png: the same with the fox instead of the dog.
- sentences/dog-hid-note.png: the same as the first, with a blank cream note instead of the bone.
- sentences/dog-hid-rope.png: the same as the first, with a coiled rope instead of the bone.

"The dog found a mouse."
- sentences/dog-found-mouse.png: the dog has just found the mouse behind a bush in a game of hide and seek; both laugh.
- sentences/cat-found-mouse.png: the same with the cat instead of the dog.
- sentences/dog-found-house.png: the dog has just found a tiny maple house behind the bush, delighted.
- sentences/dog-found-crown.png: the dog has just found a gold crown behind the bush, delighted.

"The dog can dash to the shed."
- sentences/dog-can-dash-to-shed.png: the dog dashes merrily toward a small green shed.
- sentences/pig-can-dash-to-shed.png: the same with the pig instead of the dog.
- sentences/dog-can-dash-to-shop.png: the dog dashes toward a little shop with a striped awning.
- sentences/dog-can-dash-to-ship.png: the dog dashes toward a small sailing ship at the edge of the water.

"A rat and a cat nap."
- sentences/rat-and-cat-nap.png: the rat and the cat nap side by side on a cushion, eyes shut and smiling.
- sentences/bat-and-cat-nap.png: the same with the bat, wings folded, instead of the rat.
- sentences/man-and-cat-nap.png: the same with the man instead of the rat.
- sentences/rat-and-bat-nap.png: the rat and the bat, wings folded, nap side by side on the cushion.

"The dog can dig in the sun."
- sentences/dog-can-dig-in-sun.png: under a big smiling-bright sun, the dog digs in dry sand.
- sentences/pig-can-dig-in-sun.png: the same with the pig instead of the dog.
- sentences/dog-can-run-in-sun.png: under the same big sun, the dog runs across the grass; no digging.
- sentences/dog-can-dig-in-mud.png: the dog, happily muddy, digs in a wet brown mud puddle; no sun in the picture.

"The duck sat with the moth."
- sentences/duck-sat-with-moth.png: the duck and the moth sit side by side on a maple bench.
- sentences/chimp-sat-with-moth.png: the same with the chimp instead of the duck.
- sentences/duck-sat-with-mouse.png: the same with the mouse instead of the moth.
- sentences/duck-sat-with-chick.png: the same with the chick instead of the moth.

"The kid ran down the path with the dog."
- sentences/kid-ran-down-path-with-dog.png: the kid and the dog run together down a winding cream path.
- sentences/chimp-ran-down-path-with-dog.png: the same with the chimp instead of the kid.
- sentences/kid-ran-down-rock-with-dog.png: the kid and the dog run down one big, smooth, low gray rock, safe and laughing; no path.
- sentences/kid-ran-down-path-with-duck.png: the same as the first, with the duck instead of the dog.

"The mule can go up the slide."
- sentences/mule-can-go-up-slide.png: the mule walks up a playground slide, facing the top.
- sentences/snake-can-go-up-slide.png: the same with the snake instead of the mule.
- sentences/mule-can-go-down-slide.png: the mule slides down the slide, facing the bottom, delighted.
- sentences/mule-can-go-up-path.png: the mule walks up a cream path on a green hill; no slide.

"The king and the mule sang a tune."
- sentences/king-and-mule-sang-tune.png: the king and the mule sing with open mouths, side by side, on a small round stage.
- sentences/pig-and-mule-sang-tune.png: the same with the pig instead of the king.
- sentences/king-and-duck-sang-tune.png: the same with the duck instead of the mule.
- sentences/king-and-cow-sang-tune.png: the same with the cow instead of the mule.

## Check each picture

Open every picture and look at it before you keep it. Make it again, up to three tries, if it has any lettering, a missing or
extra animal, person or thing, things touching or cropped on a cut-out sheet, a background that is not plain white there,
someone who does not match their sheet, or anyone who looks sad, scared or cross. Keep the best try, and say in the pull
request what is still wrong with it.

## Finish

- Save every picture as PNG with the names above, moving them from wherever your image tool puts them.
- Add `docs/art/next-pictures-made.md` with the image model you used and anything you changed from these instructions.
- Pull request title: "Add the next pictures". Its description starts with how many of the 131 pictures are made and which are missing. Then it shows them by part, so they can be seen on a phone without opening files. Embed each as a Markdown image whose address is `https://raw.githubusercontent.com/aubreyarcangel/storywood/art/next-pictures/docs/art/` followed by its path above.
- Last, reply with the pull request link, how many pictures are made, and whether to run this again.
