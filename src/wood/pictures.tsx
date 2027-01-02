/**
 * The wood's pictures: felt and carved wood, cut out of the sheets in `docs/art/` by `npm run pictures`. Each piece is drawn around
 * the point where it stands, so `layout.ts` decides where and this file decides how big.
 */
import { type ReactNode, useEffect, useState } from 'react'
import type { ClearingId, PatternId } from '../content/types'
import type { PatternView } from '../record'
import { type Piece as Cutout, pieceNamed } from '../activities/pieces/pieces'
import { ARCH, LANDS, MIX, signFor, TREE_SCALE } from './layout'
import { POINTER } from './pointing'
import sizes from './pictures/sizes.json'

type Picture = keyof typeof sizes
type Creature =
  | 'cat' | 'pig' | 'sheep' | 'snake' | 'mole' | 'owl' | 'duck' | 'chick' | 'moth' | 'hedgehog' | 'kingfisher' | 'mule'
  | 'frog' | 'elephant' | 'puffin' | 'camel' | 'skunk' | 'squirrel' | 'whale' | 'wallaby' | 'ducklings' | 'foxes' | 'hippo' | 'bee' | 'seal' | 'snail' | 'goat' | 'crow' | 'starling' | 'red-panda'
  | 'penguin' | 'parrot' | 'koala' | 'dolphin' | 'chameleon' | 'octopus' | 'kangaroo' | 'armadillo' | 'retriever' | 'panda' | 'sloth' | 'alpaca' | 'flamingo'
  | 'springbok' | 'nightingale' | 'butterfly' | 'goldfish' | 'shark' | 'stork' | 'boar' | 'turtle' | 'donkey' | 'starfish' | 'moose' | 'woodpecker'
  | 'koi' | 'fawn' | 'walrus' | 'newt' | 'magpie' | 'nuthatch' | 'badger' | 'mice' | 'giraffe' | 'rabbit' | 'tiger' | 'agouti'
  | 'chimp' | 'dog' | 'cub' | 'hen'
  | 'beetle' | 'otter' | 'glider' | 'ostrich' | 'ponies' | 'beaver' | 'grasshopper' | 'hare' | 'reindeer' | 'swan' | 'gnu' | 'wren'
  | 'hermit-crab' | 'pheasant' | 'honey-possum' | 'dove' | 'warbler' | 'roller' | 'crocodile' | 'lion' | 'caracal' | 'axolotl' | 'bowerbird' | 'chipmunk'
  | 'bush-baby' | 'emu' | 'oyster' | 'wolf' | 'yak' | 'polar-bear' | 'okapi' | 'lynx' | 'guinea-pig' | 'chamois' | 'catbird' | 'golden-eagle'
  | 'robin' | 'decorator-crab' | 'aardvark' | 'albatross' | 'cheetah' | 'puffer-fish' | 'tapir' | 'leaf-insect' | 'triceratops' | 'manta-ray' | 'toucan'
  | 'meerkat' | 'seahorse' | 'pelican' | 'narwhal' | 'hamster' | 'dinosaur' | 'rhino' | 'ladybug' | 'buffalo' | 'jellyfish' | 'kiwi' | 'zebra'

const files = import.meta.glob<string>('./pictures/*.webp', { eager: true, query: '?url', import: 'default' })
const fileOf = (picture: Picture): string => files[`./pictures/${picture}.webp`]!

/** A clearing seen from inside, for a screen that sets its own size. */
export const clearingPicture = (clearing: ClearingId): string => fileOf(`inside-${LANDS[clearing]}`)

/** The letter garden, the same way. */
export const gardenPicture = fileOf('inside-garden')

/** Pictures that have been fetched. */
const arrived = new Set<string>()

/** Fetches a picture. One that cannot be fetched counts as done, so that nothing waits for it. */
function fetchPicture(file: string): Promise<void> {
  if (arrived.has(file)) return Promise.resolve()
  return new Promise((done) => {
    const picture = new Image()
    picture.onload = () => {
      arrived.add(file)
      done()
    }
    picture.onerror = () => done()
    picture.src = file
  })
}

/**
 * Fetches what the other screens show, so that a clearing is not empty for a moment when a child walks in. It waits for every picture in
 * the drawing of the wood, which would otherwise share a slow connection with these. Calling what it returns stops it from fetching more.
 */
export function fetchAhead(wood: Element, clearings: Iterable<ClearingId>, creatures: readonly Pick<NestProps, 'pattern' | 'stage'>[], hasGarden: boolean): () => void {
  let stopped = false
  const shown = new Set([...wood.querySelectorAll('image')].map((image) => image.href.baseVal))
  const rest = [
    [fileOf('treehouse-room'), fileOf('flower'), ...[...clearings].map(clearingPicture), ...(hasGarden ? [gardenPicture] : [])],
    creatures.map(({ pattern, stage }) => fileOf(creatureAt(pattern, stage))),
  ]
  const fetchInTurn = async () => {
    for (const files of [[...shown], ...rest]) {
      if (stopped) return
      await Promise.all(files.map(fetchPicture))
    }
  }
  void fetchInTurn()
  return () => {
    stopped = true
  }
}

/** A picture `width` wide, with the middle of its bottom edge at `foot`. */
function Piece({ picture, file = fileOf(picture), width, foot = 0 }: { picture: Picture; file?: string; width: number; foot?: number }) {
  const { width: across, height: up } = sizes[picture]
  const height = (width * up) / across
  return <image href={file} x={-width / 2} y={foot - height} width={width} height={height} />
}

/** The dark felt that the whole wood stands on. */
export function GroundArt({ width, height }: { width: number; height: number }) {
  return (
    <>
      {/* The lower part of this picture is plain felt. */}
      <image href={fileOf('inside-birch')} y={-height * 0.6} width={width} height={height * 1.6} preserveAspectRatio="xMidYMax slice" />
      <rect width={width} height={height} className="wood-shade" />
    </>
  )
}

/** A clearing seen from inside, filling the screen, with its trees along the top. */
export function InsideArt({ clearing, width, height }: { clearing: ClearingId; width: number; height: number }) {
  return <image href={clearingPicture(clearing)} width={width} height={height} preserveAspectRatio="xMidYMin slice" />
}

/** The letter garden, filling the screen, with its fence and flowers along the top. */
export function GardenArt({ width, height }: { width: number; height: number }) {
  return <image href={gardenPicture} width={width} height={height} preserveAspectRatio="xMidYMin slice" />
}

export function TreeArt({ near }: { near: ClearingId }) {
  const tree: Picture = `tree-${LANDS[near]}`
  return <Piece picture={tree} width={sizes[tree].width * TREE_SCALE} />
}

/** The felt mat of a clearing. What grows on its far edge stands above the mat. The suggested one has a gold ring, which lies behind it. */
export function MatArt({ clearing, suggested = false }: { clearing: ClearingId; suggested?: boolean }) {
  return (
    <>
      {suggested && <ellipse className="gold-ring" rx="214" ry="110" cy="3" />}
      <Piece picture={`clearing-${LANDS[clearing]}`} width={410} foot={104} />
      <ellipse className="ring" rx="203" ry="101" cy="3" fill="transparent" />
    </>
  )
}

/** Which creature the owner approved for which pattern is in `docs/wood.md`. Each one's name uses its pattern: the hedgehog is Spike.
 *  A new one also needs its egg, in `tools/pictures/eggs.ts`. */
export const CREATURES: Record<PatternId, Creature> = {
  'short-a': 'cat',
  'short-i': 'chimp',
  'short-o': 'dog',
  'short-u': 'cub',
  'short-e': 'hen',
  'short-vowels': 'pig',
  sh: 'sheep',
  a_e: 'snake',
  o_e: 'mole',
  ou: 'owl',
  ck: 'duck',
  ch: 'chick',
  th: 'moth',
  i_e: 'hedgehog',
  ng: 'kingfisher',
  u_e: 'mule',
  'start-blends': 'frog',
  'end-blends': 'elephant',
  ff: 'puffin',
  c_or_k: 'camel',
  nk: 'skunk',
  qu: 'squirrel',
  wh: 'whale',
  all: 'wallaby',
  s_end: 'ducklings',
  es_end: 'foxes',
  open: 'hippo',
  ee: 'bee',
  ea: 'seal',
  ai: 'snail',
  oa: 'goat',
  ow: 'crow',
  ing_end: 'starling',
  ed_end: 'red-panda',
  nt: 'penguin',
  mark: 'parrot',
  mb: 'koala',
  ph: 'dolphin',
  ch_k: 'chameleon',
  eigh: 'octopus',
  augh: 'kangaroo',
  un: 'armadillo',
  re: 'retriever',
  ful: 'panda',
  ly: 'sloth',
  ness: 'alpaca',
  own: 'hermit-crab',
  ea_e: 'pheasant',
  o_u: 'honey-possum',
  ve: 'dove',
  our_or: 'warbler',
  ost: 'roller',
  beats: 'crocodile',
  vowels2: 'lion',
  el_al: 'caracal',
  tion: 'flamingo',
  ture: 'axolotl',
  sion: 'bowerbird',
  age: 'chipmunk',
  u_uu: 'bush-baby',
  e_e: 'emu',
  ear_er: 'oyster',
  f_to_v: 'wolf',
  ain: 'yak',
  ci_ti: 'polar-bear',
  i_ee: 'okapi',
  y_i: 'lynx',
  gu_rh: 'guinea-pig',
  ch_sh: 'chamois',
  same: 'catbird',
  en: 'golden-eagle',
  pre: 'robin',
  mis: 'decorator-crab',
  over_under: 'aardvark',
  non: 'albatross',
  ment: 'cheetah',
  or_ist: 'puffer-fish',
  able: 'tapir',
  in_im: 'leaf-insect',
  uni_bi_tri: 'triceratops',
  ic: 'manta-ray',
  ous: 'toucan',
  start3: 'springbok',
  igh: 'nightingale',
  y_eye: 'butterfly',
  old: 'goldfish',
  ar: 'shark',
  or: 'stork',
  ore: 'boar',
  er: 'turtle',
  y_ee: 'donkey',
  joined: 'starfish',
  oo: 'moose',
  oobook: 'woodpecker',
  oi: 'koi',
  aw: 'fawn',
  al: 'walrus',
  ew: 'newt',
  ie: 'magpie',
  tch: 'nuthatch',
  dge: 'badger',
  soft_c: 'mice',
  soft_g: 'giraffe',
  rabbit: 'rabbit',
  tiger: 'tiger',
  a_start: 'agouti',
  le: 'beetle',
  dbl: 'otter',
  drop_e: 'glider',
  er_est: 'ostrich',
  y_to_i: 'ponies',
  er_end: 'beaver',
  er_who: 'grasshopper',
  air: 'hare',
  ear: 'reindeer',
  wa: 'swan',
  kn: 'gnu',
  wr: 'wren',
}

/** Who is in each nest of the letter garden, by its lesson. Each one's name starts with the sound of one of its letters. A lesson whose creature is not
 *  made yet has a plain egg. */
export const GARDEN_CREATURES: Record<string, Creature> = {
  'a-m': 'meerkat',
  's-t': 'seahorse',
  'p-i': 'pelican',
  'n-f': 'narwhal',
  'o-h': 'hamster',
  'd-u': 'dinosaur',
  'c-r': 'rhino',
  'g-l': 'ladybug',
  'b-e': 'buffalo',
  'j-w': 'jellyfish',
  'k-v': 'kiwi',
  'y-z': 'zebra',
}

/** A creature's three pictures are drawn to one scale, so its growing shows. */
const CREATURE_SCALE = 0.29
const CREATURE_FOOT = 30
const EGG = { width: 74, foot: 24 }

function creatureAt(pattern: PatternId, stage: PatternView['creature']): Picture {
  const creature = CREATURES[pattern] ?? GARDEN_CREATURES[pattern]
  // One that is not made yet stays an egg.
  if (!creature) return 'plain-egg'
  return `${creature}-${({ egg: 'egg', baby: 'hatching', growing: 'baby', grown: 'grown' } as const)[stage]}`
}

/** How high the creature in a nest reaches above the nest's place. */
export function creatureTop(pattern: PatternId, stage: PatternView['creature']): number {
  const { width, height } = sizes[creatureAt(pattern, stage)]
  return stage === 'egg' ? (EGG.width * height) / width - EGG.foot : height * CREATURE_SCALE - CREATURE_FOOT
}

/** The full picture once it is here, and its small copy until then. */
function useSharpest(small: string, full: string): string {
  const [fetched, setFetched] = useState<string>()
  const waits = small !== full && fetched !== full && !arrived.has(full)
  useEffect(() => {
    if (waits) void fetchPicture(full).then(() => arrived.has(full) && setFetched(full))
  }, [waits, full])
  return waits ? small : full
}

function CreatureArt({ pattern, stage, fromAbove }: Pick<NestProps, 'pattern' | 'stage' | 'fromAbove'>) {
  const picture = creatureAt(pattern, stage)
  // An egg has no small copy. It is small already.
  const small = files[`./pictures/${picture}-small.webp`] ?? fileOf(picture)
  const file = useSharpest(small, fromAbove ? small : fileOf(picture))
  if (picture.endsWith('-egg')) return <Piece picture={picture} width={EGG.width} foot={EGG.foot} />
  return <Piece picture={picture} file={file} width={sizes[picture].width * CREATURE_SCALE} foot={CREATURE_FOOT} />
}

/** Where each flower is on the nest's rim, in the order they open, and how wide it is. The first is on the right.
 *  Inside a clearing, none reaches the tile below or the nests beside it. */
const FLOWERS: readonly { x: number; y: number; width: number; turn: number }[] = [
  { x: 64, y: 20, width: 40, turn: 10 }, { x: -64, y: 20, width: 40, turn: -8 }, { x: 83, y: -8, width: 30, turn: -14 },
]

interface NestProps {
  /** The pattern it is the nest of, or the lesson on two letters. */
  pattern: PatternId
  stage: PatternView['creature']
  flowers: PatternView['flowers']
  /** The last of the flowers, as many as this, open now, in front of the child. */
  newFlowers?: number
  /** The creature is not as the child last saw it. */
  changed?: boolean
  /** Seen in the whole wood, where creatures are small. */
  fromAbove?: boolean
}

/** A creature sitting in its nest: the nest's near rim is drawn again in front of it. */
export function NestArt({ pattern, stage, flowers, newFlowers = 0, changed = false, fromAbove = false }: NestProps) {
  const nest: ReactNode = <Piece picture="nest" width={176} foot={74} />
  return (
    <>
      <clipPath id="nest-rim">
        <path d="M-90-8h32q6 34 58 34t58-34h32v90h-180z" />
      </clipPath>
      <ellipse cy="62" rx="94" ry="24" fill="var(--wood-deep)" opacity=".22" />
      {nest}
      <g className={changed ? 'creature-changed' : undefined}>
        <CreatureArt pattern={pattern} stage={stage} fromAbove={fromAbove} />
      </g>
      <g clipPath="url(#nest-rim)">{nest}</g>
      {FLOWERS.slice(0, flowers).map(({ x, y, width, turn }, i) => (
        <g key={i} className="flower" transform={`translate(${x} ${y}) rotate(${turn})`}>
          <g className={i >= flowers - newFlowers ? 'creature-changed' : undefined}>
            <Piece picture="flower" width={width} foot={width / 2} />
          </g>
        </g>
      ))}
    </>
  )
}

const TILE = 80
const TILE_END = 22

/** A chunky wooden tile with a pattern's label on it, and a cut-out beside the letters where one is named. A wide tile stretches the middle and
 *  keeps its corners round. */
export function TileArt({ label, picture }: { label: string; picture?: string | undefined }) {
  const piece = picture === undefined ? undefined : pieceNamed(picture)
  const { width, scale, pictureAt, lettersAt, room, lines } = signFor(label, piece !== undefined)
  const share = (sizes.tile.width * TILE_END) / TILE
  const end = (from: number, x: number) => (
    <svg x={x} width={TILE_END} height={TILE} viewBox={`${from} 0 ${share} ${sizes.tile.height}`} preserveAspectRatio="none">
      <image href={fileOf('tile')} width={sizes.tile.width} height={sizes.tile.height} />
    </svg>
  )
  return (
    <>
      <image href={fileOf('tile')} x={-width / 2} width={width} height={TILE} preserveAspectRatio="none" />
      {end(0, -width / 2)}
      {end(sizes.tile.width - share, width / 2 - TILE_END)}
      <rect className="ring" x={-width / 2} width={width} height={TILE} rx="12" fill="transparent" />
      <g transform={`translate(0 ${TILE / 2}) scale(${scale}) translate(0 ${-TILE / 2})`}>
        {piece && <SignPicture piece={piece} x={pictureAt} room={room} />}
        {lines.map((line, i) => (
          <text key={line} className="tile-label" x={lettersAt} y={56 + (i - (lines.length - 1) / 2) * 46}>
            {line}
          </text>
        ))}
      </g>
    </>
  )
}

/** A tall, thin thing, such as a pencil, leans this far, so that it is bigger on its sign. */
const LEAN = 35
/** How wide for its height a thing is when it counts as thin. */
const THIN = 0.3

function SignPicture({ piece: { file, width, height }, x, room }: { piece: Cutout; x: number; room: number }) {
  const lean = width < height * THIN ? LEAN : 0
  const [across, up] = [Math.cos((lean * Math.PI) / 180), Math.sin((lean * Math.PI) / 180)]
  const scale = Math.min(room / (width * across + height * up), (room - 2) / (width * up + height * across))
  return <image href={file} transform={`translate(${x} ${TILE / 2 - 1}) rotate(${lean})`} x={(-width * scale) / 2} y={(-height * scale) / 2} width={width * scale} height={height * scale} />
}

/** The middle tile is drawn first, so that it covers neither of the others' letters. */
const MIX_LIES = [
  { i: 1, at: 'translate(2 -56) rotate(7)' },
  { i: 0, at: 'translate(-74 -32) rotate(-9)' },
  { i: 2, at: 'translate(76 -30) rotate(-6)' },
]

/** Three tiles lying every which way, for mixed questions. `letters` has one for each. */
export function MixArt({ letters }: { letters: string }) {
  return (
    <>
      <rect x={-MIX.width / 2} y={-MIX.height / 2} width={MIX.width} height={MIX.height} fill="transparent" />
      <ellipse cy="42" rx="118" ry="20" fill="var(--wood-deep)" opacity=".3" />
      {MIX_LIES.map(({ i, at }) => (
        <g key={i} transform={at}>
          <TileArt label={letters[i] ?? ''} />
        </g>
      ))}
    </>
  )
}

/** Shows that a chosen nest opens with another tap. It is the arrow of the Next button. */
export function GoArt() {
  return (
    <g className="go">
      <circle r="35" />
      <path d="M-16 0h31M3-13 16 0 3 13" />
    </g>
  )
}

/** Where each lily floats, in the order they open: the first in the middle, and the others around it with water between. */
const LILIES: readonly { x: number; y: number }[] = [
  { x: 0, y: 20 }, { x: 78, y: 18 }, { x: -78, y: 18 }, { x: 40, y: 56 }, { x: -40, y: -16 }, { x: -40, y: 56 }, { x: 40, y: -16 },
]

interface PondProps {
  lilies: number
  /** The last lily opens now, in front of the child. */
  opening?: boolean
}

export function PondArt({ lilies, opening = false }: PondProps) {
  // The nearest is drawn last. The key keeps a lily the same one as others open.
  const open = LILIES.slice(0, lilies).map((at, i) => ({ ...at, i })).sort((a, b) => a.y - b.y)
  return (
    <>
      <Piece picture="pond" width={310} foot={95} />
      {open.map(({ x, y, i }) => (
        <g key={i} className="lily" transform={`translate(${x} ${y})`}>
          <g className={opening && i === lilies - 1 ? 'creature-changed' : undefined}>
            <Piece picture="lily" width={62} />
          </g>
        </g>
      ))}
      <ellipse className="ring" rx="155" ry="93" fill="transparent" />
    </>
  )
}

/** The open arch between the wood and the letter garden, with the path through it. */
export function ArchArt({ sign }: { sign?: string }) {
  return (
    <>
      <ellipse cy={ARCH.foot} rx="98" ry="14" fill="var(--wood-deep)" opacity=".35" />
      {/* It reaches a little under the wood all around, and runs out in front, or the arch looks like a closed door. */}
      <path d={`M-63 ${ARCH.foot}V-60A63 61 0 0 1 63-60V${ARCH.foot}Q70 ${ARCH.foot + 20} 90 ${ARCH.foot + 34}H-90Q-70 ${ARCH.foot + 20}-63 ${ARCH.foot}z`} fill="#e9d9a8" />
      <path d="M0 112V-104" className="wood-stitches" />
      <Piece picture="arch" width={ARCH.width} foot={ARCH.foot + 4} />
      {sign && (
        <g transform="translate(0 -84) scale(.8)">
          <TileArt label={sign} />
        </g>
      )}
      <rect className="ring" x={-ARCH.width / 2} y={-ARCH.top} width={ARCH.width} height={ARCH.height} rx="30" fill="transparent" />
    </>
  )
}

export function TreehouseArt() {
  return (
    <>
      <Piece picture="treehouse" width={570} foot={70} />
      <rect className="ring" x="-150" y="-300" width="300" height="370" rx="40" fill="transparent" />
    </>
  )
}

const ARROW = 'M0 0 L-50 -52 L-23 -52 L-23 -112 Q-23 -120 -15 -120 L15 -120 Q23 -120 23 -112 L23 -52 L50 -52 Z'

/** The gold felt arrow that marks the suggestion, pointing down. */
export function ArrowArt() {
  return (
    <svg className="arrow" viewBox={`${-POINTER.width / 2} ${6 - POINTER.length} ${POINTER.width} ${POINTER.length}`} aria-hidden="true">
      <path className="arrow-shadow" d={ARROW} transform="translate(3 7)" />
      <path className="arrow-felt" d={ARROW} />
      <path className="arrow-thread" d={ARROW} transform="translate(0 -9) scale(.86)" />
    </svg>
  )
}
