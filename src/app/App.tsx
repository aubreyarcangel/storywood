import { useEffect, useMemo } from 'react'
import { CheckActivity } from '../activities/check/CheckActivity'
import { LetterCheck } from '../activities/letter-check/LetterCheck'
import { LetterActivity } from '../activities/letters/LetterActivity'
import { MixActivity } from '../activities/mix/MixActivity'
import { PatternActivity } from '../activities/pattern/PatternActivity'
import { asMet } from '../activities/questions/asMet'
import { ReadToMe } from '../activities/read-to-me/ReadToMe'
import { SentenceActivity } from '../activities/sentence/SentenceActivity'
import { StartingCheck } from '../activities/starting-check/StartingCheck'
import { Stories } from '../activities/story/Stories'
import type { ActivityProps } from '../activities/types'
import { wordsInBook } from '../activities/word-book/pages'
import { WordBook } from '../activities/word-book/WordBook'
import { hasOwnBook, isWriting, Writing } from '../activities/writing/Writing'
import type { ClearingId, Grade } from '../content/types'
import { gardenLines } from '../content/garden'
import { Children } from '../children/Children'
import { GrownUps } from '../children/GrownUps'
import { WhoIsReading } from '../children/WhoIsReading'
import { findPattern, patterns } from '../content'
import { homepage } from '../content/homepage'
import { findLetterLesson, letterCatalog, showsLetters } from '../content/letters'
import { buttons, childrenLines, mixLines, showSheets, showsWordBook } from '../content/lines'
import { readToMeChecks } from '../content/read-to-me'
import { showsWriting } from '../content/writing'
import { Garden } from '../garden/Garden'
import { gardenPointer } from '../garden/garden'
import { Homepage } from '../homepage/Homepage'
import { areLettersOn, checkRound, dayOf, emptyRecord, hasMet, isPatternHard, isRereadingDue, knowsLetters, mixFor, needsLetters, nextLetterLesson, opensCheck, storiesToRead, suggest, viewPond } from '../record'
import { ReadingSheets } from '../sheets/ReadingSheets'
import { Clearing } from '../wood/Clearing'
import { clearingsIn, isClearing } from '../wood/clearings'
import { GradeButtons } from '../wood/GradeButtons'
import { catalogShowing, gradesOn } from '../wood/grades'
import { pointerSpot, type PointerSpot } from '../wood/pointerSpot'
import { Wood } from '../wood/Wood'
import { go, goInstead, hasNoAddress, type Route, useRoute } from './route'
import { homeOf, seesOnlyLetters } from './home'
import { catalog, saving, useSaving } from './saving'
import { useToday } from './useToday'

const nothingYet = emptyRecord()

/** Whether this is the app on a home screen, and not a page in a browser. */
const onHomeScreen = () => matchMedia('(display-mode: standalone)').matches

/** An iPad says that it is a Mac, but no Mac has a touch screen. */
const isOniPadOrPhone = () => /iPad|iPhone/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

export function App() {
  const route = useRoute()
  const today = useToday()
  const { children, current: child, sheetGrades, problem } = useSaving()
  const record = child?.record ?? nothingYet
  const learning = areLettersOn(record)
  const onlyLetters = child !== undefined && seesOnlyLetters(child)
  const shown = useMemo(() => {
    const grades = gradesOn(patterns, child?.grades, showsLetters && learning)
    return patterns.filter(({ grade }) => grades.includes(grade))
  }, [child?.grades, learning])

  const showing = catalogShowing(catalog, shown)
  const inside = route.place === 'clearing' && isClearing(route.id) ? clearingsIn(shown).get(route.id) : undefined
  // The patterns of the next mix. There is none until enough of what shows is finished.
  const toMix = route.place === 'mix' ? mixFor(record, showing, today) : undefined
  // The arch in the wood stays when the last letter lesson is done, so that a child can look back.
  // It is there too for a child who keeps missing the first patterns, until a check on one is passed.
  const hasGarden = showsLetters && (learning || needsLetters(record))
  // The treehouse is in the wood, so it is not there for a child who sees only letters. Back in the browser could still lead to it.
  const hasTreehouse = !onlyLetters
  // The child's own book is in the treehouse.
  const writing = isWriting(route) ? route : undefined
  // What the way out says where it leads to the garden, because there is no wood.
  const back = onlyLetters ? gardenLines.back : undefined
  // A clearing whose grades are off is not there. Without this, turning one on would drop the child into it. So it is with the letter garden.
  const nowhere =
    ((route.place === 'treehouse' || route.place === 'story' || writing) && !hasTreehouse) ||
    (writing !== undefined && !showsWriting) ||
    (route.place === 'clearing' && !inside) || (route.place === 'mix' && !toMix) || (route.place === 'letter-garden' && !hasGarden)
  useEffect(() => {
    if (nowhere) goInstead({ place: 'wood' })
  }, [nowhere])

  const activity: ActivityProps = {
    record,
    report: saving.record,
    onLeave: () => go({ place: 'wood' }),
  }

  // Counted from every pattern of the clearing, so that turning a grade off takes nothing away.
  const pondIn = (clearing: ClearingId) =>
    viewPond(record, catalog, patterns.filter((pattern) => pattern.clearing === clearing).map(({ id }) => id))

  if (route.place === 'sentences') {
    const home = route.id && findPattern(route.id)
    const leave = () => go(home ? { place: 'clearing', id: home.clearing } : { place: 'wood' })
    return <SentenceActivity key={route.id} {...activity} onLeave={leave} pattern={route.id} pondIn={pondIn} />
  }
  if (hasTreehouse && (route.place === 'treehouse' || route.place === 'story')) {
    // The letter garden has a pointer of its own, which never asks for a story.
    const readAgain = homeOf(child) !== 'letter-garden' && isRereadingDue(record, showing, today)
    return (
      <Stories
        {...activity}
        readAgain={readAgain}
        wordsMade={wordsInBook(record)}
        hasOwnBook={hasOwnBook(record)}
        toRead={storiesToRead(record, showing, today)}
        showing={showing.patterns.map(({ id }) => id)}
        grades={child?.storyGrades}
        onGrades={saving.showStoryGrades}
        storyId={route.place === 'story' ? route.id : null}
        go={go}
      />
    )
  }
  if (writing && showsWriting && hasTreehouse) {
    return <Writing key={child?.id} record={record} report={saving.record} route={writing} go={go} goInstead={goInstead} />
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
            pattern={asMet(pattern, record)}
            round={checkRound(record, pattern.id)}
            report={saving.record}
            onLeave={backToClearing}
            onPractice={() => go({ place: 'pattern', id: pattern.id })}
            isHard={isPatternHard(record.patterns[pattern.id]!)}
          />
        )
      }
      return <PatternActivity key={pattern.id} {...activity} onLeave={backToClearing} onWords={() => go({ place: 'words', id: pattern.id })} pattern={pattern} />
    }
  }
  if (route.place === 'mix' && toMix && mixLines) {
    return <MixActivity key={child?.id} patterns={toMix.flatMap((id) => findPattern(id) ?? []).map((one) => asMet(one, record))} opening={mixLines.begin} report={saving.record} onLeave={activity.onLeave} />
  }
  const letters = route.place === 'letters' ? findLetterLesson(route.id) : undefined
  if (letters) {
    // Only a child who learns letters has a garden to go back to.
    const [name, home]: [string, Route] = hasGarden ? [gardenLines.back, { place: 'letter-garden' }] : [buttons.wood, { place: 'wood' }]
    return <LetterActivity key={letters.id} lesson={letters} record={record} report={saving.record} back={name} onLeave={() => go(home)} />
  }
  // Read again as they leave, because what the check has just saved can change where they belong.
  const leaveCheck = () => go({ place: homeOf(saving.getState().current) })
  if (route.place === 'letter-check' && showsLetters && child) {
    return <LetterCheck key={child.id} back={back} report={saving.record} onLeave={leaveCheck} onWords={() => goInstead({ place: 'starting-check' })} />
  }
  if (route.place === 'starting-check') {
    // Only a child with no pattern yet may turn out not to read, and only while there are letters left to learn.
    const mayTurnToLetters = showsLetters && Object.keys(record.patterns).length === 0 && nextLetterLesson(record, letterCatalog) !== undefined
    const turnToLetters = () => {
      saving.record({ type: 'letters chosen', learning: true })
      goInstead({ place: knowsLetters(record) ? 'letter-garden' : 'letter-check' })
    }
    const leaveLetters = () => saving.record({ type: 'letters chosen', learning: false })
    return (
      <StartingCheck
        key={child?.id}
        {...activity}
        back={back}
        onLeave={leaveCheck}
        onTooSoon={mayTurnToLetters ? turnToLetters : undefined}
        onReads={learning ? leaveLetters : undefined}
      />
    )
  }
  if (route.place === 'grown-ups') return <GrownUps back={back} onLeave={activity.onLeave} onGo={go} />
  const toHear = route.place === 'read-to-me' ? readToMeChecks.find(({ id }) => id === route.id) : undefined
  if (toHear) {
    // Not by the child: with none yet, saving adds one, and the ending would be lost.
    return <ReadToMe key={toHear.id} check={toHear} name={child?.name} showing={showing.patterns.map(({ id }) => id)} report={saving.record} onLeave={() => go({ place: 'grown-ups' })} />
  }
  if (route.place === 'sheets' && showSheets) return <ReadingSheets back={back} id={route.id} grades={sheetGrades} onGrades={saving.showSheetGrades} onGo={go} />
  // Someone sent the link first sees what Storywood is. A device with a child on it opens where the child reads, and so does the home screen's app.
  // Where progress could not be opened or cannot be saved, somebody may read here already, and the next screen tells a grown-up about it.
  const isNew = children.length === 0 && !problem
  if (homepage && (route.place === 'about' || (isNew && hasNoAddress() && !onHomeScreen()))) {
    const place = child ? homeOf(child) : 'children'
    const goBack = child ? (place === 'letter-garden' ? gardenLines.back : buttons.wood) : children.length > 0 ? childrenLines.whoIsReading : undefined
    return <Homepage words={homepage} begin={{ place }} goBack={goBack} iconFirst={isNew && isOniPadOrPhone() && !onHomeScreen()} />
  }
  // A new device asks who is reading before it shows a wood.
  if (route.place === 'children' || children.length === 0 || !child) return <Children onGo={go} />

  const tapLetters = () => {
    // With no address, the app would go straight to the garden.
    go({ place: 'wood' })
    saving.record({ type: 'letters chosen', learning: !learning })
  }
  const chooseGrades = (grades: readonly Grade[] | undefined) => {
    // Turning a grade on in the garden brings the wood back.
    if (onlyLetters) go({ place: 'wood' })
    saving.showGrades(grades)
  }
  const gradeButtons = (
    <GradeButtons
      // Not the child alone: the garden beside it has that key, and with two alike React would leave the garden standing.
      key={`${child.id}/grades`}
      patterns={patterns}
      chosen={child.grades}
      onChoose={chooseGrades}
      letters={showsLetters ? { button: gardenLines.button, name: gardenLines.letters, on: learning, onTap: tapLetters } : undefined}
    />
  )

  const learnsLetters = homeOf(child) === 'letter-garden'
  // The app opens in the garden for a child who belongs there. The arch goes to the wood by its address, so it does not end up here again.
  // With only the letters on, the garden is there in place of the wood, and the grade buttons with it. Its arch comes once no letter lesson is left. Going through turns every grade on, as for a new child, so that reading can begin.
  const toWood = !onlyLetters ? () => go({ place: 'wood' }) : nextLetterLesson(record, letterCatalog) ? undefined : () => chooseGrades(undefined)
  if (hasGarden && (onlyLetters || route.place === 'letter-garden' || (route.place === 'wood' && learnsLetters && hasNoAddress()))) {
    return (
      <>
        <Garden key={child.id} childId={child.id} record={record} today={today} onWood={toWood} onGo={go} />
        {onlyLetters && gradeButtons}
        <WhoIsReading onGo={go} />
      </>
    )
  }

  const offered = suggest(record, showing, today)
  // For a child who learns letters, the pointer only shows the way back to the garden, on a day with a lesson left.
  const pointer: PointerSpot | undefined = learnsLetters ? gardenPointer(record, letterCatalog, today) && { in: 'letter-garden' } : pointerSpot(offered, catalog, shown)
  const goFromClearing = (to: Route) => {
    go(to.place === 'pattern' && opensCheck(record, to.id, offered, dayOf(new Date())) ? { place: 'check', id: to.id } : to)
  }
  if (route.place === 'clearing' && isClearing(route.id) && inside) {
    return <Clearing key={route.id} clearing={route.id} patterns={inside} lilies={pondIn(route.id).lilies} childId={child.id} record={record} today={today} pointer={pointer} onGo={goFromClearing} />
  }
  return (
    <>
      <Wood childId={child.id} pondIn={pondIn} patterns={shown} all={patterns} catalog={catalog} record={record} today={today} pointer={pointer} arch={hasGarden ? gardenLines : undefined} onGo={go} />
      {gradeButtons}
      <WhoIsReading onGo={go} />
    </>
  )
}
