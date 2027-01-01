import { useEffect, useState, type ReactNode } from 'react'
import { sheetLines } from '../content/lines'
import { giveFile } from '../ui/giveFile'

/** Only an iPhone or iPad has `standalone`. Apps installed on other devices can print by themselves. */
const inHomeScreenApp = () => (navigator as { standalone?: boolean }).standalone === true

interface Props {
  /** The sheet's name in its file's name. */
  name: string
  /** Makes the sheet as a PDF, at once: an iPad only opens the share sheet straight after a tap. */
  pdf: () => Uint8Array<ArrayBuffer>
  /** False while its pictures are on their way. */
  hasPictures?: boolean
  children?: ReactNode
}

/** Print, and whatever other buttons are beside it, above the sheet that it prints. */
export function PrintRow({ name, pdf, hasPictures = true, children }: Props) {
  const ready = useReadingFont() && hasPictures
  const shares = inHomeScreenApp()
  // A second share while the first is open is refused, and would become a download.
  const [sharing, setSharing] = useState(false)
  const print = async () => {
    if (!shares) return window.print()
    setSharing(true)
    try {
      await giveFile(new File([pdf()], `storywood-${name}.pdf`, { type: 'application/pdf' }))
    } finally {
      setSharing(false)
    }
  }
  return (
    <>
      <div className="row">
        <button type="button" className="quiet-button" disabled={!ready || sharing} onClick={() => void print()}>
          {sheetLines.print}
        </button>
        {children}
      </div>
      {shares && <p>{sheetLines.shareThenPrint}</p>}
    </>
  )
}

/** Whether the reading font is here. A sheet printed without it would have letters a child does not know, such as another *a*. */
function useReadingFont(): boolean {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let here = true
    const done = () => here && setReady(true)
    // Without a connection the font may never come, and another one is better than no sheet.
    void Promise.all(['400', '700'].map((weight) => document.fonts.load(`${weight} 40px Andika`))).then(done, done)
    return () => {
      here = false
    }
  }, [])
  return ready
}
