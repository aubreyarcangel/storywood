# Letter garden: a prototype

Shows where lessons on letter sounds (issue 37) could live. Throwaway: nothing here is approved, recorded or played by a child, and nothing in `src/` uses it.
Run `npm run dev` and open `/prototypes/letter-garden/`. The screens are listed at the top of `main.tsx`.

**The idea.** Twelve nests, two letters each, in a garden of their own. An open arch joins it to the wood. A child who is only learning letters opens the app in
the garden. When its last egg hatches, the lantern goes through the arch and stands by *short a*. A child who reads never sees the garden or the arch.

**Getting there.** The name screen asks the grown-up whether the child reads short words, in place of the Start button, so nobody taps more than today.

| The grown-up says | What happens |
|---|---|
| Not yet, or not sure | Up to eight letter sounds, one at a time. Three misses end it. A child who knows them all goes on to the words |
| Yes | The starting check as it is. A child who misses its first two words is asked letters instead |

The grown-up only picks where the check begins, because a grown-up's answer alone is a weak guide: in one study of preschoolers, parents' reports matched
children's scores on only one of the early reading skills tested for typically developing children (https://pdxscholar.library.pdx.edu/open_access_etds/7230, abstract read).
Eight, three and two are judgement. A simulation should set them, as for the starting check.

**The other way**, `?mat`: a ninth clearing in the wood. The wood was made for eight, so every clearing gets smaller and several of them move. It also needs other
places in `src/wood/layout.ts`, which are not kept here.

**Stand-ins:** the creatures and eggs (borrowed from other patterns), the garden's picture (the blossom clearing in other colors), the snake (drawn in code).
On a phone the arch and the *mix* tiles are close, so one of them moves a little.

**What other programs do**, from their own pages, read 2026-12-25. No study was found that compares ways to choose a starting place.

- Mentava: a grown-up answers a readiness check, and can switch a child between letter sounds and the main course, keeping both places. https://www.mentava.com/blog/announcing-mentava-basics/
- Hooked on Phonics: the grown-up chooses. A child who does not have all 26 letters and sounds starts at pre-K. https://hookedandcompany.zendesk.com/hc/en-us/articles/21121855712786-What-level-should-I-choose
- Reading Eggs: a beginner starts at lesson 1, and a child who reads a little takes the placement test. https://support.readingeggs.com/support/solutions/articles/266646-should-my-child-start-at-lesson-1-or-take-the-placement-test-
