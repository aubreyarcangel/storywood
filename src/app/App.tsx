import { useEffect, useMemo } from 'react'
import { CheckActivity } from '../activities/check/CheckActivity'
import { MixActivity } from '../activities/mix/MixActivity'
import { PatternActivity } from '../activities/pattern/PatternActivity'
import { SentenceActivity } from '../activities/sentence/SentenceActivity'
import { StartingCheck } from '../activities/starting-check/StartingCheck'
import { Stories } from '../activities/story/Stories'
import type { ActivityProps } from '../activities/types'
import { wordsInBook } from '../activities/word-book/pages'
import { WordBook } from '../activities/word-book/WordBook'
import type { ClearingId } from '../content/types'
import { Children } from '../children/Children'
import { GrownUps } from '../children/GrownUps'
import { WhoIsReading } from '../children/WhoIsReading'
import { findPattern, patterns } from '../content'
import { mixLines, showSheets, showsWordBook } from '../content/lines'
import { checkRound, dayOf, emptyRecord, hasMet, liliesOn, mixFor, opensCheck, suggest } from '../record'
import { ReadingSheets } from '../sheets/ReadingSheets'
import { Arriving } from '../ui/Arriving'
import { Clearing } from '../wood/Clearing'
import { clearingsIn, isClearing } from '../wood/clearings'
import { GradeButtons } from '../wood/GradeButtons'
import { catalogShowing, gradesOn } from '../wood/grades'
import { lanternSpot } from '../wood/lanternSpot'
import { Wood } from '../wood/Wood'
import { addressOf, go, goInstead, type Route, useRoute } from './route'
import { catalog, saving, useSaving } from './saving'
import { useToday } from './useToday'

const nothingYet = emptyRecord()

export function App() {
  const route = useRoute()
  const { current } = useSaving()
  return (
    <>
      <Screen route={route} />
      {/* Choosing a child can open the wood without a new address. Elsewhere a child can be added in the middle of a lesson. */}
      <Arriving key={`${addressOf(route)} ${route.place === 'wood' ? current?.id : ''}`} />
    </>
  )
}

function Screen({ route }: { route: Route }) {
  const today = useToday()
  const { children, current: child } = useSaving()
  const record = child?.record ?? nothingYet
  const shown = useMemo(() => {
    const grades = gradesOn(patterns, child?.grades)
    return patterns.filter(({ grade }) => grades.includes(grade))
  }, [child?.grades])

  const inside = route.place === 'clearing' && isClearing(route.id) ? clearingsIn(shown).get(route.id) : undefined
  // The patterns of the next mix. There is none until enough of what shows is finished.
  const toMix = route.place === 'mix' ? mixFor(record, catalogShowing(catalog, shown), today) : undefined
  // A clearing whose grades are off is not there. Without this, turning one on would drop the child into it.
  const nowhere = (route.place === 'clearing' && !inside) || (route.place === 'mix' && !toMix)
  useEffect(() => {
    if (nowhere) goInstead({ place: 'wood' })
  }, [nowhere])

  const activity: ActivityProps = {
    record,
    report: saving.record,
    onLeave: () => go({ place: 'wood' }),
  }

  // Counted from every pattern of the clearing, so that turning a grade off takes no lily away.
  const liliesAt = (clearing: ClearingId) =>
    liliesOn(record, catalog, patterns.filter((pattern) => pattern.clearing === clearing).map(({ id }) => id))

  if (route.place === 'sentences') {
    const home = route.id && findPattern(route.id)
    const leave = () => go(home ? { place: 'clearing', id: home.clearing } : { place: 'wood' })
    return <SentenceActivity key={route.id} {...activity} onLeave={leave} pattern={route.id} liliesAt={liliesAt} />
  }
  if (route.place === 'treehouse' || route.place === 'story') {
    return <Stories {...activity} wordsMade={wordsInBook(record)} storyId={route.place === 'story' ? route.id : null} go={go} />
  }
  if (route.place === 'words' && showsWordBook) return <WordBook record={record} today={today} id={route.id} go={go} />
  if (route.place === 'pattern' || route.place === 'check') {
    const pattern = findPattern(route.id)
    if (pattern) {
      const backToClearing = () => go({ place: 'clearing', id: pattern.clearing })
      if (route.place === 'check' && hasMet(record, pattern.id)) {
        return (
          <CheckActivity
            key={pattern.id}
            pattern={pattern}
            round={checkRound(record, pattern.id)}
            report={saving.record}
            onLeave={backToClearing}
            onPractice={() => go({ place: 'pattern', id: pattern.id })}
          />
        )
      }
      return <PatternActivity key={pattern.id} {...activity} onLeave={backToClearing} onWords={() => go({ place: 'words', id: pattern.id })} pattern={pattern} />
    }
  }
  if (route.place === 'mix' && toMix && mixLines) {
    return <MixActivity key={child?.id} patterns={toMix.flatMap((id) => findPattern(id) ?? [])} opening={mixLines.begin} report={saving.record} onLeave={activity.onLeave} />
  }
  if (route.place === 'starting-check') return <StartingCheck key={child?.id} {...activity} />
  if (route.place === 'grown-ups') return <GrownUps onLeave={activity.onLeave} onGo={go} />
  if (route.place === 'sheets' && showSheets) return <ReadingSheets pattern={route.id === undefined ? undefined : findPattern(route.id)} onGo={go} />
  // A new device asks who is reading before it shows a wood.
  if (route.place === 'children' || children.length === 0 || !child) return <Children onGo={go} />

  const offered = suggest(record, catalogShowing(catalog, shown), today)
  const lantern = lanternSpot(offered, catalog, shown)
  const goFromClearing = (to: Route) => {
    go(to.place === 'pattern' && opensCheck(record, to.id, offered, dayOf(new Date())) ? { place: 'check', id: to.id } : to)
  }
  if (route.place === 'clearing' && isClearing(route.id) && inside) {
    return <Clearing key={route.id} clearing={route.id} patterns={inside} lilies={liliesAt(route.id)} childId={child.id} record={record} today={today} lantern={lantern} onGo={goFromClearing} />
  }
  return (
    <>
      <Wood liliesAt={liliesAt} patterns={shown} all={patterns} catalog={catalog} record={record} today={today} lantern={lantern} onGo={go} />
      <GradeButtons key={child.id} patterns={patterns} chosen={child.grades} onChoose={saving.showGrades} />
      <WhoIsReading onGo={go} />
    </>
  )
}
