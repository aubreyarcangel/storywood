import { isLive } from './optional'
import { canGoLive, patternsShown } from './ready'
import { storiesFor, type Story } from './story'
import type { Approval, Pattern, Pieces, Sentence } from './types'

/** What a child can be given: the patterns, and everything that goes with them. */
export interface Content {
  patterns: readonly Pattern[]
  sentences: readonly Sentence[]
  stories: readonly Story[]
  pieces: Pieces
}

/** The part of the content that the live site shows. `ready.ts` holds the rule for patterns, which `scripts/drafts.ts` uses too. */
export function onLiveSite({ patterns, sentences, stories, pieces }: Content): Content {
  const shown = patternsShown(patterns, false).map(withoutDraftParts)
  return {
    patterns: shown,
    // A sentence is approved by itself, and shown only with its pattern.
    sentences: sentences.filter((sentence) => isApproved(sentence) && shown.some(({ id }) => id === sentence.pattern)),
    stories: storiesFor(stories.filter(canGoLive), shown),
    pieces: isLive('pieces.json') ? pieces : { who: [], places: [] },
  }
}

const isApproved = ({ approval }: { approval: Approval }) => approval === 'approved'

function withoutDraftParts(pattern: Pattern): Pattern {
  const { closeWords, teaching, splitting, twoMoves, squeezing } = pattern
  return {
    ...pattern,
    closeWords: isApproved(closeWords) ? closeWords : { ...closeWords, sets: [] },
    teaching: teaching && isApproved(teaching) && isLive('lesson-lines.json') ? teaching : undefined,
    splitting: splitting && isApproved(splitting) && isLive('splitting-lines.json') ? splitting : undefined,
    spellsByBeats: isLive('spelling-by-beats.json') ? pattern.spellsByBeats : undefined,
    twoMoves: twoMoves && isApproved(twoMoves) ? twoMoves : undefined,
    // Its reasons after a wrong letter are the lesson's own.
    squeezing: squeezing && isApproved(squeezing) && isLive('lesson-lines.json') ? squeezing : undefined,
  }
}
