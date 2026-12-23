import { PatternActivity } from '../activities/pattern/PatternActivity'
import { SentenceActivity } from '../activities/sentence/SentenceActivity'
import { StoryActivity } from '../activities/story/StoryActivity'
import type { ActivityProps } from '../activities/types'
import { findPattern, patterns } from '../content'
import { addAnswer, finishPattern, hasMet } from '../record/record'
import { useReadingRecord } from '../record/useReadingRecord'
import { Clearing } from '../wood/Clearing'
import { clearingsIn, isClearing } from '../wood/clearings'
import { Wood } from '../wood/Wood'
import { go, useRoute } from './route'

const clearings = clearingsIn(patterns)

export function App() {
  const route = useRoute()
  const [record, change] = useReadingRecord()

  const activity: ActivityProps = {
    record,
    onAnswer: (answer) => change((before, today) => addAnswer(before, answer, today)),
    onFinish: () => {},
    onLeave: () => go({ place: 'wood' }),
  }

  if (route.place === 'sentences') return <SentenceActivity {...activity} />
  if (route.place === 'story') return <StoryActivity {...activity} />
  if (route.place === 'pattern') {
    const pattern = findPattern(route.id)
    if (pattern) {
      return (
        <PatternActivity
          key={pattern.id}
          {...activity}
          pattern={pattern}
          onLeave={() => go({ place: 'clearing', id: pattern.clearing })}
          onFinish={() => change((before, today) => finishPattern(before, pattern.id, today))}
        />
      )
    }
  }
  // PLACEHOLDER until the reading record makes the suggestion: the first pattern the child has not met.
  const suggested = patterns.find(({ id }) => !hasMet(record, id))
  if (route.place === 'clearing' && isClearing(route.id)) {
    const inside = clearings.get(route.id)
    if (inside) return <Clearing key={route.id} clearing={route.id} patterns={inside} record={record} suggested={suggested?.id} onGo={go} />
  }
  return <Wood record={record} patterns={patterns} lit={suggested?.clearing} onGo={go} />
}
