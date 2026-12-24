import { useEffect, useMemo } from 'react'
import type { Route } from '../app/route'
import type { Pattern } from '../content/types'
import { type Catalog, type Day, type ReadingRecord, viewPattern } from '../record'
import { placeNames } from '../content/lines'
import { clearingsIn } from './clearings'
import { Lantern } from './Lantern'
import { hasLily, type LanternSpot } from './lanternSpot'
import { HEIGHT, isCrowded, isTall, needsFullWood, seatsFromAbove, wholeWood } from './layout'
import { fetchAhead, GroundArt, MatArt, NestArt, PondArt, TileArt, TreeArt, TreehouseArt } from './pictures'
import { Tap } from './Tap'
import { useWidth } from './useWidth'
import './wood.css'

interface WoodProps {
  /** The patterns whose grades are on. */
  patterns: readonly Pattern[]
  /** Every pattern there is. They decide the wood's shape, so that nothing moves when a grade is turned off. */
  all: readonly Pattern[]
  catalog: Catalog
  record: ReadingRecord
  today: Day
  lantern: LanternSpot | undefined
  onGo: (route: Route) => void
}

/** The whole wood on one screen. The treehouse is there when it has stories. */
export function Wood({ patterns, all, catalog, record, today, lantern, onGo }: WoodProps) {
  const width = useWidth()
  const tall = isTall(width)
  const clearings = useMemo(() => clearingsIn(patterns), [patterns])
  useEffect(() => fetchAhead(clearings.keys()), [clearings])
  const everyClearing = useMemo(() => clearingsIn(all), [all])
  const full = needsFullWood(everyClearing.keys())
  // Once one is crowded, the tiles would be too small to read from up here, so no clearing shows them, or its pond.
  const bare = [...everyClearing.values()].some((inside) => isCrowded(inside.length))
  const hasStories = catalog.stories.length > 0
  const { radius, spots, path, trees } = useMemo(() => wholeWood(width, [...clearings.keys(), ...(hasStories ? (['treehouse'] as const) : [])], full), [width, clearings, hasStories, full])
  const treehouse = spots.get('treehouse')
  const litAt = lantern && spots.get(lantern.in)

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
          <Tap key={clearing} name={placeNames[clearing]} x={at.x} y={at.y} size={radius / 190} onTap={() => onGo({ place: 'clearing', id: clearing })}>
            <MatArt clearing={clearing} />
            {inside.map((pattern, i) => (
              <g key={pattern.id} transform={bare ? seated(i, inside.length) : nestInMiniature(i, inside.length)}>
                <NestArt pattern={pattern.id} stage={viewPattern(record, pattern.id, today).creature} />
                {!bare && (
                  <g transform="translate(0 28)">
                    <TileArt label={pattern.label} />
                  </g>
                )}
              </g>
            ))}
            {!bare && (
              <g transform={inside.length > 1 ? 'translate(14 68) scale(.34)' : 'translate(104 36) scale(.4)'}>
                <PondArt lily={hasLily(record, catalog, inside)} />
              </g>
            )}
          </Tap>
        ),
      }
    }),
    ...(treehouse
      ? [
          {
            y: treehouse.y + 20,
            art: (
              <Tap key="treehouse" name={placeNames.treehouse} x={treehouse.x} y={treehouse.y} size={(radius / 185) * (tall ? 0.62 : 0.8)} onTap={() => onGo({ place: 'treehouse' })}>
                <TreehouseArt />
              </Tap>
            ),
          },
        ]
      : []),
  ].sort((a, b) => a.y - b.y)

  return (
    <main className="wood">
      <h1 className="visually-hidden">{placeNames.wood}</h1>
      <svg viewBox={`0 0 ${width} ${HEIGHT}`} className="wood-deep">
        <GroundArt width={width} height={HEIGHT} />
        <path d={path} className="wood-path" strokeWidth={tall ? 34 : 46} />
        <path d={path} className="wood-stitches" />
        {standing.map(({ art }) => art)}
        {litAt && (
          <Lantern screen="wood" at={{ x: litAt.x - radius * (lantern?.in === 'treehouse' ? 0.6 : 1.1), y: litAt.y + radius * 0.5 }} size={tall ? 0.62 : 0.85} width={width} />
        )}
      </svg>
    </main>
  )
}

function seated(index: number, count: number): string {
  const { x, y, size } = seatsFromAbove(count)[index]!
  return `translate(${x} ${y}) scale(${size})`
}

function nestInMiniature(index: number, count: number): string {
  if (count === 1) return 'translate(-46 -24) scale(.72)'
  if (count === 2) return index === 0 ? 'translate(-78 -58) scale(.72)' : 'translate(62 -46) scale(.72)'
  return `translate(${(index - (count - 1) / 2) * (360 / count)} -32) scale(${1.85 / count})`
}
