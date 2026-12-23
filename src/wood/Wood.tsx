import { useMemo } from 'react'
import type { Route } from '../app/route'
import type { ClearingId, Pattern } from '../content/types'
import type { ReadingRecord } from '../record/types'
import { CLEARING_NAMES, clearingsIn } from './clearings'
import { stageOf } from './creature'
import { Lantern } from './Lantern'
import { HEIGHT, isTall, wholeWood } from './layout'
import { CreatureArt, grassOf, NestArt, PondArt, TileArt, TreeArt } from './standInArt'
import { Tap } from './Tap'
import { useWidth } from './useWidth'
import './wood.css'

interface WoodProps {
  record: ReadingRecord
  patterns: readonly Pattern[]
  /** The clearing that holds the suggestion. */
  lit: ClearingId | undefined
  onGo: (route: Route) => void
}

/** The whole wood on one screen. The treehouse joins it when there are stories to put in it. */
export function Wood({ record, patterns, lit, onGo }: WoodProps) {
  const width = useWidth()
  const clearings = useMemo(() => clearingsIn(patterns), [patterns])
  const { radius, spots, path, trees } = useMemo(() => wholeWood(width, [...clearings.keys()]), [width, clearings])
  const litAt = lit && spots.get(lit)

  // What stands lower on the screen is nearer, so it is drawn later.
  const standing = [
    ...trees.map((tree) => ({
      y: tree.y,
      art: (
        <g key={`${tree.x},${tree.y}`} transform={`translate(${tree.x} ${tree.y}) scale(${tree.size})`}>
          <TreeArt near={tree.near} />
        </g>
      ),
    })),
    ...[...clearings].map(([clearing, inside]) => {
      const at = spots.get(clearing)!
      return {
        y: at.y,
        art: (
          <Tap key={clearing} name={CLEARING_NAMES[clearing]} x={at.x} y={at.y} size={radius / 190} onTap={() => onGo({ place: 'clearing', id: clearing })}>
            <ellipse className="ring" rx="190" ry="118" fill={grassOf(clearing)} />
            {inside.map((pattern, i) => (
              <g key={pattern.id} transform={nestInMiniature(i, inside.length)}>
                <NestArt />
                <g transform="translate(0 6)">
                  <CreatureArt pattern={pattern.id} stage={stageOf(record, pattern.id)} />
                </g>
                <g transform="translate(0 28)">
                  <TileArt label={pattern.label} />
                </g>
              </g>
            ))}
            <g transform={inside.length > 1 ? 'translate(40 78) scale(.4)' : 'translate(104 42) scale(.4)'}>
              <PondArt />
            </g>
          </Tap>
        ),
      }
    }),
  ].sort((a, b) => a.y - b.y)

  return (
    <main className="wood">
      <h1 className="visually-hidden">Storywood</h1>
      <svg viewBox={`0 0 ${width} ${HEIGHT}`} className="wood-deep">
        <path d={path} className="wood-path" strokeWidth={isTall(width) ? 34 : 46} />
        {standing.map(({ art }) => art)}
        {litAt && (
          <Lantern screen="wood" at={{ x: litAt.x - radius * 0.98, y: litAt.y + radius * 0.3 }} size={isTall(width) ? 0.62 : 0.85} width={width} />
        )}
      </svg>
    </main>
  )
}

function nestInMiniature(index: number, count: number): string {
  if (count === 1) return 'translate(-46 -24) scale(.72)'
  if (count === 2) return index === 0 ? 'translate(-78 -58) scale(.72)' : 'translate(62 -46) scale(.72)'
  return `translate(${(index - (count - 1) / 2) * (300 / count)} -40) scale(${1.5 / count})`
}
