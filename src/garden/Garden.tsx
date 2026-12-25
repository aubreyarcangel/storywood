import { useEffect, useMemo, useState } from 'react'
import type { Route } from '../app/route'
import { gardenLines, type LetterNest, letterNests } from '../content/garden'
import { letterCatalog, soundOfLetter } from '../content/letters'
import { buttons } from '../content/lines'
import type { Day, ReadingRecord } from '../record'
import { saySound } from '../voice/speech'
import { hush, say } from '../voice/voice'
import { ARCH, HEIGHT, insideClearing, WAY_OUT_REACHES } from '../wood/layout'
import { Lantern } from '../wood/Lantern'
import { ArchArt, GardenArt, GoArt, NestArt, TileArt } from '../wood/pictures'
import { Tap } from '../wood/Tap'
import { useHatching } from '../wood/useHatching'
import { useWidth } from '../wood/useWidth'
import '../wood/wood.css'
import { creatureIn, gardenLantern } from './garden'

interface GardenProps {
  childId: string
  record: ReadingRecord
  today: Day
  onGo: (route: Route) => void
}

/** The letter garden: a nest for every two letters, and the arch to the wood. The first tap on a nest says its letters' sounds, and the next one opens it. */
export function Garden({ childId, record, today, onGo }: GardenProps) {
  const width = useWidth()
  // What stands over the garden at the top is sized in pixels. The arch has the place that a pond has in a clearing.
  const { size, nests: places, pond } = insideClearing(width, letterNests.length, (WAY_OUT_REACHES * HEIGHT) / innerHeight)
  const stages = useMemo(() => new Map(letterNests.map((nest) => [nest.id, creatureIn(nest, letterNests, record)])), [record])
  const isNew = useHatching(childId, stages)
  const [chosen, setChosen] = useState<string>()
  useEffect(() => hush, [])

  function tapNest({ id, letters, hasLesson }: LetterNest) {
    if (chosen === id && hasLesson) {
      onGo({ place: 'letters', id })
      return
    }
    setChosen(id)
    void say(...letters.map((letter) => saySound(soundOfLetter(letter))))
  }

  // As tall as the pond's room, and in the middle of it. The arch reaches further above its place than below.
  const archSize = size * 0.8
  const archAt = { x: pond.x, y: pond.y + (ARCH.top - ARCH.height / 2) * archSize }
  const lantern = gardenLantern(record, letterCatalog, today)
  const lit = lantern?.by === 'nest' ? places[letterNests.findIndex(({ id }) => id === lantern.id)] : undefined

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
              <NestArt pattern={nest.id} stage={stages.get(nest.id)!} changed={isNew(nest.id)} />
              <g transform="translate(0 44)">
                <TileArt label={nest.label} />
              </g>
              {chosen === nest.id && nest.hasLesson && (
                <g transform="translate(66 -84)">
                  <GoArt />
                </g>
              )}
            </Tap>
          )
        })}
        <Tap name={buttons.wood} x={archAt.x} y={archAt.y} size={archSize} onTap={() => onGo({ place: 'wood' })}>
          <ArchArt />
        </Tap>
      </svg>
      {lit && <Lantern screen="letter-garden" at={{ x: Math.max(lit.x - 100 * size, 40 * size), y: lit.y + 66 * size }} size={size * 0.8} width={width} />}
      {lantern?.by === 'arch' && <Lantern screen="letter-garden" at={{ x: archAt.x, y: archAt.y + ARCH.foot * archSize }} size={archSize * ARCH.lantern} width={width} />}
    </main>
  )
}
