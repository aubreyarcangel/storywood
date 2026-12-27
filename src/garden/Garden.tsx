import { useEffect, useMemo, useState } from 'react'
import type { Route } from '../app/route'
import { gardenLines, type LetterNest, letterNests } from '../content/garden'
import { letterCatalog, soundOfLetter } from '../content/letters'
import { buttons } from '../content/lines'
import type { Day, ReadingRecord } from '../record'
import { saySound } from '../voice/speech'
import { useReady } from '../ui/useReady'
import { hush, say } from '../voice/voice'
import { ARCH, HEIGHT, insideClearing, WAY_OUT_REACHES } from '../wood/layout'
import { Pointer } from '../wood/Pointer'
import { pointAtNest, pointAtWayToWood } from '../wood/pointing'
import { ArchArt, creatureTop, GardenArt, GoArt, NestArt, TileArt } from '../wood/pictures'
import { Tap } from '../wood/Tap'
import { useHatching } from '../wood/useHatching'
import { useWidth } from '../wood/useWidth'
import '../wood/wood.css'
import { creatureIn, gardenPointer } from './garden'

interface GardenProps {
  childId: string
  record: ReadingRecord
  today: Day
  /** Goes to the wood. There is no arch without it. */
  onWood?: (() => void) | undefined
  onGo: (route: Route) => void
}

/** What the first tap on a nest says. */
const soundsIn = (letters: readonly string[]) => letters.map((letter) => saySound(soundOfLetter(letter)))

/** The letter garden: a nest for every two letters, and the arch to the wood when there is a wood to go to. The first tap on a nest says its letters' sounds, and the next one opens it. */
export function Garden({ childId, record, today, onWood, onGo }: GardenProps) {
  const width = useWidth()
  // What stands over the garden at the top is sized in pixels. The arch has the place that a pond has in a clearing.
  const top = (WAY_OUT_REACHES * HEIGHT) / innerHeight
  const { size, nests: places, pond } = insideClearing(width, letterNests.length, top)
  const stages = useMemo(() => new Map(letterNests.map((nest) => [nest.id, creatureIn(nest, letterNests, record)])), [record])
  const isNew = useHatching(childId, stages)
  const [chosen, setChosen] = useState<string>()
  useEffect(() => hush, [])

  function tapNest({ id, letters }: LetterNest) {
    if (chosen === id) {
      onGo({ place: 'letters', id })
      return
    }
    setChosen(id)
    void say(...soundsIn(letters))
  }

  // As tall as the pond's room, and in the middle of it. The arch reaches further above its place than below.
  const archSize = size * 0.8
  const archAt = { x: pond.x, y: pond.y + (ARCH.top - ARCH.height / 2) * archSize }
  const pointer = gardenPointer(record, letterCatalog, today)
  const nestAt = pointer?.by === 'nest' ? letterNests.findIndex(({ id }) => id === pointer.id) : -1
  useReady(soundsIn(letterNests[nestAt]?.letters ?? []))
  const next = letterNests[nestAt]
  const target = next?.id ?? 'arch'
  const at = next ? pointAtNest(places, nestAt, size, creatureTop(next.id, stages.get(next.id)!), top) : pointer && pointAtWayToWood({ ...archAt, size: archSize })

  return (
    <main className="wood">
      <h1 className="visually-hidden">{gardenLines.name}</h1>
      <svg viewBox={`0 0 ${width} ${HEIGHT}`} className="wood-inside">
        <GardenArt width={width} height={HEIGHT} />
        <rect className="scene-shade" width={width} height={HEIGHT} />
        {letterNests.map((nest, i) => {
          const at = places[i]!
          return (
            <Tap key={nest.id} name={nest.name} x={at.x} y={at.y} size={size} chosen={chosen === nest.id} onTap={() => tapNest(nest)}>
              <rect x="-100" y="-145" width="200" height="270" fill="transparent" />
              <NestArt pattern={nest.id} stage={stages.get(nest.id)!} flowers={0} changed={isNew(nest.id)} />
              <g transform="translate(0 44)">
                <TileArt label={nest.label} />
              </g>
              {chosen === nest.id && (
                <g transform="translate(66 -84)">
                  <GoArt />
                </g>
              )}
            </Tap>
          )
        })}
        {onWood && (
          <Tap name={buttons.wood} x={archAt.x} y={archAt.y} size={archSize} onTap={onWood}>
            <ArchArt />
          </Tap>
        )}
      </svg>
      {/* A nest that is chosen has an arrow of its own. */}
      {at && <Pointer key={target} screen={`${childId}/letter-garden`} target={target} at={at} width={width} hidden={next !== undefined && chosen === next.id} />}
    </main>
  )
}
