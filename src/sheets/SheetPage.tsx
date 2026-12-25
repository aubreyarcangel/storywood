import { layOut, TALL, WIDE } from './layout'
import type { ReadingSheet } from './sheet'

export function SheetPage({ sheet, name }: { sheet: ReadingSheet; name: string }) {
  return (
    <svg className="sheet" viewBox={`0 0 ${WIDE} ${TALL}`} role="img" aria-label={name}>
      {layOut(sheet).map((mark, i) =>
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
