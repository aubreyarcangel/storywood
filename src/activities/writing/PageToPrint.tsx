import { useEffect, useRef, useState } from 'react'
import { writingLines } from '../../content/writing'
import { pdfOf, type Drawn } from '../../sheets/pdf'
import { PrintRow } from '../../sheets/PrintRow'
import { SheetPage } from '../../sheets/SheetPage'
import { BackToWood } from '../../ui/BackToWood'
import { ScenePicture } from '../sentence/ScenePicture'
import { sillyPicture } from '../sentence/silly'
import { textOf, type PageInBook } from './pages'
import { onPaper, PICTURE } from './paper'
import '../../sheets/sheets.css'

/** A page of the child's book to print. The free writing happens on it, in pencil. */
export function PageToPrint({ page: { scene }, onBack }: { page: PageInBook; onBack: () => void }) {
  const sheet = useRef<SVGSVGElement>(null)
  const [pictures, setPictures] = useState<readonly Drawn[]>()
  useEffect(() => {
    let here = true
    void drawnOn(sheet.current!).then((found) => here && setPictures(found))
    return () => {
      here = false
    }
  }, [])
  const marks = onPaper(textOf(scene))
  return (
    <main className="screen sheets">
      <BackToWood onLeave={onBack} name={writingLines.back} />
      <PrintRow name="my-page" pdf={() => pdfOf(marks, pictures)} hasPictures={pictures !== undefined} />
      <SheetPage ref={sheet} marks={marks} name={`${writingLines.toPrint}: ${textOf(scene)}`}>
        <svg x={PICTURE.x} y={PICTURE.y} width={PICTURE.side} height={PICTURE.side}>
          <ScenePicture picture={sillyPicture(scene)} />
        </svg>
      </SheetPage>
    </main>
  )
}

/**
 * The pieces of the picture as the screen has them, for the PDF, once each has loaded. Read off the screen so that the two are always
 * the same. One that cannot be loaded is left out: a page with room to draw is better than none.
 */
async function drawnOn(sheet: SVGSVGElement): Promise<readonly Drawn[]> {
  const scene = sheet.querySelector<SVGSVGElement>('.scene')!
  const { x, y, width: side } = scene.viewBox.baseVal
  const all = await Promise.all(
    [...scene.querySelectorAll('image')].map(async (piece): Promise<Drawn | undefined> => {
      const image = new Image()
      image.src = piece.href.baseVal
      try {
        await image.decode()
      } catch {
        return undefined
      }
      const box = { x: piece.x.baseVal.value, y: piece.y.baseVal.value, width: piece.width.baseVal.value, height: piece.height.baseVal.value }
      const shape = piece.closest('[clip-path]') ? scene.querySelector('clipPath path')?.getAttribute('d') : undefined
      return { image, ...box, shape: shape ?? undefined, on: PICTURE, from: { x, y, side } }
    }),
  )
  return all.filter((one) => one !== undefined)
}
