/** Throwaway. Shows where lessons on letter sounds would live, and a few of their screens. Nothing here is approved or heard by a child.
 *  Run `npm run dev`, then open /prototypes/letter-garden/#wood, #garden, #name, #letters, #meet, #find, #first, #join or #choose. */
import '@fontsource/andika/latin-400.css'
import '@fontsource/andika/latin-700.css'
import '../../src/ui/base.css'
import '../../src/ui/question.css'
import '../../src/children/children.css'
import '../../src/activities/starting-check/starting-check.css'
import './garden.css'
import { type ReactNode, useLayoutEffect, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import { catalog } from '../../src/app/saving'
import { patterns } from '../../src/content'
import { pieceNamed } from '../../src/activities/pieces/pieces'
import { emptyRecord } from '../../src/record'
import { BackToWood } from '../../src/ui/BackToWood'
import { HearButton } from '../../src/ui/HearButton'
import { NextButton } from '../../src/ui/NextButton'
import { Tile } from '../../src/ui/Tile'
import { Trail } from '../../src/ui/Trail'
import '../../src/ui/steps.css'
import { Pointer } from '../../src/wood/Pointer'
import { pointAtNest } from '../../src/wood/pointing'
import { HEIGHT, insideClearing, isTall, WAY_OUT_REACHES } from '../../src/wood/layout'
import { NestArt, TileArt } from '../../src/wood/pictures'
import { Tap } from '../../src/wood/Tap'
import { useWidth } from '../../src/wood/useWidth'
import { Wood } from '../../src/wood/Wood'
import mat from '../../src/wood/pictures/clearing-blossom.webp'
import maple from '../../src/wood/pictures/tile.webp'
import felt from '../../src/ui/pictures/felt-spruce.webp'
import garden from './garden.webp'

/** `?mat` puts them in a ninth clearing instead. See README.md. */
const asMat = location.search === '?mat'
const go = (to: string) => () => void (location.hash = to)
const record = emptyRecord()
const today = '2026-12-25' as never

/** The letters of each lesson, and a pattern whose creature stands in for the one that is not made yet. */
const LESSONS: readonly [string, string][] = [
  ['a m', 'soft_c'], ['s t', 'ea'], ['p i', 'short-vowels'], ['n f', 'ew'], ['o h', 'open'], ['d u', 'ck'],
  ['c r', 'short-a'], ['g l', 'oa'], ['b e', 'ee'], ['j w', 'wh'], ['k v', 'oi'], ['y z', 'ou'],
]

/** An arch of maple that always stands open. */
function Arch({ sign }: { sign?: string }) {
  const post = (x: number) => <rect x={x} y="-88" width="24" height="170" rx="9" fill="url(#maple)" stroke="#a9743c" strokeWidth="3" />
  return (
    <>
      <defs>
        <pattern id="maple" width="210" height="210" patternUnits="userSpaceOnUse"><image href={maple} x="-20" y="-20" width="250" height="250" /></pattern>
      </defs>
      <ellipse cy="80" rx="105" ry="16" fill="#0a201a" opacity=".35" />
      <path d="M-52 82V-40Q-52-96 0-96T52-40V82z" fill="#e9d9a8" />
      <path d="M0 78V-70" stroke="#b98a4a" strokeWidth="4" strokeDasharray="14 16" strokeLinecap="round" />
      {post(-76)}
      {post(52)}
      <path d="M-86-70Q-80-138 0-138T86-70L62-70Q56-112 0-112T-62-70z" fill="url(#maple)" stroke="#a9743c" strokeWidth="3" strokeLinejoin="round" />
      {[[-78, -96, '#e77f9f'], [-52, -124, '#f5bb3d'], [52, -124, '#e77f9f'], [78, -96, '#f5bb3d']].map(([x, y, color]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map((turn) => <circle key={turn} cy="-9" r="7.5" fill={color as string} transform={`rotate(${turn})`} />)}
          <circle r="5.5" fill="#fff6dc" />
        </g>
      ))}
      {sign && <g transform="translate(0 -92) scale(.86)"><TileArt label={sign} /></g>}
      <rect className="ring" x="-92" y="-146" width="184" height="236" rx="30" fill="transparent" />
    </>
  )
}

const Mat = () => (
  <>
    <image href={mat} x="-205" y="-150" width="410" height="254" preserveAspectRatio="xMidYMax meet" style={{ filter: 'hue-rotate(75deg) saturate(1.5)' }} />
    {LESSONS.map(([letters, creature], i) => (
      <g key={letters} transform={`translate(${((i % 6) - 2.5) * 59} ${i < 6 ? -38 : 30}) scale(.36)`}><NestArt pattern={creature} stage="egg" fromAbove /></g>
    ))}
  </>
)

function WoodWithGate() {
  const width = useWidth()
  const tall = isTall(width)
  const at = asMat ? (tall ? { x: width * 0.26, y: 925, size: 0.44 } : { x: width * 0.15, y: 890, size: 0.68 }) : tall ? { x: width * 0.575, y: 940, size: 0.36 } : { x: width * 0.325, y: 815, size: 0.62 }
  // A tree that would stand in the gate is left out.
  useLayoutEffect(() => {
    for (const tree of document.querySelectorAll<SVGGElement>('.wood-deep > g:not(.tap)')) {
      const [x = 0, y = 0] = (tree.getAttribute('transform') ?? '').match(/[\d.]+/g)?.map(Number) ?? []
      if (Math.abs(x - at.x) < 175 * at.size + 20 && y > at.y - 60 * at.size && y < at.y + 330 * at.size) tree.remove()
    }
  }, [])
  return (
    <>
      <Wood patterns={patterns} all={patterns} catalog={catalog} record={record} today={today} pondIn={() => ({ lilies: 0 }) as never} childId="one" pointer={{ in: 'short-vowels', by: 'short-a' } as never} onGo={() => {}} />
      <svg className="over" viewBox={`0 0 ${width} ${HEIGHT}`}>
        <Tap name="Letter garden" x={at.x} y={at.y} size={at.size} onTap={go('garden')}>{asMat ? <Mat /> : <Arch sign="a b c" />}</Tap>
      </svg>
      <Grades />
      <button type="button" className="who-is-reading">Ada</button>
    </>
  )
}

const Grades = () => (
  <div className="grade-buttons">
    {['abc', 'K', '1st', '2nd'].map((grade) => <button type="button" key={grade} aria-pressed>{grade}</button>)}
  </div>
)

function Garden() {
  const width = useWidth()
  const pixel = HEIGHT / innerHeight
  const { size, nests, pond } = insideClearing(width, LESSONS.length, WAY_OUT_REACHES * pixel)
  return (
    <main className="wood">
      <button type="button" className="who-is-reading">Ada</button>
      <svg viewBox={`0 0 ${width} ${HEIGHT}`} className="wood-inside">
        <image href={garden} width={width} height={HEIGHT} preserveAspectRatio="xMidYMin slice" />
        <rect className="scene-shade" width={width} height={HEIGHT} />
        {LESSONS.map(([letters, creature], i) => (
          <Tap key={letters} name={letters} x={nests[i]!.x} y={nests[i]!.y} size={size} onTap={go(i === 1 ? 'meet' : 'garden')}>
            <NestArt pattern={creature} stage={i === 0 ? 'growing' : i === 1 ? 'baby' : 'egg'} />
            <g transform="translate(0 44)"><TileArt label={letters} /></g>
          </Tap>
        ))}
        <Tap name="The wood" x={pond.x} y={pond.y + 14 * size} size={size * 0.84} onTap={go('wood')}><Arch /></Tap>
      </svg>
      <Pointer screen="garden" target="next" at={pointAtNest(nests, 2, size, 72, WAY_OUT_REACHES * pixel)} width={width} />
    </main>
  )
}

const Name = () => (
  <main className="screen">
    <h1>Who is reading?</h1>
    <div className="add-child"><label>Name<input defaultValue="Ada" /></label></div>
    <div className="can-read">
      <p>Can Ada read short words, like <b>cat</b> and <b>sun</b>?</p>
      <div className="row">
        <button type="button" className="big-button" onClick={go('letters')}>Not yet</button>
        <button type="button" className="big-button">Yes</button>
        <button type="button" className="big-button" onClick={go('letters')}>Not sure</button>
      </div>
    </div>
    <button type="button" className="quiet-button">For grown-ups</button>
  </main>
)

const Letters = ({ of, onTap }: { of: readonly string[]; onTap: () => void }) => (
  <div className="word-choices letter-choices" data-count={of.length}>
    {of.map((letter) => <button type="button" key={letter} className="word-choice reading" onClick={onTap}>{letter}</button>)}
  </div>
)

const LettersCheck = () => (
  <main className="screen is-in-clearing">
    <div className="behind" style={{ backgroundImage: `url(${garden})` }} />
    <BackToWood onLeave={go('name')} />
    <HearButton onHear={() => {}} />
    <Letters of={['t', 'm', 'a', 's']} onTap={go('garden')} />
  </main>
)

/** The snake lies in the shape of the letter. */
function SnakeS() {
  const body = 'M168 62C150 34 62 30 56 82C50 132 172 122 172 180C172 236 74 240 44 200'
  return (
    <svg viewBox="10 0 220 260" aria-label="s">
      <defs>
        <pattern id="wool" width="200" height="200" patternUnits="userSpaceOnUse"><rect width="200" height="200" fill="#6f8f2f" /><image href={felt} width="200" height="200" opacity=".28" /></pattern>
      </defs>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={body} stroke="#0a201a" strokeWidth="44" opacity=".4" transform="translate(3 6)" />
        <path d={body} stroke="#48611c" strokeWidth="44" />
        <path d={body} stroke="url(#wool)" strokeWidth="38" />
        <path d={body} stroke="#f0b429" strokeWidth="15" strokeDasharray="0.1 34" strokeDashoffset="-46" />
      </g>
      <g transform="translate(178 66)">
        <path d="M26 14q14 4 22 12m-6-6 12-2" stroke="#d8475c" strokeWidth="5" fill="none" strokeLinecap="round" />
        <ellipse rx="35" ry="29" fill="#48611c" transform="rotate(18)" />
        <ellipse rx="32" ry="26" fill="url(#wool)" transform="rotate(18)" />
        {[[-7, -8], [17, -2]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><circle r="8" fill="#fff6dc" /><circle r="6" cx="1" fill="#1b1410" /><circle r="2" cx="3" cy="-2" fill="#fff" /></g>)}
        <path d="M-6 9q8 9 19 5" stroke="#2c3a10" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <circle cx="-17" cy="4" r="5" fill="#ee8f9a" opacity=".85" />
      </g>
    </svg>
  )
}

function Step({ at, children }: { at: number; children: ReactNode }) {
  return (
    <main className="in-steps">
      <div className="behind" style={{ backgroundImage: `url(${garden})` }} />
      <header><BackToWood onLeave={go('garden')} /><Trail done={at} of={7} name="steps" /></header>
      <div className="question">
        <HearButton onHear={() => {}} />
        {children}
      </div>
    </main>
  )
}

const pictureOf = (name: string) => pieceNamed(name)!.file

const screens: Record<string, () => ReactNode> = {
  wood: () => <WoodWithGate />,
  garden: () => <Garden />,
  name: () => <Name />,
  letters: () => <LettersCheck />,
  meet: () => (
    <Step at={1}>
      <div className="meet"><div className="meet-card"><SnakeS /></div><div className="meet-card"><b>s</b></div></div>
      <div className="next-place"><NextButton onNext={go('find')} /></div>
    </Step>
  ),
  find: () => <Step at={3}><Letters of={['m', 's', 't']} onTap={go('first')} /></Step>,
  first: () => <Step at={4}><img className="thing" src={pictureOf('sock')} alt="" /><Letters of={['s', 'm', 't']} onTap={go('join')} /></Step>,
  join: () => (
    <Step at={5}>
      <div className="board reading" data-drop><span className="board-letter">m</span><span className="board-letter">a</span><span className="board-letter slot" data-next /></div>
      <div className="tray"><Tile letters="t" onChoose={go('choose')} /></div>
    </Step>
  ),
  choose: () => (
    <Step at={6}>
      <p className="end-word reading joined">mat</p>
      <div className="pictures">{['map', 'mat', 'hat'].map((name) => <button type="button" key={name} aria-label={name} onClick={go('garden')}><img src={pictureOf(name)} alt="" /></button>)}</div>
    </Step>
  ),
}

function Prototype() {
  const at = useSyncExternalStore((change) => (addEventListener('hashchange', change), () => removeEventListener('hashchange', change)), () => location.hash.slice(1))
  return <div key={at}>{(screens[at] ?? screens.name)!()}</div>
}

createRoot(document.getElementById('root')!).render(<Prototype />)
