import { useEffect, useMemo, useState } from 'react'
import type { Route } from '../app/route'
import type { ClearingId, Pattern, PatternId } from '../content/types'
import type { ReadingRecord } from '../record/types'
import { BackToWood } from '../ui/BackToWood'
import { CLEARING_NAMES } from './clearings'
import { type Stage, stageOf } from './creature'
import { Lantern } from './Lantern'
import { HEIGHT, insideClearing, isTall, steadyRandom } from './layout'
import { CreatureArt, grassOf, NestArt, PondArt, TileArt, TreeArt } from './standInArt'
import { Tap } from './Tap'
import { useWidth } from './useWidth'
import './wood.css'

interface ClearingProps {
  clearing: ClearingId
  /** This clearing's patterns, in the order they are taught. */
  patterns: readonly Pattern[]
  record: ReadingRecord
  /** The suggested pattern, wherever in the wood it is. */
  suggested: PatternId | undefined
  onGo: (route: Route) => void
}

/** How each creature looked when the child last saw it, so that a new one can be seen to hatch or grow. */
const lastSeen = new Map<PatternId, Stage>()

/** Inside one clearing: a nest for each pattern, and the pond for sentences. */
export function Clearing({ clearing, patterns, record, suggested, onGo }: ClearingProps) {
  const width = useWidth()
  const { size, nests, pond } = insideClearing(width, patterns.length)
  const trees = useMemo(() => edge(width), [width])
  const [before] = useState(() => new Map(lastSeen))
  useEffect(() => {
    for (const { id } of patterns) lastSeen.set(id, stageOf(record, id))
  }, [patterns, record])

  const lit = nests[patterns.findIndex(({ id }) => id === suggested)]
  const tall = isTall(width)

  return (
    <main className="wood">
      <h1 className="visually-hidden">{CLEARING_NAMES[clearing]}</h1>
      <BackToWood onLeave={() => onGo({ place: 'wood' })} />
      <svg viewBox={`0 0 ${width} ${HEIGHT}`} className="wood-inside">
        <rect y="420" width={width} height="600" className="wood-far-grass" />
        <ellipse cx={width / 2} cy="730" rx={width * 0.56} ry="360" fill={grassOf(clearing)} />
        {trees.map((tree) => (
          <g key={tree.x} transform={`translate(${tree.x} ${tree.y}) scale(${tree.size})`}>
            <TreeArt near={clearing} />
          </g>
        ))}
        {patterns.map((pattern, i) => {
          const at = nests[i]
          if (!at) return null
          const stage = stageOf(record, pattern.id)
          const changed = before.has(pattern.id) && before.get(pattern.id) !== stage
          return (
            <Tap key={pattern.id} name={pattern.spokenName} x={at.x} y={at.y} size={size} onTap={() => onGo({ place: 'pattern', id: pattern.id })}>
              <rect x="-100" y="-145" width="200" height="270" fill="transparent" />
              <NestArt />
              <g transform="translate(0 6)">
                <g className={changed ? 'creature-changed' : undefined}>
                  <CreatureArt pattern={pattern.id} stage={stage} />
                </g>
              </g>
              <g transform="translate(0 44)">
                <TileArt label={pattern.label} />
              </g>
            </Tap>
          )
        })}
        <Tap name="Sentences" x={pond.x} y={pond.y} size={size} onTap={() => onGo({ place: 'sentences' })}>
          <PondArt />
        </Tap>
        {suggested && (
          // When the suggestion is somewhere else, the lantern waits by the way out.
          <Lantern screen={clearing} at={lit ? { x: lit.x - 120 * size, y: lit.y + 66 * size } : { x: tall ? 250 : 190, y: 170 }} size={tall ? 0.8 : 1.05} width={width} />
        )}
      </svg>
    </main>
  )
}

/** The row of trees at the clearing's far edge. */
function edge(width: number) {
  const random = steadyRandom(17)
  const count = Math.round(width / 82)
  return Array.from({ length: count + 1 }, (_, i) => ({
    x: (i * width) / count + random() * 24 - 12,
    y: 350 + random() * 50 + 90 * Math.abs(i / count - 0.5),
    size: 1.15 + random() * 0.35,
  }))
}
