import type { Chain, ChainStep, Pattern, Word } from '../../content/types'
import { ChainQuestion } from '../questions/ChainQuestion'
import { EachInTurn, type OnMiss } from '../questions/inTurn'

/** One change of a chain. The same word can be made from another one in a second chain. */
interface Change {
  from: Word
  step: ChainStep
}

/** A chain, one change after another. */
export function ChainScreen({ chain, pattern, onMiss, onMade, onDone }: { chain: Chain; pattern: Pattern; onMade: (word: Word) => void; onDone: () => void } & OnMiss<Change>) {
  return (
    <EachInTurn items={chain.steps.map((step, i) => ({ step, from: chain.steps[i - 1]?.word ?? chain.start }))} onDone={onDone}>
      {({ step, from }, next) => (
        <ChainQuestion
          from={from}
          step={step}
          pattern={pattern}
          onAnswer={(answer) => answer === 'missed' && onMiss?.({ from, step })}
          onSolved={() => onMade(step.word)}
          onDone={next}
        />
      )}
    </EachInTurn>
  )
}
