# Three looks for the lesson screens

A prototype, not part of the app. Each look is one stylesheet laid over the real lesson, so the words, steps and taps are the app's own.
The owner is choosing between them. Once one is chosen, build it into `src/ui/` and delete this folder.

| File | Look |
|---|---|
| `1-clearing.css` | The lesson happens in its own clearing, on a maple tray |
| `2-felt-board.css` | One dark felt board, with everything sewn on |
| `3-maple-table.css` | A pale maple table with a plum felt mat |
| `shared.css` | What all three share: cream felt behind words, maple letters, thread that turns green |

`make.mjs` makes the textures in `made/` from pictures already in `docs/art/`. `shoot.mjs` takes the pictures; its first lines say how.

Not done yet: `1-clearing.css` always shows the plum clearing, where the app would show the pattern's own. Safari has not been checked.
