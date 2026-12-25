import type { Chain, Pattern, Word } from '../../content/types'
import { ChainQuestion } from '../questions/ChainQuestion'
import { EachInTurn, type OnMiss } from '../questions/inTurn'

/** A chain, one change after another. */
export function ChainScreen({ chain, pattern, onMiss, onMade, onDone }: { chain: Chain; pattern: Pattern; onMade: (word: Word) => void; onDone: () => void } & OnMiss) {
  return (
    <EachInTurn items={chain.steps.map((step, i) => ({ step, from: chain.steps[i - 1]?.word ?? chain.start }))} onDone={onDone}>
      {({ step, from }, next) => (
        <ChainQuestion
          from={from}
          step={step}
          pattern={pattern}
          onAnswer={(answer) => answer === 'missed' && onMiss?.()}
          onSolved={() => onMade(step.word)}
          onDone={next}
        />
      )}
    </EachInTurn>
  )
}
