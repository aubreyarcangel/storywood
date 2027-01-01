# The first picture for the first book in chapters

*The Last Bed on the Train* is a book in five short chapters about a hedgehog who is the new conductor on a train with beds. The owner has approved its words, which are in
`content/chapter-books/the-last-bed-on-the-train.json`. It will have 15 pictures, three for each chapter. **The one picture below is made**, and was mended by hand, so make nothing until
this page lists more. The owner looks at it before any other is made, because it sets the look of the train for all the rest. The copy to use is the one on `claude/project-thread-0bd0kf`.

This page is all you need. It is for an agent that can make pictures and open a pull request.

## First, check

Confirm you can generate images here (use `$imagegen` if you have it) and can push to the repository. If either is not possible, stop and say which.
Do not draw the picture with code, SVG or placeholders, and do not make it by recoloring or pasting together pictures that exist.

## Git

- Before the first commit: `git config user.email aubreyarcangel@users.noreply.github.com`. If `git var GIT_AUTHOR_IDENT` or `git var GIT_COMMITTER_IDENT` then shows another
  address, unset `GIT_AUTHOR_EMAIL` and `GIT_COMMITTER_EMAIL`. Never commit with any other address.
- Read this page from the newest `claude/project-thread-0bd0kf` on GitHub, and take the reference pictures from it. Work on a new branch, `art/last-bed-on-the-train`, that starts from it. If that branch is on GitHub already with the picture, stop and say so. Never force-push.
- Push once, when the picture is finished. Every push costs the owner a build.
- Then open a pull request from it into `claude/project-thread-0bd0kf`, as a draft, with the title `Train book pictures: 1 of 15 made`. Do not merge it.
- The repository is public: no person's name, school or anything about a real child in files, commits or the pull request.
- Add only the picture. Change nothing else.

## The look

A photograph of a handmade miniature set, like every picture in the app. Animals, blankets and pillows are thick wool felt with visible stitches in mustard thread. The train is smooth, chunky, carved maple wood.
Faces are round, with dark, shiny eyes, pink cheeks and a small stitched smile. It is night, but the picture is **warm, cozy and easy to see, never dark**: soft golden light from the lamp, and a deep blue sky with a cream moon and a few stars in the windows. No star is in the same window as the moon,
because the two together are a religious symbol, and the far windows have none.

Attach these, all inside `docs/art/`, and match them:

- The style: `looks/felt/a-wood.png`.
- The hedgehog: the grown one, on the right, in `creatures/creature-hedgehog.png`.
- The horse: `references/horse.png`. That one sits. Here the same horse stands on its four legs, as a real horse does.
- A bed: the last thing on the right in `stories/things-2.png`, for how a bed is made. Leave out everything else on that sheet.

## The train car

This is the same in every picture of the book, so make it clear and simple. We look down the inside of one long, wide train car with maple walls, a rounded maple ceiling, a plain cream rug down the middle, and a row of square windows with rounded corners on each side.
Every bed is maple with small wooden wheels under its four legs, a cream pillow and a felt blanket.

- Bed One is nearest to us, on the left, and is the biggest. Its blanket is plum.
- Farther down are four more made-up beds, small with distance: two on the left and two on the right. Their blankets are sky blue.
- **At the far end, in the middle, is the last bed. It is small and as round as a nest, with a yellow blanket.** Nobody is in it, and its blanket looks plain from here. It is small in the picture, and nothing stands in front of it.

## The picture

`docs/art/stories/the-last-bed-on-the-train-1c.png`, 1536 x 1024. It fills the whole picture, with no white background. Keep the hedgehog, the horse and Bed One in the middle, because the edges may be cropped.

It ends chapter 1. These are its words:

> Hedgehog tiptoed up and wrapped a blanket around Horse. But what about Bed One? It had two pillows and a bag on it. So Hedgehog tucked the bag in. "Good night, bag," he said.

What it shows:

- **The horse is fast asleep standing up**, beside Bed One and not in it: four legs straight on the floor, head a little low, eyes shut in two soft, curved lines, and a small, happy smile. It looks comfortable. A soft sky blue blanket lies over its back and shoulders. It has no saddle, no rope and nothing on its face.
- **The hedgehog tucks a bag into Bed One as if the bag were a sleeping friend.** The bag is a big, round, mustard yellow felt travel bag with two handles. It lies on two cream pillows, one flat and one bigger, with the plum blanket pulled halfway up over it. Its handles and top show, so that anyone can see that it is a bag. The bag has no face.
- The hedgehog stands on its back feet beside the bed, with both front paws on the edge of the blanket, and smiles at the bag. It is small, about as high as the horse's knee, and stands on a low maple stool so that it can reach. It wears a flat, round, plain blue conductor's cap with a short brim, and nothing on the cap.
- A small, round, gold lamp glows on the floor beside the stool. It does not hang from anything.

The joke is the bag in the bed and the horse beside it. A child should see both at once.

## Check it, enlarged

Make it again, up to three tries, if any answer is no. Keep the best try, and say in the pull request what is still wrong with it.

1. Is there exactly one horse and one hedgehog, and nobody else? Does the horse have four legs, two ears and one tail, and the hedgehog two arms and two feet, each joined on where it should be?
2. Is the horse plainly asleep and standing, and not in the bed? Does it look happy, and not sad, sick or tied up?
3. Can you tell at once that a bag is in the bed, and not an animal?
4. Are there six beds, with the small, round, yellow one easy to find at the far end?
5. Is it warm and cozy, with nothing scary or dark in the corners or the windows?
6. Is it free of people, letters, numbers, logos, borders, red beside green, candles, and loose bits? Does nothing look like a crown, a cage, bars or a hospital, and is nothing rude as an outline filled in with one color?

At the end, reply with the pull request link, and say in a few lines what you made and anything you are unsure about.
