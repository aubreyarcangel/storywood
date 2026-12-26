import { useEffect, useMemo, useState } from 'react'
import type { Route } from '../app/route'
import type { ClearingId, Pattern, PatternId } from '../content/types'
import { type Day, type ReadingRecord, hasMet, type PatternView, viewPattern } from '../record'
import { BackToWood } from '../ui/BackToWood'
import { useReady } from '../ui/useReady'
import { placeNames } from '../content/lines'
import { sayLine, sayWord } from '../voice/speech'
import { hush, say } from '../voice/voice'
import { Pointer } from './Pointer'
import { pointAtNest, pointAtPond, pointAtWayOut } from './pointing'
import { nameOfSpot, type PointerSpot } from './pointerSpot'
import { HEIGHT, insideClearing, WAY_OUT_REACHES } from './layout'
import { creatureTop, GoArt, InsideArt, NestArt, PondArt, TileArt } from './pictures'
import { Tap } from './Tap'
import { type LastSeen, useLastSeen } from './useLastSeen'
import { useWidth } from './useWidth'
import './wood.css'

interface ClearingProps {
  clearing: ClearingId
  /** This clearing's patterns, in the order they are taught. */
  patterns: readonly Pattern[]
  /** How many water lilies are on its pond. */
  lilies: number
  /** Whose wood this is, so that one child's creatures are not mistaken for another's. */
  childId: string
  record: ReadingRecord
  today: Day
  /** What the pointer points at, here or elsewhere in the wood. */
  pointer: PointerSpot | undefined
  onGo: (route: Route) => void
}

/** How each nest looked when a child last saw it. */
const lastSeen: LastSeen<Nest> = new Map()

/** What the first tap on a nest says. */
const nameOf = (pattern: Pattern) => [sayLine(pattern.spokenName), sayWord(pattern.example)]

type Nest = Pick<PatternView, 'creature' | 'flowers'>

/** Inside one clearing: a nest for each pattern, and the pond for sentences. The first tap on a nest says its name, for a child who cannot
 *  read its tile yet, and the next one opens it. */
export function Clearing({ clearing, patterns, lilies, childId, record, today, pointer, onGo }: ClearingProps) {
  const width = useWidth()
  // The way out is sized in pixels.
  const pixel = HEIGHT / innerHeight
  const { size, nests, pond } = insideClearing(width, patterns.length, WAY_OUT_REACHES * pixel)
  const looks = useMemo(() => new Map(patterns.map(({ id }): [string, Nest] => [id, viewPattern(record, id, today)])), [patterns, record, today])
  const before = useLastSeen(lastSeen, childId, looks)

  const [chosen, setChosen] = useState<PatternId>()
  useEffect(() => hush, [])
  function tapNest(pattern: Pattern) {
    if (chosen === pattern.id) {
      onGo({ place: 'pattern', id: pattern.id })
      return
    }
    setChosen(pattern.id)
    void say(...nameOf(pattern))
  }

  // The pond opens on the pattern whose sentence the pointer suggests, or the newest one here that the child has met.
  const suggested = pointer && 'pattern' in pointer ? patterns.find(({ id }) => id === pointer.pattern) : undefined
  const home = suggested ?? patterns.filter(({ id }) => hasMet(record, id)).at(-1) ?? patterns[0]
  const nestAt = pointer?.in === clearing ? patterns.findIndex(({ id }) => id === pointer.by) : -1
  const nest = patterns[nestAt]
  useReady(nest ? nameOf(nest) : [])
  const top = WAY_OUT_REACHES * pixel
  // When the suggestion is somewhere else, it points at the way out.
  const at =
    pointer?.in !== clearing ? pointAtWayOut(pixel) : nest ? pointAtNest(nests, nestAt, size, creatureTop(nest.id, looks.get(nest.id)!.creature), top) : pointAtPond(pond, size)
  const target = pointer?.in === clearing ? nameOfSpot(pointer) : 'way out'
  // A nest that is chosen has an arrow of its own.
  const found = nest !== undefined && nest.id === chosen

  return (
    <main className="wood">
      <h1 className="visually-hidden">{placeNames[clearing]}</h1>
      <BackToWood onLeave={() => onGo({ place: 'wood' })} />
      <svg viewBox={`0 0 ${width} ${HEIGHT}`} className="wood-inside">
        <InsideArt clearing={clearing} width={width} height={HEIGHT} />
        <rect className="scene-shade" width={width} height={HEIGHT} />
        {patterns.map((pattern, i) => {
          const at = nests[i]
          if (!at) return null
          const { creature, flowers } = looks.get(pattern.id)!
          const seen = before(pattern.id)
          const changed = seen !== undefined && seen.creature !== creature
          const newFlowers = seen ? Math.max(0, flowers - seen.flowers) : 0
          return (
            <Tap key={pattern.id} name={pattern.spokenName} x={at.x} y={at.y} size={size} chosen={chosen === pattern.id} onTap={() => tapNest(pattern)}>
              <rect x="-100" y="-145" width="200" height="270" fill="transparent" />
              <NestArt pattern={pattern.id} stage={creature} flowers={flowers} changed={changed} newFlowers={newFlowers} />
              <g transform="translate(0 44)">
                <TileArt label={pattern.label} picture={pattern.signPicture} />
              </g>
              {chosen === pattern.id && (
                <g transform="translate(66 -84)">
                  <GoArt />
                </g>
              )}
            </Tap>
          )
        })}
        <Tap name={placeNames.sentences} x={pond.x} y={pond.y} size={size} onTap={() => onGo({ place: 'sentences', ...(home && { id: home.id }) })}>
          <PondArt lilies={lilies} />
        </Tap>
      </svg>
      {pointer && (
        <Pointer key={target} screen={`${childId}/${clearing}`} target={target} at={at} width={width} byWayOut={pointer.in !== clearing} hidden={found} />
      )}
    </main>
  )
}
