import { Children, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { line, sentenceLines } from '../../content/lines'
import { spelledInSentence } from '../../content/spellings'
import { lines as storyLines } from '../../content/stories'
import type { SpellingWord, Word } from '../../content/types'
import { writingLines } from '../../content/writing'
import { randomId } from '../../record'
import { BackToWood } from '../../ui/BackToWood'
import { ClearingBehind } from '../../ui/ClearingBehind'
import { HearButton } from '../../ui/HearButton'
import { NextButton } from '../../ui/NextButton'
import { SoundedWord } from '../../ui/SoundedWord'
import { Tile } from '../../ui/Tile'
import { usePrompt } from '../../ui/usePrompt'
import { useReady } from '../../ui/useReady'
import { soundsOf } from '../../ui/useSoundOut'
import { sayLine, sayWord } from '../../voice/speech'
import { say } from '../../voice/voice'
import { isSpelled, litTile, startSpelling, tryTile } from '../questions/spelling'
import { LonePicture, ScenePicture } from '../sentence/ScenePicture'
import { sillyHalves, sillyPicture, type SillyRelation } from '../sentence/silly'
import { shuffle } from '../shuffle'
import { animalsIn, emsOf, offered, placesFor, spellingOf, type Scene } from './pages'

/** What the child writes, in order. */
const STEPS = ['who', 'relation', 'place', 'period', 'written'] as const
type Step = (typeof STEPS)[number]

interface Props {
  /** Every page the child could write. */
  scenes: readonly Scene[]
  /** The pages in the book so far. */
  used: readonly Scene[]
  /** Where the way out leads. */
  back: 'book' | 'treehouse'
  /** Called once, as soon as the sentence is finished, so that leaving then loses nothing. */
  onWritten: (scene: Scene, id: string) => void
  onBook: () => void
  onLeave: () => void
}

/** A child picks who and where from pictures, and then writes the sentence that the picture shows. Nothing is scored. */
export function WritePage({ scenes, used, back, onWritten, onBook, onLeave }: Props) {
  const [animals] = useState(() => offered(shuffle(animalsIn(scenes), Math.random), (one) => used.some(({ who }) => who === one)))
  const [who, setWho] = useState<Scene['who']>()
  const [places, setPlaces] = useState<readonly Scene[]>([])
  const [scene, setScene] = useState<Scene>()
  const [step, setStep] = useState<Step>('who')

  function pickWho(one: Scene['who']) {
    setWho(one)
    setPlaces(offered(shuffle(placesFor(scenes, one), Math.random), ({ place }) => used.some((page) => page.place === place)))
  }
  function pickPlace(one: Scene) {
    setScene(one)
    setStep('who')
  }

  return (
    <main className="writing">
      <ClearingBehind clearing="short-vowels" />
      <BackToWood onLeave={onLeave} name={back === 'book' ? writingLines.back : storyLines.treehouse} />
      {!who ? (
        <Pick key="who" ask={sentenceLines.who}>
          {animals.map((one) => (
            <button type="button" className="picture" key={one.id} aria-label={one.word.text} onClick={() => pickWho(one)}>
              <LonePicture who={one.id} />
            </button>
          ))}
        </Pick>
      ) : !scene ? (
        <Pick key="where" ask={writingLines.where} onChange={() => setWho(undefined)}>
          {places.map((one) => (
            <button type="button" className="picture" key={one.place.id} aria-label={sillyHalves(one)[1]} onClick={() => pickPlace(one)}>
              <ScenePicture picture={sillyPicture(one)} />
            </button>
          ))}
        </Pick>
      ) : (
        <Sentence
          scene={scene}
          step={step}
          onStep={(next) => {
            setStep(next)
            if (next === 'written') onWritten(scene, randomId())
          }}
          onChange={() => setScene(undefined)}
          onBook={onBook}
        />
      )}
    </main>
  )
}

function Pick({ ask, onChange, children }: { ask: string; onChange?: () => void; children: ReactNode }) {
  const prompt = usePrompt([sayLine(ask)], false)
  return (
    <div className="picking">
      <div className="ask-row">
        <HearButton onHear={prompt.ask} unheard={prompt.unheard} />
        <h1 className="sign">{ask}</h1>
      </div>
      <div className="pictures">{children}</div>
      {onChange && <ChangeButton onChange={onChange} />}
    </div>
  )
}

/** Back one choice. */
const ChangeButton = ({ onChange }: { onChange: () => void }) => (
  <button type="button" className="big-button quiet back-a-choice" onClick={onChange}>
    {sentenceLines.change}
  </button>
)

interface SentenceProps {
  scene: Scene
  step: Step
  onStep: (next: Step) => void
  onChange: () => void
  onBook: () => void
}

function Sentence({ scene, step, onStep, onChange, onBook }: SentenceProps) {
  const { who, relation, place } = scene
  // A second tap in the same moment, before the screen has changed, is about the step that is over.
  const reached = useRef<Step>(step)
  const finish = (one: Step) => () => {
    if (reached.current !== one) return
    reached.current = STEPS[STEPS.indexOf(one) + 1]!
    onStep(reached.current)
  }
  // Everything the page will say, so that no step waits for its question.
  useReady([
    ...[line('spellAsk', who.word), sentenceLines.inOrOn, line('spellAsk', place.word), writingLines.period, ...sillyHalves(scene)].map(sayLine),
    ...[who.word, spelledInSentence(relation), place.word].map(sayWord),
  ])

  const isDone = (one: Step) => STEPS.indexOf(step) > STEPS.indexOf(one)
  const gap = (one: Step, letters: number) => <span className="gap" data-next={step === one || undefined} style={{ '--letters': letters } as CSSProperties} />
  const sentenceWith = (slots?: ReactNode) => (
    <p className="write-line reading" data-drop data-made={step === 'written' || undefined} style={{ '--ems': emsOf(scene) } as CSSProperties}>
      <Written text="The" given />
      {isDone('who') ? <Written text={who.word.text} /> : (slots ?? gap('who', 3))}
      <Written text="is" given />
      {isDone('relation') ? <Written text={relation} /> : gap('relation', 2)}
      <Written text="the" given />
      {isDone('place') ? (
        <span className="last-word">
          <Written text={place.word.text} end={isDone('period') ? '.' : ''} />
          {step === 'period' && <span className="period" data-next />}
        </span>
      ) : step === 'place' ? (
        slots
      ) : (
        gap('place', 3)
      )}
    </p>
  )

  return (
    <div className="page-being-written">
      <div className="silly-picture">
        <ScenePicture picture={sillyPicture(scene)} />
      </div>
      {step === 'who' && <Spell key="who" spelling={spellingOf(who)} onDone={finish('who')} sentence={sentenceWith} />}
      {step === 'relation' && (
        <>
          {sentenceWith()}
          <InOrOn after={who.word} right={relation} onDone={finish('relation')} />
        </>
      )}
      {step === 'place' && <Spell key="place" after={spelledInSentence(relation)} spelling={spellingOf(place)} onDone={finish('place')} sentence={sentenceWith} />}
      {step === 'period' && (
        <>
          {sentenceWith()}
          <Period after={place.word} onDone={finish('period')} />
        </>
      )}
      {step === 'written' ? (
        <>
          {sentenceWith()}
          <ReadBack scene={scene} />
          <NextButton onNext={onBook} />
        </>
      ) : (
        <ChangeButton onChange={onChange} />
      )}
    </div>
  )
}

/** A word on the page, which can be tapped to hear it. */
const Written = ({ text, given = false, end = '' }: { text: string; given?: boolean; end?: string }) => (
  <span className={given ? 'given' : 'written-word'}>
    <SoundedWord word={spelledInSentence(text)} shown={text + end} />
  </span>
)

/** Says the whole sentence, once it is written. */
function ReadBack({ scene }: { scene: Scene }) {
  usePrompt(sillyHalves(scene).map(sayLine), true)
  return null
}

interface SpellProps {
  spelling: SpellingWord
  /** The word just finished, said before the next is asked for. */
  after?: Word
  onDone: () => void
  /** The sentence, with the places for the letters in it. */
  sentence: (slots: ReactNode) => ReactNode
}

function Spell({ spelling: { word, tiles }, after, onDone, sentence }: SpellProps) {
  const [spelling, setSpelling] = useState(() => startSpelling(word.text, tiles))
  const latest = useRef(spelling)
  const [missed, setMissed] = useState<number>()
  const prompt = usePrompt([sayLine(line('spellAsk', word))], false, after && sayWord(after))

  function choose(tile: number) {
    const before = latest.current
    if (isSpelled(before)) return
    const now = tryTile(before, tile)
    latest.current = now
    setSpelling(now)
    const isMiss = now.misses > before.misses
    setMissed(isMiss ? tile : undefined)
    if (isMiss) void say(sayLine(line('listen')), ...soundsOf(word))
    if (isSpelled(now)) onDone()
  }

  return (
    <>
      {sentence(
        <span className="slots">
          {[...word.text].map((_, at) => {
            const landed = spelling.landed[at]
            return (
              <span key={at} className="slot" data-filled={landed !== undefined || undefined} data-next={at === spelling.landed.length || undefined}>
                {landed !== undefined && tiles[landed]}
              </span>
            )
          })}
        </span>,
      )}
      <Tray hear={prompt.ask} unheard={prompt.unheard}>
        {tiles.map((letter, tile) => (
          <Tile
            key={tile}
            letters={letter}
            // The picture shows what to write, so nobody has to wait for the voice.
            ready
            retry={undefined}
            gone={spelling.landed.includes(tile)}
            bounced={tile === missed ? spelling.misses : 0}
            hinted={tile === litTile(spelling)}
            onChoose={() => choose(tile)}
          />
        ))}
      </Tray>
    </>
  )
}

function InOrOn({ after, right, onDone }: { after: Word; right: SillyRelation; onDone: () => void }) {
  const [misses, setMisses] = useState(0)
  const prompt = usePrompt([sayLine(sentenceLines.inOrOn)], false, sayWord(after))
  const miss = () => {
    setMisses((before) => before + 1)
    void say(sayLine(line('listen')), ...soundsOf(spelledInSentence(right)))
  }
  return (
    <Tray hear={prompt.ask} unheard={prompt.unheard}>
      {(['in', 'on'] as const).map((one) => (
        <Tile key={one} letters={one} ready retry={undefined} bounced={one === right ? 0 : misses} hinted={one === right && misses > 0} onChoose={one === right ? onDone : miss} />
      ))}
    </Tray>
  )
}

function Period({ after, onDone }: { after: Word; onDone: () => void }) {
  const prompt = usePrompt([sayLine(writingLines.period)], false, sayWord(after))
  return (
    <Tray hear={prompt.ask} unheard={prompt.unheard} ask={writingLines.period}>
      <Tile letters="." ready retry={undefined} onChoose={onDone} />
    </Tray>
  )
}

function Tray({ hear, unheard, ask, children }: { hear: () => void; unheard: boolean; ask?: string; children: ReactNode }) {
  return (
    <div className="tray-row">
      <HearButton onHear={hear} unheard={unheard} />
      {ask && <p className="sign">{ask}</p>}
      <div className="tray" style={{ '--tiles': Children.count(children) } as CSSProperties}>
        {children}
      </div>
    </div>
  )
}
