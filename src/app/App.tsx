import { PatternActivity } from '../activities/pattern/PatternActivity'
import { SentenceActivity } from '../activities/sentence/SentenceActivity'
import { StoryActivity } from '../activities/story/StoryActivity'
import type { ActivityProps } from '../activities/types'
import { findPattern } from '../content'
import { emptyRecord } from '../record'
import { Wood } from '../wood/Wood'
import { go, useRoute } from './route'
import { saving, useSaving } from './saving'

const nothingYet = emptyRecord()

export function App() {
  const route = useRoute()
  const record = useSaving().current?.record ?? nothingYet

  const activity: ActivityProps = {
    record,
    report: saving.record,
    onLeave: () => go({ place: 'wood' }),
  }

  if (route.place === 'sentences') return <SentenceActivity key={route.id} {...activity} pattern={route.id} />
  if (route.place === 'story') return <StoryActivity {...activity} />
  if (route.place === 'pattern') {
    const pattern = findPattern(route.id)
    if (pattern) return <PatternActivity key={pattern.id} {...activity} pattern={pattern} />
  }
  return <Wood record={record} onGo={go} />
}
