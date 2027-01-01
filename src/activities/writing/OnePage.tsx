import type { CSSProperties } from 'react'
import { spelledInSentence } from '../../content/spellings'
import { writingLines } from '../../content/writing'
import { BackToWood } from '../../ui/BackToWood'
import { ClearingBehind } from '../../ui/ClearingBehind'
import { HearButton } from '../../ui/HearButton'
import { SoundedWord } from '../../ui/SoundedWord'
import { sayLine } from '../../voice/speech'
import { say } from '../../voice/voice'
import { ScenePicture } from '../sentence/ScenePicture'
import { sillyHalves, sillyPicture } from '../sentence/silly'
import { emsOf, textOf, type PageInBook } from './pages'

interface Props {
  page: PageInBook
  onPrint: () => void
  onBack: () => void
}

/** One page the child wrote, large. Nothing is read aloud until it is asked for, so that they can read it to someone. */
export function OnePage({ page: { scene }, onPrint, onBack }: Props) {
  return (
    <main className="writing one-page">
      <ClearingBehind clearing="short-vowels" />
      <BackToWood onLeave={onBack} name={writingLines.back} />
      <div className="silly-picture">
        <ScenePicture picture={sillyPicture(scene)} />
      </div>
      <p className="write-line reading" style={{ '--ems': emsOf(scene) } as CSSProperties}>
        {textOf(scene).split(' ').map((text, i) => (
          <SoundedWord key={i} word={spelledInSentence(text.replace('.', ''))} shown={text} />
        ))}
      </p>
      <div className="page-buttons">
        <HearButton onHear={() => void say(...sillyHalves(scene).map(sayLine))} />
        <button type="button" className="big-button quiet" onClick={onPrint}>
          {writingLines.toPrint}
        </button>
      </div>
    </main>
  )
}
