# Creatures for lessons 2a to 2d

What to make, not a prompt. The owner approved the four animals on 2026-12-24. The grown one of each already exists as a sentence piece in
`src/activities/pieces/pictures/`, so eight pictures are missing: one hatching and one baby for each.

Every picture follows `docs/art/creatures/`: stitched felt, front view, one animal, happy face, plain background that cuts away, nothing else in
the picture and no letters. All three pictures of an animal are drawn to one scale, so that its growing shows.

- **Hatching:** the lower half of the same cream egg as the others, with a zigzag edge. The baby looks out from the chest up, with its front paws or wings on the edge.
  A small cap of shell may sit on its head. It looks pleased and wide awake.
- **Baby:** the whole animal sitting, no shell, about two thirds as tall as the grown one, with a bigger head for its body.

| Lesson | Creature | Grown (`chimp.webp` and so on) | Hatching | Baby |
|---|---|---|---|---|
| 2a, short i | chimp | Copy its colors, face and stitching | A small brown chimp with a tan face and round ears, both hands on the shell's edge | Sits with its feet out in front and its hands on its knees |
| 2b, short o | dog | Cream with brown patches and long brown ears | A cream puppy with one brown patch over an eye, ears folded over the shell's edge | Sits with its tail up and its ears a little too long for it |
| 2c, short u | bear cub | Honey brown with a cream tummy and pink cheeks | A honey brown cub with round ears, two paws on the edge | Sits with the soles of its feet showing |
| 2d, short e | hen | White with a red comb and yellow beak | A yellow chick with a tiny red comb, one wing up | A young white hen with a small comb and short wings, plainly not the yellow *chick* of lesson 8 |

- Files: `chimp-hatching`, `chimp-baby`, `dog-hatching`, `dog-baby`, `cub-hatching`, `cub-baby`, `hen-hatching`, `hen-baby`. The grown one is made from the piece.
- The clearing already has the cat, pig, duck, frog, elephant and puffin. None should be mistaken for another when small.
- Look at each one at the size of a nest on a phone before it goes in.
- Then add them to `tools/pictures/sheets.ts` and `CREATURES` in `src/wood/pictures.tsx`, and take `waitsFor` out of the four patterns.
