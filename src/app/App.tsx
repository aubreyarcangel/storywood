import { PatternActivity } from '../activities/pattern/PatternActivity'
import { SentenceActivity } from '../activities/sentence/SentenceActivity'
import { StartingCheck } from '../activities/starting-check/StartingCheck'
import { StoryActivity } from '../activities/story/StoryActivity'
import type { ActivityProps } from '../activities/types'
import { Children } from '../children/Children'
import { GrownUps } from '../children/GrownUps'
import { WhoIsReading } from '../children/WhoIsReading'
import { findPattern } from '../content'
import { emptyRecord } from '../record'
import { Wood } from '../wood/Wood'
import { go, useRoute } from './route'
import { saving, useSaving } from './saving'

const nothingYet = emptyRecord()

export function App() {
  const route = useRoute()
  const { children, current } = useSaving()
  const record = current?.record ?? nothingYet

  const activity: ActivityProps = {
    record,
    report: saving.record,
    onLeave: () => go({ place: 'wood' }),
  }

  if (route.place === 'sentences') return <SentenceActivity {...activity} />
  if (route.place === 'story') return <StoryActivity {...activity} />
  if (route.place === 'pattern') {
    const pattern = findPattern(route.id)
    if (pattern) return <PatternActivity key={pattern.id} {...activity} pattern={pattern} />
  }
  if (route.place === 'starting-check') return <StartingCheck key={current?.id} {...activity} />
  if (route.place === 'grown-ups') return <GrownUps onLeave={activity.onLeave} onGo={go} />
  // A new device asks who is reading before it shows a wood.
  if (route.place === 'children' || children.length === 0 || !current) return <Children onGo={go} />
  return (
    <>
      <Wood record={record} onGo={go} />
      <WhoIsReading onGo={go} />
    </>
  )
}
