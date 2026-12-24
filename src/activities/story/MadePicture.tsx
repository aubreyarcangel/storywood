import { type ReactNode, useState } from 'react'

interface Props {
  /** Undefined until the picture has been made. */
  src: string | undefined
  alt: string
  className: string
  /** The stand-in, for a picture that is not made or does not load. */
  children: ReactNode
}

export function MadePicture({ src, alt, className, children }: Props) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) return children
  return <img className={className} src={src} alt={alt} onError={() => setFailed(true)} />
}
