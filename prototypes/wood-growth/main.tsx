/** PROTOTYPE, throw away. See index.html. It borrows the real wood's layout and pictures and changes nothing in the app. */
import '@fontsource/andika/latin-400.css'
import '@fontsource/andika/latin-700.css'
import '../../src/ui/base.css'
import '../../src/ui/question.css'
import '../../src/children/children.css'
import '../../src/wood/wood.css'
import { type ReactNode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import type { ClearingId, Grade, Pattern } from '../../src/content/types'
import { type Day, emptyRecord, type ReadingRecord } from '../../src/record'
import { BackToWood } from '../../src/ui/BackToWood'
import { Clearing } from '../../src/wood/Clearing'
import { GradeButtons } from '../../src/wood/GradeButtons'
import { HEIGHT, insideClearing, isTall, seatsFromAbove, type Spot, wholeWood, WAY_OUT_REACHES } from '../../src/wood/layout'
import { clearingPicture, GroundArt, LanternArt, MatArt, NestArt, PondArt, TileArt, TreeArt, TreehouseArt } from '../../src/wood/pictures'
import { useWidth } from '../../src/wood/useWidth'
import { Wood } from '../../src/wood/Wood'
import { EIGHT, EVERY, type Group, nest, type Nest } from './data'

const query = new URLSearchParams(location.search)
const count = Number(query.get('patterns') ?? EVERY)
const inside = query.get('inside')

const filled = EIGHT.map((group) => ({ group, nests: group.patterns.map(nest).filter(({ n }) => n <= count) })).filter(({ nests }) => nests.length > 0)

/** A child about two thirds of the way through what there is, who has hopped about. */
const reached = Math.round(count * 0.62)
const suggested = filled.flatMap(({ group, nests }) => nests.map(({ n, number }) => ({ n, number, spot: group.spot }))).find(({ n }) => n === reached + 1)!
const stageOf = (n: number) => (n > reached ? (n % 9 === 0 ? 'baby' : 'egg') : n > reached - 4 ? 'baby' : n > reached - 10 ? 'growing' : 'grown')

const tint = (filter?: string) => (filter ? { filter } : undefined)
const still = { animation: 'none' }

/** The eighth clearing is drawn as the first one, tinted. */
const artOf = (spot: Exclude<Spot, 'treehouse'>): ClearingId => (spot === 'long-words' ? 'short-vowels' : spot)

function WoodWithEight({ on }: { on: readonly Grade[] }) {
  const width = useWidth()
  const tall = isTall(width)
  const shown = filled.map(({ group, nests }) => ({ group, nests: nests.filter(({ grade }) => on.includes(grade)) })).filter(({ nests }) => nests.length > 0)
  const { radius, spots, path, trees } = wholeWood(width, [...shown.map(({ group }) => group.spot), 'treehouse'], true)
  const house = spots.get('treehouse')!
  const lit = spots.get(suggested.spot) ?? house
  const standing: { y: number; art: ReactNode }[] = [
    ...trees.map((tree) => ({
      y: tree.y,
      art: (
        <g key={`${tree.x},${tree.y}`} transform={`translate(${tree.x} ${tree.y}) scale(${tree.size})`}>
          <TreeArt near={tree.near} />
        </g>
      ),
    })),
    ...shown.map(({ group, nests }) => {
      const at = spots.get(group.spot)!
      return {
        y: at.y,
        art: (
          <g key={group.spot} data-clearing={group.spot} transform={`translate(${at.x} ${at.y}) scale(${radius / 190})`}>
            <g style={tint(group.land.grass)}>
              <MatArt clearing={artOf(group.spot)} />
            </g>
            {seatsFromAbove(nests.length).map(({ x, y, size }, i) => (
              <g key={nests[i]!.n} transform={`translate(${x} ${y}) scale(${size})`}>
                <NestArt pattern={nests[i]!.creature} stage={stageOf(nests[i]!.n)} />
              </g>
            ))}
          </g>
        ),
      }
    }),
    {
      y: house.y + 20,
      art: (
        <g key="treehouse" data-clearing="treehouse" transform={`translate(${house.x} ${house.y}) scale(${(radius / 185) * (tall ? 0.62 : 0.8)})`}>
          <TreehouseArt />
        </g>
      ),
    },
  ].sort((a, b) => a.y - b.y)
  return (
    <main className="wood" style={still}>
      <svg viewBox={`0 0 ${width} ${HEIGHT}`} className="wood-deep">
        <GroundArt width={width} height={HEIGHT} />
        <path d={path} className="wood-path" strokeWidth={tall ? 34 : 46} />
        <path d={path} className="wood-stitches" />
        {standing.map(({ art }) => art)}
        <g transform={`translate(${Math.max(lit.x - radius * 1.1, 30)} ${lit.y + radius * 0.5}) scale(${tall ? 0.62 : 0.85})`}>
          <LanternArt />
        </g>
      </svg>
    </main>
  )
}

function InsideOne({ group, nests }: { group: Group; nests: readonly Nest[] }) {
  const width = useWidth()
  const layout = insideClearing(width, nests.length, (WAY_OUT_REACHES * HEIGHT) / innerHeight)
  return (
    <main className="wood" style={still}>
      <BackToWood onLeave={() => {}} />
      <svg viewBox={`0 0 ${width} ${HEIGHT}`} className="wood-inside">
        <image href={clearingPicture(artOf(group.spot))} width={width} height={HEIGHT} preserveAspectRatio="xMidYMin slice" style={tint(group.land.grass)} />
        {layout.nests.map(({ x, y }, i) => (
          <g key={nests[i]!.n} data-nest={nests[i]!.number} transform={`translate(${x} ${y}) scale(${layout.size})`}>
            <NestArt pattern={nests[i]!.creature} stage={stageOf(nests[i]!.n)} />
            <g transform="translate(0 44)">
              <TileArt label={nests[i]!.label} />
            </g>
          </g>
        ))}
        <g data-nest="pond" transform={`translate(${layout.pond.x} ${layout.pond.y}) scale(${layout.size})`}>
          <PondArt lily />
        </g>
      </svg>
    </main>
  )
}

/** The app's own screens, with patterns that have only what those screens read. */
function InTheApp({ on }: { on: readonly Grade[] }) {
  const all = filled
    .filter(({ group }) => group.spot !== 'long-words')
    .flatMap(({ group, nests }) => nests.map(({ creature, number, label, grade, n }) => ({ id: n <= 12 ? creature : number, label, grade, spokenName: label, clearing: group.spot, n })))
    .sort((a, b) => a.n - b.n)
  const patterns = all as unknown as readonly Pattern[]
  const record: ReadingRecord = emptyRecord()
  const day = '2026-01-01' as Day
  for (const { id, n } of all) {
    const stage = stageOf(n)
    if (stage !== 'egg') record.patterns[id] = { metOn: day, metBy: 'lesson', finishedOn: day, steps: { baby: 0, growing: 1, grown: 9 }[stage], gapFrom: day, passedCheck: true, wantsPractice: false, readings: [], misreadings: 0 }
  }
  const shown = patterns.filter(({ grade }) => on.includes(grade))
  const screen = { catalog: { patterns: [], sentences: [], stories: [{ id: 'one', patterns: [], trickyWords: [] }] }, record, today: day, onGo: () => {} }
  const next = all.find(({ n }) => n === suggested.n)
  const lantern = next && { in: next.clearing as ClearingId, by: next.id }
  if (inside) return <Clearing {...screen} clearing={inside as ClearingId} patterns={shown.filter(({ clearing }) => clearing === inside)} childId="one" lantern={lantern} />
  return <Wood {...screen} patterns={shown} all={patterns} lantern={lantern} />
}

function Page() {
  const [on, setOn] = useState<readonly Grade[] | undefined>(query.get('grades')?.split(',') as Grade[] | undefined)
  const grades = on ?? (['K', '1', '2'] as const)
  const here = filled.find(({ group }) => group.spot === inside)
  if (inside && !query.has('app')) return here && <InsideOne {...here} />
  const patterns = filled.flatMap(({ nests }) => nests.map(({ number, grade }) => ({ id: number, grade })))
  return (
    <>
      {query.has('app') ? <InTheApp on={grades} /> : <WoodWithEight on={grades} />}
      {!inside && (
        <>
          {/* The buttons read only a pattern's grade. */}
          <GradeButtons patterns={patterns as unknown as readonly Pattern[]} chosen={on} onChoose={setOn} />
          <button type="button" className="who-is-reading">
            Ada
          </button>
        </>
      )}
    </>
  )
}

createRoot(document.getElementById('root')!).render(<Page />)
