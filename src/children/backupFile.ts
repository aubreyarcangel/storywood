/**
 * Hands a grown-up the backup. An iPad offers its share sheet, where it can go to Files or a message. Everywhere else it is
 * a download.
 */
export async function keepFile({ filename, text }: { filename: string; text: string }): Promise<'kept' | 'cancelled'> {
  const file = new File([text], filename, { type: 'application/json' })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return 'kept'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
      // Sharing was refused, so download it instead.
    }
  }
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
  return 'kept'
}
