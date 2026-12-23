import { PatternActivity } from '../activities/pattern/PatternActivity'
import { SentenceActivity } from '../activities/sentence/SentenceActivity'
import { Stories } from '../activities/story/Stories'
import type { ActivityProps } from '../activities/types'
import { findPattern, patterns } from '../content'
import { dayOf, emptyRecord, suggest } from '../record'
import { Clearing } from '../wood/Clearing'
import { clearingsIn, isClearing } from '../wood/clearings'
import { lanternSpot } from '../wood/lanternSpot'
import { Wood } from '../wood/Wood'
import { go, useRoute } from './route'
import { catalog, saving, useSaving } from './saving'

const nothingYet = emptyRecord()

const clearings = clearingsIn(patterns)

export function App() {
  const route = useRoute()
  const child = useSaving().current
  const record = child?.record ?? nothingYet

  const activity: ActivityProps = {
    record,
    report: saving.record,
    onLeave: () => go({ place: 'wood' }),
  }

  if (route.place === 'sentences') return <SentenceActivity {...activity} />
  if (route.place === 'treehouse' || route.place === 'story') {
    return <Stories {...activity} storyId={route.place === 'story' ? route.id : null} go={go} />
  }
  if (route.place === 'pattern') {
    const pattern = findPattern(route.id)
    if (pattern) {
      const backToClearing = () => go({ place: 'clearing', id: pattern.clearing })
      return <PatternActivity key={pattern.id} {...activity} onLeave={backToClearing} pattern={pattern} />
    }
  }

  const today = dayOf(new Date())
  const lantern = lanternSpot(suggest(record, catalog, today), catalog, patterns)
  if (route.place === 'clearing' && isClearing(route.id)) {
    const inside = clearings.get(route.id)
    if (inside) {
      return <Clearing key={route.id} clearing={route.id} patterns={inside} catalog={catalog} childId={child?.id ?? ''} record={record} today={today} lantern={lantern} onGo={go} />
    }
  }
  return <Wood patterns={patterns} catalog={catalog} record={record} today={today} lantern={lantern} onGo={go} />
}
