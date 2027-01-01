/** A sheet as a one-page PDF, for the home screen app: `window.print()` does nothing there, but its share sheet has a Print of its own. */
import { TALL, WIDE, type Mark } from './layout'

/** US Letter in points, 72 to an inch. The sheet sits half an inch in from the top and the sides. */
const LETTER = { wide: 612, tall: 792, margin: 36 }
/** Dots for each CSS pixel. This makes 240 to an inch. */
const SHARP = 2.5

/** A piece of a picture on a sheet, in the units of its own drawing. */
export interface Drawn {
  image: CanvasImageSource
  x: number
  y: number
  width: number
  height: number
  /** The shape it shows through. */
  shape: string | undefined
  /** Where the drawing is on the sheet, and the square of the drawing that shows there. */
  on: { x: number; y: number; side: number }
  from: { x: number; y: number; side: number }
}

/** Draws at once, without waiting for anything, because an iPad only opens the share sheet straight after a tap. */
export function pdfOf(marks: readonly Mark[], pictures: readonly Drawn[] = []): Uint8Array<ArrayBuffer> {
  const canvas = document.createElement('canvas')
  canvas.width = WIDE * SHARP
  canvas.height = Math.ceil(TALL * SHARP)
  const pen = canvas.getContext('2d')
  if (!pen) throw new Error('This device cannot draw the sheet')
  pen.fillStyle = 'white'
  pen.fillRect(0, 0, canvas.width, canvas.height)
  pen.fillStyle = 'black'
  pen.lineWidth = 1.5
  const family = getComputedStyle(document.documentElement).getPropertyValue('--font-reading')
  for (const { image, x, y, width, height, shape, on, from } of pictures) {
    const scale = (SHARP * on.side) / from.side
    pen.save()
    pen.setTransform(scale, 0, 0, scale, SHARP * on.x - from.x * scale, SHARP * on.y - from.y * scale)
    pen.beginPath()
    pen.rect(from.x, from.y, from.side, from.side)
    pen.clip()
    if (shape) pen.clip(new Path2D(shape))
    pen.drawImage(image, x, y, width, height)
    pen.restore()
  }
  for (const mark of marks) {
    pen.setTransform(SHARP, 0, 0, SHARP, mark.x * SHARP, mark.y * SHARP)
    if ('path' in mark) {
      pen.stroke(new Path2D(mark.path))
    } else {
      pen.font = `${mark.bold ? 700 : 400} ${mark.size}px ${family}`
      pen.textAlign = mark.middle ? 'center' : 'left'
      pen.fillText(mark.text, 0, 0)
    }
  }
  const jpeg = atob(canvas.toDataURL('image/jpeg', 0.9).split(',')[1]!)
  return onePage(jpeg, canvas.width, canvas.height)
}

/** The smallest PDF that holds one picture. `jpeg` has one character for each byte, and so does the file made here. */
export function onePage(jpeg: string, wide: number, tall: number): Uint8Array<ArrayBuffer> {
  const across = LETTER.wide - 2 * LETTER.margin
  const down = (across * tall) / wide
  const place = `${across} 0 0 ${down.toFixed(2)} ${LETTER.margin} ${(LETTER.tall - LETTER.margin - down).toFixed(2)} cm /Sheet Do`
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${LETTER.wide} ${LETTER.tall}] /Resources << /XObject << /Sheet 5 0 R >> >> /Contents 4 0 R >>`,
    `<< /Length ${place.length} >>\nstream\n${place}\nendstream`,
    `<< /Type /XObject /Subtype /Image /Width ${wide} /Height ${tall} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n${jpeg}\nendstream`,
  ]
  let file = '%PDF-1.4\n'
  const starts = objects.map((object, i) => {
    const start = file.length
    file += `${i + 1} 0 obj\n${object}\nendobj\n`
    return start
  })
  const table = file.length
  file += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${starts.map((start) => `${String(start).padStart(10, '0')} 00000 n \n`).join('')}`
  file += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${table}\n%%EOF\n`
  return Uint8Array.from(file, (one) => one.charCodeAt(0))
}
