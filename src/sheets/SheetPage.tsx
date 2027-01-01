import type { ReactNode, Ref } from 'react'
import { TALL, WIDE, type Mark } from './layout'

interface Props {
  marks: readonly Mark[]
  name: string
  /** Pictures, already in their places. */
  children?: ReactNode
  ref?: Ref<SVGSVGElement>
}

export function SheetPage({ marks, name, children, ref }: Props) {
  return (
    <svg ref={ref} className="sheet" viewBox={`0 0 ${WIDE} ${TALL}`} role="img" aria-label={name}>
      {children}
      {marks.map((mark, i) =>
        'path' in mark ? (
          <path key={i} d={mark.path} transform={`translate(${mark.x} ${mark.y})`} />
        ) : (
          <text key={i} x={mark.x} y={mark.y} fontSize={mark.size} fontWeight={mark.bold && 700} textAnchor={mark.middle && 'middle'}>
            {mark.text}
          </text>
        ),
      )}
    </svg>
  )
}
