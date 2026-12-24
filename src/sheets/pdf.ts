/** A sheet as a one-page PDF, for the home screen app: `window.print()` does nothing there, but its share sheet has a Print of its own. */
import { layOut, TALL, WIDE } from './layout'
import type { ReadingSheet } from './sheet'

/** US Letter in points, 72 to an inch. The sheet sits half an inch in from the top and the sides. */
const LETTER = { wide: 612, tall: 792, margin: 36 }
/** Dots for each CSS pixel. This makes 240 to an inch. */
const SHARP = 2.5

/** Draws at once, without waiting for anything, because an iPad only opens the share sheet straight after a tap. */
export function pdfOf(sheet: ReadingSheet): Uint8Array<ArrayBuffer> {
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
  for (const mark of layOut(sheet)) {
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
