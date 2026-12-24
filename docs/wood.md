# The wood

How a child gets around, and why. Words are from `GLOSSARY.md`. The clickable version is `prototypes/wood/index.html`.

The first version is in `src/wood/`. `prototypes/wood/index.html` is the throwaway that the choice below was made from.

## Getting around

**The whole wood is on one screen** (the owner's choice, 2026-12-23). Tapping a clearing walks into it, and there each nest
and the pond are big. Any pattern is two taps away, a child sees everything they have, and more clearings fit later without
hiding any. It also suits made-ahead art: one picture of the wood and one for each clearing. The other version tried was one
long wood dragged sideways, where far places are off screen.

- Leaving a pattern goes back to its clearing, where the creature can be seen to hatch.
- A clearing or the treehouse appears once there is something in it. Trees stand there until then.

## What is in it

| In the wood | Opens | What shows there |
|---|---|---|
| A **nest** in a clearing, with a wooden tile saying its pattern | the pattern | An egg, then a creature that grows from baby to grown, as `viewPattern` says |
| The **pond** in a clearing | sentences, starting from that clearing's patterns | A water lily once one of its sentences has been read right |
| The **treehouse** | stories | Books to read, and finished ones on the shelf. One that is not ready shows a big and a small person |
| The **lantern** | nothing; it marks the suggestion | It stands beside the clearing, and once inside, beside the exact nest or pond. If the suggestion is elsewhere, it waits by the way out |

- When the suggestion changes, the lantern travels to its new place. That is the only thing in the wood that moves by itself.
- Nothing is grayed out, crossed out or locked. An egg looks as inviting as a creature.
- Each clearing has its own trees and color, so a child who cannot read its tiles can still find it again.
- Everything a child can tap is big enough for a finger, and nothing overlaps. `layout.test.ts` checks this on five screens.

## Choosing grades

Buttons at the top left of the whole wood, one for each grade: K, 1st and 2nd. The idea is Spell Book's, and the owner asked for it. Each turns its
grade on or off, all are on to begin with, and the last one on wobbles and stays. The choice is kept for each child.

- Only nests of the chosen grades show. A clearing with none left gives way to trees, and comes back with its creatures as they were.
- The lantern suggests only patterns and sentences that show. A check on a hidden pattern waits until its grade is on again.
- When a pattern's own sentences are read, its pond goes on to any the child is ready for, also from a hidden grade. They have met those patterns, so it is practice.
- Restoring a backup keeps the choice a child already has on this device.
- The treehouse always shows, because a story mixes patterns from several grades.
- Each pattern's grade is in its file in `content/patterns/`, from the approved list in `docs/pattern-order.md`. It says around when schools
  teach the pattern, not what a child in that grade should know.

## Creatures

Each creature's name uses its pattern: *cat*, *pig*, *sheep*, *snake*, *mole*, *owl*, *duck*, *chick*, *moth*, *Spike* the hedgehog, *kingfisher*, *mule*. The owner has not
approved these.

## Pictures

`docs/art/wood/` holds the pictures as they were made, except the treehouse room, which is in `docs/art/stories/`. `npm run pictures` cuts them into `src/wood/pictures/`, as
`tools/pictures/sheets.ts` lists them, and `src/wood/pictures.tsx` says how big each piece is and what it stands on.

Patterns, later checks and the starting check show a clearing's picture behind them, and their boards and tiles are the wood's own maple. The sentence screens
are on felt the blue of the pond. The felt and thread around the words are made out of the wood's pictures too: `npm run felt` writes them to `src/ui/pictures/`.

## Judgement, not evidence

All of this is design judgement, to be watched in use: the pond as the home of sentences, the lily, and two taps.

## Still to do

- The voice saying a clearing's name when a child walks in. The names need the owner's approval first.
- `WhoIsReading`, the way to change child, belongs in the wood's look too. Keep `SavingNotice` with it.
- Build the fuller clearings described below, before a pattern after the twelfth is added. Its three new lands (blossom, fir and sand) are drawn and cut into `src/wood/pictures/`, and no screen uses them yet.
- A creature for each pattern after the twelfth. One without its own picture shows the owl.

## How it could grow to 55 patterns

**The owner chose fuller clearings on 2026-12-24.** It is not built yet. These were the three versions, in `prototypes/wood-growth/`. Its page says how to open each one at any number of patterns. Mats, nests and ponds were measured on an iPad and
a phone at 25 and 55: nothing overlaps, and the smallest mat height is given here.

| Version | Clearings | Whole wood on one screen | Taps to a pattern | Smallest mat, iPad and phone | New lands to draw |
|---|---|---|---|---|---|
| **Fuller clearings** (chosen) | 7, with up to 12 nests | Yes | 2 | 141 and 93 pixels | 3 |
| **Many small clearings** | 14, with up to 4 nests | Yes | 2 | 105 and 64 pixels | 10 |
| **A trail to scroll** | 14, with up to 4 nests | No, about four screens | 2, after scrolling | 166 and 97 pixels | 10 |

- A land is three pictures: its trees, its clearing from above and its clearing from inside. The prototype shows the three new ones in fuller clearings, and tints the first four in the other two versions.
- Each pattern after the twelfth needs its own creature, in three pictures, whichever version is chosen.
- The first two show no tiles in the whole wood, because they would be too small to read. A child sees them after walking in.
- The groupings, new tiles and tints in the prototype are stand-ins. Choosing this version did not approve them.
