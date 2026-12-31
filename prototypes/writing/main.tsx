/** Throwaway. A child picks a picture, writes its sentence, and keeps the page in a book. Nothing here is approved, and nothing in `src/` uses it.
 *  Run `npm run dev`, then open /prototypes/writing/. See README.md. */
import '@fontsource/andika/latin-400.css'
import '@fontsource/andika/latin-700.css'
import '../../src/ui/base.css'
import '../../src/ui/question.css'
import '../../src/ui/steps.css'
import '../../src/activities/sentence/sentence.css'
import './writing.css'
import { type CSSProperties, type ReactNode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ScenePicture, LonePicture } from '../../src/activities/sentence/ScenePicture'
import { sillyHalves, sillyPicture, type Silly, type SillyRelation } from '../../src/activities/sentence/silly'
import { isSpelled, litTile, startSpelling, tryTile } from '../../src/activities/questions/spelling'
import { shuffle } from '../../src/activities/shuffle'
import { patterns } from '../../src/content'
import { sentenceLines } from '../../src/content/lines'
import { allPieces } from '../../src/content/pieces'
import { spelledInSentence } from '../../src/content/spellings'
import type { SpellingWord } from '../../src/content/types'
import { ClearingBehind } from '../../src/ui/ClearingBehind'
import { HearButton } from '../../src/ui/HearButton'
import { NextButton } from '../../src/ui/NextButton'
import { SoundedWord } from '../../src/ui/SoundedWord'
import { Tile } from '../../src/ui/Tile'
import { sayLine, sayWord } from '../../src/voice/speech'
import { say, wakeOnFirstTap } from '../../src/voice/voice'
import { guardDoubleTaps } from '../../src/ui/doubleTaps'

type Page = Required<Silly>
const PAGES = 4
/** Drafts. The rest of what is said here is approved and recorded. */
const DRAFT = { where: 'Where?', dot: 'Put a period at the end.', book: 'My book', another: 'Write another page', print: 'A page to print', back: 'Back to my book', again: 'Start a new book' }

const WHO = ['fox', 'hen', 'dog', 'cat', 'pig']
/** No bus: people ride *on* a bus and *in* it, so either word would be right. */
const PLACES: readonly [SillyRelation, string][] = [['in', 'tub'], ['on', 'bed'], ['in', 'van'], ['on', 'log'], ['on', 'rug'], ['in', 'hut']]
const who = (id: string) => allPieces.who.find((one) => one.id === id)!
const place = (id: string) => allPieces.places.find((one) => one.id === id)!
/** The spelling tiles the lessons already use, so each has been read. */
const spellingOf = (text: string): SpellingWord => patterns.flatMap(({ spelling }) => spelling).find(({ word }) => word.text === text)!
const saySentence = (page: Page) => say(...sillyHalves(page).map(sayLine))

function App() {
  const [pages, setPages] = useState<readonly Page[]>([])
  const [view, setView] = useState<'write' | 'book' | 'paper'>('write')
  const [turn, setTurn] = useState(0)
  return (
    <main className={`writing is-${view}`}>
      <ClearingBehind clearing="short-vowels" />
      {view === 'write' && <Write key={turn} used={pages.map((page) => page.who.id)} onKeep={(page) => { setPages([...pages, page]); setView('book') }} />}
      {view === 'book' && (
        <Book pages={pages} onPrint={() => setView('paper')} onAnother={() => { if (pages.length === PAGES) setPages([]); setTurn(turn + 1); setView('write') }} />
      )}
      {view === 'paper' && <Paper page={pages.at(-1)!} onBack={() => setView('book')} />}
    </main>
  )
}

function Write({ used, onKeep }: { used: readonly string[]; onKeep: (page: Page) => void }) {
  const [animals] = useState(() => shuffle(WHO.filter((id) => !used.includes(id)), Math.random).slice(0, 4))
  const [places] = useState(() => shuffle(PLACES, Math.random).slice(0, 4))
  const [picked, setPicked] = useState<string>()
  const [page, setPage] = useState<Page>()
  /** 0 who, 1 in or on, 2 the place, 3 the dot, 4 written. */
  const [step, setStep] = useState(0)
  useEffect(() => void say(sayLine(sentenceLines.who)), [])

  if (!picked) {
    return (
      <Ask text={sentenceLines.who}>
        <div className="pictures">
          {animals.map((id) => <button type="button" className="picture" key={id} aria-label={id} onClick={() => setPicked(id)}><LonePicture who={id} /></button>)}
        </div>
      </Ask>
    )
  }
  if (!page) {
    return (
      <Ask text={DRAFT.where}>
        <div className="pictures">
          {places.map(([relation, id]) => {
            const made: Page = { who: who(picked), relation, place: place(id) }
            return <button type="button" className="picture" key={id} aria-label={`${relation} ${id}`} onClick={() => setPage(made)}><ScenePicture picture={sillyPicture(made)} /></button>
          })}
        </div>
      </Ask>
    )
  }

  const next = () => setStep((now) => now + 1)
  const finish = () => { next(); void saySentence(page) }
  const word = (at: number, text: string, tail = '') => (
    <span className="line-word" data-next={step === at || undefined} style={{ '--letters': text.length } as CSSProperties}>
      {step > at ? <SoundedWord word={spelledInSentence(text)} shown={text + tail} /> : null}
    </span>
  )
  return (
    <div className="page-being-written">
      <div className="silly-picture"><ScenePicture picture={sillyPicture(page)} /></div>
      {step === 0 && <SpellInLine key="who" spelling={spellingOf(page.who.word.text)} before={<Given text="The" />} after={<><Given text="is" /><Gap wide={2} /><Given text="the" /><Gap wide={3} /></>} onDone={next} />}
      {step === 2 && <SpellInLine key="place" spelling={spellingOf(page.place.word.text)} before={<><Given text="The" />{word(0, page.who.word.text)}<Given text="is" />{word(1, page.relation)}<Given text="the" /></>} onDone={next} />}
      {(step === 1 || step > 2) && (
        <div className="write-line reading" data-drop data-made={step > 3 || undefined}>
          <Given text="The" />{word(0, page.who.word.text)}<Given text="is" />{word(1, page.relation)}<Given text="the" />
          {step === 1 ? <Gap wide={3} /> : <>{word(2, page.place.word.text)}<span className="dot" data-next={step === 3 || undefined}>{step > 3 ? '.' : ''}</span></>}
        </div>
      )}
      {step === 1 && <InOrOn right={page.relation} onDone={next} />}
      {step === 3 && <Dot onDone={finish} />}
      {step === 4 && <NextButton onNext={() => onKeep(page)} />}
    </div>
  )
}

function Ask({ text, children }: { text: string; children: ReactNode }) {
  return <div className="picking"><p className="sign ask-sign">{text}</p>{children}</div>
}
const Given = ({ text }: { text: string }) => <span className="given"><SoundedWord word={spelledInSentence(text)} shown={text} /></span>
const Gap = ({ wide }: { wide: number }) => <span className="gap" style={{ '--letters': wide } as CSSProperties} />

function SpellInLine({ spelling: { word, tiles }, before, after, onDone }: { spelling: SpellingWord; before: ReactNode; after?: ReactNode; onDone: () => void }) {
  const [spelling, setSpelling] = useState(() => startSpelling(word.text, tiles))
  const [missed, setMissed] = useState<number>()
  const ask = () => say(sayLine(`Spell ${word.text}.`))
  useEffect(() => void ask(), [])
  function choose(tile: number) {
    if (isSpelled(spelling)) return
    const after = tryTile(spelling, tile)
    setSpelling(after)
    setMissed(after.misses > spelling.misses ? tile : undefined)
    if (isSpelled(after)) void say(sayWord(word)).then(onDone)
  }
  return (
    <>
      <div className="write-line reading" data-drop>
        {before}
        <span className="slots">
          {[...word.text].map((_, at) => {
            const landed = spelling.landed[at]
            return <span key={at} className="slot" data-filled={landed !== undefined || undefined} data-next={at === spelling.landed.length || undefined}>{landed === undefined ? '' : tiles[landed]}</span>
          })}
        </span>
        {after}
      </div>
      <div className="tray-row">
        <HearButton onHear={() => void ask()} />
        <div className="tray">
          {tiles.map((letter, tile) => <Tile key={tile} letters={letter} ready retry={undefined} gone={spelling.landed.includes(tile)} bounced={tile === missed ? spelling.misses : 0} hinted={tile === litTile(spelling)} onChoose={() => choose(tile)} />)}
        </div>
      </div>
    </>
  )
}

function InOrOn({ right, onDone }: { right: SillyRelation; onDone: () => void }) {
  const [misses, setMisses] = useState(0)
  const ask = () => say(sayLine(sentenceLines.inOrOn))
  useEffect(() => void ask(), [])
  return (
    <div className="tray-row">
      <HearButton onHear={() => void ask()} />
      <div className="tray">
        {(['in', 'on'] as const).map((one) => <Tile key={one} letters={one} ready retry={undefined} bounced={one === right ? 0 : misses} hinted={one === right && misses > 0} onChoose={() => (one === right ? onDone() : setMisses(misses + 1))} />)}
      </div>
    </div>
  )
}

const Dot = ({ onDone }: { onDone: () => void }) => (
  <div className="tray-row">
    <p className="sign ask-sign">{DRAFT.dot}</p>
    <div className="tray"><Tile letters="." ready retry={undefined} onChoose={onDone} /></div>
  </div>
)

function Book({ pages, onAnother, onPrint }: { pages: readonly Page[]; onAnother: () => void; onPrint: () => void }) {
  const full = pages.length === PAGES
  return (
    <div className="book">
      <h1 className="sign">{DRAFT.book}</h1>
      <div className="leaves">
        {Array.from({ length: PAGES }, (_, at) => {
          const page = pages[at]
          return page ? (
            <button type="button" className="leaf reading" key={at} onClick={() => void saySentence(page)}>
              <span className="leaf-picture"><ScenePicture picture={sillyPicture(page)} /></span>
              <span>{sillyHalves(page).join(' ')}</span>
            </button>
          ) : <span className="leaf is-empty" key={at} />
        })}
      </div>
      <div className="book-buttons">
        <button type="button" className="big-button" onClick={onAnother}>{full ? DRAFT.again : DRAFT.another}</button>
        <button type="button" className="big-button quiet" onClick={onPrint}>{DRAFT.print}</button>
      </div>
    </div>
  )
}

/** What a grown-up would print. The free writing happens here, in pencil. */
function Paper({ page, onBack }: { page: Page; onBack: () => void }) {
  return (
    <div className="paper-view">
      <div className="sheet reading">
        <div className="sheet-picture"><ScenePicture picture={sillyPicture(page)} /></div>
        <p className="sheet-sentence">{sillyHalves(page).join(' ')}</p>
        <p className="sheet-ask">Now you write it.</p>
        <Lines />
        <p className="sheet-ask">What happens next?</p>
        <Lines /><Lines /><Lines />
      </div>
      <button type="button" className="big-button" onClick={onBack}>{DRAFT.back}</button>
    </div>
  )
}
const Lines = () => <div className="handwriting"><i /></div>

wakeOnFirstTap()
guardDoubleTaps()
createRoot(document.getElementById('root')!).render(<App />)
