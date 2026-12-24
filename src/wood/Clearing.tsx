import { useEffect, useMemo, useState } from 'react'
import type { Route } from '../app/route'
import type { ClearingId, Pattern } from '../content/types'
import { type Catalog, type Day, type PatternView, type ReadingRecord, hasMet, viewPattern } from '../record'
import { BackToWood } from '../ui/BackToWood'
import { placeNames } from '../content/lines'
import { Lantern } from './Lantern'
import { hasLily, type LanternSpot } from './lanternSpot'
import { HEIGHT, insideClearing, isTall, steadyRandom } from './layout'
import { CreatureArt, grassOf, NestArt, PondArt, TileArt, TreeArt } from './standInArt'
import { Tap } from './Tap'
import { useWidth } from './useWidth'
import './wood.css'

interface ClearingProps {
  clearing: ClearingId
  /** This clearing's patterns, in the order they are taught. */
  patterns: readonly Pattern[]
  catalog: Catalog
  /** Whose wood this is, so that one child's creatures are not mistaken for another's. */
  childId: string
  record: ReadingRecord
  today: Day
  /** Where the lantern belongs, here or elsewhere in the wood. */
  lantern: LanternSpot | undefined
  onGo: (route: Route) => void
}

/** How each creature looked when the child last saw it, so that a new one can be seen to hatch or grow. */
const lastSeen = new Map<string, PatternView['creature']>()

/** Inside one clearing: a nest for each pattern, and the pond for sentences. */
export function Clearing({ clearing, patterns, catalog, childId, record, today, lantern, onGo }: ClearingProps) {
  const width = useWidth()
  const { size, nests, pond } = insideClearing(width, patterns.length)
  const trees = useMemo(() => edge(width), [width])
  const [before] = useState(() => new Map(lastSeen))
  useEffect(() => {
    for (const { id } of patterns) lastSeen.set(`${childId}/${id}`, viewPattern(record, id, today).creature)
  }, [childId, patterns, record, today])

  // The pond opens on the pattern whose sentence the lantern suggests, or the newest one here that the child has met.
  const suggested = lantern && 'pattern' in lantern ? patterns.find(({ id }) => id === lantern.pattern) : undefined
  const home = suggested ?? patterns.filter(({ id }) => hasMet(record, id)).at(-1) ?? patterns[0]
  const tall = isTall(width)
  // When the suggestion is somewhere else, the lantern waits by the way out, whose button is sized in pixels.
  const pixel = HEIGHT / innerHeight
  let lit = { x: 128 * pixel, y: Math.max(170, 80 * pixel) }
  if (lantern?.in === clearing) {
    const nest = nests[patterns.findIndex(({ id }) => id === lantern.by)]
    lit = nest ? { x: nest.x - 120 * size, y: nest.y + 66 * size } : { x: pond.x - 165 * size, y: pond.y + 26 * size }
  }

  return (
    <main className="wood">
      <h1 className="visually-hidden">{placeNames[clearing]}</h1>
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
          const stage = viewPattern(record, pattern.id, today).creature
          const seen = before.get(`${childId}/${pattern.id}`)
          const changed = seen !== undefined && seen !== stage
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
        <Tap name={placeNames.sentences} x={pond.x} y={pond.y} size={size} onTap={() => onGo({ place: 'sentences', ...(home && { id: home.id }) })}>
          <PondArt lily={hasLily(record, catalog, patterns)} />
        </Tap>
        {lantern && <Lantern screen={clearing} at={lit} size={tall ? 0.8 : 1.05} width={width} />}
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
