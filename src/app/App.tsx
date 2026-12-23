import { useState } from 'react'
import { PatternActivity } from '../activities/pattern/PatternActivity'
import { SentenceActivity } from '../activities/sentence/SentenceActivity'
import { emptyStoryProgress, Stories } from '../activities/story/Stories'
import type { ActivityProps } from '../activities/types'
import { findPattern } from '../content'
import { addAnswer, finishPattern } from '../record/record'
import { useReadingRecord } from '../record/useReadingRecord'
import { Wood } from '../wood/Wood'
import { go, useRoute } from './route'

export function App() {
  const route = useRoute()
  const [record, change] = useReadingRecord()
  // Not saved yet. The reading record takes this over.
  const [storyProgress, setStoryProgress] = useState(emptyStoryProgress)

  const activity: ActivityProps = {
    record,
    onAnswer: (answer) => change((before, today) => addAnswer(before, answer, today)),
    onFinish: () => {},
    onLeave: () => go({ place: 'wood' }),
  }

  if (route.place === 'sentences') return <SentenceActivity {...activity} />
  if (route.place === 'treehouse' || route.place === 'story') {
    return <Stories {...activity} storyId={route.place === 'story' ? route.id : null} go={go} progress={storyProgress} onProgress={setStoryProgress} />
  }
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
