/** PROTOTYPE, throw away. See index.html. It borrows the real wood's pictures and changes nothing in the app. */
import '@fontsource/andika/latin-400.css'
import '@fontsource/andika/latin-700.css'
import '../../src/ui/base.css'
import '../../src/ui/question.css'
import '../../src/children/children.css'
import '../../src/wood/wood.css'
import { type ReactNode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import type { Grade } from '../../src/content/types'
import sizes from '../../src/wood/pictures/sizes.json'
import { BackToWood } from '../../src/ui/BackToWood'
import { GradeButtons } from '../../src/wood/GradeButtons'
import { steadyRandom } from '../../src/wood/layout'
import { clearingPicture, GroundArt, LanternArt, MatArt, NestArt, PondArt, TileArt, TreeArt, TreehouseArt } from '../../src/wood/pictures'
import { FOURTEEN, type Group, type Land, nest, type Nest, SEVEN } from './data'

const query = new URLSearchParams(location.search)
const version = query.get('version') ?? 'full'
const count = Number(query.get('patterns') ?? 55)
const whole = query.has('whole')

const HEIGHT = 1000
const width = whole ? Number(query.get('across') ?? 1439) : (HEIGHT * innerWidth) / innerHeight
const pixel = whole ? innerHeight / HEIGHT : HEIGHT / innerHeight
const tall = width < 800

type Place = readonly [x: number, y: number]
type Stage = 'egg' | 'baby' | 'growing' | 'grown'
interface Spot {
  x: number
  y: number
  group: Group
  nests: Nest[]
}

/** A child about two thirds of the way through what there is, who has hopped about. */
const reached = Math.round(count * 0.62)
const stageOf = (n: number): Stage => (n > reached ? (n % 9 === 0 ? 'baby' : 'egg') : n > reached - 4 ? 'baby' : n > reached - 10 ? 'growing' : 'grown')
const suggested = reached + 1

const LAYOUTS: Record<string, { wide: readonly Place[]; tall: readonly Place[]; radius: readonly [number, number] }> = {
  // The last place is the treehouse's. Magic e, gliding vowels and the treehouse stay about where a child knows them.
  full: {
    wide: [[0.13, 0.82], [0.13, 0.42], [0.375, 0.7], [0.375, 0.29], [0.62, 0.8], [0.62, 0.38], [0.865, 0.29], [0.87, 0.8]],
    tall: [[0.26, 0.895], [0.745, 0.845], [0.26, 0.715], [0.745, 0.655], [0.26, 0.53], [0.745, 0.465], [0.26, 0.34], [0.72, 0.27]],
    radius: [162, 104],
  },
  small: {
    wide: [[0.1, 0.87], [0.1, 0.6], [0.1, 0.32], [0.3, 0.25], [0.3, 0.52], [0.3, 0.8], [0.5, 0.88], [0.5, 0.6], [0.5, 0.32], [0.7, 0.25], [0.7, 0.52], [0.7, 0.8], [0.9, 0.56], [0.9, 0.3], [0.89, 0.86]],
    tall: [[0.17, 0.93], [0.5, 0.9], [0.83, 0.93], [0.83, 0.765], [0.5, 0.735], [0.17, 0.765], [0.17, 0.6], [0.5, 0.57], [0.83, 0.6], [0.83, 0.435], [0.5, 0.405], [0.17, 0.435], [0.17, 0.27], [0.5, 0.24], [0.82, 0.265]],
    radius: [120, 71],
  },
}

/** Today's arrangement, one screen after another going up. */
const TRAIL_WIDE: readonly Place[] = [[0.17, 0.76], [0.36, 0.38], [0.6, 0.72], [0.79, 0.33]]
const TRAIL_TALL: readonly Place[] = [[0.29, 0.84], [0.72, 0.65], [0.28, 0.45], [0.72, 0.25]]

const groups = version === 'full' ? SEVEN : FOURTEEN

function layOut(on: readonly Grade[]) {
  const filled = groups.map((group) => ({ group, nests: group.patterns.filter((n) => n <= count).map(nest).filter(({ grade }) => on.includes(grade)) }))
  if (version === 'trail') {
    const inUse = filled.filter(({ nests }) => nests.length > 0)
    const step = tall ? 0.8 : 0.84
    // The treehouse is the first thing on the trail, at the bottom.
    const spots: Spot[] = inUse.map((here, i) => {
      const [x, y] = (tall ? TRAIL_TALL : TRAIL_WIDE)[i % 4]!
      const mirror = !tall && Math.floor(i / 4) % 2 === 1
      return { ...here, x: (mirror ? 1 - x : x) * width, y: (y - Math.floor(i / 4) * step) * HEIGHT }
    })
    const top = Math.min(...spots.map(({ y }) => y)) - 330
    return { spots, house: { x: width * (tall ? 0.66 : 0.8), y: tall ? 1080 : 1120 }, radius: tall ? 108 : 190, top, bottom: 1210 }
  }
  const { wide, tall: narrow, radius } = LAYOUTS[version]!
  const at = tall ? narrow : wide
  const spots = filled.flatMap((here, i) => (here.nests.length > 0 ? [{ ...here, x: at[i]![0] * width, y: at[i]![1] * HEIGHT }] : []))
  const [hx, hy] = at.at(-1)!
  return { spots, house: { x: hx * width, y: hy * HEIGHT }, radius: radius[tall ? 1 : 0], top: 0, bottom: HEIGHT }
}

const files = import.meta.glob<string>('../../src/wood/pictures/*.webp', { eager: true, query: '?url', import: 'default' })
const fileOf = (picture: string) => files[`../../src/wood/pictures/${picture}.webp`]!

/** As in the app: a piece `across` wide, with the middle of its bottom edge at `foot`. */
function Made({ picture, across, foot = 0 }: { picture: keyof typeof sizes; across: number; foot?: number }) {
  const high = (across * sizes[picture].height) / sizes[picture].width
  return <image href={fileOf(picture)} x={-across / 2} y={foot - high} width={across} height={high} />
}

const tint = (filter?: string) => (filter ? { filter } : undefined)

/** Where each creature sits on a clearing seen from above: one row, or two when there are many. */
function seats(howMany: number): readonly { x: number; y: number; size: number }[] {
  if (version !== 'full' || howMany <= 4) {
    const size = howMany === 1 ? 0.72 : howMany === 2 ? 0.72 : version === 'small' ? 1.95 / howMany : 1.85 / howMany
    const labels = version === 'trail'
    return Array.from({ length: howMany }, (_, i) => ({ x: (i - (howMany - 1) / 2) * (howMany === 2 ? 170 : 360 / howMany), y: labels ? -32 : howMany > 2 ? -8 : -16, size }))
  }
  const back = Math.floor(howMany / 2)
  const row = (many: number, y: number, across: number) => Array.from({ length: many }, (_, i) => ({ x: (i - (many - 1) / 2) * (across / many), y, size: Math.min(0.5, 1.72 / howMany + 0.22) }))
  return [...row(back, -42, 320), ...row(howMany - back, 24, 385)]
}

function ClearingFromAbove({ spot, radius }: { spot: Spot; radius: number }) {
  const { group, nests } = spot
  return (
    <g data-clearing={groups.indexOf(group)} transform={`translate(${spot.x} ${spot.y}) scale(${radius / 190})`}>
      <g style={tint(group.land.grass)}>
        {group.land.made ? (
          <>
            <Made picture={`clearing-${group.land.made}`} across={410} foot={104} />
            <ellipse className="ring" rx="203" ry="101" cy="3" fill="transparent" />
          </>
        ) : (
          <MatArt clearing={group.land.base} />
        )}
      </g>
      {version === 'trail' && (
        <g transform={nests.length > 1 ? 'translate(14 68) scale(.34)' : 'translate(104 36) scale(.4)'}>
          <PondArt lily />
        </g>
      )}
      {seats(nests.length).map(({ x, y, size }, i) => (
        <g key={nests[i]!.n} transform={`translate(${x} ${y}) scale(${size})`}>
          <NestArt pattern={nests[i]!.creature} stage={stageOf(nests[i]!.n)} />
          {version === 'trail' && (
            <g transform="translate(0 28)">
              <TileArt label={nests[i]!.label} />
            </g>
          )}
        </g>
      ))}
    </g>
  )
}

function plant(spots: readonly Spot[], house: { x: number; y: number }, radius: number, top: number, bottom: number, trail: readonly Place[]) {
  const random = steadyRandom(4242)
  const base = version === 'small' ? (tall ? 0.22 : 0.4) : tall ? 0.36 : 0.52
  const [apart, fromTrail] = tall ? [version === 'small' ? 22 : 34, 30] : [version === 'small' ? 42 : 52, 54]
  const trees: { x: number; y: number; size: number; land: Land }[] = []
  const high = (bottom - top) / HEIGHT
  for (let tries = 0; tries < 1400 * high && trees.length < 210 * high; tries++) {
    const x = random() * width
    const y = top + 60 + random() * (bottom - top)
    const size = base + random() * 0.12
    const crown = 250 * size
    if (trail.some(([px, py]) => Math.hypot(px - x, py - y + 26) < fromTrail)) continue
    if (trees.some((tree) => Math.hypot(tree.x - x, (tree.y - y) * 1.5) < apart)) continue
    if (spots.some((at) => Math.abs(at.x - x) < radius * 1.06 + 30 * size && y - at.y > -radius * 0.5 && y - at.y < radius * 0.62 + crown)) continue
    if (Math.abs(house.x - x) < radius * 1.1 && y - house.y > -radius * 2 && y - house.y < radius * 0.35 + crown) continue
    const far = (at: Spot) => Math.hypot(at.x - x, (at.y - y) * 1.2)
    trees.push({ x, y, size, land: spots.reduce((a, b) => (far(b) < far(a) ? b : a)).group.land })
  }
  return trees
}

function trailThrough(stops: readonly { x: number; y: number }[]) {
  const along: Place[] = []
  let path = ''
  stops.forEach((to, i) => {
    const from = stops[i - 1]
    if (!from) return void (path = `M${to.x} ${to.y}`)
    // It leaves and arrives upright where the next stop is above, and sideways where it is beside.
    const upright = Math.abs(to.y - from.y) > Math.abs(to.x - from.x)
    const a = upright ? { x: from.x, y: (from.y + to.y) / 2 } : { x: (from.x + to.x) / 2, y: from.y }
    const b = upright ? { x: to.x, y: (from.y + to.y) / 2 } : { x: (from.x + to.x) / 2, y: to.y }
    path += `C${a.x} ${a.y} ${b.x} ${b.y} ${to.x} ${to.y}`
    for (let t = 0; t <= 1; t += 0.05) {
      const u = 1 - t
      const mix = (p: number, q: number, r: number, s: number) => u ** 3 * p + 3 * u * u * t * q + 3 * u * t * t * r + t ** 3 * s
      along.push([mix(from.x, a.x, b.x, to.x), mix(from.y, a.y, b.y, to.y)])
    }
  })
  return { path, along }
}

function Wood({ on }: { on: readonly Grade[] }) {
  const { spots, house, radius, top, bottom } = layOut(on)
  const stops = version === 'trail' ? [house, ...spots] : [{ x: -40, y: 960 }, ...spots, house]
  const { path, along } = trailThrough(stops)
  const trees = plant(spots, house, radius, top, bottom, along)
  const lit = spots.find(({ nests }) => nests.some(({ n }) => n === suggested)) ?? spots[0]!
  // The trail opens where the lantern is.
  const from = version === 'trail' && !whole ? Math.max(top, Math.min(bottom - HEIGHT, lit.y - (tall ? 560 : 620))) : top
  const high = whole ? bottom - top : HEIGHT
  const standing: { y: number; art: ReactNode }[] = [
    ...trees.map((tree) => ({
      y: tree.y,
      art: (
        <g key={`${tree.x},${tree.y}`} transform={`translate(${tree.x} ${tree.y}) scale(${tree.size})`}>
          <g style={tint(tree.land.trees)}>
            {tree.land.made ? <Made picture={`tree-${tree.land.made}`} across={sizes[`tree-${tree.land.made}`].width * 0.46} /> : <TreeArt near={tree.land.base} />}
          </g>
          {tree.land.trees && (
            <g clipPath="url(#trunk)">
              <TreeArt near={tree.land.base} />
            </g>
          )}
        </g>
      ),
    })),
    ...spots.map((spot) => ({ y: spot.y, art: <ClearingFromAbove key={spot.group.patterns[0]} spot={spot} radius={radius} /> })),
    {
      y: house.y + 20,
      art: (
        <g key="treehouse" data-clearing="treehouse" transform={`translate(${house.x} ${house.y}) scale(${(radius / 185) * (tall ? 0.72 : 0.8)})`}>
          <TreehouseArt />
        </g>
      ),
    },
  ].sort((a, b) => a.y - b.y)
  const lamp = { full: tall ? 0.55 : 0.8, small: tall ? 0.42 : 0.62, trail: tall ? 0.62 : 0.85 }[version] ?? 0.8
  return (
    <main className="wood" style={{ animation: 'none' }}>
      <svg viewBox={`0 ${from} ${width} ${high}`} className="wood-deep">
        <clipPath id="trunk">
          <path d="M-60-68h120v80h-120zM-9-130h18v66h-18z" />
        </clipPath>
        {Array.from({ length: Math.ceil((bottom - top) / HEIGHT) }, (_, i) => (
          <g key={i} transform={`translate(0 ${version === 'trail' ? bottom - (i + 1) * HEIGHT : 0})`}>
            <GroundArt width={width} height={HEIGHT} />
          </g>
        ))}
        <path d={path} className="wood-path" strokeWidth={tall ? (version === 'small' ? 20 : 30) : version === 'small' ? 32 : 44} />
        <path d={path} className="wood-stitches" />
        {standing.map(({ art }) => art)}
        <g transform={`translate(${Math.max(lit.x - radius * 0.98, tall ? 24 : 40)} ${lit.y + radius * (tall ? 0.78 : 0.62)}) scale(${lamp})`}>
          <LanternArt />
        </g>
      </svg>
    </main>
  )
}

/** Inside a clearing with up to twelve nests, and the pond. */
function Inside({ group }: { group: Group }) {
  const nests = group.patterns.filter((n) => n <= count).map(nest)
  const many = nests.length
  const top = 92 * pixel
  const columns = tall ? (many > 4 ? 3 : 2) : many > 8 ? 5 : 4
  const rows: Nest[][] = []
  // On a wide screen the last row of a full clearing sits on both sides of the pond.
  for (let i = 0; i < many; i += columns) rows.push(nests.slice(i, i + columns))
  const shares = !tall && rows.length > 2
  const bands = rows.length + (shares ? 0 : tall ? 0.62 : 0.6)
  const band = (HEIGHT - top - 12) / bands
  const size = Math.min(band / 325, width / columns / (tall ? 205 : 232), 1.1)
  const at = rows.flatMap((row, r) =>
    row.map((_, c) => {
      const y = top + band * (r + 0.5) + 33 * size
      if (shares && r === rows.length - 1) return { x: width * (c < row.length / 2 ? 0.3 - (Math.ceil(row.length / 2) - 1 - c) * 0.2 : 0.7 + (c - Math.ceil(row.length / 2)) * 0.2), y }
      return { x: (width * (c + 0.5 + (columns - row.length) / 2)) / columns, y }
    }),
  )
  const pond = { x: width / 2, y: shares ? top + band * (rows.length - 0.42) : HEIGHT - 12 - band * 0.3 }
  const lit = at[nests.findIndex(({ n }) => n === suggested)]
  return (
    <main className="wood" style={{ animation: 'none' }}>
      <BackToWood onLeave={() => {}} />
      <svg viewBox={`0 0 ${width} ${HEIGHT}`} className="wood-inside">
        <image href={group.land.made ? fileOf(`inside-${group.land.made}`) : clearingPicture(group.land.base)} width={width} height={HEIGHT * 1.25} y={-HEIGHT * 0.1} preserveAspectRatio="xMidYMin slice" />
        {nests.map((here, i) => (
          <g key={here.n} data-nest={here.n} transform={`translate(${at[i]!.x} ${at[i]!.y}) scale(${size})`}>
            <NestArt pattern={here.creature} stage={stageOf(here.n)} />
            <g transform="translate(0 44)">
              <TileArt label={here.label} />
            </g>
          </g>
        ))}
        <g data-nest="pond" transform={`translate(${pond.x} ${pond.y}) scale(${size * (tall ? 1 : 1)})`}>
          <PondArt lily />
        </g>
        {lit && (
          <g transform={`translate(${lit.x - 104 * size} ${lit.y + 66 * size}) scale(${size * 0.8})`}>
            <LanternArt />
          </g>
        )}
      </svg>
    </main>
  )
}

function Page() {
  const [on, setOn] = useState<readonly Grade[] | undefined>(query.get('grades')?.split(',') as Grade[] | undefined)
  const inside = query.get('inside')
  if (inside) return <Inside group={groups[Number(inside)]!} />
  const patterns = Array.from({ length: count }, (_, i) => ({ id: String(i + 1), grade: nest(i + 1).grade }))
  return (
    <>
      <Wood on={on ?? ['K', '1', '2']} />
      {!whole && (
        <>
          {/* The buttons read only a pattern's grade. */}
          <GradeButtons patterns={patterns as never} chosen={on} onChoose={setOn} />
          <button type="button" className="who-is-reading">
            Ada
          </button>
        </>
      )}
    </>
  )
}

createRoot(document.getElementById('root')!).render(<Page />)
