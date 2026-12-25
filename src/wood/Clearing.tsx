import { useEffect, useRef, useState } from 'react'
import type { Route } from '../app/route'
import type { ClearingId, Pattern, PatternId } from '../content/types'
import { type Day, type PatternView, type ReadingRecord, hasMet, viewPattern } from '../record'
import { BackToWood } from '../ui/BackToWood'
import { placeNames } from '../content/lines'
import { SETTLE_MS } from '../ui/useSettled'
import { sayLine, sayWord } from '../voice/speech'
import { hush, say } from '../voice/voice'
import { Lantern } from './Lantern'
import type { LanternSpot } from './lanternSpot'
import { HEIGHT, insideClearing, isCrowded, isTall, WAY_OUT_REACHES } from './layout'
import { GoArt, InsideArt, NestArt, PondArt, TileArt } from './pictures'
import { Tap } from './Tap'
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
  /** Where the lantern belongs, here or elsewhere in the wood. */
  lantern: LanternSpot | undefined
  onGo: (route: Route) => void
}

/** How each creature looked when the child last saw it, so that a new one can be seen to hatch or grow. */
const lastSeen = new Map<string, PatternView['creature']>()

/** Inside one clearing: a nest for each pattern, and the pond for sentences. The first tap on a nest says its name, for a child who cannot
 *  read its tile yet, and the next one opens it. */
export function Clearing({ clearing, patterns, lilies, childId, record, today, lantern, onGo }: ClearingProps) {
  const width = useWidth()
  // The way out is sized in pixels.
  const pixel = HEIGHT / innerHeight
  const { size, nests, pond } = insideClearing(width, patterns.length, WAY_OUT_REACHES * pixel)
  const [before] = useState(() => new Map(lastSeen))
  useEffect(() => {
    for (const { id } of patterns) lastSeen.set(`${childId}/${id}`, viewPattern(record, id, today).creature)
  }, [childId, patterns, record, today])

  const [chosen, setChosen] = useState<PatternId>()
  const chosenAt = useRef(0)
  useEffect(() => hush, [])
  function tapNest(pattern: Pattern) {
    if (chosen === pattern.id) {
      // The second tap of a double tap would cut the name off.
      if (Date.now() - chosenAt.current >= SETTLE_MS) onGo({ place: 'pattern', id: pattern.id })
      return
    }
    chosenAt.current = Date.now()
    setChosen(pattern.id)
    void say(sayLine(pattern.spokenName), sayWord(pattern.example))
  }

  // The pond opens on the pattern whose sentence the lantern suggests, or the newest one here that the child has met.
  const suggested = lantern && 'pattern' in lantern ? patterns.find(({ id }) => id === lantern.pattern) : undefined
  const home = suggested ?? patterns.filter(({ id }) => hasMet(record, id)).at(-1) ?? patterns[0]
  const tall = isTall(width)
  // When the suggestion is somewhere else, the lantern waits by the way out.
  const crowded = isCrowded(patterns.length)
  let lit = { x: 128 * pixel, y: crowded ? 84 * pixel : Math.max(170, 80 * pixel) }
  let lanternSize = tall ? 0.8 : 1.05
  // A crowded clearing's first nests start just below the way out, so there the lantern is no taller than its button.
  if (crowded) lanternSize = Math.min(lanternSize, 0.44 * pixel)
  if (lantern?.in === clearing) {
    const nest = nests[patterns.findIndex(({ id }) => id === lantern.by)]
    lit = nest ? { x: nest.x - 120 * size, y: nest.y + 66 * size } : { x: pond.x - 165 * size, y: pond.y + 26 * size }
    if (crowded) {
      lanternSize = size * 0.8
      lit.x = Math.max(lit.x, 40 * size)
    }
  }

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
          const stage = viewPattern(record, pattern.id, today).creature
          const seen = before.get(`${childId}/${pattern.id}`)
          const changed = seen !== undefined && seen !== stage
          return (
            <Tap key={pattern.id} name={pattern.spokenName} x={at.x} y={at.y} size={size} chosen={chosen === pattern.id} onTap={() => tapNest(pattern)}>
              <rect x="-100" y="-145" width="200" height="270" fill="transparent" />
              <NestArt pattern={pattern.id} stage={stage} changed={changed} />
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
      {lantern && <Lantern screen={clearing} at={lit} size={lanternSize} width={width} />}
    </main>
  )
}
