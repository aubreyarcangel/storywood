import { PatternActivity } from '../activities/pattern/PatternActivity'
import { SentenceActivity } from '../activities/sentence/SentenceActivity'
import { StoryActivity } from '../activities/story/StoryActivity'
import type { ActivityProps } from '../activities/types'
import { findPattern } from '../content'
import { addAnswer, finishPattern } from '../record/record'
import { useReadingRecord } from '../record/useReadingRecord'
import { Wood } from '../wood/Wood'
import { go, useRoute } from './route'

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
          onFinish={() => change((before, today) => finishPattern(before, pattern.id, today))}
        />
      )
    }
  }
  return <Wood record={record} onGo={go} />
}
